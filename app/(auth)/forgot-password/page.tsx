import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
import { EmailActionForm } from "@/features/auth/components/email-action-form";
export default function ForgotPage() {
  return (
    <AuthCard
      title="Reset your password"
      description="We’ll send a time-limited reset link if the account supports password login."
      footer={<AuthLink href="/login">Back to login</AuthLink>}
    >
      <EmailActionForm
        endpoint="/api/forgot-password"
        button="Send reset link"
      />
    </AuthCard>
  );
}
