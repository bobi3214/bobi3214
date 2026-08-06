"use client";

import { ListingType } from "@/generated/prisma/enums";
import { NEPAL_PROVINCES } from "@/features/profiles/constants/profile";
import { TOURISM_TAGS } from "../constants";

export type FilterValues = Record<string, string>;
const inputClass =
  "border-border bg-background w-full rounded-xl border px-3 py-2 text-sm";

export function ProvinceFilter({
  value,
  onChange,
}: {
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      Province
      <select
        className={inputClass}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All provinces</option>
        {NEPAL_PROVINCES.map((province) => (
          <option key={province}>{province}</option>
        ))}
      </select>
    </label>
  );
}
export function DistrictFilter({
  value,
  onChange,
}: {
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      District
      <input
        className={inputClass}
        value={value ?? ""}
        maxLength={80}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
export function AmenityFilter({
  value,
  onChange,
}: {
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      Amenities{" "}
      <span className="text-muted-foreground text-xs">
        Comma-separated slugs
      </span>
      <input
        className={inputClass}
        value={value ?? ""}
        placeholder="wifi, hot-water"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
export function LanguageFilter({
  value,
  onChange,
}: {
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      Languages{" "}
      <span className="text-muted-foreground text-xs">
        Comma-separated codes
      </span>
      <input
        className={inputClass}
        value={value ?? ""}
        placeholder="ne, en"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function FilterSidebar({
  filters,
  onChange,
  onApply,
}: {
  filters: FilterValues;
  onChange: (key: string, value: string) => void;
  onApply: () => void;
}) {
  return (
    <aside className="border-border bg-card h-fit rounded-3xl border p-5">
      <h2 className="font-display text-xl font-semibold">Filters</h2>
      <div className="mt-4 grid gap-4">
        <ProvinceFilter
          value={filters.province}
          onChange={(v) => onChange("province", v)}
        />
        <DistrictFilter
          value={filters.district}
          onChange={(v) => onChange("district", v)}
        />
        <label className="grid gap-1 text-sm">
          Municipality
          <input
            className={inputClass}
            value={filters.municipality ?? ""}
            onChange={(e) => onChange("municipality", e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          City
          <input
            className={inputClass}
            value={filters.city ?? ""}
            onChange={(e) => onChange("city", e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Village / general area
          <input
            className={inputClass}
            value={filters.village ?? ""}
            onChange={(e) => onChange("village", e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Region
          <select
            className={inputClass}
            value={filters.region ?? ""}
            onChange={(e) => onChange("region", e.target.value)}
          >
            <option value="">All regions</option>
            <option>Himalayan</option>
            <option>Hill</option>
            <option>Terai</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Property type
          <select
            className={inputClass}
            value={filters.types ?? ""}
            onChange={(e) => onChange("types", e.target.value)}
          >
            <option value="">All types</option>
            {Object.values(ListingType).map((type) => (
              <option key={type} value={type}>
                {type.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Tourism interest
          <select
            className={inputClass}
            value={filters.tourism ?? ""}
            onChange={(e) => onChange("tourism", e.target.value)}
          >
            <option value="">Any</option>
            {TOURISM_TAGS.map((tag) => (
              <option key={tag}>{tag.replaceAll("_", " ")}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">
            Guests
            <input
              className={inputClass}
              type="number"
              min="1"
              max="30"
              value={filters.guests ?? ""}
              onChange={(e) => onChange("guests", e.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Bedrooms
            <input
              className={inputClass}
              type="number"
              min="0"
              max="30"
              value={filters.bedrooms ?? ""}
              onChange={(e) => onChange("bedrooms", e.target.value)}
            />
          </label>
        </div>
        <AmenityFilter
          value={filters.amenities}
          onChange={(v) => onChange("amenities", v)}
        />
        <LanguageFilter
          value={filters.languages}
          onChange={(v) => onChange("languages", v)}
        />
        <label className="grid gap-1 text-sm">
          Available on
          <input
            className={inputClass}
            type="date"
            value={filters.availableOn ?? ""}
            onChange={(e) => onChange("availableOn", e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Nearby radius
          <select
            className={inputClass}
            value={filters.radius ?? "10"}
            onChange={(e) => onChange("radius", e.target.value)}
          >
            {[2, 5, 10, 25, 50].map((radius) => (
              <option key={radius} value={radius}>
                {radius} km
              </option>
            ))}
          </select>
        </label>
        {[
          ["verifiedHost", "Verified host"],
          ["womenFriendly", "Women-friendly"],
          ["familyFriendly", "Family-friendly"],
          ["trekkingGuide", "Trekking guide"],
          ["localGuide", "Local guide"],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters[key] === "true"}
              onChange={(e) => onChange(key, e.target.checked ? "true" : "")}
            />
            {label}
          </label>
        ))}
        <button
          onClick={onApply}
          className="bg-primary text-primary-foreground rounded-xl px-4 py-2 font-semibold"
        >
          Apply filters
        </button>
      </div>
    </aside>
  );
}
