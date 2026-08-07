"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { hostApplicationSubmitSchema } from "../schemas/host-application";

const fieldClass =
  "border-input bg-background w-full rounded-xl border px-3 py-2.5";
const hostTypes = [
  "FAMILY_HOME",
  "HOMESTAY",
  "VILLAGE_HOUSE",
  "APARTMENT",
  "GUEST_ROOM",
  "SHARED_ROOM",
  "FARM_STAY",
  "COMMUNITY_HOMESTAY",
  "TREKKING_LODGE",
] as const;

type FormInput = z.input<typeof hostApplicationSubmitSchema>;
type FormOutput = z.output<typeof hostApplicationSubmitSchema>;

export function HostApplicationForm({
  defaults,
}: {
  defaults?: Partial<FormInput>;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(hostApplicationSubmitSchema),
    defaultValues: {
      languagesSpoken: [],
      houseRulesAccepted: false,
      safetyAccepted: false,
      communityRulesAccepted: false,
      emergencyContactReady: false,
      ...defaults,
    },
  });
  async function submit(values: FormOutput) {
    setMessage("");
    const payload = values;
    const saved = await fetch("/api/host-application", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!saved.ok) {
      const body = await saved.json();
      setMessage(body.error?.message ?? "Could not save application");
      return;
    }
    const submitted = await fetch("/api/host-application/submit", {
      method: "POST",
    });
    if (!submitted.ok) {
      const body = await submitted.json();
      setMessage(body.error?.message ?? "Could not submit application");
      return;
    }
    router.push("/become-a-host/status");
    router.refresh();
  }
  const error = (name: keyof typeof errors) =>
    errors[name]?.message ? (
      <p className="text-destructive mt-1 text-xs">
        {String(errors[name]?.message)}
      </p>
    ) : null;
  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="border-border bg-card grid gap-6 rounded-3xl border p-6 sm:p-8"
    >
      <div>
        <label className="mb-2 block font-semibold" htmlFor="motivation">
          Why would you like to host?
        </label>
        <textarea
          id="motivation"
          rows={5}
          className={fieldClass}
          {...register("motivation")}
        />
        {error("motivation")}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {["province", "district", "municipality", "city"].map((name) => (
          <div key={name}>
            <label
              className="mb-2 block font-semibold capitalize"
              htmlFor={name}
            >
              {name === "city" ? "City / Village" : name}
            </label>
            <input
              id={name}
              className={fieldClass}
              {...register(name as "province")}
            />
            {error(name as "province")}
          </div>
        ))}
        <div>
          <label
            className="mb-2 block font-semibold"
            htmlFor="accommodationType"
          >
            Accommodation type
          </label>
          <select
            id="accommodationType"
            className={fieldClass}
            {...register("accommodationType")}
          >
            <option value="">Select a type</option>
            {hostTypes.map((type) => (
              <option key={type} value={type}>
                {type.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          {error("accommodationType")}
        </div>
        <div>
          <label className="mb-2 block font-semibold" htmlFor="maxGuests">
            Maximum guests
          </label>
          <input
            id="maxGuests"
            type="number"
            min="1"
            max="50"
            className={fieldClass}
            {...register("maxGuests", { valueAsNumber: true })}
          />
          {error("maxGuests")}
        </div>
      </div>
      <div>
        <label className="mb-2 block font-semibold" htmlFor="languagesSpoken">
          Languages spoken (comma-separated)
        </label>
        <input
          id="languagesSpoken"
          className={fieldClass}
          defaultValue={defaults?.languagesSpoken?.join(", ")}
          {...register("languagesSpoken", {
            setValueAs: (value) =>
              String(value)
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean),
          })}
        />
        {error("languagesSpoken")}
      </div>
      <div>
        <label className="mb-2 block font-semibold" htmlFor="hostingExperience">
          Hosting experience
        </label>
        <textarea
          id="hostingExperience"
          rows={4}
          className={fieldClass}
          {...register("hostingExperience")}
        />
        {error("hostingExperience")}
      </div>
      <div>
        <label className="mb-2 block font-semibold" htmlFor="availabilityNotes">
          Availability
        </label>
        <textarea
          id="availabilityNotes"
          rows={3}
          className={fieldClass}
          {...register("availabilityNotes")}
        />
        {error("availabilityNotes")}
      </div>
      <div className="grid gap-3">
        {[
          [
            "houseRulesAccepted",
            "I will publish and follow clear house rules.",
          ],
          ["safetyAccepted", "I accept Atithi's safety guidelines."],
          ["communityRulesAccepted", "I accept the community guidelines."],
          [
            "emergencyContactReady",
            "I have a reliable emergency contact plan.",
          ],
        ].map(([name, label]) => (
          <label
            key={name}
            className="flex items-start gap-3 rounded-xl border p-4"
          >
            <input
              type="checkbox"
              className="mt-1"
              {...register(name as "safetyAccepted")}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {message && (
        <p role="alert" className="text-destructive text-sm">
          {message}
        </p>
      )}
      <p className="text-muted-foreground text-sm">
        Submitting creates an application for backend review. It does not change
        your role.
      </p>
      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Submitting…" : "Submit host application"}
      </Button>
    </form>
  );
}
