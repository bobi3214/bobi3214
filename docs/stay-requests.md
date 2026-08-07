# Stay requests

Atithi stay requests are hospitality requests, not paid reservations. An active, verified traveler chooses a published listing, future dates, guest count, Nepal-focused trip purpose, introduction, expected arrival time, and optional notes. The server derives the traveler and listing host from the authenticated session and database.

## Lifecycle

`PENDING` can transition to `APPROVED`, `DECLINED`, or `CANCELLED_BY_TRAVELER`. Approval creates one `Trip` transactionally. An approved request can transition to `CANCELLED_BY_TRAVELER`, `CANCELLED_BY_HOST`, or `COMPLETED`. `EXPIRED` is reserved for scheduled expiration. Every state change is appended to `StayRequestHistory`; records are never silently deleted by the withdrawal endpoint.

While pending, travelers may edit dates and request details. Hosts may ask a clarification question without changing status, and the traveler may respond. Hosts may decline with a reason, report the traveler through the existing report model, or approve when the traveler and dates remain eligible.

Validation enforces future chronological dates, listing capacity, host maximum-stay and minimum-notice preferences, listing availability windows/blocks, ownership, and overlapping pending/approved requests.

## API

- `POST|GET /api/stay-requests`
- `GET|PATCH|DELETE /api/stay-requests/:id`
- `GET /api/host/requests`

Mutation errors use stable codes with safe messages. Public/private projections never include phone numbers, exact addresses, walking instructions, emergency notes, or internal host notes.
