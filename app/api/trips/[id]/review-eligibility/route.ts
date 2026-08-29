import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { getReviewEligibility } from "@/features/reviews/services/review-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(await getReviewEligibility((await params).id, user.id));
  } catch (e) {
    return phase11Error(e);
  }
}
