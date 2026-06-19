/**
 * Centralized UI copy.
 *
 * Honesty / labeling policy lives here: the MVP must never imply real AI,
 * hardware, or backend. Simulated modules are clearly labeled so a manager
 * watching the demo understands exactly what is real and what is a placeholder.
 * Keep these labels visible in the UI.
 */
export const labels = {
  simulatedCameraScan: 'Simulated Camera Scan',
  demoAttendance: 'Demo Attendance Data',
  simulatedRoute: 'Simulated Route',
  futureBackend: 'Future Backend Placeholder',
} as const;

export const disclaimers = {
  cameraScan:
    'No real AI is used. This deterministic scan stands in for a future cabin camera + computer-vision system.',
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
  cameraClear: 'Cabin scan clear. No occupants or suspicious objects detected.',
  // Non-blocking warning: a suspicious object (e.g. a left-behind bag) does not
  // fail the gate in this MVP, but the driver should review it.
  cameraSuspicious:
    'No occupant detected, but a suspicious object was flagged for review. This does not block completion in the MVP.',
  attendanceMismatch:
    'Attendance mismatch: one or more checked-in students were not checked out.',
  attendanceClear: 'Attendance clear. Every checked-in student was checked out.',
  rearMissing: 'Rear verification has not been completed.',
  tripBlocked: 'Trip completion is blocked while an alert is active.',
  tripCompleted: 'Trip completed safely. All checks passed.',
} as const;
