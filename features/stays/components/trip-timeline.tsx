import { Check } from "lucide-react";
export function TripTimeline({
  history,
}: {
  history: {
    id: string;
    toStatus: string;
    reason: string | null;
    createdAt: Date;
  }[];
}) {
  return (
    <ol className="grid gap-3">
      {history.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span className="bg-primary text-primary-foreground grid size-7 shrink-0 place-items-center rounded-full">
            <Check className="size-4" />
          </span>
          <div>
            <p className="font-semibold">
              {item.toStatus.replaceAll("_", " ")}
            </p>
            <p className="text-muted-foreground text-xs">
              {item.createdAt.toLocaleString()}
            </p>
            {item.reason && <p className="text-sm">{item.reason}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
