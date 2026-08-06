# Profile system

Phase 5 adds a feature-oriented profile module under `features/profiles`. Route Handlers authenticate the session, validate input with shared Zod schemas, call services, and return the standard API envelope. Services coordinate business rules; repositories own Prisma reads; permission helpers centralize ownership, public-status, and host-role checks.

Private pages are `/profile`, `/profile/edit`, `/profile/preferences`, and `/profile/privacy`. Public profiles use `/u/[username]`. Public projection never returns password, token, email, exact coordinates, private address, evidence keys, or review notes. Suspended, deactivated, deleted, undiscoverable, and unknown profiles share a safe unavailable state.

Languages and interests use normalized many-to-many tables. Social links are protocol validated, normalized, unique by platform, visibility controlled, and rendered with `noopener noreferrer`. Travel preferences belong to every profile. Host preference mutation requires `HOST` or `ADMIN` and never upgrades a role. Profile-level availability is intentionally separate from listing calendars.

Completion is computed, not persisted. Weighted inputs are avatar, cover, biography, location, occupation, education, languages, interests, travel preferences, one approved verification, and host preferences for hosts. Phone is not required, and completion is explicitly not verification.

Endpoints include `GET/PATCH /api/profile`, preference and privacy `GET/PATCH` routes, language/interest/social-link `GET/PUT` routes, avatar and cover `POST/DELETE` routes, and `GET /api/users/[username]`.

Listing creation, bookings, reviews, verification evidence submission, role upgrades, and moderation remain future work.

## Nepal-first extensions

Profiles default to Nepal and `Asia/Kathmandu`, support all seven provinces plus district, municipality, city, private ward/general-area data, trekking experience, Nepal-oriented travel styles, cultural exchange preferences, and host compatibility settings. Nepal mobile numbers beginning with 97 or 98 are normalized to `+977` storage. The public location is limited to city, district, province, and Nepal.

Completion returns `completionPercentage`, `missingItems`, and up to three `recommendedNextSteps`. It does not require a phone number and does not represent identity verification.
