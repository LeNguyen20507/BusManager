/**
 * Screen — consistent page wrapper.
 *
 * Gives every screen the same light background, comfortable padding, and a
 * scroll container so content never gets clipped on small devices. Navigation
 * supplies the navy header bar (configured in the navigators).
 */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/colors';
import { spacing } from '@/constants/theme';

interface ScreenProps {
  children: ReactNode;
  /** Set false for screens that manage their own layout (e.g. fixed footer). */
  scroll?: boolean;
}

export function Screen({ children, scroll = true }: ScreenProps) {
  if (!scroll) {
    // Non-scroll screens still get the same padding/spacing as scrolling ones.
    return <View style={[styles.container, styles.content]}>{children}</View>;
  }
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
