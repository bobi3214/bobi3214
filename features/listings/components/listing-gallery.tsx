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
    <>
      <div className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 sm:hidden">
        {photos.slice(0, 5).map((photo, index) => (
          <div
            key={photo.id}
            className="relative aspect-[4/3] w-[88vw] shrink-0 snap-center overflow-hidden rounded-2xl"
          >
            <Image
              src={photo.url}
              alt={photo.altText ?? `${title} photo ${index + 1}`}
              fill
              priority={index === 0}
              className="object-cover"
              sizes="88vw"
            />
          </div>
        ))}
      </div>
      <div className="hidden h-[520px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-[2rem] sm:grid">
        {photos.slice(0, 5).map((photo, index) => (
          <div
            key={photo.id}
            className={`relative overflow-hidden ${index === 0 ? "col-span-2 row-span-2" : photos.length < 5 ? "col-span-2" : ""}`}
          >
            <Image
              src={photo.url}
              alt={photo.altText ?? `${title} photo ${index + 1}`}
              fill
              priority={index === 0}
              className="object-cover transition duration-500 hover:scale-[1.02] motion-reduce:transform-none"
              sizes={index === 0 ? "50vw" : "25vw"}
            />
            {index === 4 && photos.length > 5 && (
              <span className="absolute right-4 bottom-4 rounded-full bg-black/65 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
                +{photos.length - 5} photos
              </span>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
