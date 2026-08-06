"use client";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
type Photo = {
  id: string;
  url: string;
  altText: string | null;
  isCover: boolean;
};
export function ListingPhotoUploader({
  listingId,
  initial,
}: {
  listingId: string;
  initial: Photo[];
}) {
  const router = useRouter();
  const [photos, setPhotos] = useState(initial);
  const [message, setMessage] = useState("");
  async function upload(file: File) {
    const data = new FormData();
    data.set("file", file);
    try {
      const response = await axios.post(
        `/api/listings/${listingId}/photos`,
        data,
      );
      setPhotos((current) => [...current, response.data.data]);
      setMessage("Photo uploaded.");
      router.refresh();
    } catch {
      setMessage("Photo could not be uploaded.");
    }
  }
  async function remove(photo: Photo) {
    await axios.delete(`/api/listings/${listingId}/photos/${photo.id}`);
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
    router.refresh();
  }
  async function saveOrder(next: Photo[]) {
    setPhotos(next);
    if (!next.length) return;
    await axios.patch(`/api/listings/${listingId}/photos`, {
      photoIds: next.map((photo) => photo.id),
      coverId: next[0].id,
    });
    router.refresh();
  }
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">Photos</h2>
        <label className="cursor-pointer">
          <span className="bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-semibold">
            Upload photo
          </span>
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <div key={photo.id} className="border-border rounded-2xl border p-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src={photo.url}
                alt={photo.altText ?? "Listing photo"}
                fill
                className="object-cover"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={index === 0}
                onClick={() => {
                  const next = [...photos];
                  [next[index - 1], next[index]] = [
                    next[index],
                    next[index - 1],
                  ];
                  void saveOrder(next);
                }}
              >
                Earlier
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={index === photos.length - 1}
                onClick={() => {
                  const next = [...photos];
                  [next[index + 1], next[index]] = [
                    next[index],
                    next[index + 1],
                  ];
                  void saveOrder(next);
                }}
              >
                Later
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void remove(photo)}
              >
                Delete
              </Button>
            </div>
            {index === 0 && (
              <p className="text-primary mt-2 text-xs font-semibold">
                Cover photo
              </p>
            )}
          </div>
        ))}
      </div>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
