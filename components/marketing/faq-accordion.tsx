import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/marketing/content";

export function FaqAccordion({ limit }: { limit?: number }) {
  return (
    <div className="divide-border border-border bg-card divide-y rounded-3xl border px-6 sm:px-8">
      {faqs.slice(0, limit).map((item) => (
        <details key={item.question} className="group py-5">
          <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 font-semibold focus-visible:ring-2 focus-visible:outline-none">
            <span>{item.question}</span>
            <ChevronDown
              className="size-5 shrink-0 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="text-muted-foreground max-w-3xl pt-4 leading-7">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
