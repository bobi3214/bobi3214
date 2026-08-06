"use client";
import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const fields = [
  "discoverability",
  "fullName",
  "city",
  "country",
  "province",
  "district",
  "ward",
  "birthDate",
  "age",
  "phone",
  "occupation",
  "education",
  "lastActive",
  "languages",
  "interests",
  "socialLinks",
  "travelPreferences",
  "hostingPreferences",
  "availability",
  "culturalInterests",
  "trekkingExperience",
] as const;
type Field = (typeof fields)[number];
type Visibility = "PUBLIC" | "MEMBERS_ONLY" | "PRIVATE";
type Values = Record<Field, Visibility>;

export function PrivacyForm({ defaults }: { defaults: Values }) {
  const [values, setValues] = useState(defaults);
  const [message, setMessage] = useState("");
  return (
    <form
      className="grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setMessage("Saving…");
        try {
          await axios.patch("/api/profile/privacy", values);
          setMessage("Privacy settings saved.");
        } catch {
          setMessage("Privacy settings could not be saved.");
        }
      }}
    >
      {fields.map((field) => (
        <label
          key={field}
          className="border-border flex items-center justify-between gap-4 border-b py-3 text-sm font-medium"
        >
          <span>
            {field
              .replace(/([A-Z])/g, " $1")
              .replace(/^./, (value) => value.toUpperCase())}
          </span>
          <select
            value={values[field]}
            onChange={(event) =>
              setValues({
                ...values,
                [field]: event.target.value as Visibility,
              })
            }
            className="border-input bg-background rounded-lg border px-3 py-2"
          >
            <option value="PUBLIC">Public</option>
            <option value="MEMBERS_ONLY">Members only</option>
            <option value="PRIVATE">Private</option>
          </select>
        </label>
      ))}
      <div className="mt-3">
        <Button>Save privacy</Button>
        {message && (
          <span role="status" className="ml-3 text-sm">
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
