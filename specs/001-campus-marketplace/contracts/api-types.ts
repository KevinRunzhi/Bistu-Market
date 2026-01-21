# API Types Contract

**Feature**: Campus Second-Hand Marketplace
**Date**: 2026-01-19
**Format**: TypeScript types

This file defines shared TypeScript types for API requests and responses. These types are used by both frontend (client-side) and backend (route handlers) to ensure type safety.

```typescript
// ============================================================================
// Common Types
// ============================================================================

/**
 * Standard API error response
 */
export interface ApiError {
  error: string // User-facing error message
  details?: Record<string, string[]> // Field-level validation errors
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  hasPrevPage: boolean
  hasNextPage: boolean
  currentPage?: number // For offset-based pagination
  totalPages?: number // For offset-based pagination
  nextCursor?: string // For cursor-based pagination
}

/**
 * API response wrapper (for list endpoints)
 */
export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

// ============================================================================
// Authentication Types
// ============================================================================

/**
 * User role enum
 */
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

/**
 * User object (public fields)
 */
export interface User {
  id: string
  studentNo: string
  nickname: string | null
  role: UserRole
  createdAt: string // ISO 8601 datetime
}

/**
 * Current user (authenticated session)
 */
export interface CurrentUser extends User {
  iat?: number // JWT issued at (optional)
  exp?: number // JWT expiration (optional)
}

/**
 * Register request
 */
export interface RegisterRequest {
  studentNo: string // Required, unique, max 50 chars
  password: string // Required, 8-100 chars
  nickname?: string // Optional, max 100 chars
}

/**
 * Register response
 */
export interface RegisterResponse {
  user: User
}

/**
 * Login request
 */
export interface LoginRequest {
  studentNo: string
  password: string
}

/**
 * Login response
 */
export interface LoginResponse {
  user: User
}

/**
 * Logout response
 */
export interface LogoutResponse {
  success: true
}

/**
 * Get current user response
 */
export interface GetCurrentUserResponse {
  user: CurrentUser | null
}

// ============================================================================
// Item Types
// ============================================================================

/**
 * Item category enum
 */
export enum ItemCategory {
  TEXTBOOKS = 'TEXTBOOKS',
  DIGITAL = 'DIGITAL',
  DAILY_NECESSITIES = 'DAILY_NECESSITIES',
  CLOTHING = 'CLOTHING',
  OTHER = 'OTHER',
}

/**
 * Item condition enum
 */
export enum ItemCondition {
  NEW = 'NEW',
  LIKE_NEW = 'LIKE_NEW',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
}

/**
 * Item status enum
 */
export enum ItemStatus {
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  REMOVED = 'REMOVED',
  ADMIN_REMOVED = 'ADMIN_REMOVED',
}

/**
 * Contact type enum
 */
export enum ContactType {
  PHONE = 'PHONE',
  WECHAT = 'WECHAT',
  BOTH = 'BOTH',
}

/**
 * Item image object
 */
export interface ItemImage {
  id: string
  url: string
  sortOrder: number
}

/**
 * Item object (full details)
 */
export interface Item {
  id: string
  sellerId: string
  title: string
  price: number // Decimal as number (e.g., 99.99)
  category: ItemCategory
  condition: ItemCondition
  description: string
  negotiable: boolean
  status: ItemStatus
  viewCount: number
  createdAt: string // ISO 8601 datetime
  updatedAt: string // ISO 8601 datetime

  // Relations
  seller: {
    id: string
    nickname: string | null
  }
  images: ItemImage[]

  // Contact info (only included if authorized)
  contactPhone?: string | null
  contactWechat?: string | null
}

/**
 * Item object (list card - minimal fields)
 */
export interface ItemCard {
  id: string
  title: string
  price: number
  category: ItemCategory
  status: ItemStatus
  viewCount: number
  createdAt: string

  // First image (thumbnail)
  thumbnail: string | null
}

/**
 * Sort options for item list
 */
export enum ItemSortOption {
  NEWEST = 'newest',
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  VIEWS = 'views',
}

/**
 * Query parameters for item list
 */
export interface ItemListQuery {
  page?: number // For offset-based pagination
  pageSize?: number // Default: 20
  cursor?: string // For cursor-based pagination
  category?: ItemCategory // Filter by category
  search?: string // Search by title keyword
  sort?: ItemSortOption // Default: newest
}

// ============================================================================
// Item Creation and Management Types
// ============================================================================

/**
 * Create item request
 */
export interface CreateItemRequest {
  title: string // Required, 5-200 chars
  price: number // Required, >= 0
  category: ItemCategory // Required
  condition: ItemCondition // Required
  description: string // Required, 10-5000 chars
  negotiable: boolean // Required
  contactType: ContactType // Required
  contactPhone?: string // Required if contactType is PHONE or BOTH
  contactWechat?: string // Required if contactType is WECHAT or BOTH
  images: string[] // Array of image URLs (1-9 images)
  policyAgreed: boolean // Required, must be true
}

/**
 * Create item response
 */
export interface CreateItemResponse {
  itemId: string
}

/**
 * Update item request
 */
export interface UpdateItemRequest {
  title?: string
  price?: number
  category?: ItemCategory
  condition?: ItemCondition
  description?: string
  negotiable?: boolean
  contactType?: ContactType
  contactPhone?: string
  contactWechat?: string
  images?: string[] // Replace all images
}

/**
 * Update item response
 */
export interface UpdateItemResponse {
  success: true
}

/**
 * Mark item as sold request
 */
export interface MarkSoldRequest {
  // No body required
}

/**
 * Mark item as sold response
 */
export interface MarkSoldResponse {
  status: ItemStatus.SOLD
}

/**
 * Remove item request
 */
export interface RemoveItemRequest {
  // No body required
}

/**
 * Remove item response
 */
export interface RemoveItemResponse {
  status: ItemStatus.REMOVED
}

// ============================================================================
// My Items Types
// ============================================================================

/**
 * My items response (seller's listings)
 */
export interface MyItemsResponse {
  data: Item[] // Full item objects with all statuses
}

// ============================================================================
// Admin Types
// ============================================================================

/**
 * Admin target type enum
 */
export enum AdminTargetType {
  ITEM = 'ITEM',
  USER = 'USER',
}

/**
 * Admin action type enum
 */
export enum AdminActionType {
  REMOVE_ITEM = 'REMOVE_ITEM',
  DELETE_USER = 'DELETE_USER',
}

/**
 * Admin action record
 */
export interface AdminAction {
  id: string
  adminId: string
  targetType: AdminTargetType
  targetId: string
  action: AdminActionType
  reason: string | null
  createdAt: string
}

/**
 * User object (admin view - includes deleted)
 */
export interface AdminUser extends User {
  deletedAt: string | null
}

/**
 * Admin item list query
 */
export interface AdminItemListQuery {
  page?: number // Default: 1
  pageSize?: number // Default: 20
  status?: ItemStatus // Filter by status
  sellerId?: string // Filter by seller
}

/**
 * Admin item list response
 */
export interface AdminItemListResponse {
  data: Item[] // All items across all statuses
  meta: PaginationMeta
}

/**
 * Admin user list query
 */
export interface AdminUserListQuery {
  page?: number // Default: 1
  pageSize?: number // Default: 20
  search?: string // Search by student_no or nickname
}

/**
 * Admin user list response
 */
export interface AdminUserListResponse {
  data: AdminUser[]
  meta: PaginationMeta
}

/**
 * Admin remove item request
 */
export interface AdminRemoveItemRequest {
  reason?: string // Optional reason for removal
}

/**
 * Admin remove item response
 */
export interface AdminRemoveItemResponse {
  status: ItemStatus.ADMIN_REMOVED
}

/**
 * Admin delete user request
 */
export interface AdminDeleteUserRequest {
  reason?: string // Optional reason for deletion
}

/**
 * Admin delete user response
 */
export interface AdminDeleteUserResponse {
  success: true
}

// ============================================================================
// Upload Types
// ============================================================================

/**
 * Upload response
 */
export interface UploadResponse {
  url: string // Public URL of uploaded image
}

// ============================================================================
// API Endpoint Signatures
// ============================================================================

/**
 * Authentication endpoints
 */
export interface AuthApi {
  register(req: RegisterRequest): Promise<RegisterResponse>
  login(req: LoginRequest): Promise<LoginResponse>
  logout(): Promise<LogoutResponse>
  getCurrentUser(): Promise<GetCurrentUserResponse>
}

/**
 * Item endpoints
 */
export interface ItemsApi {
  list(query: ItemListQuery): Promise<PaginatedResponse<ItemCard>>
  get(id: string): Promise<Item>
}

/**
 * My items endpoints
 */
export interface MyItemsApi {
  list(): Promise<MyItemsResponse>
  update(id: string, req: UpdateItemRequest): Promise<UpdateItemResponse>
  markSold(id: string): Promise<MarkSoldResponse>
  remove(id: string): Promise<RemoveItemResponse>
}

/**
 * Upload endpoints
 */
export interface UploadApi {
  upload(file: File): Promise<UploadResponse>
}

/**
 * Admin endpoints
 */
export interface AdminApi {
  listItems(query: AdminItemListQuery): Promise<AdminItemListResponse>
  removeItem(id: string, req: AdminRemoveItemRequest): Promise<AdminRemoveItemResponse>
  listUsers(query: AdminUserListQuery): Promise<AdminUserListResponse>
  deleteUser(id: string, req: AdminDeleteUserRequest): Promise<AdminDeleteUserResponse>
}
```

---

## Usage Example

```typescript
// Frontend: Typed API calls
import type { Item, ItemListQuery } from '@/types/api'

async function getItems(query: ItemListQuery): Promise<Item[]> {
  const params = new URLSearchParams(query as any)
  const res = await fetch(`/api/items?${params}`)
  if (!res.ok) throw new Error('Failed to fetch items')
  const json = await res.json()
  return json.data
}

// Backend: Typed route handler
import type { CreateItemRequest } from '@/types/api'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const body: CreateItemRequest = await req.json()

  // Type-safe access
  const item = await prisma.item.create({
    data: {
      title: body.title,
      price: body.price,
      category: body.category,
      // ... other fields
    },
  })

  return Response.json({ itemId: item.id })
}
```

---

**Status**: ✅ Complete - TypeScript types defined for all API endpoints
