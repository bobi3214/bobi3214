# Phase 14 performance strategy

Public search filtering executes in PostgreSQL. Normal searches use `count`, `skip`, and bounded `take` (maximum page size 24); coordinate/radius search caps its candidate set at 200 before Haversine filtering. Map responses remain capped and expose marker fields plus deterministically displaced public coordinates, never private coordinates.

Prisma queries use explicit selects, bounded pagination, counts, and transactions. Existing compound indexes cover published listings, status/date workflows, conversation messages, unread notifications, reviews, reports, and owner-scoped plans; no redundant Phase 14 migration was necessary.

Next.js compresses responses and optimizes images to AVIF/WebP with a one-day minimum cache. Remote images are restricted to the Google profile-image host. Listing cards/galleries provide dimensions and responsive sizes; the Leaflet map is already dynamically imported and list results remain the accessible primary alternative.

Private APIs send `private, no-store`. Public Server Components render listing/profile content and metadata on the server. Dynamic public sitemap queries are intentionally uncached for correctness. Safe future improvements are Redis-backed public cache tags, PostgreSQL full-text search/PostGIS, object-storage thumbnails, and production Web Vitals monitoring.
