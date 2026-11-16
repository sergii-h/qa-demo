# UI-004: Edit Task

**Points:** 5 · **Epic:** Task Editing

As a user, I want to edit a task in a pre-populated flow with the same validation as create.

## Acceptance Criteria

1. Should open edit flow titled with task name, with spinner, then pre-filled title, description, status, priority (same options as [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md))
2. Should disable Save when title is empty; same client validation and error messages as create (with `"Failed to update task..."` for generic errors)
3. Should fetch via `GET /v1/tasks/{id}`, save via `PUT /v1/tasks/{id}`; spinner during load/update
4. Should close edit flow and refresh list on success; closing without save discards changes

## Test Plan

1. **UT** - N/A. Prefill, the title checks, and the save and discard paths are reached by rendering the edit flow with `GET /v1/tasks/{id}` and `PUT /v1/tasks/{id}` stubbed. The title rule is the same one threshold as create, shown here on this screen
2. **IT**
   - Should open the edit flow titled with the task name, show a spinner while `GET /v1/tasks/{id}` is in progress, then show that task's title, description, status, and priority, and the same status and priority options as [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md)
   - Should disable Save when the title is empty
   - Should show `"Title must not exceed 100 characters"` and send no PUT when the title is longer than 100 characters, clear that error when the title is edited, and save the task when the corrected title is submitted
   - Should show `"Task with this title already exists"` when `PUT /v1/tasks/{id}` reports that the title belongs to another task
   - Should show `"Failed to update task..."` when `PUT /v1/tasks/{id}` fails with HTTP 400, HTTP 500, or a network error
   - Should show a spinner during PUT, then close the edit flow and show the updated task in the list, when save succeeds, including when the description is removed
   - Should leave the task unchanged and send no PUT when the edit flow is closed without saving
   - Should have translations for the edit flow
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
