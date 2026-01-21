# Data Model: Campus Marketplace

**Feature**: Campus Second-Hand Marketplace
**Branch**: 001-campus-marketplace
**Date**: 2026-01-20
**Status**: Complete

## Overview

This document defines the database schema for the campus marketplace using Prisma ORM. The model supports users, items, item images, and admin audit logs with proper relationships, indexes, and constraints.

---

## Entity Relationship Diagram

```text
┌─────────────┐         ┌─────────────┐         ┌──────────────────┐
│    User     │─1:N────│    Item     │─1:N────│   ItemImage      │
│             │         │             │         │                  │
│ - id        │         │ - id        │         │ - id             │
│ - student_no│         │ - seller_id │         │ - item_id        │
│ - password  │         │ - title     │         │ - url            │
│ - nickname  │         │ - price     │         │ - sort_order     │
│ - role      │         │ - status    │         │ - created_at     │
│ - deleted_at│         │ - view_count│         └──────────────────┘
│ - created_at│         │ - created_at│
└─────────────┘         │ - updated_at│
         │              └─────────────┘
         │                     │
         │                     │
         │           N:1       │
         └─────────────────────┘
                     │
                     │
                     ▼
           ┌─────────────────────┐
           │    AdminAction      │
           │                     │
           │ - id                │
           │ - admin_id          │
           │ - target_type       │
           │ - target_id         │
           │ - action            │
           │ - reason (optional) │
           │ - created_at        │
           └─────────────────────┘
```

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================================================
// User Model
// ============================================================================

model User {
  id           String   @id @default(uuid())
  studentNo    String   @unique
  passwordHash String   @map("password_hash")
  nickname     String?
  role         UserRole @default(USER)
  deletedAt    DateTime? @map("deleted_at")
  createdAt    DateTime @default(now()) @map("created_at")

  // Relations
  items         Item[]       @relation("SellerItems")
  adminActions  AdminAction[] @relation("AdminActions")

  @@index([studentNo])
  @@map("users")
}

enum UserRole {
  USER
  ADMIN
}

// ============================================================================
// Item Model
// ============================================================================

model Item {
  id            String      @id @default(uuid())
  sellerId      String      @map("seller_id")
  title         String
  price         Decimal     @db.Decimal(10, 2)
  category      ItemCategory
  condition     ItemCondition
  description   String      @db.Text
  negotiable    Boolean     @default(false)
  contactPhone  String?     @map("contact_phone")
  contactWechat String?     @map("contact_wechat")
  status        ItemStatus  @default(ACTIVE)
  viewCount     Int         @default(0) @map("view_count")
  createdAt     DateTime    @default(now()) @map("created_at")
  updatedAt     DateTime    @updatedAt @map("updated_at")

  // Relations
  seller       User        @relation("SellerItems", fields: [sellerId], references: [id], onDelete: Cascade)
  images       ItemImage[] @relation("ItemImages")
  adminActions AdminAction[] @relation("ItemActions")

  @@index([sellerId])
  @@index([status])
  @@index([createdAt(sort = Desc)])
  @@index([viewCount(sort = Desc)])
  @@index([price])
  @@map("items")
}

enum ItemCategory {
  TEXTBOOKS       // 教材书籍 - Textbooks and learning materials
  DIGITAL         // 数码产品 - Digital products
  DAILY           // 日用百货 - Daily necessities
  CLOTHING        // 服装配饰 - Clothing and accessories
  ELECTRONICS     // 电子产品 - Electronics
  SPORTS          // 运动户外 - Sports and outdoor
  HOBBY           // 爱好收藏 - Hobbies and collections
  OTHER           // 其他 - Other
}

enum ItemCondition {
  NEW         // 全新 - New, unused
  LIKE_NEW    // 九成新 - Like new, barely used
  GOOD        // 八成新 - Good, used but in good condition
  FAIR        // 七成新及以下 - Fair, noticeable wear
}

enum ItemStatus {
  ACTIVE         // 在售 - Visible in feed, contact info available
  SOLD           // 已售 - Visible in feed with badge, contact info hidden
  REMOVED        // 已下架 - Hidden from feed, visible to seller in "My Items"
  ADMIN_REMOVED  // 管理员下架 - Hidden from feed, visible to seller and admin
}

// ============================================================================
// Item Image Model
// ============================================================================

model ItemImage {
  id        String   @id @default(uuid())
  itemId    String   @map("item_id")
  url       String   // Public URL (local or CDN)
  sortOrder Int      @default(0) @map("sort_order")
  createdAt DateTime @default(now()) @map("created_at")

  // Relations
  item Item @relation("ItemImages", fields: [itemId], references: [id], onDelete: Cascade)

  @@index([itemId])
  @@index([sortOrder])
  @@map("item_images")
}

// ============================================================================
// Admin Action Model (Audit Log)
// ============================================================================

model AdminAction {
  id         String          @id @default(uuid())
  adminId    String          @map("admin_id")
  targetType AdminTargetType @map("target_type")
  targetId   String          @map("target_id")
  action     AdminActionType
  reason     String?         @db.Text
  createdAt  DateTime        @default(now()) @map("created_at")

  // Relations
  admin User @relation("AdminActions", fields: [adminId], references: [id], onDelete: Cascade)
  item  Item? @relation("ItemActions", fields: [targetId], references: [id], onDelete: Cascade)

  @@index([adminId])
  @@index([targetType, targetId])
  @@index([createdAt(sort = Desc)])
  @@map("admin_actions")
}

enum AdminTargetType {
  ITEM
  USER
}

enum AdminActionType {
  REMOVE_ITEM
  DELETE_USER
}
```

---

## Entity Descriptions

### User

Represents a campus community member (student or administrator).

**Fields**:
- `id` (UUID, primary key): Unique identifier
- `studentNo` (string, unique): Student ID used for login (enforced unique)
- `passwordHash` (string): Bcrypt hash of user's password (NOT plaintext)
- `nickname` (string, optional): Display name for UI
- `role` (enum): `USER` (default) or `ADMIN`
- `deletedAt` (datetime, nullable): Soft delete timestamp (null = active)
- `createdAt` (datetime): Account creation timestamp

**Relationships**:
- `items`: One-to-many with Item (seller's posted items)
- `adminActions`: One-to-many with AdminAction (moderation actions performed)

**Indexes**:
- Unique index on `studentNo` for fast login lookup and duplicate prevention

**Validation Rules**:
- `studentNo`: Required, unique, max 50 characters
- `passwordHash`: Required (bcrypt output, ~60 characters)
- `nickname`: Optional, max 100 characters
- `role`: Required, defaults to `USER`

**Constraints**:
- Soft delete: Queries should filter `WHERE deletedAt IS NULL` except admin views
- Cascade delete: When user hard-deleted, their items and admin actions are cascade deleted

---

### Item

Represents a product listing posted by a seller.

**Fields**:
- `id` (UUID, primary key): Unique identifier
- `sellerId` (UUID, foreign key): References User who posted the item
- `title` (string): Short description of the item
- `price` (decimal): Price in currency (e.g., CNY, USD)
- `category` (enum): Item category (TEXTBOOKS, DIGITAL, DAILY, CLOTHING, ELECTRONICS, SPORTS, HOBBY, OTHER)
- `condition` (enum): Item condition (NEW, LIKE_NEW, GOOD, FAIR)
- `description` (text): Detailed description (free text)
- `negotiable` (boolean): Whether price is negotiable (default: false)
- `contactPhone` (string, nullable): Seller's phone number
- `contactWechat` (string, nullable): Seller's WeChat ID
- `status` (enum): Item status (ACTIVE, SOLD, REMOVED, ADMIN_REMOVED)
- `viewCount` (integer): Number of times item detail page was viewed
- `createdAt` (datetime): Listing creation timestamp
- `updatedAt` (datetime): Last modification timestamp

**Relationships**:
- `seller`: Many-to-one with User (item belongs to seller)
- `images`: One-to-many with ItemImage (item's photos)
- `adminActions`: One-to-many with AdminAction (moderation actions on this item)

**Indexes**:
- `sellerId`: For querying seller's items ("My Items" page)
- `status`: For filtering active items in public feed
- `createdAt` (DESC): For sorting by newest
- `viewCount` (DESC): For sorting by most viewed
- `price`: For sorting by price (low-to-high or high-to-low)

**Validation Rules**:
- `title`: Required, 5-200 characters
- `price`: Required, decimal with 2 precision, >= 0
- `category`: Required, must be valid enum value
- `condition`: Required, must be valid enum value
- `description`: Required, 10-5000 characters
- `negotiable`: Required, boolean
- `contactPhone`: Optional if `contactWechat` provided, max 20 characters
- `contactWechat`: Optional if `contactPhone` provided, max 50 characters
- At least one contact method must be provided (phone or WeChat)

**State Transitions**:
```
ACTIVE → SOLD (seller marks as sold)
ACTIVE → REMOVED (seller removes)
ACTIVE → ADMIN_REMOVED (admin removes)
SOLD → REMOVED (seller removes sold item)
REMOVED → ACTIVE (seller reactivates, if needed in V2)
ADMIN_REMOVED → (no reactivation without admin approval)
```

**Visibility Rules**:
- `ACTIVE`: Visible to all (guests + logged-in), contact info available
- `SOLD`: Visible to logged-in users, contact info hidden
- `REMOVED`: Hidden from public, visible to seller in "My Items"
- `ADMIN_REMOVED`: Hidden from public, visible to seller and admin

---

### ItemImage

Represents an image file associated with an item.

**Fields**:
- `id` (UUID, primary key): Unique identifier
- `itemId` (UUID, foreign key): References Item this image belongs to
- `url` (string): Public URL of the image (local `/uploads/uuid.jpg` or CDN URL)
- `sortOrder` (integer): Display order (0 = first/thumbnail, default: 0)
- `createdAt` (datetime): Upload timestamp

**Relationships**:
- `item`: Many-to-one with Item (image belongs to item)

**Indexes**:
- `itemId`: For querying item's images
- `sortOrder`: For ordering images by display order

**Validation Rules**:
- `url`: Required, valid URL
- `sortOrder`: Required, integer >= 0

**Constraints**:
- Minimum 1 image per item (enforced at application level)
- Maximum 9 images per item (enforced at application level)
- Supported formats: jpg, jpeg, png, webp (enforced at upload)
- Max file size: 5MB per image (enforced at upload)

**File Naming**:
- Development: `/public/uploads/{uuid}.jpg`
- Production: `https://cdn.example.com/{uuid}.jpg`
- UUID prevents collisions and path traversal attacks

---

### AdminAction

Represents an administrative moderation action for audit purposes.

**Fields**:
- `id` (UUID, primary key): Unique identifier
- `adminId` (UUID, foreign key): References User (admin) who performed the action
- `targetType` (enum): Type of target (ITEM or USER)
- `targetId` (UUID): ID of the target item or user
- `action` (enum): Action performed (REMOVE_ITEM, DELETE_USER)
- `reason` (text, optional): Reason for the action
- `createdAt` (datetime): Timestamp when action was performed

**Relationships**:
- `admin`: Many-to-one with User (admin who performed action)
- `item`: Optional many-to-one with Item (if targetType = ITEM)

**Indexes**:
- `adminId`: For querying admin's action history
- `targetType, targetId`: For querying actions on specific target
- `createdAt` (DESC): For chronological audit logs

**Validation Rules**:
- `adminId`: Required, must reference a User with role = ADMIN
- `targetType`: Required, must be valid enum value
- `targetId`: Required, valid UUID
- `action`: Required, must be valid enum value
- `reason`: Optional, max 1000 characters

**Constraints**:
- Every admin remove item or delete user action MUST create an AdminAction record
- Actions are immutable (no updates, no deletes)
- Soft delete users: Action record preserved even if user is hard-deleted

---

## Database Migrations

Migrations are auto-generated by Prisma based on schema changes.

**Commands**:
```bash
# Create migration after schema change
npx prisma migrate dev --name {migration_name}

# Apply migrations in production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

**Initial Migration**:
The first migration will create all tables, indexes, and enums defined in the schema.

**Migration History**:
- Migrations stored in `prisma/migrations/{timestamp}_{name}/`
- `migration.sql` contains the SQL for each migration
- `_prisma_migrations` table tracks applied migrations

---

## Seed Data

**Seed Script**: `prisma/seed.ts`

**Purpose**:
- Create initial admin user for testing and production setup
- Optionally create sample items for development

**Admin User Creation**:
```typescript
const admin = await prisma.user.upsert({
  where: { studentNo: process.env.ADMIN_SEED_STUDENT_NO || 'ADMIN001' },
  update: {},
  create: {
    studentNo: process.env.ADMIN_SEED_STUDENT_NO || 'ADMIN001',
    passwordHash: await bcrypt.hash(process.env.ADMIN_SEED_PASSWORD || 'admin123', 10),
    nickname: 'Admin',
    role: 'ADMIN',
  },
})
```

**Commands**:
```bash
# Run seed script
npx prisma db seed

# Reset database and reseed
npx prisma migrate reset
```

---

## Query Patterns

### Public Feed (Guest Access)

```typescript
// Get active items with pagination
const items = await prisma.item.findMany({
  where: { status: 'ACTIVE' },
  orderBy: { createdAt: 'desc' },
  take: 20,
  skip: cursor ? 1 : 0,
  cursor: cursor ? { createdAt: cursor } : undefined,
  include: {
    images: {
      orderBy: { sortOrder: 'asc' },
      take: 1, // Only first image for thumbnail
    },
  },
})
```

### Item Detail (Logged-in User)

```typescript
// Get item with all images and seller info, increment view count
const [item] = await Promise.all([
  prisma.item.findUnique({
    where: { id: itemId },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      seller: { select: { id: true, nickname: true } },
    },
  }),
  prisma.item.update({
    where: { id: itemId },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {}), // Non-blocking
])
```

### My Items (Seller's Listings)

```typescript
// Get seller's items with all statuses
const items = await prisma.item.findMany({
  where: {
    sellerId: userId,
    deletedAt: null, // Filter soft-deleted users
  },
  orderBy: { createdAt: 'desc' },
  include: {
    images: { orderBy: { sortOrder: 'asc' }, take: 1 },
  },
})
```

### Search and Filter

```typescript
// Search by title keyword, filter by category
const items = await prisma.item.findMany({
  where: {
    status: 'ACTIVE',
    title: { contains: searchKeyword, mode: 'insensitive' },
    category: categoryFilter || undefined,
  },
  orderBy: getOrderBy(sortOption), // newest, price_asc, price_desc, views
  take: 20,
  include: {
    images: { orderBy: { sortOrder: 'asc' }, take: 1 },
  },
})
```

### Admin Views

```typescript
// Get all items across all statuses
const items = await prisma.item.findMany({
  where: {},
  orderBy: { createdAt: 'desc' },
  include: {
    seller: { select: { id: true, studentNo: true, nickname: true } },
    images: { orderBy: { sortOrder: 'asc' }, take: 1 },
  },
})

// Delete user (soft delete) + mark all items as ADMIN_REMOVED
await prisma.$transaction(async (tx) => {
  await tx.item.updateMany({
    where: { sellerId: userId },
    data: { status: 'ADMIN_REMOVED' },
  })
  await tx.user.update({
    where: { id: userId },
    data: { deletedAt: new Date() },
  })
  await tx.adminAction.create({
    data: {
      adminId: adminUserId,
      targetType: 'USER',
      targetId: userId,
      action: 'DELETE_USER',
      reason: reasonToDelete,
    },
  })
})
```

---

## Performance Considerations

### Indexes

All indexes are chosen based on query patterns:
- `student_no` (unique): Login queries
- `seller_id`: "My Items" queries
- `status`: Public feed filtering
- `created_at` (DESC): Newest sorting
- `view_count` (DESC): Most viewed sorting
- `price`: Price sorting
- `item_id`: Item images queries
- `admin_id`, `target_type`, `target_id`: Admin audit queries

### N+1 Query Prevention

Use Prisma `include` to fetch related data in a single query:
```typescript
// Good: Single query with include
const items = await prisma.item.findMany({
  include: { images: true, seller: true },
})

// Bad: N+1 queries
for (const item of items) {
  item.images = await prisma.itemImage.findMany({ where: { itemId: item.id } })
}
```

### Connection Pooling

Prisma client singleton in `lib/db.ts` prevents connection exhaustion:
```typescript
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }
export const prisma = globalForPrisma.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

---

## Data Integrity

### Constraints

- **Unique constraint**: `student_no` prevents duplicate student IDs
- **Foreign key constraints**: Ensure referential integrity (user cannot be deleted if items exist, cascade deletes configured)
- **NOT NULL constraints**: Ensure required fields are present
- **Enum constraints**: Ensure valid values for category, condition, status, role

### Soft Delete

Users are soft-deleted (`deleted_at` timestamp). Queries filter:
```typescript
// Exclude deleted users
where: { deletedAt: null }

// Admin can see deleted users
where: {} // No filter
```

### Cascade Deletes

- When user is hard-deleted, their items and admin actions are cascade deleted
- When item is deleted, its images are cascade deleted

### Transaction Safety

Multi-step operations use Prisma transactions:
```typescript
await prisma.$transaction(async (tx) => {
  // Step 1
  // Step 2
  // Step 3
  // All steps succeed or all roll back
})
```

---

## Security Considerations

### Password Storage

- Passwords hashed with bcrypt (10 rounds) before storage
- Never store plaintext passwords
- `passwordHash` column contains bcrypt output only

### Sensitive Data

- `passwordHash`: Never expose in API responses
- `contactPhone`, `contactWechat`: Only expose to authenticated users
- `deletedAt`: Only expose to admins

### SQL Injection Prevention

Prisma uses parameterized queries, preventing SQL injection:
```typescript
// Safe: Prisma parameterizes the input
const items = await prisma.item.findMany({
  where: { title: { contains: userInput } },
})
```

---

**Status**: ✅ Complete - Prisma schema defined and documented. Updated with 8 categories and Chinese labels.
