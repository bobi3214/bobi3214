import Link from "next/link";
import { HeartHandshake } from "lucide-react";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 text-xl font-bold tracking-tight"
      aria-label="Atithi home"
    >
      <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-full">
        <HeartHandshake className="size-5" aria-hidden="true" />
      </span>
      Atithi
    </Link>
  );
}
