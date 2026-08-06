import { ProtectedPage } from "@/components/protected-page";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/settings");
  return (
    <ProtectedPage
      title="Settings"
      description="Account settings will be implemented in a later phase."
    />
  );
}
