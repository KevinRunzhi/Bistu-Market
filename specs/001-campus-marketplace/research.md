# Research: Campus Marketplace Technical Decisions

**Feature**: Campus Second-Hand Marketplace
**Branch**: 001-campus-marketplace
**Date**: 2026-01-20
**Status**: Complete

## Overview

This document captures research findings and technical decisions for the campus marketplace implementation. All decisions align with the project constraints: single-repo full-stack Next.js (App Router), PostgreSQL with Prisma, JWT auth in HttpOnly cookies, and minimal V1 scope.

**Technology Stack**:
- TypeScript 5.x (Node.js 20+ LTS)
- Next.js 15.x (App Router)
- React 19.x
- Prisma 6.x (ORM)
- TailwindCSS 4.x
- bcryptjs (password hashing)
- jose (JWT)

---

## Decision 1: Authentication Strategy

**Decision**: JWT tokens stored in HttpOnly cookies with server-side validation on every request.

**Rationale**:
- **Security**: HttpOnly cookies prevent XSS attacks (vs localStorage which is vulnerable to JavaScript access)
- **Simplicity**: No need for complex token refresh logic (V1 scope doesn't require refresh tokens)
- **Next.js Native**: Works seamlessly with Next.js middleware and server components
- **Session Management**: Cookie-based sessions automatically handle persistence across page navigations
- **Campus Scale**: For 5,000-20,000 users, JWT verification is performant without requiring session storage (Redis)

**Alternatives Considered**:
1. **localStorage tokens**: Rejected due to XSS vulnerability (constitution violation: security)
2. **Session-based with server storage**: Rejected due to additional infrastructure (Redis/database) and complexity
3. **NextAuth.js**: Rejected as over-engineering for V1 (single auth method, no OAuth providers)
4. **JWT with refresh tokens**: Rejected as unnecessary complexity for campus-scale app

**Implementation Details**:
- Library: `jose` (standard, well-maintained, no dependencies on crypto libraries)
- Token payload: `{ userId, role, exp }` (minimal claims, 24-hour expiration)
- Cookie settings: `HttpOnly`, `Secure` (production), `SameSite=Strict`, `Path=/`
- Validation: Middleware checks for valid token on protected routes, decodes and attaches user to request

---

## Decision 2: Password Hashing

**Decision**: bcrypt with 10 salt rounds.

**Rationale**:
- **Industry Standard**: Battle-tested, widely adopted, considered best practice
- **Adaptive**: Work factor can be increased as hardware improves
- **Library**: `bcryptjs` (pure JavaScript implementation, no native dependencies - easier deployment)
- **Performance**: 10 salt rounds balances security (200-300ms hash time) with user experience

**Alternatives Considered**:
1. **Argon2**: Rejected due to native dependencies (deployment complexity)
2. **scrypt**: Rejected due to less library support in JavaScript ecosystem
3. **SHA-256/512**: Rejected as too fast (vulnerable to brute force) without additional iterations

**Implementation Details**:
- Registration: Hash password before storing in database
- Login: Compare input password with stored hash using `bcrypt.compare()`
- Validation: Password length 8-100 characters (enforced at registration)

---

## Decision 3: Image Upload Strategy

**Decision**: Local filesystem for development, configurable object storage for production (R2/OSS/COS via provider abstraction).

**Rationale**:
- **Development Simplicity**: Local storage requires no external services, easier local development
- **Production Scalability**: Object storage (CDN-backed) provides better performance and reliability
- **Cost-Effective**: Cloudflare R2 offers free egress, suitable for campus-scale app
- **Provider Abstraction**: Single upload interface (`upload.ts`) with backend switching via environment variable
- **URL Persistence**: Store only public URLs in database (decouples storage from data model)

**Alternatives Considered**:
1. **Base64 in database**: Rejected due to bloat, poor query performance, backup size
2. **Database BLOB columns**: Rejected due to complexity, backup/restore issues
3. **S3-only**: Rejected due to AWS egress costs and development friction
4. **Local-only for production**: Rejected due to scalability concerns, no CDN

**Implementation Details**:
- **Development**: Store in `public/uploads/` directory, serve as static files
- **Production**: Upload to R2/OSS/COS, return CDN URL
- **Validation**: File type (jpg, jpeg, png, webp), max size 5MB per image, max 9 images per listing
- **Naming**: UUID filenames to prevent collisions and path traversal
- **Cleanup**: V1 - no automatic cleanup (manual or future cron job)

---

## Decision 4: Database ORM and Migrations

**Decision**: Prisma ORM with auto-generated migrations.

**Rationale**:
- **Type Safety**: Generates TypeScript types from schema, end-to-end type safety from DB to frontend
- **Developer Experience**: Excellent Prisma Studio for data inspection, intuitive schema syntax
- **Migration Management**: Auto-generated migrations with rollback support
- **Next.js Integration**: Works seamlessly with Next.js App Router and server components
- **Query Performance**: Efficient query generation, prevents N+1 with `include` syntax
- **Community**: Large community, excellent documentation, well-maintained

**Alternatives Considered**:
1. **Raw SQL (pg library)**: Rejected due to no type safety, boilerplate, SQL injection risk
2. **Drizzle ORM**: Rejected due to less mature ecosystem, smaller community
3. **TypeORM**: Rejected due to heavier, more complex API, decorator-based (less TypeScript-first)
4. **Knex.js**: Rejected as query builder (not full ORM), less type safety

**Implementation Details**:
- **Schema File**: `prisma/schema.prisma` (single source of truth)
- **Migrations**: Auto-generated via `npx prisma migrate dev`, manually reviewed before commit
- **Seed Script**: `prisma/seed.ts` for initial admin user creation
- **Client Singleton**: `lib/db.ts` exports single PrismaClient instance (prevents connection exhaustion)

---

## Decision 5: API Design Pattern

**Decision**: REST endpoints using Next.js route handlers (`app/api/*/route.ts`).

**Rationale**:
- **Framework Convention**: Next.js native pattern, no additional routing libraries
- **Simplicity**: REST is well-understood, easy to test, no GraphQL overhead
- **Incremental**: Easy to add endpoints incrementally as features are built
- **Type Safety**: Shared TypeScript types (`contracts/api-types.ts`) between frontend and backend
- **CORS**: Same-origin (no CORS complexity) since frontend and backend are same Next.js app

**Alternatives Considered**:
1. **GraphQL**: Rejected as over-engineering for V1 (no complex nested queries, no real-time needs)
2. **tRPC**: Rejected as additional abstraction layer, less standard for team familiarization
3. **External API server**: Rejected due to complexity (two deployables, violates single-service constraint)

**Implementation Details**:
- **Route Structure**: RESTful nouns (`/api/items`, `/api/auth/login`)
- **HTTP Methods**: GET (read), POST (create), PATCH (update), DELETE (delete)
- **Status Codes**: 200 (success), 400 (validation), 401 (unauthorized), 403 (forbidden), 404 (not found), 500 (server error)
- **Request/Response**: JSON for all endpoints, multipart/form-data for file upload
- **Authentication**: Middleware validates JWT, attaches user object to request
- **Validation**: Server-side using validator schemas
- **Error Responses**: Consistent format `{ error: string, details?: fieldErrors }`

---

## Decision 6: State Management

**Decision**: React Server Components with minimal client state (URL params for search/filter/sort).

**Rationale**:
- **Server-First**: Next.js 15 App Router defaults to Server Components (fetch data on server, render HTML)
- **No Client State Library**: For V1 scope, no need for Redux/Zustand (form state, modals use React state)
- **URL as State**: Search queries, filters, and sort options stored in URL params (shareable, bookmarkable)
- **Performance**: Server components reduce JavaScript bundle size, improve initial load
- **Simplicity**: Less boilerplate, fewer concepts to learn

**Alternatives Considered**:
1. **Redux Toolkit**: Rejected as overkill for V1 (no complex state relationships, no time-travel debugging needed)
2. **Zustand**: Rejected as unnecessary complexity for form-based interactions
3. **React Query**: Rejected as Next.js server components handle data fetching (no client-side fetching for V1)
4. **Context API for global state**: Rejected as authentication handled by server (no client-side auth state)

**Implementation Details**:
- **Server Components**: Default, fetch data directly in page components
- **Client Components**: Only for interactivity (forms, modals, buttons)
- **URL State**: `useSearchParams()` for search/filter/sort
- **Form State**: Uncontrolled with React state or React Hook Form
- **Modals**: React state (`isOpen`, `onOpen`, `onClose`) passed to Modal component

---

## Decision 7: Testing Strategy

**Decision**: Three-tier testing: Vitest (unit/integration), React Testing Library (component), Playwright (E2E).

**Rationale**:
- **Constitution Compliance**: Testing standards requirement (Principle II) - core business logic must be covered
- **Pyramid Approach**: Many fast unit tests, fewer integration tests, minimal E2E tests
- **Unit Tests**: Business logic (auth helpers, validators, upload logic) - fast, isolated
- **Integration Tests**: API endpoints (auth, items, admin) - test request/response, database interactions
- **E2E Tests**: Critical user flows (register, browse, post, admin) - test full stack

**Alternatives Considered**:
1. **Jest**: Rejected in favor of Vitest (faster, better ESM support, native to Vite)
2. **Cypress**: Rejected as heavier than Playwright, slower E2E tests
3. **No E2E tests**: Rejected due to constitution requirement (verifiable behavior)
4. **100% test coverage**: Rejected as diminishing returns (focus on critical paths per constitution)

**Implementation Details**:
- **Unit Tests**: `tests/unit/` - Vitest for pure functions
- **Integration Tests**: `tests/integration/` - Vitest for API routes
- **Component Tests**: React Testing Library for form validation and UI behavior
- **E2E Tests**: `tests/e2e/` - Playwright for user flows
- **Test Database**: Separate PostgreSQL database or transactions (rollback after each test)
- **Coverage Target**: Core paths (auth, authorization, item validation, admin actions)

---

## Decision 8: UI Component Strategy

**Decision**: TailwindCSS 4.x for styling + custom React components (no component library).

**Rationale**:
- **Flexibility**: Custom components avoid library constraints
- **Learning**: Team learns TailwindCSS fundamentals (transferable skill)
- **Bundle Size**: Only ship used CSS (Tailwind purges unused styles)
- **Consistency**: Design tokens defined in `tailwind.config.ts`
- **V1 Scope**: No need for complex component library

**Alternatives Considered**:
1. **Material UI (MUI)**: Rejected as heavy bundle size, opinionated design
2. **Chakra UI**: Rejected as additional dependency, learning curve
3. **shadcn/ui**: Considered but rejected for V1 (copy-paste components add maintenance)
4. **Plain CSS**: Rejected due to inconsistency, no design tokens

**Implementation Details**:
- **TailwindCSS 4.x**: Utility-first styling with Chinese-optimized typography
- **Design Tokens**: Colors, spacing, border radius, shadows
- **Components**: `components/ui/` for reusable UI primitives (Card, Button, Input, Modal)
- **Feature Components**: `components/` for marketplace-specific components (ItemCard, ItemGrid, ContactModal)
- **4:3 Card Grid**: `aspect-[4/3]` utility for card containers

---

## Decision 9: Pagination Strategy

**Decision**: Offset-based pagination for all feeds (page + limit query params).

**Rationale**:
- **Simplicity**: Easy to implement with Prisma's `skip` and `take`
- **Campus Scale**: For 100-1000 items, offset-based performance is acceptable
- **Sort Flexibility**: Works with all sort options (newest, price, most viewed)
- **User Experience**: Traditional page navigation (1, 2, 3...) is familiar

**Alternatives Considered**:
1. **Cursor-based**: Rejected as more complex, not needed for current scale
2. **Infinite scroll**: Rejected due to complexity, harder to navigate

**Implementation Details**:
- **Query Params**: `?page=1&limit=20` (default: page=1, limit=20)
- **Response**: Includes pagination metadata `{ page, limit, total, totalPages }`
- **Max Limit**: Enforce maximum 100 items per page to prevent large payloads

---

## Decision 10: View Count Increment

**Decision**: Non-blocking increment on item detail view (fire-and-forget).

**Rationale**:
- **Performance**: Doesn't block page render
- **Simplicity**: No need for background jobs or Redis
- **Acceptable Tradeoff**: View counts can be gamed but acceptable for V1

**Implementation Details**:
- **Trigger**: When authenticated user views item detail
- **Implementation**: Async function call, errors logged but don't fail request

---

## Summary

All technical decisions have been researched and documented. Key choices prioritize simplicity, security, and alignment with Next.js best practices while meeting V1 scope requirements.

**Status**: ✅ Complete - Proceed to Phase 1
