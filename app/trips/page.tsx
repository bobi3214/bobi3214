import { ProtectedPage } from "@/components/protected-page";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/trips");
  return (
    <ProtectedPage
      title="Trips"
      description="Trip and booking workflows will be implemented later."
    />
  );
}
