import { ProtectedPage } from "@/components/protected-page";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/messages");
  return (
    <ProtectedPage
      title="Messages"
      description="Messaging will be implemented in a later phase."
    />
  );
}
