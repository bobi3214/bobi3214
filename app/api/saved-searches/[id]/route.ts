import type { Prisma } from "@/generated/prisma/client";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { prisma } from "@/lib/database/prisma";
import { savedSearchSchema } from "@/features/search/schemas/search";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const parsed = savedSearchSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid saved search",
      422,
      parsed.error.flatten(),
    );
  const existing = await prisma.savedSearch.findFirst({
    where: { id: (await params).id, userId: user.id },
    select: { id: true },
  });
  if (!existing) return apiError("NOT_FOUND", "Saved search unavailable", 404);
  return apiSuccess(
    await prisma.savedSearch.update({
      where: { id: existing.id },
      data: {
        name: parsed.data.name,
        query: parsed.data.query as Prisma.InputJsonValue,
      },
      select: {
        id: true,
        name: true,
        query: true,
        updatedAt: true,
        lastUsedAt: true,
      },
    }),
  );
}
export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const item = await prisma.savedSearch.findFirst({
    where: { id: (await params).id, userId: user.id },
    select: { id: true, query: true },
  });
  if (!item) return apiError("NOT_FOUND", "Saved search unavailable", 404);
  await prisma.savedSearch.update({
    where: { id: item.id },
    data: { lastUsedAt: new Date() },
  });
  return apiSuccess({ query: item.query });
}
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const result = await prisma.savedSearch.deleteMany({
    where: { id: (await params).id, userId: user.id },
  });
  return result.count
    ? apiSuccess({ deleted: true })
    : apiError("NOT_FOUND", "Saved search unavailable", 404);
}
