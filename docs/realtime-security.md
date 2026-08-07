# Real-time security

- The Socket.IO handshake decrypts the existing Auth.js HTTP-only session cookie. Tokens and cookies are never logged.
- Only active, verified, non-deleted users connect or call messaging services.
- HTTP operations, socket room joins, sends, typing, and reads check PostgreSQL membership.
- Sender IDs come only from the session/socket. Client sender, role, and email values are ignored.
- Listing, stay, and trip contexts are validated against actual participants.
- Text, cursor parameters, context, and typing payloads use Zod. React renders messages as plain text.
- Conversation creation, sends, and uploads use in-memory rate limits.
- Message image upload and retrieval both require membership; MIME, magic bytes, size, extension, filenames, and paths are constrained.

## Distributed production

Presence, typing expiry, rate limits, and rooms are currently single-process. Multi-instance production requires the Socket.IO Redis adapter or equivalent, shared expiring presence, shared rate limits, and an outbox/broker for reliable post-commit broadcasts. Sticky sessions alone do not provide cross-node correctness.
