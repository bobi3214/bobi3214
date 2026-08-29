"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function ReviewForm({
  tripId,
  categories,
}: {
  tripId: string;
  categories: readonly string[];
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [ratings, setRatings] = useState<Record<string, number>>(
    Object.fromEntries(categories.map((x) => [x, 5])),
  );
  const [comment, setComment] = useState("");
  const [privateFeedback, setPrivateFeedback] = useState("");
  const [recommend, setRecommend] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        tripId,
        overallRating: rating,
        ratings: categories.map((category) => ({
          category,
          rating: ratings[category],
        })),
        comment,
        privateFeedback,
        recommend,
      }),
    });
    const body = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(body.error?.message ?? "Unable to publish review");
      return;
    }
    router.push(`/reviews/${body.data.id}`);
    router.refresh();
  }
  return (
    <form onSubmit={submit} className="grid gap-5">
      <label className="grid gap-2 font-semibold">
        Overall rating
        <select
          className="border-border rounded-xl border p-3"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((x) => (
            <option key={x} value={x}>
              {x} / 5
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <label key={category} className="grid gap-2 text-sm font-semibold">
            {category.replaceAll("_", " ")}
            <select
              className="border-border rounded-xl border p-3"
              value={ratings[category]}
              onChange={(e) =>
                setRatings({ ...ratings, [category]: Number(e.target.value) })
              }
            >
              {[5, 4, 3, 2, 1].map((x) => (
                <option key={x} value={x}>
                  {x} / 5
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <label className="grid gap-2 font-semibold">
        Public review
        <textarea
          required
          minLength={10}
          maxLength={3000}
          rows={7}
          className="border-border rounded-xl border p-3"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <span className="text-muted-foreground text-xs">
          10–3000 characters. This appears publicly.
        </span>
      </label>
      <label className="grid gap-2 font-semibold">
        Private feedback (optional)
        <textarea
          maxLength={2000}
          rows={4}
          className="border-border rounded-xl border p-3"
          value={privateFeedback}
          onChange={(e) => setPrivateFeedback(e.target.value)}
        />
        <span className="text-muted-foreground text-xs">
          Never shown on public review pages.
        </span>
      </label>
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={recommend}
          onChange={(e) => setRecommend(e.target.checked)}
        />{" "}
        I would recommend this member
      </label>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className="bg-primary text-primary-foreground w-fit rounded-full px-6 py-3 font-semibold"
      >
        {pending ? "Publishing…" : "Publish verified-stay review"}
      </button>
    </form>
  );
}
