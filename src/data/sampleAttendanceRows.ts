/**
 * Illustrative attendance import sample — NOT wired into the running app.
 *
 * This shows what an attendance record imported from Excel / a school roster /
 * SIS export would look like, and how it maps onto the domain `Student` type.
 * It mirrors `docs/sample_attendance.csv` (the artifact a manager can open in
 * Excel). The live app still uses local demo state in `useMvpStore`; nothing
 * here is parsed or imported at runtime.
 *
 * Future backend / import integration: a real importer would parse the CSV/Excel
 * (or read SIS/RFID/QR records), resolve the human stop label to an internal
 * stop id, and produce `Student[]` via a mapping like `sampleAttendanceRowToStudent`.
 * The rest of the app (check-in/out, comparison, audit) stays unchanged.
 */
import type { Student } from '@/types';

/** One row as it would arrive from an imported attendance file / roster export. */
export interface SampleAttendanceRow {
  studentId: string;
  fullName: string;
  grade: string;
  /** Internal stop id (already resolved from the human stop label in the file). */
  assignedStopId: string;
  guardianName: string;
  guardianPhone: string;
}

/** Sample rows matching the demo roster (see docs/sample_attendance.csv). */
export const sampleAttendanceRows: SampleAttendanceRow[] = [
  {
    studentId: 'student-1',
    fullName: 'Emma Nguyen',
    grade: '3',
    assignedStopId: 'stop-2',
    guardianName: 'Mai Nguyen',
    guardianPhone: '+1-555-0142',
  },
  {
    studentId: 'student-2',
    fullName: 'Liam Tran',
    grade: '4',
    assignedStopId: 'stop-3',
    guardianName: 'Hung Tran',
    guardianPhone: '+1-555-0188',
  },
  {
    studentId: 'student-3',
    fullName: 'Sophia Pham',
    grade: '2',
    assignedStopId: 'stop-4',
    guardianName: 'Lan Pham',
    guardianPhone: '+1-555-0173',
  },
];

/**
 * Illustrative mapping from an imported row to the app's `Student`. A future
 * import path would use exactly this shape; everyone starts `expected`.
 */
export function sampleAttendanceRowToStudent(row: SampleAttendanceRow): Student {
  return {
    id: row.studentId,
    name: row.fullName,
    assignedStopId: row.assignedStopId,
    state: 'expected',
  };
}
