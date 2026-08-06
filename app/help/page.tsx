import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  CircleHelp,
  KeyRound,
  MessageCircleQuestion,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { PageBanner } from "@/components/marketing/page-banner";
import { SectionHeader } from "@/components/marketing/section-header";
import { buttonVariants } from "@/components/ui/button";
export const metadata: Metadata = {
  title: "Help Center",
  description:
    "Find clear answers about Atithi accounts, hosting, travel, trust, and safety.",
  alternates: { canonical: "/help" },
};
export default function HelpPage() {
  const categories = [
    {
      icon: UserRound,
      title: "Your account",
      text: "Registration, verification, access, and privacy.",
    },
    {
      icon: KeyRound,
      title: "Hosting",
      text: "Availability, requests, boundaries, and expectations.",
    },
    {
      icon: BookOpen,
      title: "Traveling",
      text: "Finding hosts, planning stays, and being a great guest.",
    },
    {
      icon: ShieldCheck,
      title: "Trust & safety",
      text: "Verification, reporting, and safer exchanges.",
    },
  ];
  return (
    <>
      <PageBanner
        eyebrow="Help center"
        title="How can we help you feel at home?"
        description="Browse clear guidance for members, travelers, and future hosts."
      />
      <section className="px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <label htmlFor="help-search" className="sr-only">
            Search help articles
          </label>
          <div className="border-border bg-card flex items-center gap-3 rounded-full border px-5 shadow-lg">
            <Search className="text-muted-foreground size-5" />
            <input
              id="help-search"
              type="search"
              placeholder="Search help topics (preview only)"
              className="h-15 flex-1 bg-transparent outline-none"
            />
            <span className="text-muted-foreground hidden text-xs sm:block">
              No backend yet
            </span>
          </div>
        </div>
      </section>
      <section className="px-5 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Browse by topic"
            title="A good answer, right when you need it."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="border-border bg-card rounded-3xl border p-6"
              >
                <Icon className="text-primary size-7" />
                <h2 className="mt-5 text-lg font-bold">{title}</h2>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  {text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-card px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <SectionHeader
            eyebrow="Common questions"
            title="Start with the essentials."
            align="center"
          />
          <div className="mt-10">
            <FaqAccordion />
          </div>
        </div>
      </section>
      <section className="px-5 py-20 text-center sm:px-8">
        <CircleHelp className="text-primary mx-auto size-9" />
        <h2 className="font-display mt-5 text-4xl font-semibold">
          Still curious?
        </h2>
        <p className="text-muted-foreground mx-auto mt-4 max-w-xl">
          Our support experience is still being built, but you can preview the
          contact path today.
        </p>
        <Link
          href="/contact"
          className={`${buttonVariants({ size: "lg" })} mt-7`}
        >
          <MessageCircleQuestion className="size-4" /> Contact support
        </Link>
      </section>
    </>
  );
}
