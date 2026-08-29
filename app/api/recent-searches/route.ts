import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { prisma } from "@/lib/database/prisma";
import { recentSearchSchema } from "@/features/search/schemas/search";
export async function GET() {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  return apiSuccess(
    await prisma.recentSearch.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, label: true, query: true, createdAt: true },
    }),
  );
}
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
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
  const queryHash = createHash("sha256")
    .update(JSON.stringify(parsed.data.query))
    .digest("hex");
  const item = await prisma.recentSearch.upsert({
    where: { userId_queryHash: { userId: user.id, queryHash } },
    update: {
      label: parsed.data.label,
      query: parsed.data.query as Prisma.InputJsonValue,
      createdAt: new Date(),
    },
    create: {
      userId: user.id,
      label: parsed.data.label,
      queryHash,
      query: parsed.data.query as Prisma.InputJsonValue,
    },
    select: { id: true, label: true, query: true, createdAt: true },
  });
  const stale = await prisma.recentSearch.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    skip: 20,
    select: { id: true },
  });
  if (stale.length)
    await prisma.recentSearch.deleteMany({
      where: { userId: user.id, id: { in: stale.map((x) => x.id) } },
    });
  return apiSuccess(item, 201);
}
export async function DELETE() {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  await prisma.recentSearch.deleteMany({ where: { userId: user.id } });
  return apiSuccess({ deleted: true });
}
