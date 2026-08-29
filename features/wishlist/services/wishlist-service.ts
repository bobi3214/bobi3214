import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
export class WishlistError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
const select = {
  id: true,
  createdAt: true,
  listing: {
    select: {
      slug: true,
      title: true,
      city: true,
      district: true,
      province: true,
      type: true,
      maximumGuests: true,
      availabilityStatus: true,
      averageRating: true,
      reviewCount: true,
      photos: {
        where: { isCover: true },
        take: 1,
        select: { url: true, altText: true },
      },
      host: { select: { id: true, name: true, username: true } },
    },
  },
  host: {
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      status: true,
      deletedAt: true,
      profile: {
        select: {
          profilePhoto: true,
          city: true,
          district: true,
          province: true,
          hostingStatus: true,
          languages: {
            select: { language: { select: { name: true } } },
            take: 4,
          },
          hostRating: true,
          hostReviewCount: true,
        },
      },
      verifications: {
        where: { status: "APPROVED" },
        take: 3,
        select: { type: true },
      },
    },
  },
} satisfies Prisma.WishlistSelect;
export async function listWishlist(
  userId: string,
  input: { type: string; sort: string; page: number; pageSize: number },
) {
  const where: Prisma.WishlistWhereInput = {
    userId,
    ...(input.type === "LISTING"
      ? {
          listingId: { not: null },
          listing: { status: "PUBLISHED", deletedAt: null },
        }
      : input.type === "HOST"
        ? { hostId: { not: null }, host: { status: "ACTIVE", deletedAt: null } }
        : {
            OR: [
              {
                listingId: { not: null },
                listing: { status: "PUBLISHED", deletedAt: null },
              },
              {
                hostId: { not: null },
                host: { status: "ACTIVE", deletedAt: null },
              },
            ],
          }),
  };
  let orderBy: Prisma.WishlistOrderByWithRelationInput =
    input.sort === "oldest" ? { createdAt: "asc" } : { createdAt: "desc" };
  if (input.sort === "rating" && input.type === "LISTING")
    orderBy = { listing: { averageRating: "desc" } };
  if (input.sort === "rating" && input.type === "HOST")
    orderBy = { host: { profile: { hostRating: "desc" } } };
  if (input.sort === "alphabetical" && input.type === "LISTING")
    orderBy = { listing: { title: "asc" } };
  if (input.sort === "alphabetical" && input.type === "HOST")
    orderBy = { host: { name: "asc" } };
  const [items, total] = await prisma.$transaction([
    prisma.wishlist.findMany({
      where,
      select,
      orderBy,
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.wishlist.count({ where }),
  ]);
  return {
    items: items.map((x) => ({
      ...x,
      type: x.listing ? "LISTING" : "HOST",
      listing: x.listing
        ? {
            ...x.listing,
            averageRating: x.listing.averageRating?.toNumber() ?? null,
            coverImage: x.listing.photos[0] ?? null,
            photos: undefined,
          }
        : null,
    })),
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}
export async function addWishlist(
  userId: string,
  input: { type: "LISTING" | "HOST"; resourceId: string },
) {
  if (input.type === "LISTING") {
    const listing = await prisma.listing.findFirst({
      where: {
        id: input.resourceId,
        status: "PUBLISHED",
        deletedAt: null,
        host: { status: "ACTIVE", deletedAt: null },
      },
      select: { id: true },
    });
    if (!listing)
      throw new WishlistError(
        "LISTING_UNAVAILABLE",
        "Listing is unavailable",
        404,
      );
  } else {
    const host = await prisma.user.findFirst({
      where: {
        id: input.resourceId,
        status: "ACTIVE",
        deletedAt: null,
        role: { in: ["HOST", "ADMIN"] },
      },
      select: { id: true },
    });
    if (!host)
      throw new WishlistError("HOST_UNAVAILABLE", "Host is unavailable", 404);
    if (host.id === userId)
      throw new WishlistError(
        "INVALID_TARGET",
        "You cannot save yourself",
        409,
      );
  }
  try {
    return await prisma.wishlist.create({
      data: {
        userId,
        ...(input.type === "LISTING"
          ? { listingId: input.resourceId }
          : { hostId: input.resourceId }),
      },
      select: { id: true, createdAt: true },
    });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "P2002")
      throw new WishlistError("ALREADY_SAVED", "Item is already saved", 409);
    throw e;
  }
}
export async function removeWishlist(userId: string, id: string) {
  const result = await prisma.wishlist.deleteMany({ where: { id, userId } });
  if (!result.count)
    throw new WishlistError("NOT_FOUND", "Saved item not found", 404);
}
export async function savedState(
  userId: string,
  input: { listingId?: string; hostId?: string },
) {
  const item = await prisma.wishlist.findFirst({
    where: { userId, ...input },
    select: { id: true },
  });
  return { saved: Boolean(item), id: item?.id ?? null };
}
