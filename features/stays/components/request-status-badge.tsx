import { StayRequestStatus, TripStatus } from "@/generated/prisma/enums";

const tones: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  APPROVED:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  UPCOMING: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  ACTIVE: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200",
  COMPLETED: "bg-muted text-foreground",
  DECLINED: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  CANCELLED: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  CANCELLED_BY_TRAVELER:
    "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  CANCELLED_BY_HOST:
    "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  EXPIRED: "bg-muted text-muted-foreground",
};
export function RequestStatusBadge({
  status,
}: {
  status: StayRequestStatus | TripStatus | string;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tones[status] ?? "bg-muted"}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
