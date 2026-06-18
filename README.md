# BusManager — Child-Left-Behind Prevention Simulator (MVP)

A **UI-first** React Native (Expo + TypeScript) simulator for a school-bus
child-left-behind **prevention** workflow. It demonstrates the intended product
flow end-to-end so it can be shown as a working product demo and later exported
to an Android APK.

> This is an **MVP simulator**, not a production system. There is **no real AI**,
> **no real backend**, and **no real hardware**. Every simulated part is clearly
> labeled in the UI ("Simulated Camera Scan", "Demo Attendance Data", etc.).

## What it demonstrates

The core safety flow the product is built around:

```
verify bus  →  attendance comparison  →  simulated camera scan
            →  alert / block completion  →  audit + dashboard
```

It combines simplified versions of three systems:

1. **Manual alarm / rear verification** — the driver must confirm a physical
   rear-of-bus walkthrough before a trip can be completed.
2. **Attendance** — students check in and check out; mismatches raise a flag.
3. **AI camera (simulated)** — a deterministic 10-image cabin scan stands in for
   future computer-vision inference.

## Tech stack

- Expo + React Native + TypeScript
- React Navigation (bottom tabs + stack)
- Zustand for local app state (no backend required)
- AsyncStorage available for later persistence

## Getting started

Requirements: Node 18+ and the Expo tooling (installed via `npx`).

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo dev server
npm start
```

Then:

- Press **a** to open Android (emulator or the **Expo Go** app on a device).
- Press **i** to open iOS (macOS only).
- Scan the QR code with **Expo Go** to run on a physical phone.

Type-check the project at any time:

```bash
npm run typecheck
```

## Building an Android APK later

This is a standard Expo managed project, so an APK can be produced later with
[EAS Build](https://docs.expo.dev/build/setup/) (`npx eas build -p android`)
without changing the app code. APK export is intentionally **out of scope** for
this first MVP.

## How to demo (3 scenarios)

The **Driver Home** screen has a "Demo Scenarios" control to reset state and
preload each scenario. See [`docs/MVP_SCOPE.md`](docs/MVP_SCOPE.md) for the full
click-through script.

- **Scenario A — Successful trip:** check in 3, check out 3, rear check, clean
  scan → trip completes.
- **Scenario B — Attendance mismatch:** check in 3, check out 2 → end trip is
  blocked by an alert until resolved.
- **Scenario C — Camera risk:** clean attendance, but the simulated scan reports
  a possible occupant → critical alert blocks completion until rechecked.

## Project layout

```
App.tsx                 App entry (mounts the root navigator)
src/
  navigation/           Bottom tabs + verification stack
  screens/              One screen per step of the flow
  components/           Reusable UI (buttons, badges, cards, rows)
  state/                Zustand store (useMvpStore)
  services/             Business logic (attendance, verification, scan, audit)
  data/                 Demo data + camera scan scenarios
  types/                Shared TypeScript data model
  constants/            Theme, colors, and UI copy
backend/                Placeholder backend contracts (no code runs yet)
docs/                   Scope, future-agent guide, and the agent log
```

## Documentation

- [`docs/MVP_SCOPE.md`](docs/MVP_SCOPE.md) — what is real, what is simulated.
- [`docs/FUTURE_AGENT_GUIDE.md`](docs/FUTURE_AGENT_GUIDE.md) — business logic and
  where to add the real backend / AI later.
- [`docs/AGENT_LOG.md`](docs/AGENT_LOG.md) — change log for each agent.
- [`backend/`](backend/) — future API contract and database schema (notes only).

## Honesty / labeling policy

The app never claims real detection. Simulated modules are labeled in the UI and
the simulated camera scan is fully deterministic (driven by demo scenarios).
