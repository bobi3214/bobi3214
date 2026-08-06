import { apiError, apiSuccess } from "@/lib/api/response";
import { searchQuerySchema } from "@/features/search/schemas/search";
import { searchListings } from "@/features/search/services/search-service";

export async function GET(request: Request) {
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
  return apiSuccess(await searchListings(parsed.data));
}
