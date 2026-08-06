import type { Metadata } from "next";
import { DiscoveryPage } from "@/features/search/components/discovery-page";

export const metadata: Metadata = {
  title: "Explore Nepal",
  description:
    "Discover verified hosts, village homestays, cultural experiences, and trekking stays throughout Nepal.",
  alternates: { canonical: "/explore" },
  openGraph: {
    title: "Explore Nepal with Atithi",
    description: "Find local hospitality across all seven provinces.",
    url: "/explore",
  },
  twitter: { card: "summary_large_image" },
};
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <>
      <header className="bg-secondary text-secondary-foreground px-5 py-12 text-center">
        <p className="eyebrow !text-accent">Nepal, through local eyes</p>
        <h1 className="font-display mt-3 text-4xl font-semibold sm:text-5xl">
          Find your place in Nepal
        </h1>
        <p className="mx-auto mt-3 max-w-2xl opacity-80">
          Search homestays, hosts, guides, and community experiences from the
          Terai to the Himalayas.
        </p>
      </header>
      <DiscoveryPage searchParams={searchParams} />
    </>
  );
}
