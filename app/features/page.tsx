import type { Metadata } from "next";
import { LockKeyhole, Route, ShieldCheck, Sparkles } from "lucide-react";
import { FeatureCard } from "@/components/marketing/feature-card";
import { MarketingCta } from "@/components/marketing/cta";
import { PageBanner } from "@/components/marketing/page-banner";
import { SectionHeader } from "@/components/marketing/section-header";
import { marketingFeatures } from "@/lib/marketing/content";
export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore the trust, hosting, messaging, review, and discovery features planned for Atithi.",
  alternates: { canonical: "/features" },
};
export default function FeaturesPage() {
  return (
    <>
      <PageBanner
        eyebrow="Platform features"
        title="Thoughtful tools for thoughtful travel."
        description="Every feature is designed to make connection clearer, safer, and more human—before, during, and after a stay."
      />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {marketingFeatures.map((feature) => (
              <FeatureCard key={feature.title} feature={feature} />
            ))}
          </div>
        </div>
      </section>
      <section className="bg-card px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Built into the foundation"
            title="Trust starts beneath the interface."
            description="Secure authentication, clear permissions, careful data handling, and community standards support every visible experience."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: LockKeyhole,
                title: "Secure authentication",
                text: "Verified email, protected sessions, and account-status checks.",
              },
              {
                icon: ShieldCheck,
                title: "Community trust",
                text: "Transparent identity signals, reports, reviews, and boundaries.",
              },
              {
                icon: Route,
                title: "A clear journey",
                text: "Discovery, requests, communication, and feedback in one flow.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title} className="bg-background rounded-3xl p-7">
                <Icon className="text-primary size-8" />
                <h2 className="mt-5 text-xl font-bold">{title}</h2>
                <p className="text-muted-foreground mt-3 leading-7">{text}</p>
              </article>
            ))}
          </div>
          <p className="text-muted-foreground mt-8 flex items-center justify-center gap-2 text-sm">
            <Sparkles className="text-primary size-4" /> Business features shown
            here are planned for subsequent project phases.
          </p>
        </div>
      </section>
      <MarketingCta
        eyebrow="Explore differently"
        title="A better journey begins with better connection."
        description="Create your account today and be ready when host discovery opens."
      />
    </>
  );
}
