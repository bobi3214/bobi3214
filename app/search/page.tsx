import type { Metadata } from "next";
import { DiscoveryPage } from "@/features/search/components/discovery-page";

export const metadata: Metadata = {
  title: "Search Nepal stays",
  description: "Search Atithi homestays and local hosts across Nepal.",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DiscoveryPage searchParams={searchParams} />;
}
