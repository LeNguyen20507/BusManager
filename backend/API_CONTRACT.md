# API Contract (Future — Not Implemented)

> These are **future contracts**, not active API routes. Nothing here is wired up
> in the MVP. They define the intended HTTP surface so the on-device store can be
> swapped for a real backend without changing screens.
>
> Response bodies should match the types in `src/types/index.ts`.

## Conventions

- JSON request/response bodies.
- `:id` path params are trip IDs unless noted.
- All write endpoints should also append the relevant audit log entry
  server-side (the client should not be the source of truth for audit logs).

## Endpoints

### Health
```
GET /health
-> 200 { "status": "ok" }
```

### Students
```
GET /students
-> 200 Student[]
```

### Trips
```
GET  /trips/current
-> 200 Trip | null

POST /trips/start
   body: { routeId, busId, driverId }
-> 201 Trip                       (maps to store.startTrip)

POST /trips/:id/checkin
   body: { studentId }
-> 200 AttendanceEvent            (maps to store.checkInStudent)

POST /trips/:id/checkout
   body: { studentId }
-> 200 AttendanceEvent            (maps to store.checkOutStudent)

POST /trips/:id/end-request
-> 200 Trip                       (maps to store.requestEndTrip)

POST /trips/:id/rear-verify
-> 200 { rearVerified: true }     (maps to store.confirmRearVerification)

POST /trips/:id/attendance-compare
-> 200 AttendanceComparison       (maps to store.runAttendanceComparison)

POST /trips/:id/camera-scan
   // Single fixed front camera. `scenario` only while simulated.
   body: { scenario?: "clear" | "possible_occupant" | "suspicious_object" | "low_confidence" }
-> 200 { results: CameraScanResult[], category, passed: boolean }  (maps to store.runSimulatedCameraScan)

POST /trips/:id/complete
-> 200 Trip                       (maps to store.completeTrip)
-> 409 Conflict                   (if either completion gate fails — see below)
```

### Alerts
```
GET  /alerts
-> 200 Alert[]

POST /alerts/:id/resolve
-> 200 Alert                      (maps to store.resolveAlert)
```

### Audit logs
```
GET /trips/:id/audit-logs
-> 200 AuditLog[]                 (append-only; see TODO_BACKEND.md)
```

## Notes for the implementing agent

- **`POST /trips/:id/complete` must enforce BOTH completion gates server-side**
  and return `409 Conflict` (with the blocking reasons) if either fails. Never
  trust the client — `canCompleteTrip` alone is NOT sufficient because it only
  covers the checklist. Both gates are required:
  1. **Lifecycle gate:** the trip must be in `end_requested` (it was started,
     then end-trip requested). Valid order:
     `not_started → in_progress → end_requested → completed`. Reject completion
     of a trip that was never started or never end-requested.
  2. **Safety checklist gate (`canCompleteTrip`):** rear verified, attendance
     comparison passed, camera scan passed, and **no active alerts**.
- The other verification writes are also lifecycle-gated: reject
  `rear-verify`, `attendance-compare`, and `camera-scan` unless the trip is in
  `end_requested`. Reject `checkin`/`checkout` unless the trip is active
  (`in_progress` or `end_requested`).
- A successful `attendance-compare` or `camera-scan` invalidates any previously
  stored result for that trip when its source changed (roster edit / new frames);
  a stale result must never satisfy the gate.
- The camera is a SINGLE fixed front camera (one safety layer, not full
  coverage). The camera-scan endpoint keeps the `scenario` field only while
  simulated. Once real inference exists, drop `scenario` and return the model's
  per-frame findings using the same `CameraScanResult` shape (with `finding`,
  `visibility`, `reviewRequired`, `confidence`).
- Front-camera completion policy the server MUST enforce (safety-first): only a
  fully clear view passes. `possible_occupant` blocks (critical);
  `suspicious_object` and low-confidence / occluded views block (review-required).
  A manual resolution opens the gate but must be recorded as a manual recheck —
  never overwrite or hide the original finding (audit logs are append-only).
