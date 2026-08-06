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
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(clientEnv.NEXT_PUBLIC_APP_URL).origin;
}
