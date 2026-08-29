import Link from "next/link";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; reviewed?: string }>;
}) {
  const user = await requireVerifiedUser("/travel-history");
  const q = await searchParams;
  const year = Number(q.year) || undefined;
  const trips = await prisma.trip.findMany({
    where: {
      travelerId: user.id,
      status: "COMPLETED",
      ...(year
        ? {
            completedAt: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          }
        : {}),
      ...(q.reviewed === "true"
        ? { reviews: { some: { reviewerId: user.id, deletedAt: null } } }
        : q.reviewed === "false"
          ? { reviews: { none: { reviewerId: user.id, deletedAt: null } } }
          : {}),
    },
    orderBy: { completedAt: "desc" },
    select: {
      id: true,
      arrivalDate: true,
      departureDate: true,
      listing: {
        select: {
          title: true,
          slug: true,
          city: true,
          district: true,
          province: true,
        },
      },
      host: { select: { name: true, username: true } },
      reviews: {
        where: { reviewerId: user.id, deletedAt: null },
        select: { id: true, overallRating: true },
      },
    },
  });
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">Travel history</h1>
      <p className="text-muted-foreground mt-2 mb-7">
        Completed stays from confirmed trips.
      </p>
      <div className="grid gap-4">
        {trips.map((t) => (
          <article key={t.id} className="border-border rounded-3xl border p-5">
            <h2 className="font-display text-2xl font-semibold">
              {t.listing.title}
            </h2>
            <p className="text-muted-foreground">
              {[t.listing.city, t.listing.district, t.listing.province]
                .filter(Boolean)
                .join(", ")}{" "}
              · {t.arrivalDate.toLocaleDateString()} –{" "}
              {t.departureDate.toLocaleDateString()}
            </p>
            <p className="mt-2">Host: {t.host.name ?? t.host.username}</p>
            <div className="mt-3 flex gap-4 text-sm">
              <Link
                className="text-primary underline"
                href={`/dashboard/trips/${t.id}`}
              >
                View trip
              </Link>
              {t.reviews[0] ? (
                <Link
                  className="text-primary underline"
                  href={`/reviews/${t.reviews[0].id}`}
                >
                  Review · {t.reviews[0].overallRating}/5
                </Link>
              ) : (
                <Link
                  className="text-primary underline"
                  href={`/reviews/write/${t.id}`}
                >
                  Write review
                </Link>
              )}
            </div>
          </article>
        ))}
        {!trips.length && (
          <p className="bg-muted rounded-2xl p-6">
            Completed trips will appear here.
          </p>
        )}
      </div>
    </main>
  );
}
