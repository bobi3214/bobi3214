import type { MetadataRoute } from "next";
import { clientEnv } from "@/lib/env/client";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: clientEnv.NEXT_PUBLIC_APP_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
