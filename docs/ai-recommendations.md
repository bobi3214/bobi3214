# AI recommendations

Atithi Phase 16 uses deterministic, explainable content-based ranking over a bounded set of at most 100 eligible PostgreSQL listings. It does not call an LLM.

## Eligibility and privacy

Candidates must be published, non-deleted, hosted by an active non-deleted user, meet guest capacity, not belong to the traveler, and (when dates are given) be available. Closed and temporarily unavailable listings receive no availability value and are excluded where destination discovery is performed. No messages, exact addresses/coordinates, contact details, private plan notes, verification documents, admin notes, or credentials are selected.

## Features and formula

Each feature is normalized to 0–1 and the weighted sum is clamped to 0–100:

`interest .20 + language .15 + destination .20 + travel purpose .10 + amenity/activity .10 + availability .10 + rating confidence .05 + approved verification .05 + wishlist/search/trip history .05`

Rating is damped when review count is low. Match thresholds are Excellent 90+, Great 80+, Good 70+, Fair 60+, and Other below 60. Reasons are emitted only for matched features. Ties use review count for deterministic ordering.

Cold-start users use request destination/dates/guests, availability, rating and trust. Empty profiles are marked incomplete. Destination recommendations aggregate only actual eligible listings. Candidate limits and response limits prevent unbounded reads.

Current diversity is supplied by destination alternatives on the dashboard; ranking itself remains relevance-first. Future implementations may replace the scorer behind the service with hybrid filtering, KNN, embeddings or learning-to-rank while retaining eligibility, DTO and explanation contracts.
