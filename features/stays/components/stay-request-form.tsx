"use client";
import { useMutation } from "@tanstack/react-query";
import { CalendarDays, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TripPurpose } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";

const field = "border-border bg-background rounded-xl border px-3 py-2.5";
type FormValue = {
  arrivalDate: string;
  departureDate: string;
  guestCount: number;
  introduction: string;
  purpose: TripPurpose;
  expectedArrivalTime: string;
  travelerNotes: string;
};
export function StayRequestForm({
  listingId,
  maximumGuests,
  requestId,
  initial,
}: {
  listingId: string;
  maximumGuests: number;
  requestId?: string;
  initial?: FormValue;
}) {
  const router = useRouter();
  const [value, setValue] = useState<FormValue>(
    initial ?? {
      arrivalDate: "",
      departureDate: "",
      guestCount: 1,
      introduction: "",
      purpose: TripPurpose.CULTURAL_EXCHANGE,
      expectedArrivalTime: "",
      travelerNotes: "",
    },
  );
  const mutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(
        requestId ? `/api/stay-requests/${requestId}` : "/api/stay-requests",
        {
          method: requestId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestId ? value : { listingId, ...value }),
        },
      );
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.error?.message ?? "Request could not be saved");
      return payload.data;
    },
    onSuccess: () => {
      router.push("/dashboard/requests/sent");
      router.refresh();
    },
  });
  const set = (key: string, next: string | number) =>
    setValue((current) => ({ ...current, [key]: next }));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate();
      }}
      className="border-border bg-card grid gap-5 rounded-3xl border p-6"
    >
      <div>
        <h1 className="font-display text-3xl font-semibold">
          {requestId ? "Edit stay request" : "Request a stay"}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Introduce yourself to your host. This is a request, not an instant
          booking.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium">
          Arrival
          <input
            required
            type="date"
            min={new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)}
            className={field}
            value={value.arrivalDate}
            onChange={(event) => set("arrivalDate", event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Departure
          <input
            required
            type="date"
            className={field}
            value={value.departureDate}
            onChange={(event) => set("departureDate", event.target.value)}
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium">
        Guests
        <input
          required
          type="number"
          min="1"
          max={maximumGuests}
          className={field}
          value={value.guestCount}
          onChange={(event) => set("guestCount", Number(event.target.value))}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Purpose of visit
        <select
          className={field}
          value={value.purpose}
          onChange={(event) => set("purpose", event.target.value)}
        >
          {Object.values(TripPurpose).map((purpose) => (
            <option key={purpose} value={purpose}>
              {purpose.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Introduction
        <textarea
          required
          minLength={40}
          maxLength={3000}
          rows={7}
          className={field}
          placeholder="Tell your host who you are, why you are visiting, and what you hope to share…"
          value={value.introduction}
          onChange={(event) => set("introduction", event.target.value)}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Expected arrival time
        <input
          maxLength={80}
          className={field}
          placeholder="Around 3 PM"
          value={value.expectedArrivalTime}
          onChange={(event) => set("expectedArrivalTime", event.target.value)}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Optional notes
        <textarea
          maxLength={1500}
          rows={3}
          className={field}
          value={value.travelerNotes}
          onChange={(event) => set("travelerNotes", event.target.value)}
        />
      </label>
      {mutation.error && (
        <p className="text-sm text-red-700 dark:text-red-300" role="alert">
          {mutation.error.message}
        </p>
      )}
      <Button disabled={mutation.isPending}>
        <Send className="size-4" />
        {mutation.isPending
          ? "Saving…"
          : requestId
            ? "Save pending request"
            : "Send stay request"}
      </Button>
      <p className="text-muted-foreground flex items-center gap-2 text-xs">
        <CalendarDays className="size-4" />
        The host will review your profile and dates before approving.
      </p>
    </form>
  );
}
