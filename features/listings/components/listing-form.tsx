"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NEPAL_PROVINCES } from "@/features/profiles/constants/profile";
import { listingSchema } from "@/features/listings/schemas/listing";
import { NEPAL_REGIONS, TOURISM_TAGS } from "@/features/search/constants";
const input = "border-input bg-background rounded-xl border px-3 py-2.5";
const defaults = {
  title: "",
  summary: "",
  description: "",
  type: "FAMILY_HOME",
  status: "DRAFT",
  country: "Nepal",
  province: "Bagmati Province",
  district: "",
  municipality: "",
  city: "",
  generalArea: "",
  region: "Hill",
  tourismTags: [],
  approximateLatitude: null,
  approximateLongitude: null,
  capacity: 2,
  maximumGuests: 2,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  accessibility: null,
  emergencyNotes: null,
  privateHostNotes: null,
  transportationInfo: null,
  nearestAirport: null,
  nearestBusStation: null,
  walkingInstructions: null,
  publicTransportAvailable: false,
  pickupAvailable: false,
  firstAidAvailable: false,
  fireExtinguisher: false,
  womenFriendly: false,
  familyFriendly: false,
  trekkingGuideAvailable: false,
  localGuideAvailable: false,
  amenityIds: [],
  languageIds: [],
  rules: [],
  attractions: [],
};
export function ListingForm({
  listingId,
  initial,
  amenities = [],
  languages = [],
}: {
  listingId?: string;
  initial?: Record<string, unknown>;
  amenities?: { id: string; name: string }[];
  languages?: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [value, setValue] = useState({ ...defaults, ...initial });
  const [message, setMessage] = useState("");
  const set = (key: string, next: unknown) =>
    setValue((current) => ({ ...current, [key]: next }));
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = listingSchema.safeParse(value);
    if (!parsed.success) {
      setMessage(
        parsed.error.issues[0]?.message ??
          "Please correct the listing details.",
      );
      return;
    }
    setMessage("Saving…");
    try {
      const response = listingId
        ? await axios.patch(`/api/listings/${listingId}`, parsed.data)
        : await axios.post("/api/listings", parsed.data);
      const id = response.data.data.id;
      setMessage("Listing saved.");
      router.push(`/host/listings/${id}`);
      router.refresh();
    } catch (error) {
      setMessage(
        axios.isAxiosError(error)
          ? (error.response?.data?.error?.message ??
              "Listing could not be saved.")
          : "Listing could not be saved.",
      );
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["title", "Title"],
          ["summary", "Short summary"],
          ["district", "District"],
          ["municipality", "Municipality"],
          ["city", "City / village"],
          ["generalArea", "General public area (never a street address)"],
        ].map(([key, label]) => (
          <label key={key} className="grid gap-1 text-sm font-medium">
            {label}
            <input
              className={input}
              value={String(value[key as keyof typeof value] ?? "")}
              onChange={(e) => set(key, e.target.value)}
            />
          </label>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium">
          Province
          <select
            className={input}
            value={String(value.province)}
            onChange={(e) => set("province", e.target.value)}
          >
            {NEPAL_PROVINCES.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Region
          <select
            className={input}
            value={String(value.region ?? "")}
            onChange={(e) => set("region", e.target.value)}
          >
            {NEPAL_REGIONS.map((region) => (
              <option key={region}>{region}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Property type
          <select
            className={input}
            value={String(value.type)}
            onChange={(e) => set("type", e.target.value)}
          >
            {[
              "FAMILY_HOME",
              "HOMESTAY",
              "APARTMENT",
              "GUEST_ROOM",
              "SHARED_ROOM",
              "VILLAGE_HOUSE",
              "FARM_STAY",
              "TREKKING_LODGE",
              "ECO_LODGE",
              "COMMUNITY_HOMESTAY",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium">
        Description
        <textarea
          className={input}
          rows={8}
          value={String(value.description)}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-5">
        {[
          ["capacity", "Capacity"],
          ["maximumGuests", "Max guests"],
          ["bedrooms", "Bedrooms"],
          ["beds", "Beds"],
          ["bathrooms", "Bathrooms"],
        ].map(([key, label]) => (
          <label key={key} className="grid gap-1 text-sm font-medium">
            {label}
            <input
              type="number"
              min="0"
              className={input}
              value={String(value[key as keyof typeof value] ?? "")}
              onChange={(e) => set(key, Number(e.target.value))}
            />
          </label>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ["publicTransportAvailable", "Public transport available"],
          ["pickupAvailable", "Pickup available"],
          ["firstAidAvailable", "First aid available"],
          ["fireExtinguisher", "Fire extinguisher"],
          ["womenFriendly", "Women-friendly"],
          ["familyFriendly", "Family-friendly"],
          ["trekkingGuideAvailable", "Trekking guide available"],
          ["localGuideAvailable", "Local guide available"],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(value[key as keyof typeof value])}
              onChange={(e) => set(key, e.target.checked)}
            />
            {label}
          </label>
        ))}
      </div>
      <fieldset className="grid gap-3">
        <legend className="font-display text-xl font-semibold">
          Tourism experiences
        </legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TOURISM_TAGS.map((tag) => (
            <label key={tag} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={(value.tourismTags as string[]).includes(tag)}
                onChange={(event) =>
                  set(
                    "tourismTags",
                    event.target.checked
                      ? [...(value.tourismTags as string[]), tag]
                      : (value.tourismTags as string[]).filter(
                          (item) => item !== tag,
                        ),
                  )
                }
              />
              {tag.replaceAll("_", " ")}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="font-display text-xl font-semibold">
          Amenities
        </legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map((amenity) => (
            <label key={amenity.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={(value.amenityIds as string[]).includes(amenity.id)}
                onChange={(event) =>
                  set(
                    "amenityIds",
                    event.target.checked
                      ? [...(value.amenityIds as string[]), amenity.id]
                      : (value.amenityIds as string[]).filter(
                          (id) => id !== amenity.id,
                        ),
                  )
                }
              />
              {amenity.name}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="font-display text-xl font-semibold">
          Languages spoken
        </legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((language) => (
            <label
              key={language.id}
              className="flex items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={(value.languageIds as string[]).includes(language.id)}
                onChange={(event) =>
                  set(
                    "languageIds",
                    event.target.checked
                      ? [...(value.languageIds as string[]), language.id]
                      : (value.languageIds as string[]).filter(
                          (id) => id !== language.id,
                        ),
                  )
                }
              />
              {language.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm font-medium">
        House rules (one per line)
        <textarea
          className={input}
          rows={5}
          value={(value.rules as string[]).join("\n")}
          onChange={(event) =>
            set(
              "rules",
              event.target.value
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean),
            )
          }
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["nearestAirport", "Nearest airport"],
          ["nearestBusStation", "Nearest bus station"],
        ].map(([key, label]) => (
          <label key={key} className="grid gap-1 text-sm font-medium">
            {label}
            <input
              className={input}
              value={String(value[key as keyof typeof value] ?? "")}
              onChange={(event) => set(key, event.target.value || null)}
            />
          </label>
        ))}
      </div>
      {[
        ["transportationInfo", "Transportation information"],
        ["walkingInstructions", "Walking instructions"],
        ["accessibility", "Accessibility"],
        ["emergencyNotes", "Emergency notes (private)"],
        ["privateHostNotes", "Host notes (private)"],
      ].map(([key, label]) => (
        <label key={key} className="grid gap-1 text-sm font-medium">
          {label}
          <textarea
            className={input}
            rows={3}
            value={String(value[key as keyof typeof value] ?? "")}
            onChange={(event) => set(key, event.target.value || null)}
          />
        </label>
      ))}
      <label className="grid gap-1 text-sm font-medium">
        Nearby attractions (type | name | distance, one per line)
        <textarea
          className={input}
          rows={5}
          value={(
            value.attractions as {
              type: string;
              name: string;
              distance?: string | null;
            }[]
          )
            .map((item) =>
              [item.type, item.name, item.distance].filter(Boolean).join(" | "),
            )
            .join("\n")}
          onChange={(event) =>
            set(
              "attractions",
              event.target.value
                .split("\n")
                .map((line) => {
                  const [type, name, distance] = line
                    .split("|")
                    .map((part) => part.trim());
                  return { type, name, distance: distance || null };
                })
                .filter((item) => item.type && item.name),
            )
          }
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Publishing status
        <select
          className={input}
          value={String(value.status)}
          onChange={(e) => set("status", e.target.value)}
        >
          <option>DRAFT</option>
          <option>PUBLISHED</option>
          <option>PAUSED</option>
        </select>
      </label>
      <div>
        <Button>{listingId ? "Save changes" : "Create listing"}</Button>
        {message && (
          <span role="status" className="ml-3 text-sm">
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
