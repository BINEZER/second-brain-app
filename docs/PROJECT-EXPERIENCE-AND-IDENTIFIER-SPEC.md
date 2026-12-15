# Unified Platform — Project Experience and Identifier Specification

**Status:** Product decisions captured; UX and implementation design  
**Target repository:** `BINEZER/second-brain-app`  
**Branch:** `feat/unified-second-brain-platform`

## 1. Product experience

Second Brain remains the product experience and visual foundation. The Projects area should gain the clarity and operational usefulness of Intel's project register without turning the whole application into an ERP interface.

The default personal structure is:

```
Workspace
└── Projects
    ├── Milestones / deliverables
    └── Tasks
```

Projects are independent by default. Life domains, categories and tags make them discoverable. Portfolio and programme grouping is not mandatory and should not appear as a required step in personal project creation. Organization workspaces may enable optional grouping later where it serves a real planning need.

## 2. Project identifier

### Format

Use a short workspace identifier, two-digit creation year and a three-digit annual sequence:

```
{WORKSPACE}-{YY}-{NNN}
```

Examples:
- Personal: `P-26-001`
- IntelMotion: `I-26-001`
- Zipana: `Z-26-001`
- An organization needing a two-letter code: `IM-26-001`

### Rules

1. Personal workspace uses `P`.
2. Each organization chooses a one- or two-letter uppercase code during workspace setup. Prefer one letter when available; use two when needed to avoid a collision.
3. Workspace codes are unique platform-wide, so identifiers remain unambiguous when users work across multiple workspaces.
4. The sequence increments independently for each workspace and year, beginning at `001`. For example, a workspace's first project created in 2027 is `I-27-001`.
5. Generate the identifier when the project is created. Reserve sequence numbers safely so simultaneous project creation cannot generate duplicates. A cancelled or deleted project does not cause a previously issued identifier to be reused.
6. The identifier is stable: renaming, retagging, changing status, or moving a project between views must not change it.
7. Allow an authorized user to edit an identifier when necessary, but validate its format and uniqueness within the workspace. Record changes in the audit history. Do not silently rewrite historical references.
8. Store the workspace code, year and sequence as structured fields as well as the display identifier; do not rely on parsing the display string as the only source of truth.

## 3. Project register / dashboard

Provide a searchable, scalable project register within the Second Brain Projects experience.

### Main register

Each row/card should make the following information easy to scan:
- Project ID and title
- Workspace
- Life domain/category and tags
- Owner / responsible person
- Status and priority
- Derived progress
- Start date and target completion date
- Current milestone or next key deliverable

### Search and discovery

- Search project ID, title and description.
- Filter by workspace, life domain/category, tags, status, priority, owner, date range and measurement/template type where applicable.
- Sort by title, ID, progress, status, owner, start date and target completion.
- Support reusable, managed tags and categories.
- Provide saved views (for example: Active, Waiting, Due Soon, Completed, Personal, Organization).
- Keep filtering and search usable with large project datasets; use server-side querying/indexes or pagination where the data volume requires it.

## 4. Project creation

Keep the initial creation flow simple and progressive. Do not force users to fill every possible field.

### Required at creation
- Project title
- Workspace
- Measurement approach (choose a suitable method or template)

### Optional / can be completed later
- Description
- Life domain/category
- Tags
- Owner and collaborators
- Start date and target date
- Priority
- Project template
- Milestones, deliverables and tasks

Show the generated project ID in the creation flow. Users may edit it if authorized, subject to validation.

### Measurement approaches

Offer methods that suit different kinds of work:
- **Weighted deliverables:** define outputs and their relative weights.
- **Weighted milestones:** define milestone outcomes and their weights.
- **Weighted tasks:** derive progress from explicitly weighted tasks or task groups.
- **Quantity / KPI target:** define a unit, baseline, target and current actual value.
- **Combined plan:** combine compatible components using explicit weights.

The user chooses the method appropriate to the project. Do not force every project into one universal template. Templates can preconfigure a measurement plan, but all targets and weights remain reviewable and editable.

## 5. Progress calculation

- Progress is derived from the defined measurement plan; users do not type an arbitrary overall percentage.
- Weighted components must reconcile to 100% at the relevant level.
- Quantity/KPI progress must use the defined baseline, target and current actual, with clear handling for direction (increase/decrease) and bounds.
- A combined plan must show the contribution of each component and its weight.
- Display a concise explanation of how the current percentage was calculated.
- Distinguish progress from schedule health. A project can be 60% complete and behind schedule; do not conflate the two.
- Do not calculate progress from elapsed time or a simple unweighted task count unless the user explicitly selects a method where that is the intended measure.
- Preserve the existing Second Brain roll-up behavior only where it maps clearly to the selected measurement plan; reconcile it explicitly with Intel's weighted phase/checkpoint model.

## 6. Project detail

The project detail view should provide:
- Overview: ID, title, purpose, owner, status, dates, tags and derived progress.
- Measurement plan: method, components, weights/targets, actuals and calculation explanation.
- Milestones / deliverables and tasks, with dependencies and responsible people where relevant.
- Updates, decisions, risks, blockers and activity history.
- A clear next action / upcoming milestone.

Keep the personal project detail focused. Organization-specific fields and workflows should be enabled only in the relevant organization context.

## 7. Data and engineering considerations

- Every project belongs to exactly one workspace.
- Store a stable internal project ID separately from the human-readable project identifier.
- Suggested identifier fields: `workspaceCode`, `createdYear`, `annualSequence`, `displayId`.
- Enforce uniqueness for workspace + created year + annual sequence, and uniqueness of the display ID within its workspace.
- Allocate annual sequence numbers transactionally (or with an equivalent atomic counter) to prevent collisions under concurrent creation.
- Workspace code changes must not alter already-issued project IDs. New projects may use the updated code only under an explicit, audited policy; preferred behavior is to make workspace code immutable after the first project is issued.
- Apply workspace authorization in backend rules and queries. A hidden UI element is not an access-control boundary.
- Index the fields used for register search, filters and sorting. Use full-text search infrastructure only if basic indexed queries and client-side search are insufficient for the expected scale.
- Maintain audit history for identifier edits and measurement-plan changes.

## 8. Acceptance criteria

- A personal project receives an ID such as `P-26-001`.
- An organization project receives an ID such as `I-26-001` or `IM-26-001`.
- Two projects created concurrently in the same workspace/year cannot receive the same sequence.
- The annual sequence restarts at `001` in a new year.
- An issued ID does not change when project metadata changes.
- Duplicate or invalid manual IDs are rejected with a clear message.
- Users can find projects by ID, title, description, tags and filters.
- Personal projects do not require portfolio or programme parents.
- Progress is derived from a transparent measurement plan and remains distinct from schedule health.
- Existing Second Brain personal workflows and visual language remain intact.

## 9. Scope boundary

This specification defines product behavior and implementation requirements. It does not authorize a production migration, destructive data changes, a merge to the default branch, or a deployment. Those require the separate architecture, security, migration and acceptance reviews.
