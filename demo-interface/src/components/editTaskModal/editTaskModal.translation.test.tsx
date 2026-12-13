import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EditTaskModal from './editTaskModal';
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
      t: (key: string, options?: { taskTitle?: string }) => {
        translationCalls.push(key);
        return options?.taskTitle ?? key;
      },
      i18n: { resolvedLanguage },
    }),
  };
});

describe('EditTaskModal translation', () => {
  beforeEach(() => {
    translationCalls.length = 0;
    vi.spyOn(services, 'getTask').mockResolvedValue({
      id: 'task-translation',
      title: 'Task title',
      description: 'Task description',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
    });
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations for edit task modal in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    render(<EditTaskModal taskId="task-translation" onClose={() => {}} onSave={() => {}} />);

    // then
    await waitFor(() => {
      expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
    });
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when the loaded task title is shown in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    render(<EditTaskModal taskId="task-translation" onClose={() => {}} onSave={() => {}} />);

    // then
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Task title');
    });
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when the title is too long in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    const user = userEvent.setup();
    render(<EditTaskModal taskId="task-translation" onClose={() => {}} onSave={() => {}} />);
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Task title');
    });

    // when
    await user.clear(screen.getByTestId('edit-task-title-input'));
    await user.type(screen.getByTestId('edit-task-title-input'), 'a'.repeat(101));
    await user.click(screen.getByTestId('save-button'));

    // then
    await screen.findByTestId('title-error');
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when the title already exists in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    vi.spyOn(services, 'updateTask').mockRejectedValue(new Error("Task with title 'Taken' already exists"));
    const user = userEvent.setup();
    render(<EditTaskModal taskId="task-translation" onClose={() => {}} onSave={() => {}} />);
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Task title');
    });

    // when
    await user.click(screen.getByTestId('save-button'));

    // then
    await screen.findByTestId('title-error');
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when updating the task fails in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    vi.spyOn(services, 'updateTask').mockRejectedValue(new Error('Request failed (500)'));
    const user = userEvent.setup();
    render(<EditTaskModal taskId="task-translation" onClose={() => {}} onSave={() => {}} />);
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Task title');
    });

    // when
    await user.click(screen.getByTestId('save-button'));

    // then
    await screen.findByTestId('title-error');
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });
});
