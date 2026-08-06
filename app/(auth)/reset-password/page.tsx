import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
import { ResetForm } from "@/features/auth/components/reset-form";
export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = (await searchParams).token ?? "";
  return (
    <AuthCard
      title="Choose a new password"
      description="Use a strong password you haven’t used before."
      footer={<AuthLink href="/login">Back to login</AuthLink>}
    >
      <ResetForm token={token} />
    </AuthCard>
  );
}
