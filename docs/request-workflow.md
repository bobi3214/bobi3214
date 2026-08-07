# Request workflow and authorization

1. A verified traveler submits a request for another host’s available listing.
2. PostgreSQL stores the pending request, initial history event, and host notification in one serializable transaction.
3. The host reviews the traveler’s public profile, badges, languages, interests, completed-trip count, and introduction.
4. The host may ask a question, decline, report the traveler, or approve.
5. Approval rechecks traveler status, listing availability, blocked dates, and overlapping approved trips.
6. A `Trip`, `TripGuest` rows, `TripStatusHistory`, and notification are created transactionally.
7. Either party may cancel an approved future stay under the role rules. The host must provide a reason.
8. After departure, the host can mark the stay completed and a review reminder is stored.

Authorization deliberately returns `404` when an unrelated user requests another member’s request or trip. Travelers cannot modify approved requests or identity fields. Hosts cannot approve suspended, deactivated, or deleted travelers and cannot change traveler identity.

Notifications are database-backed. Phase 9 may deliver them in real time; Phase 8 only guarantees durable creation.
