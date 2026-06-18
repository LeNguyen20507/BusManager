# Backend (Future Placeholder)

> **There is no running backend in this MVP.** This folder contains contracts and
> notes only — no server code executes. It exists so a future agent knows exactly
> where and how to add a backend later.

## Current state: local-first and standalone

The MVP app runs entirely on-device:

- State lives in the Zustand store (`src/state/useMvpStore.ts`).
- Data is seeded from demo files (`src/data/`).
- No network, no database, no authentication are required to run the demo or to
  build the Android APK.

This is intentional. A backend is **not** needed for the first demo.

## What a future backend should provide

When the project moves toward a pilot, a backend should expose APIs for:

- **Trips** — start, end-request, complete, and current trip.
- **Students & attendance** — roster, check-in, check-out events.
- **Verification** — rear-verify, attendance compare, camera scan results.
- **Alerts** — list and resolve.
- **Audit logs** — append-only history per trip.

See [`API_CONTRACT.md`](API_CONTRACT.md) for the proposed endpoints and
[`FUTURE_DATABASE_SCHEMA.md`](FUTURE_DATABASE_SCHEMA.md) for the proposed tables.

## Recommended (later, not now)

- **PostgreSQL** is recommended for production / pilot persistence, but it is
  **not** required for this first APK demo. Do not add it yet.
- Keep the API response shapes aligned with `src/types/index.ts` so the app's
  services and screens do not need to change when the backend is introduced.

## How the app will plug in

The store actions are named to map 1:1 onto endpoints (`startTrip` ->
`POST /trips/start`, `checkInStudent` -> `POST /trips/:id/checkin`, etc.). The
intended migration is: keep the action names, replace their bodies with API
calls, and keep the business logic in `src/services/` as the client-side guard.

See [`TODO_BACKEND.md`](TODO_BACKEND.md) for the ordered work list, and the
**MVP → production replacement** table in the root [`README.md`](../README.md)
for how each simulated MVP component maps to its production equivalent.
