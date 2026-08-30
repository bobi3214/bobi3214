import { apiError, apiSuccess } from "@/lib/api/response";
import { listingReviewSummary } from "@/features/review-intelligence/services/review-intelligence-service";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: slug } = await params;
    if (slug.length > 160)
      return apiError("VALIDATION_ERROR", "Invalid listing", 400);
    const value = await listingReviewSummary(slug);
    return value
      ? apiSuccess(value)
      : apiError("NOT_FOUND", "Listing not found", 404);
  } catch {
    return apiError(
      "REVIEW_ANALYSIS_UNAVAILABLE",
      "Review analysis is temporarily unavailable",
      503,
    );
  }
}
