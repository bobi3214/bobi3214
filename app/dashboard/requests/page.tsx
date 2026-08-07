import Link from "next/link";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";
export default async function Page() {
  const user = await requireVerifiedUser("/dashboard/requests");
  const [sent, received] = await Promise.all([
    prisma.stayRequest.count({
      where: { travelerId: user.id, status: "PENDING" },
    }),
    prisma.stayRequest.count({ where: { hostId: user.id, status: "PENDING" } }),
  ]);
  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">Stay requests</p>
        <h1 className="font-display text-4xl font-semibold">Requests</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/requests/sent"
          className="border-border bg-card rounded-3xl border p-6"
        >
          <p className="text-muted-foreground text-sm">Pending sent</p>
          <p className="font-display text-4xl font-semibold">{sent}</p>
        </Link>
        <Link
          href="/dashboard/requests/received"
          className="border-border bg-card rounded-3xl border p-6"
        >
          <p className="text-muted-foreground text-sm">Pending received</p>
          <p className="font-display text-4xl font-semibold">{received}</p>
        </Link>
      </div>
    </main>
  );
}
