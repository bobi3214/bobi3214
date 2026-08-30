"use client";
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main
          role="alert"
          style={{
            fontFamily: "system-ui",
            maxWidth: 640,
            margin: "15vh auto",
            padding: 24,
            textAlign: "center",
          }}
        >
          <h1>Atithi is temporarily unavailable</h1>
          <p>
            Something unexpected happened. Please retry without sharing
            sensitive information.
          </p>
          <button type="button" onClick={reset}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
