/**
 * Check-out — simulate students leaving the bus.
 *
 * Check-out is used for the attendance comparison at end trip. A student who
 * checked in but is NOT checked out becomes a risk flag (attendance mismatch).
 */
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { InfoNote, Screen, SectionCard, StatusBadge, StudentRow } from '@/components';
import { disclaimers, labels } from '@/constants/copy';
import { typography } from '@/constants/theme';
import { useMvpStore } from '@/state/useMvpStore';

export function CheckOutScreen() {
  const students = useMvpStore((s) => s.students);
  const stops = useMvpStore((s) => s.route.stops);
  const tripState = useMvpStore((s) => s.trip.state);
  const checkOutStudent = useMvpStore((s) => s.checkOutStudent);

  // Check-out stays available through end-trip so a mismatch can be resolved.
  const tripActive = tripState === 'in_progress' || tripState === 'end_requested';

  const stopNameById = useMemo(
    () => Object.fromEntries(stops.map((s) => [s.id, s.name])),
    [stops],
  );

  // Only students who have boarded are relevant to check-out.
  const boarded = students.filter((s) => s.state !== 'expected');
  const checkedOut = students.filter((s) => s.state === 'checked_out').length;

  return (
    <Screen>
      {!tripActive && (
        <InfoNote
          tone="accent"
          text={
            tripState === 'completed'
              ? 'This trip is completed.'
              : 'No active trip. Start a trip from Driver Home to manage check-out.'
          }
        />
      )}

      <SectionCard
        title="Check-out"
        subtitle="Tap Check Out as each student leaves the bus."
        trailing={
          <StatusBadge status="checked_out" label={`${checkedOut} / ${boarded.length}`} />
        }
      >
        {boarded.length === 0 ? (
          <Text style={typography.bodyMuted}>
            No students have checked in yet. Check students in first.
          </Text>
        ) : (
          boarded.map((student) => (
            <StudentRow
              key={student.id}
              student={student}
              stopName={stopNameById[student.assignedStopId] ?? '—'}
              actionLabel={student.state === 'checked_in' ? 'Check Out' : undefined}
              actionVariant="success"
              actionDisabled={!tripActive}
              onAction={
                student.state === 'checked_in'
                  ? () => checkOutStudent(student.id)
                  : undefined
              }
            />
          ))
        )}
        <View style={{ marginTop: 12 }}>
          <Text style={typography.caption}>
            Checked out: {checkedOut} of {boarded.length} checked in
          </Text>
        </View>
      </SectionCard>

      <InfoNote label={labels.demoAttendance} text={disclaimers.attendance} />
    </Screen>
  );
}
