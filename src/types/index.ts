/**
 * Shared data model for the BusManager MVP.
 *
 * These types describe the *domain*, independent of how data is stored. In this
 * MVP the data lives in the local Zustand store (see `src/state/useMvpStore.ts`)
 * and is seeded from demo data. A future backend should expose the same shapes
 * over its API so screens and services do not need to change.
 *
 * See `backend/FUTURE_DATABASE_SCHEMA.md` for the matching table design.
 */
import type { ImageSourcePropType } from 'react-native';

// ---------------------------------------------------------------------------
// People & vehicles
// ---------------------------------------------------------------------------

export interface Driver {
  id: string;
  name: string;
  /** e.g. employee / license reference shown for accountability. */
  licenseId: string;
}

export interface Bus {
  id: string;
  /** Human-facing identifier, e.g. "BUS-12". */
  code: string;
  plateNumber: string;
  capacity: number;
}

// ---------------------------------------------------------------------------
// Route & stops
// ---------------------------------------------------------------------------

export interface Stop {
  id: string;
  name: string;
  /** Order along the route, starting at 0. */
  order: number;
}

export type RouteStatus = 'not_started' | 'in_progress' | 'completed';

export interface Route {
  id: string;
  name: string;
  stops: Stop[];
  status: RouteStatus;
  /** Index into `stops` for the bus's current position on the simulated route. */
  currentStopIndex: number;
}

// ---------------------------------------------------------------------------
// Students & attendance
// ---------------------------------------------------------------------------

export type AttendanceState = 'expected' | 'checked_in' | 'checked_out';

export interface Student {
  id: string;
  name: string;
  /** The stop where this student is assigned to board / alight. */
  assignedStopId: string;
  state: AttendanceState;
}

export type AttendanceEventType = 'check_in' | 'check_out';

/** A single attendance action, captured for the audit trail. */
export interface AttendanceEvent {
  id: string;
  studentId: string;
  studentName: string;
  type: AttendanceEventType;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Verification (end-of-trip safety checklist)
// ---------------------------------------------------------------------------

export type CheckStatus = 'pending' | 'passed' | 'failed';

/** The five steps of the end-trip safety checklist. */
export interface VerificationChecklist {
  rearVerification: CheckStatus;
  attendanceComparison: CheckStatus;
  cameraScan: CheckStatus;
  /** "passed" means no active alert blocks completion. */
  alertStatus: CheckStatus;
  tripCompletion: CheckStatus;
}

// ---------------------------------------------------------------------------
// Simulated camera scan
// ---------------------------------------------------------------------------

/**
 * Output contract for a single simulated FRONT-camera frame.
 *
 * The MVP models ONE fixed front-mounted camera looking toward the rear cabin —
 * not multi-camera coverage. A frame can be uncertain (occlusion / low light),
 * which is itself a reason to require a manual recheck.
 *
 * Future AI integration: replace the deterministic scenario result with real
 * camera frame capture + edge inference, but keep this same output contract.
 */
export type ScanFinding = 'empty' | 'possible_occupant' | 'suspicious_object';

/** How well the single front camera could see the cabin in this frame. */
export type CameraVisibility = 'clear' | 'partially_occluded' | 'low_light' | 'blocked';

export interface CameraScanResult {
  id: string;
  /** Human label for the framed region, e.g. "Mid aisle" / "Rear seats". */
  cameraAngle: string;
  finding: ScanFinding;
  /** 0–1 simulated confidence. Optional and clearly not from a real model. */
  confidence?: number;
  /** Visibility quality; anything other than `clear` lowers trust in the frame. */
  visibility?: CameraVisibility;
  /** True when the frame cannot be trusted to pass on its own (needs a recheck). */
  reviewRequired?: boolean;
  /** Static image asset (require(...)) — a simulated visual, not real AI output. */
  imageAsset?: ImageSourcePropType;
  /** The MVP's single-camera hardware concept. */
  cameraPosition?: 'front_fixed';
  /** Short human caption shown on the card / preview. */
  caption?: string;
}

// ---------------------------------------------------------------------------
// Alerts
// ---------------------------------------------------------------------------

export type AlertType =
  | 'rear_verification_missing'
  | 'attendance_mismatch'
  | 'camera_possible_occupant'
  /** Suspicious object OR low-confidence/occluded view — needs manual recheck. */
  | 'camera_review_required';

export type AlertSeverity = 'warning' | 'critical';

export type AlertStatus = 'active' | 'resolved';

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  reason: string;
  /** What the driver must do to clear the alert. */
  requiredAction: string;
  status: AlertStatus;
  createdAt: number;
  resolvedAt?: number;
}

// ---------------------------------------------------------------------------
// Audit log
// ---------------------------------------------------------------------------

export type AuditEventType =
  | 'trip_started'
  | 'route_advanced'
  | 'end_trip_requested'
  | 'student_checked_in'
  | 'student_checked_out'
  | 'rear_check_completed'
  | 'attendance_compared'
  | 'camera_scan_completed'
  | 'alert_created'
  | 'alert_resolved'
  | 'trip_completed';

/** An immutable-style record of something that happened during a trip. */
export interface AuditLog {
  id: string;
  type: AuditEventType;
  message: string;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Trip
// ---------------------------------------------------------------------------

export type TripState =
  | 'not_started'
  | 'in_progress'
  | 'end_requested'
  | 'completed';

export interface Trip {
  id: string;
  routeId: string;
  busId: string;
  driverId: string;
  state: TripState;
  startedAt?: number;
  completedAt?: number;
  /** Last attendance comparison outcome, for the dashboard summary. */
  lastVerificationResult?: 'clear' | 'mismatch' | 'camera_risk';
}

/** A finished trip, kept for the dashboard "recent trips" list. */
export interface TripSummary {
  id: string;
  routeName: string;
  completedAt: number;
  result: 'completed_clear' | 'completed_after_recheck';
  studentsCheckedIn: number;
  studentsCheckedOut: number;
}
