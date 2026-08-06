import { apiError, apiSuccess } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.status !== "ACTIVE" || user.deletedAt)
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  const result = await prisma.savedSearch.deleteMany({
    where: { id: (await params).id, userId: user.id },
  });
  return result.count
    ? apiSuccess({ deleted: true })
    : apiError("NOT_FOUND", "Saved search unavailable", 404);
}
