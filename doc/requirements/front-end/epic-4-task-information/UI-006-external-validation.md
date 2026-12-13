# UI-006: External Validation Display

**Points:** 2 · **Epic:** Task Information

As a user, I want a validation indicator in the detail view so I know if external rules pass.

## Acceptance Criteria

1. Should call `GET /v1/tasks/isValid/{taskId}` independently of task fetch
2. Should show green check / red X with label `"Validated:"` in the detail view for `true` / `false`
3. Should remain usable when validation endpoint fails (HTTP 500 / network); show the red X
4. Should show neither the green check nor the red X until the validation request has settled (a pending request is not shown as invalid). Native clients satisfy this by showing the detail view only after both requests settle

## Test Plan

1. **UT** - N/A. The green check, the red X, the pending state, and a failed validation request are reached by rendering the detail view with `GET /v1/tasks/isValid/{taskId}` stubbed
2. **IT**
   - Should call `GET /v1/tasks/isValid/{taskId}` independently of the task fetch, and show a green check, and no red X, with the label `"Validated:"`, when the response is true
   - Should show a red X, and no green check, with the label `"Validated:"` when the response is false
   - Should keep the detail view usable and show the red X, and no green check, when the validation request fails with HTTP 500 or a network error
   - Should show the task details, the label `"Validated:"`, and neither icon while the validation request is pending, then show the icon for the response once it arrives
   - **Note:** A failed task fetch is [UI-005](UI-005-info-task-modal.md).
3. **Pact**
   - Should have a `GET /v1/tasks/isValid/{id}` consumer test (HTTP 200 with a boolean)
4. **E2E** - Covered by [UI-005](UI-005-info-task-modal.md) (the detail view journey)
5. **Accessibility** - N/A
6. **UAT** - N/A
7. **Manual**
   - Visual check
