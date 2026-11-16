# UI-003: Create Task

**Points:** 5 · **Epic:** Task Creation

As a user, I want to create a task in a dedicated flow with validation and clear errors.

## Acceptance Criteria

1. Should open create flow from the create entry point with fields: title (required), description (optional), status (default TODO), priority (default MEDIUM)
2. Should offer status TODO / IN_PROGRESS / DONE and priority LOW / MEDIUM / HIGH
3. Should disable submit when title is empty; validate before submit
4. Should show errors: `"Title must not exceed 100 characters"`, `"Task with this title already exists"`, `"Failed to create task. Please try again."` (generic); clear title error on typing
5. Should show loading spinner during POST; close create flow and refresh list on success; closing without save discards changes

## Test Plan

1. **UT** - N/A. The defaults, the empty-title and 100-character checks, and the duplicate and generic messages are reached by rendering the create flow with `POST /v1/tasks` stubbed. The length rule is one threshold
2. **IT**
   - Should open the create flow from the create entry point with a required title, an optional description, status defaulting to TODO, and priority defaulting to MEDIUM
   - Should offer status TODO, IN_PROGRESS, and DONE, and priority LOW, MEDIUM, and HIGH
   - Should disable submit when the title is empty
   - Should show `"Title must not exceed 100 characters"` and send no POST when the title is longer than 100 characters, clear that error when the title is edited, and create the task when the corrected title is submitted
   - Should show `"Task with this title already exists"` when `POST /v1/tasks` reports that the title already exists
   - Should show `"Failed to create task. Please try again."` when `POST /v1/tasks` fails with HTTP 400, HTTP 500, or a network error
   - Should show a loading spinner while POST is in progress, then close the create flow and show the new task in the list, when POST succeeds for a task with every field and for a task with only a title
   - Should send no POST when the create flow is closed without saving, and show an empty form when it is opened again
   - Should have translations for the create flow
   - **Note:** The create entry point staying available when the list GET fails is [UI-001](../epic-1-task-display/UI-001-tasks-table.md).
3. **Pact**
   - Should have a `POST /v1/tasks` consumer test (HTTP 201 with the created task)
   - Should have a `POST /v1/tasks` consumer test (HTTP 409 duplicate title)
4. **E2E**
   - Should create a task through the complete UI workflow
5. **Accessibility**
   - axe-core checks on the create flow in E2E
6. **UAT**
   - Should create a task
7. **Manual**
   - Visual check
   - Focus management within the create flow
   - Screen reader announcements for validation errors
