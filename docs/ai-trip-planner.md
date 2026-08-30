# AI trip planner

The planner is deterministic. Inputs are destination, inclusive dates (maximum 14 days), 1–20 guests, purpose, style and bounded interests. Zod validates them and the authenticated verified session supplies the owner ID.

The service obtains eligible recommendations, requires a real destination match, and constructs an interest-based daily outline. Every displayed Atithi stay ID is selected from PostgreSQL; an unknown destination or destination without eligible hosts returns `DESTINATION_UNAVAILABLE` instead of invented data.

With `save: true`, one transaction creates an editable `TravelPlan`, a destination item, and distinct listing items. The client links to the existing Phase 12 editor. The endpoint is rate-limited.

No external AI provider is configured or required. `lib/ai/provider.ts` is only an extension seam. A future provider must treat all input as untrusted, validate structured output with Zod, verify every database ID server-side, and fall back to this algorithm. Suggested plans are not live transport, permit, weather or safety advice.
