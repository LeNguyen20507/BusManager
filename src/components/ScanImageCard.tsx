/**
 * ScanImageCard — one frame in the Simulated Camera Scan grid.
 *
 * There are NO real images or AI here. The "snapshot" is a styled placeholder
 * standing in for a future cabin camera frame. Future AI integration: render the
 * captured frame here and drive the badge from real inference output, keeping
 * the same finding contract (Empty / Possible Occupant / Suspicious).
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import type { CameraScanResult, ScanFinding } from '@/types';

import { StatusBadge, type BadgeStatus } from './StatusBadge';

const FINDING_META: Record<ScanFinding, { label: string; badge: BadgeStatus; tint: string }> = {
  empty: { label: 'Empty', badge: 'clear', tint: colors.successSoft },
  possible_occupant: { label: 'Possible Occupant', badge: 'critical', tint: colors.dangerSoft },
  suspicious_object: { label: 'Suspicious', badge: 'warning', tint: colors.warningSoft },
};

interface ScanImageCardProps {
  result: CameraScanResult;
  /** When false, the scan has not run yet — show a neutral placeholder. */
  scanned: boolean;
}

export function ScanImageCard({ result, scanned }: ScanImageCardProps) {
  const meta = FINDING_META[result.finding];
  const risky = result.finding === 'possible_occupant';

  return (
    <View style={styles.card}>
      {/* Placeholder "snapshot" — deliberately not a real photo. */}
      <View
        style={[
          styles.thumb,
          { backgroundColor: scanned ? meta.tint : colors.surfaceMuted },
          scanned && risky && styles.thumbRisk,
        ]}
      >
        <Text style={styles.thumbText}>CAM</Text>
        <Text style={styles.thumbAngle} numberOfLines={1}>
          {result.cameraAngle}
        </Text>
      </View>

      <View style={styles.meta}>
        {scanned ? (
          <>
            <StatusBadge status={meta.badge} label={meta.label} />
            {result.confidence != null && (
              <Text style={typography.caption}>
                conf {(result.confidence * 100).toFixed(0)}%
              </Text>
            )}
          </>
        ) : (
          <StatusBadge status="neutral" label="Awaiting scan" />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  thumb: {
    borderRadius: radius.sm,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  thumbRisk: {
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  thumbText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
  },
  thumbAngle: {
    fontSize: 10,
    color: colors.textSecondary,
    paddingHorizontal: spacing.xs,
  },
  meta: {
    gap: 4,
  },
});
