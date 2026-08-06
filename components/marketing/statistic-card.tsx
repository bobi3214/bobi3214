export function StatisticCard({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="border-secondary-foreground/15 bg-secondary-foreground/5 rounded-3xl border p-6">
      <strong className="font-display text-accent block text-4xl">
        {value}
      </strong>
      <span className="text-secondary-foreground/70 mt-2 block text-sm">
        {label}
      </span>
    </div>
  );
}
