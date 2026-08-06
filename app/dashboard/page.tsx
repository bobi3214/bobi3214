import { ProtectedPage } from "@/components/protected-page";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/dashboard");
  return (
    <ProtectedPage
      title="Dashboard"
      description="Your Atithi account overview. Business features arrive in later phases."
    />
  );
}
