import type { Prisma } from "@/generated/prisma/client";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { prisma } from "@/lib/database/prisma";
import { savedSearchSchema } from "@/features/search/schemas/search";
export async function GET() {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  return apiSuccess(
    await prisma.savedSearch.findMany({
      where: { userId: user.id },
      orderBy: [{ lastUsedAt: "desc" }, { updatedAt: "desc" }],
      take: 50,
      select: {
        id: true,
        name: true,
        query: true,
        createdAt: true,
        updatedAt: true,
        lastUsedAt: true,
      },
    }),
  );
}
export async function POST(request: Request) {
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
  if ((await prisma.savedSearch.count({ where: { userId: user.id } })) >= 50)
    return apiError("LIMIT_REACHED", "You can save up to 50 searches", 409);
  return apiSuccess(
    await prisma.savedSearch.create({
      data: {
        userId: user.id,
        name: parsed.data.name,
        query: parsed.data.query as Prisma.InputJsonValue,
      },
      select: {
        id: true,
        name: true,
        query: true,
        createdAt: true,
        updatedAt: true,
        lastUsedAt: true,
      },
    }),
    201,
  );
}
