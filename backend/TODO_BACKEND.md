# Backend TODO (Future Work)

Ordered, but **none of this is required for the first APK demo.** Do not start
until the MVP UI has been validated with stakeholders.

1. **Replace local demo state with a backend API.**
   - Keep the action names in `src/state/useMvpStore.ts`; swap their bodies for
     API calls per `API_CONTRACT.md`.
   - Keep `src/services/*` as the client-side safety guard.

2. **Add PostgreSQL** using `FUTURE_DATABASE_SCHEMA.md`.
   - Server must re-enforce `canCompleteTrip` — never trust the client for the
     safety gate.

3. **Add authentication.**
   - Driver login + role for supervisors. Keep it simple; no parent app.

4. **Add a real dashboard.**
   - The in-app Dashboard is a simplified supervisor view; a fleet-wide web
     dashboard can come later.

5. **Add real camera / edge-device input.**
   - Replace `src/data/cameraScanScenarios.ts` + `cameraScanService.ts` with real
     frame capture and edge inference. Keep the per-frame finding contract
     (`empty` / `possible_occupant` / `suspicious_object`).

6. **Add a notification service.**
   - Push/SMS to supervisors when a critical alert is raised.

7. **Add immutable audit logging.**
   - Audit logs must be append-only and protected from editing server-side.
