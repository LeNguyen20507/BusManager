/**
 * InfoNote — a muted note block used for honesty/labeling disclaimers and
 * "future integration" hints. Tone `accent` gently highlights a labeled
 * simulated feature; `default` is neutral.
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';

interface InfoNoteProps {
  text: string;
  /** Optional small uppercase label, e.g. "Simulated Camera Scan". */
  label?: string;
  tone?: 'default' | 'accent';
}

export function InfoNote({ text, label, tone = 'default' }: InfoNoteProps) {
  const accent = tone === 'accent';
  return (
    <View
      style={[
        styles.note,
        {
          backgroundColor: accent ? colors.accentSoft : colors.surfaceMuted,
          borderColor: accent ? colors.accent : colors.border,
        },
      ]}
    >
      {label && (
        <Text style={[styles.label, { color: accent ? colors.accent : colors.textSecondary }]}>
          {label.toUpperCase()}
        </Text>
      )}
      <Text style={typography.bodyMuted}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});
