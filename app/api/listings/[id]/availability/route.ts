import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { availabilitySchema } from "@/features/listings/schemas/listing";
import {
  canManageListing,
  getListingManagerAccess,
} from "@/features/listings/services/authorization";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "Host access required", 403);
  const id = (await params).id;
  const listing = await prisma.listing.findFirst({
    where: { id, deletedAt: null },
    select: { hostId: true },
  });
  if (!listing || !canManageListing(access.user, listing.hostId))
    return apiError("NOT_FOUND", "Listing unavailable", 404);
  const parsed = availabilitySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid availability",
      422,
      parsed.error.flatten(),
    );
  return apiSuccess(
    await prisma.listing.update({
      where: { id },
      data: {
        availabilityStatus: parsed.data.status,
        availableFrom: parsed.data.availableFrom
          ? new Date(parsed.data.availableFrom)
          : null,
        availableUntil: parsed.data.availableUntil
          ? new Date(parsed.data.availableUntil)
          : null,
      },
      select: {
        availabilityStatus: true,
        availableFrom: true,
        availableUntil: true,
      },
    }),
  );
}
