import "server-only";
import { prisma } from "@/lib/database/prisma";
import { recommendListings } from "@/features/recommendations/services/recommendation-service";
import { buildItinerary } from "../algorithms/planner";
import type { TripPlannerInput } from "../schemas/trip-planner";
export class PlannerError extends Error {
  constructor(
    public code: string,
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function generateTripPlan(
  userId: string,
  input: TripPlannerInput,
) {
  const recs = await recommendListings(userId, {
    destination: input.destination,
    guests: input.guests,
    startDate: input.startDate,
    endDate: input.endDate,
    travelPurpose: input.travelPurpose,
    limit: 12,
  });
  const matching = recs.filter((r) =>
    [r.listing.city, r.listing.province, r.listing.district].some((x) =>
      x?.toLowerCase().includes(input.destination.toLowerCase()),
    ),
  );
  if (!matching.length)
    throw new PlannerError(
      "DESTINATION_UNAVAILABLE",
      404,
      "No eligible Atithi stays are currently available for that destination and group size.",
    );
  const listings = matching.map((r) => ({
    id: r.listing.id,
    slug: r.listing.slug,
    title: r.listing.title,
    city: r.listing.city,
    province: r.listing.province,
  }));
  const days = buildItinerary(input, listings);
  const result = {
    title: `${input.destination} travel plan`,
    destination: input.destination,
    startDate: input.startDate,
    endDate: input.endDate,
    days,
    disclaimer:
      "This is a suggested itinerary based on current Atithi listings. Verify current travel, permit, transport, weather, and safety information before your trip.",
  };
  if (!input.save) return { ...result, travelPlanId: null };
  const unique = [...new Map(listings.map((x) => [x.id, x])).values()].slice(
    0,
    6,
  );
  const saved = await prisma.$transaction(async (tx) => {
    const plan = await tx.travelPlan.create({
      data: {
        userId,
        title: result.title,
        description:
          "Deterministically suggested by Atithi from eligible published stays. Fully editable.",
        startDate: new Date(`${input.startDate}T00:00:00Z`),
        endDate: new Date(`${input.endDate}T00:00:00Z`),
        status: "PLANNING",
      },
    });
    await tx.travelPlanItem.create({
      data: {
        travelPlanId: plan.id,
        type: "DESTINATION",
        destination: input.destination,
        position: 0,
        plannedDate: new Date(`${input.startDate}T00:00:00Z`),
      },
    });
    if (unique.length)
      await tx.travelPlanItem.createMany({
        data: unique.map((x, i) => ({
          travelPlanId: plan.id,
          type: "LISTING" as const,
          listingId: x.id,
          destination: x.city,
          province: x.province,
          position: i + 1,
        })),
      });
    return plan;
  });
  return { ...result, travelPlanId: saved.id };
}
