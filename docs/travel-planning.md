# Private travel planning

A `TravelPlan` is a private, flexible traveler artifact. It is not a `Trip` and never indicates host approval. `Trip` remains the Phase 8 source of truth for actual stays.

Plans support IDEA, PLANNING, READY, COMPLETED, and ARCHIVED states, optional dates, description, private notes, and ordered listing, host, or destination items. Every query is scoped to the session owner. Listing and host items are validated against current public/account state and duplicates are blocked by database constraints.

Approximate listing coordinates may support map links; private host coordinates are never selected. Listing items link into the existing Phase 8 stay-request flow and host items link to existing profiles/messaging. `/travel-history` reads completed trips directly rather than duplicating them.

Flow: Traveler → form → authenticated Route Handler → Zod → travel-plan service → Prisma transaction/ownership filters → PostgreSQL → private UI.
