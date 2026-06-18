/**
 * End Trip Verification — the most important screen.
 *
 * The five-step safety checklist. The driver CANNOT complete the trip until:
 *   1. Rear verification is completed
 *   2. Attendance comparison passes
 *   3. Simulated camera scan passes
 *   4. No alert is active
 * Each step opens its own detail screen. "Complete Trip" stays disabled until
 * every gate passes (enforced both here and in the store's completeTrip()).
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
          title="Simulated camera scan"
          description="Run the 10-image cabin scan"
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
            <Text style={[typography.caption, styles.blockedText]}>{messages.tripBlocked}</Text>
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
});
