/**
 * Simulated camera scan service.
 *
 * This module simulates the future AI camera system. NO real AI inference is
 * performed in this MVP — results come from `data/cameraScanScenarios.ts`.
 *
 * Business logic (keep stable):
 *  - If any frame reports `possible_occupant` -> scan has RISK -> block completion.
 *  - Otherwise (all `empty`)                  -> scan PASSES.
 *  (`suspicious_object` is modeled in the type system for future use but the
 *   demo scenarios only produce `empty` / `possible_occupant`.)
 *
 * Future AI integration: replace `getCameraScenario` with real frame capture +
 * edge inference. Keep this same output contract so alerts / checklist / audit
 * keep working unchanged.
 */
import { getCameraScenario, type CameraScenarioId } from '@/data/cameraScanScenarios';
import type { CameraScanResult } from '@/types';

export interface CameraScanOutcome {
  results: CameraScanResult[];
  /** True when no frame reported a possible occupant. */
  passed: boolean;
  /** Frames that indicate a possible occupant (the reason to block). */
  riskFrames: CameraScanResult[];
}

export function runSimulatedCameraScan(scenario: CameraScenarioId): CameraScanOutcome {
  const results = getCameraScenario(scenario);
  const riskFrames = results.filter((r) => r.finding === 'possible_occupant');

  return {
    results,
    passed: riskFrames.length === 0,
    riskFrames,
  };
}
