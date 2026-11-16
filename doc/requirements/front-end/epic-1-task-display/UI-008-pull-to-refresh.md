# UI-008: Pull-to-Refresh Task List

**Points:** 2 · **Epic:** Task Display · **Platform:** Native clients only (web task list does not implement pull-to-refresh)

As a user on a native client, I want to pull down on the task list to reload tasks so I can see updates without leaving the screen.

## Acceptance Criteria

1. Should call `GET /v1/tasks` when the user completes a pull-to-refresh gesture on the task list
2. Should show a refresh indicator while the reload is in progress
3. Should replace the displayed list with the new response when refresh succeeds (including when items were added or removed server-side)
4. Should keep the existing tasks visible when refresh fails (HTTP error or network failure)
5. Should show error feedback on refresh failure without clearing the list
6. Should support pull-to-refresh on an empty list (list remains usable after initial load)

## Test Plan

1. **UT** - N/A. The gesture, the indicator, the replaced list, and a failed refresh are reached on the rendered list with `GET /v1/tasks` stubbed
2. **IT**
   - Should call `GET /v1/tasks` and show a refresh indicator while the reload is in progress, when the user completes a pull-to-refresh gesture
   - Should replace the displayed list with the new response when refresh succeeds, including when items were added or removed server-side
   - Should keep the list usable when pull-to-refresh is used on an empty list, and show the empty list when the response is empty
   - Should keep the existing tasks visible and show error feedback when refresh fails with an HTTP error or a network failure
3. **Pact** - N/A. The `GET /v1/tasks` consumer contract is [UI-001](UI-001-tasks-table.md)
4. **E2E** - N/A. The gesture is one screen, and the list request is stubbed in the integration scenarios. Native end-to-end suites use pull-to-refresh only to reload between steps
5. **Accessibility** - N/A
6. **UAT** - N/A
7. **Manual**
   - Visual check — refresh indicator during the pull gesture
