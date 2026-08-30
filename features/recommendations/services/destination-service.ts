import "server-only";
import { prisma } from "@/lib/database/prisma";
export async function destinationRecommendations(
  userId: string | null,
  limit = 4,
) {
  const [profile, listings] = await Promise.all([
    userId
      ? prisma.profile.findUnique({
          where: { userId },
          select: {
            interests: { select: { interest: { select: { slug: true } } } },
            travelPreference: {
              select: { preferredDestinations: true, preferredProvinces: true },
            },
          },
        })
      : null,
    prisma.listing.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        availabilityStatus: { notIn: ["CLOSED", "TEMPORARILY_UNAVAILABLE"] },
        host: { status: "ACTIVE", deletedAt: null },
      },
      take: 100,
      orderBy: [{ averageRating: "desc" }, { reviewCount: "desc" }],
      select: {
        city: true,
        province: true,
        tourismTags: true,
        averageRating: true,
      },
    }),
  ]);
  const interests = profile?.interests.map((x) => x.interest.slug) ?? [];
  const preferred = [
    ...(profile?.travelPreference?.preferredDestinations ?? "")
      .toLowerCase()
      .split(/[,;]+/),
    ...(profile?.travelPreference?.preferredProvinces ?? "")
      .toLowerCase()
      .split(/[,;]+/),
  ].filter(Boolean);
  const groups = new Map<
    string,
    {
      city: string;
      province: string | null;
      count: number;
      interest: number;
      rating: number;
    }
  >();
  for (const l of listings) {
    const key = `${l.city}|${l.province ?? ""}`;
    const g = groups.get(key) ?? {
      city: l.city,
      province: l.province,
      count: 0,
      interest: 0,
      rating: 0,
    };
    g.count++;
    g.interest += l.tourismTags.filter((t) => interests.includes(t)).length;
    g.rating += l.averageRating?.toNumber() ?? 0;
    groups.set(key, g);
  }
  return [...groups.values()]
    .map((g) => ({
      ...g,
      score:
        g.interest * 10 +
        (preferred.some(
          (p) =>
            g.city.toLowerCase().includes(p) ||
            g.province?.toLowerCase().includes(p),
        )
          ? 20
          : 0) +
        g.rating / Math.max(1, g.count),
      reason: g.interest
        ? `Matches ${g.interest} interest signal${g.interest === 1 ? "" : "s"}`
        : `${g.count} eligible published stay${g.count === 1 ? "" : "s"}`,
    }))
    .sort(
      (a, b) =>
        b.score - a.score || b.count - a.count || a.city.localeCompare(b.city),
    )
    .slice(0, limit);
}
