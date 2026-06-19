# MVP Scope

## What this MVP does

A UI-first React Native (Expo) simulator of a school-bus child-left-behind
**prevention** workflow. It lets a manager click through the full intended
product flow on a phone:

```
verify bus → attendance comparison → simulated camera scan
           → alert / block completion → audit + dashboard
```

Implemented screens:

- **Driver Home** — assigned driver/bus/route, trip status, primary action, demo
  scenario controls.
- **Route Simulation** — simulated route progress, stops, per-stop student status,
  onboard count, advance-stop control.
- **Attendance (Check-in / Check-out)** — board and alight students; updates
  onboard count and audit log.
- **End Trip Verification** — the five-step safety checklist that gates
  completion.
- **Rear Verification** — simulated rear checkpoint QR / barcode scan: enter the
  code on the rear sticker (demo code `1234`) to confirm the walkthrough.
- **Attendance Comparison** — compares check-in vs check-out; raises a mismatch
  alert.
- **Simulated Front Camera Verification** — single fixed front camera; sample
  image frames across Clear / Possible occupant / Suspicious object / Low
  confidence; tap a frame to view full-screen.
- **Alerts** — active + resolved alerts; resolving clears the completion block.
- **Dashboard** — supervisor-style summary with a live verification status
  (pending / mismatch / camera risk / ready / clear), onboard count, alerts, and
  recent trips/alerts.
- **Audit Log** — chronological accountability trail (incl. route advancement and
  end-trip request).

## What is simulated (and clearly labeled in the UI)

- **Simulated Front Camera Verification** — ONE fixed front-mounted camera (not
  multi-camera coverage), one safety layer that does not replace the rear
  walkthrough or attendance. No AI inference; sample image frames + predefined
  categories come from `src/data/cameraScanScenarios.ts`: `clear` (passes),
  `possible_occupant` (critical → blocks), `suspicious_object` (review → blocks),
  and `low_confidence` (occluded / low-light → blocks). Images are simulated
  visuals, not AI output.
- **Demo Attendance Data** — roster is on-device demo data (`src/data/demoData.ts`).
  See `ATTENDANCE_FILE_SIMULATION.md` + `sample_attendance.csv` for how it maps to
  a future Excel / RFID / QR / SIS / backend source.
- **Simulated Route** — route progress is fake; no GPS / map.
- **Future Backend Placeholder** — everything runs on-device; no network.

## What is NOT implemented yet

- No real AI / computer vision.
- No real backend, database, or authentication (contracts only, in `/backend`).
- No real hardware (the rear button stands in for a physical alarm / QR).
- No parent app, no notifications, no maps/GPS.
- State is not persisted — restarting the app resets the demo.

## Behavior rules (safety logic)

These rules are enforced in the store/services (not just the UI):

- **Two-gate completion.** A trip can only be completed when **both** hold:
  1. **Lifecycle:** the trip is `end_requested` (it was started, then end-trip
     requested). Opening the Verification tab on a fresh app shows a
     blocked-prerequisite state and cannot complete anything.
  2. **Safety checklist:** rear verified, attendance comparison passed, camera
     scan passed, and no active alert.
- **Verification actions are lifecycle-gated.** Rear verification, attendance
  comparison, and the camera scan are no-ops (and locked in the UI) until
  end-trip is requested.
- **Attendance changes invalidate the comparison.** Checking a student in/out
  after a comparison has run resets the comparison to *not run*; the checklist
  item returns to pending and the UI shows "Attendance changed. Re-run
  comparison required." (An audit entry records the reset.)
- **Scenario changes invalidate the camera scan.** Switching scan scenario after
  a scan clears the previous result; the checklist item returns to pending and the
  UI shows "Scenario changed. Re-run scan required."
- **Front camera policy (safety-first).** Only a fully **clear** view passes.
  `possible_occupant` raises a **critical** alert and blocks. `suspicious_object`
  and `low_confidence` (occluded / low-light — the camera couldn't see) each raise
  a **review-required** alert and block. The single front camera is one layer, not
  proof of safety; the rear walkthrough and attendance remain required.
- **Manual recheck vs automated pass.** Resolving a camera/attendance alert opens
  the gate but is recorded as a **manual** resolution: the UI shows "Manual
  recheck completed" / "Cleared by manual recheck" (never "camera passed"), and
  the original simulated finding stays in the audit log. A clean re-run is a
  genuine automated pass and clears the manual flag.
- **Attendance/check-out logic respects trip state.** Check-in/out is only
  available while a trip is active (`in_progress` or `end_requested`).

## How to demo the scenarios

Open **Driver Home → Demo scenarios**. Each button simulates the full
pre-verification sequence (start → check in/out → request end), so it lands in
the **End Trip Verification** screen ready to work, with the rear-check alert
already raised. From there, work the checklist top to bottom.

> To demo the manual flow instead: Driver Home → **Start Trip** → check students
> in/out (Attendance) → **Request End Trip** → work the checklist.

> Note: every preloaded scenario starts with one active **rear-verification
> alert** (because end-trip was requested before the rear check). Confirming the
> rear check in step 1 resolves it.

### Scenario A — Successful trip
1. Tap **A — Successful trip** (3 in, 3 out, camera = clear).
2. Step 1 **Rear verification** → enter code `1234` → *Confirm Rear Bus Check*
   (resolves the rear alert).
3. Step 2 **Attendance comparison** → *Run comparison* → **Clear**.
4. Step 3 **Front camera verification** → *Run Front Camera Scan* → **Clear**.
5. Step 4 **Alert status** now shows none active.
6. **Complete Trip** is enabled → tap it → success. Check **Dashboard** / **Logs**.

### Scenario B — Attendance mismatch
1. Tap **B — Attendance mismatch** (3 in, 2 out).
2. Step 1 **Rear verification** → enter code `1234` → *Confirm Rear Bus Check*.
3. **Attendance comparison** → *Run comparison* → **Mismatch** + alert raised.
4. **Complete Trip** stays disabled (blocked).
5. Resolve either way:
   - Go to **Attendance → Check-out**, check out the missing student. The
     comparison is now marked stale ("Re-run comparison required") — go back and
     *Run comparison* again → **Clear**; **or**
   - Open **Alerts** and *Resolve after recheck*.
6. Run the **Front camera scan** (Clear) → **Complete Trip** enabled.

### Scenario C — Possible occupant
1. Tap **C — Camera risk** (attendance clear, camera = possible occupant).
2. Step 1 **Rear verification** → enter code `1234` → confirm. **Attendance
   comparison** → *Run* → **Clear**.
3. **Front camera verification** → *Run Front Camera Scan* → **Possible occupant**
   frames → critical alert, completion blocked. (Tap a frame to view full-screen.)
4. Resolve either way:
   - **Alerts → Resolve after recheck** → camera shows "Manual recheck completed"
     (not "passed"); the original finding stays in the audit log; **or**
   - Switch the scenario to *Clear* (resets the prior result, shows "Re-run scan
     required") → *Run Front Camera Scan* → **Clear** (a genuine automated pass).
5. **Complete Trip** enabled → tap it.

### Scenario D — Low confidence / occluded (camera mode)
Not a preset button — reach it from the verification flow. With a trip in
`end_requested`: **Front camera verification** → select **Low confidence** →
*Run Front Camera Scan*. The occluded / low-light frames produce a
review-required alert and **block completion** (the camera could not see, so it
must not silently pass). Resolve via **Alerts → Resolve after recheck** (manual)
or switch to **Clear** and re-run (automated pass).

### Scenario E — Suspicious object (camera mode)
Reach it the same way: **Front camera verification** → select **Suspicious
object** → *Run Front Camera Scan*. A flagged object produces a review-required
alert and **blocks completion** until acknowledged via manual recheck or a clean
re-run. The UI labels it as suspicious-object review, not a confirmed occupant.

### Fresh-app block (safety check)
On a fresh app, open the **Verification** tab without starting a trip: it shows
"Verification locked" with the required order (Start Trip → Request End Trip →
checklist). The checklist is disabled and **Complete Trip** is unavailable, so a
never-started trip can never be marked completed.
