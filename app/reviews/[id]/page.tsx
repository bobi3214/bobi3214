import { notFound } from "next/navigation";
import { getReview } from "@/features/reviews/services/review-service";
import { ReviewCard } from "@/features/reviews/components/review-card";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const review = await getReview((await params).id);
  if (!review) notFound();
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-display mb-6 text-4xl font-semibold">
        Verified stay review
      </h1>
      <ReviewCard review={review} />
    </main>
  );
}
