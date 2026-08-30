import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarCheck,
  HeartHandshake,
  Home,
  ShieldCheck,
} from "lucide-react";
import { SectionHeader } from "@/components/marketing/section-header";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/auth";
export const metadata: Metadata = {
  title: "Become a Host",
  description:
    "Learn how hosting with Atithi can create meaningful cultural exchange on your terms.",
  alternates: { canonical: "/become-a-host" },
};
export default async function BecomeHostPage() {
  const session = await auth();
  const steps = [
    [
      "01",
      "Tell your story",
      "Describe your home, routines, boundaries, and the guests you feel comfortable welcoming.",
    ],
    [
      "02",
      "Set availability",
      "Choose when you may host and review every request on your own terms.",
    ],
    [
      "03",
      "Meet thoughtfully",
      "Talk before accepting, align expectations, and share only what feels right.",
    ],
    [
      "04",
      "Reflect together",
      "After the stay, leave honest feedback that strengthens community trust.",
    ],
  ];
  return (
    <>
      <section className="relative isolate min-h-[560px] overflow-hidden text-white">
        <Image
          src="/images/become-host-banner.webp"
          alt="A Nepali host family sharing tea with a traveler"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[42%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/40 to-black/10" />
        <div className="mx-auto flex min-h-[560px] max-w-7xl items-center px-5 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-[.18em] text-amber-300 uppercase">
              Become a host
            </p>
            <h1 className="font-display mt-4 text-5xl leading-none font-semibold sm:text-6xl">
              Share your home. Share Nepal.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/80">
              Meet travelers, exchange cultures, and represent your
              community—with clear boundaries and complete choice.
            </p>
            <Link
              href={
                session?.user
                  ? session.user.role === "HOST"
                    ? "/host/dashboard"
                    : "/become-a-host/apply"
                  : "/login?callbackUrl=%2Fbecome-a-host%2Fapply"
              }
              className={`${buttonVariants({ size: "lg" })} mt-8 bg-white text-slate-900 hover:bg-white/90`}
            >
              {session?.user?.role === "HOST"
                ? "Open Host Dashboard"
                : "Start your application"}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <SectionHeader
            eyebrow="Why host"
            title="Rediscover home through someone else’s eyes."
            description="Exchange stories, practice a language, represent your community, and build friendships without leaving your neighborhood."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: HeartHandshake, title: "Meaningful exchange" },
              { icon: CalendarCheck, title: "You choose when" },
              { icon: Home, title: "Your house rules" },
              { icon: ShieldCheck, title: "Trust support" },
            ].map(({ icon: Icon, title }) => (
              <div
                key={title}
                className="border-border bg-card rounded-3xl border p-6"
              >
                <Icon className="text-primary size-7" />
                <h2 className="mt-5 font-bold">{title}</h2>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-card px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="The hosting process"
            title="Welcoming, one clear step at a time."
          />
          <ol className="mt-12 grid gap-5 md:grid-cols-2">
            {steps.map(([number, title, text]) => (
              <li
                key={number}
                className="border-border bg-background rounded-3xl border p-7"
              >
                <span className="font-display text-primary text-3xl">
                  {number}
                </span>
                <h2 className="mt-5 text-xl font-bold">{title}</h2>
                <p className="text-muted-foreground mt-3 leading-7">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <div className="bg-secondary text-secondary-foreground rounded-3xl p-8">
            <h2 className="font-display text-3xl font-semibold">
              Host requirements
            </h2>
            <ul className="text-secondary-foreground/75 mt-6 space-y-3">
              <li>• Be 18 or older with a complete, verified profile</li>
              <li>• Offer a safe, accurately described space</li>
              <li>• Communicate boundaries and house rules clearly</li>
              <li>• Treat every member with dignity and respect</li>
            </ul>
          </div>
          <div className="border-border bg-card rounded-3xl border p-8">
            <h2 className="font-display text-3xl font-semibold">
              Safety comes first
            </h2>
            <p className="text-muted-foreground mt-5 leading-7">
              Review profiles, keep communication on Atithi, trust your
              judgment, and decline any request without pressure. Hosting is
              always optional.
            </p>
          </div>
        </div>
        <div className="bg-muted text-muted-foreground mx-auto mt-8 max-w-3xl rounded-2xl p-5 text-center text-sm">
          <strong className="text-foreground">No earnings promise:</strong>{" "}
          Atithi is a hospitality exchange concept, not a rental marketplace.
          Hosts should not expect income from stays.
        </div>
        <div className="mt-10 text-center">
          <Link
            href={
              session?.user
                ? session.user.role === "HOST"
                  ? "/host/dashboard"
                  : "/become-a-host/apply"
                : "/login?callbackUrl=%2Fbecome-a-host%2Fapply"
            }
            className={buttonVariants({ size: "lg" })}
          >
            {session?.user?.role === "HOST"
              ? "Open Host Dashboard"
              : session?.user
                ? "Apply to become a host"
                : "Sign in to apply"}{" "}
            <ArrowRight className="size-4" />
          </Link>
          <p className="text-muted-foreground mt-3 text-xs">
            Applications are reviewed before a Traveler receives Host access.
          </p>
        </div>
      </section>
    </>
  );
}
