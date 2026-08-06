import { ProtectedPage } from "@/components/protected-page";
import { requireAdmin } from "@/lib/auth/current-user";
export default async function Page() {
  await requireAdmin();
  return (
    <ProtectedPage
      title="Administration"
      description="Role protection is active; admin features arrive later."
    />
  );
}
