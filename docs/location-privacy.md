# Location privacy

Hosts provide an approximate map point. Exact addresses remain private and are excluded from every public projection. Phase 7 adds a second boundary: map coordinates are deterministically displaced by roughly 250–500 metres before serialization.

The displacement is stable per listing. Radius matching uses the stored approximate point, while responses contain only the displaced point. Search cards expose broad Nepal location fields—never street address, house number, private host notes, emergency notes, or walking instructions.

Exact meeting details belong only in a future approved-booking workflow. They must not be added to search, listing, suggestion, nearby, structured-data, or map responses.

Automated tests verify that public coordinates are stable, displaced, and bounded.
