import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { setI18n } from 'react-i18next';
import App from './App';
import i18n from './i18n';
import { mockFetchResponse } from './test-utils/mockFetch';

vi.stubGlobal('fetch', vi.fn());

const stubEmptyTaskList = () => {
  mockFetchResponse({
    '/v1/tasks': {
      GET: { body: [] },
    },
  });
};

const importAppForClientLocale = async (locale: string) => {
  window.localStorage.removeItem('i18nextLng');
  window.sessionStorage.removeItem('i18nextLng');
  Object.defineProperty(window.navigator, 'language', { configurable: true, value: locale });
  Object.defineProperty(window.navigator, 'languages', { configurable: true, value: [locale] });
  vi.resetModules();
  const freshI18n = (await import('./i18n')).default;
  const { default: FreshApp } = await import('./App');
  return { freshI18n, FreshApp };
};

describe('App language detection', () => {
  afterEach(async () => {
    window.localStorage.removeItem('i18nextLng');
    window.sessionStorage.removeItem('i18nextLng');
    Object.defineProperty(window.navigator, 'language', { configurable: true, value: 'en-US' });
    Object.defineProperty(window.navigator, 'languages', { configurable: true, value: ['en-US'] });
    setI18n(i18n);
    await i18n.changeLanguage('en');
    vi.resetModules();
  });

  it.each([
    { locale: 'es' },
    { locale: 'es-MX' },
  ])('should use Spanish when the client locale is $locale', async ({ locale }) => {
    // given
    const { freshI18n, FreshApp } = await importAppForClientLocale(locale);
    stubEmptyTaskList();

    // when
    render(<FreshApp />);

    // then
    await waitFor(() => {
      expect(screen.getByTestId('add-task-button')).toHaveTextContent('Crear tarea');
    });
    expect(freshI18n.resolvedLanguage).toBe('es');
  });

  it.each([
    { locale: 'en-US' },
    { locale: 'fr' },
  ])('should use English when the client locale is $locale', async ({ locale }) => {
    // given
    const { freshI18n, FreshApp } = await importAppForClientLocale(locale);
    stubEmptyTaskList();

    // when
    render(<FreshApp />);

    // then
    await waitFor(() => {
      expect(screen.getByTestId('add-task-button')).toHaveTextContent('Create task');
    });
    expect(freshI18n.resolvedLanguage).toBe('en');
  });
});

describe('App shell', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(async () => {
    user = userEvent.setup();
    window.localStorage.removeItem('i18nextLng');
    window.sessionStorage.removeItem('i18nextLng');
    setI18n(i18n);
    await i18n.changeLanguage('en');
    stubEmptyTaskList();
  });

  afterEach(async () => {
    window.localStorage.removeItem('i18nextLng');
    window.sessionStorage.removeItem('i18nextLng');
    setI18n(i18n);
    await i18n.changeLanguage('en');
  });

  it('should show EN and ES options when the language switcher is opened', async () => {
    // when
    render(<App />);

    // then
    expect(screen.getByTestId('language-switcher')).toBeVisible();

    // when
    await user.click(screen.getByTestId('language-switcher'));

    // then
    expect(await screen.findByTestId('language-option-en')).toHaveTextContent('EN');
    expect(screen.getByTestId('language-option-es')).toHaveTextContent('ES');
  });

  it('should switch the create task label when the user selects ES and then EN', async () => {
    // given
    render(<App />);

    // when
    await user.click(screen.getByTestId('language-switcher'));
    await user.click(await screen.findByTestId('language-option-es'));

    // then
    expect(screen.getByTestId('add-task-button')).toHaveTextContent('Crear tarea');
    expect(i18n.resolvedLanguage).toBe('es');

    // when
    await user.click(screen.getByTestId('language-switcher'));
    await user.click(await screen.findByTestId('language-option-en'));

    // then
    expect(screen.getByTestId('add-task-button')).toHaveTextContent('Create task');
    expect(i18n.resolvedLanguage).toBe('en');
  });
});
