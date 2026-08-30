import { dashboard } from "@/features/admin/services/admin-service";
export default async function Page() {
  const data = await dashboard();
  return (
    <section>
      <p className="text-primary font-semibold">Administration</p>
      <h1 className="font-display mt-1 text-4xl font-semibold">
        Platform overview
      </h1>
      <p className="text-muted-foreground mt-2">
        Live operational totals from PostgreSQL.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(data).map(([label, value]) => (
          <article key={label} className="bg-card rounded-2xl border p-5">
            <p className="text-muted-foreground text-sm capitalize">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
