import enMessages from './en/translation.json';
import esMessages from './es/translation.json';

type CatalogLeaf = {
  key: string;
  value: unknown;
};

const flattenLeaves = (value: unknown, prefix = ''): CatalogLeaf[] => {
  if (typeof value !== 'object' || value === null) {
    return [{ key: prefix, value }];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    flattenLeaves(child, prefix === '' ? key : `${prefix}.${key}`),
  );
};

const flattenKeys = (catalog: object): string[] =>
  flattenLeaves(catalog).map((leaf) => leaf.key);

const missingKeys = (expected: string[], actual: string[]): string[] => {
  const actualKeys = new Set(actual);
  return expected.filter((key) => !actualKeys.has(key));
};

const emptyStringKeys = (catalogs: Array<{ language: string; catalog: object }>): string[] =>
  catalogs.flatMap(({ language, catalog }) =>
    flattenLeaves(catalog)
      .filter((leaf) => leaf.value === '')
      .map((leaf) => `${language}:${leaf.key}`),
  );

describe('translation catalog parity', () => {
  it.each([
    { languageFrom: 'English', languageTo: 'Spanish', messagesFrom: enMessages, messagesTo: esMessages },
    { languageFrom: 'Spanish', languageTo: 'English', messagesFrom: esMessages, messagesTo: enMessages },
  ])('should have every $languageFrom key in $languageTo when catalogs are compared', ({ messagesFrom, messagesTo }) => {
    // given
    const missing = missingKeys(flattenKeys(messagesFrom), flattenKeys(messagesTo));

    // then
    expect(missing).toEqual([]);
  });

  it('should have no empty string values when catalogs are compared', () => {
    // given
    const emptyKeys = emptyStringKeys([
      { language: 'en', catalog: enMessages },
      { language: 'es', catalog: esMessages },
    ]);

    // then
    expect(emptyKeys).toEqual([]);
  });
});
