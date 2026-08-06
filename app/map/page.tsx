import type { Metadata } from "next";
import { DiscoveryPage } from "@/features/search/components/discovery-page";

export const metadata: Metadata = {
  title: "Map of Nepal stays",
  description:
    "Explore approximate locations of Atithi homestays on an OpenStreetMap.",
  alternates: { canonical: "/map" },
  robots: { index: false, follow: true },
};
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DiscoveryPage searchParams={searchParams} mapOnly />;
}
