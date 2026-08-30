import { apiError, apiSuccess } from "@/lib/api/response";
import { hostReviewSummary } from "@/features/review-intelligence/services/review-intelligence-service";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  try {
    const { username } = await params;
    if (username.length > 80)
      return apiError("VALIDATION_ERROR", "Invalid profile", 400);
    const value = await hostReviewSummary(username);
    return value
      ? apiSuccess(value)
      : apiError("NOT_FOUND", "Profile not found", 404);
  } catch {
    return apiError(
      "REVIEW_ANALYSIS_UNAVAILABLE",
      "Review analysis is temporarily unavailable",
      503,
    );
  }
}
