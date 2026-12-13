# UI-005: Task Detail View

**Points:** 3 · **Epic:** Task Information

As a user, I want a read-only detail view with full task details and validation status.

## Acceptance Criteria

1. Should open detail view titled with task name; spinner while loading
2. Should show read-only: description ("No description" if empty), status/priority tags (consistent with list), created/updated dates (locale-aware formatting), validation icon
3. Should fetch task (`GET /v1/tasks/{id}`) and validation (`GET /v1/tasks/isValid/{id}`) independently; green check / red X for valid/invalid
4. Should close detail view and return to list; remain usable if either fetch fails

## Test Plan

1. **UT**
   - Should map each status and priority to its tag severity (TODO → info, IN_PROGRESS → warning, DONE → success, LOW → success, MEDIUM → warning, HIGH → danger). One shared mapping drives the tags in the list ([UI-001](../epic-1-task-display/UI-001-tasks-table.md)) and in this detail view, so the two screens stay consistent
   - **Note:** The read-only fields, the locale-formatted dates, and a failed task fetch are reached by rendering the detail view with `GET /v1/tasks/{id}` stubbed
2. **IT**
   - Should open the detail view titled with the task name, show a spinner while `GET /v1/tasks/{id}` is in progress, then show the description, the status and priority tags, and the created and updated dates formatted for the locale, when the task is returned
   - Should show `"No description"` when the task has no description
   - Should close the detail view and return to the list when close is used
   - Should stay usable and show a generic load error, without the task fields, when `GET /v1/tasks/{id}` fails with HTTP 500 or a network error
   - Should have translations for the detail view, including the load error, `"No description"`, and the `"N/A"` placeholder for missing dates
   - **Note:** The green check, the red X, the `"Validated:"` label, and a failed validation request are [UI-006](UI-006-external-validation.md). Tag wording in each language is [UI-007](../epic-5-language-support/UI-007-language-selection.md).
3. **Pact**
   - Should have a `GET /v1/tasks/{id}` consumer test (HTTP 200)
   - **Note:** The `GET /v1/tasks/isValid/{id}` consumer contract is [UI-006](UI-006-external-validation.md).
4. **E2E**
   - Should open a task's detail view from the list and show its details
5. **Accessibility**
   - axe-core checks on the detail view in E2E
6. **UAT** - N/A
7. **Manual**
   - Visual check
   - Focus management within the detail view
