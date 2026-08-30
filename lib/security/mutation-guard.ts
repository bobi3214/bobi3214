import { apiError } from "@/lib/api/response";
import {
  checkRateLimit,
  rateLimitKey,
  type RateLimitPolicy,
} from "./rate-limit";
import { acceptsJson, isSameOrigin } from "./request";
export function guardMutation(
  request: Request,
  options: {
    scope: string;
    identity?: string;
    policy: RateLimitPolicy;
    json?: boolean;
  },
) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed", 403);
  if (options.json && !acceptsJson(request))
    return apiError(
      "UNSUPPORTED_MEDIA_TYPE",
      "JSON content type required",
      415,
    );
  const result = checkRateLimit(
    rateLimitKey(request, options.scope, options.identity),
    options.policy.limit,
    options.policy.windowMs,
  );
  if (!result.allowed) {
    const response = apiError(
      "RATE_LIMITED",
      "Too many requests. Please try again later.",
      429,
    );
    response.headers.set("Retry-After", String(result.retryAfter));
    return response;
  }
  return null;
}
