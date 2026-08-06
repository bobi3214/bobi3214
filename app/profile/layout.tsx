import { privatePageMetadata } from "@/lib/seo";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { ProfileNav } from "@/features/profiles/components/profile-nav";
export const metadata = privatePageMetadata;
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireVerifiedUser("/profile");
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <ProfileNav />
      {children}
    </div>
  );
}
