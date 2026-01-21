# Implementation Plan: Campus Second-Hand Marketplace

**Branch**: `001-campus-marketplace` | **Date**: 2026-01-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-campus-marketplace/spec.md`

## Summary

Build a campus-only second-hand marketplace web application where students can browse and post item listings for offline transactions. Guests can view the item feed (ACTIVE items only) in a premium Chinese UI with 4:3 card grid layout, but must log in to view details, search, filter, or contact sellers. Logged-in users can create listings with multiple photos, manage their own items (edit, mark sold, remove), and reveal seller contact info via a modal with safety disclaimer. Administrators can moderate content by removing listings and deleting users with soft-delete and audit logging.

**Technical Approach**: Single-repo full-stack Next.js (App Router) with TypeScript and TailwindCSS. Backend via Next.js route handlers (REST-style). PostgreSQL with Prisma ORM for data model and migrations. JWT authentication in HttpOnly cookies with bcrypt password hashing. Image uploads stored locally (dev) or cloud object storage (prod) with URLs persisted in database.

## Technical Context

**Language/Version**: TypeScript 5.x (Node.js 20+ LTS)
**Primary Dependencies**:
- Next.js 15.x (App Router)
- React 19.x
- Prisma 6.x (ORM)
- bcryptjs (password hashing)
- jsonwebtoken / jose (JWT)
- TailwindCSS 4.x (styling)

**Storage**:
- PostgreSQL 15+ (primary database)
- Local filesystem (development image storage)
- Cloud object storage R2/OSS/COS (production image storage)

**Testing**: Vitest (unit/integration), Playwright (E2E), React Testing Library (component tests)

**Target Platform**: Desktop web browsers (Chrome, Firefox, Safari, Edge) - responsive design not required for V1

**Project Type**: Single full-stack web application (monorepo structure)

**Performance Goals**:
- 95% of item detail pages load in under 2 seconds
- Support 500 concurrent users browsing the feed
- Registration complete in under 2 minutes
- Search/filter results in under 10 seconds

**Constraints**:
- Desktop-focused (mobile responsive not required for V1)
- Single deployable service (no microservices)
- All images must be validated for type and size limits
- Server-side validation for all inputs (never trust client)

**Scale/Scope**:
- Campus scale: 5,000-20,000 students
- Expected 100-1,000 active listings
- 8 item categories, 4 condition values, 4 item statuses

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Code Quality & Maintainability

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Simple, explicit code | ✅ PASS | TypeScript + Prisma provides type safety; Next.js App Router conventions are well-established |
| Avoid premature optimization | ✅ PASS | V1 scope is minimal; pagination prevents large payloads; simple view count increment is acceptable |
| Clear separation of concerns | ✅ PASS | Route handlers for API, server components for data fetching, client components for interactivity |
| Consistent conventions | ✅ PASS | ESLint/Prettier for formatting; Prisma schema for data model consistency |

### II. Testing Standards

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Core business logic covered | ✅ PASS | Tests required for: auth (register/login), authorization (seller-only edit/remove), item validation, admin actions |
| Auth/authz paths tested | ✅ PASS | JWT validation, role-based access (USER/ADMIN), seller ownership checks |
| Acceptance criteria verifiable | ✅ PASS | All user stories have Given-When-Then scenarios mapped to tests |

### III. User Experience Consistency

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Predictable user flows | ✅ PASS | All pages require loading/empty/error states; consistent feedback for state changes |
| Consistent actions | ✅ PASS | Login-gated actions show consistent prompts; modals use same patterns |
| Clear state communication | ✅ PASS | "item sold", "item removed", "permission denied" messages defined |

### IV. Performance & Responsiveness

| Principle | Compliance | Notes |
|-----------|------------|-------|
| 2-second target for loads | ✅ PASS | SC-004: 95% of item detail pages under 2 seconds; pagination limits query size |
| Non-blocking non-critical work | ✅ PASS | View count increment does not block page render |
| Evidence-based optimization | ✅ PASS | V1 uses simple approaches; defer optimization until metrics available |

### V. Reliability & Error Handling

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Graceful failure handling | ✅ PASS | All pages have error states; upload failures handled; image upload errors shown to user |
| No inconsistent state on error | ✅ PASS | Database transactions for multi-step operations; soft delete preserves data |
| Partial failures don't block flows | ✅ PASS | View count increment failure doesn't block page load |

### VI. Security & Data Responsibility

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Treat all input as untrusted | ✅ PASS | Server-side validation for all inputs; length limits, enum validation, price bounds |
| Protect credentials | ✅ PASS | bcrypt for password hashing; JWT in HttpOnly cookies; never log sensitive data |
| Enforce server-side authorization | ✅ PASS | Role checks (USER/ADMIN); seller ownership for edit/remove; client checks are UX only |
| Principle of least privilege | ✅ PASS | Regular users cannot access admin endpoints; sellers can only edit own items |

### VII. Incremental Delivery & Scope Control

| Principle | Compliance | Notes |
|-----------|------------|-------|
| Clearly defined phases | ✅ PASS | V1 is minimal; explicitly out-of-soped: chat, payments, shipping, ratings, notifications, password reset |
| Each phase delivers value | ✅ PASS | P1: Guest browse, P2: Register+view, P3: Post items, P4: Manage listings, P5: Admin moderation |
| Defer non-essential features | ✅ PASS | Responsive design, advanced search, email verification, password reset all deferred to post-V1 |

**CONSTITUTION CHECK**: ✅ **PASSED** - All principles satisfied. No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-campus-marketplace/
├── spec.md              # Feature specification
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0: Technical research and decisions
├── data-model.md        # Phase 1: Prisma schema and entity relationships
├── quickstart.md        # Phase 1: Development setup and workflow
├── contracts/           # Phase 1: API contract definitions
│   └── openapi.yaml     # OpenAPI 3.1 spec for REST endpoints
└── tasks.md             # Phase 2: Dependency-ordered implementation tasks
```

### Source Code (repository root)

```text
# Full-stack Next.js application (monorepo)
backend/                          # Not used - Next.js route handlers in app/
frontend/                         # Not used - Next.js app directory serves both

# Next.js App Router structure
app/
├── (auth)/                       # Auth route group
│   ├── login/
│   │   └── page.tsx
│   └── register/
│       └── page.tsx
├── (main)/                       # Main app route group
│   ├── feed/
│   │   └── page.tsx              # Home / item feed (guest accessible)
│   ├── items/
│   │   └── [id]/
│   │       └── page.tsx          # Item detail (login required)
│   ├── post/
│   │   └── page.tsx              # Post item (login required)
│   └── my-items/
│       └── page.tsx              # My listings (login required)
├── admin/                        # Admin routes (admin-only)
│   └── page.tsx
├── api/                          # API route handlers
│   ├── auth/
│   │   ├── register/route.ts
│   │   └── login/route.ts
│   │   └── logout/route.ts
│   ├── items/
│   │   ├── route.ts              # GET (list), POST (create)
│   │   └── [id]/
│   │       ├── route.ts          # GET, PATCH, DELETE
│   │       └── view/route.ts     # POST (increment view count)
│   ├── users/
│   │   ├── route.ts              # GET (admin list users)
│   │   └── [id]/
│   │       └── route.ts          # GET, DELETE (admin delete user)
│   ├── upload/
│   │   └── route.ts              # POST (image upload)
│   └── admin/
│       ├── items/route.ts        # GET (list all items across statuses)
│       └── actions/route.ts      # POST (admin actions log)
├── layout.tsx                    # Root layout
├── page.tsx                      # Redirects to /feed
└── globals.css                   # Tailwind styles

components/                       # React components
├── ui/                           # Reusable UI components
│   ├── card.tsx                  # 4:3 aspect ratio item card
│   ├── button.tsx
│   ├── input.tsx
│   ├── modal.tsx
│   └── ...
├── forms/                        # Form components
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   ├── PostItemForm.tsx
│   └── EditItemForm.tsx
├── ItemCard.tsx                  # Item feed card
├── ItemGrid.tsx                  # 4:3 card grid layout
├── SearchBar.tsx                 # Search with login prompt
├── CategoryFilter.tsx            # Category filter (login-gated)
├── SortOptions.tsx               # Sort dropdown (login-gated)
├── ContactModal.tsx              # Seller contact info modal
└── ...

lib/
├── auth.ts                       # JWT utilities, session management
├── validation.ts                 # Input validation schemas
├── images.ts                     # Image upload handling
├── prisma.ts                     # Prisma client singleton
└── utils.ts

prisma/
├── schema.prisma                 # Database schema
└── migrations/                   # Database migrations

public/
├── images/                       # Local image storage (dev only)
└── ...

tests/
├── unit/                         # Vitest unit tests
├── integration/                  # API integration tests
└── e2e/                          # Playwright E2E tests
```

**Structure Decision**: Single Next.js application using App Router with co-located API routes. No separate backend/frontend directories - route handlers in `app/api/` serve REST endpoints, while `app/` routes contain React server and client components. This structure keeps related code together and simplifies deployment as a single service.

## Complexity Tracking

> **No violations requiring justification. Constitution check passed.**

## Phase 0: Research & Technical Decisions

### Topics to Research

1. **Next.js 15 App Router File Upload Patterns**
   - Decision: Use native FormData API with route handlers
   - Rationale: Built-in to Next.js, no external dependencies needed

2. **Image Storage Strategy (Dev vs Prod)**
   - Decision: Local filesystem for dev, configurable cloud storage (R2/OSS/COS) for prod
   - Rationale: Fast local development, production scalability

3. **JWT Implementation for Next.js App Router**
   - Decision: Use `jose` library for JWT in HttpOnly cookies
   - Rationale: Edge-compatible, modern, maintained by Next.js team

4. **Prisma Image URL Storage Pattern**
   - Decision: Store only public URLs in database, handle upload separately
   - Rationale: Keeps database size manageable, flexible storage backends

5. **Premium Chinese UI Design System**
   - Decision: Custom TailwindCSS design with Chinese-optimized typography
   - Rationale: Full control, no heavyweight component library dependencies

*See `research.md` for detailed findings.*

## Phase 1: Design Artifacts

### Data Model

**File**: `data-model.md` ✅ COMPLETE

Entities:
- `User` (id, student_no, password_hash, nickname, role, created_at, deleted_at)
- `Item` (id, seller_id, title, price, category[8], condition, description, negotiable, contact_phone, contact_wechat, status, view_count, created_at, updated_at)
- `ItemImage` (id, item_id, url, sort_order, created_at)
- `AdminAction` (id, admin_id, target_type, target_id, action, reason, created_at)

Categories: TEXTBOOKS, DIGITAL, DAILY, CLOTHING, ELECTRONICS, SPORTS, HOBBY, OTHER (8 categories with Chinese labels)

### API Contracts

**Directory**: `contracts/` ✅ COMPLETE

**File**: `contracts/openapi.yaml` - OpenAPI 3.0 specification

REST endpoints for:
- Authentication: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
- Items: `GET /api/items`, `POST /api/items`, `GET /api/items/[id]`, `PATCH /api/items/[id]`, `DELETE /api/items/[id]`
- View tracking: `POST /api/items/[id]/view`
- Upload: `POST /api/upload`
- Admin: `GET /api/admin/items`, `DELETE /api/users/[id]`, `GET /api/admin/actions`

### Quickstart Guide

**File**: `quickstart.md` ✅ COMPLETE

Local development setup:
1. Install dependencies (Node.js 20+, Next.js 15, React 19, TailwindCSS 4.x)
2. Configure environment variables (DATABASE_URL, JWT_SECRET, UPLOAD_PROVIDER)
3. Run Prisma migrations
4. Seed admin user
5. Start dev server

## Phase 1: Post-Design Constitution Check

**Status**: ✅ PASSED - Re-evaluated after design artifacts complete

All design decisions remain compliant with the constitution:
- Type safety through TypeScript 5.x + Prisma
- Simple, explicit code patterns (no over-engineering)
- Server-side validation and authorization
- Error handling and graceful degradation
- Incremental delivery with clear V1 scope
- Testing strategy focused on critical paths

No violations introduced during design phase.

## Phase 2: Implementation Tasks

**File**: `tasks.md` (generated by `/speckit.tasks` command)

Tasks organized by dependency order, covering:
- Database setup and migrations
- Authentication system
- Item CRUD operations
- Image upload handling
- UI components and pages
- Testing
