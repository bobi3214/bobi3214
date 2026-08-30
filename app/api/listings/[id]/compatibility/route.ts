import { ZodError } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { recommendationQuerySchema } from "@/features/recommendations/schemas/recommendation";
import { compatibility } from "@/features/recommendations/services/recommendation-service";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    const { id: slug } = await params;
    const input = recommendationQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const value = await compatibility(user.id, slug, input);
    return value
      ? apiSuccess(value)
      : apiError("NOT_FOUND", "Eligible listing not found", 404);
  } catch (e) {
    return e instanceof ZodError
      ? apiError(
          "VALIDATION_ERROR",
          "Invalid compatibility request",
          400,
          e.flatten(),
        )
      : apiError(
          "COMPATIBILITY_UNAVAILABLE",
          "Compatibility is temporarily unavailable",
          503,
        );
  }
}
