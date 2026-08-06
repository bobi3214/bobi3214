export const MAX_INTERESTS = 16;
export const MAX_LANGUAGES = 12;
export const MAX_SOCIAL_LINKS = 7;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const COVER_MAX_BYTES = 10 * 1024 * 1024;

export const socialPlatforms = [
  "WEBSITE",
  "INSTAGRAM",
  "FACEBOOK",
  "LINKEDIN",
  "X",
  "YOUTUBE",
  "GITHUB",
] as const;
