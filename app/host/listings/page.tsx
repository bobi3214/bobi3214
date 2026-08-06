import Link from "next/link";
import { prisma } from "@/lib/database/prisma";
import { requireHost } from "@/features/listings/services/page-auth";
import { buttonVariants } from "@/components/ui/button";
import { UserRole } from "@/generated/prisma/enums";
export default async function Page() {
  const user = await requireHost("/host/listings");
  const listings = await prisma.listing.findMany({
    where: {
      deletedAt: null,
      ...(user.role === UserRole.ADMIN ? {} : { hostId: user.id }),
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      city: true,
      type: true,
      status: true,
      availabilityStatus: true,
      updatedAt: true,
    },
  });
  return (
    <main className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-semibold">Host workspace</p>
          <h1 className="font-display text-4xl font-semibold">Your listings</h1>
        </div>
        <Link href="/host/listings/new" className={buttonVariants()}>
          New listing
        </Link>
      </header>
      {listings.length ? (
        <div className="overflow-x-auto rounded-3xl border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-4">Home</th>
                <th className="p-4">Location</th>
                <th className="p-4">Status</th>
                <th className="p-4">Availability</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id} className="border-t">
                  <td className="p-4 font-semibold">{listing.title}</td>
                  <td className="p-4">{listing.city}</td>
                  <td className="p-4">{listing.status}</td>
                  <td className="p-4">{listing.availabilityStatus}</td>
                  <td className="p-4">
                    <Link
                      className="text-primary"
                      href={`/host/listings/${listing.id}`}
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-muted rounded-3xl p-10 text-center">
          <h2 className="font-display text-2xl font-semibold">
            Share your first home
          </h2>
          <p className="text-muted-foreground mt-2">
            Create a private-by-default draft and publish when it is ready.
          </p>
        </div>
      )}
    </main>
  );
}
