"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="grid min-h-[60vh] place-items-center px-5 text-center"
    >
      <div>
        <p className="eyebrow">Something went wrong</p>
        <h1 className="section-title">We could not load this page.</h1>
        <p className="section-copy">
          Please try again. No changes were made by this failed request.
        </p>
        <button
          type="button"
          onClick={reset}
          className="bg-primary text-primary-foreground mt-6 rounded-xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
