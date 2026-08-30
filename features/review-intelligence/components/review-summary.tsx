export type ReviewSummaryData = {
  reviewCount: number;
  sufficient: boolean;
  sentiment: { POSITIVE: number; NEUTRAL: number; NEGATIVE: number };
  themes: Array<{ name: string; count: number }>;
  summary: string | null;
};
export function ReviewSummary({ data }: { data: ReviewSummaryData }) {
  return (
    <section className="bg-muted rounded-3xl p-6">
      <h2 className="font-display text-2xl font-semibold">
        What published reviews say
      </h2>
      {!data.sufficient ? (
        <p className="text-muted-foreground mt-2">
          Not enough published, completed-trip reviews for a reliable summary
          yet ({data.reviewCount}/3).
        </p>
      ) : (
        <>
          <p className="mt-2">{data.summary}</p>
          <div
            className="mt-4 flex flex-wrap gap-2"
            aria-label="Review sentiment breakdown"
          >
            <span className="border-border rounded-full border px-3 py-1">
              Positive {data.sentiment.POSITIVE}
            </span>
            <span className="border-border rounded-full border px-3 py-1">
              Neutral {data.sentiment.NEUTRAL}
            </span>
            <span className="border-border rounded-full border px-3 py-1">
              Concerns {data.sentiment.NEGATIVE}
            </span>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {data.themes.map((t) => (
              <li
                className="bg-card rounded-full px-3 py-1 text-sm"
                key={t.name}
              >
                {t.name} · {t.count}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
