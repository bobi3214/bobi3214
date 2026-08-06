import { ListingForm } from "@/features/listings/components/listing-form";
import { requireHost } from "@/features/listings/services/page-auth";
import { prisma } from "@/lib/database/prisma";
export default async function Page() {
  await requireHost("/host/listings/new");
  const [amenities, languages] = await Promise.all([
    prisma.amenity.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.language.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  return (
    <main className="grid gap-6">
      <header>
        <p className="text-primary text-sm font-semibold">Host workspace</p>
        <h1 className="font-display text-4xl font-semibold">
          Create a home listing
        </h1>
        <p className="text-muted-foreground mt-2">
          Your exact address and private notes are never shown publicly.
        </p>
      </header>
      <ListingForm amenities={amenities} languages={languages} />
    </main>
  );
}
