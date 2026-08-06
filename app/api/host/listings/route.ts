import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { UserRole } from "@/generated/prisma/enums";
import { getListingManagerAccess } from "@/features/listings/services/authorization";
export async function GET() {
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "Host access required", 403);
  const actor = access.user;
  return apiSuccess(
    await prisma.listing.findMany({
      where: {
        deletedAt: null,
        ...(actor.role === UserRole.ADMIN ? {} : { hostId: actor.id }),
      },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        type: true,
        status: true,
        availabilityStatus: true,
        city: true,
        province: true,
        updatedAt: true,
        photos: {
          take: 1,
          orderBy: { sortOrder: "asc" },
          select: { url: true },
        },
      },
    }),
  );
}
