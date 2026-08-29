import Link from "next/link";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { listPlans } from "@/features/planning/services/travel-plan-service";
export default async function Page() {
  const user = await requireVerifiedUser("/travel-plans");
  const plans = await listPlans(user.id, { page: 1, pageSize: 30 });
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold">Travel plans</h1>
          <p className="text-muted-foreground mt-2">
            Private ideas and flexible plans—not confirmed trips.
          </p>
        </div>
        <Link
          href="/travel-plans/new"
          className="bg-primary text-primary-foreground rounded-full px-5 py-3"
        >
          New plan
        </Link>
      </header>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {plans.items.map((p) => (
          <Link
            key={p.id}
            href={`/travel-plans/${p.id}`}
            className="border-border bg-card rounded-3xl border p-6"
          >
            <span className="text-primary text-xs font-semibold">
              {p.status}
            </span>
            <h2 className="font-display mt-1 text-2xl font-semibold">
              {p.title}
            </h2>
            <p className="text-muted-foreground mt-2 text-sm">
              {p.startDate?.toLocaleDateString() ?? "Dates flexible"}
              {p.endDate ? ` – ${p.endDate.toLocaleDateString()}` : ""} ·{" "}
              {p.items.length} items
            </p>
          </Link>
        ))}
        {!plans.items.length && (
          <div className="bg-muted rounded-3xl p-8">
            <h2 className="font-display text-2xl font-semibold">
              Start planning your next journey in Nepal.
            </h2>
            <Link href="/explore" className="text-primary mt-3 inline-block">
              Find inspiration →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
