# Host module

Only active `HOST` and `ADMIN` accounts enter the host workspace or mutate listings. The server derives the host ID from Auth.js; client-supplied host IDs are never accepted. Hosts can manage only their own records, while administrators may use the management APIs across owners. Deletion is soft deletion and archives the listing.

The host workspace provides dashboard totals, listing management, create/edit forms, and private detail views. Drafts are the safe default. Publishing is explicit, and no payment or booking-request behavior exists in this phase.

Listing images use the replaceable local storage abstraction under `uploads/listings`. JPEG, PNG, and WebP files are signature checked, capped at 10 MB, assigned random filenames, and stored by relative key. Up to 20 photos are accepted per listing. Cloud storage, drag-and-drop persistence, and image transformations can replace this adapter later.
