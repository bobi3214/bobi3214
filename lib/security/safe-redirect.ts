export function safeRedirectPath(
  value: string | null | undefined,
  fallback = "/dashboard",
  applicationUrl = "http://internal.local",
) {
  if (!value || value.startsWith("//") || value.includes("\\")) return fallback;
  try {
    const base = new URL(applicationUrl);
    const url = new URL(value, base);
    return url.origin === base.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback;
  } catch {
    return fallback;
  }
}
