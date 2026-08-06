"use client";
import axios from "axios";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
export function ImageUploader({ kind }: { kind: "avatar" | "cover" }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState("");
  async function upload() {
    const file = input.current?.files?.[0];
    if (!file) return;
    setState("Uploading…");
    const data = new FormData();
    data.append("file", file);
    try {
      await axios.post(`/api/profile/${kind}`, data);
      setState("Uploaded. Refreshing…");
      location.reload();
    } catch {
      setState("Upload failed. Use a JPG, PNG, or WebP within the size limit.");
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        ref={input}
        aria-label={`Choose ${kind} image`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="text-sm"
      />
      <Button type="button" size="sm" onClick={upload}>
        Upload {kind}
      </Button>
      {state && (
        <span role="status" className="text-muted-foreground text-sm">
          {state}
        </span>
      )}
    </div>
  );
}
