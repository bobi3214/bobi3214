"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { profileUpdateSchema } from "../schemas/profile";
import { NEPAL_PROVINCES } from "../constants/profile";
type Values = z.input<typeof profileUpdateSchema>;
const fields = [
  ["displayName", "Display name"],
  ["username", "Username"],
  ["phone", "Phone (private by default)"],
  ["occupation", "Occupation"],
  ["education", "Education"],
  ["country", "Country"],
  ["district", "District"],
  ["municipality", "Municipality / rural municipality"],
  ["city", "City"],
  ["generalArea", "General area (kept private)"],
  ["timezone", "Time zone"],
  ["website", "Website"],
] as const;
export function ProfileEditForm({ defaults }: { defaults: Values }) {
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: defaults,
  });
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (isDirty) e.preventDefault();
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [isDirty]);
  return (
    <form
      className="grid gap-5"
      onSubmit={handleSubmit(async (v) => {
        setMessage("");
        try {
          await axios.patch("/api/profile", v);
          setMessage("Profile saved successfully.");
        } catch (e) {
          setMessage(
            axios.isAxiosError(e) && e.response?.status === 409
              ? "That username is already in use."
              : "Profile could not be saved.",
          );
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([name, label]) => (
          <label key={name} className="grid gap-1.5 text-sm font-medium">
            {label}
            <input
              {...register(name)}
              className="border-input bg-background rounded-xl border px-3 py-2.5"
            />
            {errors[name] && (
              <span className="text-destructive text-xs">
                {String(errors[name]?.message)}
              </span>
            )}
          </label>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Province
          <select
            {...register("province")}
            className="border-input bg-background rounded-xl border px-3 py-2.5"
          >
            <option value="">Select a province</option>
            {NEPAL_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Ward number (private)
          <input
            type="number"
            min="1"
            max="35"
            {...register("wardNumber", {
              setValueAs: (value) => (value === "" ? null : Number(value)),
            })}
            className="border-input bg-background rounded-xl border px-3 py-2.5"
          />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        Biography
        <textarea
          {...register("bio")}
          rows={5}
          className="border-input bg-background rounded-xl border px-3 py-2.5"
        />
        <span className="text-muted-foreground text-xs">
          Up to 600 characters.
        </span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Gender
          <select
            {...register("gender")}
            className="border-input bg-background rounded-xl border px-3 py-2.5"
          >
            <option value="">Prefer not to specify</option>
            {["FEMALE", "MALE", "NON_BINARY", "OTHER", "PREFER_NOT_TO_SAY"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Birth date
          <input
            type="date"
            {...register("birthDate")}
            className="border-input bg-background rounded-xl border px-3 py-2.5"
          />
        </label>
      </div>
      <div className="flex items-center gap-3">
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save profile"}
        </Button>
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
