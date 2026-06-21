/**
 * useMvpStore — the single source of truth for the MVP.
 *
 * This Zustand store holds all app state on-device (no backend) and exposes the
 * named actions used across screens. Business logic lives in `src/services`;
 * the store coordinates state changes and records audit entries.
 *
 * Future backend integration: replace these actions' bodies with API calls
 * (see `backend/API_CONTRACT.md`). The action names and shapes are designed to
 * map 1:1 onto future endpoints (startTrip -> POST /trips/start, etc.).
 *
 * State is intentionally NOT persisted in this MVP — restarting the app resets
 * the demo. AsyncStorage is available if persistence is wanted later.
 */
import { useMemo } from 'react';
import { create } from 'zustand';

import { type CameraScenarioId } from '@/data/cameraScanScenarios';
import {
  buildInitialRoster,
  buildInitialRoute,
  demoBus,
  demoDriver,
} from '@/data/demoData';
import { disclaimers, messages } from '@/constants/copy';
import {
  runAttendanceComparison as computeAttendanceComparison,
  type AttendanceComparison,
} from '@/services/attendanceService';
import { createAuditLog } from '@/services/auditLogService';
import { runSimulatedCameraScan as computeCameraScan } from '@/services/cameraScanService';
import { generateId } from '@/services/ids';
import {
  buildAlert,
  canCompleteTrip,
  deriveChecklist,
} from '@/services/verificationService';
import type {
  Alert,
  AttendanceEvent,
  AuditLog,
  Bus,
  CameraScanResult,
  Driver,
  Route,
  Student,
  Trip,
  TripSummary,
  VerificationChecklist,
} from '@/types';

// ---------------------------------------------------------------------------
// Demo scenario presets (Section 6 of the brief)
// ---------------------------------------------------------------------------

export type DemoScenarioId =
  | 'safe'
  | 'attendance_mismatch'
  | 'camera_possible_occupant'
  | 'suspicious_object'
  | 'low_confidence';

/** Tone for the scenario's status badge (kept within the restrained palette). */
export type ScenarioBadgeTone = 'safe' | 'warning' | 'critical';

export interface DemoScenarioMeta {
  id: DemoScenarioId;
  name: string;
  description: string;
  badgeLabel: string;
  badgeTone: ScenarioBadgeTone;
}

/**
 * Prepared route conditions selectable from the "Configure Demo Scenario" modal.
 * Each one preloads the end-trip verification with a specific condition so the
 * driver can demonstrate that gate. Order = display order.
 */
export const demoScenarios: DemoScenarioMeta[] = [
  {
    id: 'safe',
    name: 'Normal Safe Trip',
    description:
      'All students check out, rear verification passes, camera shows an empty cabin.',
    badgeLabel: 'Safe',
    badgeTone: 'safe',
  },
  {
    id: 'attendance_mismatch',
    name: 'Attendance Mismatch',
    description: 'One student is checked in but missing checkout until rechecked.',
    badgeLabel: 'Tracking Alert',
    badgeTone: 'warning',
  },
  {
    id: 'camera_possible_occupant',
    name: 'Camera Possible Occupant',
    description:
      'Front camera simulation flags a possible occupant and blocks completion.',
    badgeLabel: 'Critical',
    badgeTone: 'critical',
  },
  {
    id: 'suspicious_object',
    name: 'Suspicious Object Review',
    description: 'Camera shows a bag/object that requires review before completion.',
    badgeLabel: 'Review Required',
    badgeTone: 'warning',
  },
  {
    id: 'low_confidence',
    name: 'Low Confidence / Occluded',
    description:
      'Camera visibility is limited by occlusion or low light and requires manual recheck.',
    badgeLabel: 'Low Confidence',
    badgeTone: 'warning',
  },
];

/** Quick lookup by id (used for the Home summary). */
export const demoScenarioById: Record<DemoScenarioId, DemoScenarioMeta> =
  Object.fromEntries(demoScenarios.map((s) => [s.id, s])) as Record<
    DemoScenarioId,
    DemoScenarioMeta
  >;

/** The front-camera condition each demo scenario produces during verification. */
export function cameraScenarioForDemo(id: DemoScenarioId): CameraScenarioId {
  switch (id) {
    case 'camera_possible_occupant':
      return 'possible_occupant';
    case 'suspicious_object':
      return 'suspicious_object';
    case 'low_confidence':
      return 'low_confidence';
    default:
      return 'clear'; // safe + attendance_mismatch keep a clear camera
  }
}

/**
 * Scenarios eligible for randomization when the driver starts a trip without
 * configuring one. Excludes attendance_mismatch (that needs a manual skipped
 * checkout to show), so randomization only varies the front-camera outcome.
 */
const RANDOM_SCENARIO_IDS: DemoScenarioId[] = [
  'safe',
  'camera_possible_occupant',
  'suspicious_object',
  'low_confidence',
];

// ---------------------------------------------------------------------------
// Store shape
// ---------------------------------------------------------------------------

interface MvpState {
  // Reference data
  driver: Driver;
  bus: Bus;
  route: Route;
  students: Student[];

  // Trip + verification state
  trip: Trip;
  rearVerified: boolean;
  attendanceResult: 'clear' | 'mismatch' | null;
  attendanceComparison: AttendanceComparison | null;
  cameraResult: 'passed' | 'failed' | null;
  cameraScanResults: CameraScanResult[];
  cameraScenario: CameraScenarioId;
  // Stale flags: true when a check's source data changed AFTER it ran, so the
  // result no longer applies and the check must be re-run. Purely for UI
  // messaging — the result itself is reset to null, which makes the checklist
  // item pending and disables completion.
  attendanceStale: boolean;
  cameraStale: boolean;
  // Manual-resolution flags: true when a check's gate was opened by the driver
  // resolving an alert "after recheck" rather than by a clean re-run. The gate
  // still opens (demo usable), but the UI must NOT claim the original automated
  // check passed — the original finding stays recorded in the audit log.
  attendanceResolvedManually: boolean;
  cameraResolvedManually: boolean;

  // Which prepared demo scenario is currently loaded (for the Home summary).
  activeScenario: DemoScenarioId | null;

  // Records
  attendanceEvents: AttendanceEvent[];
  alerts: Alert[];
  auditLogs: AuditLog[];
  recentTrips: TripSummary[];

  // Actions — names map to future backend endpoints
  startTrip: () => void;
  advanceStop: () => void;
  checkInStudent: (studentId: string) => void;
  checkOutStudent: (studentId: string) => void;
  requestEndTrip: () => void;
  confirmRearVerification: () => void;
  runAttendanceComparison: () => void;
  setCameraScenario: (scenario: CameraScenarioId) => void;
  runSimulatedCameraScan: () => void;
  resolveAlert: (alertId: string) => void;
  completeTrip: () => void;
  reset: () => void;
  loadScenario: (scenario: DemoScenarioId) => void;
}

function freshTrip(): Trip {
  return {
    id: generateId('trip'),
    routeId: 'route-1',
    busId: demoBus.id,
    driverId: demoDriver.id,
    state: 'not_started',
  };
}

/** The clean baseline used by `reset()` and the constructor. */
function baselineState() {
  return {
    route: buildInitialRoute(),
    students: buildInitialRoster(),
    trip: freshTrip(),
    rearVerified: false,
    attendanceResult: null,
    attendanceComparison: null,
    cameraResult: null,
    cameraScanResults: [],
    cameraScenario: 'clear' as CameraScenarioId,
    attendanceStale: false,
    cameraStale: false,
    attendanceResolvedManually: false,
    cameraResolvedManually: false,
    activeScenario: null as DemoScenarioId | null,
    attendanceEvents: [],
    alerts: [],
    auditLogs: [],
  };
}

/** True only while a trip is actively running (attendance can be captured). */
function isTripActive(trip: Trip): boolean {
  return trip.state === 'in_progress' || trip.state === 'end_requested';
}

export const useMvpStore = create<MvpState>((set, get) => ({
  driver: demoDriver,
  bus: demoBus,
  ...baselineState(),
  recentTrips: [],

  // -------------------------------------------------------------------------
  // Trip lifecycle
  // -------------------------------------------------------------------------

  /**
   * Start Trip begins the simulated route and creates an audit log event. If the
   * driver did not configure a demo scenario, one camera condition is randomized
   * so the run is not always "clear" (keeps the demo varied without manual setup).
   */
  startTrip: () => {
    const { trip, route, auditLogs, activeScenario, cameraScenario } = get();
    if (trip.state !== 'not_started') return;

    let nextActive = activeScenario;
    let nextCamera = cameraScenario;
    if (activeScenario == null) {
      const picked = RANDOM_SCENARIO_IDS[Math.floor(Math.random() * RANDOM_SCENARIO_IDS.length)];
      nextActive = picked;
      nextCamera = cameraScenarioForDemo(picked);
    }

    set({
      trip: { ...trip, state: 'in_progress', startedAt: Date.now() },
      route: { ...route, status: 'in_progress' },
      activeScenario: nextActive,
      cameraScenario: nextCamera,
      auditLogs: [createAuditLog('trip_started', `Trip started on ${route.name}.`), ...auditLogs],
    });
  },

  /** Advance the simulated bus to the next stop along the route. */
  advanceStop: () => {
    const { route, trip, auditLogs } = get();
    if (trip.state !== 'in_progress') return;
    const lastIndex = route.stops.length - 1;
    if (route.currentStopIndex >= lastIndex) return;
    const nextStopIndex = route.currentStopIndex + 1;
    const nextStop = route.stops[nextStopIndex];
    set({
      route: { ...route, currentStopIndex: nextStopIndex },
      auditLogs: [
        createAuditLog('route_advanced', `Route advanced to ${nextStop.name}.`),
        ...auditLogs,
      ],
    });
  },

  // -------------------------------------------------------------------------
  // Attendance capture
  // -------------------------------------------------------------------------

  checkInStudent: (studentId) => {
    const { students, attendanceEvents, auditLogs, trip, attendanceResult } = get();
    // Attendance capture only makes sense while a trip is active.
    if (!isTripActive(trip)) return;
    const student = students.find((s) => s.id === studentId);
    if (!student || student.state !== 'expected') return;

    const event: AttendanceEvent = {
      id: generateId('att'),
      studentId,
      studentName: student.name,
      type: 'check_in',
      timestamp: Date.now(),
    };

    // The roster changed: any prior attendance comparison is now stale and must
    // be re-run before completion (it was only valid for the exact roster it ran
    // against). Reset it once; don't re-log if it's already pending.
    const invalidate = attendanceResult !== null;
    const logs: AuditLog[] = [createAuditLog('student_checked_in', `${student.name} checked in.`)];
    if (invalidate) {
      logs.unshift(
        createAuditLog('attendance_compared', 'Attendance changed after comparison; comparison reset.'),
      );
    }

    set({
      students: students.map((s) =>
        s.id === studentId ? { ...s, state: 'checked_in' } : s,
      ),
      attendanceEvents: [event, ...attendanceEvents],
      auditLogs: [...logs, ...auditLogs],
      ...(invalidate
        ? {
            attendanceResult: null,
            attendanceComparison: null,
            attendanceStale: true,
            attendanceResolvedManually: false,
          }
        : null),
    });
  },

  checkOutStudent: (studentId) => {
    const { students, attendanceEvents, auditLogs, trip, attendanceResult } = get();
    if (!isTripActive(trip)) return;
    const student = students.find((s) => s.id === studentId);
    if (!student || student.state !== 'checked_in') return;

    const event: AttendanceEvent = {
      id: generateId('att'),
      studentId,
      studentName: student.name,
      type: 'check_out',
      timestamp: Date.now(),
    };

    // See checkInStudent: changing the roster invalidates a prior comparison.
    const invalidate = attendanceResult !== null;
    const logs: AuditLog[] = [createAuditLog('student_checked_out', `${student.name} checked out.`)];
    if (invalidate) {
      logs.unshift(
        createAuditLog('attendance_compared', 'Attendance changed after comparison; comparison reset.'),
      );
    }

    set({
      students: students.map((s) =>
        s.id === studentId ? { ...s, state: 'checked_out' } : s,
      ),
      attendanceEvents: [event, ...attendanceEvents],
      auditLogs: [...logs, ...auditLogs],
      ...(invalidate
        ? {
            attendanceResult: null,
            attendanceComparison: null,
            attendanceStale: true,
            attendanceResolvedManually: false,
          }
        : null),
    });
  },

  // -------------------------------------------------------------------------
  // End-trip verification flow
  // -------------------------------------------------------------------------

  /**
   * Request End Trip moves the trip into verification. If the rear check is not
   * yet done, a rear-verification alert is raised so the response layer (Alert
   * screen) reflects the outstanding risk and blocks completion.
   */
  requestEndTrip: () => {
    const { trip, rearVerified, alerts, auditLogs } = get();
    if (trip.state !== 'in_progress') return;

    let nextAlerts = alerts;
    const newLogs: AuditLog[] = [
      createAuditLog('end_trip_requested', 'End trip requested; verification started.'),
    ];
    const hasRearAlert = alerts.some(
      (a) => a.type === 'rear_verification_missing' && a.status === 'active',
    );
    if (!rearVerified && !hasRearAlert) {
      const alert = buildAlert('rear_verification_missing');
      nextAlerts = [alert, ...alerts];
      newLogs.unshift(createAuditLog('alert_created', alert.reason));
    }

    set({
      trip: { ...trip, state: 'end_requested' },
      alerts: nextAlerts,
      auditLogs: [...newLogs, ...auditLogs],
    });
  },

  /**
   * Future hardware integration: this represents pressing a rear-mounted alarm
   * button or scanning a QR code at the back of the bus. It exists to force a
   * physical walkthrough before trip completion. Confirming it resolves any
   * active rear-verification alert.
   */
  confirmRearVerification: () => {
    const { trip, alerts, auditLogs } = get();
    // Verification steps are only valid once end-trip has been requested.
    if (trip.state !== 'end_requested') return;
    const logs: AuditLog[] = [
      createAuditLog('rear_check_completed', 'Rear bus check confirmed by driver.'),
    ];

    const nextAlerts = alerts.map((a) => {
      if (a.type === 'rear_verification_missing' && a.status === 'active') {
        logs.push(createAuditLog('alert_resolved', 'Rear verification alert resolved.'));
        return { ...a, status: 'resolved' as const, resolvedAt: Date.now() };
      }
      return a;
    });

    set({
      rearVerified: true,
      alerts: nextAlerts,
      auditLogs: [...logs.reverse(), ...auditLogs],
    });
  },

  /**
   * Compare check-in vs check-out. A mismatch raises a warning alert and blocks
   * completion; a clear result resolves any existing attendance alert.
   */
  runAttendanceComparison: () => {
    const { trip, students, alerts, auditLogs } = get();
    if (trip.state !== 'end_requested') return;
    const comparison = computeAttendanceComparison(students);
    const logs: AuditLog[] = [
      createAuditLog(
        'attendance_compared',
        comparison.result === 'clear'
          ? messages.attendanceClear
          : `${messages.attendanceMismatch} (${comparison.missingCheckout
              .map((s) => s.name)
              .join(', ')})`,
      ),
    ];

    let nextAlerts = alerts;
    if (comparison.result === 'mismatch') {
      const alreadyActive = alerts.some(
        (a) => a.type === 'attendance_mismatch' && a.status === 'active',
      );
      if (!alreadyActive) {
        const names = comparison.missingCheckout.map((s) => s.name).join(', ');
        const alert = buildAlert(
          'attendance_mismatch',
          `${messages.attendanceMismatch} Missing checkout: ${names}.`,
        );
        nextAlerts = [alert, ...alerts];
        logs.push(createAuditLog('alert_created', alert.reason));
      }
    } else {
      // Clear -> resolve any active attendance alert.
      nextAlerts = alerts.map((a) => {
        if (a.type === 'attendance_mismatch' && a.status === 'active') {
          logs.push(createAuditLog('alert_resolved', 'Attendance mismatch resolved.'));
          return { ...a, status: 'resolved' as const, resolvedAt: Date.now() };
        }
        return a;
      });
    }

    set({
      attendanceComparison: comparison,
      attendanceResult: comparison.result,
      attendanceStale: false,
      // A fresh comparison is an automated result, not a manual override.
      attendanceResolvedManually: false,
      alerts: nextAlerts,
      auditLogs: [...logs.reverse(), ...auditLogs],
    });
  },

  /**
   * Selecting a different scenario means different source frames. Any prior scan
   * no longer applies, so it is reset and must be re-run before the camera gate
   * can pass. In production, fresh camera frames likewise require fresh AI
   * inference — a stale result must never satisfy the gate.
   */
  setCameraScenario: (scenario) => {
    const { cameraScenario, cameraResult, cameraScanResults, auditLogs } = get();
    if (scenario === cameraScenario) return;
    const hadScan = cameraResult !== null || cameraScanResults.length > 0;
    set({
      cameraScenario: scenario,
      ...(hadScan
        ? {
            cameraResult: null,
            cameraScanResults: [],
            cameraStale: true,
            cameraResolvedManually: false,
            auditLogs: [
              createAuditLog(
                'camera_scan_completed',
                'Camera scenario changed; previous scan reset.',
              ),
              ...auditLogs,
            ],
          }
        : null),
    });
  },

  /**
   * Run the simulated FRONT camera verification. No real inference happens.
   * Safety-first policy (see cameraScanService): only a fully clear view passes;
   * a possible occupant raises a CRITICAL alert, and a suspicious object or a
   * low-confidence / occluded view raises a REVIEW alert. All non-clear outcomes
   * block completion. A clear result resolves any active camera alert.
   */
  runSimulatedCameraScan: () => {
    const { trip, cameraScenario, alerts, auditLogs } = get();
    if (trip.state !== 'end_requested') return;
    const outcome = computeCameraScan(cameraScenario);

    // Map the outcome category to the audit message + which alert (if any) blocks.
    const CATEGORY: Record<
      typeof outcome.category,
      { message: string; alertType: 'camera_possible_occupant' | 'camera_review_required' | null }
    > = {
      clear: { message: messages.cameraClear, alertType: null },
      possible_occupant: { message: messages.cameraRiskDetected, alertType: 'camera_possible_occupant' },
      suspicious_object: { message: messages.cameraSuspicious, alertType: 'camera_review_required' },
      low_confidence: { message: messages.cameraLowConfidence, alertType: 'camera_review_required' },
    };
    const plan = CATEGORY[outcome.category];
    const logs: AuditLog[] = [createAuditLog('camera_scan_completed', plan.message)];

    // Resolve any active camera alert that no longer matches this scan's outcome
    // (e.g. switching from occupant to clear, or occupant to review).
    let nextAlerts = alerts.map((a) => {
      const isCameraAlert =
        a.type === 'camera_possible_occupant' || a.type === 'camera_review_required';
      if (isCameraAlert && a.status === 'active' && a.type !== plan.alertType) {
        logs.push(createAuditLog('alert_resolved', 'Previous camera alert cleared by new scan.'));
        return { ...a, status: 'resolved' as const, resolvedAt: Date.now() };
      }
      return a;
    });

    // Raise the blocking alert for this outcome if not already active.
    if (plan.alertType) {
      const alreadyActive = nextAlerts.some(
        (a) => a.type === plan.alertType && a.status === 'active',
      );
      if (!alreadyActive) {
        const views = outcome.flaggedFrames.map((f) => f.caption ?? f.cameraAngle).join('; ');
        const alert = buildAlert(plan.alertType, `${plan.message} View(s): ${views}.`);
        nextAlerts = [alert, ...nextAlerts];
        logs.push(createAuditLog('alert_created', alert.reason));
      }
    }

    set({
      cameraScanResults: outcome.results,
      cameraResult: outcome.passed ? 'passed' : 'failed',
      cameraStale: false,
      // A fresh scan is an automated result, not a manual override.
      cameraResolvedManually: false,
      alerts: nextAlerts,
      auditLogs: [...logs.reverse(), ...auditLogs],
    });
  },

  /**
   * Resolve an alert by MANUAL recheck. This opens the related gate so the trip
   * can proceed, but it is recorded as a *manual* resolution — the UI must not
   * present it as if the original automated check passed, and the original
   * simulated finding stays in the audit log. (A clean re-run, by contrast,
   * clears the manual flag and is a genuine automated pass.)
   *  - rear alert         -> mark rear verified
   *  - attendance alert   -> attendance treated clear, flagged manual
   *  - camera alert(s)    -> camera treated passed, flagged manual
   */
  resolveAlert: (alertId) => {
    const { alerts, auditLogs } = get();
    const target = alerts.find((a) => a.id === alertId);
    if (!target || target.status !== 'active') return;

    // Audit message makes the manual nature explicit (see §safety clarity).
    const RESOLVE_MESSAGE: Record<typeof target.type, string> = {
      rear_verification_missing: 'Rear verification alert resolved.',
      attendance_mismatch:
        'Attendance mismatch manually rechecked and cleared by driver. Original mismatch remains in the audit log.',
      camera_possible_occupant:
        'Camera possible-occupant alert manually rechecked by driver. Original simulated finding remains in the audit log.',
      camera_review_required:
        'Camera review alert manually rechecked by driver. Original simulated finding remains in the audit log.',
    };

    const patch: Partial<MvpState> = {
      alerts: alerts.map((a) =>
        a.id === alertId ? { ...a, status: 'resolved', resolvedAt: Date.now() } : a,
      ),
      auditLogs: [
        createAuditLog('alert_resolved', RESOLVE_MESSAGE[target.type]),
        ...auditLogs,
      ],
    };

    if (target.type === 'rear_verification_missing') patch.rearVerified = true;
    if (target.type === 'attendance_mismatch') {
      patch.attendanceResult = 'clear';
      patch.attendanceStale = false;
      patch.attendanceResolvedManually = true;
    }
    if (target.type === 'camera_possible_occupant' || target.type === 'camera_review_required') {
      patch.cameraResult = 'passed';
      patch.cameraStale = false;
      patch.cameraResolvedManually = true;
    }

    set(patch);
  },

  /**
   * Complete the trip. Two INDEPENDENT gates must both hold, and neither alone
   * is sufficient to mark a bus safe:
   *   1. Lifecycle: the trip must be in `end_requested` (started, then end
   *      requested). This prevents completing a never-started trip by walking
   *      the verification tab directly.
   *   2. Safety checklist: rear verified, attendance + camera passed, no active
   *      alert (`canCompleteTrip`).
   * This is enforced here in the store (not only the UI) so the guard cannot be
   * bypassed, and a future backend should re-enforce it server-side.
   */
  completeTrip: () => {
    const state = get();
    if (state.trip.state !== 'end_requested') return;
    const checklist = selectChecklist(state);
    if (!canCompleteTrip(checklist)) return;

    const comparison = state.attendanceComparison;
    const completedAt = Date.now();
    // "Recheck" means a genuine risk (attendance mismatch / camera occupant) was
    // raised and resolved. The rear-verification alert is part of every trip, so
    // it does not count toward the recheck label.
    const wasRecheck = state.alerts.some(
      (a) => a.status === 'resolved' && a.type !== 'rear_verification_missing',
    );

    const summary: TripSummary = {
      id: state.trip.id,
      routeName: state.route.name,
      completedAt,
      result: wasRecheck ? 'completed_after_recheck' : 'completed_clear',
      studentsCheckedIn: comparison?.checkedInCount ?? 0,
      studentsCheckedOut: comparison?.checkedOutCount ?? 0,
    };

    set({
      trip: {
        ...state.trip,
        state: 'completed',
        completedAt,
        lastVerificationResult: 'clear',
      },
      route: { ...state.route, status: 'completed' },
      recentTrips: [summary, ...state.recentTrips].slice(0, 10),
      auditLogs: [
        createAuditLog('trip_completed', messages.tripCompleted),
        ...state.auditLogs,
      ],
    });
  },

  // -------------------------------------------------------------------------
  // Demo controls
  // -------------------------------------------------------------------------

  reset: () => set({ ...baselineState() }),

  /**
   * Configure a demo scenario BEFORE the run. This only sets the front-camera
   * condition the verification scan will report (and records which scenario is
   * active for the Home summary). It resets to a clean baseline and leaves the
   * trip `not_started`, so the driver then walks the full flow normally:
   * Start Trip -> check in -> route -> check out -> request end -> verification.
   *
   * Only allowed from `not_started` (the UI gates this; reset to reconfigure).
   * Attendance Mismatch keeps a clear camera — the demoer leaves one student
   * unchecked at check-out to produce the tracking alert.
   */
  loadScenario: (scenario) => {
    if (get().trip.state !== 'not_started') return;
    set({
      ...baselineState(),
      activeScenario: scenario,
      cameraScenario: cameraScenarioForDemo(scenario),
    });
  },
}));

// ---------------------------------------------------------------------------
// Selectors — derived values used across screens. Pure functions of state.
// ---------------------------------------------------------------------------

/** Number of students currently on board (checked in, not yet checked out). */
export function selectOnboardCount(state: MvpState): number {
  return state.students.filter((s) => s.state === 'checked_in').length;
}

export function selectActiveAlerts(state: MvpState): Alert[] {
  return state.alerts.filter((a) => a.status === 'active');
}

/** Derive the five-step end-trip checklist from current state. */
export function selectChecklist(state: MvpState): VerificationChecklist {
  return deriveChecklist({
    rearVerified: state.rearVerified,
    attendanceResult: state.attendanceResult,
    cameraResult: state.cameraResult,
    hasActiveAlert: selectActiveAlerts(state).length > 0,
  });
}

/**
 * Verification actions (rear check, comparison, scan, complete) are only valid
 * once end-trip has been requested. Before that, the verification tab shows a
 * blocked-prerequisite state. This is the lifecycle half of the safety gate.
 */
export function selectCanUseVerification(state: MvpState): boolean {
  return state.trip.state === 'end_requested';
}

/** Completion requires BOTH the lifecycle gate and the passed safety checklist. */
export function selectCanCompleteTrip(state: MvpState): boolean {
  return selectCanUseVerification(state) && canCompleteTrip(selectChecklist(state));
}

/** Live safety status for the dashboard (not just the last completed result). */
export type CurrentVerificationStatus =
  | 'not_started'
  | 'pending'
  | 'attendance_mismatch'
  | 'camera_risk'
  | 'clear';

/**
 * Derive the *current* verification status for the dashboard so it reflects the
 * live trip, not only the last completed verification. Precedence surfaces the
 * most severe finding first (camera risk > attendance mismatch). Returns a plain
 * string union, so it is safe to use directly as a Zustand selector.
 */
export function selectCurrentVerificationStatus(state: MvpState): CurrentVerificationStatus {
  const { trip } = state;
  if (trip.state === 'not_started') return 'not_started';
  if (trip.state === 'completed') return 'clear';

  const active = selectActiveAlerts(state);
  if (
    state.cameraResult === 'failed' ||
    active.some(
      (a) => a.type === 'camera_possible_occupant' || a.type === 'camera_review_required',
    )
  ) {
    return 'camera_risk';
  }
  if (
    state.attendanceResult === 'mismatch' ||
    active.some((a) => a.type === 'attendance_mismatch')
  ) {
    return 'attendance_mismatch';
  }

  // All current checks passed (rear + attendance + camera, no active alert).
  if (canCompleteTrip(selectChecklist(state))) return 'clear';
  return 'pending';
}

// ---------------------------------------------------------------------------
// Derived hooks
//
// `selectChecklist` / `selectActiveAlerts` build new objects/arrays, so using
// them directly as Zustand selectors would return a new reference every render.
// These hooks select stable inputs and memoize the derived value instead.
// ---------------------------------------------------------------------------

export function useActiveAlerts(): Alert[] {
  const alerts = useMvpStore((s) => s.alerts);
  return useMemo(() => alerts.filter((a) => a.status === 'active'), [alerts]);
}

export function useChecklist(): VerificationChecklist {
  const rearVerified = useMvpStore((s) => s.rearVerified);
  const attendanceResult = useMvpStore((s) => s.attendanceResult);
  const cameraResult = useMvpStore((s) => s.cameraResult);
  const alerts = useMvpStore((s) => s.alerts);
  return useMemo(
    () =>
      deriveChecklist({
        rearVerified,
        attendanceResult,
        cameraResult,
        hasActiveAlert: alerts.some((a) => a.status === 'active'),
      }),
    [rearVerified, attendanceResult, cameraResult, alerts],
  );
}

/** Disclaimers re-exported for screens that show the honesty/labeling copy. */
export { disclaimers };
