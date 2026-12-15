# Projects Experience — UX and Progress Specification

**Status:** Product direction confirmed; ready for design review  
**Target product:** Second Brain unified platform  
**Working branch:** `feat/unified-second-brain-platform`

## 1. Design intent

Upgrade the Projects experience using the clarity and operational usefulness of Intel's project register, while retaining Second Brain's visual language, navigation, lightweight feel and personal-planning workflows.

The Projects area should work for both a handful of personal projects and a large organization project register. It must not impose an ERP interface or a mandatory portfolio/programme hierarchy on personal use.

## 2. Project structure

Default structure:

```
Workspace
└── Projects
    ├── Project overview
    ├── Measurement plan
    ├── Milestones / deliverables
    └── Tasks and updates
```

- Every project belongs to exactly one workspace.
- Personal projects can be associated with one or more life domains, categories and tags.
- Organization projects can have clients, contracts, teams, owners and business-specific fields where enabled.
- Optional grouping (such as a portfolio) may be enabled for an organization when needed. It is never required for creating or managing a project.
- Milestones, deliverables and tasks can be nested or related as needed, but the user should not have to create every level.

## 3. Project identifier

Use a short workspace prefix, two-digit year and sequential number:

**`P-26-001`** — personal project  
**`I-26-001`** — IntelMotion project  
**`Z-26-001`** — Zipana project

Rules:

1. Personal workspace uses the reserved prefix `P`.
2. Each organization chooses a one- or two-letter uppercase identifier during workspace setup.
3. Organization identifiers must be unique across the platform; reserve `P` for Personal.
4. Sequence numbers start at `001` and increment independently for each workspace and year.
5. The sequence must be allocated transactionally so simultaneous project creation cannot produce duplicates.
6. The visible project code is generated automatically. It may be manually overridden by an authorized user, subject to uniqueness validation within that workspace. The underlying database document ID remains immutable and separate.
7. Renaming, retagging, reassigning or moving a project must not silently regenerate its code. If a project is moved to another workspace, retain its existing code and record the move in its audit history; do not recycle old codes.
8. Display the code in the project register, project detail header, search results and exports.

## 4. Projects register / dashboard

Provide a clear register with a compact summary area and a searchable, sortable project list.

### Summary

Show useful counts and indicators for the active workspace, such as:
- Active projects
- Not started
- At risk / blocked
- Completed in the selected period

Avoid decorative metrics that do not support a decision. Summary counts must respect the active filters and workspace permissions.

### Register columns

Recommended default columns:
- Project ID
- Project name
- Workspace (only in cross-workspace views)
- Category / life domain
- Owner or assignee
- Status / health
- Derived progress
- Start date
- Target completion date
- Last updated

Allow users to choose visible columns and save their preferred view. Organization workspaces may add client, contract, project manager or current phase columns.

### Search and discovery

- Search project ID, title and description.
- Search should be forgiving of case and partial matches.
- Search tags, categories, life domains, owner and relevant organization fields through filters.
- Provide filters for status, health, category/domain, tags, owner, date range and workspace (where permitted).
- Support sorting by name, ID, progress, status, start date, target date and last updated.
- Support saved views, for example: My projects, At risk, Due this month, Recently updated and Completed.
- Tags should be reusable and managed within the workspace, with optional color/description. Prevent accidental proliferation of near-duplicate tags.
- Search results must respect workspace membership and record-level permissions; search must never reveal inaccessible project names or metadata.

## 5. Create-project flow

Keep project creation focused. Use a short guided flow with progressive disclosure rather than presenting every possible field at once.

### Step 1 — Basic information

Required:
- Project name
- Workspace (preselected from current context)
- Category or life domain (allow later selection if not known)
- Project measurement method

Optional:
- Description
- Tags
- Owner / collaborators
- Start date and target completion date
- Priority
- Client / contract (organization workspaces only, when the module is enabled)
- Template

Generate the project code when the project is saved, not while a user is merely previewing a form.

### Step 2 — Define how progress will be measured

Offer a plain-language explanation and preview of the selected method. Do not ask the user to enter an arbitrary overall percentage.

Supported measurement methods:

**A. Weighted milestones or deliverables**
- User defines milestones/deliverables and assigns each a weight.
- Weights must total 100%.
- Each item has a clear completion state and optional evidence / acceptance note.
- Project progress is the sum of completed item weights.

**B. Weighted tasks**
- User defines task groups or tasks and assigns weights.
- Weights must total 100%.
- Use this for projects where the work breakdown is sufficiently stable and meaningful.
- Do not default to simple task count when tasks differ significantly in effort or importance.

**C. Quantity / KPI target**
- Define metric name, unit, baseline (optional), target and current value.
- Calculate progress from the defined baseline-to-target range, clamp to 0–100% for the headline indicator, and show the raw actual separately.
- Define direction (increase toward target or decrease toward target).
- Define how values are updated and by whom.

**D. Combined measurement**
- Combine two or more measurement components with explicit component weights that total 100%.
- Each component uses one of the supported methods above.
- Show both component-level and overall calculations.

A project template may prepopulate phases, milestones, tasks, weights and fields, but the user must be able to review and adjust them before saving.

### Step 3 — Review

Show:
- Project code preview / generated code after save
- Chosen measurement method
- A simple explanation of the progress calculation
- Dates and owners
- Any missing or invalid weights / targets

Allow the user to save a draft if the measurement plan is not ready, but mark progress as **Not configured** rather than displaying a misleading 0%.

## 6. Progress calculation and status

- Progress is derived from the project's configured measurement plan.
- Store calculation inputs and a versioned measurement definition; do not treat a manually typed percentage as the source of truth.
- For weighted items: overall progress = sum(weight × item completion fraction), with weights normalized to 100%.
- For combined plans: overall progress = sum(component weight × component progress).
- For quantity targets, calculate the fraction of the baseline-to-target distance achieved, accounting for direction. Handle a zero-length baseline/target range as invalid and require correction.
- Keep the exact calculation and rounding rules consistent between UI, reports and exports.
- If the plan changes after work has begun, preserve an audit entry and show that the measurement baseline was revised. Do not silently rewrite historical progress.
- Distinguish progress from health/status. A project can be 80% complete and still be at risk or blocked.
- Status (e.g. Not started, Active, On hold, Completed, Cancelled) is a workflow state. Health (e.g. On track, At risk, Blocked) is a separate signal.
- A project with no configured measurement plan must not be assigned a fabricated percentage.

## 7. Project detail

Use a clear project header showing code, title, status, health and derived progress. Organize details into focused sections or tabs:

1. **Overview:** purpose, owner, dates, category/domain, tags, summary and latest update.
2. **Progress plan:** measurement method, weights, targets, current actuals and calculation explanation.
3. **Milestones / deliverables:** completion, due dates, owners, dependencies and acceptance notes.
4. **Tasks:** actionable work, assignments, due dates and dependencies.
5. **Updates & risks:** dated status updates, blockers, decisions and risk actions.
6. **Activity:** audit trail for material changes.

Keep the personal-project default lightweight. Hide organization-only fields unless the current workspace enables them.

## 8. Templates

Templates are reusable starting points, not mandatory processes.

- Include a blank project template.
- Allow workspace-specific templates.
- An elevator installation project template may reproduce Intel's weighted phases and checkpoints.
- Product launch, home/personal project, learning goal and other project types can use different measurement structures.
- Templates must not force irrelevant fields or lifecycle stages on other project types.

## 9. Permissions and data integrity

- Project records are owned by a workspace.
- Personal records remain private unless explicitly shared.
- Organization access is governed by workspace membership and role/capability checks.
- Project code uniqueness is enforced server-side, not only in the UI.
- Sequence allocation must be atomic / transaction-safe.
- All material edits to project code, measurement plan, weights, targets, status, ownership and workspace are auditable.
- Search, filters, saved views, exports and cross-workspace dashboards must apply the same authorization rules.
- Do not put organization project data in the legacy monolithic personal snapshot.

## 10. Acceptance criteria

- A personal user can create a project without creating a portfolio or programme.
- A project receives a short code in the format `P-YY-NNN` or `X-YY-NNN`.
- Two workspaces can independently have the same year and sequence while their workspace prefixes remain unique.
- Simultaneous project creation cannot allocate duplicate codes.
- The register can search and filter a large project list without exposing unauthorized records.
- Users can save and reuse filtered views.
- Progress is derived from a configured measurement plan and is explainable at item and component level.
- Projects with different work types can use different measurement methods or templates.
- Changing a measurement plan is auditable and does not silently rewrite historical records.
- Second Brain's existing personal experience and workflows remain intact.

## 11. Out of scope for this design pass

- Production code changes
- Firestore schema migration
- Live data migration
- Replacing the existing Second Brain navigation or visual system
- Enabling mandatory portfolio/programme management
- Enabling Intel's finance, tax, procurement or service modules as part of the personal Projects experience

These require separate technical design and review before implementation.
