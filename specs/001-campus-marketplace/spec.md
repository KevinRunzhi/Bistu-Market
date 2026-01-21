# Feature Specification: Campus Second-Hand Marketplace

**Feature Branch**: `001-campus-marketplace`
**Created**: 2026-01-19
**Status**: Draft
**Input**: User description: "Build a campus-only second-hand marketplace web app for a single university with a premium, modern Chinese UI. Guests can browse the item feed in a responsive 4:3 card grid with category and sorting controls, and a visible search box that prompts login when used; login is required to open item details, perform real search/filter, reveal seller contact info, and post listings. Logged-in users can create listings with multiple photos, manage their own items (edit, mark sold, remove), and view a contact modal with a safety disclaimer; admins can moderate by removing listings and deleting users. Track view counts and support sorting by newest, price asc/desc, and most viewed; no in-site chat, no payments, offline meetup only, and posting requires agreeing to a policy disclaimer."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse Marketplace as Guest (Priority: P1)

A visitor arrives at the marketplace and can immediately view available items in a visually appealing, premium Chinese-language interface without creating an account. The responsive 4:3 card grid layout provides an elegant browsing experience on all devices, allowing them to discover products of interest before committing to registration.

**Why this priority**: This is the primary entry point and first impression of the platform. The premium UI design and responsive grid layout establish trust and encourage exploration. Without the ability to browse beautifully, users have no incentive to sign up. This delivers immediate value by showcasing available inventory in an attractive, accessible format.

**Independent Test**: Can be tested by visiting the homepage on desktop and mobile devices, verifying the item feed displays in a responsive 4:3 card grid with basic information (title, price, image, category), and confirming the search box is visible but prompts login when used. Delivers value by allowing discovery without barriers.

**Acceptance Scenarios**:

1. **Given** a visitor opens the marketplace website, **When** the homepage loads, **Then** they see a responsive grid of item cards with 4:3 aspect ratio, displaying title, price, category, and thumbnail image in a premium Chinese UI design
2. **Given** a visitor is browsing the item feed, **When** they click on an item, **Then** they are prompted to log in or register to view details
3. **Given** a visitor is on the homepage, **When** the feed has more than 20 items, **Then** items are displayed across multiple pages with navigation controls
4. **Given** a visitor is on the homepage, **When** they view the layout on different screen sizes, **Then** the 4:3 card grid adjusts responsively (showing more columns on larger screens; mobile optimization deferred to V2)
5. **Given** a visitor is not logged in, **When** they click in the search box or attempt to search, **Then** they see a prompt to log in or register to use search functionality

---

### User Story 2 - Register and Browse with Full Access (Priority: P2)

A student creates an account using their university credentials and gains full access to view item details, search/filter listings, and reveal seller contact information to initiate offline transactions.

**Why this priority**: Registration is required for any meaningful interaction (viewing details, contacting sellers, posting). This enables the core transaction flow while maintaining campus-only access through student verification.

**Independent Test**: Can be tested by registering a new account, logging in, and verifying access to previously restricted features (details view, search, contact info). Delivers value by enabling discovery and connection.

**Acceptance Scenarios**:

1. **Given** a visitor is not logged in, **When** they click "Sign Up" and complete registration with student ID, password, and nickname, **Then** they receive a confirmation and can log in
2. **Given** a registered user is logged in, **When** they click on any item, **Then** they can view full item details including description, all photos, condition, and negotiable status
3. **Given** a logged-in user is viewing item details, **When** they click "Show Contact Info", **Then** a contact modal displays the seller's phone number and/or WeChat ID with a safety disclaimer reminding users to meet offline and that the platform is not responsible for transactions
4. **Given** a logged-in user is on the homepage, **When** they use the search bar or category filter, **Then** the feed updates to show only matching items
5. **Given** a logged-in user is viewing the feed, **When** they select a sort option (newest, price low-to-high, price high-to-low, most viewed), **Then** items reorder according to the selected criteria

---

### User Story 3 - Post Item Listings with Photos (Priority: P3)

A registered user can create item listings by uploading photos, providing product details, and agreeing to posting policies, enabling them to sell items to the campus community.

**Why this priority**: Without the ability to post items, there's no marketplace. This enables the supply side of the platform. However, browsing (P1) and viewing (P2) are prerequisites since users need to see what exists before contributing their own listings.

**Independent Test**: Can be tested by logging in, creating a complete listing with all required fields and photos, and verifying it appears in the feed. Delivers value by enabling users to become sellers.

**Acceptance Scenarios**:

1. **Given** a logged-in user is on the "Post Item" page, **When** they fill in title, price, category, description, condition, contact preferences, upload at least one photo, and agree to posting policies, **Then** the listing is created and appears in the feed
2. **Given** a user is filling out the post form, **When** they try to submit without required fields (title, price, category, photos, description) or without agreeing to policies, **Then** they see inline validation errors preventing submission
3. **Given** a user has uploaded multiple photos for a listing, **When** the listing is published, **Then** photos appear in a gallery on the item details page with the first photo as the thumbnail
4. **Given** a user is creating a listing, **When** they select negotiable price option, **Then** the item displays "Price negotiable" on the listing card and details page

---

### User Story 4 - Manage Own Listings (Priority: P4)

A seller can view, edit, mark as sold, or remove their own listings, giving them control over their inventory and transaction status throughout the selling lifecycle.

**Why this priority**: This enables sellers to maintain accurate inventory (marking sold items) and correct mistakes (editing). While important for user experience, the core marketplace functions (browse, post, contact) can operate without this initially.

**Independent Test**: Can be tested by posting an item, navigating to "My Listings", and using edit/sold/remove functions. Verifies state changes persist and reflect correctly in the feed.

**Acceptance Scenarios**:

1. **Given** a seller is logged in, **When** they navigate to "My Listings", **Then** they see all items they have posted with current status (active, sold, removed)
2. **Given** a seller is viewing their own listing, **When** they click "Edit" and modify any field (price, description, photos), **Then** the changes are saved and visible to all users viewing that item
3. **Given** a seller has successfully sold an item, **When** they click "Mark as Sold" on that listing, **Then** the item status changes to "sold", it remains visible in feed with "Sold" badge, and contact info is no longer displayed
4. **Given** a seller wants to stop showing an item, **When** they click "Remove" on their listing, **Then** the item status changes to "removed" and it no longer appears in the public feed (but remains visible in seller's "My Listings")

---

### User Story 5 - Admin Content Moderation (Priority: P5)

An administrator can review all listings and user accounts, remove inappropriate content, and delete problematic users to maintain a safe and trusted campus marketplace environment.

**Why this priority**: Content moderation is essential for platform safety but is reactive rather than proactive. The marketplace can function initially without heavy moderation, with admins stepping in as issues arise. This is a protective measure rather than a core transaction enabler.

**Independent Test**: Can be tested by logging in as admin, viewing the admin dashboard, and removing a listing or deleting a test user. Verifies the actions take effect immediately.

**Acceptance Scenarios**:

1. **Given** an administrator is logged in, **When** they access the admin dashboard, **Then** they see all listings regardless of status with seller information and timestamps
2. **Given** an administrator identifies a policy-violating listing, **When** they click "Remove" and optionally provide a reason, **Then** the listing status changes to "admin removed", it disappears from public feed, and the seller sees the removal status in "My Listings"
3. **Given** an administrator needs to suspend a problematic user, **When** they click "Delete User" on that user's profile, **Then** the user account is deactivated, all their listings are marked as "admin removed", and they can no longer log in
4. **Given** an administrator is viewing the dashboard, **When** they search or filter by user, status, or category, **Then** the results update to show matching listings or users

---

### Edge Cases

**V1 Handled**:

- **FR-041**: System MUST validate photo uploads (jpg/jpeg/png/webp only, max 5MB per image) and reject invalid files with clear error messages
- **FR-042**: System MUST handle item removal gracefully - if another user is viewing the item, they see a "此商品已下架" (item removed) message on next navigation or refresh
- **FR-043**: System MUST preserve sold item records and visibility even if seller account is deleted (soft-delete preserves data, buyers can still see their transaction history)
- **FR-044**: System MUST allow sellers to reactivate items with status REMOVED back to ACTIVE (status transition: REMOVED → ACTIVE); ADMIN_REMOVED items cannot be reactivated
- **FR-045**: System MUST support view counts up to 2^31-1 (approximately 2 billion) without overflow issues; sorting uses integer comparison which works correctly at any scale
- **FR-046**: System MUST allow all server responses to expire on session timeout; client handles 401 responses by redirecting to login with return URL
- **FR-047**: System MUST validate price as positive decimal; free items use price=0; missing or non-numeric prices rejected with validation error
- **FR-048**: System MUST require at least one contact method (phone or WeChat) at item creation; server validates presence before saving
- **FR-049**: System MUST NOT hide contact info that was already revealed before item was marked sold (contact info reveal is a one-time action that does not revoke access)

**Deferred to V2**:

- Rate limiting for spam listing creation (V1 relies on manual admin moderation)

## Requirements *(mandatory)*

### Functional Requirements

**User Accounts & Authentication**

- **FR-001**: System MUST allow users to register with a unique student ID, password, and optional nickname
- **FR-002**: System MUST prevent registration with duplicate student IDs
- **FR-003**: System MUST allow registered users to log in using student ID and password
- **FR-004**: System MUST maintain user sessions such that logged-in users remain authenticated across page navigations
- **FR-005**: System MUST allow users to log out, terminating their session
- **FR-006**: System MUST assign each user a role (regular user or administrator)

**Item Browsing & Discovery**

- **FR-007**: System MUST display a feed of items to visitors without requiring login, showing only title, price, category, and thumbnail
- **FR-008**: System MUST require login to view item details including description, all photos, condition, and negotiable status
- **FR-009**: System MUST track and display the number of times each item has been viewed
- **FR-010**: System MUST allow logged-in users to search items by title keyword
- **FR-011**: System MUST allow logged-in users to filter items by category
- **FR-012**: System MUST allow logged-in users to sort items by newest first, price low-to-high, price high-to-low, and most viewed
- **FR-013**: System MUST support pagination when feed contains more than 20 items

**User Interface Design**

- **FR-033**: System MUST present a premium, modern Chinese-language user interface across all pages
- **FR-034**: System MUST display the item feed in a responsive card grid layout with 4:3 aspect ratio cards
- **FR-035**: System MUST adjust the number of grid columns based on screen size for desktop browsers (tablet and mobile optimization deferred to V2)
- **FR-036**: System MUST display a visible search box to all users, but prompt non-logged-in users to log in or register when they attempt to use it
- **FR-037**: System MUST display category filter controls to all users, but require login to apply filters
- **FR-038**: System MUST display sort option controls to all users, but require login to apply sorting
- **FR-039**: System MUST present seller contact information in a modal dialog with a safety disclaimer
- **FR-040**: System MUST display safety disclaimers reminding users that transactions are offline and the platform is not responsible

**Item Creation & Management**

- **FR-014**: System MUST allow logged-in users to create item listings with title, price, category, description, condition, negotiable flag, contact type (phone/WeChat), contact details, and at least one photo
- **FR-015**: System MUST require users to agree to posting policies before creating a listing
- **FR-016**: System MUST validate that required fields are present and valid before allowing submission
- **FR-017**: System MUST support uploading multiple photos per listing (at least 1, maximum 9)
- **FR-018**: System MUST allow sellers to edit any field of their own listings
- **FR-019**: System MUST allow sellers to mark their items as sold, which hides contact information and adds a "Sold" badge
- **FR-020**: System MUST allow sellers to remove their own listings, which hides them from the public feed
- **FR-021**: System MUST display all of a seller's listings in a "My Listings" view with current status

**Contact & Transaction**

- **FR-022**: System MUST hide seller contact information by default on item details pages
- **FR-023**: System MUST reveal seller contact information (phone number and/or WeChat ID) when logged-in user clicks a "Show Contact Info" button
- **FR-024**: System MUST display a contact modal with a safety disclaimer when contact information is revealed, reminding users to meet offline and that the platform is not responsible for transactions
- **FR-025**: System MUST hide contact information for items marked as sold

**Administrative Functions**

- **FR-026**: System MUST allow administrators to view all listings regardless of status
- **FR-027**: System MUST allow administrators to remove any listing, changing its status to "admin removed" and hiding it from public feed
- **FR-028**: System MUST allow administrators to view all user accounts
- **FR-029**: System MUST allow administrators to delete user accounts, which deactivates the account and marks all their listings as "admin removed"
- **FR-030**: System MUST prevent deleted users from logging in

**Item Categories**

- **FR-031**: System MUST support the following item categories: textbooks/learning materials (教材书籍), digital products (数码产品), daily necessities (日用百货), clothing/accessories (服装配饰), electronics (电子产品), sports/outdoor (运动户外), hobbies/collections (爱好收藏), and other (其他)

**Item Status**

- **FR-032**: System MUST maintain item status as one of: active (visible in feed, details viewable, contact info available), sold (visible in feed with badge, details viewable, contact info hidden), removed (not visible in feed, visible to seller in "My Listings"), or admin removed (not visible in feed, visible to seller with removal status)

### Key Entities

**User**: Represents a campus community member with student ID, password hash, nickname, and role (user/admin). Maintains ownership relationship to items they've posted.

**Item**: Represents a product listing with title, price, category, condition (new/like new/good/fair), description, negotiable flag, status, view count, and timestamps. Belongs to one seller (user) and has many photos.

**Item Photo**: Represents an image file associated with an item, with URL and display order. Each photo belongs to one item.

**Admin Action**: Represents administrative moderation actions, recording which admin performed what action (remove listing, delete user) on which target and when.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete the registration process in under 2 minutes
- **SC-002**: Logged-in users can find specific items using search or filters in under 10 seconds
- **SC-003**: Users can post a complete item listing with photos in under 5 minutes
- **SC-004**: 95% of item detail pages load in under 2 seconds
- **SC-005**: System supports 500 concurrent users browsing the feed without performance degradation
- **SC-006**: Sellers can successfully edit or mark items as sold in under 30 seconds
- **SC-007**: Administrators can remove problematic content in under 1 minute from identification
- **SC-008**: 90% of new users successfully post their first listing within their first session
- **SC-009**: Contact information is correctly hidden for sold items 100% of the time
- **SC-010**: Zero data breaches of user passwords or contact information through platform vulnerabilities

## Assumptions

1. Student ID uniqueness can be enforced at registration without real-time verification against university systems (honor system)
2. Standard web performance expectations apply (2-3 second page loads acceptable)
3. Photo storage can be handled locally for development and migrated to cloud storage for production
4. Campus scale is approximately 5,000-20,000 students with expected 100-1000 active listings
5. "Offline meetup only" means no shipping, digital payments, or delivery coordination through the platform
6. Basic text search on title is sufficient; full-text search across description is not required for V1
7. View counts are incremental per page view and do not deduplicate by user (may be gamed, but acceptable for V1)
8. Administrator accounts are created manually or through seed scripts (not self-registration)
9. No email verification or password reset flow is required for V1 (users can contact admin if needed)
10. Platform is web-only with responsive 4:3 card grid layout for desktop browsers (mobile responsiveness deferred to V2)
11. "Premium, modern Chinese UI" means visually polished design with Chinese language labels, typography optimized for Chinese characters, and contemporary visual patterns
12. The 4:3 card grid ratio applies to the card container (image + content), with the image occupying the majority of the card space

## Out of Scope *(optional but recommended)*

The following features are explicitly NOT included in V1 to maintain focus on core marketplace functionality:

- Real-time chat or messaging between buyers and sellers (contact info reveal is sufficient)
- Payment processing, escrow, or transaction facilitation
- Shipping or delivery coordination
- User ratings, reviews, or reputation system
- Social features like following, favorites, or likes
- Geographic filtering beyond campus-wide scope
- Email notifications for new listings or price changes
- Password reset via email
- Multi-campus or multi-university support
- Mobile app (web-only)
- Advanced analytics or reporting for administrators
- Automated content moderation or spam detection (manual admin review only)
