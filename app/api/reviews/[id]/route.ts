import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reviewUpdateSchema } from "@/features/reviews/schemas/review";
import {
  deleteReview,
  getReview,
  updateReview,
} from "@/features/reviews/services/review-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const review = await getReview((await params).id);
  return review
    ? apiSuccess(review)
    : apiError("NOT_FOUND", "Review not found", 404);
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await updateReview(
        (await params).id,
        user.id,
        reviewUpdateSchema.parse(await request.json()),
      ),
    );
  } catch (e) {
    return phase11Error(e);
  }
}
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    await deleteReview((await params).id, user.id);
    return apiSuccess({ deleted: true });
  } catch (e) {
    return phase11Error(e);
  }
}
