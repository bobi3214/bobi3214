import { requireVerifiedUser } from "@/lib/auth/current-user";
import { WishlistView } from "@/features/wishlist/components/wishlist-view";
export default async function Page() {
  await requireVerifiedUser("/wishlist");
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">Wishlist</h1>
      <p className="text-muted-foreground mt-2 mb-7">
        Your private saved hosts and listings.
      </p>
      <WishlistView />
    </main>
  );
}
