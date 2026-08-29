import Link from "next/link";
import { ReportReview } from "./report-review";
type ReviewCardData = {
  id: string;
  overallRating: number;
  comment: string | null;
  recommend: boolean | null;
  editedAt: Date | null;
  createdAt: Date;
  reviewer: { name: string | null; username: string | null };
  listing: { title: string; slug: string } | null;
  ratings: { category: string; rating: number }[];
};
export function ReviewCard({ review }: { review: ReviewCardData }) {
  return (
    <article className="border-border bg-card rounded-3xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">
            {review.reviewer.name ??
              review.reviewer.username ??
              "Atithi member"}
          </p>
          <p className="text-muted-foreground text-sm">
            Verified stay · {review.createdAt.toLocaleDateString()}
            {review.editedAt ? " · edited" : ""}
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-900">
          ★ {review.overallRating}/5
        </span>
      </div>
      <p className="mt-4 whitespace-pre-line">{review.comment}</p>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        {review.ratings.map((x) => (
          <div key={x.category}>
            <dt className="text-muted-foreground">
              {x.category.replaceAll("_", " ")}
            </dt>
            <dd>{x.rating}/5</dd>
          </div>
        ))}
      </dl>
      {review.listing && (
        <Link
          className="text-primary mt-4 inline-block text-sm underline"
          href={`/listings/${review.listing.slug}`}
        >
          {review.listing.title}
        </Link>
      )}
      <Link
        className="text-muted-foreground ml-4 text-sm underline"
        href={`/reviews/${review.id}`}
      >
        Details
      </Link>
      <ReportReview reviewId={review.id} />
    </article>
  );
}
