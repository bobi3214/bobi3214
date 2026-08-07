# Trips

A trip is created only when a host approves a stay request. The approval transaction creates the trip, primary traveler and companion guest placeholders, initial status history, and traveler notification together.

Trip states are `UPCOMING`, `ACTIVE`, `COMPLETED`, and `CANCELLED`. `TripStatusHistory` preserves each transition and cancellation reason. The source `StayRequest` retains the request conversation and lifecycle.

Traveler and host dashboards expose upcoming, past, cancelled, and completed stays. Cards show the listing, counterpart, broad Nepal location, dates, guest count, purpose, and status. Trip details include guests, the request conversation, timeline, cancellation controls, a directions placeholder, and a disabled future-review action.

Exact meeting directions remain private until a future approved-stay communication feature. There is no payment model or payment API.

## API

- `GET /api/trips`
- `GET /api/trips/upcoming`
- `GET /api/trips/past`
- `GET /api/trips/:id`

All endpoints require an active, verified session and restrict results to the trip traveler or host.
