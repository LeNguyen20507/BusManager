/**
 * Rear Verification / Alarm — simulate the driver walking to the back of the bus.
 *
 * This is NOT just a normal button. It represents the manual alarm / rear-check
 * system: a forced physical walkthrough before the trip can be completed.
 *
 * Future hardware integration: replace this button with a physical rear-mounted
 * alarm button or a QR code placed at the back of the bus that the driver must
 * scan, proving they walked to the rear.
 */
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, InfoNote, Screen, SectionCard, StatusBadge } from '@/components';
import { colors } from '@/constants/colors';
import { disclaimers } from '@/constants/copy';
import { radius, spacing, typography } from '@/constants/theme';
import { useMvpStore } from '@/state/useMvpStore';
import type { VerificationScreenProps } from '@/navigation/types';

export function RearVerificationScreen({
  navigation,
}: VerificationScreenProps<'RearVerification'>) {
  const rearVerified = useMvpStore((s) => s.rearVerified);
  const confirmRearVerification = useMvpStore((s) => s.confirmRearVerification);

  const handleConfirm = () => {
    confirmRearVerification();
    navigation.goBack();
  };

  return (
    <Screen>
      <SectionCard
        title="Rear bus check"
        trailing={<StatusBadge status={rearVerified ? 'passed' : 'pending'} />}
      >
        <Text style={typography.body}>
          Walk to the rear of the bus and confirm no child remains on board. This step
          forces a physical walkthrough before the trip can be completed.
        </Text>

        <View style={styles.target}>
          <Text style={styles.targetText}>REAR CHECKPOINT</Text>
          <Text style={styles.targetSub}>Confirm at the back of the bus</Text>
        </View>

        {/* Large, deliberate confirmation button representing the rear alarm. */}
        <AppButton
          label={rearVerified ? 'Rear check confirmed' : 'Confirm Rear Bus Check'}
          onPress={handleConfirm}
          disabled={rearVerified}
        />
      </SectionCard>

      <InfoNote text={disclaimers.rearVerification} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  target: {
    backgroundColor: colors.headerBackground,
    borderRadius: radius.lg,
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    marginVertical: spacing.lg,
    gap: spacing.xs,
  },
  targetText: {
    color: colors.headerText,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  targetSub: {
    color: colors.headerSubtle,
    fontSize: 13,
  },
});
