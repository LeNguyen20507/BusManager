/**
 * Audit Log / Trip Summary — accountability.
 *
 * The product value is proof and accountability, not just detection. Every
 * meaningful action appears here in chronological order.
 *
 * Future backend integration: audit logs should be persisted server-side and
 * protected from editing (append-only / immutable).
 */
import { StyleSheet, Text, View } from 'react-native';

import { InfoNote, Screen, SectionCard } from '@/components';
import { colors } from '@/constants/colors';
import { radius, spacing, typography } from '@/constants/theme';
import { useMvpStore } from '@/state/useMvpStore';
import type { AuditEventType } from '@/types';

// Each event type maps to a small colored dot so the timeline is scannable.
const EVENT_COLOR: Record<AuditEventType, string> = {
  trip_started: colors.primary,
  route_advanced: colors.primary,
  end_trip_requested: colors.warning,
  student_checked_in: colors.accent,
  student_checked_out: colors.success,
  rear_check_completed: colors.primary,
  attendance_compared: colors.primary,
  camera_scan_completed: colors.primary,
  alert_created: colors.danger,
  alert_resolved: colors.success,
  trip_completed: colors.success,
};

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function AuditLogScreen() {
  const auditLogs = useMvpStore((s) => s.auditLogs);

  return (
    <Screen>
      <SectionCard title="Audit log" subtitle="Accountability timeline — latest events first.">
        {auditLogs.length === 0 ? (
          <Text style={typography.bodyMuted}>
            No events yet. Start a trip and the timeline will populate here.
          </Text>
        ) : (
          auditLogs.map((log) => (
            <View key={log.id} style={styles.row}>
              <View style={[styles.dot, { backgroundColor: EVENT_COLOR[log.type] }]} />
              <View style={styles.body}>
                <Text style={typography.body}>{log.message}</Text>
                <Text style={typography.caption}>{formatTime(log.timestamp)}</Text>
              </View>
            </View>
          ))
        )}
      </SectionCard>

      <InfoNote
        label="Future Backend Placeholder"
        text="In production these logs are persisted server-side and protected from editing."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    marginTop: 6,
  },
  body: {
    flex: 1,
    gap: 2,
  },
});
