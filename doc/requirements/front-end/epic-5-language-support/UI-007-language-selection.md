# UI-007: Language Selection

**Points:** 5 · **Epic:** Language Support

As a user, I want EN/ES with client locale detection and a manual switcher so I can use my preferred language.

## Acceptance Criteria

1. Should default to Spanish on load for `es` / `es-*` client locale; English otherwise
2. Should show `EN` / `ES` language switcher; switch language instantly without full reload
3. Should translate static UI (list, buttons, flows, labels, errors) and status/priority tags and field labels:
   - TODO → To Do / Por hacer; IN_PROGRESS → In Progress / En progreso; DONE → Done / Hecho
   - LOW/MEDIUM/HIGH → Low/Baja, Medium/Media, High/Alta

## Test Plan

1. **UT**
   - Should have the same keys in the English and Spanish catalogs, and no empty value, so a key added to one catalog cannot be missing from the other
   - **Note:** The locale default, the switcher, and the status and priority labels are reached by rendering the app. The label table is one integration family
2. **IT**
   - Should show Spanish when the client locale is `es` or `es-*`, and English otherwise, when the app starts. The test sets the browser locale and starts a fresh app, so the app's own detection runs
   - Should show the language switcher in the rendered app with the options `EN` and `ES`
   - Should switch the rendered app between English and Spanish immediately, without a full reload, when the other language is selected in the switcher
   - Should show status and priority tags as TODO → To Do / Por hacer, IN_PROGRESS → In Progress / En progreso, DONE → Done / Hecho, LOW → Low / Baja, MEDIUM → Medium / Media, and HIGH → High / Alta
   - **Note:** These words are the current catalog values. Assert the status and priority translation keys. See [Frontend Requirements](../README.md).
   - **Note:** Static copy for the list, create, edit, and detail flows is the translation scenario on [UI-001](../epic-1-task-display/UI-001-tasks-table.md), [UI-003](../epic-2-task-creation/UI-003-create-task-modal.md), [UI-004](../epic-3-task-editing/UI-004-edit-task-modal.md), and [UI-005](../epic-4-task-information/UI-005-info-task-modal.md).
3. **Pact** - N/A
4. **E2E** - N/A. Switching language is reached on the rendered app, in the integration scenarios above
5. **Accessibility** - N/A
6. **UAT** - N/A
7. **Manual**
   - Visual check — switcher placement, translated UI and tag labels (EN/ES)
   - Keyboard navigation for the language selector
