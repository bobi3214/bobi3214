export function assertNotSelf(actorId: string, targetId: string) {
  if (actorId === targetId)
    throw new Error("Administrators cannot moderate their own account.");
}
export const listingStatusFor = {
  HIDE: "UNDER_REVIEW",
  RESTORE: "PUBLISHED",
  REMOVE: "REJECTED",
} as const;
export const reviewVisibilityFor = {
  HIDE: "HIDDEN",
  RESTORE: "PUBLISHED",
  REMOVE: "REMOVED",
} as const;
export const reportStatusFor = {
  UNDER_REVIEW: "UNDER_REVIEW",
  RESOLVE: "RESOLVED",
  DISMISS: "DISMISSED",
} as const;
