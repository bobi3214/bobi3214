import type { Metadata } from "next";
import { DiscoveryPage } from "@/features/search/components/discovery-page";

export const metadata: Metadata = {
  title: "Homestays in Nepal",
  description:
    "Discover welcoming family homes, village homestays, and trekking lodges across Nepal.",
  alternates: { canonical: "/listings" },
  openGraph: {
    title: "Nepal homestays and local hosts",
    description: "Discover stays across all seven provinces.",
    url: "/listings",
  },
  twitter: { card: "summary_large_image" },
};
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DiscoveryPage searchParams={searchParams} />;
}
