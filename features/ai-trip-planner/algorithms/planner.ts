import type { TripPlannerInput } from "../schemas/trip-planner";
export type PlannerListing = {
  id: string;
  slug: string;
  title: string;
  city: string;
  province: string | null;
};
const ACTIVITIES: Record<string, string[]> = {
  TREKKING: [
    "Take a locally appropriate walk or trek after checking current route conditions",
    "Ask your host about responsible trail practices",
  ],
  CULTURE: [
    "Visit a local heritage or community space",
    "Learn a local custom through respectful conversation",
  ],
  FOOD: [
    "Try a locally available meal",
    "Ask about regional ingredients and food traditions",
  ],
  NATURE: [
    "Spend time in a public natural area",
    "Photograph landscapes without disturbing wildlife",
  ],
  WELLNESS: [
    "Plan a quiet morning and rest period",
    "Choose a gentle local activity",
  ],
  PHOTOGRAPHY: [
    "Explore public viewpoints in suitable daylight",
    "Ask permission before photographing people",
  ],
  VILLAGE_LIFE: [
    "Explore the community respectfully",
    "Support a local shop or craftsperson",
  ],
};
export function buildItinerary(
  input: TripPlannerInput,
  listings: PlannerListing[],
) {
  const start = new Date(`${input.startDate}T00:00:00Z`);
  const days =
    Math.floor((Date.parse(input.endDate) - start.getTime()) / 86400000) + 1;
  const chosen = input.interests.length
    ? input.interests
    : ["CULTURE", "NATURE"];
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + i);
    const interest = chosen[i % chosen.length];
    const stay = listings[i % Math.max(1, listings.length)] ?? null;
    return {
      day: i + 1,
      date: date.toISOString().slice(0, 10),
      title:
        i === 0
          ? `Arrive and settle in ${input.destination}`
          : i === days - 1
            ? `Final day in ${input.destination}`
            : `Explore ${input.destination}: ${interest.toLowerCase().replaceAll("_", " ")}`,
      activities: ACTIVITIES[interest],
      suggestedListing: stay,
    };
  });
}
