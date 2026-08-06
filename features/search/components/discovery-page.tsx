import { auth } from "@/auth";
import { DiscoveryExplorer } from "./discovery-explorer";
import type { FilterValues } from "./filter-sidebar";

export async function DiscoveryPage({
  searchParams,
  mapOnly = false,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  mapOnly?: boolean;
}) {
  const session = await auth();
  const raw = await searchParams;
  const initialFilters: FilterValues = Object.fromEntries(
    Object.entries(raw).flatMap(([key, value]) =>
      typeof value === "string" ? [[key, value]] : [],
    ),
  );
  return (
    <DiscoveryExplorer
      initialFilters={initialFilters}
      authenticated={Boolean(session?.user?.id)}
      mapOnly={mapOnly}
    />
  );
}
