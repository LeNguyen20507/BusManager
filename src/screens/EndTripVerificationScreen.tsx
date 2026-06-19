/**
 * End Trip Verification — the most important screen.
 *
 * Two independent gates protect completion (see store `completeTrip`):
 *   - Lifecycle: the trip must be `end_requested` (started, then end requested).
 *     Until then this screen is locked and shows a blocked-prerequisite state,
 *     so a never-started trip cannot be completed by opening this tab directly.
 *   - Safety checklist: the driver CANNOT complete the trip until rear
 *     verification is done, attendance + camera scan pass, and no alert is
 *     active. Each step opens its own detail screen.
 */
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  ChecklistItem,
  InfoNote,
  Screen,
  SectionCard,
  StatusBadge,
} from '@/components';
import { colors } from '@/constants/colors';
import { messages } from '@/constants/copy';
import { spacing, typography } from '@/constants/theme';
import {
  selectCanCompleteTrip,
  selectCanUseVerification,
  useActiveAlerts,
  useChecklist,
  useMvpStore,
} from '@/state/useMvpStore';
import type { VerificationScreenProps } from '@/navigation/types';

export function EndTripVerificationScreen({
  navigation,
}: VerificationScreenProps<'EndTripVerification'>) {
  const checklist = useChecklist();
  const canComplete = useMvpStore(selectCanCompleteTrip);
  const canUseVerification = useMvpStore(selectCanUseVerification);
  const activeAlerts = useActiveAlerts();
  const tripState = useMvpStore((s) => s.trip.state);
  const completeTrip = useMvpStore((s) => s.completeTrip);

  if (tripState === 'completed') {
    return (
      <Screen>
        <SectionCard title="Trip completed" trailing={<StatusBadge status="completed" />}>
          <Text style={typography.body}>{messages.tripCompleted}</Text>
        </SectionCard>
        <AppButton
          label="View Dashboard"
          variant="success"
          onPress={() => navigation.navigate('Dashboard')}
        />
        <AppButton
          label="View Audit Log"
          variant="secondary"
          onPress={() => navigation.navigate('Logs')}
        />
      </Screen>
    );
  }

  // Lifecycle gate: verification is locked until end-trip has been requested.
  if (!canUseVerification) {
    const prerequisite =
      tripState === 'not_started'
        ? 'No active trip. Start a trip from Driver Home, then request End Trip to begin verification.'
        : 'Trip in progress. Request End Trip from Driver Home to begin the safety verification.';
    return (
      <Screen>
        <SectionCard
          title="Verification locked"
          trailing={<StatusBadge status="pending" label="Blocked" />}
        >
          <Text style={typography.body}>{prerequisite}</Text>
          <View style={styles.stepsHint}>
            <Text style={typography.caption}>Required order:</Text>
            <Text style={typography.bodyMuted}>1. Start Trip</Text>
            <Text style={typography.bodyMuted}>2. Request End Trip</Text>
            <Text style={typography.bodyMuted}>3. Complete the safety checklist below</Text>
          </View>
          <AppButton
            label="Go to Driver Home"
            onPress={() => navigation.navigate('Driver')}
            style={{ marginTop: spacing.md }}
          />
        </SectionCard>

        {/* The checklist is shown disabled so the manager can preview the steps. */}
        <SectionCard title="Safety checklist" subtitle="Available after End Trip is requested.">
          <ChecklistItem index={1} title="Rear verification / alarm" status="pending" disabled />
          <ChecklistItem index={2} title="Attendance comparison" status="pending" disabled />
          <ChecklistItem index={3} title="Front camera verification" status="pending" disabled />
          <ChecklistItem index={4} title="Alert status" status="pending" disabled />
        </SectionCard>
      </Screen>
    );
  }

  return (
    <Screen>
      <SectionCard
        title="Safety checklist"
        subtitle="Complete every step to safely end the trip."
      >
        <ChecklistItem
          index={1}
          title="Rear verification / alarm"
          description="Confirm the physical rear-of-bus walkthrough"
          status={checklist.rearVerification}
          onPress={() => navigation.navigate('RearVerification')}
        />
        <ChecklistItem
          index={2}
          title="Attendance comparison"
          description="Compare check-in vs check-out"
          status={checklist.attendanceComparison}
          onPress={() => navigation.navigate('AttendanceComparison')}
        />
        <ChecklistItem
          index={3}
          title="Front camera verification"
          description="Run the single front-camera check"
          status={checklist.cameraScan}
          onPress={() => navigation.navigate('CameraScan')}
        />
        <ChecklistItem
          index={4}
          title="Alert status"
          description={
            activeAlerts.length > 0
              ? `${activeAlerts.length} active alert(s) to resolve`
              : 'No active alerts'
          }
          status={checklist.alertStatus}
          onPress={() => navigation.navigate('Alerts')}
        />
      </SectionCard>

      <View style={styles.completeBlock}>
        <AppButton
          label="Complete Trip"
          variant="success"
          onPress={completeTrip}
          disabled={!canComplete}
        />
        {!canComplete && (
          <View style={styles.blockedNote}>
            <Text style={[typography.caption, styles.blockedText]}>
              Complete every checklist step and clear all active alerts to enable completion.
            </Text>
          </View>
        )}
      </View>

      <InfoNote
        text="This checklist is the safety core of the product. All three systems — rear alarm, attendance, and the simulated camera — must pass before the trip is marked safe."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  completeBlock: {
    gap: spacing.sm,
  },
  blockedNote: {
    backgroundColor: colors.warningSoft,
    borderRadius: 12,
    padding: spacing.md,
  },
  blockedText: {
    color: colors.warning,
    textAlign: 'center',
    fontWeight: '600',
  },
  stepsHint: {
    marginTop: spacing.md,
    gap: 2,
  },
});
