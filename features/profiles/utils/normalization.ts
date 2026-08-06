export const normalizeUsername = (value: string) => value.trim().toLowerCase();
export const normalizePlace = (value: string | null | undefined) =>
  value?.trim().replace(/\s+/g, " ") || null;
export function normalizeSocialUrl(value: string) {
  const url = new URL(value.trim());
  url.hash = "";
  return url.toString();
}
