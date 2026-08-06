# Host listings

Phase 6 introduces Nepal-first hospitality listings for family homes, homestays, apartments, guest/shared rooms, village and farm stays, trekking/eco lodges, and community homestays. Listings have unique slugs, normalized amenity and language relations, ordered photos, house rules, nearby attractions, simple availability, transport and accessibility details.

Public queries return only published, non-deleted listings owned by active users. Public location is city/village, district, province, and Nepal. General area, private address, emergency notes, private host notes, and exact household coordinates are excluded. Approximate coordinates are reserved for coarse future map previews.

Endpoints are `GET/POST /api/listings`, `GET /api/listings/[slug]`, `PATCH/DELETE /api/listings/[id]`, photo routes below a listing ID, `PATCH /api/listings/[id]/availability`, and `GET /api/host/listings`. Public collection responses are paginated.
