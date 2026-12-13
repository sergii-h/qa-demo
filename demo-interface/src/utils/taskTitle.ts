export const MAX_TITLE_LENGTH = 100;

export const isTitleTooLong = (title: string): boolean => {
    return title.trim().length > MAX_TITLE_LENGTH;
};

export const isTitleBlank = (title: string): boolean => {
    return !title.trim();
};
