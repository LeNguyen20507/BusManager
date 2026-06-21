/**
 * Driver Home — the driver's operational dashboard: assigned vehicle, trip
 * status, the primary trip action, and quick access to the other screens. The
 * quick-access grid fills the lower half so the screen reads cleanly with no
 * dead space and no scrolling. Demo scenario config is in the header button.
 */
import { useLayoutEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  AppButton,
  InfoRow,
  ScenarioSetupModal,
  Screen,
  SectionCard,
  StatusBadge,
} from '@/components';
import { colors } from '@/constants/colors';
import { radius, shadow, spacing, typography } from '@/constants/theme';
import {
  demoScenarioById,
  selectOnboardCount,
  useMvpStore,
  type DemoScenarioId,
} from '@/state/useMvpStore';
import type { TripState } from '@/types';
import type { BadgeStatus } from '@/components';
import type { TabScreenProps } from '@/navigation/types';

const TRIP_STATE_LABEL: Record<TripState, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  end_requested: 'Ending — verification required',
  completed: 'Completed',
};

const TRIP_STATE_BADGE: Record<TripState, BadgeStatus> = {
  not_started: 'not_started',
  in_progress: 'in_progress',
  end_requested: 'warning',
  completed: 'completed',
};

// Scenario badge tone -> StatusBadge status (success / amber / red).
const SCENARIO_BADGE: Record<'safe' | 'warning' | 'critical', BadgeStatus> = {
  safe: 'clear',
  warning: 'warning',
  critical: 'critical',
};

type IoniconName = keyof typeof Ionicons.glyphMap;

export function DriverHomeScreen({ navigation }: TabScreenProps<'Driver'>) {
  const driver = useMvpStore((s) => s.driver);
  const bus = useMvpStore((s) => s.bus);
  const route = useMvpStore((s) => s.route);
  const students = useMvpStore((s) => s.students);
  const trip = useMvpStore((s) => s.trip);
  const onboard = useMvpStore(selectOnboardCount);
  const activeScenario = useMvpStore((s) => s.activeScenario);

  const startTrip = useMvpStore((s) => s.startTrip);
  const requestEndTrip = useMvpStore((s) => s.requestEndTrip);
  const reset = useMvpStore((s) => s.reset);
  const loadScenario = useMvpStore((s) => s.loadScenario);

  const [scenarioModalVisible, setScenarioModalVisible] = useState(false);

  // Scenario configuration lives in a header button (top-right).
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => setScenarioModalVisible(true)}
          hitSlop={12}
          accessibilityLabel="Configure demo scenario"
          style={styles.headerButton}
        >
          <Ionicons name="options-outline" size={22} color={colors.headerText} />
        </Pressable>
      ),
    });
  }, [navigation]);

  const goToVerification = () =>
    navigation.navigate('Verification', { screen: 'EndTripVerification' });

  const renderPrimaryAction = () => {
    switch (trip.state) {
      case 'not_started':
        return <AppButton label="Start Trip" onPress={startTrip} />;
      case 'in_progress':
        return (
          <AppButton
            label="Request End Trip"
            onPress={() => {
              requestEndTrip();
              goToVerification();
            }}
          />
        );
      case 'end_requested':
        return <AppButton label="Continue Verification" onPress={goToVerification} />;
      case 'completed':
        return <AppButton label="Start New Trip" variant="success" onPress={reset} />;
    }
  };

  const handleApplyScenario = (id: DemoScenarioId) => {
    loadScenario(id);
    setScenarioModalVisible(false);
  };

  const handleResetFromModal = () => {
    reset();
    setScenarioModalVisible(false);
  };

  const scenarioMeta = activeScenario ? demoScenarioById[activeScenario] : null;

  return (
    <Screen scroll={false}>
      <View style={styles.body}>
        <View style={styles.topGroup}>
          <View style={styles.hero}>
            <View style={styles.heroAccent} />
            <Text style={styles.heroEyebrow}>ASSIGNED VEHICLE</Text>
            <Text style={styles.heroTitle}>{bus.code}</Text>
            <Text style={styles.heroSub}>
              {route.name} · Plate {bus.plateNumber}
            </Text>
            <View style={styles.heroBadge}>
              <StatusBadge
                status={TRIP_STATE_BADGE[trip.state]}
                label={TRIP_STATE_LABEL[trip.state]}
              />
            </View>
          </View>

          <SectionCard title="Trip overview" trailing={<StatusBadge status={route.status} />}>
            <InfoRow label="Driver" value={driver.name} />
            <InfoRow label="Onboard" value={`${onboard} / ${students.length}`} />
            <InfoRow label="Planned stops" value={`${route.stops.length}`} />
            <InfoRow label="Scenario">
              {scenarioMeta ? (
                <StatusBadge
                  status={SCENARIO_BADGE[scenarioMeta.badgeTone]}
                  label={scenarioMeta.name}
                />
              ) : (
                <StatusBadge status="neutral" label="Random on start" />
              )}
            </InfoRow>
          </SectionCard>

          {renderPrimaryAction()}
        </View>

        {/* Quick access grid fills the remaining space (no dead gap). */}
        <View style={styles.quickWrap}>
          <Text style={styles.quickLabel}>QUICK ACCESS</Text>
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <QuickTile
                icon="map-outline"
                label="Route"
                onPress={() => navigation.navigate('Route')}
              />
              <QuickTile
                icon="people-outline"
                label="Attendance"
                onPress={() => navigation.navigate('Attendance')}
              />
            </View>
            <View style={styles.gridRow}>
              <QuickTile
                icon="grid-outline"
                label="Dashboard"
                onPress={() => navigation.navigate('Dashboard')}
              />
              <QuickTile
                icon="document-text-outline"
                label="Logs"
                onPress={() => navigation.navigate('Logs')}
              />
            </View>
          </View>
        </View>

        <ScenarioSetupModal
          visible={scenarioModalVisible}
          onClose={() => setScenarioModalVisible(false)}
          onApply={handleApplyScenario}
          initialScenario={activeScenario}
          locked={trip.state !== 'not_started'}
          onReset={handleResetFromModal}
        />
      </View>
    </Screen>
  );
}

function QuickTile({
  icon,
  label,
  onPress,
}: {
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
    >
      <Ionicons name={icon} size={26} color={colors.primary} />
      <Text style={styles.tileLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  topGroup: {
    gap: spacing.lg,
  },
  headerButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  hero: {
    backgroundColor: colors.headerBackground,
    borderRadius: radius.lg,
    padding: spacing.xl,
    overflow: 'hidden',
    ...shadow.card,
  },
  heroAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#F4C430', // thin school-bus yellow accent only
  },
  heroEyebrow: {
    color: colors.headerSubtle,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroTitle: {
    color: colors.headerText,
    fontSize: 32,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  heroSub: {
    color: colors.headerSubtle,
    fontSize: 14,
    marginTop: spacing.xs,
  },
  heroBadge: {
    marginTop: spacing.md,
  },
  quickWrap: {
    flex: 1,
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  grid: {
    flex: 1,
    gap: spacing.md,
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
  },
  tile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...shadow.card,
  },
  tilePressed: {
    backgroundColor: colors.surfaceMuted,
  },
  tileLabel: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
});
