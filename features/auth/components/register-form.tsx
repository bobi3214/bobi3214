"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { registrationSchema } from "@/lib/validation/auth";
import { AuthInput } from "./auth-input";
import { PasswordInput } from "./password-input";

type Values = z.input<typeof registrationSchema>;
export function RegisterForm() {
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(registrationSchema) });
  const submit = async (values: Values) => {
    setMessage("");
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const result: {
      success: boolean;
      data?: { message: string };
      error?: { message: string };
    } = await response.json();
    setMessage(
      result.success
        ? (result.data?.message ?? "Check your email.")
        : (result.error?.message ?? "Registration failed."),
    );
  };
  return (
    <form className="space-y-4" onSubmit={handleSubmit(submit)}>
      <AuthInput
        label="Name"
        autoComplete="name"
        {...register("name")}
        error={errors.name?.message}
      />
      <AuthInput
        label="Username"
        autoComplete="username"
        {...register("username")}
        error={errors.username?.message}
      />
      <AuthInput
        label="Email"
        type="email"
        autoComplete="email"
        {...register("email")}
        error={errors.email?.message}
      />
      <PasswordInput
        label="Password"
        autoComplete="new-password"
        {...register("password")}
        error={errors.password?.message}
      />
      <PasswordInput
        label="Confirm password"
        autoComplete="new-password"
        {...register("passwordConfirmation")}
        error={errors.passwordConfirmation?.message}
      />
      <label className="flex gap-2 text-sm">
        <input type="checkbox" {...register("acceptTerms")} /> I accept the
        <Link className="underline" href="/terms">
          Terms
        </Link>{" "}
        and{" "}
        <Link className="underline" href="/privacy">
          Privacy Policy
        </Link>
        .
      </label>
      {errors.acceptTerms && (
        <p className="text-destructive text-xs">{errors.acceptTerms.message}</p>
      )}
      {message && (
        <p className="text-sm" role="status">
          {message}
        </p>
      )}
      <Button className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
