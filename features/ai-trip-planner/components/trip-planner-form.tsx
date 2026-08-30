"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
type Result = {
  title: string;
  destination: string;
  days: Array<{
    day: number;
    date: string;
    title: string;
    activities: string[];
    suggestedListing: { slug: string; title: string } | null;
  }>;
  disclaimer: string;
  travelPlanId: string | null;
};
async function submit(body: Record<string, unknown>) {
  const r = await fetch("/api/ai/trip-planner", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message ?? "Unable to build plan");
  return j.data as Result;
}
export function TripPlannerForm() {
  const [destination, setDestination] = useState("Pokhara");
  const [startDate, setStart] = useState("");
  const [endDate, setEnd] = useState("");
  const [guests, setGuests] = useState(1);
  const [interests, setInterests] = useState<string[]>(["TREKKING", "CULTURE"]);
  const mutation = useMutation({ mutationFn: submit });
  const build = (save: boolean) =>
    mutation.mutate({
      destination,
      startDate,
      endDate,
      guests,
      travelPurpose: "TOURISM",
      interests,
      travelStyle: "BALANCED",
      save,
    });
  return (
    <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          build(false);
        }}
        className="border-border bg-card space-y-4 rounded-3xl border p-6"
      >
        <label className="grid gap-1">
          Destination
          <input
            className="border-border rounded-xl border px-3 py-2"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            maxLength={100}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1">
            Start date
            <input
              className="border-border rounded-xl border px-3 py-2"
              type="date"
              value={startDate}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label className="grid gap-1">
            End date
            <input
              className="border-border rounded-xl border px-3 py-2"
              type="date"
              value={endDate}
              onChange={(e) => setEnd(e.target.value)}
            />
          </label>
        </div>
        <label className="grid gap-1">
          Guests
          <input
            className="border-border rounded-xl border px-3 py-2"
            type="number"
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          />
        </label>
        <fieldset>
          <legend>Interests</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              "TREKKING",
              "CULTURE",
              "FOOD",
              "NATURE",
              "WELLNESS",
              "PHOTOGRAPHY",
              "VILLAGE_LIFE",
            ].map((x) => (
              <label
                key={x}
                className="border-border rounded-full border px-3 py-2 text-sm"
              >
                <input
                  className="mr-2"
                  type="checkbox"
                  checked={interests.includes(x)}
                  onChange={(e) =>
                    setInterests(
                      e.target.checked
                        ? [...interests, x]
                        : interests.filter((i) => i !== x),
                    )
                  }
                />
                {x.replaceAll("_", " ")}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          disabled={mutation.isPending}
          className="bg-primary text-primary-foreground rounded-full px-5 py-3 font-semibold"
        >
          {mutation.isPending
            ? "Building your Nepal travel plan..."
            : "Build suggested plan"}
        </button>
        {mutation.error && (
          <p role="alert" className="text-destructive">
            {mutation.error.message}
          </p>
        )}
      </form>
      <section aria-live="polite">
        {!mutation.data ? (
          <div className="bg-muted rounded-3xl p-8">
            Choose dates and interests. Every suggested Atithi stay will be
            checked against PostgreSQL.
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-semibold">
              {mutation.data.title}
            </h2>
            {mutation.data.days.map((d) => (
              <article
                key={d.day}
                className="border-border rounded-2xl border p-4"
              >
                <strong>
                  Day {d.day}: {d.title}
                </strong>
                <p className="text-muted-foreground text-sm">{d.date}</p>
                <ul className="mt-2 list-disc pl-5">
                  {d.activities.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                {d.suggestedListing && (
                  <Link
                    className="text-primary mt-2 inline-block"
                    href={`/listings/${d.suggestedListing.slug}`}
                  >
                    Suggested stay: {d.suggestedListing.title} →
                  </Link>
                )}
              </article>
            ))}
            <p className="text-muted-foreground text-sm">
              {mutation.data.disclaimer}
            </p>
            {mutation.data.travelPlanId ? (
              <Link
                className="text-primary font-semibold"
                href={`/travel-plans/${mutation.data.travelPlanId}`}
              >
                Open saved editable plan →
              </Link>
            ) : (
              <button
                className="border-border rounded-full border px-5 py-3"
                onClick={() => build(true)}
              >
                Save to Travel Plans
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
