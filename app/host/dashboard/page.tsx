import Link from "next/link";
import { prisma } from "@/lib/database/prisma";
import { requireHost } from "@/features/listings/services/page-auth";
import { buttonVariants } from "@/components/ui/button";

export default async function Page() {
  const user = await requireHost("/host/dashboard");
  const [incoming, upcomingGuests, completedStays, recentReviews, performance] =
    await Promise.all([
      prisma.stayRequest.count({
        where: { hostId: user.id, status: "PENDING" },
      }),
      prisma.trip.count({
        where: { hostId: user.id, status: { in: ["UPCOMING", "ACTIVE"] } },
      }),
      prisma.trip.count({ where: { hostId: user.id, status: "COMPLETED" } }),
      prisma.review.count({
        where: { revieweeId: user.id, visibility: "PUBLISHED" },
      }),
      prisma.listing.aggregate({
        where: { hostId: user.id, deletedAt: null },
        _sum: { viewCount: true },
        _count: { id: true },
      }),
    ]);
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-semibold">Host workspace</p>
          <h1 className="font-display text-4xl font-semibold">
            Hosting dashboard
          </h1>
        </div>
        <Link href="/host/listings/new" className={buttonVariants()}>
          Create a listing
        </Link>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Incoming requests", incoming],
          ["Upcoming guests", upcomingGuests],
          ["Completed stays", completedStays],
          ["Recent reviews", recentReviews],
          ["Listing views", performance._sum.viewCount ?? 0],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border-border bg-card rounded-3xl border p-5"
          >
            <p className="text-muted-foreground text-sm">{label}</p>
            <p className="font-display text-4xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        <Link
          href="/dashboard/requests/received"
          className="text-primary font-semibold"
        >
          Review incoming requests →
        </Link>
        <Link
          href="/dashboard/trips/upcoming"
          className="text-primary font-semibold"
        >
          Upcoming guest calendar →
        </Link>
        <Link href="/host/listings" className="text-primary font-semibold">
          Listing performance ({performance._count.id}) →
        </Link>
      </div>
    </main>
  );
}
