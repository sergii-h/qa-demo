# UI-006: External Validation Display

**Points:** 2 · **Epic:** Task Information

As a user, I want a validation indicator in the detail view so I know if external rules pass.

## Acceptance Criteria

1. Should call `GET /v1/tasks/isValid/{taskId}` independently of task fetch
2. Should show green check / red X with label `"Validated:"` in the detail view for `true` / `false`
3. Should remain usable when validation endpoint fails (HTTP 500 / network)

## Test Plan

1. **UT** - N/A. The green check, the red X, and a failed validation request are reached by rendering the detail view with `GET /v1/tasks/isValid/{taskId}` stubbed
2. **IT**
   - Should call `GET /v1/tasks/isValid/{taskId}` independently of the task fetch, and show a green check with the label `"Validated:"`, when the response is true
   - Should show a red X with the label `"Validated:"` when the response is false
   - Should keep the detail view usable and show the red X when the validation request fails with HTTP 500 or a network error
   - **Note:** A failed task fetch is [UI-005](UI-005-info-task-modal.md).
3. **Pact**
   - Should have a `GET /v1/tasks/isValid/{id}` consumer test (HTTP 200 with a boolean)
4. **E2E** - Covered by [UI-005](UI-005-info-task-modal.md) (the detail view journey)
5. **Accessibility** - N/A
6. **UAT** - N/A
7. **Manual**
   - Visual check
