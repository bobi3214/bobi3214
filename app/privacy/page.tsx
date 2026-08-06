import type { Metadata } from "next";
import { PageBanner } from "@/components/marketing/page-banner";
export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how Atithi plans to collect, use, protect, and respect member information.",
  alternates: { canonical: "/privacy" },
};
const sections = [
  {
    title: "Information we collect",
    text: "Atithi may collect account details, profile information, communications, stay activity, verification records, support requests, and technical data needed to operate and protect the service.",
  },
  {
    title: "How information is used",
    text: "Information is used to provide member features, authenticate accounts, support trust and safety, improve usability, prevent abuse, communicate important updates, and meet legal obligations.",
  },
  {
    title: "Cookies and sessions",
    text: "Essential cookies support authentication, security, and theme preferences. Any future analytics or optional cookies will be described with appropriate controls before use.",
  },
  {
    title: "Authentication and connected accounts",
    text: "Credentials are protected with secure password hashing. If you choose Google sign-in, Atithi receives only the provider information needed to create and secure your account under the permissions shown by Google.",
  },
  {
    title: "Sharing and disclosure",
    text: "Atithi does not sell personal information. Limited data may be shared with infrastructure providers, required authorities, or other members when necessary for requested platform interactions.",
  },
  {
    title: "Your rights and choices",
    text: "Depending on where you live, you may request access, correction, export, restriction, objection, or deletion of personal information. Some records may be retained for security or legal reasons.",
  },
  {
    title: "Data protection",
    text: "We use access controls, validation, encryption in transit, secure authentication, and data-minimization practices. No online system is risk-free, so protections are reviewed continuously.",
  },
  {
    title: "Contact",
    text: "Questions or privacy requests can be submitted through the Atithi contact page. Identity verification may be required before fulfilling a sensitive request.",
  },
];
export default function PrivacyPage() {
  return (
    <>
      <PageBanner
        eyebrow="Legal"
        title="Privacy, explained clearly."
        description="This project-stage policy describes Atithi’s intended privacy practices and must receive legal review before production launch."
      />
      <article className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="bg-muted text-muted-foreground rounded-2xl p-4 text-sm">
            <strong className="text-foreground">Last updated:</strong> August 6,
            2026 · Project-stage policy, not legal advice.
          </p>
          {sections.map((section) => (
            <section
              key={section.title}
              className="border-border border-b py-8 last:border-0"
            >
              <h2 className="font-display text-3xl font-semibold">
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
