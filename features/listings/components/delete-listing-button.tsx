"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
export function DeleteListingButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      type="button"
      onClick={async () => {
        if (
          !window.confirm("Archive and remove this listing from public view?")
        )
          return;
        await axios.delete(`/api/listings/${listingId}`);
        router.push("/host/listings");
        router.refresh();
      }}
    >
      Archive listing
    </Button>
  );
}
