# Frontend Requirements

User stories with acceptance criteria and embedded test plans for all user-facing task management clients (web and mobile). All stories document **implemented** functionality unless noted.

Acceptance criteria use platform-neutral wording. Backend and frontend epic numbers differ by design (e.g. BE Epic 1 = CRUD API, FE Epic 1 = task list).

Displayed copy is owned by the client translation catalog (`src/locales/*/translation.json`, `res/values-*/strings.xml`, and the iOS string catalogs). A quoted label, tag, or error sentence in an acceptance criterion is the current catalog value. The translation scenario asserts that the screen uses the translation key. It does not repeat the sentence. A wording change belongs in the catalog.

- **Test plan convention:** [ADR 003](../../adr/003-test-plan-integration-in-user-stories.md)
- **Testing checklists:** [testing guide](../../testing-guide.md)

| Epic | Points |
|------|--------|
| [Epic 1: Task Display](epic-1-task-display/README.md) | 7 |
| [Epic 2: Task Creation](epic-2-task-creation/README.md) | 5 |
| [Epic 3: Task Editing](epic-3-task-editing/README.md) | 5 |
| [Epic 4: Task Information](epic-4-task-information/README.md) | 5 |
| [Epic 5: Language Support](epic-5-language-support/README.md) | 5 |

## Story index

| Story | Name |
|-------|------|
| [UI-001](epic-1-task-display/UI-001-tasks-table.md) | Task list display |
| [UI-002](epic-1-task-display/UI-002-delete-task.md) | Delete task |
| [UI-008](epic-1-task-display/UI-008-pull-to-refresh.md) | Pull-to-refresh task list (native) |
| [UI-003](epic-2-task-creation/UI-003-create-task-modal.md) | Create task |
| [UI-004](epic-3-task-editing/UI-004-edit-task-modal.md) | Edit task |
| [UI-005](epic-4-task-information/UI-005-info-task-modal.md) | Task detail view |
| [UI-006](epic-4-task-information/UI-006-external-validation.md) | External validation display |
| [UI-007](epic-5-language-support/UI-007-language-selection.md) | Language selection |
