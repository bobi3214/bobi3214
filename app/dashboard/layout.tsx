import { privatePageMetadata } from "@/lib/seo";
import Link from "next/link";
export const metadata = privatePageMetadata;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="border-border border-b" aria-label="Dashboard">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-3 text-sm font-semibold">
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard"
          >
            Overview
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard/requests"
          >
            Requests
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard/trips"
          >
            Trips
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard/trips/upcoming"
          >
            Upcoming
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard/trips/past"
          >
            Past
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard/trips/cancelled"
          >
            Cancelled
          </Link>{" "}
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/dashboard/reviews"
          >
            Reviews
          </Link>{" "}
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/wishlist"
          >
            Saved
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/travel-plans"
          >
            Plans
          </Link>
          <Link
            className="hover:bg-muted rounded-full px-3 py-2"
            href="/travel-history"
          >
            History
          </Link>
        </div>
      </nav>
      {children}
    </>
  );
}
