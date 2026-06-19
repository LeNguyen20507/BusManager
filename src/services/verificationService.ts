/**
 * End-trip verification service.
 *
 * Owns the rules that gate trip completion. This is the safety core of the
 * product — change with care.
 *
 * The driver cannot complete a trip until ALL of the following hold:
 *  1. Rear verification completed         (manual alarm / walkthrough)
 *  2. Attendance comparison passes        (everyone checked in was checked out)
 *  3. Simulated camera scan passes        (no possible occupant)
 *  4. No alert is currently active        (response layer cleared)
 */
import { messages } from '@/constants/copy';
import type { Alert, AlertType, CheckStatus, VerificationChecklist } from '@/types';

import { createAuditLog } from './auditLogService';
import { generateId } from './ids';

// ---------------------------------------------------------------------------
// Rear checkpoint code (simulated QR / barcode scan)
// ---------------------------------------------------------------------------

/**
 * Demo rear-checkpoint code. The driver "scans" the QR / barcode at the back of
 * the bus by entering this code, proving they walked to the rear.
 *
 * Future hardware integration: replace this with a real QR / barcode scan. The
 * sticker at the rear encodes a token verified against the bus/trip config
 * (ideally server-side); typing a code is only the MVP stand-in for that scan.
 */
export const REAR_CHECKPOINT_CODE = '1234';

/** Whether a scanned/typed rear code matches the expected checkpoint code. */
export function isValidRearCode(code: string): boolean {
  return code.trim() === REAR_CHECKPOINT_CODE;
}

// ---------------------------------------------------------------------------
// Alerts — the response layer that blocks unsafe completion
// ---------------------------------------------------------------------------

/** Static definition per alert type: severity + how the driver clears it. */
const ALERT_DEFINITIONS: Record<
  AlertType,
  { severity: Alert['severity']; reason: string; requiredAction: string }
> = {
  rear_verification_missing: {
    severity: 'warning',
    reason: messages.rearMissing,
    requiredAction: 'Walk to the rear of the bus and confirm the rear bus check.',
  },
  attendance_mismatch: {
    severity: 'warning',
    reason: messages.attendanceMismatch,
    requiredAction:
      'Check out the missing student(s), or mark the recheck complete after verifying.',
  },
  camera_possible_occupant: {
    severity: 'critical',
    reason: messages.cameraRiskDetected,
    requiredAction: 'Recheck the cabin in person, then re-run the front camera scan.',
  },
  // Suspicious object OR low-confidence/occluded view — front camera cannot pass
  // on its own, so a manual recheck (or a clean re-run) is required.
  camera_review_required: {
    severity: 'warning',
    reason: messages.cameraLowConfidence,
    requiredAction:
      'Manually recheck the flagged area, then re-run the front camera scan or resolve after recheck.',
  },
};

/**
 * Build an active alert. Pure — the store decides when to add it. An optional
 * `reasonOverride` lets callers attach specific detail (e.g. which students).
 */
export function buildAlert(type: AlertType, reasonOverride?: string): Alert {
  const def = ALERT_DEFINITIONS[type];
  return {
    id: generateId('alert'),
    type,
    severity: def.severity,
    reason: reasonOverride ?? def.reason,
    requiredAction: def.requiredAction,
    status: 'active',
    createdAt: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Checklist derivation & completion gating
// ---------------------------------------------------------------------------

/**
 * Derive the five-step checklist shown on the End Trip Verification screen from
 * the primitive flags the store tracks.
 */
export function deriveChecklist(input: {
  rearVerified: boolean;
  attendanceResult: 'clear' | 'mismatch' | null;
  cameraResult: 'passed' | 'failed' | null;
  hasActiveAlert: boolean;
}): VerificationChecklist {
  const rearVerification: CheckStatus = input.rearVerified ? 'passed' : 'pending';

  let attendanceComparison: CheckStatus = 'pending';
  if (input.attendanceResult === 'clear') attendanceComparison = 'passed';
  else if (input.attendanceResult === 'mismatch') attendanceComparison = 'failed';

  let cameraScan: CheckStatus = 'pending';
  if (input.cameraResult === 'passed') cameraScan = 'passed';
  else if (input.cameraResult === 'failed') cameraScan = 'failed';

  // Alert status passes only once there is no active alert AND at least one
  // check has run (otherwise it would read "passed" before anything happened).
  const anyCheckRun =
    input.rearVerified || input.attendanceResult !== null || input.cameraResult !== null;
  let alertStatus: CheckStatus = 'pending';
  if (input.hasActiveAlert) alertStatus = 'failed';
  else if (anyCheckRun) alertStatus = 'passed';

  const tripCompletion: CheckStatus =
    rearVerification === 'passed' &&
    attendanceComparison === 'passed' &&
    cameraScan === 'passed' &&
    alertStatus === 'passed'
      ? 'passed'
      : 'pending';

  return {
    rearVerification,
    attendanceComparison,
    cameraScan,
    alertStatus,
    tripCompletion,
  };
}

/** Whether the "Complete Trip" action is allowed given a derived checklist. */
export function canCompleteTrip(checklist: VerificationChecklist): boolean {
  return (
    checklist.rearVerification === 'passed' &&
    checklist.attendanceComparison === 'passed' &&
    checklist.cameraScan === 'passed' &&
    checklist.alertStatus === 'passed'
  );
}

/** Re-export so the store can log completion without another import. */
export const buildTripCompletedLog = () =>
  createAuditLog('trip_completed', messages.tripCompleted);
