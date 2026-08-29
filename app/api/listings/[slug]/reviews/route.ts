import { apiSuccess } from "@/lib/api/response";
import { reviewListSchema } from "@/features/reviews/schemas/review";
import { listListingReviews } from "@/features/reviews/services/review-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const input = reviewListSchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    return apiSuccess(await listListingReviews((await params).slug, input));
  } catch (e) {
    return phase11Error(e);
  }
}
