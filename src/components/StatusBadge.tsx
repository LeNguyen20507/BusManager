/**
 * StatusBadge — the single, consistent way to show a status across the app.
 *
 * Tones map onto the restrained Rainscales palette: green (positive), amber
 * (pending/warning), red (failed/alert), indigo (info/active), cyan (selected),
 * and gray (neutral). Pass a known `status` for default label + tone, or
 * override `label`.
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing } from '@/constants/theme';

export type BadgeStatus =
  | 'pending'
  | 'passed'
  | 'failed'
  | 'alert'
  | 'completed'
  | 'clear'
  | 'mismatch'
  | 'warning'
  | 'critical'
  | 'in_progress'
  | 'not_started'
  | 'expected'
  | 'checked_in'
  | 'checked_out'
  | 'neutral';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral';

const STATUS_MAP: Record<BadgeStatus, { label: string; tone: Tone }> = {
  pending: { label: 'Pending', tone: 'warning' },
  passed: { label: 'Passed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  alert: { label: 'Alert', tone: 'danger' },
  completed: { label: 'Completed', tone: 'success' },
  clear: { label: 'Clear', tone: 'success' },
  mismatch: { label: 'Mismatch', tone: 'danger' },
  warning: { label: 'Warning', tone: 'warning' },
  critical: { label: 'Critical', tone: 'danger' },
  in_progress: { label: 'In Progress', tone: 'info' },
  not_started: { label: 'Not Started', tone: 'neutral' },
  expected: { label: 'Expected', tone: 'neutral' },
  checked_in: { label: 'Checked In', tone: 'accent' },
  checked_out: { label: 'Checked Out', tone: 'success' },
  neutral: { label: '—', tone: 'neutral' },
};

const TONE_COLORS: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  info: { bg: colors.primarySoft, fg: colors.primary },
  accent: { bg: colors.accentSoft, fg: colors.accent },
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
};

interface StatusBadgeProps {
  status: BadgeStatus;
  /** Optional label override (tone still comes from `status`). */
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const meta = STATUS_MAP[status];
  const toneColor = TONE_COLORS[meta.tone];
  return (
    <View style={[styles.badge, { backgroundColor: toneColor.bg }]}>
      <Text style={[styles.text, { color: toneColor.fg }]}>{label ?? meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
