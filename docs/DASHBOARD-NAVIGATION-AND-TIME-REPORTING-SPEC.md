# Second Brain — Dashboard, Navigation and Time Reporting Decisions

**Status:** Product decisions confirmed for UX design  
**Target repository:** `BINEZER/second-brain-app`  
**Branch:** `feat/unified-second-brain-platform`

## 1. Navigation simplification

### Remove Prioritize
- Remove the **Prioritize** item from the main navigation.
- Retire the separate Prioritize/Eisenhower Matrix destination and its navigation route.
- Do not delete existing task/project records, priority values, or user-entered classifications as part of this UI change. Preserve the underlying data unless a separately reviewed migration proves it is obsolete.
- Keep ordinary project/task priority, due dates, status and sorting available in their natural contexts (project register, task lists and project details). Do not force users through a separate prioritization workflow.

### Fold Now / Today into the dashboard
- Remove **Now / Today** as a separate main-navigation destination.
- Move the useful daily focus information into the dashboard.
- Preserve the ability to identify a small number of current focus tasks and see what is coming next, but avoid a second competing planning surface.
- Any existing pinned/focus data must be preserved and either displayed in the dashboard or made accessible through the relevant task/project view. Do not discard pins during navigation cleanup.
- Keep **Focus Timer** as a separate utility unless a later product decision changes that.

## 2. Dashboard design direction

The current dashboard has many sections, duplicated counts and review prompts. Reduce it to a calm, useful landing page. The dashboard should answer three questions quickly:

1. What should I pay attention to today?
2. What is due soon or already late?
3. Which active projects need attention?

### Recommended dashboard content

1. **Compact header:** date and a short greeting/status line; avoid decorative date blocks or large explanatory copy.
2. **Quick capture:** one compact input for a task, idea or reminder.
3. **Today / current focus:** a short list of up to three pinned or selected tasks, with a clear way to open or complete them. If empty, show a subtle prompt to select focus items.
4. **Due / overdue:** one combined section, clearly distinguishing overdue from upcoming items. Avoid separate cards that repeat the same task in multiple places.
5. **Active projects:** a compact list or register preview showing project name, derived progress, status/health and next milestone. Show only projects needing attention or the next few active projects; provide a link to the full Projects register.

### Remove or avoid dashboard clutter
- Remove the separate **Now / Today** call-to-action because its content is integrated.
- Remove the project-scope toggle from the landing dashboard; full scope selection belongs in Projects.
- Avoid four or more metric tiles that repeat information shown below.
- Avoid separate overlapping sections for overdue, blocked/waiting and projects needing attention. Consolidate and label the actual issue clearly.
- Remove lengthy weekly/portfolio review question cards from the dashboard. Keep reviews accessible in their own workflow.
- Do not show the same task in multiple dashboard sections unless there is a clear reason.
- Do not add charts, streaks, activity feeds or vanity metrics merely to fill space.

The dashboard should be glanceable, not a second reports page. Detailed analysis belongs in Reports; detailed work belongs in Projects and task views.

## 3. Time tracking and reporting

### Existing capability observed
- Tasks already have `timeSpentSeconds` and `timeSessions` data.
- The Focus Timer logs focused time to a selected task.
- The current project reports include a **Time spent** percentage representing elapsed schedule time, not actual hours worked. This must not be confused with actual tracked work time.

### Required distinction
Report these as separate concepts:
- **Actual time spent:** sum of recorded time entries/sessions.
- **Schedule elapsed:** time elapsed against the project's planned dates.
- **Estimated effort:** the planned effort/points, if provided.

Do not label schedule elapsed as hours worked.

### Time-entry model
- Continue logging Focus Timer sessions against a selected task.
- Support manual time entries so work done outside the Focus Timer can also be recorded.
- A time entry should include task reference (where applicable), project reference (for direct project-level work), date, duration, optional note/description, entry source (timer/manual), and creator where multi-user workspaces apply.
- Prevent break sessions from being counted as productive task time.
- Avoid double counting: a task's total is the sum of its valid time entries; a project's total is the sum of its own direct entries plus entries for tasks belonging to that project.
- Keep an audit trail for edits/deletions of manual entries in organization workspaces. Personal entries may be editable by their owner.

### Reports requirements
Add a **Time** report view (or a clearly visible Time section in Reports) with:
- Total tracked time for the selected period.
- Breakdown by project.
- Expandable project breakdown by task.
- Standalone task time, not assigned to a project.
- Filters for date range, workspace, project, task, person/owner and entry source where relevant.
- Grouping by day/week/month and by project/task.
- Clear totals and readable duration formatting (e.g. 2h 35m).
- Export that preserves the selected date range and filters.

Project reporting should show actual tracked duration alongside project progress and schedule health. Task reporting should show each task's tracked duration and, where useful, session count. Allow users to open the relevant project/task from a report row.

### Data and calculation rules
- Store durations as integer seconds (or another exact base unit), not floating-point hours.
- Use a consistent timezone policy for dates and period boundaries.
- A project's tracked time is derived, not independently typed as a second total that can drift from task totals.
- If manual entries are edited, deleted or reassigned, recalculate affected task/project totals.
- Historical reports should remain reproducible after project/task names change; retain stable references and display the current name with the historical record as appropriate.
- Only call time “tracked” when there is a corresponding record. Do not infer unrecorded work time.

## 4. Acceptance criteria

- The Prioritize navigation item and standalone page are no longer part of the normal Second Brain navigation.
- Existing priority metadata and project/task data are preserved.
- Now / Today is removed as a separate tab and its useful focus information is available on the dashboard.
- The dashboard has a compact daily focus, due/overdue and active-project overview without duplicated sections or unnecessary review prompts.
- The Focus Timer remains available.
- A user can record time against a task using the timer and add manual time entries.
- Reports show actual tracked time per task and per project for a selected date range.
- Project tracked time equals the sum of its valid task-level and direct project-level entries, with no double counting.
- Actual tracked time, schedule elapsed and estimated effort are clearly distinguished.
- Time report exports reflect the selected filters and period.

## 5. Scope boundary

This is a product and UX specification. It does not authorize production data changes, destructive removal of stored fields, merging to the default branch or deployment. First inspect existing event handlers, persistence and reporting calculations; then implement behind tests with a backup and rollback path.
