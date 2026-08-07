# Phase 9 messaging

Atithi uses `/messages` and `/messages/[conversationId]`. PostgreSQL is the source of truth; Socket.IO only delivers committed changes.

Conversation creation accepts a recipient and optional listing, stay-request, or trip context. The session supplies the sender. A unique stable `directKey` prevents duplicate conversations for the same participants and context. Stay-request creation automatically creates its traveler/host conversation, and approval links it to the trip.

Messages support `TEXT`, `IMAGE`, and `SYSTEM`. Text is trimmed, plain text, and limited to 5,000 characters. History queries newest records with a database cursor and reverses pages for chronological display. Only senders can edit their text or soft-delete their messages.

Reads select unread IDs and insert receipts with one `createMany`, then update participant `lastReadAt`. Conversation unread counts use a filtered database count. Images are validated JPEG/PNG/WebP up to 10 MB, randomized under `uploads/messages`, and served only after membership authorization.
