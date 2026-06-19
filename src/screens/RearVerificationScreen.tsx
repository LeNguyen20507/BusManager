/**
 * Rear Verification / Alarm — simulate the driver walking to the back of the bus
 * and SCANNING the rear checkpoint QR / barcode.
 *
 * This is NOT just a normal button. It represents the manual alarm / rear-check
 * system: a forced physical walkthrough before the trip can be completed. To
 * prove the driver reached the rear, they must enter the code printed on the
 * rear checkpoint sticker (demo code: see REAR_CHECKPOINT_CODE).
 *
 * Future hardware integration: replace the code field with a real camera-based
 * QR / barcode scan (or a physical rear-mounted alarm button). The scanned token
 * is then verified — the typed-code check here is only the MVP stand-in.
 */
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { AppButton, InfoNote, Screen, SectionCard, StatusBadge } from '@/components';
import { colors } from '@/constants/colors';
import { disclaimers } from '@/constants/copy';
import { radius, spacing, typography } from '@/constants/theme';
import { REAR_CHECKPOINT_CODE, isValidRearCode } from '@/services/verificationService';
import { useMvpStore } from '@/state/useMvpStore';
import type { VerificationScreenProps } from '@/navigation/types';

export function RearVerificationScreen({
  navigation,
}: VerificationScreenProps<'RearVerification'>) {
  const rearVerified = useMvpStore((s) => s.rearVerified);
  const confirmRearVerification = useMvpStore((s) => s.confirmRearVerification);

  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  // "Scanning" = entering the rear checkpoint code. The store action remains the
  // source of truth for the safety state; this screen only simulates the scanner.
  const handleConfirm = () => {
    if (!isValidRearCode(code)) {
      setError(true);
      return;
    }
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
          Walk to the rear of the bus and scan the rear checkpoint QR / barcode to
          confirm no child remains on board. This forces a physical walkthrough
          before the trip can be completed.
        </Text>

        {/* Faux QR/barcode target standing in for the sticker at the rear. */}
        <View style={styles.target}>
          <View style={styles.qr}>
            <Text style={styles.qrText}>QR</Text>
          </View>
          <Text style={styles.targetText}>REAR CHECKPOINT</Text>
          <Text style={styles.targetSub}>Scan the code at the back of the bus</Text>
        </View>

        {rearVerified ? (
          <AppButton label="Rear check confirmed" onPress={handleConfirm} disabled />
        ) : (
          <>
            <Text style={typography.label}>Rear checkpoint code</Text>
            <TextInput
              value={code}
              onChangeText={(text) => {
                setCode(text);
                if (error) setError(false);
              }}
              placeholder="Enter scanned code"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={8}
              style={[styles.input, error && styles.inputError]}
              accessibilityLabel="Rear checkpoint code"
            />
            {error && (
              <Text style={styles.errorText}>
                Incorrect code. Re-scan the rear checkpoint and try again.
              </Text>
            )}

            {/* Demo aid — this hint would not exist with a real scanner. */}
            <Text style={styles.demoHint}>Demo: enter code {REAR_CHECKPOINT_CODE}</Text>

            <AppButton
              label="Confirm Rear Bus Check"
              onPress={handleConfirm}
              disabled={code.trim().length === 0}
              style={{ marginTop: spacing.sm }}
            />
          </>
        )}
      </SectionCard>

      <InfoNote text={disclaimers.rearVerification} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  target: {
    backgroundColor: colors.headerBackground,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  qr: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.headerText,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  qrText: {
    color: colors.headerText,
    fontWeight: '800',
    fontSize: 18,
    letterSpacing: 1,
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
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 4,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    marginTop: spacing.xs,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  demoHint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
});
