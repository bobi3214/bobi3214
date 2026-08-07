# Notification preferences and email

`NotificationPreference` is one-to-one with `User`. Missing rows use safe enabled defaults and are created when settings are first opened. In-app categories and email categories have independent switches.

Transactional stay/host events are checked immediately after commit and removed before delivery when their in-app category is disabled. New-message preferences are checked inside the message transaction. Email fallback is reserved for important stay decisions, trip reminders, host decisions, and review reminders; message email is optional and disabled by default.

Email flow: `Business event → preference check → escaped template → existing mail service → SMTP`. Development without SMTP uses the existing safe mail fallback. Templates contain no tokens, addresses, coordinates, phone numbers, documents, or internal review notes. Action URLs must be internal paths and are combined with validated `NEXT_PUBLIC_APP_URL`.

Multi-node Socket.IO delivery and rate limits require Redis or equivalent. Scheduled reminders need an external scheduler. These limitations do not affect persisted notification history.
