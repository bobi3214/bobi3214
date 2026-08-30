import "server-only";
import { prisma } from "@/lib/database/prisma";
import type { RecommendationQuery } from "../schemas/recommendation";
import {
  matchLevel,
  normalizeRatio,
  overlap,
  scoreFeatures,
} from "../algorithms/scoring";
const candidateSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  type: true,
  province: true,
  district: true,
  city: true,
  tourismTags: true,
  maximumGuests: true,
  availabilityStatus: true,
  availableFrom: true,
  availableUntil: true,
  averageRating: true,
  reviewCount: true,
  photos: {
    orderBy: { sortOrder: "asc" as const },
    take: 1,
    select: { url: true, altText: true },
  },
  amenities: { select: { amenity: { select: { name: true, slug: true } } } },
  languages: { select: { language: { select: { name: true, code: true } } } },
  host: {
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      profile: {
        select: {
          profilePhoto: true,
          interests: {
            select: { interest: { select: { slug: true, name: true } } },
          },
          languages: {
            select: { language: { select: { code: true, name: true } } },
          },
        },
      },
      verifications: {
        where: { status: "APPROVED" as const },
        take: 1,
        select: { id: true },
      },
    },
  },
} as const;
async function signals(userId: string | null) {
  if (!userId) return null;
  return prisma.user.findFirst({
    where: { id: userId, status: "ACTIVE", deletedAt: null },
    select: {
      id: true,
      profile: {
        select: {
          city: true,
          province: true,
          interests: {
            select: { interest: { select: { slug: true, name: true } } },
          },
          languages: {
            select: { language: { select: { code: true, name: true } } },
          },
          travelPreference: {
            select: {
              preferredActivities: true,
              preferredDestinations: true,
              preferredProvinces: true,
              travelStyle: true,
              trekkingInterest: true,
              culturalExchange: true,
              villageStayInterest: true,
              festivalExperience: true,
              preferredLanguage: true,
            },
          },
        },
      },
      wishlistItems: {
        take: 30,
        orderBy: { createdAt: "desc" },
        select: {
          listing: {
            select: { city: true, province: true, tourismTags: true },
          },
          hostId: true,
        },
      },
      recentSearches: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: { label: true },
      },
      travelerTrips: {
        where: { status: "COMPLETED" },
        take: 10,
        orderBy: { departureDate: "desc" },
        select: {
          listing: {
            select: { city: true, province: true, tourismTags: true },
          },
        },
      },
    },
  });
}
const words = (value: string | null | undefined) =>
  (value ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
function purposeTerms(purpose: string | undefined) {
  return purpose === "TREKKING"
    ? ["trekking", "mountains", "adventure"]
    : purpose === "CULTURAL_EXCHANGE"
      ? ["culture", "local-communities", "festivals"]
      : purpose === "VOLUNTEERING"
        ? ["volunteer", "community"]
        : purpose === "STUDY"
          ? ["student", "history"]
          : purpose === "FAMILY_VISIT"
            ? ["family"]
            : [];
}
export async function recommendListings(
  userId: string | null,
  input: RecommendationQuery,
  excludeId?: string,
) {
  const s = await signals(userId);
  const destination = (
    input.city ??
    input.district ??
    input.province ??
    input.destination
  )?.toLowerCase();
  const candidates = await prisma.listing.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      availabilityStatus: { notIn: ["CLOSED", "TEMPORARILY_UNAVAILABLE"] },
      id: excludeId ? { not: excludeId } : undefined,
      hostId: userId ? { not: userId } : undefined,
      maximumGuests: { gte: input.guests },
      host: { status: "ACTIVE", deletedAt: null },
      ...(input.city
        ? { city: { contains: input.city, mode: "insensitive" } }
        : input.district
          ? { district: { contains: input.district, mode: "insensitive" } }
          : input.province
            ? { province: { contains: input.province, mode: "insensitive" } }
            : {}),
    },
    select: candidateSelect,
    orderBy: [
      { averageRating: "desc" },
      { reviewCount: "desc" },
      { publishedAt: "desc" },
    ],
    take: 100,
  });
  const interests = s?.profile?.interests.map((x) => x.interest.slug) ?? [];
  const languages = s?.profile?.languages.map((x) => x.language.code) ?? [];
  const activities = words(s?.profile?.travelPreference?.preferredActivities);
  const history = [
    ...(s?.wishlistItems.flatMap((x) =>
      x.listing
        ? [x.listing.city, x.listing.province, ...x.listing.tourismTags]
        : [],
    ) ?? []),
    ...(s?.travelerTrips.flatMap((x) => [
      x.listing.city,
      x.listing.province,
      ...x.listing.tourismTags,
    ]) ?? []),
    ...(s?.recentSearches.map((x) => x.label) ?? []),
  ].flatMap((x) => (x ? [x.toLowerCase()] : []));
  const results = candidates.map((listing) => {
    const hostInterests =
      listing.host.profile?.interests.map((x) => x.interest.slug) ?? [];
    const tags = [...listing.tourismTags, ...hostInterests];
    const interestMatches = overlap(interests, tags);
    const listingLanguages = listing.languages.map((x) => x.language.code);
    const languageMatches = overlap(languages, listingLanguages);
    const location = [listing.city, listing.district, listing.province]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase());
    const destinationMatch = destination
      ? Number(
          location.some(
            (x) => x.includes(destination) || destination.includes(x),
          ),
        )
      : 0;
    const terms = purposeTerms(input.travelPurpose);
    const purposeMatches = overlap(terms, tags);
    const amenitySlugs = listing.amenities.map((x) => x.amenity.slug);
    const amenityMatches = overlap(activities, amenitySlugs);
    const available =
      listing.availabilityStatus !== "CLOSED" &&
      listing.availabilityStatus !== "TEMPORARILY_UNAVAILABLE" &&
      (!input.startDate ||
        !listing.availableUntil ||
        listing.availableUntil >= new Date(input.startDate)) &&
      (!input.endDate ||
        !listing.availableFrom ||
        listing.availableFrom <= new Date(input.endDate));
    const historical = history.some(
      (h) =>
        location.some((x) => h.includes(x)) ||
        listing.tourismTags.some((t) => h.includes(t.toLowerCase())),
    );
    const features = {
      interests: normalizeRatio(interestMatches.length, interests.length),
      languages: normalizeRatio(languageMatches.length, languages.length),
      destination: destinationMatch,
      purpose: normalizeRatio(purposeMatches.length, terms.length),
      amenities: normalizeRatio(amenityMatches.length, activities.length),
      availability: Number(available),
      rating: listing.averageRating
        ? Math.min(1, listing.averageRating.toNumber() / 5) *
          Math.min(1, listing.reviewCount / 5)
        : 0,
      trust: Number(listing.host.verifications.length > 0),
      history: Number(historical),
    };
    const score = scoreFeatures(features);
    const reasons: string[] = [];
    if (destinationMatch) reasons.push(`Located in ${listing.city}`);
    if (languageMatches.length)
      reasons.push(
        `Host/listing supports ${languageMatches.map((code) => listing.languages.find((x) => x.language.code === code)?.language.name ?? code).join(", ")}`,
      );
    if (interestMatches.length)
      reasons.push(
        `Matches your ${interestMatches.slice(0, 2).join(" and ")} interests`,
      );
    if (purposeMatches.length)
      reasons.push(
        `Fits your ${input.travelPurpose?.toLowerCase().replaceAll("_", " ")} trip`,
      );
    if (available) reasons.push("Available for the requested context");
    if (listing.host.verifications.length)
      reasons.push("Host has an approved verification");
    if (!reasons.length)
      reasons.push(
        listing.reviewCount
          ? "Strong public listing and review signals"
          : "Eligible published Atithi stay",
      );
    return {
      listing: {
        id: listing.id,
        slug: listing.slug,
        title: listing.title,
        summary: listing.summary,
        type: listing.type,
        province: listing.province,
        district: listing.district,
        city: listing.city,
        maximumGuests: listing.maximumGuests,
        photo: listing.photos[0] ?? null,
        rating: listing.averageRating?.toNumber() ?? null,
        reviewCount: listing.reviewCount,
        host: {
          name: listing.host.name,
          username: listing.host.username,
          avatar: listing.host.profile?.profilePhoto ?? listing.host.image,
        },
      },
      match: { score, ...matchLevel(score), reasons: reasons.slice(0, 4) },
      profileIncomplete: Boolean(
        userId && (!interests.length || !languages.length),
      ),
    };
  });
  const ranked = results.sort(
    (a, b) =>
      b.match.score - a.match.score ||
      b.listing.reviewCount - a.listing.reviewCount ||
      a.listing.id.localeCompare(b.listing.id),
  );
  const diverse: typeof ranked = [];
  const perCity = new Map<string, number>();
  for (const item of ranked) {
    const city = item.listing.city.toLowerCase();
    if ((perCity.get(city) ?? 0) >= 2 && ranked.length > input.limit) continue;
    diverse.push(item);
    perCity.set(city, (perCity.get(city) ?? 0) + 1);
    if (diverse.length === input.limit) break;
  }
  if (diverse.length < input.limit)
    for (const item of ranked)
      if (!diverse.includes(item)) {
        diverse.push(item);
        if (diverse.length === input.limit) break;
      }
  return diverse;
}
export async function compatibility(
  userId: string,
  slug: string,
  input: RecommendationQuery,
) {
  const listing = await prisma.listing.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      deletedAt: null,
      availabilityStatus: { notIn: ["CLOSED", "TEMPORARILY_UNAVAILABLE"] },
      host: { status: "ACTIVE", deletedAt: null },
    },
    select: { id: true, maximumGuests: true },
  });
  if (!listing) return null;
  if (listing.maximumGuests < input.guests)
    return {
      score: 0,
      ...matchLevel(0),
      reasons: ["This listing does not support your group size"],
      profileIncomplete: false,
    };
  const result = (
    await recommendListings(userId, { ...input, limit: 100 })
  ).find((x) => x.listing.id === listing.id);
  return result
    ? { ...result.match, profileIncomplete: result.profileIncomplete }
    : null;
}
export async function similarListings(id: string, city: string, type: string) {
  return recommendListings(null, { city, guests: 1, limit: 4 }, id).then(
    (items) =>
      items
        .filter(
          (x) =>
            x.listing.type === type ||
            x.listing.city.toLowerCase() === city.toLowerCase(),
        )
        .slice(0, 4),
  );
}
