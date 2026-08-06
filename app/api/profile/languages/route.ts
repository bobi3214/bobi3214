import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { languageUpdateSchema } from "@/features/profiles/schemas/profile";
import { getApiUser } from "@/features/profiles/services/api-auth";
import { updateLanguages } from "@/features/profiles/services/updates";
export async function GET() {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess(
    await prisma.language.findMany({ orderBy: { name: "asc" } }),
  );
}
export async function PUT(r: Request) {
  const u = await getApiUser();
  if (!u) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const p = languageUpdateSchema.safeParse(await r.json().catch(() => null));
  if (!p.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid languages",
      422,
      p.error.flatten(),
    );
  await updateLanguages(u.id, p.data);
  return apiSuccess({ updated: true });
}
