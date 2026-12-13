# UI-004: Edit Task

**Points:** 5 · **Epic:** Task Editing

As a user, I want to edit a task in a pre-populated flow with the same validation as create.

## Acceptance Criteria

1. Should open edit flow titled with task name, with spinner, then pre-filled title, description, status, priority (same options as [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md))
2. Should disable Save when title is empty; same client validation and error messages as create (with `"Failed to update task..."` for generic errors)
3. Should fetch via `GET /v1/tasks/{id}`, save via `PUT /v1/tasks/{id}`; spinner during load/update
4. Should close edit flow and refresh list on success; closing without save discards changes

## Test Plan

1. **UT** - N/A. Prefill and the save and discard paths are reached by rendering the edit flow with `GET /v1/tasks/{id}` and `PUT /v1/tasks/{id}` stubbed. The title length and blank rules are the shared pure rule unit-tested in [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md); this screen keeps one valid and one invalid case
2. **IT**
   - Should open the edit flow titled with the task name, show a spinner while `GET /v1/tasks/{id}` is in progress, then show that task's title, description, status, and priority, and the same status and priority options as [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md)
   - Should keep a loaded task's description, status, and priority in the PUT body, including a non-empty description and non-default status and priority, when only the title is edited
   - Should send the chosen status and priority in the PUT body, including values other than the defaults (IN_PROGRESS with LOW, and DONE with HIGH)
   - Should disable Save when the loaded task's title is empty, and enable it when a title with text is entered
   - Should open an empty form with the default status and priority, and Save disabled, when `GET /v1/tasks/{id}` fails
   - Should show `"Title must not exceed 100 characters"` and send no PUT when the title is longer than 100 characters, clear that error when the title is edited, and save the task with the corrected title when it is submitted
   - Should show `"Task with this title already exists"` when `PUT /v1/tasks/{id}` reports that the title belongs to another task
   - Should show `"Failed to update task..."` when `PUT /v1/tasks/{id}` fails with HTTP 400, HTTP 500, or a network error
   - Should show a spinner during PUT, then close the edit flow and show the updated task in the list, when save succeeds, including when the description is removed
   - Should leave the task unchanged and send no PUT when the edit flow is closed without saving
   - Should have translations for the edit flow, including the title-too-long, duplicate-title, and generic failure messages
3. **Pact**
   - Should have a `PUT /v1/tasks/{id}` consumer test (HTTP 200 with the updated task)
   - Should have a `PUT /v1/tasks/{id}` consumer test (HTTP 409 duplicate title)
   - **Note:** The `GET /v1/tasks/{id}` consumer contract is [UI-005](../epic-4-task-information/UI-005-info-task-modal.md).
4. **E2E**
   - Should edit a task through the complete UI workflow
5. **Accessibility**
   - axe-core checks on the edit flow in E2E
6. **UAT** - N/A
7. **Manual**
   - Visual check
   - Focus management within the edit flow
   - Screen reader announcements for validation errors
