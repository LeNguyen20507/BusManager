/**
 * Attendance Comparison Result — compare check-in vs check-out.
 *
 * Business logic:
 *   - Every checked-in student also checked out  -> PASS (Clear)
 *   - Any checked-in student NOT checked out      -> FAIL (Mismatch) + alert
 *
 * An attendance mismatch is a tracking-failure warning. It does not prove a
 * child is inside the bus, but it means the bus cannot be marked safe without a
 * recheck — so a mismatch blocks trip completion.
 */
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  InfoNote,
  Screen,
  SectionCard,
  StatusBadge,
} from '@/components';
import { colors } from '@/constants/colors';
import { labels } from '@/constants/copy';
import { spacing, typography } from '@/constants/theme';
import { useMvpStore } from '@/state/useMvpStore';
import type { VerificationScreenProps } from '@/navigation/types';

export function AttendanceComparisonScreen({
  navigation,
}: VerificationScreenProps<'AttendanceComparison'>) {
  const comparison = useMvpStore((s) => s.attendanceComparison);
  const result = useMvpStore((s) => s.attendanceResult);
  const stale = useMvpStore((s) => s.attendanceStale);
  const resolvedManually = useMvpStore((s) => s.attendanceResolvedManually);
  const runComparison = useMvpStore((s) => s.runAttendanceComparison);

  return (
    <Screen>
      <SectionCard
        title="Attendance comparison"
        subtitle="Compare check-in records against check-out records."
        trailing={
          result ? (
            <StatusBadge
              status={result === 'clear' ? 'clear' : 'mismatch'}
              label={result === 'clear' && resolvedManually ? 'Cleared (manual)' : undefined}
            />
          ) : undefined
        }
      >
        {/* Attendance changed since the last comparison -> result was reset. */}
        {stale && (
          <View style={styles.staleNote}>
            <Text style={styles.staleText}>Attendance changed. Re-run comparison required.</Text>
          </View>
        )}

        {/* Cleared by a manual recheck (not by the data matching) -> stay honest. */}
        {resolvedManually && (
          <View style={styles.staleNote}>
            <Text style={styles.staleText}>
              Mismatch cleared by manual recheck. The original mismatch remains recorded in
              the audit log. Re-run the comparison after checking out the missing student
              for an automated clear.
            </Text>
          </View>
        )}

        {comparison ? (
          <>
            <View style={styles.counts}>
              <Stat label="Checked in" value={comparison.checkedInCount} />
              <Stat label="Checked out" value={comparison.checkedOutCount} />
              <Stat label="Missing" value={comparison.missingCheckout.length} danger />
            </View>

            {comparison.missingCheckout.length > 0 && (
              <View style={styles.missingBlock}>
                <Text style={styles.missingLabel}>MISSING CHECKOUT</Text>
                {comparison.missingCheckout.map((s) => (
                  <Text key={s.id} style={typography.body}>
                    • {s.name}
                  </Text>
                ))}
              </View>
            )}

            <Text style={[typography.body, styles.resultLine]}>
              Result:{' '}
              <Text style={{ fontWeight: '800' }}>
                {result === 'clear'
                  ? resolvedManually
                    ? 'Cleared by manual recheck'
                    : 'Clear'
                  : 'Mismatch'}
              </Text>
            </Text>
          </>
        ) : (
          <Text style={typography.bodyMuted}>
            Run the comparison to check that everyone who boarded has been checked out.
          </Text>
        )}

        <AppButton
          label={comparison ? 'Re-run comparison' : 'Run comparison'}
          onPress={runComparison}
          style={{ marginTop: spacing.md }}
        />

        {result === 'mismatch' && (
          <View style={styles.actions}>
            <AppButton
              label="Resolve via Check-out"
              variant="secondary"
              size="md"
              onPress={() => navigation.navigate('Attendance')}
            />
            <AppButton
              label="View Alerts"
              variant="secondary"
              size="md"
              onPress={() => navigation.navigate('Alerts')}
            />
          </View>
        )}
      </SectionCard>

      <InfoNote
        label={labels.demoAttendance}
        text="A mismatch raises a warning alert and blocks completion. Check out the missing student(s) and re-run, or resolve the alert after a verified recheck."
      />
    </Screen>
  );
}

function Stat({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, danger && value > 0 && { color: colors.danger }]}>
        {value}
      </Text>
      <Text style={typography.caption}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  counts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  missingBlock: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    padding: spacing.md,
    gap: 2,
    marginBottom: spacing.sm,
  },
  missingLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.danger,
    marginBottom: spacing.xs,
  },
  resultLine: {
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  staleNote: {
    backgroundColor: colors.warningSoft,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  staleText: {
    color: colors.warning,
    fontWeight: '700',
    fontSize: 13,
  },
});
