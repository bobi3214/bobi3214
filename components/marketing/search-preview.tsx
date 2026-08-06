import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const fields = [
  { label: "Country", value: "Nepal", icon: MapPin },
  { label: "City", value: "Pokhara", icon: MapPin },
  { label: "Check-in", value: "Sep 12", icon: CalendarDays },
  { label: "Check-out", value: "Sep 16", icon: CalendarDays },
  { label: "Guests", value: "2 travelers", icon: Users },
];
export function SearchPreview() {
  return (
    <div className="border-border bg-card shadow-foreground/8 grid gap-3 rounded-[2rem] border p-4 shadow-2xl sm:grid-cols-2 lg:grid-cols-[1.15fr_1.15fr_1fr_1fr_1fr_auto]">
      {fields.map(({ label, value, icon: Icon }) => (
        <div key={label} className="bg-muted/60 rounded-2xl px-4 py-3">
          <span className="text-muted-foreground flex items-center gap-2 text-xs font-bold tracking-wide uppercase">
            <Icon className="size-3.5" />
            {label}
          </span>
          <span className="mt-1 block font-semibold">{value}</span>
        </div>
      ))}
      <Button
        className="h-full min-h-14 rounded-2xl"
        aria-label="Preview host search"
      >
        <Search className="size-5" />
        <span className="lg:sr-only">Search</span>
      </Button>
    </div>
  );
}
