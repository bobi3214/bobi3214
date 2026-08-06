import type { MetadataRoute } from "next";
import { clientEnv } from "@/lib/env/client";
const routes = [
  "",
  "/about",
  "/features",
  "/become-a-host",
  "/help",
  "/privacy",
  "/terms",
  "/contact",
];
export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route, index) => ({
    url: `${clientEnv.NEXT_PUBLIC_APP_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: index === 0 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : 0.7,
  }));
}
