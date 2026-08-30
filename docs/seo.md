# Phase 14 SEO strategy

The root layout supplies a metadata base, title template, description, canonical, Open Graph, and Twitter card. Public listing pages generate safe title/description/canonical/social metadata from published data and emit escaped `Accommodation` JSON-LD. Aggregate ratings are emitted only when real published aggregates exist. Private addresses and exact coordinates never enter metadata or structured data.

Public profile metadata is generated with an anonymous privacy projection. Only ACTIVE, non-deleted profiles with PUBLIC discoverability can be indexed or included in the sitemap; members-only/private/unavailable profiles return noindex metadata or a privacy-preserving 404.

`robots.txt` allows public marketing, listing, discovery, and profile paths and disallows APIs, admin, dashboard, messages, notifications, settings, plans, profile management, and host workspaces. The dynamic sitemap includes static public pages, published listings owned by active users, and public active profiles. Search/filter combinations are not included, avoiding duplicate query URL indexing.

Public pages are server rendered. Missing/hidden resources use the shared 404 and do not disclose existence. Manual deployment verification should inspect rendered canonical tags, robots, sitemap, and JSON-LD against the production HTTPS origin.
