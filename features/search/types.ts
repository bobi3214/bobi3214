export type SearchListing = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  type: string;
  province: string | null;
  district: string | null;
  municipality: string | null;
  city: string;
  generalArea: string | null;
  region: string | null;
  tourismTags: string[];
  maximumGuests: number;
  bedrooms: number | null;
  beds: number | null;
  bathrooms: number | null;
  womenFriendly: boolean;
  familyFriendly: boolean;
  trekkingGuideAvailable: boolean;
  localGuideAvailable: boolean;
  availabilityStatus: string;
  publishedAt: string | null;
  viewCount: number;
  photo: { url: string; altText: string | null } | null;
  amenities: { name: string; slug: string }[];
  languages: { name: string; code: string }[];
  host: {
    name: string | null;
    username: string | null;
    avatar: string | null;
    verified: boolean;
  };
  rating: number | null;
  reviewCount: number;
  approximateCoordinates: { latitude: number; longitude: number } | null;
  distanceKm: number | null;
};

export type SearchResponse = {
  items: SearchListing[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    pages: number;
    hasMore: boolean;
  };
};
