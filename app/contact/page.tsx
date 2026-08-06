import type { Metadata } from "next";
import Link from "next/link";
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Twitter,
} from "lucide-react";
import { ContactForm } from "@/components/marketing/contact-form";
import { PageBanner } from "@/components/marketing/page-banner";
export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Atithi project team with questions about community, safety, privacy, or partnerships.",
  alternates: { canonical: "/contact" },
};
export default function ContactPage() {
  return (
    <>
      <PageBanner
        eyebrow="Contact Atithi"
        title="A good conversation starts here."
        description="Questions, ideas, safety concerns, or partnership thoughts—we would like to hear what is on your mind."
      />
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <aside className="space-y-5">
            <div className="bg-secondary text-secondary-foreground rounded-3xl p-7">
              <Mail className="text-accent size-7" />
              <h2 className="mt-5 text-xl font-bold">Email us</h2>
              <p className="text-secondary-foreground/70 mt-2 text-sm">
                hello@atithi.example
              </p>
              <p className="text-secondary-foreground/55 mt-5 text-xs">
                Demonstration address for this student project.
              </p>
            </div>
            <div className="border-border bg-card rounded-3xl border p-7">
              <MapPin className="text-primary size-7" />
              <h2 className="mt-5 text-xl font-bold">Project base</h2>
              <p className="text-muted-foreground mt-2 leading-6">
                Kathmandu, Nepal
                <br />
                Address available before public launch.
              </p>
            </div>
            <div className="flex gap-3">
              {[
                { icon: Instagram, label: "Instagram" },
                { icon: Facebook, label: "Facebook" },
                { icon: Twitter, label: "X" },
              ].map(({ icon: Icon, label }) => (
                <Link
                  key={label}
                  href="#"
                  aria-label={`${label} placeholder`}
                  className="border-border bg-card text-muted-foreground hover:text-primary grid size-11 place-items-center rounded-full border"
                >
                  <Icon className="size-5" />
                </Link>
              ))}
            </div>
          </aside>
          <div className="border-border bg-card shadow-foreground/5 rounded-[2rem] border p-6 shadow-xl sm:p-9">
            <h2 className="font-display text-3xl font-semibold">
              Send a preview message
            </h2>
            <p className="text-muted-foreground mt-3">
              This form validates locally but does not transmit or store your
              message.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
      <section className="border-border bg-card border-y px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <MessageCircle className="text-primary size-8" />
            <h2 className="font-display mt-5 text-4xl font-semibold">
              Where Atithi is taking root.
            </h2>
            <p className="text-muted-foreground mt-4 max-w-lg leading-7">
              Our project begins in Nepal with a global outlook. A precise
              public office location and interactive map will be added only when
              they are genuinely useful.
            </p>
          </div>
          <div className="bg-muted relative grid aspect-[16/8] place-items-center overflow-hidden rounded-3xl">
            <div className="absolute inset-0 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:36px_36px] opacity-30" />
            <span className="bg-background relative rounded-full px-5 py-3 text-sm font-semibold shadow-lg">
              <MapPin className="text-primary mr-2 inline size-4" /> Kathmandu ·
              map preview
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
