/**
 * Simulated Front Camera Verification.
 *
 * Models ONE fixed front-mounted camera looking toward the rear cabin — it is
 * ONE safety layer, not proof of safety. NO real AI runs here; the frames are
 * simulated visuals driven by `data/cameraScanScenarios.ts`.
 *
 * Safety-first policy: only a fully clear view passes. A possible occupant
 * (critical), a suspicious object, or a low-confidence / occluded view all BLOCK
 * completion until a clean re-run or a manual recheck. A manual recheck opens the
 * gate but is shown as manual — it never claims the camera itself was clear.
 */
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  InfoNote,
  Screen,
  SectionCard,
  ScanImageCard,
  StatusBadge,
  getFrameBadge,
} from '@/components';
import { colors } from '@/constants/colors';
import { disclaimers, labels, messages } from '@/constants/copy';
import { radius, spacing, typography } from '@/constants/theme';
import {
  cameraScenarios,
  type CameraScenarioId,
} from '@/data/cameraScanScenarios';
import { useMvpStore } from '@/state/useMvpStore';
import type { CameraScanResult } from '@/types';
import type { VerificationScreenProps } from '@/navigation/types';

export function CameraScanScreen({ navigation }: VerificationScreenProps<'CameraScan'>) {
  const cameraScanResults = useMvpStore((s) => s.cameraScanResults);
  const cameraResult = useMvpStore((s) => s.cameraResult);
  const cameraScenario = useMvpStore((s) => s.cameraScenario);
  const stale = useMvpStore((s) => s.cameraStale);
  const resolvedManually = useMvpStore((s) => s.cameraResolvedManually);
  const setCameraScenario = useMvpStore((s) => s.setCameraScenario);
  const runScan = useMvpStore((s) => s.runSimulatedCameraScan);

  // Full-screen preview state (tap a frame to enlarge).
  const [preview, setPreview] = useState<CameraScanResult | null>(null);

  const scanned = cameraScanResults.length > 0;
  const passed = cameraResult === 'passed';
  const hasOccupant = cameraScanResults.some((f) => f.finding === 'possible_occupant');
  const hasSuspicious = cameraScanResults.some((f) => f.finding === 'suspicious_object');
  // Fall back to `clear` if the store holds an unknown id (e.g. a stale value
  // preserved across a hot reload after an id rename) so render can't crash.
  const scenario = cameraScenarios[cameraScenario] ?? cameraScenarios.clear;

  return (
    <Screen>
      <SectionCard
        title={labels.simulatedCameraScan}
        subtitle="One fixed front camera — assists the final check, does not replace it."
        trailing={
          cameraResult ? (
            <StatusBadge
              status={passed ? (resolvedManually ? 'warning' : 'passed') : 'failed'}
              label={passed && resolvedManually ? 'Manual' : undefined}
            />
          ) : undefined
        }
      >
        {/* Scenario selector — deterministic demo categories (2-column wrap). */}
        <Text style={typography.label}>Scenario</Text>
        <View style={styles.segmentWrap}>
          {(Object.keys(cameraScenarios) as CameraScenarioId[]).map((id) => {
            const active = cameraScenario === id;
            return (
              <Pressable
                key={id}
                onPress={() => setCameraScenario(id)}
                style={[styles.segment, active && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {cameraScenarios[id].label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[typography.caption, styles.scenarioSummary]}>{scenario.summary}</Text>

        {stale && (
          <View style={styles.staleNote}>
            <Text style={styles.staleText}>Scenario changed. Re-run scan required.</Text>
          </View>
        )}

        <AppButton
          label={scanned ? 'Re-run Front Camera Scan' : 'Run Front Camera Scan'}
          onPress={runScan}
          style={{ marginTop: spacing.md }}
        />
      </SectionCard>

      {/* Result banner — never shows green "passed" for a manual recheck. */}
      {scanned && resolvedManually && (
        <View style={styles.reviewBanner}>
          <Text style={styles.reviewTitle}>Manual recheck completed</Text>
          <Text style={typography.bodyMuted}>
            Camera alert resolved by driver recheck. The original simulated finding
            remains recorded in the audit log.
          </Text>
        </View>
      )}

      {scanned && !resolvedManually && !passed && hasOccupant && (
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

      {scanned && !resolvedManually && !passed && !hasOccupant && (
        <View style={styles.reviewBanner}>
          <Text style={styles.reviewTitle}>
            {hasSuspicious ? messages.cameraSuspicious : messages.cameraLowConfidence}
          </Text>
          <AppButton
            label="View Alerts"
            variant="primary"
            size="md"
            onPress={() => navigation.navigate('Alerts')}
            style={{ marginTop: spacing.sm }}
          />
        </View>
      )}

      {scanned && !resolvedManually && passed && (
        <InfoNote label="Scan result" tone="accent" text={messages.cameraClear} />
      )}

      <SectionCard title="Captured frames">
        {scanned ? (
          <View style={styles.grid}>
            {cameraScanResults.map((frame) => (
              <View key={frame.id} style={styles.gridItem}>
                <ScanImageCard result={frame} onPress={() => setPreview(frame)} />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>FRONT CAMERA</Text>
            <Text style={typography.bodyMuted}>
              Awaiting capture. Choose a scenario and run the scan.
            </Text>
          </View>
        )}
      </SectionCard>

      <InfoNote label={labels.simulatedCameraScan} text={disclaimers.cameraScan} />

      <FramePreviewModal frame={preview} onClose={() => setPreview(null)} />
    </Screen>
  );
}

/** Full-screen, dark preview of one captured frame. */
function FramePreviewModal({
  frame,
  onClose,
}: {
  frame: CameraScanResult | null;
  onClose: () => void;
}) {
  if (!frame) return null;
  const badge = getFrameBadge(frame);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        {/* Inner press is swallowed so tapping the card doesn't close. The card is
            capped in height and its content scrolls, so it never overflows a
            small phone screen. */}
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            showsVerticalScrollIndicator={false}
          >
            {frame.imageAsset && (
              <Image source={frame.imageAsset} style={styles.modalImage} resizeMode="contain" />
            )}
            <Text style={styles.modalCaption}>{frame.caption ?? frame.cameraAngle}</Text>
            <View style={styles.modalBadgeRow}>
              <StatusBadge status={badge.status} label={badge.label} />
              {frame.confidence != null && (
                <Text style={styles.modalMeta}>conf {(frame.confidence * 100).toFixed(0)}%</Text>
              )}
            </View>
            <Text style={styles.modalNote}>
              Simulated front-camera frame — not real AI output.
            </Text>
            <AppButton label="Close" variant="secondary" onPress={onClose} style={styles.modalClose} />
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  segmentWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  segment: {
    width: '48%',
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
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  segmentTextActive: {
    color: colors.accent,
  },
  scenarioSummary: {
    marginTop: spacing.sm,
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
  reviewBanner: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.warning,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  reviewTitle: {
    color: colors.warning,
    fontWeight: '800',
    fontSize: 15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridItem: {
    width: '48%',
  },
  placeholder: {
    backgroundColor: colors.headerBackground,
    borderRadius: radius.md,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  placeholderText: {
    color: colors.headerSubtle,
    fontWeight: '800',
    letterSpacing: 1.5,
    fontSize: 13,
  },
  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(8,16,34,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  modalScroll: {
    gap: spacing.md,
  },
  modalImage: {
    width: '100%',
    height: 260,
    borderRadius: radius.md,
    backgroundColor: colors.headerBackground,
  },
  modalCaption: {
    ...typography.heading,
  },
  modalBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  modalMeta: {
    ...typography.bodyMuted,
  },
  modalNote: {
    ...typography.caption,
  },
  modalClose: {
    marginTop: spacing.xs,
  },
});
