import { requireVerifiedUser } from "@/lib/auth/current-user";
import { listTrips } from "../services/stay-request-service";
import { TripCard } from "./trip-card";

export async function TripListPage({
  view,
}: {
  view: "all" | "upcoming" | "past" | "cancelled";
}) {
  const user = await requireVerifiedUser(
    `/dashboard/trips/${view === "all" ? "" : view}`,
  );
  const data = await listTrips(user.id, { page: 1, pageSize: 24, view });
  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">Your journeys</p>
        <h1 className="font-display text-4xl font-semibold">
          {view === "all"
            ? "Trips"
            : `${view[0].toUpperCase()}${view.slice(1)} trips`}
        </h1>
      </header>
      {data.items.length ? (
        <div className="grid gap-5">
          {data.items.map((trip) => (
            <TripCard key={trip.id} trip={trip} viewerId={user.id} />
          ))}
        </div>
      ) : (
        <div className="bg-muted rounded-3xl p-10 text-center">
          No {view === "all" ? "" : view} trips yet.
        </div>
      )}
    </main>
  );
}
