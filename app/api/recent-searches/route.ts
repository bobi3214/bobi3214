import type { Prisma } from "@/generated/prisma/client";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";
import { recentSearchSchema } from "@/features/search/schemas/search";

async function activeUserId() {
  const user = await getCurrentUser();
  return user?.status === "ACTIVE" && !user.deletedAt ? user.id : null;
}

export async function GET() {
  const userId = await activeUserId();
  if (!userId) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess(
    await prisma.recentSearch.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, label: true, query: true, createdAt: true },
    }),
  );
}

export async function POST(request: Request) {
  const userId = await activeUserId();
  if (!userId) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = recentSearchSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid recent search",
      422,
      parsed.error.flatten(),
    );
  const item = await prisma.recentSearch.create({
    data: {
      userId,
      label: parsed.data.label,
      query: parsed.data.query as Prisma.InputJsonValue,
    },
    select: { id: true, label: true, query: true, createdAt: true },
  });
  const stale = await prisma.recentSearch.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    skip: 10,
    select: { id: true },
  });
  if (stale.length)
    await prisma.recentSearch.deleteMany({
      where: { id: { in: stale.map(({ id }) => id) }, userId },
    });
  return apiSuccess(item, 201);
}

export async function DELETE() {
  const userId = await activeUserId();
  if (!userId) return apiError("UNAUTHORIZED", "Authentication required", 401);
  await prisma.recentSearch.deleteMany({ where: { userId } });
  return apiSuccess({ deleted: true });
}
