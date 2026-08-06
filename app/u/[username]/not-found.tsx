import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-primary text-sm font-semibold">Profile unavailable</p>
      <h1 className="font-display mt-2 text-4xl font-semibold">
        This member cannot be shown.
      </h1>
      <p className="text-muted-foreground mt-3">
        The username may not exist, or the account or profile is private,
        inactive, suspended, or removed.
      </p>
      <Link href="/" className={cn(buttonVariants(), "mt-6")}>
        Return home
      </Link>
    </main>
  );
}
