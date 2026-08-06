import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
import { getAuthErrorPresentation } from "@/features/auth/services/auth-error";

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const presentation = getAuthErrorPresentation((await searchParams).error);
  return (
    <AuthCard
      title={presentation.title}
      description={presentation.description}
      footer={<AuthLink href="/login">Try again</AuthLink>}
    >
      <p className="text-sm">{presentation.help}</p>
    </AuthCard>
  );
}
