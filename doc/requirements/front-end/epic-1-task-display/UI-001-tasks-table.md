# UI-001: Task List Display

**Points:** 3 · **Epic:** Task Display

As a user, I want a task list with status/priority tags and row actions so I can scan and manage my list.

## Acceptance Criteria

1. Should load all tasks from `GET /v1/tasks` when the list is shown
2. Should show each task with title, status tags (TODO, IN_PROGRESS, DONE), priority tags (LOW, MEDIUM, HIGH), and actions
3. Should show Info, Edit, Delete, and a create entry point
4. Should render an empty list when the response is empty; remain usable when initial GET fails

## Test Plan

1. **UT**
   - Should map each status and priority to its tag severity, shared with the detail view. Owned by [UI-005](../epic-4-task-information/UI-005-info-task-modal.md)
   - **Note:** Loading the list, the tags, the row actions, the empty list, and a failed GET are reached by rendering the list with `GET /v1/tasks` stubbed
2. **IT**
   - Should load the tasks from `GET /v1/tasks` and show each title when the list is shown
   - Should show status tags TODO, IN_PROGRESS, and DONE, priority tags LOW, MEDIUM, and HIGH, and the row actions, when tasks are returned
   - Should show Info, Edit, Delete, and a create entry point
   - Should render an empty list when the response is empty
   - Should keep the create entry point usable, and open the create flow from it, when the initial GET fails with HTTP 500 or a network error
   - Should have translations for the task list, including every status and priority tag
   - **Note:** Opening the create, info, and edit flows from the list actions is exercised by the integration scenarios of [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md), [UI-004](../epic-3-task-editing/UI-004-edit-task-modal.md), and [UI-005](../epic-4-task-information/UI-005-info-task-modal.md), which render the list and use those actions. What each opened flow does is [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md), [UI-004](../epic-3-task-editing/UI-004-edit-task-modal.md), and [UI-005](../epic-4-task-information/UI-005-info-task-modal.md). Removing a row is [UI-002](UI-002-delete-task.md). The translated tag labels are [UI-007](../epic-5-language-support/UI-007-language-selection.md).
3. **Pact**
   - Should have a `GET /v1/tasks` consumer test
4. **E2E** - Covered by the create, edit, and delete workflows. The list is a step of those journeys
5. **Accessibility**
   - axe-core checks when the list is exercised in the E2E suite
6. **UAT** - Covered by the create-task UAT smoke (list load, task visible after create)
7. **Manual**
   - Visual check — status/priority tag colours, list layout, empty state
   - Keyboard navigation for the list and row actions
