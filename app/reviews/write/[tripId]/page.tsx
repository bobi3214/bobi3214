import { notFound, redirect } from "next/navigation";
import { requireVerifiedUser } from "@/lib/auth/current-user";
import { getReviewEligibility } from "@/features/reviews/services/review-service";
import { ReviewForm } from "@/features/reviews/components/review-form";
export default async function Page({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const user = await requireVerifiedUser("/dashboard/trips");
  let result;
  try {
    result = await getReviewEligibility((await params).tripId, user.id);
  } catch {
    notFound();
  }
  if (!result.eligible) redirect(`/dashboard/trips/${(await params).tripId}`);
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <p className="text-primary text-sm font-semibold">Verified stay</p>
      <h1 className="font-display mb-2 text-4xl font-semibold">
        Share your experience
      </h1>
      <p className="text-muted-foreground mb-8">
        Your public feedback builds trust. Private feedback remains private.
      </p>
      <ReviewForm
        tripId={(await params).tripId}
        categories={result.categories}
      />
    </main>
  );
}
