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
- **Rear Verification** — large confirm button representing the manual rear
  alarm / walkthrough.
- **Attendance Comparison** — compares check-in vs check-out; raises a mismatch
  alert.
- **Simulated Camera Scan** — 10 placeholder frames; safe / risk scenarios.
- **Alerts** — active + resolved alerts; resolving clears the completion block.
- **Dashboard** — supervisor-style summary (status, onboard, alerts, recent
  trips/alerts).
- **Audit Log** — chronological accountability trail.

## What is simulated (and clearly labeled in the UI)

- **Simulated Camera Scan** — no AI inference; results come from predefined
  scenarios (`src/data/cameraScanScenarios.ts`).
- **Demo Attendance Data** — roster is on-device demo data (`src/data/demoData.ts`).
- **Simulated Route** — route progress is fake; no GPS / map.
- **Future Backend Placeholder** — everything runs on-device; no network.

## What is NOT implemented yet

- No real AI / computer vision.
- No real backend, database, or authentication (contracts only, in `/backend`).
- No real hardware (the rear button stands in for a physical alarm / QR).
- No parent app, no notifications, no maps/GPS.
- State is not persisted — restarting the app resets the demo.

## How to demo the 3 scenarios

Open **Driver Home → Demo scenarios**. Each button preloads state and jumps to
**End Trip Verification**. From there, work the checklist top to bottom.

### Scenario A — Successful trip
1. Tap **A — Successful trip** (3 in, 3 out, camera = safe).
2. Step 1 **Rear verification** → *Confirm Rear Bus Check*.
3. Step 2 **Attendance comparison** → *Run comparison* → **Clear**.
4. Step 3 **Simulated camera scan** → *Run Simulated Scan* → **Passed**.
5. Step 4 **Alert status** shows none active.
6. **Complete Trip** is enabled → tap it → success. Check **Dashboard** / **Logs**.

### Scenario B — Attendance mismatch
1. Tap **B — Attendance mismatch** (3 in, 2 out).
2. **Attendance comparison** → *Run comparison* → **Mismatch** + alert raised.
3. **Complete Trip** stays disabled (blocked).
4. Resolve either way:
   - Go to **Attendance → Check-out**, check out the missing student, then
     re-run the comparison; **or**
   - Open **Alerts** and *Resolve after recheck*.
5. Finish rear verification + camera scan → **Complete Trip** enabled.

### Scenario C — Camera risk
1. Tap **C — Camera risk** (attendance clear, camera = risk).
2. Rear verification → confirm. Attendance comparison → **Clear**.
3. **Simulated camera scan** → *Run Simulated Scan* → one **Possible Occupant**
   frame → critical alert, completion blocked.
4. Resolve via **Alerts → Resolve after recheck**, or switch the scenario mode to
   *Safe* and *Re-run Simulated Scan*.
5. **Complete Trip** enabled → tap it.
