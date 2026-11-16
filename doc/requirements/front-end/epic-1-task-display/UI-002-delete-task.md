# UI-002: Delete Task

**Points:** 2 · **Epic:** Task Display

As a user, I want to delete a task from the list without a confirmation dialog.

## Acceptance Criteria

1. Should call `DELETE /v1/tasks/{taskId}` when Delete is activated
2. Should remove the task from the list only after a successful response (no full client reload)
3. Should keep the task in the list on failure (HTTP 500 / network) and allow retry

## Test Plan

1. **UT** - N/A. The delete call, removal after success, and keeping the row on failure are reached by activating Delete on the rendered list with `DELETE /v1/tasks/{taskId}` stubbed
2. **IT**
   - Should call `DELETE /v1/tasks/{taskId}` and remove that task from the list, without a full reload, when Delete succeeds
   - Should keep the task in the list when Delete fails with HTTP 500 or a network error
   - Should remove the task when Delete is tried again and the retry succeeds
3. **Pact**
   - Should have a `DELETE /v1/tasks/{id}` consumer test (HTTP 204)
4. **E2E**
   - Should delete a task from the list and show that it is gone
5. **Accessibility** - N/A
6. **UAT** - N/A
7. **Manual**
   - Visual check — removal feedback
   - Screen reader announcement on task deletion
