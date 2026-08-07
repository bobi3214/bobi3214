"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  notificationPreferenceSchema,
  type NotificationPreferenceInput,
} from "../schemas/notification";
const fields: [keyof NotificationPreferenceInput, string, string][] = [
  [
    "inAppEnabled",
    "In-app notifications",
    "Master switch for notification-center updates",
  ],
  [
    "stayRequestNotifications",
    "Stay requests",
    "Requests, approvals, declines, and cancellations",
  ],
  ["messageNotifications", "Messages", "New traveler and host messages"],
  ["tripNotifications", "Trips", "Upcoming, cancelled, and completed stays"],
  ["hostNotifications", "Host updates", "Host application decisions"],
  [
    "reviewNotifications",
    "Review reminders",
    "Reminders after completed stays",
  ],
  [
    "systemNotifications",
    "System alerts",
    "Verification, security, and important policy updates",
  ],
  [
    "emailEnabled",
    "Email notifications",
    "Master switch for selected email updates",
  ],
  [
    "emailStayRequests",
    "Email stay updates",
    "Important stay-request decisions",
  ],
  ["emailMessages", "Email new messages", "Optional message fallback"],
  ["emailTrips", "Email trip reminders", "Important upcoming-trip reminders"],
  [
    "emailHostUpdates",
    "Email host decisions",
    "Application approval and rejection",
  ],
  [
    "emailReviewReminders",
    "Email review reminders",
    "Completed-stay reminders",
  ],
];
export function NotificationPreferencesForm() {
  const [message, setMessage] = useState("");
  const query = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: async () => {
      const response = await fetch("/api/notification-preferences");
      if (!response.ok) throw new Error("Could not load preferences");
      return (await response.json()).data as NotificationPreferenceInput;
    },
  });
  if (query.isLoading)
    return <div className="bg-muted h-96 animate-pulse rounded-3xl" />;
  if (!query.data)
    return <p role="alert">Notification preferences could not be loaded.</p>;
  return (
    <PreferencesLoaded
      initial={query.data}
      message={message}
      setMessage={setMessage}
    />
  );
}
function PreferencesLoaded({
  initial,
  message,
  setMessage,
}: {
  initial: NotificationPreferenceInput;
  message: string;
  setMessage: (value: string) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<NotificationPreferenceInput>({
    resolver: zodResolver(notificationPreferenceSchema),
    defaultValues: initial,
  });
  async function submit(values: NotificationPreferenceInput) {
    setMessage("");
    const response = await fetch("/api/notification-preferences", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    setMessage(
      response.ok ? "Preferences saved." : "Preferences could not be saved.",
    );
  }
  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-7">
      <section className="border-border bg-card rounded-3xl border p-6">
        <h2 className="font-display text-2xl font-semibold">
          Notification channels
        </h2>
        <div className="mt-5 grid gap-3">
          {fields.map(([name, label, description]) => (
            <label
              key={name}
              className="flex items-start justify-between gap-4 rounded-2xl border p-4"
            >
              <span>
                <strong className="block">{label}</strong>
                <small className="text-muted-foreground">{description}</small>
              </span>
              <input
                type="checkbox"
                className="mt-1 size-5"
                {...register(name)}
              />
            </label>
          ))}
        </div>
      </section>
      {Object.keys(errors).length > 0 && (
        <p className="text-destructive" role="alert">
          Please review the preference selections.
        </p>
      )}
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving…" : "Save notification preferences"}
      </Button>
    </form>
  );
}
