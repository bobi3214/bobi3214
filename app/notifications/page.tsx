import { ProtectedPage } from "@/components/protected-page";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/notifications");
  return (
    <ProtectedPage
      title="Notifications"
      description="Notification features will be implemented later."
    />
  );
}
