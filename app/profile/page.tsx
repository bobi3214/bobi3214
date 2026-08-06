import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { privateProfile } from "@/features/profiles/services/profile-service";
import { ProfileHeader } from "@/features/profiles/components/profile-header";
import { ProfileCompletionCard } from "@/features/profiles/components/completion-card";
import { ProfileSection } from "@/features/profiles/components/profile-section";
import { ImageUploader } from "@/features/profiles/components/image-uploader";
import { cn } from "@/lib/utils";
export default async function Page() {
  const u = await requireVerifiedUser("/profile");
  const data = await privateProfile(u.id);
  if (!data) return null;
  const p = data.profile;
  return (
    <main className="grid gap-6">
      <ProfileHeader
        name={data.name ?? "Atithi member"}
        username={data.username ?? "username-needed"}
        avatar={p?.profilePhoto ?? data.image}
        cover={p?.coverPhoto}
        location={[p?.city, p?.country].filter(Boolean).join(", ")}
        role={data.role}
        verified={data.verifications.length > 0}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          <ProfileSection title="About">
            <p className="text-muted-foreground">
              {p?.bio ??
                "Tell the community what makes travel and hospitality meaningful to you."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/profile/edit" className={cn(buttonVariants())}>
                Edit profile
              </Link>
              {data.username && (
                <Link
                  href={`/u/${data.username}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  View public profile
                </Link>
              )}
            </div>
          </ProfileSection>
          <ProfileSection
            title="Photos"
            description="JPG, PNG, or WebP. Avatar limit 5 MB; cover limit 10 MB."
          >
            <div className="grid gap-4">
              <ImageUploader kind="avatar" />
              <ImageUploader kind="cover" />
            </div>
          </ProfileSection>
          <ProfileSection title="Account summary">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>{data.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd>{data.role}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Profile visibility</dt>
                <dd>{p?.privacy?.discoverability ?? "PUBLIC"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email verification</dt>
                <dd>{data.emailVerified ? "Verified" : "Unverified"}</dd>
              </div>
            </dl>
          </ProfileSection>
        </div>
        <aside className="grid content-start gap-6">
          <ProfileCompletionCard
            score={data.completion.score}
            missing={data.completion.missingItems}
          />
          <ProfileSection title="Manage">
            <div className="grid gap-2">
              <Link
                href="/profile/preferences"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "justify-start",
                )}
              >
                Travel and hosting preferences
              </Link>
              <Link
                href="/profile/privacy"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "justify-start",
                )}
              >
                Privacy controls
              </Link>
            </div>
          </ProfileSection>
        </aside>
      </div>
    </main>
  );
}
