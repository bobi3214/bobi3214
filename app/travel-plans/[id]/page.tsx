import Link from "next/link";
import { notFound } from "next/navigation";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { getPlan } from "@/features/planning/services/travel-plan-service";
import { AddDestinationForm } from "@/features/planning/components/add-destination-form";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireVerifiedUser("/travel-plans");
  const plan = await getPlan(user.id, (await params).id);
  if (!plan) notFound();
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">{plan.status}</p>
        <h1 className="font-display text-4xl font-semibold">{plan.title}</h1>
        <p className="text-muted-foreground mt-2">
          {plan.startDate?.toLocaleDateString() ?? "Flexible dates"}
          {plan.endDate ? ` – ${plan.endDate.toLocaleDateString()}` : ""}
        </p>
        <Link
          href={`/travel-plans/${plan.id}/edit`}
          className="text-primary mt-3 inline-block underline"
        >
          Edit plan
        </Link>
      </header>
      {plan.description && (
        <p className="mt-6 whitespace-pre-line">{plan.description}</p>
      )}
      {plan.privateNotes && (
        <section className="bg-muted mt-6 rounded-3xl p-5">
          <h2 className="font-semibold">Private notes</h2>
          <p className="mt-2 whitespace-pre-line">{plan.privateNotes}</p>
        </section>
      )}
      <section className="mt-8">
        <h2 className="font-display mb-4 text-2xl font-semibold">Plan items</h2>
        <div className="grid gap-3">
          {plan.items.map((item) => (
            <article
              key={item.id}
              className="border-border rounded-2xl border p-4"
            >
              <strong>
                {item.listing?.title ??
                  item.host?.name ??
                  item.host?.username ??
                  item.destination}
              </strong>
              <p className="text-muted-foreground text-sm">
                {item.type}
                {item.notes ? ` · ${item.notes}` : ""}
              </p>
              {item.listing && (
                <div className="mt-2 flex gap-4 text-sm">
                  <Link
                    className="text-primary underline"
                    href={`/listings/${item.listing.slug}`}
                  >
                    View listing
                  </Link>
                  <Link
                    className="text-primary underline"
                    href={`/listings/${item.listing.slug}/request`}
                  >
                    Send stay request
                  </Link>
                  <Link
                    className="text-primary underline"
                    href={`/map?q=${encodeURIComponent(item.listing.title)}`}
                  >
                    Map
                  </Link>
                </div>
              )}
              {item.host?.username && (
                <Link
                  className="text-primary text-sm underline"
                  href={`/u/${item.host.username}`}
                >
                  View host
                </Link>
              )}
            </article>
          ))}
          {!plan.items.length && (
            <p className="text-muted-foreground">
              Add saved places, hosts, or destinations.
            </p>
          )}
        </div>
        <div className="mt-5">
          <AddDestinationForm planId={plan.id} />
        </div>
      </section>
    </main>
  );
}
