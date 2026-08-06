# Profile privacy

Profile privacy is enforced in server services, not only in React. Each public request checks account status, soft deletion, discoverability, viewer authentication, ownership, and admin role before projecting fields.

Visibility values are `PUBLIC`, `MEMBERS_ONLY`, and `PRIVATE`. Phone, birth date, age, and ward default to private. Email, password data, verification evidence, exact coordinates, general area, and private addresses are never part of public profile records. Approved verification types may appear as badges; evidence and review notes never do.

Suspended, deactivated, soft-deleted, private, and unknown profiles share the same unavailable response to avoid account enumeration. Social links are independently visibility-controlled and accept only HTTP(S) URLs.
