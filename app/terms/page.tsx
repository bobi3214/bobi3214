import type { Metadata } from "next";
import { PageBanner } from "@/components/marketing/page-banner";
export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Read Atithi's project-stage terms for respectful travel and hosting participation.",
  alternates: { canonical: "/terms" },
};
const sections = [
  {
    title: "Accepting these terms",
    text: "By creating an account or using Atithi, you agree to these terms and applicable community standards. You must be legally able to enter this agreement and provide accurate account information.",
  },
  {
    title: "Acceptable use",
    text: "Use Atithi lawfully and respectfully. Harassment, discrimination, fraud, exploitation, unsafe conduct, scraping, impersonation, or attempts to compromise the platform are prohibited.",
  },
  {
    title: "Member responsibilities",
    text: "Members are responsible for their decisions, communication, conduct, travel documents, personal safety, and compliance with local laws. Keep account credentials private and report suspected misuse promptly.",
  },
  {
    title: "Hosting expectations",
    text: "Hosts must accurately describe their space and boundaries, provide a reasonably safe environment, honor accepted arrangements, and never pressure guests into payments or activities not clearly agreed beforehand.",
  },
  {
    title: "Traveler expectations",
    text: "Travelers must send honest requests, respect household rules, communicate changes quickly, care for the host’s space, and understand that hospitality is freely offered rather than owed.",
  },
  {
    title: "Content ownership",
    text: "Members retain ownership of content they create while granting Atithi the limited rights needed to display, moderate, secure, and operate that content within the service.",
  },
  {
    title: "Enforcement and account action",
    text: "Atithi may restrict, suspend, or deactivate accounts when necessary to protect members, investigate reports, enforce standards, or comply with law. Serious risks may be reported to appropriate authorities.",
  },
  {
    title: "Liability and disclaimers",
    text: "Atithi facilitates introductions but does not control member conduct or guarantee a stay, identity, condition, or outcome. To the extent permitted by law, members remain responsible for evaluating and accepting exchange risks.",
  },
];
export default function TermsPage() {
  return (
    <>
      <PageBanner
        eyebrow="Community agreement"
        title="Clear expectations create better stays."
        description="These project-stage terms outline responsible participation and require legal review before production launch."
      />
      <article className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="bg-muted text-muted-foreground rounded-2xl p-4 text-sm">
            <strong className="text-foreground">Effective draft:</strong> August
            6, 2026 · Educational project content.
          </p>
          {sections.map((section, index) => (
            <section
              key={section.title}
              className="border-border border-b py-8 last:border-0"
            >
              <p className="text-primary text-xs font-bold">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold">
                {section.title}
              </h2>
              <p className="text-muted-foreground mt-4 leading-8">
                {section.text}
              </p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
