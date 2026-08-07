import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { WithdrawButton } from "@/features/host-applications/components/withdraw-button";
import { getHostApplication } from "@/features/host-applications/services/host-application-service";
import { requireVerifiedUser } from "@/lib/auth/current-user";

const nextSteps: Record<string, string> = {
  DRAFT: "Complete and submit your application.",
  SUBMITTED: "Your application has been received and is awaiting review.",
  UNDER_REVIEW: "An administrator is reviewing your application.",
  APPROVED: "Complete host onboarding and create your first listing.",
  REJECTED:
    "Review the reason, update your application, and apply again when ready.",
  WITHDRAWN: "You may update this application and submit it again.",
};
export default async function Page() {
  const user = await requireVerifiedUser("/become-a-host/status");
  const application = await getHostApplication(user.id);
  if (!application) redirect("/become-a-host/apply");
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <div className="border-border bg-card rounded-3xl border p-8">
        <p className="text-primary text-sm font-semibold">Application status</p>
        <h1 className="font-display mt-2 text-4xl font-semibold">
          {application.status.replaceAll("_", " ")}
        </h1>
        <dl className="mt-8 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-sm">Submitted date</dt>
            <dd className="font-semibold">
              {application.submittedAt?.toLocaleDateString("en-NP") ??
                "Not submitted"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">Current status</dt>
            <dd className="font-semibold">{application.status}</dd>
          </div>
        </dl>
        <div className="bg-muted mt-7 rounded-2xl p-5">
          <h2 className="font-semibold">Next step</h2>
          <p className="text-muted-foreground mt-1">
            {nextSteps[application.status]}
          </p>
        </div>
        {application.status === "REJECTED" && (
          <p className="mt-5 rounded-xl border border-red-300 p-4">
            <strong>Reason:</strong> {application.rejectionReason}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {application.status === "APPROVED" ? (
            <Link className={buttonVariants()} href="/host/onboarding">
              Start host onboarding
            </Link>
          ) : ["DRAFT", "REJECTED", "WITHDRAWN"].includes(
              application.status,
            ) ? (
            <Link className={buttonVariants()} href="/become-a-host/apply">
              Edit application
            </Link>
          ) : (
            <WithdrawButton />
          )}
        </div>
      </div>
    </main>
  );
}
