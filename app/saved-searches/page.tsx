import { requireVerifiedUser } from "@/lib/auth/current-user";
import { SavedSearchesView } from "@/features/planning/components/saved-searches-view";
export default async function Page() {
  await requireVerifiedUser("/saved-searches");
  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display mb-7 text-4xl font-semibold">
        Saved searches
      </h1>
      <SavedSearchesView />
    </main>
  );
}
