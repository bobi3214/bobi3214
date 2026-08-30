import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { ProfileHeader } from "@/features/profiles/components/profile-header";
import { ProfileSection } from "@/features/profiles/components/profile-section";
import { publicProfile } from "@/features/profiles/services/profile-service";
import { listUserReviews } from "@/features/reviews/services/review-service";
import { ReviewCard } from "@/features/reviews/components/review-card";
import { getTrustSummary } from "@/features/trust/services/trust-service";
import { SaveButton } from "@/features/wishlist/components/save-button";
async function load(username: string) {
  const s = await auth();
  return publicProfile(
    username.toLowerCase(),
    s?.user ? { id: s.user.id, role: s.user.role } : null,
  );
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const p = await publicProfile(username.toLowerCase(), null);
  if (!p)
    return {
      title: "Profile unavailable",
      robots: { index: false, follow: false },
    };
  if (p.role === "ADMIN")
    return {
      title: "Profile unavailable",
      robots: { index: false, follow: false },
    };
  const name = String(p.displayName ?? p.username ?? "Atithi member");
  const description =
    typeof p.bio === "string" ? p.bio.slice(0, 155) : `Meet ${name} on Atithi.`;
  return {
    title:
      p.role === "HOST" && p.city
        ? `${name} — Host in ${p.city}`
        : `${name} (@${p.username})`,
    description,
    alternates: { canonical: `/u/${p.username}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${name} on Atithi`,
      description,
      type: "profile",
      images: typeof p.avatar === "string" ? [p.avatar] : ["/og-phase4.png"],
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const p = await load(username);
  if (!p) notFound();
  const reviews = await listUserReviews(String(p.userId), {
    page: 1,
    pageSize: 6,
    sort: "newest",
  });
  const trust = await getTrustSummary(String(p.username));
  const languages = Array.isArray(p.languages)
    ? (p.languages as Array<{
        language: { name: string };
        proficiency: string;
      }>)
    : [];
  const interests = Array.isArray(p.interests)
    ? (p.interests as Array<{ interest: { name: string } }>)
    : [];
  const social = Array.isArray(p.socialLinks)
    ? (p.socialLinks as Array<{ id: string; platform: string; url: string }>)
    : [];
  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-5 py-10">
      <ProfileHeader
        name={String(p.displayName ?? "Atithi member")}
        username={String(p.username)}
        avatar={typeof p.avatar === "string" ? p.avatar : null}
        cover={typeof p.coverPhoto === "string" ? p.coverPhoto : null}
        location={[p.city, p.district, p.province, p.country]
          .filter(Boolean)
          .join(", ")}
        role={String(p.role)}
        verified={Array.isArray(p.verifications) && p.verifications.length > 0}
      />
      {trust && (
        <section className="border-border bg-card rounded-3xl border p-5">
          <h2 className="font-display text-2xl font-semibold">Trust summary</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">Member since</dt>
              <dd>{trust.memberSince.getFullYear()}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Completed stays</dt>
              <dd>{trust.completedTrips}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Verification</dt>
              <dd>
                {trust.emailVerified ? "Email verified" : "Not verified"}
                {trust.approvedHost ? " · approved host" : ""}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Reviews received</dt>
              <dd>{trust.hostReviewCount + trust.travelerReviewCount}</dd>
            </div>
          </dl>
        </section>
      )}
      <div>
        <SaveButton type="HOST" resourceId={String(p.userId)} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <ProfileSection title="About">
          <p className="text-muted-foreground">
            {String(p.bio ?? "This member has not added a biography yet.")}
          </p>
          <dl className="mt-5 grid gap-2 text-sm">
            {typeof p.occupation === "string" && (
              <div>
                <dt className="text-muted-foreground">Occupation</dt>
                <dd>{String(p.occupation)}</dd>
              </div>
            )}
            {typeof p.education === "string" && (
              <div>
                <dt className="text-muted-foreground">Education</dt>
                <dd>{String(p.education)}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">Member since</dt>
              <dd>
                {new Date(String(p.joinedAt)).toLocaleDateString("en", {
                  year: "numeric",
                  month: "long",
                })}
              </dd>
            </div>
          </dl>
        </ProfileSection>
        <ProfileSection title="Languages and interests">
          {languages.length ? (
            <ul className="flex flex-wrap gap-2">
              {languages.map((x) => (
                <li
                  key={x.language.name}
                  className="bg-secondary rounded-full px-3 py-1 text-sm"
                >
                  {x.language.name} · {x.proficiency}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No languages shared.</p>
          )}
          <div className="mt-5">
            {interests.length ? (
              <ul className="flex flex-wrap gap-2">
                {interests.map((x) => (
                  <li
                    key={x.interest.name}
                    className="border-border rounded-full border px-3 py-1 text-sm"
                  >
                    {x.interest.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No interests shared.</p>
            )}
          </div>
        </ProfileSection>
        <ProfileSection title="Hosting and availability">
          <p className="text-muted-foreground">
            {p.availability
              ? `Current status: ${String((p.availability as { status: string }).status).replaceAll("_", " ")}`
              : "Hosting preferences are not publicly shared."}
          </p>
          <p className="text-muted-foreground mt-3 text-sm">
            Listings and stay calendars will appear here after their dedicated
            phase.
          </p>
        </ProfileSection>
        <ProfileSection title="Social links">
          {social.length ? (
            <ul className="grid gap-2">
              {social.map((x) => (
                <li key={x.id}>
                  <a
                    href={x.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    {x.platform}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No public social links.</p>
          )}
          <div className="mt-6 grid gap-4">
            <h3 className="font-display text-xl font-semibold">
              Verified-stay reviews · {reviews.summary.count}
              {reviews.summary.average
                ? ` · ${Number(reviews.summary.average).toFixed(1)}/5`
                : ""}
            </h3>
            {reviews.items.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
            {!reviews.items.length && (
              <p className="text-muted-foreground">
                No verified-stay reviews yet.
              </p>
            )}
          </div>
        </ProfileSection>
      </div>
    </main>
  );
}
