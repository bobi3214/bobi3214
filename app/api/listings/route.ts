import { apiError, apiSuccess } from "@/lib/api/response";
import { listingSchema } from "@/features/listings/schemas/listing";
import { searchQuerySchema } from "@/features/search/schemas/search";
import { searchListings } from "@/features/search/services/search-service";
import { createListing } from "@/features/listings/services/listing-service";
import { getListingManagerAccess } from "@/features/listings/services/authorization";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = searchQuerySchema.safeParse(
    Object.fromEntries(url.searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid listing filters",
      422,
      parsed.error.flatten(),
    );
  return apiSuccess(await searchListings(parsed.data));
}

export async function POST(request: Request) {
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "A verified host account is required", 403);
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
