export const RECOMMENDATION_WEIGHTS = {
  interests: 0.2,
  languages: 0.15,
  destination: 0.2,
  purpose: 0.1,
  amenities: 0.1,
  availability: 0.1,
  rating: 0.05,
  trust: 0.05,
  history: 0.05,
} as const;
export const MATCH_THRESHOLDS = [
  { min: 90, level: "EXCELLENT", label: "Excellent Match" },
  { min: 80, level: "GREAT", label: "Great Match" },
  { min: 70, level: "GOOD", label: "Good Match" },
  { min: 60, level: "FAIR", label: "Fair Match" },
  { min: 0, level: "OTHER", label: "Other Option" },
] as const;
export type ScoreFeatures = {
  interests: number;
  languages: number;
  destination: number;
  purpose: number;
  amenities: number;
  availability: number;
  rating: number;
  trust: number;
  history: number;
};
export const normalizeRatio = (matches: number, total: number) =>
  total <= 0 ? 0 : Math.min(1, Math.max(0, matches / total));
export function scoreFeatures(features: ScoreFeatures) {
  const raw = Object.entries(RECOMMENDATION_WEIGHTS).reduce(
    (sum, [key, weight]) =>
      sum +
      Math.min(1, Math.max(0, features[key as keyof ScoreFeatures])) * weight,
    0,
  );
  return Math.round(Math.min(100, Math.max(0, raw * 100)));
}
export function matchLevel(score: number) {
  return MATCH_THRESHOLDS.find((x) => score >= x.min)!;
}
export function overlap(a: string[], b: string[]) {
  const wanted = new Set(a.map((x) => x.toLowerCase()));
  return b.filter((x) => wanted.has(x.toLowerCase()));
}
