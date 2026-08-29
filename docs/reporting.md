# Reporting

Authenticated, verified members can report users, listings, messages, and reviews. The backend validates that the target exists, requires conversation membership for message reports, prevents self-reporting, rejects duplicate open reports for the same target and reason, fixes new status to `OPEN`, and rate-limits report creation.

Reasons are `HARASSMENT`, `HATE_OR_ABUSE`, `SPAM`, `FRAUD_OR_SCAM`, `PRIVACY_OR_SAFETY`, `INACCURATE_CONTENT`, and `OTHER`. Descriptions are limited to 2000 characters. Reports are private and never appear in public review payloads.

Endpoints: `POST /api/reports`, `GET /api/reports/mine`, and `POST /api/reviews/:id/report`. Moderation may set a review to `HIDDEN`, `UNDER_REVIEW`, or `REMOVED`; only `PUBLISHED` reviews appear publicly.
