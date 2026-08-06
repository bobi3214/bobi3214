import "server-only";
import { randomUUID } from "node:crypto";
import { ListingStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { z } from "zod";
import type { listingSchema } from "../schemas/listing";

export const listingInclude = {
  photos: { orderBy: { sortOrder: "asc" as const } },
  amenities: { include: { amenity: true } },
  languages: { include: { language: true } },
  rules: { orderBy: { sortOrder: "asc" as const } },
  nearbyAttractions: true,
  host: {
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      role: true,
      verifications: {
        where: { status: "APPROVED" as const },
        select: { type: true },
      },
    },
  },
} as const;

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);

function scalarData(input: z.infer<typeof listingSchema>) {
  const { amenityIds, languageIds, rules, attractions, ...data } = input;
  return { data, amenityIds, languageIds, rules, attractions };
}

export async function createListing(
  hostId: string,
  input: z.infer<typeof listingSchema>,
) {
  const values = scalarData(input);
  return prisma.$transaction(async (tx) =>
    tx.listing.create({
      data: {
        ...values.data,
        slug: `${slugify(input.title)}-${randomUUID().slice(0, 8)}`,
        hostId,
        publishedAt:
          input.status === ListingStatus.PUBLISHED ? new Date() : null,
        amenities: {
          create: values.amenityIds.map((amenityId) => ({ amenityId })),
        },
        languages: {
          create: values.languageIds.map((languageId) => ({ languageId })),
        },
        rules: {
          create: values.rules.map((rule, sortOrder) => ({ rule, sortOrder })),
        },
        nearbyAttractions: { create: values.attractions },
      },
      include: listingInclude,
    }),
  );
}

export async function updateListing(
  id: string,
  input: z.infer<typeof listingSchema>,
) {
  const values = scalarData(input);
  return prisma.$transaction(async (tx) => {
    await Promise.all([
      tx.listingAmenity.deleteMany({ where: { listingId: id } }),
      tx.listingLanguage.deleteMany({ where: { listingId: id } }),
      tx.listingRule.deleteMany({ where: { listingId: id } }),
      tx.nearbyAttraction.deleteMany({ where: { listingId: id } }),
    ]);
    return tx.listing.update({
      where: { id },
      data: {
        ...values.data,
        publishedAt:
          input.status === ListingStatus.PUBLISHED ? new Date() : null,
        amenities: {
          create: values.amenityIds.map((amenityId) => ({ amenityId })),
        },
        languages: {
          create: values.languageIds.map((languageId) => ({ languageId })),
        },
        rules: {
          create: values.rules.map((rule, sortOrder) => ({ rule, sortOrder })),
        },
        nearbyAttractions: { create: values.attractions },
      },
      include: listingInclude,
    });
  });
}

export async function publicListing(slug: string) {
  return prisma.listing.findFirst({
    where: {
      slug,
      status: ListingStatus.PUBLISHED,
      deletedAt: null,
      host: { status: "ACTIVE", deletedAt: null },
    },
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      description: true,
      type: true,
      country: true,
      province: true,
      district: true,
      municipality: true,
      city: true,
      capacity: true,
      maximumGuests: true,
      bedrooms: true,
      beds: true,
      bathrooms: true,
      accessibility: true,
      transportationInfo: true,
      nearestAirport: true,
      nearestBusStation: true,
      publicTransportAvailable: true,
      pickupAvailable: true,
      firstAidAvailable: true,
      fireExtinguisher: true,
      womenFriendly: true,
      familyFriendly: true,
      availabilityStatus: true,
      availableFrom: true,
      availableUntil: true,
      publishedAt: true,
      updatedAt: true,
      ...listingInclude,
    },
  });
}

export async function recordListingView(id: string) {
  await prisma.listing.updateMany({
    where: { id, status: ListingStatus.PUBLISHED, deletedAt: null },
    data: { viewCount: { increment: 1 } },
  });
}
