export const normalizeWebsite = (url?: string): string | undefined => {
  if (!url?.trim()) return undefined;
  const cleaned = url.trim().toLowerCase().replace(/\/+$/, "");
  return /^https?:\/\//.test(cleaned) ? cleaned : `https://${cleaned}`;
};
