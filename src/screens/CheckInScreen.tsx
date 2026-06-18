/**
 * Check-in — simulate students boarding the bus.
 *
 * Check-in simulates attendance capture. In production this could come from QR,
 * RFID, tablet input, or imported Excel attendance — the rest of the flow
 * (onboard count, audit log, end-trip comparison) stays the same.
 */
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { InfoNote, Screen, SectionCard, StatusBadge, StudentRow } from '@/components';
import { disclaimers, labels } from '@/constants/copy';
import { typography } from '@/constants/theme';
import { useMvpStore } from '@/state/useMvpStore';

export function CheckInScreen() {
  const students = useMvpStore((s) => s.students);
  const stops = useMvpStore((s) => s.route.stops);
  const checkInStudent = useMvpStore((s) => s.checkInStudent);

  const stopNameById = useMemo(
    () => Object.fromEntries(stops.map((s) => [s.id, s.name])),
    [stops],
  );

  const boarded = students.filter((s) => s.state !== 'expected').length;

  return (
    <Screen>
      <SectionCard
        title="Check-in"
        subtitle="Tap Check In as each student boards."
        trailing={
          <StatusBadge status="checked_in" label={`${boarded} / ${students.length}`} />
        }
      >
        {students.map((student) => (
          <StudentRow
            key={student.id}
            student={student}
            stopName={stopNameById[student.assignedStopId] ?? '—'}
            actionLabel={student.state === 'expected' ? 'Check In' : undefined}
            onAction={
              student.state === 'expected'
                ? () => checkInStudent(student.id)
                : undefined
            }
          />
        ))}
        <View style={{ marginTop: 12 }}>
          <Text style={typography.caption}>
            Checked in: {boarded} of {students.length} expected
          </Text>
        </View>
      </SectionCard>

      <InfoNote label={labels.demoAttendance} text={disclaimers.attendance} />
    </Screen>
  );
}
