import { apiError, apiSuccess } from "@/lib/api/response";
import { listingSchema } from "@/features/listings/schemas/listing";
import { searchQuerySchema } from "@/features/search/schemas/search";
import { searchListings } from "@/features/search/services/search-service";
import { createListing } from "@/features/listings/services/listing-service";
import { getListingManagerAccess } from "@/features/listings/services/authorization";
import {
  checkRateLimit,
  rateLimitKey,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";
import { guardMutation } from "@/lib/security/mutation-guard";
export async function GET(request: Request) {
  if (
    !checkRateLimit(
      rateLimitKey(request, "listing-search"),
      RATE_LIMITS.search.limit,
      RATE_LIMITS.search.windowMs,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Too many search requests", 429);
  const parsed = searchQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid listing filters",
      422,
      parsed.error.flatten(),
    );
  const response = apiSuccess(await searchListings(parsed.data));
  response.headers.set(
    "Cache-Control",
    "public, s-maxage=30, stale-while-revalidate=60",
  );
  return response;
}
export async function POST(request: Request) {
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "A verified host account is required", 403);
  const blocked = guardMutation(request, {
    scope: "listing-create",
    identity: access.user.id,
    policy: RATE_LIMITS.hostApplication,
    json: true,
  });
  if (blocked) return blocked;
  const parsed = listingSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the listing details",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(await createListing(access.user.id, parsed.data), 201);
  } catch {
    return apiError("CREATE_FAILED", "Listing could not be created", 500);
  }
}
