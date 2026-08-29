import { requireVerifiedUser } from "@/lib/auth/current-user";
import { TravelPlanForm } from "@/features/planning/components/travel-plan-form";
export default async function Page() {
  await requireVerifiedUser("/travel-plans/new");
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-display mb-7 text-4xl font-semibold">
        New travel plan
      </h1>
      <TravelPlanForm />
    </main>
  );
}
