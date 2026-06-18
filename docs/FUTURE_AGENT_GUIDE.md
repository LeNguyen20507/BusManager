# Future Agent Guide

Read this before changing the project.

## Project purpose

BusManager is a **UI-first MVP simulator** for a school-bus child-left-behind
**prevention** product. Its job is to demonstrate the end-to-end safety flow
convincingly while being honest that AI, backend, and hardware are simulated.
It is a stepping stone, not throwaway code — keep it clean.

## The three systems being simulated

1. **Manual alarm / rear verification.** The driver must confirm a physical
   rear-of-bus walkthrough before a trip can complete.
   - Code: `RearVerificationScreen`, store `confirmRearVerification`.
   - Future: replace with a physical rear alarm button or a QR code at the back
     of the bus.

2. **Attendance.** Students check in and check out. A checked-in-but-not-checked-
   out student is a risk flag.
   - Code: `attendanceService.runAttendanceComparison`, Check-in/Check-out
     screens, `AttendanceComparisonScreen`.
   - Future: import from Excel / RFID / QR / school SIS. **Keep the comparison
     logic identical.**

3. **AI camera (simulated).** A deterministic 10-frame cabin scan.
   - Code: `cameraScanService`, `data/cameraScanScenarios.ts`, `CameraScanScreen`.
   - Future: real frame capture + edge inference. **Keep the per-frame finding
     contract:** `empty` / `possible_occupant` / `suspicious_object`.

## Important business logic (do not change carelessly)

All of this lives in `src/services/` and is exercised through `useMvpStore`:

- **Trip completion gate** (`verificationService`): a trip can complete ONLY when
  rear verification passed, attendance comparison passed, camera scan passed, and
  no alert is active. The store's `completeTrip` re-checks this; the UI also
  disables the button. A future backend MUST re-enforce it server-side.
- **Attendance mismatch → blocking alert.** A mismatch does not prove a child is
  aboard, but the bus cannot be marked safe without a recheck.
- **Camera possible-occupant → critical blocking alert.**
- **Alerts are the response layer.** While any alert is active, completion is
  blocked. Resolving an alert "after simulated correction" updates the related
  state so the flow can proceed.

## Architecture (where things live)

```
src/types/        Domain model — the contract everything shares.
src/data/         Demo data + camera scenarios (the "fake" inputs).
src/services/     Pure business logic (no React). The safety rules live here.
src/state/        Zustand store wiring services to UI; named like future endpoints.
src/components/   Reusable UI; all styling flows from src/constants/theme.ts.
src/screens/      One screen per step; thin — they call store actions.
src/navigation/   Bottom tabs + the verification stack.
src/constants/    colors.ts (palette), theme.ts (spacing/typography), copy.ts (labels).
```

## What future agents should NOT do carelessly

- Do **not** weaken the completion gate or let the UI complete a trip with an
  active alert.
- Do **not** remove the honesty labels ("Simulated Camera Scan", "Demo
  Attendance Data", etc.) — see `src/constants/copy.ts`.
- Do **not** claim real AI detection anywhere in the UI.
- Do **not** scatter colors/spacing; extend `src/constants/theme.ts` instead.
- Do **not** put business logic into screens — keep it in `src/services/`.

## Where to add the backend later

`/backend` holds the full plan: `README.md`, `API_CONTRACT.md`,
`FUTURE_DATABASE_SCHEMA.md`, `TODO_BACKEND.md`. Store action names map 1:1 onto
the proposed endpoints, so the migration is "replace action bodies with API
calls, keep services as the client guard."

## Where to add real AI later

`cameraScanService.runSimulatedCameraScan` and `data/cameraScanScenarios.ts`.
Swap the scenario lookup for real inference and keep the `CameraScanResult`
output contract. The alerts/checklist/audit code will keep working unchanged.

## Visual direction

Rainscales-inspired: dark navy base, white surfaces, muted indigo/purple brand
accents, cyan only for selected/positive highlights, red for critical, amber for
warnings. No emojis. See `src/constants/colors.ts` and `theme.ts`.
