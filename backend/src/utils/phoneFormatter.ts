export const formatPhone = (phone: string): string => {
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");
  if (cleaned.startsWith("+91") && cleaned.length > 12) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith("91") && cleaned.length === 12) cleaned = cleaned.slice(2);
  return cleaned;
};

// Returns last 10 digits, or null if fewer than 10 digits exist
export const normalizePhone = (phone: string): string | null => {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.slice(-10);
};
