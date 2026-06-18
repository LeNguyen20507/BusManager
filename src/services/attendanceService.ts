/**
 * Attendance comparison service.
 *
 * Business logic (do not change carelessly):
 *  - If every checked-in student has also checked out  -> PASS (clear).
 *  - If any checked-in student has NOT checked out      -> FAIL (mismatch).
 *
 * An attendance mismatch is a *tracking-failure warning*. It does not prove a
 * child is inside the bus, but it means the bus cannot be marked safe without a
 * recheck. This is why a mismatch blocks trip completion.
 *
 * Future backend integration: the input roster may come from imported Excel,
 * RFID, QR, or a school SIS — but this comparison logic should stay the same.
 */
import type { Student } from '@/types';

export interface AttendanceComparison {
  checkedInCount: number;
  checkedOutCount: number;
  /** Students who checked in but never checked out. */
  missingCheckout: Student[];
  result: 'clear' | 'mismatch';
}

export function runAttendanceComparison(students: Student[]): AttendanceComparison {
  // A student counts as "checked in" if they boarded at any point — i.e. they
  // are currently checked_in OR have progressed to checked_out.
  const everBoarded = students.filter(
    (s) => s.state === 'checked_in' || s.state === 'checked_out',
  );
  const checkedOut = students.filter((s) => s.state === 'checked_out');
  const missingCheckout = students.filter((s) => s.state === 'checked_in');

  return {
    checkedInCount: everBoarded.length,
    checkedOutCount: checkedOut.length,
    missingCheckout,
    result: missingCheckout.length === 0 ? 'clear' : 'mismatch',
  };
}
