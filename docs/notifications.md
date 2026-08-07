# Phase 10 notifications

PostgreSQL is the source of truth for notifications. The canonical center is `/notifications`; preferences live at `/settings/notifications`.

Flow: `Business event → Notification service/repository → Prisma → PostgreSQL → Socket.IO user room → TanStack Query → bell and notification center`.

The center supports all/unread and stay, message, host, trip, review, and system filters; page-based pagination; unread counts; idempotent single/bulk reads; ownership-scoped deletion; and safe internal actions. Unread counts use `count`, not loaded notification rows. Existing recipient/read and recipient/created indexes support the hot queries.

Notification records are preserved by default. Users may delete individual items. No automatic retention cleanup removes system or audit-relevant records in Phase 10.

Socket.IO emits `notification:new`, `notification:read`, `notification:read-all`, and `notification:count` to the existing `user:<id>` room only after persistence. PostgreSQL history survives refreshes and restarts.
