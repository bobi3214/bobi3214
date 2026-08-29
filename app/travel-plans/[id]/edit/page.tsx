import { notFound } from "next/navigation";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { getPlan } from "@/features/planning/services/travel-plan-service";
import { TravelPlanForm } from "@/features/planning/components/travel-plan-form";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireVerifiedUser("/travel-plans");
  const plan = await getPlan(user.id, (await params).id);
  if (!plan) notFound();
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-display mb-7 text-4xl font-semibold">
        Edit travel plan
      </h1>
      <TravelPlanForm plan={plan} />
    </main>
  );
}
