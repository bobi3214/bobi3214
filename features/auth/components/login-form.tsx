"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { loginSchema } from "@/lib/validation/auth";
import { AuthInput } from "./auth-input";
import { PasswordInput } from "./password-input";

type Values = z.input<typeof loginSchema>;
export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(loginSchema) });
  const submit = async (values: Values) => {
    setMessage("");
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    if (result?.error)
      setMessage(
        "Invalid email or password, or the account is not yet verified.",
      );
    else window.location.assign(callbackUrl);
  };
  return (
    <form className="space-y-4" onSubmit={handleSubmit(submit)}>
      <AuthInput
        label="Email"
        type="email"
        autoComplete="email"
        {...register("email")}
        error={errors.email?.message}
      />
      <PasswordInput
        label="Password"
        autoComplete="current-password"
        {...register("password")}
        error={errors.password?.message}
      />
      {message && (
        <p className="text-destructive text-sm" role="alert">
          {message}
        </p>
      )}
      <Button className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
