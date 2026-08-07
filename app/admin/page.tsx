import { requireAdmin } from "@/lib/auth/current-user";
import { prisma } from "@/lib/database/prisma";
import { AdminReviewActions } from "@/features/host-applications/components/admin-review-actions";
export default async function Page() {
  await requireAdmin();
  const applications = await prisma.hostApplication.findMany({
    where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    include: { user: { select: { name: true, email: true, status: true } } },
    orderBy: { submittedAt: "asc" },
  });
  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-primary font-semibold">Administration</p>
      <h1 className="font-display mt-2 text-4xl font-semibold">
        Host applications
      </h1>
      <div className="mt-8 grid gap-4">
        {applications.length === 0 ? (
          <p className="text-muted-foreground rounded-2xl border p-6">
            No applications are awaiting review.
          </p>
        ) : (
          applications.map((application) => (
            <article
              key={application.id}
              className="border-border bg-card grid gap-5 rounded-2xl border p-6 lg:grid-cols-[1fr_auto]"
            >
              <div>
                <h2 className="text-xl font-bold">
                  {application.user.name ?? application.user.email}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {application.province}, {application.district} ·{" "}
                  {application.accommodationType?.replaceAll("_", " ")} · up to{" "}
                  {application.maxGuests} guests
                </p>
                <p className="mt-3">{application.motivation}</p>
              </div>
              <AdminReviewActions id={application.id} />
            </article>
          ))
        )}
      </div>
    </main>
  );
}
