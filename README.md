# BusManager — Child-Left-Behind Prevention Simulator (MVP)

> **Status: DEMO / MVP** — built for stakeholder review, not production use.

A **UI-first, local-first** React Native (Expo + TypeScript) simulator for a
school-bus child-left-behind **prevention** workflow. It demonstrates the full
intended product flow end-to-end so it can be shown as a working product demo
and later exported to an Android APK.

> This is an **MVP simulator**, not a production system. There is **no real AI**,
> **no real backend**, and **no real hardware**. Every simulated part is clearly
> labeled in the UI ("Simulated Front Camera Verification", "Demo Attendance
> Data", etc.).

---

## 1. Project overview

The product combines simplified versions of three systems into one driver app:

1. **Manual alarm / rear verification** — the driver confirms a physical
   rear-of-bus walkthrough by scanning the rear checkpoint QR / barcode
   (simulated by entering a code).
2. **Attendance** — students check in and check out; mismatches raise a flag.
3. **Front camera (simulated)** — ONE fixed front-mounted camera looking toward
   the rear cabin. It is one safety layer (not full coverage, not proof of
   safety) and uses simulated visual frames — no real AI.

Core safety flow:

```
verify bus  →  attendance comparison  →  simulated camera scan
            →  alert / block completion  →  audit + dashboard
```

## 2. What this MVP demonstrates

- A realistic, guided driver experience for ending a trip safely.
- A **two-gate completion rule**: a trip can only be completed when (a) it has
  been started and end-trip requested *and* (b) the safety checklist fully
  passes. Neither gate alone is enough.
- **Self-invalidating checks**: changing attendance or the camera scenario after
  a check has run forces that check to be re-run before completion.
- Alerts that **block** unsafe completion until resolved.
- A supervisor-style dashboard and a full audit trail for accountability.

## 3. What is simulated (and labeled in the UI)

| Area | Label shown in app |
|------|--------------------|
| Front camera | **Simulated Front Camera Verification** (single fixed camera, simulated image frames, no AI) |
| Attendance source | **Demo Attendance Data** (on-device demo roster) |
| Route progress | **Simulated Route** (no GPS / map) |
| Backend | **Future Backend Placeholder** (no network) |

Attendance is local demo state today. See
[`docs/ATTENDANCE_FILE_SIMULATION.md`](docs/ATTENDANCE_FILE_SIMULATION.md) and
[`docs/sample_attendance.csv`](docs/sample_attendance.csv) for how it could be
sourced from Excel / RFID / QR / SIS / a backend in production (same domain
shapes, same comparison logic).

## 4. What is real in the MVP

- Real, working app navigation and screen flow.
- Real safety business logic and completion gating (in `src/services` + the
  store) — the same rules a backend would enforce.
- Real on-device state, attendance bookkeeping, alert lifecycle, and audit log.
- Real, deterministic scenario engine for the camera scan.

## 5. Technologies used

- **Expo SDK 54** + **React Native 0.81** + **React 19** + **TypeScript**
- **React Navigation** (bottom tabs + a verification stack)
- **Zustand** for local, in-memory state (single source of truth)
- **@expo/vector-icons** (Ionicons) for tab icons
- AsyncStorage is installed and available for optional future persistence

## 6. How to run the app

Requirements: Node 18+ and the Expo tooling (via `npx`).

```bash
npm install     # install dependencies
npm start       # start the Expo dev server
```

Then:

- Press **a** for Android (emulator or **Expo Go** on a device).
- Press **i** for iOS (macOS only).
- Or scan the QR code with **Expo Go** on a physical phone.

### iPhone (Expo Go) testing

This project targets **Expo SDK 54**, which matches current Expo Go.

1. Install the latest **Expo Go** from the App Store.
2. Run `npx expo start -c` (the `-c` clears the Metro cache).
3. Scan the QR code with the iPhone camera / Expo Go.
4. Before recording a demo, do a **full reload** (shake → Reload) to avoid stale
   Fast-Refresh state.

Type-check at any time:

```bash
npm run typecheck
```

## 7. Building an Android APK later

This is a standard Expo managed project, so an APK can be produced with
[EAS Build](https://docs.expo.dev/build/setup/) (`npx eas build -p android`)
without changing app code. APK export is intentionally **out of scope** for this
first MVP.

## 8. Full driver walkthrough

```
Driver opens app
  → views assigned bus and simulated route        (Driver tab)
  → starts trip                                    (Start Trip)
  → students check in                              (Attendance → Check-in)
  → route progresses                               (Route tab → Advance stop)
  → students check out                             (Attendance → Check-out)
  → driver requests end trip                       (Driver → Request End Trip)
  → completes rear verification                    (Verify → step 1)
  → app compares check-in vs check-out             (Verify → step 2)
  → runs single front-camera verification          (Verify → step 3)
  → if risk exists, alert blocks completion        (Verify → step 4 / Alerts)
  → if clear, trip completes successfully          (Complete Trip)
  → dashboard and audit log show what happened     (Dashboard / Logs)
```

## 9. Demo scenarios

Open **Driver Home → Demo scenarios**. Each button preloads a fully boarded trip
that has already requested end-trip, and jumps to **End Trip Verification**.

- **A — Successful trip:** 3 in, 3 out, clear front-camera view → completes after
  the checklist passes.
- **B — Attendance mismatch:** 3 in, 2 out → comparison fails, alert blocks
  completion until you check out the missing student (then re-run) or resolve the
  alert after a recheck.
- **C — Camera risk:** attendance clear, camera scenario = possible occupant →
  scan reports a possible occupant, critical alert blocks completion until
  rechecked (resolve the alert, or switch to the Clear scenario and re-run).

The Front Camera screen has four scenario categories with real sample frames:
**Clear** (passes), **Possible occupant** (critical, blocks), **Suspicious
object** (review-required, blocks), and **Low confidence** (occluded / low-light,
review-required, blocks). Only a clear view passes; everything else blocks until a
clean re-run or a manual recheck. Tap any frame to view it full-screen.

Full click-through scripts are in [`docs/MVP_SCOPE.md`](docs/MVP_SCOPE.md).

## 10. Screen-by-screen usage guide

- **Driver Home** — assigned driver/bus/route and trip status. The primary
  button changes with the trip state (Start Trip → Request End Trip → Continue
  Verification → Start New Trip). Hosts the demo scenario controls.
- **Route Simulation** — simulated progress and per-stop student status. "Advance
  to next stop" is enabled only while a trip is in progress.
- **Attendance (Check-in / Check-out)** — board and alight students. Disabled
  until a trip is active. Changing attendance after a comparison invalidates it.
- **End Trip Verification** — the 5-step safety checklist. Locked with a
  blocked-prerequisite message until end-trip is requested.
- **Rear Verification** — simulates scanning the rear checkpoint QR / barcode:
  the driver enters the code on the rear sticker (demo code `1234`) to prove they
  walked to the back of the bus.
- **Attendance Comparison** — compares check-in vs check-out; mismatch is a
  tracking-failure warning that blocks completion.
- **Simulated Front Camera Verification** — one fixed front camera, four scenario
  categories with sample image frames (Clear / Possible occupant / Suspicious
  object / Low confidence). Only Clear passes; the rest block until a clean re-run
  or manual recheck. Tap a frame to enlarge. Switching the scenario resets a prior
  result. A manual recheck opens the gate but is shown as manual (never "camera
  passed"); the original finding stays in the audit log.
- **Alerts** — active + resolved alerts; active alerts block completion.
- **Dashboard** — supervisor-style summary with a **live verification status**
  (pending / attendance mismatch / camera risk / ready / clear) that tracks the
  current trip, plus onboard count, active alerts, recent trips and alerts.
- **Audit Log** — the chronological accountability trail (includes route
  advancement and the end-trip request).

## 11. Known limitations

- State is **in-memory only** — restarting the app resets the demo.
- No persistence, backend, auth, AI, GPS, parent app, or notifications.
- Uses Expo's default app icon/splash (no custom assets).
- Not run against a device in CI; verified via type-check + Metro bundle.

## 12. Future production architecture

The on-device store and services are designed so a backend can replace them
without rewriting the screens. Action names map 1:1 onto proposed endpoints (see
[`backend/API_CONTRACT.md`](backend/API_CONTRACT.md)); the safety gate must be
re-enforced server-side.

### MVP → production replacement

| MVP Component | Current MVP Implementation | Production Replacement |
|---------------|----------------------------|------------------------|
| Local app state | Zustand / in-memory state | Backend API + persisted server state |
| Local demo attendance | Hardcoded / demo data | Excel import, RFID, QR, SIS integration, PostgreSQL |
| Simulated front camera | Single fixed front camera, sample image frames + deterministic scenarios | Real front camera feed + edge AI inference (optionally more cameras / radar depending on bus type) |
| Rear verification button | In-app button | Physical rear alarm button or QR code at rear of bus |
| Simulated route | Fake route progress | GPS + fleet tracking |
| Mobile dashboard | In-app dashboard tab | Web dashboard for fleet/school admin |
| Audit log | Local audit log | Server-side immutable audit log |
| No auth | Demo-only local role/context | Driver/admin authentication |
| No backend | Placeholder files | Node/FastAPI backend + PostgreSQL |
| No notifications | In-app alerts only | Push/SMS/email escalation |

## 13. Project layout

```
App.tsx                 App entry (mounts the root navigator)
src/
  navigation/           Bottom tabs + verification stack
  screens/              One screen per step of the flow
  components/           Reusable UI (buttons, badges, cards, rows)
  state/                Zustand store (useMvpStore) — single source of truth
  services/             Business logic (attendance, verification, scan, audit)
  data/                 Demo data + camera scan scenarios
  types/                Shared TypeScript data model
  constants/            Theme, colors, and UI copy
backend/                Placeholder backend contracts (no code runs yet)
docs/                   Scope, future-agent guide, and the agent log
```

## 14. Documentation

- [`docs/MVP_SCOPE.md`](docs/MVP_SCOPE.md) — what is real, what is simulated,
  demo scripts.
- [`docs/FUTURE_AGENT_GUIDE.md`](docs/FUTURE_AGENT_GUIDE.md) — business logic,
  lifecycle/stale rules, and where to add backend / AI later.
- [`docs/ATTENDANCE_FILE_SIMULATION.md`](docs/ATTENDANCE_FILE_SIMULATION.md) —
  how attendance maps to Excel / RFID / QR / SIS, with
  [`docs/sample_attendance.csv`](docs/sample_attendance.csv).
- [`docs/AGENT_LOG.md`](docs/AGENT_LOG.md) — change log for each agent.
- [`backend/`](backend/) — future API contract and database schema (notes only).

## 15. Honesty / labeling policy

The app never claims real detection. Simulated modules are labeled in the UI and
the simulated camera scan is fully deterministic (driven by demo scenarios).
