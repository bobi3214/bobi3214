export function ProtectedPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <p className="text-primary text-sm font-semibold">Protected area</p>
      <h1 className="font-display mt-2 text-4xl font-semibold">{title}</h1>
      <p className="text-muted-foreground mt-3">{description}</p>
    </section>
  );
}
