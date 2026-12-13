import { render, screen, waitFor } from '@testing-library/react';
import TasksTable from './tasksTable';
import * as services from '../../services';
import { TaskPriority, TaskStatus } from '../../interfaces/ITask';
import enMessages from '../../locales/en/translation.json';
import esMessages from '../../locales/es/translation.json';

const translationCalls: Array<string> = [];
let resolvedLanguage = 'en';

vi.mock('react-i18next', async () => {
  const actual = await vi.importActual('react-i18next');
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string) => {
        translationCalls.push(key);
        return key;
      },
      i18n: { resolvedLanguage },
    }),
  };
});

describe('TasksTable translation', () => {
  beforeEach(() => {
    translationCalls.length = 0;
    vi.spyOn(services, 'getTasks').mockResolvedValue([
      {
        id: 'task-translation',
        title: 'Task title',
        description: 'Task description',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
      },
    ]);
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations for tasks table in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    render(<TasksTable />);

    // then
    await waitFor(() => {
      expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
    });
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when every status and priority is shown in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    vi.spyOn(services, 'getTasks').mockResolvedValue([
      {
        id: 'task-todo',
        title: 'Todo task',
        description: 'Todo description',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
      },
      {
        id: 'task-in-progress',
        title: 'In progress task',
        description: 'In progress description',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
      },
      {
        id: 'task-done',
        title: 'Done task',
        description: 'Done description',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
      },
    ]);

    // when
    render(<TasksTable />);

    // then
    await screen.findByTestId(`status-tag-${TaskStatus.TODO}`);
    await screen.findByTestId(`status-tag-${TaskStatus.IN_PROGRESS}`);
    await screen.findByTestId(`status-tag-${TaskStatus.DONE}`);
    await screen.findByTestId(`priority-tag-${TaskPriority.LOW}`);
    await screen.findByTestId(`priority-tag-${TaskPriority.MEDIUM}`);
    await screen.findByTestId(`priority-tag-${TaskPriority.HIGH}`);
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });
});
