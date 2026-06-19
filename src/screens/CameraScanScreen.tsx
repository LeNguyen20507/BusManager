/**
 * Simulated Camera Scan — stands in for the future AI cabin-camera system.
 *
 * This module simulates the future AI camera system. NO real AI inference is
 * performed in this MVP — the 10 frame results come from predefined scenarios.
 *
 * Business rule: a "Possible Occupant" frame raises a critical alert and BLOCKS
 * completion. A "Suspicious" frame is a non-blocking warning (scan still passes).
 * All-empty passes cleanly.
 *
 * Future AI integration: replace the scenario lookup with real frame capture +
 * edge inference, keeping the same per-frame contract
 * (Empty / Possible Occupant / Suspicious).
 */
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton, InfoNote, Screen, SectionCard, ScanImageCard, StatusBadge } from '@/components';
import { colors } from '@/constants/colors';
import { disclaimers, labels, messages } from '@/constants/copy';
import { radius, spacing, typography } from '@/constants/theme';
import {
  cameraScenarioLabels,
  getCameraScenario,
  type CameraScenarioId,
} from '@/data/cameraScanScenarios';
import { useMvpStore } from '@/state/useMvpStore';
import type { VerificationScreenProps } from '@/navigation/types';

export function CameraScanScreen({ navigation }: VerificationScreenProps<'CameraScan'>) {
  const cameraScanResults = useMvpStore((s) => s.cameraScanResults);
  const cameraResult = useMvpStore((s) => s.cameraResult);
  const cameraScenario = useMvpStore((s) => s.cameraScenario);
  const stale = useMvpStore((s) => s.cameraStale);
  const setCameraScenario = useMvpStore((s) => s.setCameraScenario);
  const runScan = useMvpStore((s) => s.runSimulatedCameraScan);

  const scanned = cameraScanResults.length > 0;
  // A suspicious object passes the gate but is surfaced as a warning to review.
  const hasSuspicious = scanned && cameraScanResults.some((f) => f.finding === 'suspicious_object');
  // Before a scan, show neutral placeholders (findings hidden) for the 10 frames.
  const frames = useMemo(
    () => (scanned ? cameraScanResults : getCameraScenario(cameraScenario)),
    [scanned, cameraScanResults, cameraScenario],
  );

  return (
    <Screen>
      <SectionCard
        title={labels.simulatedCameraScan}
        subtitle="10-image cabin scan"
        trailing={
          cameraResult ? (
            <StatusBadge status={cameraResult === 'passed' ? 'passed' : 'failed'} />
          ) : undefined
        }
      >
        {/* Scenario selector — deterministic demo modes: safe / risk / suspicious. */}
        <Text style={typography.label}>Scenario mode</Text>
        <View style={styles.segmentBar}>
          {(Object.keys(cameraScenarioLabels) as CameraScenarioId[]).map((id) => (
            <Pressable
              key={id}
              onPress={() => setCameraScenario(id)}
              style={[styles.segment, cameraScenario === id && styles.segmentActive]}
            >
              <Text
                style={[
                  styles.segmentText,
                  cameraScenario === id && styles.segmentTextActive,
                ]}
              >
                {cameraScenarioLabels[id]}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Scenario changed after a scan -> previous result reset (stale). */}
        {stale && (
          <View style={styles.staleNote}>
            <Text style={styles.staleText}>
              Scenario changed. Re-run simulated scan required.
            </Text>
          </View>
        )}

        <AppButton
          label={scanned ? 'Re-run Simulated Scan' : 'Run Simulated Scan'}
          onPress={runScan}
          style={{ marginTop: spacing.md }}
        />
      </SectionCard>

      {scanned && cameraResult === 'failed' && (
        <View style={styles.riskBanner}>
          <Text style={styles.riskTitle}>{messages.cameraRiskDetected}</Text>
          <AppButton
            label="View Alerts"
            variant="danger"
            size="md"
            onPress={() => navigation.navigate('Alerts')}
            style={{ marginTop: spacing.sm }}
          />
        </View>
      )}

      {scanned && cameraResult === 'passed' && hasSuspicious && (
        <View style={styles.suspiciousBanner}>
          <Text style={styles.suspiciousTitle}>{messages.cameraSuspicious}</Text>
        </View>
      )}

      {scanned && cameraResult === 'passed' && !hasSuspicious && (
        <InfoNote label="Scan result" tone="accent" text={messages.cameraClear} />
      )}

      <SectionCard title="Frames">
        <View style={styles.grid}>
          {frames.map((frame) => (
            <View key={frame.id} style={styles.gridItem}>
              <ScanImageCard result={frame} scanned={scanned} />
            </View>
          ))}
        </View>
      </SectionCard>

      <InfoNote label={labels.simulatedCameraScan} text={disclaimers.cameraScan} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmentBar: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  segmentActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  segmentText: {
    fontWeight: '700',
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  segmentTextActive: {
    color: colors.accent,
  },
  staleNote: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  staleText: {
    color: colors.warning,
    fontWeight: '700',
    fontSize: 13,
  },
  riskBanner: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: spacing.lg,
  },
  riskTitle: {
    color: colors.danger,
    fontWeight: '800',
    fontSize: 15,
  },
  suspiciousBanner: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.warning,
    padding: spacing.lg,
  },
  suspiciousTitle: {
    color: colors.warning,
    fontWeight: '700',
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridItem: {
    width: '48%',
  },
});
