/**
 * Simulated camera scan service.
 *
 * This module simulates the future AI camera system. NO real AI inference is
 * performed in this MVP — results come from `data/cameraScanScenarios.ts`.
 *
 * Business logic (keep stable — this is part of the safety core):
 *  - `possible_occupant` -> scan has RISK -> `passed = false` -> BLOCKS completion.
 *  - `suspicious_object`  -> non-blocking WARNING in this MVP (surfaced for the
 *    driver to review, but it does not fail the gate). A production policy may
 *    choose to block on suspicious objects too — that decision belongs server-side.
 *  - all `empty`          -> scan PASSES cleanly.
 *
 * Future AI integration: replace `getCameraScenario` with real frame capture +
 * edge inference. Keep this same output contract so alerts / checklist / audit
 * keep working unchanged.
 */
import { getCameraScenario, type CameraScenarioId } from '@/data/cameraScanScenarios';
import type { CameraScanResult } from '@/types';

export interface CameraScanOutcome {
  results: CameraScanResult[];
  /** True when no frame reported a possible occupant (suspicious does not fail). */
  passed: boolean;
  /** Frames indicating a possible occupant — the reason to block completion. */
  riskFrames: CameraScanResult[];
  /** Frames flagging a suspicious object — non-blocking, surfaced as a warning. */
  suspiciousFrames: CameraScanResult[];
}

export function runSimulatedCameraScan(scenario: CameraScenarioId): CameraScanOutcome {
  const results = getCameraScenario(scenario);
  const riskFrames = results.filter((r) => r.finding === 'possible_occupant');
  const suspiciousFrames = results.filter((r) => r.finding === 'suspicious_object');

  return {
    // Only a possible occupant blocks; suspicious objects warn but pass.
    passed: riskFrames.length === 0,
    results,
    riskFrames,
    suspiciousFrames,
  };
}
