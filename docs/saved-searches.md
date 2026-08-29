# Saved and recent searches

Saved searches reuse Phase 7's strict search-filter schema. They can be created, updated, deleted, and run again; `lastUsedAt` records use without changing the stored validated filter object.

Recent searches are private, deduplicated by a server-generated SHA-256 hash of validated filters, and limited to the 20 most recent rows. Repeated searches move to the latest position. Individual and bulk deletion are ownership-scoped.

Search → validated filters → PostgreSQL → saved search → run again through the existing Phase 7 search API. No arbitrary JSON or browser-supplied owner IDs are accepted.
