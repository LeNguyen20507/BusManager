/**
 * Route Simulation — shows how the driver uses the phone during a trip.
 *
 * The route is demo data and progress is simulated (no GPS / map). "Advance to
 * next stop" moves the bus along the simulated route.
 */
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  InfoNote,
  RouteProgress,
  Screen,
  SectionCard,
  StatusBadge,
} from '@/components';
import { colors } from '@/constants/colors';
import { disclaimers, labels } from '@/constants/copy';
import { radius, spacing, typography } from '@/constants/theme';
import { selectOnboardCount, useMvpStore } from '@/state/useMvpStore';
import type { Student } from '@/types';

export function RouteSimulationScreen() {
  const route = useMvpStore((s) => s.route);
  const students = useMvpStore((s) => s.students);
  const onboard = useMvpStore(selectOnboardCount);
  const advanceStop = useMvpStore((s) => s.advanceStop);
  const tripState = useMvpStore((s) => s.trip.state);

  const currentStop = route.stops[route.currentStopIndex];
  const atLastStop = route.currentStopIndex >= route.stops.length - 1;
  const tripActive = tripState === 'in_progress';

  const studentsForStop = (stopId: string): Student[] =>
    students.filter((s) => s.assignedStopId === stopId);

  return (
    <Screen>
      <SectionCard
        title={route.name}
        subtitle={`Current stop: ${currentStop?.name ?? '—'}`}
        trailing={<StatusBadge status={route.status} />}
      >
        <RouteProgress currentIndex={route.currentStopIndex} total={route.stops.length} />
        <View style={styles.onboardRow}>
          <Text style={typography.bodyMuted}>Currently onboard</Text>
          <Text style={typography.stat}>{onboard}</Text>
        </View>
        <AppButton
          label={atLastStop ? 'Final stop reached' : 'Advance to next stop'}
          onPress={advanceStop}
          disabled={atLastStop || !tripActive}
        />
        {!tripActive && (
          <Text style={[typography.caption, styles.hint]}>
            {tripState === 'end_requested'
              ? 'Route progression is locked while end-trip verification is in progress.'
              : tripState === 'completed'
                ? 'This trip is completed. Start a new trip to simulate route progress again.'
                : 'Start the trip from Driver Home to advance the route.'}
          </Text>
        )}
      </SectionCard>

      <SectionCard title="Stops">
        {route.stops.map((stop, index) => {
          const isCurrent = index === route.currentStopIndex;
          const isPast = index < route.currentStopIndex;
          const stopStudents = studentsForStop(stop.id);
          return (
            <View
              key={stop.id}
              style={[styles.stopRow, isCurrent && styles.stopRowCurrent]}
            >
              <View style={styles.stopHeader}>
                <View style={styles.stopTitleWrap}>
                  <View
                    style={[
                      styles.dot,
                      isCurrent
                        ? styles.dotCurrent
                        : isPast
                          ? styles.dotPast
                          : styles.dotFuture,
                    ]}
                  />
                  <Text style={typography.subheading}>{stop.name}</Text>
                </View>
                {isCurrent && <StatusBadge status="in_progress" label="Current" />}
                {isPast && <StatusBadge status="completed" label="Passed" />}
              </View>

              {stopStudents.length === 0 ? (
                <Text style={[typography.caption, styles.stopBody]}>No assigned students</Text>
              ) : (
                stopStudents.map((student) => (
                  <View key={student.id} style={styles.studentLine}>
                    <Text style={typography.bodyMuted}>{student.name}</Text>
                    <StatusBadge status={student.state} />
                  </View>
                ))
              )}
            </View>
          );
        })}
      </SectionCard>

      <InfoNote label={labels.simulatedRoute} text={disclaimers.route} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  onboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  hint: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  stopRow: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stopRowCurrent: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 0,
  },
  stopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stopTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  dotCurrent: { backgroundColor: colors.accent },
  dotPast: { backgroundColor: colors.success },
  dotFuture: { backgroundColor: colors.border },
  stopBody: {
    marginTop: spacing.xs,
    marginLeft: spacing.lg,
  },
  studentLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginLeft: spacing.lg,
  },
});
