export function ProfileCompletionCard({
  score,
  missing,
}: {
  score: number;
  missing: string[];
}) {
  return (
    <div className="border-border bg-card rounded-3xl border p-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-semibold">Profile completion</p>
          <p className="text-muted-foreground text-sm">
            Completeness is not identity verification.
          </p>
        </div>
        <strong className="text-primary text-3xl">{score}%</strong>
      </div>
      <div className="bg-muted mt-4 h-2 overflow-hidden rounded-full">
        <div className="bg-primary h-full" style={{ width: `${score}%` }} />
      </div>
      {missing.length > 0 && (
        <ul className="text-muted-foreground mt-4 grid gap-1 text-sm">
          {missing.slice(0, 4).map((x) => (
            <li key={x}>• {x}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
