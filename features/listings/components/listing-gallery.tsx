import Image from "next/image";
export function ListingGallery({
  title,
  photos,
}: {
  title: string;
  photos: { id: string; url: string; altText: string | null }[];
}) {
  if (!photos.length)
    return (
      <div className="bg-muted grid aspect-[16/7] place-items-center rounded-3xl text-sm">
        Photos coming soon
      </div>
    );
  return (
    <div className="grid gap-2 overflow-hidden rounded-3xl sm:grid-cols-2">
      {photos.slice(0, 4).map((photo, index) => (
        <div
          key={photo.id}
          className={`relative ${index === 0 ? "aspect-[4/3] sm:row-span-2" : "aspect-[8/3]"}`}
        >
          <Image
            src={photo.url}
            alt={photo.altText ?? title}
            fill
            priority={index === 0}
            className="object-cover"
            sizes={index === 0 ? "(max-width: 640px) 100vw, 50vw" : "50vw"}
          />
        </div>
      ))}
    </div>
  );
}
