# Notification events

Phase 8 creates events for new, approved, declined, clarified, cancelled, upcoming, and completed stays. Completing a trip creates separate traveler-to-host and host-to-traveler review reminders without implementing reviews.

Phase 9 creates `MESSAGE_RECEIVED` in the same transaction as the message. The real-time message and notification are emitted after persistence. A recipient viewing the active chat receives the message and bell count but no separate toast, avoiding duplicate noisy UI.

Host application submission, approval, rejection, and withdrawal use persisted existing host notification types and emit after their transactions commit. System, verification, and profile-reminder types are available through the centralized `createNotification` service for future authorized workflows.

Trip reminders are generated idempotently for trips beginning within three days. Phase 10 provides the admin-only manual endpoint `POST /api/admin/notifications/run-reminders`; it is not a production scheduler. Production may invoke the same service with Vercel Cron, a Node worker, or a BullMQ/Redis worker.
