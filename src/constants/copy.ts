/**
 * Centralized UI copy.
 *
 * Honesty / labeling policy lives here: the MVP must never imply real AI,
 * hardware, or backend. Simulated modules are clearly labeled so a manager
 * watching the demo understands exactly what is real and what is a placeholder.
 * Keep these labels visible in the UI.
 */
export const labels = {
  simulatedCameraScan: 'Simulated Front Camera Verification',
  demoAttendance: 'Demo Attendance Data',
  simulatedRoute: 'Simulated Route',
  futureBackend: 'Future Backend Placeholder',
} as const;

export const disclaimers = {
  cameraScan:
    'Single front-mounted camera simulation. Coverage may be limited by seat backs, distance, lighting, and occlusion. It assists the final check but does not replace the rear walkthrough or attendance comparison. No real AI runs in this MVP — the images are simulated visuals, not AI output.',
  attendance:
    'Attendance is demo data held on the device. In production this could come from QR, RFID, tablet input, or imported school records.',
  route:
    'Route progress is simulated. In production this would track real GPS position along the route.',
  rearVerification:
    'In production this would be a physical rear-mounted alarm button or a QR code placed at the back of the bus, forcing a real walkthrough.',
  backend:
    'This MVP runs fully on-device with no backend. API and database contracts for a future backend live in the /backend folder.',
} as const;

export const messages = {
  cameraRiskDetected: 'Possible child presence detected. Recheck required.',
  cameraClear: 'Front camera view clear — no occupant detected.',
  // Safety-first policy: a suspicious object BLOCKS completion until reviewed.
  cameraSuspicious:
    'Suspicious object detected. Manual review required before completion.',
  // The single front camera could not see clearly (occlusion / low light), so it
  // cannot pass on its own — a manual recheck is required.
  cameraLowConfidence:
    'Low-confidence / occluded front-camera view. Manual recheck required.',
  attendanceMismatch:
    'Attendance mismatch: one or more checked-in students were not checked out.',
  attendanceClear: 'Attendance clear. Every checked-in student was checked out.',
  rearMissing: 'Rear verification has not been completed.',
  tripBlocked: 'Trip completion is blocked while an alert is active.',
  tripCompleted: 'Trip completed safely. All checks passed.',
} as const;
