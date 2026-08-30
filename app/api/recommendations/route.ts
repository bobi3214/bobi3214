import { ZodError } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { recommendationQuerySchema } from "@/features/recommendations/schemas/recommendation";
import { recommendListings } from "@/features/recommendations/services/recommendation-service";
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const input = recommendationQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    return apiSuccess(
      await recommendListings(
        user?.status === "ACTIVE" ? user.id : null,
        input,
      ),
    );
  } catch (e) {
    if (e instanceof ZodError)
      return apiError(
        "VALIDATION_ERROR",
        "Invalid recommendation request",
        400,
        e.flatten(),
      );
    console.error("[recommendations] unavailable");
    return apiError(
      "RECOMMENDATION_UNAVAILABLE",
      "Recommendations are temporarily unavailable.",
      503,
    );
  }
}
