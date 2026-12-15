# Unified Second Brain Platform — Architecture Plan

**Status:** Discovery / architecture baseline — product and project-management decisions confirmed  
**Target repository:** `BINEZER/second-brain-app`  
**Source business application:** `BINEZER/Intel`  
**Working branch:** `feat/unified-second-brain-platform`

## 1. Product direction

Unify the personal Second Brain and Intel project-management capabilities into one platform with:

- One shared project, programme, portfolio, task, milestone and progress engine.
- Personal workspaces for life domains, personal goals, habits, routines, reviews and individual commitments.
- Organization workspaces for company portfolios, projects, teams, assignments, permissions and reporting.
- Optional business modules for contracts, clients, finance, procurement, service operations and industry-specific workflows.
- A single user experience with context-appropriate navigation and dashboards.

Second Brain is the destination platform. Intel is the source of organizational project-management and business-domain capabilities. IntelMotion is the first organization/workspace, not the platform's permanent product definition.

## 2. Repository baseline observed

### Second Brain (`BINEZER/second-brain-app`)

- The application is currently a large single-page HTML/JavaScript application at `second-brain-website/index.html`.
- Its application state is rooted in `defaultRoot()`, with `state.items`, settings, life areas, habits, recurring items, reviews, and gamification.
- Project/programme/portfolio hierarchy and roll-up calculations already exist in the personal application.
- Cloud persistence currently writes the entire application state to `snapshots/primary`; local storage is also used.
- The current Firestore rules allow unrestricted read/write access to `snapshots/{docId}`. This is not suitable for organization or multi-user data and must be replaced before organizational data is introduced.
- The current package is primarily a static app and Node-based test suite, rather than a modular React application.

### Intel (`BINEZER/Intel`)

- React 19, TypeScript, Vite and Firebase.
- Structured Firestore collections and typed domain models.
- Firebase Authentication with custom role claims and role-aware UI.
- Firestore rules enforce access and financial invariants.
- Project records have client/contract links, site information, parent-project support, and project-specific phase subcollections.
- Project progress is derived from weighted phases/checkpoints, not manually entered.
- Contains business capabilities including contracts, clients, invoices, receipts, disbursements, VAT/WHT, multi-currency, Ethiopian calendar projections, KPIs, risk/priority, reporting and Kanban boards.
- Ethiopian tax, currency and calendar assumptions must become configurable regional/business modules rather than global defaults.

## 3. Core architectural decision

**Confirmed product decision: preserve the Second Brain experience.** Second Brain remains the destination application, frontend experience and product identity. Do not replace it with Intel's React/ERP-style interface. Do not merge by copying screens or by continuing to store all organization records inside the Second Brain snapshot.

The frontend implementation should preserve Second Brain's current visual language, navigation patterns, interaction style, personal dashboard, capture/inbox, Now/Today, reviews, habits and personal planning flows. The user particularly likes Intel's project dashboard and wants its stronger project register, overview, filtering and reporting patterns brought into Second Brain's Projects experience. This is a deliberate exception to copying the existing Projects UI unchanged: preserve the overall Second Brain product experience while upgrading Projects with Intel-inspired information density and operational clarity. Organizational capabilities should be introduced as a coherent work/business context inside that experience. Add specialized organization screens only where the workflow genuinely requires them; do not expose ERP complexity on the personal home screen. The experience decision is settled; the technical implementation method (incremental modernization versus selective framework migration) remains subject to audit, but any migration must reproduce and preserve the Second Brain experience.

Create a shared domain model with explicit workspace ownership and a structured persistence layer. Migrate the existing Second Brain state gradually, preserving its current behavior while the new model is introduced.

Conceptual hierarchy:

```
Platform
├── User identity and memberships
├── Personal workspace(s)
│   ├── Life domains and responsibilities
│   ├── Goals and personal projects
│   ├── Habits, routines and recurring actions
│   └── Reviews and personal planning
└── Organization workspace(s)
    ├── Members, roles and permissions
    ├── Portfolios and programmes
    ├── Projects, phases, milestones and tasks
    ├── Teams and assignments
    └── Optional business modules
        ├── Clients and contracts
        ├── Finance and tax
        ├── Procurement and inventory
        └── Service / operational workflows
```

Every project/task record must have a clear owner and workspace context. Personal and organizational records may appear together in a user's personal planning views, but the underlying source record remains in its owning workspace.

## 4. Shared project model

The unified project engine should support:

- Personal and organization-owned projects.
- A simple workspace → projects → milestones/tasks structure as the default.
- No mandatory portfolio → programme → project hierarchy in Second Brain. Personal projects should be independent and discoverable through categories, life domains and tags. Organization workspaces may optionally enable grouping or portfolios only where there is a genuine planning need; programmes and portfolio layers must not be imposed on personal project management.
- Configurable project templates, phases, checkpoints and measurable progress methods.
- Milestones, tasks, dependencies, deadlines, owners and collaborators.
- Quantified, derived progress and health calculations, with transparent explanations. At project creation, users should define the measurement method and its target values / weights rather than typing an unsupported overall percentage. Supported methods should include weighted deliverables, milestone weights, weighted tasks, and quantity/KPI targets (baseline, target, current value and unit). Projects may combine methods through explicit weights. The setup flow must validate that weights reconcile (e.g. 100%) and show how progress is calculated. Do not assume every project can be measured with one universal method.
- Tags, categories, life-domain association, custom fields and optional modules without making the core model industry-specific.
- A searchable project index/register designed for large datasets: full-text search across title, description and project identifier, plus tag/category, owner, status, date, workspace and other relevant filters; sorting and saved views. Tags should be manageable and reusable, not unstructured one-off labels only.
- Short, workspace-prefixed project identifiers in the format `{CODE}-{YY}-{NNN}` (e.g. `P-26-001`, `I-26-001`, `IM-26-001`). Personal uses `P`; each organization uses a unique one- or two-letter uppercase code. The annual sequence is scoped to workspace and year, allocated atomically, stable once issued, and editable only with uniqueness validation and audit history. See `docs/PROJECT-EXPERIENCE-AND-IDENTIFIER-SPEC.md` for the detailed behavior.
- Archived/completed states and full audit history.
- Cross-workspace personal views that show only records the user is authorized to access.
- A simplified Second Brain landing dashboard: fold useful Now/Today focus information into the dashboard, remove the standalone Now/Today destination and the unused Prioritize destination, and avoid duplicated metric tiles, overlapping sections and review prompts on the landing page. Keep priority metadata in normal task/project contexts.
- Actual time tracking and reporting by task and project. Distinguish recorded work duration from elapsed schedule time and estimated effort. Support timer and manual entries, date-range filtering, project-to-task breakdowns, and derived project totals without double counting. See `docs/DASHBOARD-NAVIGATION-AND-TIME-REPORTING-SPEC.md`.

Intel's elevator phase template must become one project template, not the universal project lifecycle. Second Brain's existing weighted child roll-ups and project hierarchy must be preserved or deliberately reconciled with Intel's phase-level roll-ups.

## 5. Identity, tenancy and security

This is a prerequisite, not a later enhancement.

- Establish Firebase Authentication as the shared identity layer, subject to a migration plan for current Second Brain users/devices.
- Introduce workspace membership and organization-scoped roles/capabilities.
- Enforce workspace isolation in Firestore Security Rules; UI route guards are not security.
- Keep personal workspace data private to its owner unless explicitly shared.
- Keep organization data accessible only to active authorized members.
- Replace the open `snapshots/{docId}` rules before moving any sensitive or company data into the unified data model.
- Preserve audit fields and append-only audit events for important business records.
- Test cross-tenant reads/writes, privilege escalation, and personal-data isolation in emulator-based rules tests.

Do not reuse Intel's current global role model unchanged: organization membership and capabilities must be scoped to the relevant organization.

## 6. Data ownership and migration

- Second Brain remains the source of truth for existing personal records until each domain is migrated and verified.
- Intel remains the source of truth for existing business records until each business domain is migrated and verified.
- Do not dual-write the same record to both schemas.
- Build repeatable, idempotent migration scripts with dry-run, validation, counts, error reports and rollback/backup.
- Preserve IDs and timestamps where possible.
- Keep historical financial documents immutable and preserve their currency/rate/tax snapshots.
- Reconcile progress calculations explicitly before importing projects; do not silently equate two different progress definitions.
- Keep the legacy apps available during migration until acceptance tests pass.

## 7. Recommended delivery sequence

### Phase 0 — Discovery and safety
- Inventory Second Brain data shapes, UI flows, persistence, sync logic and tests.
- Inventory Intel collections, services, security rules, workflows and tests.
- Map overlapping concepts and identify fields that cannot be safely unified without transformation.
- Capture baseline tests and current production data/backup procedures.

### Phase 1 — Platform foundation
- Introduce modular application structure and shared design/navigation shell.
- Add Firebase Authentication and workspace/membership model.
- Replace open Firestore rules with tested owner- and organization-scoped rules.
- Add audit, migration versioning and structured repositories.
- Keep existing Second Brain features functioning during the transition.

### Phase 2 — Unified project engine
- Implement workspace-aware projects, tasks and milestones, without requiring portfolio/programme parents.
- Design an Intel-inspired project register and dashboard within the Second Brain experience.
- Add project tags, categories, indexing, search, filters, sorting and saved views for large datasets.
- Support configurable measurement plans (weighted deliverables, milestones, tasks and numeric targets) with transparent derived progress.
- Reconcile Second Brain child-task roll-ups with Intel phase roll-ups; make the calculation method explicit per project.
- Add personal and organization project views over the same domain model.

### Phase 3 — Personal Second Brain migration
- Migrate life domains, goals, habits, routines, recurring tasks, reviews and existing projects.
- Preserve Now/Today, capture/inbox, daily/weekly planning, and existing personal workflows.
- Validate data counts and user-visible behavior against the legacy app.

### Phase 4 — Intel business capabilities
- Migrate IntelMotion clients, contracts, project records, phases, assignments, financial documents, KPIs and reports.
- Keep Ethiopian calendar, tax and currency behavior as configurable modules.
- Add organization administration, invitations and role/capability management.

### Phase 5 — Consolidation
- Remove duplicate project/task implementations only after parity and migration acceptance.
- Add unified search, notifications, cross-workspace planning and AI assistance with permission-aware context.
- Retire legacy storage only after verified backups and sign-off.

## 8. Non-negotiable acceptance criteria

- Personal Second Brain workflows continue to work.
- An organization cannot read or modify another organization's records.
- Organization members cannot access private personal data without explicit sharing.
- Project progress is explainable and consistently derived.
- A personal dashboard can show authorized work commitments without creating duplicate project records.
- Finance and tax calculations remain exact and auditable.
- Existing data can be migrated repeatedly without duplication or loss.
- Automated unit, integration, UI and Firestore rules tests pass before deployment.

## 9. Decisions still to confirm during implementation design

- **Settled:** Second Brain's user experience, visual identity and personal workflows remain the product foundation. Intel's interface is not the design target.
- Whether to retain the current static/PWA-first implementation and modularize it incrementally, or selectively adopt React/TypeScript/Vite behind a Second Brain-faithful interface. Decide after a migration-cost and maintainability comparison; framework choice must not dictate the user experience.
- Whether organization workspaces need optional portfolios or grouping. These are not part of the default personal project model.
- Whether all users must authenticate immediately or a staged personal-account migration is needed.
- Which Intel modules are included in the first organizational release versus later optional modules.
- Whether organization members can also use personal workspaces under the same identity (recommended: yes, with strict data separation).

## 10. Immediate next engineering task

Complete a file-by-file architecture and data-model audit of both repositories, with special attention to preserving Second Brain's current interaction and visual experience, then produce:
1. a canonical entity/field mapping;
2. a target Firestore collection and security-rule design;
3. a migration and rollback plan;
4. a prioritized implementation backlog;
5. project register/dashboard wireframes and interaction requirements;
6. a project measurement-plan schema and progress calculation specification;
7. tag taxonomy, indexing and search strategy.

No production data migration or destructive change should happen before those artifacts and the security model are reviewed.
