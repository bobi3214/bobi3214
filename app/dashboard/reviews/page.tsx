import { requireVerifiedUser } from "@/lib/auth/current-user";
import { listMyReviews } from "@/features/reviews/services/review-service";
import { ReviewCard } from "@/features/reviews/components/review-card";
export default async function Page() {
  const user = await requireVerifiedUser("/dashboard/reviews");
  const reviews = await listMyReviews(user.id);
  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">Reviews</h1>
      <p className="text-muted-foreground mt-2 mb-7">
        Reviews you wrote and received from completed stays.
      </p>
      <div className="grid gap-4">
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
        {!reviews.length && (
          <p className="bg-muted rounded-2xl p-5">
            No verified-stay reviews yet.
          </p>
        )}
      </div>
    </main>
  );
}
