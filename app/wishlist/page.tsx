import { ProtectedPage } from "@/components/protected-page";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/wishlist");
  return (
    <ProtectedPage
      title="Wishlist"
      description="Saved listings will be implemented later."
    />
  );
}
