/**
 * InfoRow — a label/value row used in the Driver Home and Dashboard summaries.
 * The value can be plain text or any node (e.g. a StatusBadge).
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '@/constants/theme';

interface InfoRowProps {
  label: string;
  value?: string;
  children?: ReactNode;
}

export function InfoRow({ label, value, children }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={typography.bodyMuted}>{label}</Text>
      {children ?? <Text style={[typography.subheading, styles.value]}>{value}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  value: {
    textAlign: 'right',
    flexShrink: 1,
    marginLeft: spacing.md,
  },
});
