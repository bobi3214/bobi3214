import Link from "next/link";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";

export default async function Page() {
  const user = await requireVerifiedUser("/dashboard");
  const [pendingSent, pendingReceived, upcoming, recentSearches, listingViews] =
    await Promise.all([
      prisma.stayRequest.count({
        where: { travelerId: user.id, status: "PENDING" },
      }),
      prisma.stayRequest.count({
        where: { hostId: user.id, status: "PENDING" },
      }),
      prisma.trip.count({
        where: {
          OR: [{ travelerId: user.id }, { hostId: user.id }],
          status: { in: ["UPCOMING", "ACTIVE"] },
        },
      }),
      prisma.recentSearch.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, label: true },
      }),
      prisma.listing.aggregate({
        where: { hostId: user.id, deletedAt: null },
        _sum: { viewCount: true },
      }),
    ]);
  const [savedListings, savedHosts, travelPlanCount, recentPlans] =
    await Promise.all([
      prisma.wishlist.count({
        where: { userId: user.id, listingId: { not: null } },
      }),
      prisma.wishlist.count({
        where: { userId: user.id, hostId: { not: null } },
      }),
      prisma.travelPlan.count({
        where: { userId: user.id, status: { not: "ARCHIVED" } },
      }),
      prisma.travelPlan.findMany({
        where: {
          userId: user.id,
          status: { in: ["IDEA", "PLANNING", "READY"] },
        },
        orderBy: { updatedAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          startDate: true,
          endDate: true,
          _count: { select: { items: true } },
        },
      }),
    ]);
  const widgets: Array<{ label: string; value: number; href: string }> = [
    { label: "Saved listings", value: savedListings, href: "/saved/listings" },
    { label: "Saved hosts", value: savedHosts, href: "/saved/hosts" },
    { label: "Travel plans", value: travelPlanCount, href: "/travel-plans" },
    {
      label: "Upcoming trips",
      value: upcoming,
      href: "/dashboard/trips/upcoming",
    },
    {
      label: "Pending sent",
      value: pendingSent,
      href: "/dashboard/requests/sent",
    },
    ...(user.role === "HOST" || user.role === "ADMIN"
      ? [
          {
            label: "Incoming requests",
            value: pendingReceived,
            href: "/dashboard/requests/received",
          },
          {
            label: "Listing views",
            value: listingViews._sum.viewCount ?? 0,
            href: "/host/listings",
          },
        ]
      : []),
  ];
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">
          Namaste, {user.name ?? "traveler"}
        </p>
        <h1 className="font-display text-4xl font-semibold">
          Your Atithi dashboard
        </h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {widgets.map(({ label, value, href }) => (
          <Link
            key={label}
            href={href}
            className="border-border bg-card rounded-3xl border p-5"
          >
            <p className="text-muted-foreground text-sm">{label}</p>
            <p className="font-display text-4xl font-semibold">{value}</p>
          </Link>
        ))}
      </div>
      <section>
        <h2 className="font-display text-2xl font-semibold">Recent searches</h2>
        {recentSearches.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {recentSearches.map((search) => (
              <Link
                key={search.id}
                href="/search"
                className="bg-muted rounded-full px-3 py-2 text-sm"
              >
                {search.label}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground mt-2">
            Explore Nepal to build your discovery history.
          </p>
        )}
      </section>
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">
            Continue planning
          </h2>
          <Link className="text-primary" href="/travel-plans">
            All plans →
          </Link>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {recentPlans.map((plan) => (
            <Link
              key={plan.id}
              href={`/travel-plans/${plan.id}`}
              className="border-border rounded-2xl border p-4"
            >
              <strong>{plan.title}</strong>
              <p className="text-muted-foreground mt-1 text-sm">
                {plan.startDate?.toLocaleDateString() ?? "Flexible dates"} ·{" "}
                {plan._count.items} saved items
              </p>
            </Link>
          ))}
          {!recentPlans.length && (
            <p className="text-muted-foreground">
              Start a private travel plan for your next Nepal journey.
            </p>
          )}
        </div>
      </section>
      <section className="bg-muted rounded-3xl p-6">
        <h2 className="font-display text-2xl font-semibold">
          Recommended hosts
        </h2>
        <p className="text-muted-foreground mt-2">
          Recommendations currently use Phase 7 discovery ranking.
        </p>
        <Link
          className="text-primary mt-3 inline-block font-semibold"
          href="/explore?verifiedHost=true"
        >
          Explore verified hosts →
        </Link>
      </section>
    </main>
  );
}
