/**
 * AlertCard — renders one alert in the Alert screen / dashboard.
 *
 * Alerts are the response layer: they prevent the driver from ending the trip
 * until the risk is resolved. The left accent bar and badge color reflect
 * severity (red = critical, amber = warning).
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import type { Alert } from '@/types';

import { AppButton } from './AppButton';
import { StatusBadge } from './StatusBadge';

const ALERT_TITLES: Record<Alert['type'], string> = {
  rear_verification_missing: 'Rear verification missing',
  attendance_mismatch: 'Attendance mismatch',
  camera_possible_occupant: 'Possible occupant detected',
  camera_review_required: 'Camera review required',
};

interface AlertCardProps {
  alert: Alert;
  /** Provided only for active alerts that can be resolved. */
  onResolve?: () => void;
}

export function AlertCard({ alert, onResolve }: AlertCardProps) {
  const critical = alert.severity === 'critical';
  const accent = critical ? colors.danger : colors.warning;
  const resolved = alert.status === 'resolved';

  return (
    <View style={[styles.card, { borderLeftColor: resolved ? colors.border : accent }]}>
      <View style={styles.header}>
        <Text style={[typography.subheading, styles.title]}>{ALERT_TITLES[alert.type]}</Text>
        <StatusBadge status={resolved ? 'completed' : critical ? 'critical' : 'warning'} label={resolved ? 'Resolved' : undefined} />
      </View>

      <Text style={[typography.bodyMuted, styles.line]}>{alert.reason}</Text>

      <View style={styles.actionBlock}>
        <Text style={styles.actionLabel}>REQUIRED ACTION</Text>
        <Text style={typography.body}>{alert.requiredAction}</Text>
      </View>

      {!resolved && onResolve && (
        <AppButton
          label="Resolve after recheck"
          onPress={onResolve}
          variant={critical ? 'danger' : 'primary'}
          size="md"
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 5,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  line: {
    marginTop: 2,
  },
  actionBlock: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.textMuted,
  },
  button: {
    marginTop: spacing.xs,
  },
});
