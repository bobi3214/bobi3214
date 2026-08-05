export default function Loading() {
  return (
    <div className="grid min-h-[65vh] place-items-center" role="status">
      <span className="border-primary/20 border-t-primary size-10 animate-spin rounded-full border-4">
        <span className="sr-only">Loading Atithi</span>
      </span>
    </div>
  );
}
