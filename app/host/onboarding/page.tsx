import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { requireHost } from "@/features/listings/services/page-auth";
export default async function Page() {
  await requireHost("/host/onboarding");
  const steps = [
    ["Complete Host Profile", "/profile/edit"],
    ["Hosting Preferences", "/profile/preferences"],
    ["Add Availability", "/profile/preferences"],
    ["Create First Listing", "/host/listings/new"],
    ["Add Listing Photos", "/host/listings"],
    ["Publish Listing", "/host/listings"],
  ];
  return (
    <main className="mx-auto max-w-4xl px-5 py-14">
      <p className="text-primary font-semibold">Welcome to hosting</p>
      <h1 className="font-display mt-2 text-4xl font-semibold">
        Prepare your first Atithi welcome
      </h1>
      <div className="mt-9 grid gap-4 sm:grid-cols-2">
        {steps.map(([label, href], index) => (
          <Link
            key={label}
            href={href}
            className="border-border bg-card flex items-center gap-4 rounded-2xl border p-5"
          >
            <CheckCircle2 className="text-primary size-6" />
            <span>
              <small className="text-muted-foreground block">
                Step {index + 1}
              </small>
              <strong>{label}</strong>
            </span>
          </Link>
        ))}
      </div>
      <Link href="/host/dashboard" className={`${buttonVariants()} mt-8`}>
        Open Host Dashboard
      </Link>
    </main>
  );
}
