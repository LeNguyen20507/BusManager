/**
 * Alert screen — the response layer.
 *
 * Alerts prevent the driver from ending the trip until each risk is resolved.
 * Active alerts can be resolved "after a simulated correction" (e.g. checking
 * out a student or re-running the camera scan).
 */
import { StyleSheet, Text, View } from 'react-native';

import { AlertCard, InfoNote, Screen, SectionCard, StatusBadge } from '@/components';
import { colors } from '@/constants/colors';
import { spacing, typography } from '@/constants/theme';
import { useActiveAlerts, useMvpStore } from '@/state/useMvpStore';

export function AlertScreen() {
  const allAlerts = useMvpStore((s) => s.alerts);
  const activeAlerts = useActiveAlerts();
  const resolveAlert = useMvpStore((s) => s.resolveAlert);

  const resolvedAlerts = allAlerts.filter((a) => a.status === 'resolved');

  return (
    <Screen>
      <SectionCard
        title="Active alerts"
        trailing={
          <StatusBadge
            status={activeAlerts.length > 0 ? 'alert' : 'clear'}
            label={activeAlerts.length > 0 ? `${activeAlerts.length} active` : 'None'}
          />
        }
      >
        {activeAlerts.length === 0 ? (
          <View style={styles.empty}>
            <Text style={typography.body}>No active alerts.</Text>
            <Text style={typography.caption}>The trip is not blocked by the response layer.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {activeAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} onResolve={() => resolveAlert(alert.id)} />
            ))}
          </View>
        )}
      </SectionCard>

      {resolvedAlerts.length > 0 && (
        <SectionCard title="Resolved">
          <View style={styles.list}>
            {resolvedAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </View>
        </SectionCard>
      )}

      <InfoNote text="Alerts are the response layer. A trip cannot be completed while any alert is active — resolving one clears its block." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  list: {
    gap: spacing.md,
  },
});
