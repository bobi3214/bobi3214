import { redirect } from "next/navigation";
import { HostApplicationForm } from "@/features/host-applications/components/host-application-form";
import { getHostApplication } from "@/features/host-applications/services/host-application-service";
import { requireVerifiedUser } from "@/lib/auth/current-user";

export default async function Page() {
  const user = await requireVerifiedUser("/become-a-host/apply");
  if (user.role === "HOST" || user.role === "ADMIN")
    redirect("/host/dashboard");
  const application = await getHostApplication(user.id);
  if (
    application &&
    ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(application.status)
  )
    redirect("/become-a-host/status");
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-primary text-sm font-semibold">
        Host application · Nepal
      </p>
      <h1 className="font-display mt-2 text-4xl font-semibold">
        Tell us how you plan to welcome guests
      </h1>
      <p className="text-muted-foreground mt-4 mb-8">
        Share only practical hosting details. We do not ask for identity
        documents or unnecessary sensitive information here.
      </p>
      <HostApplicationForm
        defaults={
          application
            ? {
                motivation: application.motivation ?? "",
                province: application.province ?? "",
                district: application.district ?? "",
                municipality: application.municipality ?? "",
                city: application.city ?? "",
                accommodationType: application.accommodationType ?? undefined,
                maxGuests: application.maxGuests ?? undefined,
                languagesSpoken: application.languagesSpoken,
                hostingExperience: application.hostingExperience ?? "",
                availabilityNotes: application.availabilityNotes ?? "",
                houseRulesAccepted: application.houseRulesAccepted,
                safetyAccepted: application.safetyAccepted,
                communityRulesAccepted: application.communityRulesAccepted,
                emergencyContactReady: application.emergencyContactReady,
                identityVerificationStatus:
                  application.identityVerificationStatus === "NOT_STARTED" ||
                  application.identityVerificationStatus === "PENDING" ||
                  application.identityVerificationStatus === "VERIFIED"
                    ? application.identityVerificationStatus
                    : null,
              }
            : undefined
        }
      />
    </main>
  );
}
