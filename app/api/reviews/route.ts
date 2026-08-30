import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reviewBodySchema } from "@/features/reviews/schemas/review";
import { createReview } from "@/features/reviews/services/review-service";
import { phase11Error } from "@/features/reviews/services/api";
import { guardMutation } from "@/lib/security/mutation-guard";
import { RATE_LIMITS } from "@/lib/security/rate-limit";
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const blocked = guardMutation(request, {
    scope: "review",
    identity: user.id,
    policy: RATE_LIMITS.review,
    json: true,
  });
  if (blocked) return blocked;
  try {
    return apiSuccess(
      await createReview(user.id, reviewBodySchema.parse(await request.json())),
      201,
    );
  } catch (error) {
    return phase11Error(error);
  }
}
