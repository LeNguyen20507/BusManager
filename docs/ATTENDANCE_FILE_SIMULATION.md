# Attendance File Simulation

This explains how attendance works in the MVP today and how it would be sourced
in production. It exists so a manager can see that the demo's check-in/check-out
is a stand-in for real attendance data — not a hand-built one-off.

## Today (MVP)

- Attendance is **local demo state**, seeded from `src/data/demoData.ts` and
  driven by the Check-in / Check-out screens.
- It is labeled **"Demo Attendance Data"** throughout the UI.
- There is **no import** — nothing reads a file at runtime.

## The demo artifact

Two illustrative, non-functional artifacts show the intended import shape:

- [`sample_attendance.csv`](sample_attendance.csv) — what a school roster / Excel
  export would look like (open it in Excel/Sheets).
- [`src/data/sampleAttendanceRows.ts`](../src/data/sampleAttendanceRows.ts) — the
  same rows typed in TypeScript, plus `sampleAttendanceRowToStudent()` showing
  exactly how an imported row maps to the app's `Student` type.

> Neither is wired into the running app. They are documentation of the future
> import path only.

## Column mapping

| CSV column      | Maps to (`Student` / future fields)      |
|-----------------|-------------------------------------------|
| `StudentID`     | `Student.id`                              |
| `FullName`      | `Student.name`                            |
| `AssignedStop`  | `Student.assignedStopId` (resolve label → stop id) |
| `Grade`         | future student profile field              |
| `Guardian`      | future guardian/contact field             |
| `GuardianPhone` | future notification target                |

Every imported student starts in state `expected`; check-in/check-out then
transitions them to `checked_in` / `checked_out` exactly as in the demo.

## Production replacement

Current check-in/check-out is local demo state. In production it can be replaced
by any of the following **without changing** the comparison logic, alerts, audit
log, or screens — they all consume the same `Student` / `AttendanceEvent` shapes:

- **Excel / CSV import** of a daily roster (as illustrated here).
- **RFID** cards tapped on boarding/alighting.
- **QR** codes scanned by the driver tablet.
- **School SIS** integration (student information system).
- **Backend attendance records** synced from a server (see
  [`../backend/API_CONTRACT.md`](../backend/API_CONTRACT.md)).

The attendance comparison rule (every checked-in student must be checked out)
stays the same regardless of source.
