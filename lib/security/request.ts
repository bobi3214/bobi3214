import { clientEnv } from "@/lib/env/client";
export function acceptsJson(request: Request) {
  return (
    request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json") ?? false
  );
}
export function isSameOrigin(request: Request) {
  const expected = new URL(clientEnv.NEXT_PUBLIC_APP_URL).origin;
  const origin = request.headers.get("origin");
  if (origin) return origin === expected;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && !["same-origin", "same-site", "none"].includes(fetchSite))
    return false;
  const referer = request.headers.get("referer");
  return !referer || new URL(referer).origin === expected;
}
export function isAllowedSocketOrigin(origin: string | undefined) {
  return !origin || origin === new URL(clientEnv.NEXT_PUBLIC_APP_URL).origin;
}
