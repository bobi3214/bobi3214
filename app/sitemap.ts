import type { MetadataRoute } from "next";
import { clientEnv } from "@/lib/env/client";
import { prisma } from "@/lib/database/prisma";
const staticRoutes = [
  "",
  "/about",
  "/features",
  "/explore",
  "/listings",
  "/become-a-host",
  "/help",
  "/privacy",
  "/terms",
  "/contact",
];
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [listings, profiles] = await Promise.all([
    prisma.listing.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        host: { status: "ACTIVE", deletedAt: null },
      },
      select: { slug: true, updatedAt: true },
    }),
    prisma.user.findMany({
      where: {
        status: "ACTIVE",
        role: { not: "ADMIN" },
        deletedAt: null,
        username: { not: null },
        profile: { privacy: { is: { discoverability: "PUBLIC" } } },
      },
      select: { username: true, updatedAt: true },
    }),
  ]);
  return [
    ...staticRoutes.map((route, index) => ({
      url: `${clientEnv.NEXT_PUBLIC_APP_URL}${route}`,
      lastModified: new Date(),
      changeFrequency: (index === 0 ? "weekly" : "monthly") as
        "weekly" | "monthly",
      priority: index === 0 ? 1 : 0.7,
    })),
    ...listings.map((item) => ({
      url: `${clientEnv.NEXT_PUBLIC_APP_URL}/listings/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...profiles
      .filter((item): item is typeof item & { username: string } =>
        Boolean(item.username),
      )
      .map((item) => ({
        url: `${clientEnv.NEXT_PUBLIC_APP_URL}/u/${item.username}`,
        lastModified: item.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ];
}
