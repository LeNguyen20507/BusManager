/**
 * SectionCard — the standard white rounded card used to group content.
 * Optional title row with an optional trailing element (e.g. a StatusBadge).
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, shadow, spacing, typography } from '@/constants/theme';

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  trailing?: ReactNode;
  children?: ReactNode;
  style?: ViewStyle;
}

export function SectionCard({
  title,
  subtitle,
  trailing,
  children,
  style,
}: SectionCardProps) {
  return (
    <View style={[styles.card, style]}>
      {(title || trailing) && (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title && <Text style={typography.heading}>{title}</Text>}
            {subtitle && <Text style={[typography.caption, styles.subtitle]}>{subtitle}</Text>}
          </View>
          {trailing}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  subtitle: {
    marginTop: 2,
  },
});
