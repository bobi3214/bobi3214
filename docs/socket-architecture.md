# Socket.IO architecture

`server.ts` attaches Socket.IO to the Next.js HTTP server. `lib/socket` isolates authentication, events, rooms, presence, transport registration, and the browser client.

HTTP: `Client → Route Handler → Zod → Authorization → Service → Prisma → PostgreSQL → Socket emit → Recipient`

Socket: `Event → Auth.js authentication → Membership → Zod → Service → Prisma → PostgreSQL → Room broadcast`

Rooms are `user:<userId>` and `conversation:<conversationId>`. Clients cannot freely join arbitrary rooms. Central events cover message send/new/delivered/read, typing start/stop, presence update, and conversation join/leave. Typing is ephemeral and expires after five seconds. Presence counts tabs per user; the final disconnect updates `User.lastSeenAt`.

The in-process hub lets Route Handlers broadcast after persistence. A dedicated future service should consume a transactional outbox or broker.
