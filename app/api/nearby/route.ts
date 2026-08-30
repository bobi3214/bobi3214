import { apiError, apiSuccess } from "@/lib/api/response";
import { searchQuerySchema } from "@/features/search/schemas/search";
import { searchListings } from "@/features/search/services/search-service";
import {
  checkRateLimit,
  rateLimitKey,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";
export async function GET(request: Request) {
  if (
    !checkRateLimit(
      rateLimitKey(request, "nearby"),
      RATE_LIMITS.search.limit,
      RATE_LIMITS.search.windowMs,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Too many nearby requests", 429);
  const parsed = searchQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success || !parsed.data.radius)
    return apiError(
      "VALIDATION_ERROR",
      "Valid coordinates and radius are required",
      422,
      parsed.success ? undefined : parsed.error.flatten(),
    );
  const response = apiSuccess(await searchListings(parsed.data));
  response.headers.set(
    "Cache-Control",
    "public, s-maxage=30, stale-while-revalidate=60",
  );
  return response;
}
