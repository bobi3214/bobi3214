export default function Loading() {
  return (
    <main
      className="mx-auto max-w-5xl animate-pulse px-5 py-10"
      aria-label="Loading profile"
    >
      <div className="bg-muted h-72 rounded-3xl" />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="bg-muted h-48 rounded-3xl" />
        <div className="bg-muted h-48 rounded-3xl" />
      </div>
    </main>
  );
}
