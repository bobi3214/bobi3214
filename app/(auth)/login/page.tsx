import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
import { GoogleButton } from "@/features/auth/components/google-button";
import { LoginForm } from "@/features/auth/components/login-form";
import { safeRedirectPath } from "@/lib/security/safe-redirect";
import { serverEnv } from "@/lib/env/server";
import { clientEnv } from "@/lib/env/client";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  if (await auth()) redirect("/dashboard");
  const callbackUrl = safeRedirectPath(
    (await searchParams).callbackUrl,
    "/dashboard",
    clientEnv.NEXT_PUBLIC_APP_URL,
  );
  return (
    <AuthCard
      title="Welcome back"
      description="Log in to continue your Atithi journey."
      footer={
        <>
          New here? <AuthLink href="/register">Create an account</AuthLink>
        </>
      }
    >
      <LoginForm callbackUrl={callbackUrl} />
      {serverEnv.AUTH_GOOGLE_ID && serverEnv.AUTH_GOOGLE_SECRET && (
        <>
          <div className="my-4 text-center text-xs">OR</div>
          <GoogleButton callbackUrl={callbackUrl} />
        </>
      )}
      <p className="mt-4 text-center text-sm">
        <AuthLink href="/forgot-password">Forgot password?</AuthLink>
      </p>
    </AuthCard>
  );
}
