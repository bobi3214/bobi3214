import { getCurrentUser } from "@/lib/auth/current-user";
import { recommendListings } from "@/features/recommendations/services/recommendation-service";
import { RecommendationGrid } from "@/features/recommendations/components/recommendation-grid";
export default async function RecommendationsPage() {
  const user = await getCurrentUser();
  const items = await recommendListings(
    user?.status === "ACTIVE" ? user.id : null,
    { guests: 1, limit: 12 },
  );
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">
          Explainable matching
        </p>
        <h1 className="font-display text-4xl font-semibold">
          Recommended stays
        </h1>
        <p className="text-muted-foreground mt-2">
          Ranked from eligible Atithi listings using destination, interests,
          languages, availability, trust and public quality signals.
        </p>
      </header>
      <RecommendationGrid items={items} />
    </main>
  );
}
