import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MarketingCta({
  eyebrow,
  title,
  description,
  href = "/register",
  label = "Join Atithi",
}: {
  eyebrow: string;
  title: string;
  description: string;
  href?: string;
  label?: string;
}) {
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="bg-secondary text-secondary-foreground mx-auto max-w-5xl rounded-[2.5rem] px-7 py-14 text-center sm:px-12 sm:py-18">
        <p className="text-accent text-xs font-bold tracking-[.2em] uppercase">
          {eyebrow}
        </p>
        <h2 className="font-display mx-auto mt-4 max-w-3xl text-4xl leading-tight font-semibold sm:text-6xl">
          {title}
        </h2>
        <p className="text-secondary-foreground/70 mx-auto mt-5 max-w-2xl leading-7">
          {description}
        </p>
        <Link
          href={href}
          className={cn(
            buttonVariants({ size: "lg" }),
            "bg-accent text-accent-foreground hover:bg-accent/90 mt-8",
          )}
        >
          {label} <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
