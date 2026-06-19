/**
 * Dashboard — a simplified supervisor view of bus safety status.
 *
 * Future dashboard integration: this mobile dashboard is a simplified supervisor
 * view. A production version may be a web dashboard with fleet-wide state across
 * many buses and drivers.
 */
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  InfoRow,
  Screen,
  SectionCard,
  StatusBadge,
} from '@/components';
import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import {
  selectCurrentVerificationStatus,
  selectOnboardCount,
  useActiveAlerts,
  useMvpStore,
  type CurrentVerificationStatus,
} from '@/state/useMvpStore';
import type { BadgeStatus } from '@/components';
import type { TabScreenProps } from '@/navigation/types';

// Map the live verification status to a label + badge tone for the dashboard.
const VERIFICATION_BADGE: Record<
  CurrentVerificationStatus,
  { label: string; status: BadgeStatus }
> = {
  not_started: { label: 'Not started', status: 'not_started' },
  pending: { label: 'Pending', status: 'pending' },
  attendance_mismatch: { label: 'Attendance mismatch', status: 'mismatch' },
  camera_risk: { label: 'Camera risk', status: 'critical' },
  clear: { label: 'Clear', status: 'clear' },
};

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function DashboardScreen({ navigation }: TabScreenProps<'Dashboard'>) {
  const driver = useMvpStore((s) => s.driver);
  const bus = useMvpStore((s) => s.bus);
  const route = useMvpStore((s) => s.route);
  const trip = useMvpStore((s) => s.trip);
  const onboard = useMvpStore(selectOnboardCount);
  const activeAlerts = useActiveAlerts();
  const recentTrips = useMvpStore((s) => s.recentTrips);
  const alerts = useMvpStore((s) => s.alerts);
  const verificationStatus = useMvpStore(selectCurrentVerificationStatus);

  const verification = VERIFICATION_BADGE[verificationStatus];
  // Distinguish "all checks passed, ready to complete" from an already-completed trip.
  const verificationLabel =
    verificationStatus === 'clear' && trip.state !== 'completed'
      ? 'Ready (clear)'
      : verification.label;

  return (
    <Screen>
      {/* Headline stats */}
      <View style={styles.statRow}>
        <StatCard label="Onboard" value={`${onboard}`} />
        <StatCard
          label="Active alerts"
          value={`${activeAlerts.length}`}
          tone={activeAlerts.length > 0 ? 'danger' : 'default'}
        />
      </View>

      <SectionCard title="Current status">
        <InfoRow label="Driver" value={driver.name} />
        <InfoRow label="Bus">
          <StatusBadge status={trip.state === 'completed' ? 'completed' : trip.state === 'in_progress' || trip.state === 'end_requested' ? 'in_progress' : 'not_started'} />
        </InfoRow>
        <InfoRow label="Route">
          <StatusBadge status={route.status} />
        </InfoRow>
        {/* Live verification status for the current trip (see store selector). */}
        <InfoRow label="Verification">
          <StatusBadge status={verification.status} label={verificationLabel} />
        </InfoRow>
      </SectionCard>

      {activeAlerts.length > 0 && (
        <AppButton
          label={`Review ${activeAlerts.length} active alert(s)`}
          variant="danger"
          onPress={() => navigation.navigate('Verification', { screen: 'Alerts' })}
        />
      )}

      <SectionCard title="Recent trips">
        {recentTrips.length === 0 ? (
          <Text style={typography.bodyMuted}>No completed trips yet.</Text>
        ) : (
          recentTrips.map((t) => (
            <View key={t.id} style={styles.listRow}>
              <View style={styles.listInfo}>
                <Text style={typography.subheading}>{t.routeName}</Text>
                <Text style={typography.caption}>
                  {formatTime(t.completedAt)} · {t.studentsCheckedOut}/{t.studentsCheckedIn} checked out
                </Text>
              </View>
              <StatusBadge
                status="completed"
                label={t.result === 'completed_clear' ? 'Clear' : 'After recheck'}
              />
            </View>
          ))
        )}
      </SectionCard>

      <SectionCard title="Recent alerts">
        {alerts.length === 0 ? (
          <Text style={typography.bodyMuted}>No alerts recorded.</Text>
        ) : (
          alerts.slice(0, 5).map((a) => (
            <View key={a.id} style={styles.listRow}>
              <Text style={[typography.bodyMuted, styles.alertReason]} numberOfLines={2}>
                {a.reason}
              </Text>
              <StatusBadge
                status={a.status === 'active' ? (a.severity === 'critical' ? 'critical' : 'warning') : 'completed'}
                label={a.status === 'active' ? undefined : 'Resolved'}
              />
            </View>
          ))
        )}
      </SectionCard>
    </Screen>
  );
}

function StatCard({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'danger';
}) {
  return (
    <View style={[styles.statCard, tone === 'danger' && styles.statCardDanger]}>
      <Text style={[styles.statValue, tone === 'danger' && { color: colors.danger }]}>
        {value}
      </Text>
      <Text style={typography.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  statCardDanger: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  statValue: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  listInfo: {
    flex: 1,
  },
  alertReason: {
    flex: 1,
  },
});
