# Backend TODO (Future Work)

Ordered, but **none of this is required for the first APK demo.** Do not start
until the MVP UI has been validated with stakeholders.

1. **Replace local demo state with a backend API.**
   - Keep the action names in `src/state/useMvpStore.ts`; swap their bodies for
     API calls per `API_CONTRACT.md`.
   - Keep `src/services/*` as the client-side safety guard.

2. **Add PostgreSQL** using `FUTURE_DATABASE_SCHEMA.md`.
   - Server must re-enforce **both** completion gates — never trust the client:
     1. **Lifecycle gate:** trip is `end_requested`
        (`not_started → in_progress → end_requested → completed`).
     2. **Safety checklist gate (`canCompleteTrip`):** rear verified, attendance
        passed, camera passed, no active alerts.
   - `canCompleteTrip` alone is insufficient (it omits lifecycle). Also reject
     verification writes (`rear-verify`, `attendance-compare`, `camera-scan`)
     unless the trip is `end_requested`. See `API_CONTRACT.md` for the full rules.

3. **Add authentication.**
   - Driver login + role for supervisors. Keep it simple; no parent app.

4. **Add a real dashboard.**
   - The in-app Dashboard is a simplified supervisor view; a fleet-wide web
     dashboard can come later.

5. **Add real camera / edge-device input.**
   - The MVP models ONE fixed front camera (one safety layer, not full coverage).
     Replace `src/data/cameraScanScenarios.ts` + `cameraScanService.ts` with real
     front-camera capture and edge inference. Keep the per-frame contract
     (`finding`: empty / possible_occupant / suspicious_object, plus `visibility`,
     `reviewRequired`, `confidence`).
   - Keep the safety-first policy: only a clear view passes; possible occupant
     (critical) and suspicious / low-confidence (review) block completion.
   - Optionally add more cameras / radar depending on bus type — but never let the
     single front camera imply full-cabin certainty.

6. **Add a notification service.**
   - Push/SMS to supervisors when a critical alert is raised.

7. **Add immutable audit logging.**
   - Audit logs must be append-only and protected from editing server-side.
