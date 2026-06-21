# Agent Log

A chronological record of work done by each agent. Newest entry on top.

---

## 2026-06-20 — Configure-before-run scenarios + smoother demo UI (Claude)

### Summary

Made the front-camera condition configurable BEFORE the run (no manual picking
mid-verification), added randomization when nothing is configured, removed the
grey honesty notes from screen bottoms, and made Driver Home a compact
non-scrolling screen with the scenario config behind a header button.

### Changes

1. **Configure-only scenarios.** `loadScenario` no longer fast-forwards to
   verification. It now resets to a clean baseline, sets the run's front-camera
   condition (`cameraScenario`) + `activeScenario`, and leaves the trip
   `not_started` so the driver walks the full flow. Allowed only from
   `not_started` (reset to reconfigure). Added `cameraScenarioForDemo()` helper.
2. **Randomize when unset.** `startTrip` randomizes the camera condition among
   Clear / Possible Occupant / Suspicious Object / Low Confidence when no scenario
   was configured (attendance_mismatch excluded — it needs a manual skipped
   checkout to show). The picked scenario is recorded for the Home summary.
3. **Camera screen no longer has a manual selector.** It runs the pre-configured
   (or randomized) condition; removed the scenario segmented control, the
   scenario summary (which leaked the outcome), and the stale note. "Run Front
   Camera Scan" just runs it.
4. **Removed grey bottom notes** (Route, Check-in source note, Camera, Rear) for a
   clean demo. Honesty is still carried by screen titles ("Simulated Front Camera
   Verification"), scenario badges, result banners, and docs.
5. **Driver Home revamped into a non-scrolling dashboard.** Config moved to a
   top-right header button (Ionicons `options-outline`) opening the bottom-sheet
   modal; removed the body scenario card; compact "Scenario" row in Trip overview
   ("Random on start" until set). The lower half is a **quick-access tile grid**
   (Route / Attendance / Dashboard / Logs) that flexes to fill the remaining
   space, so there is no dead gap and the primary action stays prominent.
   `Screen scroll={false}` (the Screen component applies padding/spacing in
   non-scroll mode too).
6. **Scenario modal locked state.** When a trip is active, the modal shows "Reset
   the demo before changing the scenario" with Close + Reset demo.

### Files changed

- `src/state/useMvpStore.ts` — configure-only `loadScenario`, randomize in
  `startTrip`, `cameraScenarioForDemo` + `RANDOM_SCENARIO_IDS`.
- `src/components/ScenarioSetupModal.tsx` — `locked` + `onReset`.
- `src/components/Screen.tsx` — non-scroll padding/spacing.
- `src/screens/DriverHomeScreen.tsx` — header button, non-scroll, scenario row.
- `src/screens/CameraScanScreen.tsx` — removed selector/stale/summary.
- `src/screens/{RouteSimulation,CheckIn,Rear}…` + Camera — removed bottom notes.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds** (960 modules).
- Safety gates unchanged (lifecycle + checklist still enforced in store).

### Demo recording notes

- Tap the top-right **config icon** on Driver Home → pick a scenario → Apply →
  Start Trip → walk the flow. The camera step just runs the configured condition.
- No scenario configured → Start Trip randomizes the camera outcome.
- For Attendance Mismatch, leave one student unchecked at Check-out.
- To change scenario after starting, open config → Reset demo.
- Note: `docs/MVP_SCOPE.md` per-scenario scripts still describe the older
  one-tap/fast-forward flow; they need a refresh in a later doc pass.

---

## 2026-06-20 — MVP demo polish: scenario modal + cleaner screens (Claude)

### Summary

Made the app feel like a real driver MVP rather than a test panel. Replaced the
exposed scenario buttons on Driver Home with a single "Configure Demo Scenario"
control that opens a bottom-sheet modal, and removed developer-looking helper
paragraphs from screen bottoms (kept short honesty labels). No safety-logic
changes; the existing scenario preset (`loadScenario`) is reused.

### Scenario configuration (new UX)

- Driver Home no longer shows the row of scenario buttons + backend note.
- New **Demo Scenario** card (when trip `not_started`) with a secondary
  **Configure Demo Scenario** button → opens `ScenarioSetupModal`.
- Modal: white bottom-sheet, navy title, subtitle, 5 selectable scenario cards
  (name + 1-line description + status badge), Cancel / Apply Scenario. Scrollable,
  SafeAreaView bottom inset.
- 5 scenarios: Normal Safe Trip (Safe/green), Attendance Mismatch (Tracking
  Alert/amber), Camera Possible Occupant (Critical/red), Suspicious Object Review
  (Review Required/amber), Low Confidence / Occluded (Low Confidence/amber).
- Apply preloads the end-trip verification with that condition and records
  `activeScenario`. Home then shows a compact **Selected Scenario** summary +
  "Reset the demo before changing scenario." + Reset demo button. Configuring is
  only available from `not_started` (otherwise the locked summary shows).

### Store changes

- `DemoScenarioId` is now 5 semantic ids; added `demoScenarios` metadata
  (name/description/badge) + `demoScenarioById`; added `activeScenario` state
  (cleared by `reset`). `loadScenario` extended to map all 5 to the right
  attendance + camera condition. Removed the old `demoScenarioLabels`.

### Screen cleanup (removed dev-looking bottom notes; kept short honesty labels)

- DriverHome: removed "Demo scenarios" buttons card + "Future Backend Placeholder"
  note.
- Removed long bottom InfoNotes: EndTripVerification, AttendanceComparison,
  AlertScreen, AuditLog, Check-out, and the duplicate attendance disclaimer on
  Check-in (kept the Excel/CSV source note).
- Shortened to one-line honesty labels: Route ("Simulated route progress — local
  demo"), Camera ("Single front-camera simulation — … not real AI …"), Rear
  ("Rear checkpoint scan — local MVP stand-in").
- Removed now-unused imports accordingly.

### Files changed

- `src/state/useMvpStore.ts` — scenario metadata, `activeScenario`, `loadScenario`.
- `src/components/ScenarioSetupModal.tsx` (new), `src/components/index.ts`.
- `src/screens/DriverHomeScreen.tsx` — Configure card + summary + modal wiring.
- `src/screens/{RouteSimulation,CheckIn,CheckOut,EndTripVerification,
  RearVerification,AttendanceComparison,Alert,AuditLog,CameraScan}Screen.tsx` —
  bottom-note cleanup / shortening.
- `docs/AGENT_LOG.md`.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds** (960 modules).
- Safety gates unchanged (no store gate logic touched). Scenario presets feed the
  same verification flow as before.

### Demo recording notes

- Configure scenario from Home (trip not started) → Apply → Continue Verification.
- To change scenario after applying, tap **Reset demo** first.
- Full reload before recording (Fast Refresh can keep stale store state).
- Verify on the iPhone: bottom-sheet height + scroll, Apply/Cancel reachable above
  the home indicator, and that Home isn't crowded.

---

## 2026-06-20 — Upgrade Expo SDK 52 → 54 (for iPhone Expo Go) (Claude)

### Summary

Upgraded the project to Expo SDK 54 so it runs in current Expo Go (SDK 54) on a
physical iPhone. Smallest-possible dependency upgrade only — no product/logic
changes. Done on branch `sdk54-upgrade-demo` (main is the rollback point).

### Before → after

| Package | Before (SDK 52) | After (SDK 54) |
|---|---|---|
| expo | ~52.0.0 | ^54.0.35 |
| react | 18.3.1 | 19.1.0 |
| react-native | 0.76.5 | 0.81.5 |
| react-native-safe-area-context | 4.12.0 | ~5.6.0 |
| react-native-screens | ~4.4.0 | ~4.16.0 |
| expo-asset | ~11.0.5 | ~12.0.13 |
| expo-status-bar | ~2.0.0 | ~3.0.9 |
| @expo/vector-icons | ^14.0.4 | ^15.0.3 |
| @react-native-async-storage/async-storage | 1.23.1 | 2.2.0 |
| @types/react | ~18.3.12 | ~19.1.0 |
| expo-font | (transitive) | ~14.0.12 (added) |
| babel-preset-expo | (transitive) | ~54.0.10 (added) |

React Navigation v7 and zustand v5 were already SDK-54-compatible — unchanged.
Node v24 / npm 11 / package manager npm — unchanged.

### Commands run

- `git checkout -b sdk54-upgrade-demo` (working tree was already clean/committed).
- `npm install expo@^54.0.0`
- `npx expo install --fix` (bumped RN/React/etc.; first run errored on the old
  `@types/react@~18.3.12` peer → bumped it to `~19.1.0`, then `npm install`).
- `npx expo install expo-font` (fixed expo-doctor "missing peer" + duplicate).
- `npx expo install babel-preset-expo` (bundler needed it as a direct dep).
- `npx expo-doctor` → **18/18 passed**.
- `npx tsc --noEmit` → **passed** (no React 19 type breakage).
- `npx expo export --platform ios` → **bundle succeeds** (959 modules, 46 assets;
  all camera images bundle).

### Files changed

- `package.json` (dependency versions; added `expo-font`, `babel-preset-expo`,
  `@types/react`→19).
- `package-lock.json` (regenerated by npm).
- `app.json` (expo auto-added `expo-asset` + `expo-font` config plugins).
- `docs/AGENT_LOG.md`, `README.md` (this entry + iPhone testing note).

No source/UI/logic files changed — the demo behavior is untouched.

### Workflow checks

tsc + bundle + expo-doctor all green. Safety logic, camera classification,
manual-recheck wording, audit-log ordering, and the scroll-safe camera modal are
unchanged from the prior demo-readiness pass (no code touched). New Architecture
is default-on in SDK 54; all deps used (RN core, React Navigation, zustand,
@expo/vector-icons, expo-asset/font, async-storage) support it — no dev build
needed, runs in Expo Go.

### Remaining notes for iPhone testing

- Run `npx expo start -c` (clears Metro cache after the SDK bump) and scan the QR
  with the latest Expo Go.
- Do a FULL reload before recording (Fast Refresh can retain stale store state).
- Could not run on a device from here — verified via type-check + bundle +
  expo-doctor. Smoke-test safe-area spacing (notch / home indicator) and the
  camera full-view modal on the actual iPhone.

---

## 2026-06-19 — Demo-readiness pass: verify Codex findings, fix 3 real issues (Claude)

### What I verified (independent check of Codex's hypotheses)

- **Lifecycle / safety gate — already OK.** Fresh app cannot complete (verification
  locked until `end_requested`); `completeTrip` requires lifecycle + checklist;
  verification actions are no-ops before end-request; active alerts block. No change.
- **Attendance invalidation — already OK.** Check-in/out reset a prior comparison
  (stale) and the screen shows "Re-run comparison required"; manual resolve is
  labeled "Cleared by manual recheck" with the original mismatch retained. No change.
- **Camera classification — CONFIRMED BUG, fixed.** `cameraScanService` filtered
  low-confidence by `reviewRequired === true` and ran it BEFORE the suspicious
  check. Suspicious-object frames have `reviewRequired: true`, so they were
  misclassified as `low_confidence` (wrong outcome/copy + mismatched alert vs
  banner). Fixed precedence to occupant → suspicious → low-confidence → clear, and
  keyed low-confidence on VISIBILITY (occluded / low-light / blocked), not
  `reviewRequired`.
- **Manual alert resolution — already OK.** Camera/attendance manual resolve uses
  `cameraResolvedManually` / `attendanceResolvedManually`; UI shows "Manual recheck
  completed" / "Cleared by manual recheck" (never "camera passed"); audit log keeps
  the original finding. No change.
- **Route disabled copy — already OK.** State-aware (not_started / end_requested /
  completed). No change.
- **Audit log wording — CONFIRMED, fixed.** Subtitle said "Chronological record"
  but the list is newest-first → changed to "Accountability timeline — latest
  events first." Ordering unchanged.
- **Camera image modal — improved (low risk).** Already `resizeMode="contain"` with
  a clear Close + tap-backdrop-to-close. Hardened against small screens: the modal
  card is capped at `maxHeight: '88%'` and its content is in a `ScrollView`, image
  height 300 → 260. No redesign.
- **Attendance source note — already OK.** Check-in shows the Excel/CSV note. No change.

### Files changed

- `src/services/cameraScanService.ts` — classification precedence + visibility-based
  low confidence (the real camera bug).
- `src/screens/AuditLogScreen.tsx` — subtitle wording.
- `src/screens/CameraScanScreen.tsx` — scroll-safe full-view modal.
- `docs/AGENT_LOG.md` — this entry.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds**.
- Re-reasoned the demo flows; the suspicious scenario now reports suspicious-object
  review (was low-confidence). Camera policy unchanged otherwise: only Clear passes;
  possible occupant = critical block; suspicious + low-confidence = review block.

### Demo recording notes

- Do a FULL reload before recording (`r` in Metro, or `npx expo start -c`) — Fast
  Refresh can keep a stale store value from earlier id renames.
- Camera "Clear" scenario = `empty_bus_001.png`; the other categories' sample
  frames look similar to the eye (simulated visuals) — the badge/category is
  driven by scenario data, which is the honest "not real AI" story. Mention that
  on camera while demoing.
- Suspicious vs Low confidence are reachable from the Front Camera scenario
  selector (not the A/B/C preset buttons).

---

## 2026-06-19 — Front camera image assets + safety-first camera policy (Claude)

### Summary

Integrated the new camera image assets and reframed the camera feature as a
SINGLE fixed front camera (one safety layer, not full-cabin certainty). Replaced
the abstract 10-zone scan with real sample frames, a tappable full-screen
preview, a safety-first blocking policy, and honest manual-resolution semantics.
Preserved all prior safety rules (lifecycle + checklist gates, stale
invalidation, fresh-app block) and Codex's route/end-request audit events.

### Image asset integration

- Assets found at `/assets/` (flat), not `src/assets/camera-scenarios/`. Empty
  frame is `empty_bus_001.png`; the rest match `camera_*` names.
- `src/data/cameraScanScenarios.ts` rewritten: 4 categories
  (`clear` / `possible_occupant` / `suspicious_object` / `low_confidence`), each
  with sample front-camera frames wired via static `require('../../assets/...')`.
  All 11 images bundle (verified by `expo export`).

### Behavior changes

- **Single front camera** framing throughout UI + docs (was "10-image cabin
  scan" / "Simulated Camera Scan"). Copy explains limited coverage and that it
  does not replace the rear walkthrough or attendance.
- **Safety-first policy:** only a clear view passes. `possible_occupant` →
  critical alert (blocks); `suspicious_object` and `low_confidence`
  (occluded / low-light) → new `camera_review_required` alert (blocks). This
  changes the previous "suspicious = non-blocking" decision.
- **Manual-resolution clarity (no fake pass):** new `cameraResolvedManually` /
  `attendanceResolvedManually` flags. Resolving an alert opens the gate but the
  UI shows "Manual recheck completed" / "Cleared by manual recheck" (never
  "camera passed"); the original simulated finding stays in the audit log. A
  clean re-run clears the manual flag (genuine automated pass).
- **Camera screen:** real image cards (resizeMode cover), tappable → dark
  full-screen modal (contain) with caption/finding/confidence + Close. 4-category
  selector with summary. Pre-scan placeholder.
- **Dashboard** live status now treats `camera_review_required` as camera risk.

### Small UX fixes

- Route screen: state-aware locked message (not_started / end_requested /
  completed).
- Check-in: added attendance-source note ("Demo roster mirrors a sample
  Excel/CSV attendance file…").

### Files changed

- Types: `src/types/index.ts` (CameraScanResult fields, `CameraVisibility`,
  `camera_review_required`).
- Data/services: `src/data/cameraScanScenarios.ts`, `src/services/cameraScanService.ts`,
  `src/services/verificationService.ts`.
- Store: `src/state/useMvpStore.ts` (scan handling, manual flags, resolveAlert,
  loadScenario, dashboard selector).
- Components: `src/components/ScanImageCard.tsx` (+ `getFrameBadge`),
  `src/components/AlertCard.tsx`, `src/components/index.ts`.
- Screens: `CameraScanScreen.tsx`, `AttendanceComparisonScreen.tsx`,
  `RouteSimulationScreen.tsx`, `CheckInScreen.tsx`, `EndTripVerificationScreen.tsx`,
  `navigation/VerificationStack.tsx`.
- Copy: `src/constants/copy.ts`.
- Docs: `README.md`, `docs/MVP_SCOPE.md`, `docs/FUTURE_AGENT_GUIDE.md`,
  `backend/API_CONTRACT.md`, `backend/TODO_BACKEND.md`, this log.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds**; all 11 camera images
  bundle and `require`s resolve.
- Reasoned through scenarios A–E + the fresh-app block (see notes below).

### Workflow audit (no regressions found)

Fresh app cannot complete a trip; verification is locked before end-request;
route cannot advance after completion; check-in/out gated by trip state;
attendance comparison invalidates on roster change; camera scan invalidates on
scenario change; active alerts block completion; resolving is honest (manual vs
automated); dashboard reflects live status; audit log records route advance,
end-trip request, scan findings, alert create/resolve, completion.

### Remaining limitations / next steps

- Camera frames are SIMULATED visuals, not real AI output — labeled as such.
- State is in-memory (resets on restart).
- Not run on a device/emulator here; verified via type-check + Metro bundle.
- Future: real front-camera feed + edge inference; optionally more cameras / radar
  by bus type (without implying full-cabin certainty).

---

## 2026-06-19 — Rear check as simulated QR/barcode scan (Claude)

### Summary

Reworked rear verification from a single confirm button into a simulated QR /
barcode scan: the driver enters the rear checkpoint code to confirm the
walkthrough. MVP demo code is `1234`. No real scanner/hardware added.

### Changes

- `src/services/verificationService.ts` — added `REAR_CHECKPOINT_CODE` (`'1234'`)
  and `isValidRearCode(code)` (the "what code is valid" rule lives in the service,
  not the screen).
- `src/screens/RearVerificationScreen.tsx` — faux QR target + code `TextInput`;
  validates via `isValidRearCode`, shows an error on a wrong code, and only then
  calls `confirmRearVerification()`. Confirm is disabled until a code is entered;
  shows a "Demo: enter code 1234" hint. Already-verified state unchanged.
- Docs: README (screen guide), MVP_SCOPE (screen list + A/B/C steps now say
  "enter code 1234"), FUTURE_AGENT_GUIDE (rear system), this log.

### Notes / decisions

- The store action `confirmRearVerification` remains the source of truth for the
  safety state; the screen only simulates the scanner reading the right code.
- Future hardware: swap the code field for a real camera QR/barcode scan (or a
  physical rear alarm button) and verify the token server-side.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds** (output discarded).

---

## 2026-06-18 — Product polish + docs follow-up (Claude)

### Summary

Implemented the post-audit polish items. Preserved Codex's prior patch (audit
events `route_advanced` / `end_trip_requested`, `advanceStop` guard + log,
`requestEndTrip` log, AuditLog color map) — verified it still type-checks and
bundles. No scope added: still UI-first, local-first, no backend/AI/hardware.

### Improvements addressed

1. **Attendance file / Excel simulation clarity.** Added `docs/sample_attendance.csv`
   (manager-openable), `docs/ATTENDANCE_FILE_SIMULATION.md` (column mapping +
   production replacement), and `src/data/sampleAttendanceRows.ts` (typed rows +
   illustrative `sampleAttendanceRowToStudent` mapping; NOT wired into the app).
   README + MVP_SCOPE point to them.
2. **Camera scan demo polish.** Added a third deterministic mode `suspicious`
   (one `suspicious_object` frame). Intentional completion behavior:
   `possible_occupant` still BLOCKS (critical alert); `suspicious_object` is a
   **non-blocking warning** (scan passes, surfaced in UI + audit). Documented the
   decision. No real AI; still deterministic local scenarios.
3. **Dashboard current verification state.** Added store selector
   `selectCurrentVerificationStatus` (camera risk > attendance mismatch > pending
   > ready/clear, reflecting the live trip). Dashboard now shows a live
   "Verification" status badge instead of only the last completed result. Logic
   lives in the selector, not the screen.
4. **Backend docs two-gate wording.** `API_CONTRACT.md` + `TODO_BACKEND.md` now
   state the server must enforce BOTH gates (lifecycle `end_requested` AND the
   safety checklist) and that `canCompleteTrip` alone is insufficient; verification
   writes are lifecycle-gated; camera scenario now includes `suspicious`.
5. **Docs refresh.** README is now the "ultimate guide" (marked DEMO/MVP at top;
   overview, what's simulated/real, run steps, A/B/C, walkthrough, screen guide,
   limitations, production architecture + replacement table, tech). Updated
   MVP_SCOPE, FUTURE_AGENT_GUIDE, and this log.

### Files modified

- Code: `src/data/cameraScanScenarios.ts`, `src/services/cameraScanService.ts`,
  `src/state/useMvpStore.ts`, `src/constants/copy.ts`,
  `src/screens/CameraScanScreen.tsx`, `src/screens/DashboardScreen.tsx`.
- New: `src/data/sampleAttendanceRows.ts`, `docs/sample_attendance.csv`,
  `docs/ATTENDANCE_FILE_SIMULATION.md`.
- Docs: `README.md`, `docs/MVP_SCOPE.md`, `docs/FUTURE_AGENT_GUIDE.md`,
  `docs/AGENT_LOG.md`, `backend/API_CONTRACT.md`, `backend/TODO_BACKEND.md`.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds** (output discarded).
- Reasoned through fresh-app block + scenarios A/B/C + manual flow (incl. the new
  suspicious mode); all gate as intended. Codex's route/end-request audit events
  appear in the manual flow.

### Remaining work / limitations

- State still in-memory (resets on restart); persistence optional via AsyncStorage.
- Attendance import is illustrative only (no runtime parsing); real import is a
  future task.
- Not run on a device/emulator here; verified via type-check + Metro bundle.
- Backend remains placeholder-only by design.

---

## 2026-06-18 — Safety-logic fixes + docs refresh (Claude)

### Summary

Fixed four verified bugs in the verification/completion logic and improved the
guided walkthrough, then refreshed the docs. No scope added — still UI-first,
local-first, no backend/AI/hardware.

### Bugs fixed

1. **High — completion not gated by lifecycle.** `completeTrip` now requires
   `trip.state === 'end_requested'` AND a passed checklist. Verification actions
   (`confirmRearVerification`, `runAttendanceComparison`, `runSimulatedCameraScan`)
   are lifecycle-gated no-ops until end-trip is requested. A fresh app can no
   longer complete a never-started trip from the Verification tab. Added
   `selectCanUseVerification` and folded lifecycle into `selectCanCompleteTrip`.
   `EndTripVerificationScreen` shows a "Verification locked" prerequisite state
   with the required order and a disabled checklist preview.
2. **High — attendance comparison went stale.** `checkInStudent` /
   `checkOutStudent` now reset `attendanceResult` / `attendanceComparison` and set
   `attendanceStale` when attendance changes after a comparison (with an audit
   entry). Checklist returns to pending; the comparison screen shows "Attendance
   changed. Re-run comparison required."
3. **Medium — camera scenario change kept stale results.** `setCameraScenario`
   now clears `cameraResult` / `cameraScanResults` and sets `cameraStale` when the
   scenario actually changes after a scan (with an audit entry). The camera screen
   shows "Scenario changed. Re-run simulated scan required."
4. **Low — docs screen-count inconsistency.** Corrected the "all 11" line in the
   initial entry below (12 screen files; Attendance split into Check-in/Check-out).

### Other changes

- `loadScenario` now lands in `end_requested` (simulating start → check in/out →
  request end) with the rear-check alert raised, matching the manual flow.
- `resolveAlert` clears the matching stale flag when resolving after recheck.
- Check-in/Check-out screens are gated on trip state (disabled with a note when
  no trip is active); check-out remains available through `end_requested` so a
  mismatch can be resolved.

### Files modified

- `src/state/useMvpStore.ts` (lifecycle gates, stale invalidation, selectors,
  `loadScenario`, `resolveAlert`).
- `src/screens/EndTripVerificationScreen.tsx`, `AttendanceComparisonScreen.tsx`,
  `CameraScanScreen.tsx`, `CheckInScreen.tsx`, `CheckOutScreen.tsx`.
- `README.md`, `docs/MVP_SCOPE.md`, `docs/FUTURE_AGENT_GUIDE.md`,
  `docs/AGENT_LOG.md`.

### Verification

- `npx tsc --noEmit` — **passes**.
- `npx expo export --platform ios` — **bundle succeeds** (output discarded).
- Reasoned through scenarios A/B/C and the fresh-app block (see below); all gate
  as intended.

### Scenario reasoning (manual)

- **Fresh app → Verification tab:** `trip.state === 'not_started'` →
  `selectCanUseVerification` false → locked screen, checklist disabled,
  `completeTrip` no-op. Cannot complete. ✓
- **A (success):** preload → `end_requested`, rear alert active. Confirm rear
  (alert resolved) → run comparison (clear) → run safe scan (passed) → no active
  alerts → both gates pass → completes; dashboard/logs updated. ✓
- **B (mismatch):** run comparison → mismatch alert, completion blocked. Check
  out missing student → comparison reset to stale/pending (blocked) → re-run →
  clear, alert resolved → completes. Resolving the alert directly also works. ✓
- **C (camera risk):** rear + attendance clear → run risk scan → critical alert,
  blocked. Switch to safe (result cleared, stale) → re-run → passed, alert
  resolved → completes. Resolving the alert directly also works. ✓

### Remaining limitations / next steps

- State still in-memory (resets on restart). Persistence optional via AsyncStorage.
- Not run on a device/emulator here; verified via type-check + Metro bundle.
- Next: device smoke test of all three scenarios, then EAS APK if needed; backend
  per `backend/TODO_BACKEND.md` (re-enforce both gates server-side).

---

## 2026-06-18 — Initial MVP build (Claude)

### Summary

Built the first UI-focused MVP of the school-bus child-left-behind **prevention**
simulator from an empty repository: a clean Expo + React Native + TypeScript app
that demonstrates the full intended product flow on-device, plus backend/doc
placeholders for future work. Applied the Rainscales-inspired visual direction.

### What was created

**Project scaffold**
- `package.json`, `app.json`, `tsconfig.json` (with `@/*` path alias),
  `babel.config.js`, `metro.config.js`, `.gitignore`, `App.tsx`, `README.md`.
- Stack: Expo SDK 52, React Native 0.76, React 18.3, React Navigation 7,
  Zustand 5, `@expo/vector-icons` (Ionicons for tabs). `expo-asset` added (needed
  by Metro/Expo runtime). `@react-native-async-storage/async-storage` included
  for future persistence (not yet wired).

**Theme / constants** (`src/constants/`)
- `colors.ts` — Rainscales palette + semantic tokens (navy base, white surfaces,
  indigo brand, cyan accent, restrained red/amber/green).
- `theme.ts` — spacing, radius, typography, shadow tokens.
- `copy.ts` — centralized honesty/labeling copy and messages.

**Data model** (`src/types/index.ts`)
- Driver, Bus, Route, Stop, Student, AttendanceEvent, Trip, TripSummary,
  VerificationChecklist, CameraScanResult, Alert, AuditLog (+ supporting unions).

**Demo data** (`src/data/`)
- `demoData.ts` — driver, bus, route, 5 stops, 3 students, reset builders.
- `cameraScanScenarios.ts` — deterministic 10-frame `safe` / `risk` scenarios.

**Services (pure business logic)** (`src/services/`)
- `attendanceService.ts` — `runAttendanceComparison` (clear vs mismatch).
- `cameraScanService.ts` — `runSimulatedCameraScan` (pass vs possible occupant).
- `verificationService.ts` — alert factory, `deriveChecklist`, `canCompleteTrip`
  (the trip-completion safety gate).
- `auditLogService.ts` — `createAuditLog`. `ids.ts` — local id generation.

**State** (`src/state/useMvpStore.ts`)
- Zustand store holding all state and the named actions: `startTrip`,
  `advanceStop`, `checkInStudent`, `checkOutStudent`, `requestEndTrip`,
  `confirmRearVerification`, `runAttendanceComparison`, `runSimulatedCameraScan`,
  `resolveAlert`, `completeTrip`, `reset`, `loadScenario`. Plus selectors and
  `useChecklist` / `useActiveAlerts` hooks (memoized to avoid re-render churn).

**Components** (`src/components/`)
- `AppButton`, `StatusBadge`, `SectionCard`, `Screen`, `InfoNote`, `InfoRow`,
  `StudentRow`, `ChecklistItem`, `AlertCard`, `ScanImageCard`, `RouteProgress`
  (+ `index.ts` barrel).

**Screens** (`src/screens/`) — all screens from the brief (12 screen files;
the brief's "Attendance" screen is split into separate CheckInScreen and
CheckOutScreen files hosted under one Attendance tab)
- `DriverHomeScreen` (incl. demo scenario controls), `RouteSimulationScreen`,
  `CheckInScreen`, `CheckOutScreen`, `AttendanceScreen` (segmented host),
  `EndTripVerificationScreen`, `RearVerificationScreen`,
  `AttendanceComparisonScreen`, `CameraScanScreen`, `AlertScreen`,
  `DashboardScreen`, `AuditLogScreen` (+ `index.ts` barrel).

**Navigation** (`src/navigation/`)
- `RootNavigator` (bottom tabs: Driver, Route, Attendance, Verification,
  Dashboard, Logs), `VerificationStack` (checklist → rear / attendance / camera /
  alerts), `navTheme.ts`, `types.ts`.

**Backend placeholders** (`backend/`) — notes only, nothing runs
- `README.md`, `API_CONTRACT.md`, `FUTURE_DATABASE_SCHEMA.md`,
  `TODO_BACKEND.md`, `src/placeholder.ts` (excluded from the app's tsconfig).

**Docs** (`docs/`)
- `MVP_SCOPE.md`, `FUTURE_AGENT_GUIDE.md`, this `AGENT_LOG.md`.

### Implemented vs placeholder

- **Fully implemented (UI + logic):** trip lifecycle, route simulation,
  check-in/out, rear verification, attendance comparison, simulated camera scan,
  alert creation/resolution, completion gating, dashboard, audit log, and the
  three demo scenarios (A successful / B attendance mismatch / C camera risk).
- **Placeholder (clearly labeled):** AI camera (deterministic scenarios), backend
  (contracts only), hardware rear button, persistence (state resets on restart),
  GPS/map (route progress is faked).

### Commands run

- `git init` + initial commit (base scaffold), then continued building.
- `npm install` — installed dependencies.
- `npx expo install expo-asset` — added the missing Expo runtime package (also
  auto-registered its config plugin in `app.json`).
- `npx tsc --noEmit` — **passes** (fixed 2 errors: `TripState 'end_requested'`
  not a `BadgeStatus`; added a `TripState → BadgeStatus` tone map).
- `npx expo export --platform ios` — **bundle succeeds** (898 modules; confirms
  all imports incl. `@/` aliases resolve through Metro). Export output was
  discarded (verification only).

### Errors / limitations

- State is in-memory only; restarting the app resets the demo (intentional).
- App uses Expo's default icon/splash (no custom asset files added).
- `npm audit` reports vulnerabilities inherited from the Expo/RN toolchain —
  typical for an Expo project and not relevant to this UI demo.
- Not run on a device/emulator in this environment; verified via type-check and a
  full Metro bundle instead.

### Next steps for the next agent

1. Run on a device/emulator (`npm start`) and sanity-check the three scenarios
   against `docs/MVP_SCOPE.md`.
2. If a build is needed, set up EAS and produce the Android APK
   (`npx eas build -p android`).
3. Optional: persist state with AsyncStorage (dependency already present).
4. When stakeholders approve, begin the backend per `backend/TODO_BACKEND.md`
   (keep store action names; move the safety gate server-side).
5. Replace the simulated camera with real inference per
   `src/services/cameraScanService.ts` (keep the `CameraScanResult` contract).
