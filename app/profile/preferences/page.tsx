import { UserRole } from "@/generated/prisma/enums";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { PreferencesForm } from "@/features/profiles/components/preferences-form";
import { ProfileSection } from "@/features/profiles/components/profile-section";
export default async function Page() {
  const u = await requireVerifiedUser("/profile/preferences");
  const d = await privateProfile(u.id);
  const p = d?.profile;
  return (
    <main>
      <header className="mb-6">
        <p className="text-primary text-sm font-semibold">Profile</p>
        <h1 className="font-display text-4xl font-semibold">
          Preferences and availability
        </h1>
        <p className="text-muted-foreground mt-2">
          Share only what helps create respectful, compatible stays.
        </p>
      </header>
      <ProfileSection title="Your preferences">
        <PreferencesForm
          isHost={u.role === UserRole.HOST || u.role === UserRole.ADMIN}
          defaults={{
            travel: p?.travelPreference,
            hosting: p?.hostPreference
              ? { ...p.hostPreference, hostingStatus: p.hostingStatus }
              : null,
            availability: p
              ? {
                  status: p.availability,
                  note: p.availabilityNote,
                  startDate: p.availableFrom?.toISOString().slice(0, 10),
                  endDate: p.availableUntil?.toISOString().slice(0, 10),
                }
              : null,
          }}
        />
      </ProfileSection>
    </main>
  );
}
