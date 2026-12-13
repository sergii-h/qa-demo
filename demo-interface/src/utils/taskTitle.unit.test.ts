import { isTitleBlank, isTitleTooLong } from './taskTitle';

describe('taskTitle', () => {
  describe('isTitleTooLong', () => {
    it.each([
      { condition: 'title is empty', title: '' },
      { condition: 'title is one character', title: 'a' },
      { condition: 'title is 100 characters', title: 'a'.repeat(100) },
      { condition: 'title is 100 characters followed by spaces', title: 'a'.repeat(100) + '   ' },
      { condition: 'title is 100 characters preceded by spaces', title: '   ' + 'a'.repeat(100) },
    ])('should return false when $condition', ({ title }) => {
      // when
      const result = isTitleTooLong(title);

      // then
      expect(result).toBe(false);
    });

    it.each([
      { condition: 'title is 101 characters', title: 'a'.repeat(101) },
      { condition: 'title is 101 characters surrounded by spaces', title: '   ' + 'a'.repeat(101) + '   ' },
    ])('should return true when $condition', ({ title }) => {
      // when
      const result = isTitleTooLong(title);

      // then
      expect(result).toBe(true);
    });
  });

  describe('isTitleBlank', () => {
    it.each([
      { condition: 'title is empty', title: '' },
      { condition: 'title is spaces', title: '   ' },
      { condition: 'title is a tab', title: '\t' },
    ])('should return true when $condition', ({ title }) => {
      // when
      const result = isTitleBlank(title);

      // then
      expect(result).toBe(true);
    });

    it.each([
      { condition: 'title is one character', title: 'a' },
      { condition: 'title has surrounding spaces', title: ' a ' },
    ])('should return false when $condition', ({ title }) => {
      // when
      const result = isTitleBlank(title);

      // then
      expect(result).toBe(false);
    });
  });
});
