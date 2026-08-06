import Image from "next/image";
import { BadgeCheck, MapPin } from "lucide-react";
import { profileImageUrl } from "@/lib/storage/local";
export function ProfileHeader({
  name,
  username,
  avatar,
  cover,
  location,
  role,
  verified = false,
}: {
  name: string;
  username: string;
  avatar?: string | null;
  cover?: string | null;
  location?: string | null;
  role: string;
  verified?: boolean;
}) {
  const avatarUrl = avatar?.startsWith("avatars/")
    ? profileImageUrl(avatar)
    : avatar;
  const coverUrl = cover?.startsWith("covers/")
    ? profileImageUrl(cover)
    : cover;
  return (
    <div className="border-border bg-card overflow-hidden rounded-3xl border shadow-sm">
      <div className="bg-primary/10 relative h-44 sm:h-56">
        {coverUrl && (
          <Image
            src={coverUrl}
            alt="Profile cover"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 900px"
          />
        )}
      </div>
      <div className="px-6 pb-6">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="border-card bg-secondary relative size-24 overflow-hidden rounded-full border-4">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={`${name}'s avatar`}
                fill
                className="object-cover"
                sizes="96px"
              />
            ) : (
              <span className="grid size-full place-items-center text-2xl font-bold">
                {name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-semibold">{name}</h1>
              {verified && (
                <BadgeCheck
                  className="text-primary size-5"
                  aria-label="Has approved verification"
                />
              )}
              <span className="bg-secondary rounded-full px-2.5 py-1 text-xs font-semibold">
                {role}
              </span>
            </div>
            <p className="text-muted-foreground">@{username}</p>
            {location && (
              <p className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
                <MapPin className="size-4" />
                {location}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
