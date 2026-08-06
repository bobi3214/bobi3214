import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { deleteListingImage } from "@/lib/storage/local";
import {
  canManageListing,
  getListingManager,
} from "@/features/listings/services/authorization";
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string; photoId: string }> },
) {
  const actor = await getListingManager();
  if (!actor) return apiError("FORBIDDEN", "Host access required", 403);
  const { id, photoId } = await params;
  const photo = await prisma.listingPhoto.findFirst({
    where: { id: photoId, listingId: id },
    select: {
      id: true,
      storageKey: true,
      listing: { select: { hostId: true } },
    },
  });
  if (!photo || !canManageListing(actor, photo.listing.hostId))
    return apiError("FORBIDDEN", "You cannot manage this photo", 403);
  await prisma.listingPhoto.delete({ where: { id: photo.id } });
  await deleteListingImage(photo.storageKey);
  return apiSuccess({ deleted: true });
}
