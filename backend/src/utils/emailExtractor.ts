const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;

export const extractEmail = (text: string): string | undefined => {
  const match = text.match(EMAIL_REGEX);
  return match ? match[0] : undefined;
};
