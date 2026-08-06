import { requireVerifiedUser } from "@/lib/auth/current-user";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { PrivacyForm } from "@/features/profiles/components/privacy-form";
import { ProfileSection } from "@/features/profiles/components/profile-section";
const defaults = {
  discoverability: "PUBLIC",
  fullName: "PUBLIC",
  city: "PUBLIC",
  country: "PUBLIC",
  province: "PUBLIC",
  district: "PUBLIC",
  ward: "PRIVATE",
  birthDate: "PRIVATE",
  age: "PRIVATE",
  phone: "PRIVATE",
  occupation: "PUBLIC",
  education: "PUBLIC",
  lastActive: "MEMBERS_ONLY",
  languages: "PUBLIC",
  interests: "PUBLIC",
  socialLinks: "PUBLIC",
  travelPreferences: "MEMBERS_ONLY",
  hostingPreferences: "PUBLIC",
  availability: "PUBLIC",
  culturalInterests: "PUBLIC",
  trekkingExperience: "PUBLIC",
} as const;
export default async function Page() {
  const u = await requireVerifiedUser("/profile/privacy");
  const d = await privateProfile(u.id);
  return (
    <main>
      <header className="mb-6">
        <p className="text-primary text-sm font-semibold">Profile</p>
        <h1 className="font-display text-4xl font-semibold">
          Privacy controls
        </h1>
        <p className="text-muted-foreground mt-2">
          Sensitive fields start private. Public projections enforce these
          settings on the server.
        </p>
      </header>
      <ProfileSection title="Field visibility">
        <PrivacyForm defaults={{ ...defaults, ...d?.profile?.privacy }} />
      </ProfileSection>
    </main>
  );
}
