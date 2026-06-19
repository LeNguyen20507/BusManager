# Future Agent Guide

Read this before changing the project.

## Project purpose

BusManager is a **UI-first MVP simulator** for a school-bus child-left-behind
**prevention** product. Its job is to demonstrate the end-to-end safety flow
convincingly while being honest that AI, backend, and hardware are simulated.
It is a stepping stone, not throwaway code — keep it clean.

## The three systems being simulated

1. **Manual alarm / rear verification.** The driver must confirm a physical
   rear-of-bus walkthrough before a trip can complete. Modeled as scanning the
   rear checkpoint QR / barcode — simulated by entering a code.
   - Code: `RearVerificationScreen` (code field), `confirmRearVerification`
     (store), `isValidRearCode` + `REAR_CHECKPOINT_CODE` (verificationService,
     demo code `1234`).
   - Future: replace the code field with a real camera QR/barcode scan (or a
     physical rear alarm button) and verify the scanned token server-side. Keep
     `confirmRearVerification` as the state mutation.

2. **Attendance.** Students check in and check out. A checked-in-but-not-checked-
   out student is a risk flag.
   - Code: `attendanceService.runAttendanceComparison`, Check-in/Check-out
     screens, `AttendanceComparisonScreen`.
   - Future: import from Excel / RFID / QR / school SIS. See
     `docs/ATTENDANCE_FILE_SIMULATION.md`, `docs/sample_attendance.csv`, and the
     illustrative `src/data/sampleAttendanceRows.ts` (typed row + mapping to
     `Student`; not wired into the app). **Keep the comparison logic identical.**

3. **AI camera (simulated).** A deterministic 10-frame cabin scan.
   - Code: `cameraScanService`, `data/cameraScanScenarios.ts`, `CameraScanScreen`.
   - Modes: `safe`, `risk` (possible occupant), `suspicious` (suspicious object).
   - MVP decision: `possible_occupant` BLOCKS completion; `suspicious_object` is a
     non-blocking warning. If production should block on suspicious too, change it
     in `cameraScanService` + the store and re-enforce server-side.
   - Future: real frame capture + edge inference. **Keep the per-frame finding
     contract:** `empty` / `possible_occupant` / `suspicious_object`.

## Important business logic (do not change carelessly)

All of this lives in `src/services/` and is exercised through `useMvpStore`:

- **Two-gate trip completion.** Lifecycle and checklist are *independent* gates;
  BOTH are required:
  1. **Lifecycle gate** (`selectCanUseVerification`): the trip must be
     `end_requested` — i.e. it was started, then end-trip requested. Valid
     sequence: `not_started → in_progress → end_requested → completed`. This
     prevents completing a never-started trip by opening the Verification tab.
  2. **Safety checklist** (`verificationService.canCompleteTrip`): rear verified,
     attendance comparison passed, camera scan passed, no active alert.
  `selectCanCompleteTrip` combines both; the store's `completeTrip` re-checks
  both and is a no-op otherwise. Verification *actions* (`confirmRearVerification`,
  `runAttendanceComparison`, `runSimulatedCameraScan`) are also lifecycle-gated
  no-ops until `end_requested`. A future backend MUST re-enforce all of this
  server-side.
- **Stale verification (must re-run).** A check's result is only valid for the
  exact inputs it ran against:
  - Checking a student in/out after a comparison resets `attendanceResult` /
    `attendanceComparison` and sets `attendanceStale` → checklist item back to
    pending; the screen shows "Re-run comparison required".
  - Changing the camera scenario after a scan clears `cameraResult` /
    `cameraScanResults` and sets `cameraStale` → checklist item back to pending;
    the screen shows "Re-run simulated scan required".
  - The stale flags are for UI messaging only; the reset-to-null result is what
    actually disables completion. `runAttendanceComparison` / `runSimulatedCameraScan`
    clear the matching stale flag, as does resolving the related alert.
- **Attendance mismatch → blocking alert.** A mismatch does not prove a child is
  aboard, but the bus cannot be marked safe without a recheck.
- **Camera possible-occupant → critical blocking alert.**
- **Alerts are the response layer.** While any alert is active, completion is
  blocked. Resolving an alert "after simulated correction" updates the related
  state (and clears its stale flag) so the flow can proceed.
- **Dashboard live status.** `selectCurrentVerificationStatus` (store) derives the
  dashboard's current safety status from live state (not just the last completed
  result), with precedence camera risk > attendance mismatch > pending > clear.
  Keep this logic in the selector, not the screen.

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

- Do **not** weaken either completion gate: never complete a trip that is not
  `end_requested`, and never complete one with an active alert or a pending check.
- Do **not** let a stale result satisfy a gate. If attendance or the camera
  source changes, the relevant check must be re-run before completion.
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
