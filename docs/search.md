# Search and discovery

Phase 7 uses one validated search contract in `features/search/schemas/search.ts` and one Prisma query service in `features/search/services/search-service.ts`. `/api/search` and `/api/listings` expose the same public, paginated result shape. Zod bounds query text, multi-select filters, coordinates, page numbers, and page size.

Search covers listing titles, Nepal location fields, host names, and usernames with PostgreSQL case-insensitive partial matching. A bounded candidate set is ranked by exact and partial field relevance. Rating and review sorts use joined public review data without N+1 queries. Recently added, views, rating, reviews, alphabetical, and relevance sorts are supported.

Filters include all seven provinces, district, municipality, city, village/general area, geographic region, property type, tourism tags, capacity, rooms, amenities, languages, availability, verified host, women/family friendliness, and guide availability. Amenities and languages use normalized join tables.

The browser uses TanStack Query caching and infinite pagination. Text search is debounced by 450 ms and suggestions by 300 ms. Active authenticated members can persist up to 50 saved searches and their latest 10 recent searches.

## Endpoints

- `GET /api/search` and `GET /api/listings`: discovery results
- `GET /api/search/suggestions`: locations, titles, and hosts
- `GET /api/listings/:slug`: one public listing
- `GET /api/nearby`: coordinate and radius-filtered results
- `GET /api/map/listings`: privacy-safe markers
- `GET|POST /api/saved-searches`, `DELETE /api/saved-searches/:id`
- `GET|POST|DELETE /api/recent-searches`

Saved and recent search endpoints require an active authenticated user. Persisted JSON is revalidated before storage.
