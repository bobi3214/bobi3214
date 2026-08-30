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
  actions,
}: {
  name: string;
  username: string;
  avatar?: string | null;
  cover?: string | null;
  location?: string | null;
  role: string;
  verified?: boolean;
  actions?: React.ReactNode;
}) {
  const avatarUrl = avatar?.startsWith("avatars/")
    ? profileImageUrl(avatar)
    : avatar;
  const coverUrl = cover?.startsWith("covers/")
    ? profileImageUrl(cover)
    : cover;
  return (
    <section className="border-border bg-card overflow-hidden rounded-[2rem] border shadow-sm">
      <div className="relative h-52 sm:h-72">
        <Image
          src={coverUrl ?? "/images/homepage-hero.webp"}
          alt={
            coverUrl
              ? `${name}'s profile cover`
              : "Nepal mountain homestay landscape"
          }
          fill
          priority
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 1024px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
      </div>
      <div className="px-5 pb-7 sm:px-8">
        <div className="-mt-16 flex flex-col gap-5 sm:flex-row sm:items-end">
          <div className="border-card bg-secondary relative size-28 shrink-0 overflow-hidden rounded-full border-4 shadow-lg sm:size-32">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={`${name}'s avatar`}
                fill
                className="object-cover"
                sizes="128px"
              />
            ) : (
              <span className="grid size-full place-items-center text-3xl font-bold">
                {name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-semibold sm:text-4xl">
                  {name}
                </h1>
                {verified && (
                  <BadgeCheck
                    className="text-primary size-6"
                    aria-label="Has approved verification"
                  />
                )}
                <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
                  {role}
                </span>
              </div>
              <p className="text-muted-foreground mt-1">@{username}</p>
              {location && (
                <p className="text-muted-foreground mt-2 flex items-center gap-1 text-sm">
                  <MapPin className="size-4" />
                  {location}
                </p>
              )}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
