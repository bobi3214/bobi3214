export type Sentiment = "POSITIVE" | "NEUTRAL" | "NEGATIVE";
const POSITIVE = new Set([
  "friendly",
  "warm",
  "clean",
  "helpful",
  "welcome",
  "comfortable",
  "beautiful",
  "excellent",
  "great",
  "amazing",
  "safe",
  "kind",
  "delicious",
  "knowledgeable",
  "peaceful",
]);
const NEGATIVE = new Set([
  "dirty",
  "rude",
  "unsafe",
  "noisy",
  "difficult",
  "poor",
  "bad",
  "uncomfortable",
  "cancelled",
  "late",
  "cold",
  "problem",
]);
const THEMES: Record<string, string[]> = {
  Hospitality: [
    "friendly",
    "warm",
    "helpful",
    "welcome",
    "kind",
    "hospitality",
  ],
  Cleanliness: ["clean", "dirty", "cleanliness"],
  "Local guidance": ["guide", "guidance", "knowledgeable", "trek"],
  Views: ["view", "views", "beautiful", "mountain"],
  Food: ["food", "meal", "delicious", "breakfast"],
  Comfort: ["comfortable", "uncomfortable", "bed", "cold"],
  Transport: ["transport", "bus", "taxi", "road"],
  Noise: ["noisy", "noise", "quiet", "peaceful"],
  Safety: ["safe", "unsafe", "security"],
  Location: ["location", "near", "far", "village"],
  Culture: ["culture", "cultural", "festival", "local"],
};
export function analyzeReview(comment: string | null, rating: number) {
  const tokens = (comment ?? "").toLowerCase().match(/[a-z]+/g) ?? [];
  let lexical = 0;
  tokens.forEach((word, index) => {
    const negated = tokens
      .slice(Math.max(0, index - 2), index)
      .some((x) => ["not", "no", "never"].includes(x));
    if (POSITIVE.has(word)) lexical += negated ? -1 : 1;
    if (NEGATIVE.has(word)) lexical += negated ? 1 : -1;
  });
  const textScore = tokens.length
    ? Math.max(-1, Math.min(1, lexical / Math.max(2, Math.sqrt(tokens.length))))
    : 0;
  const ratingScore = Math.max(-1, Math.min(1, (rating - 3) / 2));
  const contradiction = textScore * ratingScore < 0;
  const combined =
    (tokens.length ? textScore * 0.65 : 0) +
    ratingScore * (tokens.length ? 0.35 : 1);
  const score = Number((combined * (contradiction ? 0.55 : 1)).toFixed(3));
  const sentiment: Sentiment =
    score > 0.2 ? "POSITIVE" : score < -0.2 ? "NEGATIVE" : "NEUTRAL";
  const text = tokens.join(" ");
  const themes = Object.entries(THEMES)
    .filter(([, terms]) => terms.some((t) => text.includes(t)))
    .map(([theme]) => theme);
  return { score, sentiment, themes };
}
export function summarizeReviews(
  reviews: Array<{ overallRating: number; comment: string | null }>,
) {
  const analyzed = reviews.map((r) =>
    analyzeReview(r.comment, r.overallRating),
  );
  const counts = { POSITIVE: 0, NEUTRAL: 0, NEGATIVE: 0 };
  analyzed.forEach((a) => counts[a.sentiment]++);
  const themeCounts = new Map<string, number>();
  analyzed
    .flatMap((a) => a.themes)
    .forEach((t) => themeCounts.set(t, (themeCounts.get(t) ?? 0) + 1));
  const themes = [...themeCounts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));
  const sufficient = reviews.length >= 3;
  const summary = !sufficient
    ? null
    : `Across ${reviews.length} published reviews, guests most often describe ${
        themes
          .slice(0, 3)
          .map((t) => t.name.toLowerCase())
          .join(", ") || "their overall stay"
      }. Sentiment is ${counts.POSITIVE > counts.NEGATIVE ? "mostly positive" : counts.NEGATIVE > counts.POSITIVE ? "mixed with recurring concerns" : "mixed or neutral"}.`;
  return {
    reviewCount: reviews.length,
    sufficient,
    sentiment: counts,
    themes,
    summary,
  };
}
