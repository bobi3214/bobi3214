import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: MapPin,
    number: "01",
    title: "Choose a place",
    text: "Follow your curiosity and discover communities far beyond the usual tourist trail.",
  },
  {
    icon: UsersRound,
    number: "02",
    title: "Meet your host",
    text: "Connect over shared interests, honest profiles, and thoughtful conversation.",
  },
  {
    icon: HeartHandshake,
    number: "03",
    title: "Share the journey",
    text: "Stay, swap stories, and leave with a friendship that travels home with you.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden px-5 py-16 sm:px-8 sm:py-24 lg:py-30">
        <div className="hero-orb" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10">
            <div className="border-primary/20 bg-primary/8 text-primary mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold">
              <Sparkles className="size-4" /> Travel differently
            </div>
            <h1 className="font-display max-w-3xl text-5xl leading-[.98] font-semibold tracking-[-.04em] sm:text-7xl lg:text-8xl">
              A world of homes.{" "}
              <em className="text-primary not-italic">One human family.</em>
            </h1>
            <p className="text-muted-foreground mt-7 max-w-xl text-lg leading-8 sm:text-xl">
              Atithi brings travelers and local hosts together for meaningful
              stays, honest stories, and the kind of welcome no hotel can offer.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#how-it-works"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                See how it works <ArrowRight className="size-4" />
              </Link>
              <Link
                href="#community"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                )}
              >
                Explore the community
              </Link>
            </div>
            <div className="text-muted-foreground mt-10 flex items-center gap-4 text-sm">
              <div className="flex -space-x-2" aria-hidden="true">
                {["bg-amber-200", "bg-emerald-200", "bg-orange-200"].map(
                  (color, index) => (
                    <span
                      key={color}
                      className={cn(
                        "border-background grid size-9 place-items-center rounded-full border-2 font-bold text-emerald-950",
                        color,
                      )}
                    >
                      {["A", "M", "S"][index]}
                    </span>
                  ),
                )}
              </div>
              <span>Growing one generous welcome at a time</span>
            </div>
          </div>
          <div
            className="relative mx-auto w-full max-w-xl"
            aria-label="A welcoming home in the mountains"
          >
            <div className="shadow-foreground/10 aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-[url('/og.png')] bg-cover bg-[68%_center] shadow-2xl" />
            <div className="border-border bg-card absolute -bottom-5 -left-3 max-w-56 rounded-2xl border p-4 shadow-xl sm:-left-8">
              <div className="flex items-center gap-2 font-semibold">
                <span className="bg-accent text-accent-foreground grid size-8 place-items-center rounded-full">
                  ♥
                </span>{" "}
                A real welcome
              </div>
              <p className="text-muted-foreground mt-1 text-sm leading-5">
                More than a place to sleep—a place to belong.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="bg-card scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title">From hello to at home.</h2>
            <p className="section-copy">
              A simple path to more personal, more memorable travel.
            </p>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, number, title, text }) => (
              <article
                key={number}
                className="group border-border bg-background rounded-3xl border p-7 transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-2xl">
                    <Icon className="size-6" />
                  </span>
                  <span className="font-display text-border text-3xl">
                    {number}
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-bold">{title}</h3>
                <p className="text-muted-foreground mt-3 leading-7">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="community"
        className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="bg-secondary text-secondary-foreground mx-auto grid max-w-7xl gap-12 rounded-[2.5rem] p-8 sm:p-12 lg:grid-cols-2 lg:p-16">
          <div>
            <p className="text-secondary-foreground/60 text-sm font-bold tracking-[.18em] uppercase">
              Why Atithi
            </p>
            <h2 className="font-display mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              Travel is richer when someone says, “come in.”
            </h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-2">
            <div>
              <UsersRound className="text-accent size-7" />
              <h3 className="mt-4 font-bold">People, not properties</h3>
              <p className="text-secondary-foreground/70 mt-2 text-sm leading-6">
                Every connection starts with a person and a shared reason to
                meet.
              </p>
            </div>
            <div id="safety">
              <ShieldCheck className="text-accent size-7" />
              <h3 className="mt-4 font-bold">Trust by design</h3>
              <p className="text-secondary-foreground/70 mt-2 text-sm leading-6">
                Clear profiles, community reviews, and thoughtful safety
                practices come first.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="join" className="px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="border-primary/15 bg-primary/8 mx-auto max-w-4xl rounded-[2.5rem] border px-6 py-16 text-center sm:px-12">
          <p className="eyebrow">The journey starts with hello</p>
          <h2 className="section-title mx-auto max-w-2xl">
            Your next favorite place might be someone’s kitchen table.
          </h2>
          <p className="section-copy mx-auto max-w-xl">
            Atithi’s community features are arriving in the next project phases.
          </p>
          <Link
            href="#how-it-works"
            className={cn(buttonVariants({ size: "lg" }), "mt-8")}
          >
            Discover the idea <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
