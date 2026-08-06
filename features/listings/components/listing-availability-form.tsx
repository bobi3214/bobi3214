"use client";
import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function ListingAvailabilityForm({
  listingId,
  initial,
}: {
  listingId: string;
  initial: {
    status: string;
    availableFrom: string | null;
    availableUntil: string | null;
  };
}) {
  const [value, setValue] = useState(initial);
  const [message, setMessage] = useState("");
  const input = "border-input bg-background rounded-xl border px-3 py-2.5";
  return (
    <form
      className="grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        try {
          await axios.patch(`/api/listings/${listingId}/availability`, value);
          setMessage("Availability saved.");
        } catch {
          setMessage("Availability could not be saved.");
        }
      }}
    >
      <h2 className="font-display text-2xl font-semibold">Availability</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1 text-sm">
          Status
          <select
            className={input}
            value={value.status}
            onChange={(event) =>
              setValue({ ...value, status: event.target.value })
            }
          >
            {[
              "ACCEPTING_GUESTS",
              "TEMPORARILY_UNAVAILABLE",
              "SEASONAL",
              "CLOSED",
            ].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Available from
          <input
            type="date"
            className={input}
            value={value.availableFrom ?? ""}
            onChange={(event) =>
              setValue({ ...value, availableFrom: event.target.value || null })
            }
          />
        </label>
        <label className="grid gap-1 text-sm">
          Available until
          <input
            type="date"
            className={input}
            value={value.availableUntil ?? ""}
            onChange={(event) =>
              setValue({ ...value, availableUntil: event.target.value || null })
            }
          />
        </label>
      </div>
      <div>
        <Button>Save availability</Button>
        {message && (
          <span className="ml-3 text-sm" role="status">
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
