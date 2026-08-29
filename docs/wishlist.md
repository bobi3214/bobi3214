# Wishlist and saved hosts

Atithi uses the normalized `Wishlist` model for both listing and host saves. Exactly one of `listingId` or `hostId` is written by the service. Database uniqueness on `(userId, listingId)` and `(userId, hostId)` prevents duplicates. All writes derive `userId` from the verified session.

Public projections exclude email, phone, private addresses, exact coordinates, and administrative data. Unpublished/deleted listings and inactive/deleted hosts are filtered. The canonical pages are `/wishlist`, `/saved/listings`, and `/saved/hosts`.

Flow: Save button → authenticated Route Handler → Zod → wishlist service → Prisma → PostgreSQL → TanStack Query cache.
