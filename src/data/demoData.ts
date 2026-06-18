/**
 * Demo data for the MVP.
 *
 * Future backend integration: replace these constants with data fetched from the
 * backend (drivers, buses, routes, students). The shapes match `src/types` so
 * screens and services will not need to change.
 *
 * Everything here is clearly "Demo Attendance Data" — see `constants/copy.ts`.
 */
import type { Bus, Driver, Route, Stop, Student } from '@/types';

export const demoDriver: Driver = {
  id: 'driver-1',
  name: 'James Carter',
  licenseId: 'DL-4821',
};

export const demoBus: Bus = {
  id: 'bus-1',
  code: 'BUS-12',
  plateNumber: '51F-238.19',
  capacity: 24,
};

/** Example stops requested for the simulated route. */
export const demoStops: Stop[] = [
  { id: 'stop-1', name: 'School Gate', order: 0 },
  { id: 'stop-2', name: 'Oak Street', order: 1 },
  { id: 'stop-3', name: 'Maple Avenue', order: 2 },
  { id: 'stop-4', name: 'Pine Road', order: 3 },
  { id: 'stop-5', name: 'Final Drop-off / Depot', order: 4 },
];

export const demoRoute: Route = {
  id: 'route-1',
  name: 'Route 7 — Morning Loop',
  stops: demoStops,
  status: 'not_started',
  currentStopIndex: 0,
};

/**
 * Default roster. Three students keeps the demo scenarios easy to follow.
 * `state` always starts at 'expected'; check-in/out happens at runtime.
 */
export const demoStudents: Student[] = [
  { id: 'student-1', name: 'Emma Nguyen', assignedStopId: 'stop-2', state: 'expected' },
  { id: 'student-2', name: 'Liam Tran', assignedStopId: 'stop-3', state: 'expected' },
  { id: 'student-3', name: 'Sophia Pham', assignedStopId: 'stop-4', state: 'expected' },
];

/** Convenience accessor used when seeding / resetting the store. */
export function buildInitialRoster(): Student[] {
  return demoStudents.map((student) => ({ ...student, state: 'expected' }));
}

export function buildInitialRoute(): Route {
  return {
    ...demoRoute,
    status: 'not_started',
    currentStopIndex: 0,
    stops: demoStops.map((stop) => ({ ...stop })),
  };
}
