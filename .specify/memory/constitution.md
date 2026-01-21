<!--
  SYNC IMPACT REPORT
  ==================
  Version Change: [NEW] 鈫� 1.0.0
  Rationale: Initial constitution ratification for Bistu-Market project

  Modified Principles: N/A (initial version)

  Added Sections:
  - All 7 core principles
  - Definition of Done
  - Governance section
  - Development Workflow

  Removed Sections: N/A (initial version)

  Templates Status:

  鉁� plan-template.md - Aligned (Constitution Check section updated)
  鉁� spec-template.md - Aligned (acceptance criteria match testing standards)
  鉁� tasks-template.md - Aligned (independent delivery matches incremental delivery principle)
  鉁� checklist-template.md - No changes required
  鉁� agent-file-template.md - No changes required


  Follow-up TODOs: None
-->

# Bistu-Market Constitution

## Core Principles

### I. Code Quality & Maintainability

Every line of code MUST prioritize simplicity, clarity, and long-term maintainability over cleverness or premature optimization.

**MUST Requirements:**

- Write simple, explicit, and readable code. Clear code is preferable to clever abstractions that obscure intent.
- Avoid premature optimization and over-engineering. Complexity MUST be justified by documented requirements.
- Maintain clear separation of concerns: UI components MUST NOT contain business logic; business logic MUST NOT contain data access code.
- Use consistent naming conventions, directory structure, and formatting across the entire codebase.
- Any new feature or change MUST NOT degrade existing behavior or introduce hidden coupling.
- Refactor ONLY when improving clarity or reducing technical debt, not for stylistic preferences.

**Rationale:** Small teams with limited resources cannot afford unmaintainable code. Explicit code reduces onboarding time and bugs. Clear separation of concerns enables parallel development and independent testing.

### II. Testing Standards

Every feature MUST have verifiable behavior before implementation begins. Tests exist to provide confidence and serve as living documentation.

**MUST Requirements:**

- Core business logic MUST be covered by automated tests where feasible.
- Authentication, authorization, and data validation paths MUST have test coverage.
- Each user story MUST have clear acceptance criteria that can be verified through automated tests or repeatable manual checks.
- Prefer a small number of meaningful, high-value tests over a large number of low-value tests.
- No task is considered complete unless its expected behavior can be verified.
- Tests MUST be written before implementation when using TDD (test-driven development), or at minimum, before the task is marked complete.

**Rationale:** Verifiable behavior prevents regressions and enables confident refactoring. Meaningful tests catch important bugs; low-value tests waste maintenance time.

### III. User Experience Consistency

Every user interaction MUST be predictable, clear, and consistent across the application. Inconsistencies confuse users and erode trust.

**MUST Requirements:**

- User flows MUST be predictable and consistent across all pages and features.
- Similar actions MUST behave identically on different pages (e.g., loading states, error handling, confirmation dialogs).
- The system MUST clearly communicate all state changes to users (e.g., "item sold," "item removed," "permission denied").
- Default experiences MUST be safe and conservative, especially for actions involving user data or offline transactions.
- UX decisions MUST minimize user confusion and cognitive load.
- Error messages MUST be actionable and guide users toward resolution.

**Rationale:** Campus applications serve diverse users with varying technical literacy. Consistency reduces learning curve and support burden. Clear communication builds trust.

### IV. Performance & Responsiveness

The application MUST feel responsive for typical campus-scale usage (hundreds to thousands of concurrent users). Performance optimizations MUST be evidence-based.

**MUST Requirements:**

- Initial page loads and primary user interactions SHOULD complete within 2 seconds on typical campus network conditions.
- Avoid blocking on non-critical work during primary user interactions.
- Eliminate unnecessary network requests, excessive data fetching, and inefficient queries.
- Performance optimizations MUST be simple, measurable, and justified by observed behavior鈥攏ot speculation.
- Monitor key performance metrics in production when feasible.

**Rationale:** Campus-scale applications do not require extreme optimization. Evidence-based performance work delivers better ROI than speculative optimization.

### V. Reliability & Error Handling

Failures MUST be handled gracefully with clear user feedback. The system MUST remain consistent even when components fail.

**MUST Requirements:**

- All failures MUST be handled gracefully with clear, actionable feedback to the user.
- Errors MUST NOT leave the system in an inconsistent state.
- Partial failures (e.g., analytics, metrics, non-critical services) MUST NOT block core user flows.
- Error logs and messages MUST be sufficient to diagnose issues without exposing sensitive data.
- Critical errors MUST be logged with appropriate context for troubleshooting.
- Users MUST be able to recover from errors without requiring intervention.

**Rationale:** Graceful degradation prevents cascading failures. Clear error feedback reduces support burden and user frustration.

### VI. Security & Data Responsibility

All user data MUST be protected. Security is a non-negotiable requirement, not an add-on feature.

**MUST Requirements:**

- Treat ALL external input as untrusted. Validate on the server before use.
- Protect user credentials and sensitive data using industry-standard practices (hashing, encryption, secure transmission).
- Enforce authorization checks on the server for ALL protected actions. Client-side checks are UX only, not security.
- Minimize exposure of sensitive information in APIs, error messages, and UI responses.
- Never log sensitive data (passwords, tokens, PII) in plaintext.
- Follow principle of least privilege for data access and permissions.

**Rationale:** Campus applications handle real user data. Security failures damage trust and can cause real harm. Defense in depth is essential.

### VII. Incremental Delivery & Scope Control

Deliver working software incrementally. Each phase MUST result in a demonstrable, valuable system.

**MUST Requirements:**

- Deliver functionality in clearly defined, prioritized phases.
- Each phase MUST result in a working, demonstrable system that adds user value.
- Defer non-essential features rather than expanding scope mid-phase.
- Prefer completing a smaller, high-quality feature set over partially implementing many features.
- User stories MUST be independently testable and deliverable when possible.
- Document scope trade-offs explicitly when prioritization decisions are made.

**Rationale:** Incremental delivery validates assumptions early, reduces risk, and provides value faster. Scope control prevents unfinished features and technical debt.

## Definition of Done

A feature or task is considered complete ONLY when ALL of the following are satisfied:

- **Code Quality**: Code meets agreed quality standards鈥攔eadable, maintainable, and following conventions.
- **Verification**: Required tests or manual verification steps are in place and passing.
- **UX Consistency**: UX behavior is consistent with existing patterns and provides clear user feedback.
- **Performance**: Performance is acceptable for the intended scale (campus usage).
- **Deployability**: The feature can be deployed without special manual intervention or one-off scripts.

**Anti-patterns that MUST be avoided:**

- Marking a task complete without verification ("it works on my machine")
- Defining scope so broadly that it cannot be completed in a single iteration
- Skipping testing because "we'll add tests later"
- Accepting inconsistent UX because "we'll fix it in the next phase"

## Governance

### Amendment Process

This constitution governs all development practices for the Bistu-Market project. It supersedes conflicting practices or conventions.

**Amendment Requirements:**

1. Propose changes with clear rationale and impact analysis
2. Document how the change affects existing workflows and templates
3. Update all dependent templates (plan, spec, tasks, checklists)
4. Increment version according to semantic versioning:
   - **MAJOR**: Backward-incompatible changes (removing/redefining principles)
   - **MINOR**: Adding new principles or materially expanding guidance
   - **PATCH**: Clarifications, wording improvements, non-semantic changes
5. Record amendment date and rationale in version footer

### Compliance Verification

- **Plan Phase**: Constitution check MUST pass before Phase 0 research begins (see plan-template.md)
- **Spec Phase**: User stories MUST align with testing standards and UX consistency principles
- **Task Phase**: Tasks MUST be organized to support incremental delivery and independent testing
- **Implementation**: Code review MUST verify compliance before merging

### Complexity Justification

Any violation of these principles (e.g., introducing complexity, deferring tests, inconsistent UX) MUST be:

1. Documented in plan.md under "Complexity Tracking"
2. Justified with specific requirement or constraint
3. Approved by team consensus
4. Reviewed for simplification opportunities in future iterations

### Runtime Development Guidance

For day-to-day development decisions not covered by this constitution, refer to project-specific guidance in:
- `README.md` for project overview and setup
- Feature-specific `specs/` directories for detailed requirements
- `quickstart.md` files for development workflows

**Version**: 1.0.0 | **Ratified**: 2026-01-19 | **Last Amended**: 2026-01-19
