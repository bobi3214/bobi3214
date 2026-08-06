import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { listingSchema } from "@/features/listings/schemas/listing";
import {
  canManageListing,
  getListingManager,
} from "@/features/listings/services/authorization";
import { updateListing } from "@/features/listings/services/listing-service";
import { publicListing } from "@/features/listings/services/listing-service";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const listing = await publicListing((await params).id);
  return listing
    ? apiSuccess(listing)
    : apiError("NOT_FOUND", "Listing unavailable", 404);
}

async function owned(id: string) {
  const actor = await getListingManager();
  if (!actor) return null;
  const listing = await prisma.listing.findFirst({
    where: { id, deletedAt: null },
    select: { id: true, hostId: true },
  });
  return listing && canManageListing(actor, listing.hostId)
    ? { actor, listing }
    : null;
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await owned((await params).id);
  if (!access)
    return apiError("FORBIDDEN", "You cannot manage this listing", 403);
  const parsed = listingSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the listing details",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(await updateListing(access.listing.id, parsed.data));
  } catch {
    return apiError("UPDATE_FAILED", "Listing could not be updated", 500);
  }
}
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await owned((await params).id);
  if (!access)
    return apiError("FORBIDDEN", "You cannot manage this listing", 403);
  await prisma.listing.update({
    where: { id: access.listing.id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });
  return apiSuccess({ deleted: true });
}
