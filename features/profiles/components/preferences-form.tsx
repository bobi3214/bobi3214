"use client";
import axios from "axios";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/components/ui/button";
const inputClass = "border-input bg-background rounded-xl border px-3 py-2.5";
type PreferenceValue = string | number | boolean | null | undefined;
type PreferenceRecord = Record<string, PreferenceValue>;
type PreferenceDefaults = {
  travel?: PreferenceRecord | null;
  hosting?: PreferenceRecord | null;
  availability?: PreferenceRecord | null;
};
export function PreferencesForm({
  isHost,
  defaults,
}: {
  isHost: boolean;
  defaults: PreferenceDefaults;
}) {
  const [message, setMessage] = useState("");
  const [travel, setTravel] = useState(defaults.travel ?? {});
  const [hosting, setHosting] = useState(defaults.hosting ?? {});
  const [availability, setAvailability] = useState(
    defaults.availability ?? { status: "NOT_AVAILABLE" },
  );
  const set = (
    target: PreferenceRecord,
    update: Dispatch<SetStateAction<PreferenceRecord>>,
    key: string,
    value: PreferenceValue,
  ) => update({ ...target, [key]: value || null });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("Saving…");
    try {
      await axios.patch("/api/profile/preferences", {
        travel: {
          preferredDestinations: null,
          preferredProvinces: null,
          geographyPreference: null,
          urbanRuralPreference: null,
          trekkingInterest: false,
          trekkingExperience: null,
          travelStyle: null,
          tripPace: null,
          preferredActivities: null,
          smokingPreference: null,
          drinkingPreference: null,
          petComfort: null,
          accessibilityNeeds: null,
          dietaryNeeds: null,
          communicationStyle: null,
          preferredLanguage: null,
          culturalExchange: false,
          villageStayInterest: false,
          festivalExperience: false,
          travelCompanions: null,
          maximumStayDays: null,
          notes: null,
          ...travel,
        },
        hosting: isHost
          ? {
              hostingStatus: "NOT_HOSTING",
              acceptsChildren: true,
              acceptsPets: false,
              acceptsSmokers: false,
              acceptsSoloTravelers: true,
              acceptsCouples: true,
              acceptsInternational: true,
              acceptsDomestic: true,
              acceptsTrekkers: true,
              acceptsVolunteers: true,
              acceptsStudents: true,
              foodSharingAvailable: false,
              kitchenAccess: false,
              culturalGuidance: false,
              trekkingGuidance: false,
              festivalParticipation: false,
              minimumStay: null,
              maximumStay: null,
              minimumNoticeDays: null,
              preferredGuestCount: null,
              preferredGuests: null,
              drinkingRules: null,
              petRules: null,
              accessibilityDetails: null,
              guestGenderPreference: null,
              houseRules: null,
              notes: null,
              ...hosting,
            }
          : undefined,
        availability: {
          status: "NOT_AVAILABLE",
          note: null,
          startDate: null,
          endDate: null,
          ...availability,
        },
      });
      setMessage("Preferences saved.");
    } catch {
      setMessage("Preferences could not be saved.");
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-8">
      <fieldset className="grid gap-4">
        <legend className="font-display text-xl font-semibold">
          Travel preferences
        </legend>
        {[
          ["preferredDestinations", "Preferred destinations"],
          ["preferredProvinces", "Preferred provinces"],
          ["geographyPreference", "Mountain, hill, or Terai preference"],
          ["urbanRuralPreference", "Urban or rural preference"],
          ["tripPace", "Trip pace"],
          ["preferredActivities", "Preferred activities"],
          ["smokingPreference", "Smoking preference"],
          ["drinkingPreference", "Drinking preference"],
          ["petComfort", "Comfort around pets"],
          ["dietaryNeeds", "Dietary preferences"],
          ["accessibilityNeeds", "Accessibility needs"],
          ["communicationStyle", "Communication style"],
          ["preferredLanguage", "Preferred communication language"],
          ["travelCompanions", "Travel companions"],
          ["notes", "Travel notes"],
        ].map(([k, l]) => (
          <label key={k} className="grid gap-1 text-sm font-medium">
            {l}
            <input
              className={inputClass}
              value={String(travel[k] ?? "")}
              onChange={(e) => set(travel, setTravel, k, e.target.value)}
            />
          </label>
        ))}
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["trekkingInterest", "Interested in trekking"],
            ["culturalExchange", "Cultural exchange"],
            ["villageStayInterest", "Village stays"],
            ["festivalExperience", "Festival experiences"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(travel[key])}
                onChange={(event) =>
                  set(travel, setTravel, key, event.target.checked)
                }
              />
              {label}
            </label>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            Travel style
            <select
              className={inputClass}
              value={String(travel.travelStyle ?? "")}
              onChange={(e) =>
                set(travel, setTravel, "travelStyle", e.target.value)
              }
            >
              <option value="">Select</option>
              {[
                "BACKPACKER",
                "TREKKER",
                "CULTURAL_TRAVELER",
                "STUDENT",
                "VOLUNTEER",
                "DIGITAL_NOMAD",
                "FAMILY_TRAVELER",
                "BUDGET_TRAVELER",
                "ADVENTURE_TRAVELER",
              ].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Trekking experience
            <select
              className={inputClass}
              value={String(travel.trekkingExperience ?? "")}
              onChange={(e) =>
                set(travel, setTravel, "trekkingExperience", e.target.value)
              }
            >
              <option value="">Select</option>
              {["BEGINNER", "INTERMEDIATE", "EXPERIENCED", "ADVANCED"].map(
                (value) => (
                  <option key={value}>{value}</option>
                ),
              )}
            </select>
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          Maximum intended stay (days)
          <input
            type="number"
            min="1"
            max="365"
            className={inputClass}
            value={String(travel.maximumStayDays ?? "")}
            onChange={(event) =>
              set(
                travel,
                setTravel,
                "maximumStayDays",
                event.target.value ? Number(event.target.value) : null,
              )
            }
          />
        </label>
      </fieldset>
      {isHost ? (
        <fieldset className="grid gap-4">
          <legend className="font-display text-xl font-semibold">
            Hosting preferences
          </legend>
          <label className="grid gap-1 text-sm font-medium">
            Hosting status
            <select
              className={inputClass}
              value={String(hosting.hostingStatus ?? "NOT_HOSTING")}
              onChange={(e) =>
                set(hosting, setHosting, "hostingStatus", e.target.value)
              }
            >
              <option>NOT_HOSTING</option>
              <option>MAYBE</option>
              <option>ACCEPTING_GUESTS</option>
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["acceptsChildren", "Suitable for children"],
              ["acceptsPets", "Guests may bring pets"],
              ["acceptsSmokers", "Smoking permitted"],
              ["acceptsSoloTravelers", "Accepts solo travelers"],
              ["acceptsCouples", "Accepts couples"],
              ["acceptsInternational", "Accepts international travelers"],
              ["acceptsDomestic", "Accepts domestic travelers"],
              ["acceptsTrekkers", "Accepts trekkers"],
              ["acceptsVolunteers", "Accepts volunteers"],
              ["acceptsStudents", "Accepts students"],
              ["foodSharingAvailable", "Food sharing available"],
              ["kitchenAccess", "Kitchen access"],
              ["culturalGuidance", "Cultural guidance"],
              ["trekkingGuidance", "Trekking guidance"],
              ["festivalParticipation", "Festival participation"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(hosting[key])}
                  onChange={(event) =>
                    set(hosting, setHosting, key, event.target.checked)
                  }
                />
                {label}
              </label>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["minimumStay", "Minimum stay (days)"],
              ["maximumStay", "Maximum stay (days)"],
              ["minimumNoticeDays", "Minimum notice (days)"],
              ["preferredGuestCount", "Preferred guest count"],
            ].map(([key, label]) => (
              <label key={key} className="grid gap-1 text-sm font-medium">
                {label}
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={String(hosting[key] ?? "")}
                  onChange={(event) =>
                    set(
                      hosting,
                      setHosting,
                      key,
                      event.target.value ? Number(event.target.value) : null,
                    )
                  }
                />
              </label>
            ))}
          </div>
          {[
            ["preferredGuests", "Preferred guest profile"],
            ["drinkingRules", "Drinking rules"],
            ["petRules", "Pet rules"],
            ["houseRules", "House rules"],
            ["accessibilityDetails", "Accessibility details"],
            ["guestGenderPreference", "Guest gender preference (optional)"],
            ["notes", "Hosting notes"],
          ].map(([k, l]) => (
            <label key={k} className="grid gap-1 text-sm font-medium">
              {l}
              <input
                className={inputClass}
                value={String(hosting[k] ?? "")}
                onChange={(e) => set(hosting, setHosting, k, e.target.value)}
              />
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="bg-muted rounded-2xl p-4 text-sm">
          Hosting preferences are read-only for travelers. Becoming a host
          requires a future explicit role-upgrade workflow.
        </p>
      )}
      <fieldset className="grid gap-4">
        <legend className="font-display text-xl font-semibold">
          Availability
        </legend>
        <label className="grid gap-1 text-sm font-medium">
          Status
          <select
            className={inputClass}
            value={String(availability.status ?? "NOT_AVAILABLE")}
            onChange={(e) =>
              set(availability, setAvailability, "status", e.target.value)
            }
          >
            {["AVAILABLE", "MAYBE", "NOT_AVAILABLE", "TRAVELING"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Availability note
          <input
            className={inputClass}
            value={String(availability.note ?? "")}
            onChange={(e) =>
              set(availability, setAvailability, "note", e.target.value)
            }
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["startDate", "Available from"],
            ["endDate", "Available until"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-1 text-sm font-medium">
              {label}
              <input
                type="date"
                className={inputClass}
                value={String(availability[key] ?? "")}
                onChange={(event) =>
                  set(availability, setAvailability, key, event.target.value)
                }
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <Button>Save preferences</Button>
        {message && (
          <span role="status" className="ml-3 text-sm">
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
