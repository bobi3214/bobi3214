# Become a Host workflow

Atithi treats hosting as an approved capability, not a profile preference. A traveler cannot submit `role: HOST`, and no profile or listing endpoint changes a user's role.

## Workflow

1. An authenticated, email-verified, active `TRAVELER` saves one host application.
2. The traveler supplies Nepal location, accommodation, capacity, languages, experience, availability, and all safety acknowledgements.
3. Submission changes the application from `DRAFT` to `SUBMITTED`; the user's role remains `TRAVELER`.
4. An authenticated `ADMIN` approves or rejects the application through server-only endpoints.
5. Approval runs one serializable Prisma transaction. It rechecks eligibility, marks the application `APPROVED`, changes the user to `HOST`, and creates `HostPreference`, notification, and audit records.
6. Auth.js refreshes the database-backed role into the session. The approved user then completes `/host/onboarding` before creating a listing.

Statuses are `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, and `WITHDRAWN`. Submitted and under-review records are locked. A rejected or withdrawn application may be edited and resubmitted; the same database record is reused, so a user cannot have multiple active applications.

## Authorization and security

- Guests, hosts, admins, unverified accounts, suspended accounts, deactivated accounts, and soft-deleted accounts cannot apply.
- Travelers can read and change only the application inferred from their authenticated session.
- Only an active admin can approve or reject. The server never accepts an applicant or role ID from application form data.
- Rejection and withdrawal never change the user's role.
- Host dashboard and listing creation remain protected by database-backed `HOST`/`ADMIN` checks.
- Applications avoid identity documents and unnecessary sensitive data. Optional identity state is only a status label.

## Nepal fields

Country and timezone default to `Nepal` and `Asia/Kathmandu`. Applications support province, district, municipality, city/village, Nepal-focused accommodation types, guest capacity, and languages spoken.

## Development auto-approval

`HOST_APPLICATION_AUTO_APPROVE=false` is the safe default. When set to `true`, submission auto-approves only when `NODE_ENV=development`. Production ignores the flag. Auto-approval uses the same transaction and eligibility checks as admin approval, with a system audit actor.

## Notifications and audit

Submission, approval, rejection, and withdrawal create persisted notifications. Submission, approval, rejection, and withdrawal also create `AuditLog` entries without sensitive application content.
