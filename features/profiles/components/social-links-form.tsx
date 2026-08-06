"use client";
import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
const platforms = [
  "WEBSITE",
  "INSTAGRAM",
  "FACEBOOK",
  "LINKEDIN",
  "X",
  "YOUTUBE",
  "GITHUB",
  "TIKTOK",
  "TRAVEL_BLOG",
] as const;
type LinkValue = {
  platform: (typeof platforms)[number];
  url: string;
  visibility: "PUBLIC" | "MEMBERS_ONLY" | "PRIVATE";
};
export function SocialLinksForm({ initial }: { initial: LinkValue[] }) {
  const [links, setLinks] = useState(initial);
  const [message, setMessage] = useState("");
  const valueFor = (platform: LinkValue["platform"]) =>
    links.find((link) => link.platform === platform);
  return (
    <form
      className="grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setMessage("Saving…");
        try {
          await axios.put("/api/profile/social-links", {
            links: links.filter((link) => link.url.trim()),
          });
          setMessage("Social links saved.");
        } catch {
          setMessage("Use complete http or https URLs.");
        }
      }}
    >
      {platforms.map((platform) => {
        const current = valueFor(platform);
        return (
          <div
            key={platform}
            className="grid gap-2 sm:grid-cols-[120px_1fr_150px] sm:items-center"
          >
            <label
              htmlFor={`social-${platform}`}
              className="text-sm font-medium"
            >
              {platform}
            </label>
            <input
              id={`social-${platform}`}
              type="url"
              value={current?.url ?? ""}
              onChange={(event) =>
                setLinks([
                  ...links.filter((link) => link.platform !== platform),
                  {
                    platform,
                    url: event.target.value,
                    visibility: current?.visibility ?? "PUBLIC",
                  },
                ])
              }
              placeholder="https://"
              className="border-input bg-background rounded-xl border px-3 py-2"
            />
            <select
              aria-label={`${platform} visibility`}
              value={current?.visibility ?? "PUBLIC"}
              onChange={(event) =>
                setLinks([
                  ...links.filter((link) => link.platform !== platform),
                  {
                    platform,
                    url: current?.url ?? "",
                    visibility: event.target.value as LinkValue["visibility"],
                  },
                ])
              }
              className="border-input bg-background rounded-xl border px-3 py-2"
            >
              <option value="PUBLIC">Public</option>
              <option value="MEMBERS_ONLY">Members only</option>
              <option value="PRIVATE">Private</option>
            </select>
          </div>
        );
      })}
      <div>
        <Button>Save social links</Button>
        {message && (
          <span role="status" className="ml-3 text-sm">
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
