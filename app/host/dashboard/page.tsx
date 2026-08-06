import Link from "next/link";
import { ListingStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import { requireHost } from "@/features/listings/services/page-auth";
import { buttonVariants } from "@/components/ui/button";
export default async function Page() {
  const user = await requireHost("/host/dashboard");
  const [total, published, drafts] = await Promise.all([
    prisma.listing.count({ where: { hostId: user.id, deletedAt: null } }),
    prisma.listing.count({
      where: {
        hostId: user.id,
        deletedAt: null,
        status: ListingStatus.PUBLISHED,
      },
    }),
    prisma.listing.count({
      where: { hostId: user.id, deletedAt: null, status: ListingStatus.DRAFT },
    }),
  ]);
  return (
    <main className="grid gap-8">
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
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Listings", total],
          ["Published", published],
          ["Drafts", drafts],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border-border bg-card rounded-3xl border p-6"
          >
            <p className="text-muted-foreground text-sm">{label}</p>
            <p className="font-display text-4xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <Link href="/host/listings" className="text-primary font-semibold">
        Manage listings →
      </Link>
    </main>
  );
}
