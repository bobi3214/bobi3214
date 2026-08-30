import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-user";
import { privatePageMetadata } from "@/lib/seo";
export const metadata = privatePageMetadata;
const links = [
  ["/admin", "Overview"],
  ["/admin/users", "Users"],
  ["/admin/host-applications", "Host applications"],
  ["/admin/listings", "Listings"],
  ["/admin/reviews", "Reviews"],
  ["/admin/reports", "Reports"],
  ["/admin/trips", "Trips"],
  ["/admin/verifications", "Verifications"],
  ["/admin/analytics", "Analytics"],
  ["/admin/audit-log", "Audit log"],
];
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[230px_1fr]">
      <aside className="bg-card h-fit rounded-2xl border p-4">
        <p className="font-display mb-3 text-xl font-semibold">Atithi Admin</p>
        <nav className="grid gap-1">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="hover:bg-muted rounded-lg px-3 py-2 text-sm"
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
