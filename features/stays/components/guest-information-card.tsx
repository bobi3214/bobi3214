import Link from "next/link";
import { BadgeCheck, Languages, MapPin } from "lucide-react";

export type GuestProfile = {
  id: string;
  name: string | null;
  username: string | null;
  profile: {
    bio: string | null;
    city: string | null;
    district: string | null;
    languages: { language: { name: string } }[];
    interests: { interest: { name: string } }[];
  } | null;
  verifications: { type: string }[];
  travelerTrips: { id: string }[];
};
export function GuestInformationCard({ traveler }: { traveler: GuestProfile }) {
  return (
    <section className="border-border bg-card rounded-2xl border p-5">
      <div className="flex items-center gap-2">
        <h3 className="font-display text-xl font-semibold">
          {traveler.name ?? traveler.username ?? "Traveler"}
        </h3>
        {traveler.verifications.length > 0 && (
          <BadgeCheck
            className="text-primary size-5"
            aria-label="Verified traveler"
          />
        )}
      </div>
      {traveler.username && (
        <Link className="text-primary text-sm" href={`/u/${traveler.username}`}>
          View traveler profile
        </Link>
      )}
      <p className="text-muted-foreground mt-3 text-sm">
        {traveler.profile?.bio ?? "No public introduction yet."}
      </p>
      <div className="text-muted-foreground mt-3 grid gap-2 text-sm">
        <span className="flex gap-2">
          <MapPin className="size-4" />
          {[traveler.profile?.city, traveler.profile?.district]
            .filter(Boolean)
            .join(", ") || "Nepal"}
        </span>
        <span className="flex gap-2">
          <Languages className="size-4" />
          {traveler.profile?.languages
            .map(({ language }) => language.name)
            .join(", ") || "Languages not listed"}
        </span>
        <span>{traveler.travelerTrips.length} previous completed trips</span>
      </div>
      {traveler.profile?.interests.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {traveler.profile.interests.map(({ interest }) => (
            <span
              key={interest.name}
              className="bg-muted rounded-full px-2 py-1 text-xs"
            >
              {interest.name}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}
