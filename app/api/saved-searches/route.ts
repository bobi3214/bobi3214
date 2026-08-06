import type { Prisma } from "@/generated/prisma/client";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";
import { savedSearchSchema } from "@/features/search/schemas/search";

async function userId() {
  const user = await getCurrentUser();
  return user?.status === "ACTIVE" && !user.deletedAt ? user.id : null;
}

export async function GET() {
  const id = await userId();
  if (!id) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess(
    await prisma.savedSearch.findMany({
      where: { userId: id },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: {
        id: true,
        name: true,
        query: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  );
}

export async function POST(request: Request) {
  const id = await userId();
  if (!id) return apiError("UNAUTHORIZED", "Authentication required", 401);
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
  const count = await prisma.savedSearch.count({ where: { userId: id } });
  if (count >= 50)
    return apiError("LIMIT_REACHED", "You can save up to 50 searches", 409);
  const item = await prisma.savedSearch.create({
    data: {
      userId: id,
      name: parsed.data.name,
      query: parsed.data.query as Prisma.InputJsonValue,
    },
    select: {
      id: true,
      name: true,
      query: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return apiSuccess(item, 201);
}
