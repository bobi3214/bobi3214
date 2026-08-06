type CompletionProfile = {
  phone?: string | null;
  profilePhoto?: string | null;
  coverPhoto?: string | null;
  bio?: string | null;
  country?: string | null;
  province?: string | null;
  district?: string | null;
  city?: string | null;
  occupation?: string | null;
  education?: string | null;
  languages?: unknown[];
  interests?: unknown[];
  travelPreference?: unknown | null;
  hostPreference?: unknown | null;
  availability?: unknown | null;
  verifications?: unknown[];
  isHost?: boolean;
};

const items = [
  ["profilePhoto", "Add a profile photo", 12],
  ["coverPhoto", "Add a cover photo", 6],
  ["bio", "Write a biography", 12],
  ["location", "Add your province, district, and city", 12],
  ["occupation", "Add your occupation", 7],
  ["education", "Add your education", 5],
  ["languages", "Add at least one language", 12],
  ["interests", "Choose your interests", 10],
  ["travelPreference", "Set travel preferences", 12],
  ["availability", "Set your availability", 5],
  ["verification", "Complete one verification", 12],
] as const;

export function calculateProfileCompletion(profile: CompletionProfile) {
  const completed = (key: string) =>
    key === "location"
      ? Boolean(
          profile.province &&
          profile.district &&
          profile.city &&
          profile.country,
        )
      : key === "verification"
        ? Boolean(profile.verifications?.length)
        : Array.isArray(profile[key as keyof CompletionProfile])
          ? Boolean((profile[key as "languages"] as unknown[])?.length)
          : Boolean(profile[key as keyof CompletionProfile]);
  let score = 0;
  const missingItems: string[] = [];
  for (const [key, label, weight] of items) {
    if (completed(key)) score += weight;
    else missingItems.push(label);
  }
  if (profile.isHost) {
    if (profile.hostPreference) score = Math.min(100, score + 5);
    else missingItems.push("Set hosting preferences");
  }
  const completionPercentage = Math.min(100, score);
  return {
    score: completionPercentage,
    completionPercentage,
    missingItems,
    recommendedNextSteps: missingItems.slice(0, 3),
  };
}
