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
  "TIKTOK",
  "TRAVEL_BLOG",
] as const;

export const NEPAL_PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
] as const;

export const NEPAL_MAJOR_LOCATIONS = [
  "Kathmandu",
  "Pokhara",
  "Lalitpur",
  "Bhaktapur",
  "Bharatpur",
  "Chitwan",
  "Butwal",
  "Dharan",
  "Biratnagar",
  "Janakpur",
  "Hetauda",
  "Nepalgunj",
  "Dhangadhi",
  "Birgunj",
  "Bandipur",
  "Gorkha",
  "Ilam",
  "Lumbini",
  "Jomsom",
  "Namche Bazaar",
  "Lukla",
  "Tansen",
  "Nagarkot",
] as const;

export const NEPAL_TIMEZONE = "Asia/Kathmandu";
export const DEFAULT_COUNTRY = "Nepal";
