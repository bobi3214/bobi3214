import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
import { EmailActionForm } from "@/features/auth/components/email-action-form";
import { VerifyToken } from "@/features/auth/components/verify-token";
export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = (await searchParams).token ?? "";
  return (
    <AuthCard
      title="Verify your email"
      description="Verification links expire after 24 hours."
      footer={<AuthLink href="/login">Go to login</AuthLink>}
    >
      <VerifyToken token={token} />
      <EmailActionForm
        endpoint="/api/resend-verification"
        button="Resend verification"
      />
    </AuthCard>
  );
}
