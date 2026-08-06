export const normalizeUsername = (value: string) => value.trim().toLowerCase();
export const normalizePlace = (value: string | null | undefined) =>
  value?.trim().replace(/\s+/g, " ") || null;
export function normalizeNepalPhone(value?: string | null) {
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  const local = digits.startsWith("977") ? digits.slice(3) : digits;
  return /^(97|98)\d{8}$/.test(local) ? `+977${local}` : null;
}
export function normalizeSocialUrl(value: string) {
  const url = new URL(value.trim());
  url.hash = "";
  return url.toString();
}
