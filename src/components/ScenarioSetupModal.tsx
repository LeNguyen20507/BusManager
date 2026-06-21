/**
 * ScenarioSetupModal — bottom-sheet to choose a prepared demo route condition.
 *
 * Replaces the previously-exposed scenario buttons on Driver Home. Selecting and
 * applying a scenario preloads the end-trip verification with that condition
 * (see store `loadScenario`). Local demo data only — no backend.
 */
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import {
  demoScenarios,
  type DemoScenarioId,
  type ScenarioBadgeTone,
} from '@/state/useMvpStore';

import { AppButton } from './AppButton';
import { StatusBadge, type BadgeStatus } from './StatusBadge';

const TONE_TO_BADGE: Record<ScenarioBadgeTone, BadgeStatus> = {
  safe: 'clear',
  warning: 'warning',
  critical: 'critical',
};

interface ScenarioSetupModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (id: DemoScenarioId) => void;
  initialScenario?: DemoScenarioId | null;
  /** When true the scenario can't be changed (a trip is already running). */
  locked?: boolean;
  /** Reset the demo so a new scenario can be configured. */
  onReset?: () => void;
}

export function ScenarioSetupModal({
  visible,
  onClose,
  onApply,
  initialScenario,
  locked = false,
  onReset,
}: ScenarioSetupModalProps) {
  const [selected, setSelected] = useState<DemoScenarioId>(initialScenario ?? 'safe');

  // Re-sync the selection each time the sheet opens.
  useEffect(() => {
    if (visible) setSelected(initialScenario ?? 'safe');
  }, [visible, initialScenario]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        {/* Tap the dimmed area above the sheet to dismiss. */}
        <Pressable style={styles.backdropFill} onPress={onClose} />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.handle} />

          {locked ? (
            <>
              <Text style={styles.title}>Demo Scenario</Text>
              <Text style={styles.subtitle}>
                A trip is already in progress. Reset the demo before changing the scenario.
              </Text>
              <View style={styles.actions}>
                <AppButton
                  label="Close"
                  variant="secondary"
                  size="md"
                  style={styles.flex}
                  onPress={onClose}
                />
                <AppButton
                  label="Reset demo"
                  size="md"
                  style={styles.flex}
                  onPress={() => onReset?.()}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.title}>Configure Demo Scenario</Text>
              <Text style={styles.subtitle}>
                Select the route condition for this demo run. This only changes local demo data.
              </Text>

              <ScrollView
                style={styles.list}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
              >
                {demoScenarios.map((scenario) => {
                  const isSelected = selected === scenario.id;
                  return (
                    <Pressable
                      key={scenario.id}
                      onPress={() => setSelected(scenario.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      style={[styles.card, isSelected && styles.cardSelected]}
                    >
                      <View style={styles.cardHeader}>
                        <Text style={styles.cardName}>{scenario.name}</Text>
                        <StatusBadge
                          status={TONE_TO_BADGE[scenario.badgeTone]}
                          label={scenario.badgeLabel}
                        />
                      </View>
                      <Text style={styles.cardDesc}>{scenario.description}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.actions}>
                <AppButton
                  label="Cancel"
                  variant="secondary"
                  size="md"
                  style={styles.flex}
                  onPress={onClose}
                />
                <AppButton
                  label="Apply Scenario"
                  size="md"
                  style={styles.flex}
                  onPress={() => onApply(selected)}
                />
              </View>
            </>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(8,16,34,0.55)',
  },
  backdropFill: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    maxHeight: '88%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
  },
  subtitle: {
    ...typography.bodyMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardName: {
    ...typography.subheading,
    flex: 1,
  },
  cardDesc: {
    ...typography.bodyMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  flex: {
    flex: 1,
  },
});
