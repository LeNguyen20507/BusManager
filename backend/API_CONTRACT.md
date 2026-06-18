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
   body: { scenario?: "safe" | "risk" }   // scenario only while simulated
-> 200 { results: CameraScanResult[], passed: boolean }  (maps to store.runSimulatedCameraScan)

POST /trips/:id/complete
-> 200 Trip                       (maps to store.completeTrip; 409 if blocked)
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

- `POST /trips/:id/complete` must enforce the same gate as the client
  (`canCompleteTrip`) and return `409 Conflict` with the blocking reasons if any
  check has not passed. Never trust the client for the safety gate.
- The camera-scan endpoint keeps the `scenario` field only while the scan is
  simulated. Once real inference exists, drop `scenario` and return the model's
  per-frame findings using the same `CameraScanResult` shape.
