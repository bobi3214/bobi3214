import { requireVerifiedUser } from "@/lib/auth/current-user";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { ProfileEditForm } from "@/features/profiles/components/profile-edit-form";
import { CollectionsForm } from "@/features/profiles/components/collections-form";
import { ProfileSection } from "@/features/profiles/components/profile-section";
import { SocialLinksForm } from "@/features/profiles/components/social-links-form";
import { prisma } from "@/lib/database/prisma";
export default async function Page() {
  const u = await requireVerifiedUser("/profile/edit");
  const d = await privateProfile(u.id);
  if (!d) return null;
  const p = d.profile;
  const [languages, interests] = await Promise.all([
    prisma.language.findMany({ orderBy: { name: "asc" } }),
    prisma.interest.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <main className="grid gap-6">
      <header>
        <p className="text-primary text-sm font-semibold">Profile</p>
        <h1 className="font-display text-4xl font-semibold">Edit your story</h1>
        <p className="text-muted-foreground mt-2">
          Your email is managed securely outside this form.
        </p>
      </header>
      <ProfileSection title="Personal information">
        <ProfileEditForm
          defaults={{
            displayName: d.name ?? "",
            username: d.username ?? "",
            bio: p?.bio ?? "",
            phone: p?.phone ?? "",
            occupation: p?.occupation ?? "",
            education: p?.education ?? "",
            gender: p?.gender ?? null,
            birthDate: p?.birthDate?.toISOString().slice(0, 10) ?? null,
            country: "Nepal",
            province: p?.province as
              | "Koshi Province"
              | "Madhesh Province"
              | "Bagmati Province"
              | "Gandaki Province"
              | "Lumbini Province"
              | "Karnali Province"
              | "Sudurpashchim Province"
              | null,
            district: p?.district ?? "",
            municipality: p?.municipality ?? "",
            city: p?.city ?? "",
            wardNumber: p?.wardNumber ?? null,
            generalArea: p?.generalArea ?? "",
            timezone: "Asia/Kathmandu",
            website: p?.website ?? "",
          }}
        />
      </ProfileSection>
      <ProfileSection title="Languages and interests">
        <CollectionsForm
          languages={languages}
          interests={interests}
          selectedLanguages={p?.languages.map((x) => x.languageId) ?? []}
          selectedInterests={p?.interests.map((x) => x.interestId) ?? []}
        />
      </ProfileSection>
      <ProfileSection
        title="Social links"
        description="Only safe http and https links are accepted. Each link has its own visibility."
      >
        <SocialLinksForm
          initial={(p?.socialLinks ?? []).map(
            ({ platform, url, visibility }) => ({
              platform: platform as
                | "WEBSITE"
                | "INSTAGRAM"
                | "FACEBOOK"
                | "LINKEDIN"
                | "X"
                | "YOUTUBE"
                | "GITHUB"
                | "TIKTOK"
                | "TRAVEL_BLOG",
              url,
              visibility,
            }),
          )}
        />
      </ProfileSection>
    </main>
  );
}
