import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { deleteListingImage } from "@/lib/storage/local";
import {
  canManageListing,
  getListingManagerAccess,
} from "@/features/listings/services/authorization";
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string; photoId: string }> },
) {
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "Host access required", 403);
  const { id, photoId } = await params;
  const photo = await prisma.listingPhoto.findFirst({
    where: { id: photoId, listingId: id },
    select: {
      id: true,
      storageKey: true,
      isCover: true,
      listing: { select: { hostId: true } },
    },
  });
  if (!photo || !canManageListing(access.user, photo.listing.hostId))
    return apiError("NOT_FOUND", "Photo unavailable", 404);
  await prisma.$transaction(async (tx) => {
    await tx.listingPhoto.delete({ where: { id: photo.id } });
    if (photo.isCover) {
      const next = await tx.listingPhoto.findFirst({
        where: { listingId: id },
        orderBy: { sortOrder: "asc" },
        select: { id: true },
      });
      if (next)
        await tx.listingPhoto.update({
          where: { id: next.id },
          data: { isCover: true },
        });
    }
  });
  await deleteListingImage(photo.storageKey);
  return apiSuccess({ deleted: true });
}
