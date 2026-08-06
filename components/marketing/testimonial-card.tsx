import { Star } from "lucide-react";

export function TestimonialCard({
  testimonial,
}: {
  testimonial: {
    initials: string;
    name: string;
    country: string;
    quote: string;
  };
}) {
  return (
    <figure className="border-border bg-card flex h-full flex-col rounded-3xl border p-7 shadow-sm">
      <div className="text-accent flex gap-1" aria-label="5 out of 5 stars">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            className="size-4 fill-current"
            aria-hidden="true"
          />
        ))}
      </div>
      <blockquote className="mt-5 flex-1 text-lg leading-8">
        “{testimonial.quote}”
      </blockquote>
      <figcaption className="mt-7 flex items-center gap-3">
        <span
          className="bg-secondary text-secondary-foreground grid size-11 place-items-center rounded-full text-sm font-bold"
          aria-hidden="true"
        >
          {testimonial.initials}
        </span>
        <span>
          <strong className="block text-sm">{testimonial.name}</strong>
          <span className="text-muted-foreground text-xs">
            {testimonial.country} · fictional member
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
