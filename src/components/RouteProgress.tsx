/**
 * RouteProgress — a simple horizontal progress indicator for the simulated
 * route (filled bar + "stop X of Y"). Intentionally lightweight; no map / GPS.
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';

interface RouteProgressProps {
  currentIndex: number;
  total: number;
}

export function RouteProgress({ currentIndex, total }: RouteProgressProps) {
  const safeTotal = Math.max(total - 1, 1);
  const ratio = Math.min(currentIndex / safeTotal, 1);

  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={typography.label}>Route progress</Text>
        <Text style={typography.label}>
          Stop {currentIndex + 1} of {total}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
});
