import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { prisma } from "@/lib/database/prisma";
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const result = await prisma.recentSearch.deleteMany({
    where: { id: (await params).id, userId: user.id },
  });
  return result.count
    ? apiSuccess({ deleted: true })
    : apiError("NOT_FOUND", "Recent search unavailable", 404);
}
