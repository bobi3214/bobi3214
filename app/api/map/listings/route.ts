import { apiError, apiSuccess } from "@/lib/api/response";
import { searchQuerySchema } from "@/features/search/schemas/search";
import { mapListings } from "@/features/search/services/search-service";

export async function GET(request: Request) {
  const parsed = searchQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid map filters",
      422,
      parsed.error.flatten(),
    );
  return apiSuccess(await mapListings(parsed.data));
}
