/**
 * StudentRow — one student in the check-in / check-out lists.
 * Shows name, ID, assigned stop, a status badge, and an optional action button.
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import type { Student } from '@/types';

import { AppButton, type ButtonVariant } from './AppButton';
import { StatusBadge } from './StatusBadge';

interface StudentRowProps {
  student: Student;
  stopName: string;
  actionLabel?: string;
  actionVariant?: ButtonVariant;
  actionDisabled?: boolean;
  onAction?: () => void;
}

export function StudentRow({
  student,
  stopName,
  actionLabel,
  actionVariant = 'primary',
  actionDisabled = false,
  onAction,
}: StudentRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={typography.subheading}>{student.name}</Text>
        <Text style={typography.caption}>
          {student.id.toUpperCase()} · Stop: {stopName}
        </Text>
        <View style={styles.badge}>
          <StatusBadge status={student.state} />
        </View>
      </View>
      {actionLabel && onAction && (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant={actionVariant}
          size="md"
          disabled={actionDisabled}
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderRadius: radius.sm,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  badge: {
    marginTop: spacing.xs,
  },
  action: {
    marginLeft: spacing.md,
    minWidth: 110,
  },
});
