"use client";
import axios from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
type Option = { id: string; name: string };
export function CollectionsForm({
  languages,
  interests,
  selectedLanguages,
  selectedInterests,
}: {
  languages: Option[];
  interests: Option[];
  selectedLanguages: string[];
  selectedInterests: string[];
}) {
  const [langs, setLangs] = useState(selectedLanguages);
  const [ints, setInts] = useState(selectedInterests);
  const [msg, setMsg] = useState("");
  async function save() {
    setMsg("Saving…");
    try {
      await Promise.all([
        axios.put("/api/profile/languages", {
          languages: langs.map((languageId) => ({
            languageId,
            proficiency: "CONVERSATIONAL",
            isNative: false,
          })),
        }),
        axios.put("/api/profile/interests", { interestIds: ints }),
      ]);
      setMsg("Languages and interests saved.");
    } catch {
      setMsg("Selections could not be saved.");
    }
  }
  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="font-semibold">Languages</legend>
        <p className="text-muted-foreground mb-3 text-sm">
          Choose up to 12. Proficiency can be refined through the API.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {languages.map((x) => (
            <label key={x.id} className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={langs.includes(x.id)}
                onChange={(e) =>
                  setLangs(
                    e.target.checked
                      ? [...langs, x.id]
                      : langs.filter((id) => id !== x.id),
                  )
                }
              />
              {x.name}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-semibold">Interests</legend>
        <p className="text-muted-foreground mb-3 text-sm">Choose up to 16.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {interests.map((x) => (
            <label key={x.id} className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={ints.includes(x.id)}
                onChange={(e) =>
                  setInts(
                    e.target.checked
                      ? [...ints, x.id]
                      : ints.filter((id) => id !== x.id),
                  )
                }
              />
              {x.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <Button type="button" onClick={save}>
          Save selections
        </Button>
        {msg && (
          <span role="status" className="ml-3 text-sm">
            {msg}
          </span>
        )}
      </div>
    </div>
  );
}
