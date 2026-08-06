import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { ListingStatus } from "@/generated/prisma/enums";
import {
  listingQuerySchema,
  listingSchema,
} from "@/features/listings/schemas/listing";
import { createListing } from "@/features/listings/services/listing-service";
import { getListingManagerAccess } from "@/features/listings/services/authorization";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = listingQuerySchema.safeParse(
    Object.fromEntries(url.searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid listing filters",
      422,
      parsed.error.flatten(),
    );
  const { page, pageSize, province, city, type } = parsed.data;
  const where = {
    status: ListingStatus.PUBLISHED,
    deletedAt: null,
    province,
    city: city ? { contains: city, mode: "insensitive" as const } : undefined,
    type,
    host: { status: "ACTIVE" as const, deletedAt: null },
  };
  const [items, total] = await prisma.$transaction([
    prisma.listing.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        type: true,
        province: true,
        district: true,
        city: true,
        country: true,
        maximumGuests: true,
        availabilityStatus: true,
        photos: {
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: { url: true, altText: true },
        },
        host: { select: { name: true, username: true } },
      },
    }),
    prisma.listing.count({ where }),
  ]);
  return apiSuccess({
    items,
    pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
  });
}

export async function POST(request: Request) {
  const access = await getListingManagerAccess();
  if (access.kind === "unauthenticated")
    return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (access.kind === "forbidden")
    return apiError("FORBIDDEN", "A verified host account is required", 403);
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
    return apiSuccess(await createListing(access.user.id, parsed.data), 201);
  } catch {
    return apiError("CREATE_FAILED", "Listing could not be created", 500);
  }
}
