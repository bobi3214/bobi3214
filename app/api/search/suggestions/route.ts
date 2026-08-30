import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { NEPAL_PROVINCES } from "@/features/profiles/constants/profile";
import {
  checkRateLimit,
  rateLimitKey,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";

const schema = z.object({ q: z.string().trim().min(2).max(80) });

export async function GET(request: Request) {
  if (
    !checkRateLimit(
      rateLimitKey(request, "search-suggestions"),
      RATE_LIMITS.search.limit,
      RATE_LIMITS.search.windowMs,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Too many search requests", 429);
  const parsed = schema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError("VALIDATION_ERROR", "Enter at least two characters", 422);
  const q = parsed.data.q;
  const [listings, hosts] = await Promise.all([
    prisma.listing.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        host: { status: "ACTIVE", deletedAt: null },
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
          { district: { contains: q, mode: "insensitive" } },
          { province: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 10,
      select: {
        title: true,
        slug: true,
        city: true,
        district: true,
        province: true,
      },
    }),
    prisma.user.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        username: { not: null },
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { name: { contains: q, mode: "insensitive" } },
        ],
        listings: { some: { status: "PUBLISHED", deletedAt: null } },
      },
      take: 6,
      select: { username: true, name: true },
    }),
  ]);
  const matchingProvinces = NEPAL_PROVINCES.filter((province) =>
    province.toLocaleLowerCase().includes(q.toLocaleLowerCase()),
  );
  const locations = [
    ...new Set([
      ...matchingProvinces,
      ...listings
        .flatMap((item) => [item.city, item.district, item.province])
        .filter((item): item is string => Boolean(item)),
    ]),
  ].slice(0, 10);
  return apiSuccess({
    locations,
    listings: listings.map(({ title, slug }) => ({ title, slug })),
    hosts,
  });
}
