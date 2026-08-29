# Reviews

Atithi reviews are verified-stay references. A review can be created only by the traveler or host attached to a completed `Trip`. The server derives the review direction, recipient, listing, and verified-stay status; clients cannot choose those identities.

Travelers review hosts for communication, hospitality, accuracy, cleanliness, safety, and location experience. Hosts review travelers for communication, respectfulness, house-rule compliance, and cleanliness. Every category and the overall rating use a 1–5 scale. Public comments are 10–3000 characters; private feedback is never returned by public queries.

One participant may write one review per trip and direction. Reviewers may edit for 48 hours. Deletes are soft deletes (`REMOVED` plus `deletedAt`). Only `PUBLISHED`, non-deleted reviews contribute to profile, listing, search, and trust aggregates.

Endpoints: `POST /api/reviews`, `GET/PATCH/DELETE /api/reviews/:id`, `GET /api/trips/:id/review-eligibility`, `GET /api/users/:username/reviews`, and `GET /api/listings/:slug/reviews`.
