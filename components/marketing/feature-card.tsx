import type { MarketingFeature } from "@/lib/marketing/content";

export function FeatureCard({
  feature: { icon: Icon, title, description },
}: {
  feature: MarketingFeature;
}) {
  return (
    <article className="group border-border bg-card hover:shadow-foreground/5 rounded-3xl border p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-2xl">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-6 text-xl font-bold">{title}</h3>
      <p className="text-muted-foreground mt-3 leading-7">{description}</p>
    </article>
  );
}
