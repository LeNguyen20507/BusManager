/**
 * Attendance tab — hosts Check-in and Check-out behind a segmented toggle.
 * Keeping them under one tab matches the "Attendance" mental model while the
 * two flows stay in separate, focused files (CheckInScreen / CheckOutScreen).
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing } from '@/constants/theme';

import { CheckInScreen } from './CheckInScreen';
import { CheckOutScreen } from './CheckOutScreen';

type Segment = 'in' | 'out';

export function AttendanceScreen() {
  const [segment, setSegment] = useState<Segment>('in');

  return (
    <View style={styles.container}>
      <View style={styles.segmentBar}>
        <SegmentButton
          label="Check-in"
          active={segment === 'in'}
          onPress={() => setSegment('in')}
        />
        <SegmentButton
          label="Check-out"
          active={segment === 'out'}
          onPress={() => setSegment('out')}
        />
      </View>
      {segment === 'in' ? <CheckInScreen /> : <CheckOutScreen />}
    </View>
  );
}

function SegmentButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.segment, active && styles.segmentActive]}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  segmentBar: {
    flexDirection: 'row',
    margin: spacing.lg,
    marginBottom: 0,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  // Selected state uses the cyan accent — one of its few allowed uses.
  segmentActive: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  segmentText: {
    fontWeight: '700',
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.accent,
  },
});
