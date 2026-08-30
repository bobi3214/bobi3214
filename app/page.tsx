import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  UsersRound,
} from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { ListingCard } from "@/features/listings/components/listing-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const destinationDetails: Record<
  string,
  { region: string; description: string }
> = {
  Pokhara: {
    region: "Gandaki Province",
    description: "Lakes, mountains and welcoming local stays",
  },
  Kathmandu: {
    region: "Bagmati Province",
    description: "Living heritage, food and neighborhood culture",
  },
  Ghandruk: {
    region: "Annapurna region",
    description: "Stone villages and Himalayan walking trails",
  },
  Bandipur: {
    region: "Gandaki Province",
    description: "Hilltop heritage and slow village life",
  },
  Chitwan: {
    region: "Bagmati Province",
    description: "Community stays near Nepal's southern forests",
  },
  Lumbini: {
    region: "Lumbini Province",
    description: "Sacred history and peaceful local journeys",
  },
  "Namche Bazaar": {
    region: "Koshi Province",
    description: "Mountain communities in the Khumbu",
  },
  Mustang: {
    region: "Gandaki Province",
    description: "High-desert landscapes and ancient culture",
  },
};

export default async function HomePage() {
  const [listings, reviews] = await Promise.all([
    prisma.listing.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        availabilityStatus: { notIn: ["CLOSED", "TEMPORARILY_UNAVAILABLE"] },
        host: { status: "ACTIVE", deletedAt: null },
      },
      take: 8,
      orderBy: [
        { averageRating: "desc" },
        { reviewCount: "desc" },
        { publishedAt: "desc" },
      ],
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        type: true,
        city: true,
        district: true,
        province: true,
        maximumGuests: true,
        availabilityStatus: true,
        averageRating: true,
        reviewCount: true,
        photos: {
          take: 1,
          orderBy: { sortOrder: "asc" },
          select: { url: true, altText: true },
        },
        host: {
          select: {
            name: true,
            username: true,
            image: true,
            profile: { select: { profilePhoto: true } },
            verifications: {
              where: { status: "APPROVED" },
              take: 1,
              select: { id: true },
            },
          },
        },
      },
    }),
    prisma.review.findMany({
      where: {
        visibility: "PUBLISHED",
        deletedAt: null,
        trip: { status: "COMPLETED" },
        comment: { not: null },
      },
      take: 3,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        comment: true,
        overallRating: true,
        reviewer: { select: { name: true } },
        listing: { select: { city: true } },
      },
    }),
  ]);
  const destinationPhotos = new Map(listings.map((l) => [l.city, l.photos[0]]));
  return (
    <>
      <section className="relative isolate min-h-[620px] overflow-hidden text-white sm:min-h-[700px] lg:min-h-[760px]">
        <Image
          src="/images/homepage-hero.webp"
          alt="A Nepali host serving tea to travelers at a mountain homestay near Pokhara"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[64%_center] sm:object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/45 to-black/10 dark:from-black/85" />
        <div className="mx-auto flex min-h-[620px] max-w-7xl items-center px-4 py-20 sm:min-h-[700px] sm:px-6 lg:min-h-[760px] lg:px-8">
          <div className="w-full max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-sm font-semibold backdrop-blur-md">
              <Sparkles className="size-4 text-amber-300" /> Nepal, through the
              people who call it home
            </p>
            <h1 className="font-display max-w-3xl text-5xl leading-[.98] font-semibold tracking-[-.045em] sm:text-6xl lg:text-7xl">
              Discover Nepal through local hospitality.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85 sm:text-xl">
              Stay with trusted local hosts, experience authentic communities,
              and travel beyond ordinary hotels.
            </p>
            <form
              action="/explore"
              className="mt-9 grid gap-3 rounded-3xl border border-white/30 bg-white/95 p-3 text-slate-900 shadow-2xl backdrop-blur-xl sm:grid-cols-[1.4fr_.8fr_.8fr_auto] sm:rounded-full sm:p-2"
            >
              <label className="flex min-w-0 items-center gap-3 px-3">
                <MapPin className="size-5 shrink-0 text-rose-700" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold">Destination</span>
                  <input
                    name="city"
                    aria-label="Destination"
                    placeholder="Pokhara, Kathmandu..."
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                  />
                </span>
              </label>
              <label className="flex items-center gap-3 border-slate-200 px-3 sm:border-l">
                <CalendarDays className="size-5 shrink-0 text-rose-700" />
                <span>
                  <span className="block text-xs font-bold">Arrival</span>
                  <input
                    name="startDate"
                    type="date"
                    aria-label="Arrival date"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </span>
              </label>
              <label className="flex items-center gap-3 border-slate-200 px-3 sm:border-l">
                <Users className="size-5 shrink-0 text-rose-700" />
                <span>
                  <span className="block text-xs font-bold">Guests</span>
                  <input
                    name="guests"
                    type="number"
                    min="1"
                    max="30"
                    defaultValue="1"
                    aria-label="Number of guests"
                    className="w-20 bg-transparent text-sm outline-none"
                  />
                </span>
              </label>
              <button className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose-700 px-6 font-semibold text-white transition hover:bg-rose-800 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
                <Search className="size-4" /> Search stays
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/explore"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-white text-slate-900 hover:bg-white/90",
                )}
              >
                Explore Nepal <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/become-a-host"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "border-white/60 bg-black/15 text-white hover:bg-white hover:text-slate-900",
                )}
              >
                Become a host
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            eyebrow="Explore Nepal"
            title="Places that stay with you"
            copy="From old city courtyards to Himalayan villages, begin with a place and meet the people who make it memorable."
          />
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {Object.entries(destinationDetails).map(([city, detail], index) => {
              const photo = destinationPhotos.get(city);
              return (
                <Link
                  key={city}
                  href={`/explore?city=${encodeURIComponent(city)}`}
                  className={`group relative min-h-64 overflow-hidden rounded-3xl shadow-sm ${index === 0 || index === 5 ? "md:col-span-2" : ""}`}
                >
                  <Image
                    src={photo?.url ?? "/images/homepage-hero.webp"}
                    alt={photo?.altText ?? `${city}, Nepal travel landscape`}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <h3 className="font-display text-2xl font-semibold">
                      {city}
                    </h3>
                    <p className="text-xs font-semibold text-white/70">
                      {detail.region}
                    </p>
                    <p className="mt-2 hidden text-sm text-white/85 sm:block">
                      {detail.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-card px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between gap-5">
            <SectionTitle
              eyebrow="Stay differently"
              title="Welcoming stays across Nepal"
              copy="Real published Atithi homes, ordered by public quality and availability."
            />
            <Link
              href="/listings"
              className="text-primary hidden items-center gap-2 font-semibold sm:flex"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.slice(0, 4).map((l) => (
              <ListingCard
                key={l.id}
                listing={{
                  ...l,
                  rating: l.averageRating?.toNumber() ?? null,
                  photo: l.photos[0] ?? null,
                  host: {
                    name: l.host.name,
                    username: l.host.username,
                    avatar: l.host.profile?.profilePhoto ?? l.host.image,
                    verified: l.host.verifications.length > 0,
                  },
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            eyebrow="Simple by design"
            title="A thoughtful stay in three steps"
            align="center"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [
                Search,
                "Find a local stay",
                "Explore real published homes by place, language and travel needs.",
              ],
              [
                MessageCircle,
                "Send a thoughtful request",
                "Introduce yourself, share your plans and agree on expectations.",
              ],
              [
                HeartHandshake,
                "Experience Nepal locally",
                "Stay respectfully, exchange cultures and leave an honest review.",
              ],
            ].map(([Icon, title, copy], i) => {
              const I = Icon as typeof Search;
              return (
                <article
                  key={String(title)}
                  className="border-border bg-card rounded-3xl border p-7 shadow-sm"
                >
                  <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-2xl">
                    <I className="size-6" />
                  </span>
                  <p className="text-primary mt-6 text-xs font-bold">
                    0{i + 1}
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold">
                    {String(title)}
                  </h3>
                  <p className="text-muted-foreground mt-3 leading-7">
                    {String(copy)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-secondary text-secondary-foreground px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            eyebrow="Travel with confidence"
            title="Trust is part of the journey"
            copy="Atithi combines real account controls with clear community signals—without making promises the platform cannot prove."
            light
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [
                BadgeCheck,
                "Approved hosts",
                "Host access follows an application and approval workflow.",
              ],
              [
                ShieldCheck,
                "Profile verification",
                "Approved verification signals are displayed when they exist.",
              ],
              [
                MessageCircle,
                "Secure messaging",
                "Keep early conversations inside Atithi.",
              ],
              [
                UsersRound,
                "Community reviews",
                "Published reviews come from completed-trip workflows.",
              ],
            ].map(([Icon, title, copy]) => {
              const I = Icon as typeof Search;
              return (
                <article
                  key={String(title)}
                  className="rounded-3xl border border-white/15 bg-white/5 p-6"
                >
                  <I className="size-6 text-amber-300" />
                  <h3 className="mt-5 text-lg font-semibold">
                    {String(title)}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-white/65">
                    {String(copy)}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
        <div className="relative mx-auto min-h-[480px] max-w-7xl overflow-hidden rounded-[2rem] text-white shadow-xl">
          <Image
            src="/images/become-host-banner.webp"
            alt="A Nepali host family sharing tea with a traveler at their village home"
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/70" />
          <div className="relative ml-auto flex min-h-[480px] max-w-xl flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="text-sm font-bold tracking-[.18em] text-amber-300 uppercase">
              Open your door
            </p>
            <h2 className="font-display mt-4 text-4xl font-semibold sm:text-5xl">
              Share your home. Share Nepal.
            </h2>
            <p className="mt-5 text-lg leading-8 text-white/80">
              Meet travelers, exchange cultures, and become part of a community
              built around genuine hospitality.
            </p>
            <Link
              href="/become-a-host"
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-7 w-fit bg-white text-slate-900 hover:bg-white/90",
              )}
            >
              Discover hosting <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="bg-card px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionTitle
              eyebrow="Verified-stay reviews"
              title="Stories travelers brought home"
              copy="Recent published feedback linked to completed Atithi trips."
            />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {reviews.map((r) => (
                <blockquote
                  key={r.id}
                  className="border-border rounded-3xl border p-7"
                >
                  <div
                    className="text-amber-600"
                    aria-label={`${r.overallRating} out of 5 stars`}
                  >
                    {"★".repeat(r.overallRating)}
                  </div>
                  <p className="mt-5 line-clamp-5 text-lg leading-8">
                    “{r.comment}”
                  </p>
                  <footer className="text-muted-foreground mt-5 text-sm">
                    {r.reviewer.name ?? "Atithi traveler"}
                    {r.listing?.city ? ` · ${r.listing.city}` : ""}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-primary text-sm font-bold tracking-[.16em] uppercase">
            Your Nepal story starts here
          </p>
          <h2 className="font-display mt-4 text-4xl font-semibold sm:text-6xl">
            Travel beyond the ordinary.
          </h2>
          <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-lg">
            Find a local welcome, plan responsibly, and experience Nepal through
            real human connection.
          </p>
          <Link
            href="/explore"
            className={cn(buttonVariants({ size: "lg" }), "mt-8")}
          >
            Search stays <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
function SectionTitle({
  eyebrow,
  title,
  copy,
  align = "left",
  light = false,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <header
      className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}
    >
      <p
        className={cn(
          "text-sm font-bold tracking-[.18em] uppercase",
          light ? "text-amber-300" : "text-primary",
        )}
      >
        {eyebrow}
      </p>
      <h2 className="font-display mt-3 text-4xl leading-tight font-semibold tracking-[-.025em] sm:text-5xl">
        {title}
      </h2>
      {copy && (
        <p
          className={cn(
            "mt-4 text-lg leading-8",
            light ? "text-white/65" : "text-muted-foreground",
          )}
        >
          {copy}
        </p>
      )}
    </header>
  );
}
