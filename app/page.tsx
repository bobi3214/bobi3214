import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Globe2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { FeatureCard } from "@/components/marketing/feature-card";
import { MarketingCta } from "@/components/marketing/cta";
import { NewsletterForm } from "@/components/marketing/newsletter-form";
import { SearchPreview } from "@/components/marketing/search-preview";
import { SectionHeader } from "@/components/marketing/section-header";
import { StatisticCard } from "@/components/marketing/statistic-card";
import { TestimonialCard } from "@/components/marketing/testimonial-card";
import { buttonVariants } from "@/components/ui/button";
import { marketingFeatures, testimonials } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden px-5 py-14 sm:px-8 sm:py-22 lg:py-26">
        <div className="hero-orb" aria-hidden="true" />
        <div
          className="border-accent/50 absolute top-20 right-10 hidden size-20 rotate-12 rounded-[40%_60%_70%_30%] border-2 lg:block"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.04fr_.96fr]">
          <div>
            <div className="border-primary/20 bg-primary/8 text-primary mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold">
              <Sparkles className="size-4" /> Travel through human connection
            </div>
            <h1 className="font-display max-w-3xl text-5xl leading-[.98] font-semibold tracking-[-.045em] sm:text-7xl lg:text-[5.5rem]">
              The world feels closer when someone says{" "}
              <em className="text-primary not-italic">welcome.</em>
            </h1>
            <p className="text-muted-foreground mt-7 max-w-xl text-lg leading-8 sm:text-xl">
              Meet thoughtful local hosts, share everyday life, and discover the
              kind of belonging no itinerary can plan.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/features"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                Explore hosts <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/become-a-host"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                )}
              >
                Become a host
              </Link>
            </div>
            <div className="text-muted-foreground mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <span className="flex items-center gap-2">
                <BadgeCheck className="text-primary size-4" /> Trust-focused
                profiles
              </span>
              <span className="flex items-center gap-2">
                <HeartHandshake className="text-primary size-4" />{" "}
                Non-commercial hospitality
              </span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="shadow-foreground/10 relative aspect-[4/5] overflow-hidden rounded-[2.75rem] shadow-2xl">
              <Image
                src="/og-phase4.png"
                alt="Travelers sharing tea with a welcoming local host in the Himalayas"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-[68%_center]"
              />
            </div>
            <div className="border-border bg-card absolute -bottom-5 -left-3 max-w-60 rounded-2xl border p-4 shadow-xl sm:-left-7">
              <p className="font-semibold">A real welcome</p>
              <p className="text-muted-foreground mt-1 text-sm leading-5">
                More than a place to sleep—a place to belong.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-border bg-card border-y px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <p className="font-display text-2xl font-semibold">
            Built for travelers who value people over checklists.
          </p>
          <div className="text-muted-foreground flex flex-wrap justify-center gap-5 text-sm font-semibold">
            <span className="flex items-center gap-2">
              <ShieldCheck className="text-primary size-5" /> Safety minded
            </span>
            <span className="flex items-center gap-2">
              <Globe2 className="text-primary size-5" /> Globally curious
            </span>
            <span className="flex items-center gap-2">
              <UsersRound className="text-primary size-5" /> Community led
            </span>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Search preview"
            title="Start with a place. Find the people."
            description="A glimpse of how discovery will feel when host search arrives in a later phase."
          />
          <div className="mt-10">
            <SearchPreview />
          </div>
          <p className="text-muted-foreground mt-3 text-center text-xs">
            Demonstration interface only—search is not connected yet.
          </p>
        </div>
      </section>

      <section className="bg-card px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Designed for trust"
            title="Everything you need to meet well."
            description="Purposeful tools will support clear expectations, respectful stays, and friendships that last beyond checkout."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {marketingFeatures.map((feature) => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/features"
              className="text-primary inline-flex items-center gap-2 font-semibold hover:underline"
            >
              See every feature <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <SectionHeader
            eyebrow="Why Atithi"
            title="Hospitality, not inventory."
            description="Atithi is built around a simple idea: travel can be an exchange of attention, culture, and care—not just a transaction."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              "Human-first discovery",
              "Clear host boundaries",
              "Thoughtful stay requests",
              "Community accountability",
            ].map((item, index) => (
              <div
                key={item}
                className="border-border bg-card rounded-2xl border p-5"
              >
                <span className="text-primary text-xs font-bold">
                  0{index + 1}
                </span>
                <p className="mt-2 font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-secondary text-secondary-foreground px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-accent text-xs font-bold tracking-[.2em] uppercase">
                Community vision
              </p>
              <h2 className="font-display mt-3 text-4xl font-semibold sm:text-5xl">
                Small welcomes. Wide horizons.
              </h2>
            </div>
            <p className="text-secondary-foreground/65 max-w-md text-sm leading-6">
              These are demonstration values showing the community we hope to
              grow—not current platform metrics.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatisticCard value="25k+" label="verified members · demo" />
            <StatisticCard value="80+" label="countries represented · demo" />
            <StatisticCard value="42k+" label="successful stays · demo" />
            <StatisticCard value="24/7" label="community support goal" />
          </div>
        </div>
      </section>

      <MarketingCta
        eyebrow="Open your door"
        title="Your hometown is someone else’s great adventure."
        description="Share a corner of your world, set your own boundaries, and help a traveler experience your community with care."
        href="/become-a-host"
        label="Discover hosting"
      />

      <section className="bg-card px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Stories of belonging"
            title="The moments people carry home."
            description="Fictional stories illustrating the thoughtful experiences Atithi is designed to make possible."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {testimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial.name}
                testimonial={testimonial}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow="Good to know"
            title="Questions before the journey."
            description="A few clear answers about the community Atithi is building."
            align="center"
          />
          <div className="mt-10">
            <FaqAccordion />
          </div>
        </div>
      </section>

      <section className="border-border bg-primary/8 border-t px-5 py-20 text-center sm:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">Letters from the road</p>
          <h2 className="section-title">Travel ideas worth opening.</h2>
          <p className="section-copy">
            Occasional stories about generous hosting, responsible travel, and
            the communities bringing Atithi to life.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
