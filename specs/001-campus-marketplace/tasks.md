# Tasks: Campus Second-Hand Marketplace

**Input**: Design documents from `/specs/001-campus-marketplace/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅, quickstart.md ✅

**Tests**: Automated tests are included per constitution requirement (Principle II: Testing Standards) and plan.md testing coverage.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

## Path Conventions

- **Next.js App Router**: `app/` for pages and API routes
- **Components**: `components/` for React components
- **Shared Logic**: `lib/` for utilities and business logic
- **Database**: `prisma/` for schema and migrations
- **Tests**: `tests/` for all test files
- **Types**: `types/` for TypeScript type definitions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create Next.js 15 project with TypeScript, App Router, TailwindCSS 4.x
- [X] T002 Initialize Prisma 5.x with PostgreSQL adapter in prisma/schema.prisma
- [X] T003 [P] Configure ESLint and Prettier with .eslintrc.json and .prettierrc
- [X] T004 [P] Configure Vitest for unit/integration tests in vitest.config.ts
- [X] T005 [P] Configure Playwright for E2E tests in playwright.config.ts
- [X] T006 [P] Configure React Testing Library in vitest.config.ts
- [X] T007 [P] Create environment variable template in .env.example
- [X] T008 [P] Setup TypeScript configuration in tsconfig.json
- [X] T009 [P] Create project directory structure (app, components, lib, tests, types, prisma, public/uploads)
- [X] T010 [P] Install core dependencies (next@15, react@19, prisma@5, bcryptjs, jose, @prisma/client, vitest, @testing-library/react, playwright)
- [X] T011 [P] Configure TailwindCSS 4.x with Chinese-optimized fonts in app/globals.css

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T012 Define Prisma schema (User, Item, ItemImage, AdminAction models with 8 categories and Chinese labels) in prisma/schema.prisma
- [X] T013 Generate initial database migration with npx prisma migrate dev --name init
- [X] T014 [P] Implement JWT token generation/validation in lib/auth.ts (using jose library)
- [X] T015 [P] Implement password hashing in lib/auth.ts (using bcryptjs, 10 rounds)
- [X] T016 [P] Create Prisma client singleton in lib/prisma.ts
- [X] T017 [P] Implement authentication middleware in middleware.ts (validates JWT from HttpOnly cookie)
- [X] T018 [P] Create API error response helper in lib/errors.ts
- [X] T019 Create admin seed script in prisma/seed.ts (creates ADMIN001 user)
- [X] T020 Run database seed with npx prisma db seed
- [X] T021 [P] Create UI primitives (Button, Input, Modal, Card with 4:3 aspect ratio) in components/ui/
- [X] T022 [P] Create root layout with Chinese fonts in app/layout.tsx
- [X] T023 [P] Create base layout component for guest pages in app/(public)/layout.tsx
- [X] T024 [P] Create base layout component for authenticated pages in app/(authed)/layout.tsx with navigation

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Browse Marketplace as Guest (Priority: P1) 🎯 MVP

**Goal**: Guests can view item feed in premium Chinese UI with 4:3 card grid layout, pagination, search box visible but login-gated

**Independent Test**: Visit homepage as guest, verify feed displays items with 4:3 card grid (title, price, category, thumbnail), pagination controls, search box prompts login when clicked

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T025 [P] [US1] Unit test for Item model validation in tests/unit/item.test.ts
- [X] T026 [P] [US1] Integration test for GET /api/items (guest feed, ACTIVE only) in tests/integration/items.test.ts
- [X] T027 [P] [US1] E2E test for guest browsing flow in tests/e2e/browse-flow.spec.ts

### Implementation for User Story 1

- [X] T028 [P] [US1] Create GET /api/items route handler in app/api/items/route.ts (fetch ACTIVE items with offset-based pagination, supports search/filter/sort params but requires login to use)
- [X] T029 [US1] Implement ItemCard component in components/ItemCard.tsx (4:3 aspect ratio card, displays title, price, category, thumbnail)
- [X] T030 [US1] Create ItemGrid component in components/ItemGrid.tsx (responsive grid with 4:3 cards)
- [X] T031 [US1] Create SearchBar component in components/SearchBar.tsx (visible to all, prompts login when guest attempts to search)
- [X] T032 [US1] Create CategoryFilter component in components/CategoryFilter.tsx (visible to all, prompts login when guest attempts to filter)
- [X] T033 [US1] Create SortOptions component in components/SortOptions.tsx (visible to all, prompts login when guest attempts to sort)
- [X] T034 [US1] Create homepage/feed in app/(public)/page.tsx (fetches and displays items using ItemGrid, category filter, sort options, search bar)
- [X] T035 [US1] Implement offset-based pagination in homepage (page number navigation)
- [X] T036 [US1] Add loading state to homepage feed
- [X] T037 [US1] Add empty state to homepage feed (no items message)
- [X] T038 [US1] Add error state to homepage feed
- [X] T039 [US1] Apply premium Chinese UI styling (Chinese typography, polished design)

**Checkpoint**: At this point, User Story 1 should be fully functional - guests can browse feed independently

---

## Phase 4: User Story 2 - Register and Browse with Full Access (Priority: P2)

**Goal**: Users can register, login, view item details, search/filter/sort, reveal contact info via modal with safety disclaimer

**Independent Test**: Register account, login, view item details, use search/filter/sort, click "Show Contact Info" to see seller info in modal with safety warning

### Tests for User Story 2

- [X] T040 [P] [US2] Unit test for auth logic in tests/unit/auth.test.ts (password hashing, JWT validation)
- [X] T041 [P] [US2] Integration test for POST /api/auth/register in tests/integration/auth.test.ts
- [X] T042 [P] [US2] Integration test for POST /api/auth/login in tests/integration/auth.test.ts
- [X] T043 [P] [US2] Integration test for GET /api/items/:id in tests/integration/items.test.ts
- [X] T044 [P] [US2] Integration test for POST /api/items/:id/view (view count increment) in tests/integration/items.test.ts
- [X] T045 [P] [US2] E2E test for register → login → view details flow in tests/e2e/auth-flow.spec.ts

### Implementation for User Story 2

- [X] T046 [P] [US2] Create POST /api/auth/register route handler in app/api/auth/register/route.ts (hash password with bcryptjs, create user, set JWT cookie)
- [X] T047 [P] [US2] Create POST /api/auth/login route handler in app/api/auth/login/route.ts (verify credentials with bcryptjs, set JWT cookie)
- [X] T048 [P] [US2] Create POST /api/auth/logout route handler in app/api/auth/logout/route.ts (clear JWT cookie)
- [X] T049 [P] [US2] Create GET /api/auth/me route handler in app/api/auth/me/route.ts (return current user from JWT)
- [X] T050 [P] [US2] Create registration page in app/(public)/register/page.tsx with form (studentNo, password, nickname)
- [X] T051 [P] [US2] Create login page in app/(public)/login/page.tsx with form (studentNo, password)
- [X] T052 [US2] Add logout functionality to authed layout (calls POST /api/auth/logout)
- [X] T053 [P] [US2] Create GET /api/items/[id] route handler in app/api/items/[id]/route.ts (fetch item with images and seller, increment view_count non-blocking)
- [X] T054 [P] [US2] Create POST /api/items/[id]/view route handler in app/api/items/[id]/view/route.ts (increment view_count, non-blocking)
- [X] T055 [P] [US2] Implement search by title keyword in GET /api/items route handler (requires login)
- [X] T056 [P] [US2] Implement category filter in GET /api/items route handler (requires login)
- [X] T057 [P] [US2] Implement sort options (newest, price_asc, price_desc, views) in GET /api/items route handler (requires login)
- [X] T058 [P] [US2] Create ItemGallery component in components/ItemGallery.tsx (displays all item images)
- [X] T059 [P] [US2] Create ContactModal component in components/ContactModal.tsx (reveals seller phone/WeChat with safety disclaimer about offline transactions)
- [X] T060 [US2] Create item detail page in app/(authed)/items/[id]/page.tsx (displays full item details with gallery and contact modal)
- [X] T061 [US2] Enable search bar functionality in homepage feed (filters via search query param, checks auth)
- [X] T062 [US2] Enable category filter functionality in homepage feed (filters via category query param, checks auth)
- [X] T063 [US2] Enable sort dropdown functionality in homepage feed (sorts via sort query param, checks auth)
- [X] T064 [US2] Add loading/empty/error states to item detail page
- [X] T064a [US2] Handle item not found/removed state in item detail page (display "此商品已下架" message when item status is REMOVED or ADMIN_REMOVED)
- [X] T065 [US2] Add loading/empty/error states to search/filter/sort functionality

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - authenticated users can browse with full access

---

## Phase 5: User Story 3 - Post Item Listings with Photos (Priority: P3)

**Goal**: Logged-in users can post items with photo uploads and policy agreement

**Independent Test**: Login, navigate to "Post Item", fill form with all fields, upload photo, agree to policies, submit, verify item appears in feed

### Tests for User Story 3

- [ ] T066 [P] [US3] Unit test for upload validation in tests/unit/upload.test.ts (file type, size limits)
- [ ] T067 [P] [US3] Unit test for policy agreement validation in tests/unit/validators.test.ts
- [ ] T068 [P] [US3] Integration test for POST /api/upload in tests/integration/upload.test.ts
- [ ] T069 [P] [US3] Integration test for POST /api/items (create item) in tests/integration/items.test.ts
- [ ] T070 [P] [US3] E2E test for post item flow in tests/e2e/post-flow.spec.ts

### Implementation for User Story 3

- [ ] T071 [P] [US3] Create POST /api/upload route handler in app/api/upload/route.ts (validate file type jpg/jpeg/png/webp, max 5MB, save to public/uploads/ or cloud, return URL)
- [ ] T072 [P] [US3] Implement image upload helper in lib/images.ts (handles local vs cloud storage based on UPLOAD_PROVIDER env var)
- [ ] T073 [P] [US3] Create PostItemForm component in components/PostItemForm.tsx (fields: title, price, category[8], condition, description, negotiable, contact phone/WeChat, images, policy checkbox)
- [ ] T074 [P] [US3] Implement image upload widget in PostItemForm (drag-and-drop or file picker, preview, remove, 1-9 images)
- [ ] T075 [P] [US3] Implement policy agreement checkbox in PostItemForm (required field, must check to submit)
- [ ] T076 [P] [US3] Implement client-side validation in PostItemForm (required fields, image count limits, price bounds)
- [ ] T077 [US3] Create POST /api/items route handler in app/api/items/route.ts (create item with images, validate policyAgreed=true, associate with authenticated user)
- [ ] T078 [US3] Implement server-side validation in POST /api/items (validate all required fields, check policy agreement, validate image URLs, validate at least one contact method)
- [ ] T079 [US3] Create post page in app/(authed)/post/page.tsx (renders PostItemForm, submits to POST /api/items, redirects to feed or "My Items")
- [ ] T080 [US3] Add loading/empty/error states to post page
- [ ] T081 [US3] Add "Price negotiable" badge to ItemCard when item.negotiable=true
- [ ] T082 [US3] Add category labels in Chinese to ItemCard and category filter

**Checkpoint**: All user stories should now be independently functional - marketplace has both buyers and sellers

---

## Phase 6: User Story 4 - Manage Own Listings (Priority: P4)

**Goal**: Sellers can view, edit, mark sold, or remove their own listings

**Independent Test**: Login, navigate to "My Items", verify all listings shown with status, edit an item, mark as sold, remove an item

### Tests for User Story 4

- [ ] T083 [P] [US4] Integration test for GET /api/my-items in tests/integration/items.test.ts
- [ ] T084 [P] [US4] Integration test for PATCH /api/items/[id] (edit) in tests/integration/items.test.ts
- [ ] T085 [P] [US4] Integration test for PATCH /api/items/[id]/mark-sold in tests/integration/items.test.ts
- [ ] T086 [P] [US4] Integration test for DELETE /api/items/[id] (remove) in tests/integration/items.test.ts
- [ ] T087 [P] [US4] Integration test for authorization (seller can only edit own items) in tests/integration/authz.test.ts

### Implementation for User Story 4

- [ ] T088 [P] [US4] Create GET /api/my-items route handler in app/api/my-items/route.ts (fetch current user's items with all statuses)
- [ ] T089 [P] [US4] Create PATCH /api/items/[id] route handler in app/api/items/[id]/route.ts (update item fields, verify seller ownership)
- [ ] T090 [P] [US4] Create POST /api/my-items/[id]/mark-sold route handler in app/api/my-items/[id]/mark-sold/route.ts (set status=SOLD, verify seller ownership)
- [ ] T091 [P] [US4] Create DELETE /api/items/[id] route handler in app/api/items/[id]/route.ts (set status=REMOVED, verify seller ownership)
- [ ] T092 [P] [US4] Create "My Items" page in app/(authed)/my-items/page.tsx (displays seller's items with status badges in Chinese)
- [ ] T093 [US4] Add edit button to each item in "My Items" page (opens edit form)
- [ ] T094 [US4] Create edit item page in app/(authed)/my-items/[id]/edit/page.tsx (pre-fills PostItemForm with existing data, submits to PATCH /api/items/[id])
- [ ] T095 [US4] Add "Mark as Sold" button to each item in "My Items" page (calls POST /api/my-items/[id]/mark-sold)
- [ ] T096 [US4] Add "Remove" button to each item in "My Items" page (calls DELETE /api/items/[id])
- [ ] T097 [US4] Add status badges (在售/已售/已下架/管理员下架) to items in "My Items" page
- [ ] T098 [US4] Hide "Show Contact Info" button for items with status=SOLD
- [ ] T099 [US4] Add loading/empty/error states to "My Items" page
- [ ] T099a [US4] Add "Reactivate" button for items with status=REMOVED in "My Items" page (changes status back to ACTIVE, calls PATCH /api/items/[id] with status=ACTIVE)
- [ ] T099b [US4] Handle 401 responses globally with redirect to login page with return URL (in middleware.ts or error handler)

**Checkpoint**: Sellers can now manage their inventory - core marketplace loop is complete

---

## Phase 7: User Story 5 - Admin Content Moderation (Priority: P5)

**Goal**: Admins can view all listings, remove items, delete users

**Independent Test**: Login as admin, navigate to admin dashboard, view all items/users, remove an item, delete a test user

### Tests for User Story 5

- [X] T100 [P] [US5] Integration test for GET /api/admin/items in tests/integration/admin.test.ts
- [X] T101 [P] [US5] Integration test for PATCH /api/admin/items/[id]/remove in tests/integration/admin.test.ts
- [X] T102 [P] [US5] Integration test for GET /api/admin/users in tests/integration/admin.test.ts
- [X] T103 [P] [US5] Integration test for DELETE /api/admin/users/[id] in tests/integration/admin.test.ts
- [X] T104 [P] [US5] Integration test for authorization (admin-only endpoints) in tests/integration/authz.test.ts
- [X] T105 [P] [US5] E2E test for admin moderation flow in tests/e2e/admin-flow.spec.ts

### Implementation for User Story 5

- [X] T106 [P] [US5] Create GET /api/admin/items route handler in app/api/admin/items/route.ts (fetch all items with seller info, filter by status/userId, verify admin role)
- [X] T107 [P] [US5] Create PATCH /api/admin/items/[id]/remove route handler in app/api/admin/items/[id]/remove/route.ts (set status=ADMIN_REMOVED, create AdminAction record, verify admin role)
- [X] T108 [P] [US5] Create GET /api/admin/users route handler in app/api/admin/users/route.ts (fetch all users with deletedAt, search by studentNo/nickname, verify admin role)
- [X] T109 [P] [US5] Create DELETE /api/admin/users/[id] route handler in app/api/admin/users/[id]/route.ts (soft delete user, mark all user's items as ADMIN_REMOVED via transaction, create AdminAction record, verify admin role)
- [X] T110 [P] [US5] Implement admin role check helper in lib/auth.ts (middleware and route helpers)
- [X] T111 [US5] Create admin dashboard page in app/admin/page.tsx (displays all items with seller info, status filter, remove button, reason input)
- [X] T112 [US5] Add items table to admin dashboard (columns: title, seller, status, created_at, actions)
- [X] T113 [US5] Add users section to admin dashboard with table (columns: studentNo, nickname, role, deletedAt, actions)
- [X] T114 [US5] Add "Remove" button for items in admin dashboard (opens reason modal, calls PATCH /api/admin/items/[id]/remove)
- [X] T115 [US5] Add "Delete User" button for users in admin dashboard (opens reason modal, calls DELETE /api/admin/users/[id])
- [X] T116 [US5] Add Admin Removed badge to items in seller's "My Items" view
- [X] T117 [US5] Add loading/empty/error states to admin dashboard
- [X] T118 [US5] Add admin-only navigation link in authed layout (visible only when user.role=ADMIN)

**Checkpoint**: Platform safety and moderation complete - full V1 marketplace functionality delivered

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T119 [P] Add input validation schemas with Zod in lib/validation.ts (reuse across all forms)
- [X] T120 [P] Add consistent error handling across all API routes (use lib/errors.ts helper)
- [X] T121 [P] Add loading spinners to all pages/components
- [X] T122 [P] Add 404 Not Found page in app/not-found.tsx
- [X] T123 [P] Add 500 Server Error page in app/error.tsx
- [X] T124 [P] Optimize images with Next.js Image component in ItemCard and ItemGallery
- [X] T125 [P] Add metadata (title, description) to all pages for SEO
- [X] T126 [P] Add favicon and app icons to public/ directory
- [X] T127 [P] Review and fix all TypeScript type errors
- [X] T128 [P] Run ESLint and fix all warnings
- [X] T129 [P] Add accessibility attributes (ARIA labels) to all interactive components
- [X] T130 [P] Ensure Chinese typography is optimized across all pages (font-family, line-height)
- [X] T131 Run all unit tests and ensure 80%+ coverage on business logic
- [ ] T132 Run all integration tests and ensure all API endpoints covered
- [ ] T133 Run all E2E tests and ensure all critical user flows pass
- [ ] T134 Performance test: Verify page loads <2s for 95th percentile
- [ ] T135 Performance test: Verify API responses <500ms for 95th percentile
- [X] T136 Security audit: Verify all inputs validated server-side
- [X] T137 Security audit: Verify JWT cookies are HttpOnly and Secure (production)
- [X] T138 Security audit: Verify passwords never logged or exposed in API responses
- [ ] T139 Run quickstart.md validation (fresh setup, verify all steps work)
- [X] T140 Update README.md with project overview and quickstart link

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion (T001-T011) - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion (T012-T024)
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (US1 → US2 → US3 → US4 → US5)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1 - Guest Browsing)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2 - Auth & Full Access)**: Can start after Foundational (Phase 2) - Extends US1 but independently testable
- **User Story 3 (P3 - Post Items)**: Can start after Foundational (Phase 2) - Extends US1/US2 but independently testable
- **User Story 4 (P4 - Manage Listings)**: Can start after Foundational (Phase 2) - Depends on US3 (needs items to manage) but independently testable
- **User Story 5 (P5 - Admin Moderation)**: Can start after Foundational (Phase 2) - Depends on US1/US2/US3 (needs items/users to moderate) but independently testable

### Within Each User Story

- Tests (T025-T027, etc.) MUST be written and FAIL before implementation
- API routes before pages/components (data first, then UI)
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] (T003-T011) can run in parallel
- All Foundational tasks marked [P] (T014-T024) can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task T025: "Unit test for Item model validation in tests/unit/item.test.ts"
Task T026: "Integration test for GET /api/items (guest feed) in tests/integration/items.test.ts"
Task T027: "E2E test for guest browsing flow in tests/e2e/browse-flow.spec.ts"

# Wait for tests to fail (red), then launch implementation:
Task T028: "Create GET /api/items route handler in app/api/items/route.ts"
# After T028 completes, launch parallel UI components:
Task T029: "Implement ItemCard component in components/ItemCard.tsx"
Task T030: "Create ItemGrid component in components/ItemGrid.tsx"
Task T031: "Create SearchBar component in components/SearchBar.tsx"
Task T032: "Create CategoryFilter component in components/CategoryFilter.tsx"
Task T033: "Create SortOptions component in components/SortOptions.tsx"
# After components complete:
Task T034: "Create homepage/feed in app/(public)/page.tsx"
# Continue with remaining US1 tasks...
```

---

## Parallel Example: User Story 2

```bash
# Launch auth tests in parallel:
Task T040: "Unit test for auth logic in tests/unit/auth.test.ts"
Task T041: "Integration test for POST /api/auth/register in tests/integration/auth.test.ts"
Task T042: "Integration test for POST /api/auth/login in tests/integration/auth.test.ts"

# Launch auth API routes in parallel:
Task T046: "Create POST /api/auth/register route handler in app/api/auth/register/route.ts"
Task T047: "Create POST /api/auth/login route handler in app/api/auth/login/route.ts"
Task T048: "Create POST /api/auth/logout route handler in app/api/auth/logout/route.ts"
Task T049: "Create GET /api/auth/me route handler in app/api/auth/me/route.ts"

# Launch auth pages in parallel:
Task T050: "Create registration page in app/(public)/register/page.tsx with form"
Task T051: "Create login page in app/(public)/login/page.tsx with form"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T011)
2. Complete Phase 2: Foundational (T012-T024) - **CRITICAL - blocks all stories**
3. Complete Phase 3: User Story 1 (T025-T039)
4. **STOP and VALIDATE**: Test User Story 1 independently (guest browsing works)
5. Deploy/demo MVP if ready

**MVP delivers**: Guests can browse marketplace feed with premium Chinese UI, 4:3 card grid, visible but login-gated search/filter - immediate value, no auth required

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP: Guest browsing)
3. Add User Story 2 → Test independently → Deploy/Demo (Auth + search/filter/sort + contact reveal)
4. Add User Story 3 → Test independently → Deploy/Demo (Post items - marketplace has buyers AND sellers)
5. Add User Story 4 → Test independently → Deploy/Demo (Manage listings - seller inventory control)
6. Add User Story 5 → Test independently → Deploy/Demo (Admin moderation - platform safety)
7. Polish phase → Final production-ready system

Each story adds value without breaking previous stories.

### Parallel Team Strategy

With multiple developers:

1. **Together**: Team completes Setup (Phase 1) + Foundational (Phase 2)
2. **Once Foundational is done**, split into parallel tracks:
   - **Developer A**: User Story 1 (T025-T039)
   - **Developer B**: User Story 2 (T040-T065)
   - **Developer C**: User Story 3 (T066-T082)
3. Stories complete and integrate independently
4. **After US1-US3 complete**, add:
   - **Developer A**: User Story 4 (T083-T099)
   - **Developer B**: User Story 5 (T100-T118)
5. **Together**: Polish phase (T119-T140)

---

## Task Summary

**Total Tasks**: 143
- **Setup**: 11 tasks (T001-T011)
- **Foundational**: 13 tasks (T012-T024)
- **User Story 1 (MVP)**: 15 tasks (T025-T039)
- **User Story 2**: 27 tasks (T040-T065a)
- **User Story 3**: 17 tasks (T066-T082)
- **User Story 4**: 19 tasks (T083-T099b)
- **User Story 5**: 19 tasks (T100-T118)
- **Polish**: 22 tasks (T119-T140)

**Parallel Opportunities**: 91 tasks marked [P] can run in parallel within their phases
**Test Coverage**: 37 test tasks (unit, integration, E2E) as required by constitution
**MVP Scope**: User Story 1 only (39 tasks total: 11 setup + 13 foundational + 15 US1)
**Independent Stories**: All 5 user stories are independently testable and deliverable
**Edge Case Coverage**: FR-041 through FR-049 (boundary case requirements) are now mapped to implementation tasks

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (TDD red-green-refactor)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Tasks include exact file paths for immediate execution by LLMs
- All tasks follow constitution requirements (testing, security, incremental delivery)
- Tech stack: Next.js 15, React 19, TypeScript 5.x, TailwindCSS 4.x, Prisma 6.x, Vitest, Playwright
- Premium Chinese UI with 8 categories and Chinese labels throughout
