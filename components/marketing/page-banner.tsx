export function PageBanner({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="border-border bg-card relative overflow-hidden border-b px-5 py-18 sm:px-8 sm:py-24">
      <div className="hero-orb" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display mt-4 text-5xl leading-[1.02] font-semibold tracking-[-.04em] sm:text-7xl">
          {title}
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg leading-8">
          {description}
        </p>
      </div>
    </header>
  );
}
