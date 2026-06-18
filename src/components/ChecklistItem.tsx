/**
 * ChecklistItem — one row of the End Trip Verification checklist.
 * Shows a step number, title, helper text, a status badge, and an optional
 * chevron affordance when the row navigates to a detail screen.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import type { CheckStatus } from '@/types';

import { StatusBadge, type BadgeStatus } from './StatusBadge';

interface ChecklistItemProps {
  index: number;
  title: string;
  description?: string;
  status: CheckStatus;
  onPress?: () => void;
  disabled?: boolean;
}

const STATUS_TO_BADGE: Record<CheckStatus, BadgeStatus> = {
  pending: 'pending',
  passed: 'passed',
  failed: 'failed',
};

export function ChecklistItem({
  index,
  title,
  description,
  status,
  onPress,
  disabled = false,
}: ChecklistItemProps) {
  const interactive = !!onPress && !disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={!interactive}
      style={({ pressed }) => [
        styles.row,
        { opacity: disabled ? 0.5 : pressed && interactive ? 0.7 : 1 },
      ]}
    >
      <View style={styles.indexCircle}>
        <Text style={styles.indexText}>{index}</Text>
      </View>
      <View style={styles.body}>
        <Text style={typography.subheading}>{title}</Text>
        {description && <Text style={[typography.caption, styles.desc]}>{description}</Text>}
      </View>
      <View style={styles.trailing}>
        <StatusBadge status={STATUS_TO_BADGE[status]} />
        {interactive && <Text style={styles.chevron}>›</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  indexCircle: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  indexText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 13,
  },
  body: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  desc: {
    marginTop: 2,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 22,
    marginLeft: spacing.xs,
  },
});
