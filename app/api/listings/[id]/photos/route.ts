import { apiError, apiSuccess } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/security/request";
import { prisma } from "@/lib/database/prisma";
import { deleteListingImage, saveListingImage } from "@/lib/storage/local";
import { validateListingImage } from "@/features/listings/services/uploads";
import {
  canManageListing,
  getListingManagerAccess,
} from "@/features/listings/services/authorization";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed", 403);
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "Host access required", 403);
  const id = (await params).id;
  const listing = await prisma.listing.findFirst({
    where: { id, deletedAt: null },
    select: { hostId: true, _count: { select: { photos: true } } },
  });
  if (!listing || !canManageListing(access.user, listing.hostId))
    return apiError("NOT_FOUND", "Listing unavailable", 404);
  if (listing._count.photos >= 20)
    return apiError("PHOTO_LIMIT", "A listing may have up to 20 photos", 422);
  const file = (await request.formData()).get("file");
  if (!(file instanceof File))
    return apiError("FILE_REQUIRED", "Choose an image", 400);
  let key: string | null = null;
  try {
    await validateListingImage(file);
    key = await saveListingImage(file);
    return apiSuccess(
      await prisma.listingPhoto.create({
        data: {
          listingId: id,
          url: `/api/uploads/${key}`,
          storageKey: key,
          altText: file.name.slice(0, 120),
          sortOrder: listing._count.photos,
          isCover: listing._count.photos === 0,
        },
      }),
      201,
    );
  } catch (error) {
    await deleteListingImage(key);
    const code = error instanceof Error ? error.message : "UPLOAD_FAILED";
    return apiError(
      code,
      "Photo could not be uploaded",
      code === "IMAGE_TOO_LARGE" ? 413 : 422,
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed", 403);
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "Host access required", 403);
  const id = (await params).id;
  const listing = await prisma.listing.findFirst({
    where: { id, deletedAt: null },
    select: { hostId: true, photos: { select: { id: true } } },
  });
  if (!listing || !canManageListing(access.user, listing.hostId))
    return apiError("NOT_FOUND", "Listing unavailable", 404);
  const body = (await request.json().catch(() => null)) as {
    photoIds?: unknown;
    coverId?: unknown;
  } | null;
  if (
    !body ||
    !Array.isArray(body.photoIds) ||
    !body.photoIds.every((value) => typeof value === "string") ||
    typeof body.coverId !== "string"
  )
    return apiError("VALIDATION_ERROR", "Invalid photo order", 422);
  const existing = new Set(listing.photos.map((photo) => photo.id));
  if (
    body.photoIds.length !== existing.size ||
    body.photoIds.some((photoId) => !existing.has(photoId)) ||
    !existing.has(body.coverId)
  )
    return apiError(
      "VALIDATION_ERROR",
      "Photo order must include every listing photo",
      422,
    );
  await prisma.$transaction(
    body.photoIds.map((photoId, sortOrder) =>
      prisma.listingPhoto.update({
        where: { id: photoId },
        data: { sortOrder, isCover: photoId === body.coverId },
      }),
    ),
  );
  return apiSuccess({ updated: true });
}
