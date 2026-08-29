import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reviewBodySchema } from "@/features/reviews/schemas/review";
import { createReview } from "@/features/reviews/services/review-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await createReview(user.id, reviewBodySchema.parse(await request.json())),
      201,
    );
  } catch (e) {
    return phase11Error(e);
  }
}
