import { requireVerifiedUser } from "@/lib/auth/current-user";
import { TripPlannerForm } from "@/features/ai-trip-planner/components/trip-planner-form";
export default async function Page() {
  await requireVerifiedUser("/ai-trip-planner");
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">
          Deterministic travel assistance
        </p>
        <h1 className="font-display text-4xl font-semibold">
          Nepal trip planner
        </h1>
        <p className="text-muted-foreground mt-2">
          Build an editable itinerary using eligible stays that actually exist
          on Atithi.
        </p>
      </header>
      <TripPlannerForm />
    </main>
  );
}
