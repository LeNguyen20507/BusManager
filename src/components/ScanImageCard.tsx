/**
 * ScanImageCard — one captured front-camera frame.
 *
 * The image is a SIMULATED VISUAL (a sample interior frame), not real camera
 * output and not AI inference. The badge is driven by the scenario data, not by
 * analyzing the pixels. Tapping opens a larger preview.
 *
 * Future AI integration: render the real captured frame here and drive the badge
 * from real inference output, keeping the same finding/visibility contract.
 */
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import type { CameraScanResult, CameraVisibility } from '@/types';

import { StatusBadge, type BadgeStatus } from './StatusBadge';

const VISIBILITY_LABEL: Record<CameraVisibility, string> = {
  clear: 'Clear view',
  partially_occluded: 'Occluded',
  low_light: 'Low light',
  blocked: 'Blocked',
};

/**
 * Badge for a frame, following the safety-first policy:
 * possible occupant (critical) > low confidence (review) > suspicious (review) > clear.
 */
export function getFrameBadge(result: CameraScanResult): { label: string; status: BadgeStatus } {
  if (result.finding === 'possible_occupant') {
    return { label: 'Possible occupant', status: 'critical' };
  }
  if (result.reviewRequired && result.finding === 'empty') {
    return { label: 'Low confidence', status: 'warning' };
  }
  if (result.visibility && result.visibility !== 'clear' && result.finding === 'empty') {
    return { label: 'Low confidence', status: 'warning' };
  }
  if (result.finding === 'suspicious_object') {
    return { label: 'Suspicious', status: 'warning' };
  }
  return { label: 'Clear', status: 'clear' };
}

interface ScanImageCardProps {
  result: CameraScanResult;
  onPress?: () => void;
}

export function ScanImageCard({ result, onPress }: ScanImageCardProps) {
  const badge = getFrameBadge(result);
  const critical = badge.status === 'critical';
  const review = badge.status === 'warning';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="imagebutton"
      accessibilityLabel={`${result.caption ?? result.cameraAngle}. Tap to enlarge.`}
      style={({ pressed }) => [
        styles.card,
        critical && styles.cardCritical,
        review && styles.cardReview,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.imageWrap}>
        {result.imageAsset ? (
          <Image source={result.imageAsset} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.imageFallback]}>
            <Text style={styles.fallbackText}>NO FRAME</Text>
          </View>
        )}
        <Text style={styles.tapHint}>Tap to enlarge</Text>
      </View>

      <View style={styles.meta}>
        <Text style={typography.caption} numberOfLines={1}>
          {result.caption ?? result.cameraAngle}
        </Text>
        <View style={styles.badgeRow}>
          <StatusBadge status={badge.status} label={badge.label} />
          {result.confidence != null && (
            <Text style={styles.conf}>conf {(result.confidence * 100).toFixed(0)}%</Text>
          )}
        </View>
        {result.visibility && result.visibility !== 'clear' && (
          <Text style={styles.visibility}>{VISIBILITY_LABEL[result.visibility]}</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardCritical: {
    borderColor: colors.danger,
    borderWidth: 1.5,
  },
  cardReview: {
    borderColor: colors.warning,
    borderWidth: 1.5,
  },
  pressed: {
    opacity: 0.8,
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 104,
    backgroundColor: colors.headerBackground,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: colors.headerSubtle,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  tapHint: {
    position: 'absolute',
    right: spacing.xs,
    bottom: spacing.xs,
    color: colors.textInverse,
    fontSize: 10,
    fontWeight: '700',
    backgroundColor: 'rgba(11,27,59,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  meta: {
    padding: spacing.sm,
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  conf: {
    ...typography.caption,
  },
  visibility: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '700',
  },
});
