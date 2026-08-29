import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { reviewListSchema } from "@/features/reviews/schemas/review";
import { listUserReviews } from "@/features/reviews/services/review-service";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const user = await prisma.user.findFirst({
    where: {
      username: (await params).username,
      status: "ACTIVE",
      deletedAt: null,
    },
    select: { id: true },
  });
  if (!user) return apiError("NOT_FOUND", "User not found", 404);
  const input = reviewListSchema.parse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  return apiSuccess(await listUserReviews(user.id, input));
}
