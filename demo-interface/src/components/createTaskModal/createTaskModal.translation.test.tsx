import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreateTaskModal } from './createTaskModal';
import * as services from '../../services';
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


describe('CreateTaskModal translation', () => {
  beforeEach(() => {
    translationCalls.length = 0;
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations for create task modal in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    render(<CreateTaskModal onClose={() => {}} onSave={() => {}} />);
      
    // then
    await waitFor(() => {
      expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
    });
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when the title is too long in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    const user = userEvent.setup();
    render(<CreateTaskModal onClose={() => {}} onSave={() => {}} />);

    // when
    await user.type(screen.getByTestId('create-task-title-input'), 'a'.repeat(101));
    await user.click(screen.getByTestId('create-button'));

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
    vi.spyOn(services, 'createTask').mockRejectedValue(new Error("Task with title 'Taken' already exists"));
    const user = userEvent.setup();
    render(<CreateTaskModal onClose={() => {}} onSave={() => {}} />);

    // when
    await user.type(screen.getByTestId('create-task-title-input'), 'Taken');
    await user.click(screen.getByTestId('create-button'));

    // then
    await screen.findByTestId('title-error');
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });

  it.each([
    { language: 'en', messages: enMessages },
    { language: 'es', messages: esMessages },
  ])('should have translations when creating the task fails in $language', async ({ language, messages }) => {
    // given
    resolvedLanguage = language;
    vi.spyOn(services, 'createTask').mockRejectedValue(new Error('Request failed (500)'));
    const user = userEvent.setup();
    render(<CreateTaskModal onClose={() => {}} onSave={() => {}} />);

    // when
    await user.type(screen.getByTestId('create-task-title-input'), 'Invalid Task');
    await user.click(screen.getByTestId('create-button'));

    // then
    await screen.findByTestId('title-error');
    expect(translationCalls).toHaveTranslations(messages as Record<string, unknown>);
  });
});
