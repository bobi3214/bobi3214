import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
export default function AuthErrorPage() {
  return (
    <AuthCard
      title="We couldn’t sign you in"
      description="Your account may be restricted, unverified, or the provider request was declined."
      footer={<AuthLink href="/login">Try again</AuthLink>}
    >
      <p className="text-sm">
        If the problem continues, contact Atithi support.
      </p>
    </AuthCard>
  );
}
