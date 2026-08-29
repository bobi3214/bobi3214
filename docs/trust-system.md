# Trust system

Trust indicators are factual projections of stored data, not endorsements or invented scores. Public summaries may show email/approved verification records, approved host status, completed-trip count, verified-stay review count and average, and member-since year.

`TRAVELER_TO_HOST` reviews are equivalent to hosted references; `HOST_TO_TRAVELER` reviews are equivalent to traveled/surfed references. Both require a completed stay. Suspended, deactivated, and soft-deleted accounts are excluded from public profile discovery by the existing account policy.

Aggregates are recalculated transactionally after review creation, editing, and soft deletion. Public APIs also aggregate directly from published rows for a safe source of truth.
