import { AuthCard, AuthLink } from "@/features/auth/components/auth-card";
import { GoogleButton } from "@/features/auth/components/google-button";
import { RegisterForm } from "@/features/auth/components/register-form";
import { serverEnv } from "@/lib/env/server";

export default async function RegisterPage() {
  if (await auth()) redirect("/dashboard");
  return (
    <AuthCard
      title="Join Atithi"
      description="Create your traveler account and verify your email."
      footer={
        <>
          Already a member? <AuthLink href="/login">Log in</AuthLink>
        </>
      }
    >
      <RegisterForm />
      {serverEnv.AUTH_GOOGLE_ID && serverEnv.AUTH_GOOGLE_SECRET && (
        <>
          <div className="my-4 text-center text-xs">OR</div>
          <GoogleButton />
        </>
      )}
    </AuthCard>
  );
}
import { redirect } from "next/navigation";
import { auth } from "@/auth";
