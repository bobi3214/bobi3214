import { analytics } from "@/features/admin/services/admin-service";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const p = await searchParams;
  const days = [7, 30, 90, 365].includes(Number(p.days)) ? Number(p.days) : 30;
  const data = await analytics(days);
  const entries = Object.entries(data).filter(
    ([k]) => !["from", "days"].includes(k),
  );
  const max = Math.max(...entries.map(([, v]) => Number(v)), 1);
  return (
    <section>
      <p className="text-primary font-semibold">Administration</p>
      <h1 className="font-display text-3xl font-semibold">Analytics</h1>
      <div className="mt-4 flex gap-2">
        {[7, 30, 90, 365].map((d) => (
          <a
            className="rounded-full border px-3 py-1"
            key={d}
            href={`?days=${d}`}
          >
            {d === 365 ? "Year" : `${d} days`}
          </a>
        ))}
      </div>
      <div className="mt-8 grid gap-4">
        {entries.map(([label, value]) => (
          <div key={label}>
            <div className="flex justify-between text-sm capitalize">
              <span>{label}</span>
              <strong>{String(value)}</strong>
            </div>
            <div className="bg-muted mt-1 h-3 rounded-full">
              <div
                className="bg-primary h-full rounded-full"
                style={{ width: `${(Number(value) / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
