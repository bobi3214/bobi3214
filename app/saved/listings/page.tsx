import { requireVerifiedUser } from "@/lib/auth/current-user";
import { WishlistView } from "@/features/wishlist/components/wishlist-view";
export default async function Page() {
  await requireVerifiedUser("/saved/listings");
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-display mb-7 text-4xl font-semibold">
        Saved listings
      </h1>
      <WishlistView type="LISTING" />
    </main>
  );
}
