/**
 * Driver Home — the driver's starting point.
 *
 * Shows the assigned driver, bus, route, and current trip status, plus the
 * primary action for the current trip state. Also exposes the three demo
 * scenario controls so a manager can jump straight into a scenario.
 */
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, InfoNote, InfoRow, Screen, SectionCard, StatusBadge } from '@/components';
import { colors } from '@/constants/colors';
import { disclaimers } from '@/constants/copy';
import { radius, shadow, spacing, typography } from '@/constants/theme';
import {
  demoScenarioLabels,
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

// Map the trip lifecycle onto badge tones (label is provided separately above).
const TRIP_STATE_BADGE: Record<TripState, BadgeStatus> = {
  not_started: 'not_started',
  in_progress: 'in_progress',
  end_requested: 'warning',
  completed: 'completed',
};

export function DriverHomeScreen({ navigation }: TabScreenProps<'Driver'>) {
  const driver = useMvpStore((s) => s.driver);
  const bus = useMvpStore((s) => s.bus);
  const route = useMvpStore((s) => s.route);
  const students = useMvpStore((s) => s.students);
  const trip = useMvpStore((s) => s.trip);
  const onboard = useMvpStore(selectOnboardCount);

  const startTrip = useMvpStore((s) => s.startTrip);
  const requestEndTrip = useMvpStore((s) => s.requestEndTrip);
  const reset = useMvpStore((s) => s.reset);
  const loadScenario = useMvpStore((s) => s.loadScenario);

  const goToVerification = () =>
    navigation.navigate('Verification', { screen: 'EndTripVerification' });

  // The primary button adapts to the trip lifecycle. Each branch is the single
  // most important next action for the driver.
  const renderPrimaryAction = () => {
    switch (trip.state) {
      case 'not_started':
        // Start Trip begins the simulated route and creates an audit log event.
        // In production this would also notify the backend that the bus is active.
        return <AppButton label="Start Trip" onPress={startTrip} />;
      case 'in_progress':
        // Request End Trip moves into the end-of-trip safety verification flow.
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

  const handleScenario = (scenario: DemoScenarioId) => {
    loadScenario(scenario);
    goToVerification();
  };

  return (
    <Screen>
      {/* Bus identity hero — navy block carries the school-bus identity without
          looking childish (yellow used only as a thin accent stripe). */}
      <View style={styles.hero}>
        <View style={styles.heroAccent} />
        <Text style={styles.heroEyebrow}>ASSIGNED VEHICLE</Text>
        <Text style={styles.heroTitle}>{bus.code}</Text>
        <Text style={styles.heroSub}>
          {route.name} · Plate {bus.plateNumber}
        </Text>
        <View style={styles.heroBadge}>
          <StatusBadge status={TRIP_STATE_BADGE[trip.state]} label={TRIP_STATE_LABEL[trip.state]} />
        </View>
      </View>

      <SectionCard title="Trip overview" trailing={<StatusBadge status={route.status} />}>
        <InfoRow label="Driver" value={`${driver.name} (${driver.licenseId})`} />
        <InfoRow label="Bus" value={`${bus.code} · cap. ${bus.capacity}`} />
        <InfoRow label="Route" value={route.name} />
        <InfoRow label="Planned stops" value={`${route.stops.length}`} />
        <InfoRow label="Students expected" value={`${students.length}`} />
        <InfoRow label="Currently onboard" value={`${onboard}`} />
        <InfoRow label="Trip state">
          <StatusBadge status={TRIP_STATE_BADGE[trip.state]} label={TRIP_STATE_LABEL[trip.state]} />
        </InfoRow>
      </SectionCard>

      <View style={styles.actions}>
        {renderPrimaryAction()}
        <View style={styles.actionRow}>
          <AppButton
            label="View Route"
            variant="secondary"
            size="md"
            style={styles.flex}
            onPress={() => navigation.navigate('Route')}
          />
          <AppButton
            label="Attendance"
            variant="secondary"
            size="md"
            style={styles.flex}
            onPress={() => navigation.navigate('Attendance')}
          />
        </View>
      </View>

      <SectionCard
        title="Demo scenarios"
        subtitle="Preload a scenario, then walk the End Trip Verification flow."
      >
        <View style={styles.scenarioList}>
          {(Object.keys(demoScenarioLabels) as DemoScenarioId[]).map((id) => (
            <AppButton
              key={id}
              label={demoScenarioLabels[id]}
              variant="secondary"
              size="md"
              onPress={() => handleScenario(id)}
            />
          ))}
          <AppButton label="Reset demo" variant="secondary" size="md" onPress={reset} />
        </View>
      </SectionCard>

      <InfoNote label="Future Backend Placeholder" text={disclaimers.backend} />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  actions: {
    gap: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  scenarioList: {
    gap: spacing.sm,
  },
});
