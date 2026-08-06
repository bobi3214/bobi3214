import type { Metadata } from "next";
import { Eye, Heart, Lightbulb, Users } from "lucide-react";
import { MarketingCta } from "@/components/marketing/cta";
import { PageBanner } from "@/components/marketing/page-banner";
import { SectionHeader } from "@/components/marketing/section-header";

export const metadata: Metadata = {
  title: "About",
  description:
    "Meet the mission, values, and story behind Atithi's human-first hospitality community.",
  alternates: { canonical: "/about" },
};
const values = [
  {
    icon: Heart,
    title: "Generosity",
    text: "Hospitality is a gift of attention, never an obligation.",
  },
  {
    icon: Users,
    title: "Belonging",
    text: "Every member deserves dignity, clarity, and respect.",
  },
  {
    icon: Eye,
    title: "Trust",
    text: "Honest expectations make meaningful exchange possible.",
  },
  {
    icon: Lightbulb,
    title: "Curiosity",
    text: "We meet difference with humility and a willingness to learn.",
  },
];
export default function AboutPage() {
  return (
    <>
      <PageBanner
        eyebrow="About Atithi"
        title="Travel should make the world feel more human."
        description="Atithi is a hospitality exchange community inspired by the South Asian idea that a guest deserves welcome, care, and respect."
      />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <SectionHeader
            eyebrow="Our mission"
            title="Turn unfamiliar places into human connections."
            description="We are building tools that help thoughtful travelers and generous local hosts meet safely, communicate clearly, and share everyday life with mutual respect."
          />
          <div className="bg-secondary text-secondary-foreground rounded-[2.5rem] p-8 sm:p-12">
            <p className="text-accent text-xs font-bold tracking-[.2em] uppercase">
              Our vision
            </p>
            <p className="font-display mt-5 text-3xl leading-tight font-semibold sm:text-4xl">
              A world where crossing a border can deepen understanding rather
              than distance.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-card px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Our story"
            title="Born from the welcome that changes a journey."
            description="The most memorable trips rarely begin with a perfect itinerary. They begin when someone shares a meal, explains a tradition, or says: stay a little longer."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="border-border bg-background rounded-3xl border p-6"
              >
                <Icon className="text-primary size-7" />
                <h2 className="mt-5 text-xl font-bold">{title}</h2>
                <p className="text-muted-foreground mt-3 leading-7">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="The people behind it"
            title="A community-shaped team."
            description="These role placeholders represent the disciplines helping Atithi grow responsibly."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              ["CP", "Community & partnerships"],
              ["TS", "Trust & safety"],
              ["PD", "Product & design"],
            ].map(([initials, role]) => (
              <div
                key={role}
                className="border-border bg-card rounded-3xl border p-7 text-center"
              >
                <span className="bg-muted font-display mx-auto grid size-18 place-items-center rounded-full text-xl font-semibold">
                  {initials}
                </span>
                <h2 className="mt-5 font-bold">Future team member</h2>
                <p className="text-muted-foreground mt-1 text-sm">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <MarketingCta
        eyebrow="Built with community"
        title="Atithi will grow one thoughtful connection at a time."
        description="Join early and help shape a kinder way to travel."
      />
    </>
  );
}
