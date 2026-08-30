import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  AvailabilityType,
  ListingAvailabilityStatus,
  ListingStatus,
} from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import type { SearchQuery } from "../schemas/search";
import { approximatePublicCoordinates, haversineKm } from "./location";

const publicSearchSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  type: true,
  province: true,
  district: true,
  municipality: true,
  city: true,
  generalArea: true,
  region: true,
  tourismTags: true,
  maximumGuests: true,
  bedrooms: true,
  beds: true,
  bathrooms: true,
  womenFriendly: true,
  familyFriendly: true,
  trekkingGuideAvailable: true,
  localGuideAvailable: true,
  availabilityStatus: true,
  publishedAt: true,
  viewCount: true,
  approximateLatitude: true,
  approximateLongitude: true,
  photos: {
    orderBy: { sortOrder: "asc" as const },
    take: 1,
    select: { url: true, altText: true },
  },
  amenities: {
    take: 8,
    select: { amenity: { select: { name: true, slug: true } } },
  },
  languages: {
    take: 6,
    select: { language: { select: { name: true, code: true } } },
  },
  host: {
    select: {
      name: true,
      username: true,
      image: true,
      profile: { select: { profilePhoto: true } },
      verifications: {
        where: { status: "APPROVED" as const },
        select: { id: true },
        take: 1,
      },
    },
  },
  averageRating: true,
  reviewCount: true,
} satisfies Prisma.ListingSelect;

type SearchRow = Prisma.ListingGetPayload<{
  select: typeof publicSearchSelect;
}>;

function relevance(row: SearchRow, query: string) {
  if (!query) return 0;
  const q = query.toLocaleLowerCase();
  const fields: [string | null | undefined, number][] = [
    [row.title, 8],
    [row.host.username, 7],
    [row.host.name, 6],
    [row.city, 5],
    [row.district, 4],
    [row.province, 3],
    [row.municipality, 3],
    [row.generalArea, 2],
  ];
  return fields.reduce((score, [value, weight]) => {
    const normalized = value?.toLocaleLowerCase() ?? "";
    return (
      score +
      (normalized === q ? weight * 2 : normalized.includes(q) ? weight : 0)
    );
  }, 0);
}

function serialize(
  row: SearchRow,
  origin?: { latitude: number; longitude: number },
) {
  const latitude = row.approximateLatitude?.toNumber();
  const longitude = row.approximateLongitude?.toNumber();
  const approximateCoordinates =
    latitude !== undefined && longitude !== undefined
      ? approximatePublicCoordinates(row.id, latitude, longitude)
      : null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    type: row.type,
    province: row.province,
    district: row.district,
    municipality: row.municipality,
    city: row.city,
    generalArea: row.generalArea,
    region: row.region,
    tourismTags: row.tourismTags,
    maximumGuests: row.maximumGuests,
    bedrooms: row.bedrooms,
    beds: row.beds,
    bathrooms: row.bathrooms?.toNumber() ?? null,
    womenFriendly: row.womenFriendly,
    familyFriendly: row.familyFriendly,
    trekkingGuideAvailable: row.trekkingGuideAvailable,
    localGuideAvailable: row.localGuideAvailable,
    availabilityStatus: row.availabilityStatus,
    publishedAt: row.publishedAt,
    viewCount: row.viewCount,
    photo: row.photos[0] ?? null,
    amenities: row.amenities.map(({ amenity }) => amenity),
    languages: row.languages.map(({ language }) => language),
    host: {
      name: row.host.name,
      username: row.host.username,
      avatar: row.host.profile?.profilePhoto ?? row.host.image,
      verified: row.host.verifications.length > 0,
    },
    rating: row.averageRating?.toNumber() ?? null,
    reviewCount: row.reviewCount,
    approximateCoordinates,
    distanceKm:
      origin && latitude !== undefined && longitude !== undefined
        ? Number(
            haversineKm(
              origin.latitude,
              origin.longitude,
              latitude,
              longitude,
            ).toFixed(1),
          )
        : null,
  };
}

function buildWhere(input: SearchQuery): Prisma.ListingWhereInput {
  const and: Prisma.ListingWhereInput[] = [];
  if (input.q)
    and.push({
      OR: [
        { title: { contains: input.q, mode: "insensitive" } },
        { province: { contains: input.q, mode: "insensitive" } },
        { district: { contains: input.q, mode: "insensitive" } },
        { municipality: { contains: input.q, mode: "insensitive" } },
        { city: { contains: input.q, mode: "insensitive" } },
        { generalArea: { contains: input.q, mode: "insensitive" } },
        { host: { username: { contains: input.q, mode: "insensitive" } } },
        { host: { name: { contains: input.q, mode: "insensitive" } } },
      ],
    });
  for (const amenity of input.amenities)
    and.push({ amenities: { some: { amenity: { slug: amenity } } } });
  for (const language of input.languages)
    and.push({ languages: { some: { language: { code: language } } } });
  if (input.availableOn) {
    const date = new Date(`${input.availableOn}T00:00:00.000Z`);
    and.push({
      availabilityStatus: {
        notIn: [
          ListingAvailabilityStatus.CLOSED,
          ListingAvailabilityStatus.TEMPORARILY_UNAVAILABLE,
        ],
      },
    });
    and.push({
      availability: {
        none: {
          type: {
            in: [AvailabilityType.UNAVAILABLE, AvailabilityType.BLOCKED],
          },
          startDate: { lte: date },
          endDate: { gte: date },
        },
      },
    });
  }
  return {
    status: ListingStatus.PUBLISHED,
    deletedAt: null,
    host: {
      status: "ACTIVE",
      deletedAt: null,
      ...(input.verifiedHost
        ? { verifications: { some: { status: "APPROVED" } } }
        : {}),
    },
    province: input.province,
    district: input.district
      ? { contains: input.district, mode: "insensitive" }
      : undefined,
    municipality: input.municipality
      ? { contains: input.municipality, mode: "insensitive" }
      : undefined,
    city: input.city
      ? { contains: input.city, mode: "insensitive" }
      : undefined,
    generalArea: input.village
      ? { contains: input.village, mode: "insensitive" }
      : undefined,
    region: input.region
      ? { equals: input.region, mode: "insensitive" }
      : undefined,
    type: input.types.length ? { in: input.types } : undefined,
    tourismTags: input.tourism.length ? { hasEvery: input.tourism } : undefined,
    maximumGuests: input.guests ? { gte: input.guests } : undefined,
    bedrooms:
      input.bedrooms !== undefined ? { gte: input.bedrooms } : undefined,
    beds: input.beds !== undefined ? { gte: input.beds } : undefined,
    bathrooms:
      input.bathrooms !== undefined ? { gte: input.bathrooms } : undefined,
    womenFriendly: input.womenFriendly ? true : undefined,
    familyFriendly: input.familyFriendly ? true : undefined,
    trekkingGuideAvailable: input.trekkingGuide ? true : undefined,
    localGuideAvailable: input.localGuide ? true : undefined,
    AND: and,
  };
}

export async function searchListings(input: SearchQuery) {
  const where = buildWhere(input);
  const origin =
    input.latitude !== undefined && input.longitude !== undefined
      ? { latitude: input.latitude, longitude: input.longitude }
      : undefined;
  const orderBy: Prisma.ListingOrderByWithRelationInput =
    input.sort === "alphabetical"
      ? { title: "asc" }
      : input.sort === "views"
        ? { viewCount: "desc" }
        : input.sort === "rating"
          ? { averageRating: "desc" }
          : input.sort === "reviews"
            ? { reviewCount: "desc" }
            : { publishedAt: "desc" };
  if (!origin) {
    const skip = (input.page - 1) * input.pageSize;
    const [total, rows] = await prisma.$transaction([
      prisma.listing.count({ where }),
      prisma.listing.findMany({
        where,
        select: publicSearchSelect,
        orderBy,
        skip,
        take: input.pageSize,
      }),
    ]);
    const items = rows.map((row) => ({
      ...serialize(row),
      relevance: relevance(row, input.q),
    }));
    if (input.sort === "relevance" && input.q)
      items.sort(
        (a, b) => b.relevance - a.relevance || b.viewCount - a.viewCount,
      );
    return {
      items,
      pagination: {
        page: input.page,
        pageSize: input.pageSize,
        total,
        pages: Math.ceil(total / input.pageSize),
        hasMore: skip + items.length < total,
      },
    };
  }
  const rows = await prisma.listing.findMany({
    where,
    select: publicSearchSelect,
    orderBy,
    take: 200,
  });
  let items = rows
    .map((row) => ({
      ...serialize(row, origin),
      relevance: relevance(row, input.q),
    }))
    .filter(
      (item) =>
        !input.radius ||
        (item.distanceKm !== null && item.distanceKm <= input.radius),
    );
  if (input.sort === "relevance" && input.q)
    items.sort(
      (a, b) => b.relevance - a.relevance || b.viewCount - a.viewCount,
    );
  const total = items.length;
  const start = (input.page - 1) * input.pageSize;
  items = items.slice(start, start + input.pageSize);
  return {
    items,
    pagination: {
      page: input.page,
      pageSize: input.pageSize,
      total,
      pages: Math.ceil(total / input.pageSize),
      hasMore: start + items.length < total,
    },
  };
}

export async function mapListings(input: SearchQuery) {
  const result = await searchListings({ ...input, page: 1, pageSize: 24 });
  return result.items
    .filter((item) => item.approximateCoordinates)
    .map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      city: item.city,
      district: item.district,
      type: item.type,
      photo: item.photo,
      host: item.host,
      coordinates: item.approximateCoordinates,
    }));
}
