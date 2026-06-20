/**
 * Simulated front-camera verification service.
 *
 * This module simulates the future AI camera system. NO real AI inference is
 * performed in this MVP — results come from `data/cameraScanScenarios.ts`. It
 * models ONE fixed front camera, so it is ONE safety layer, not proof of safety:
 * the rear walkthrough and attendance comparison remain required.
 *
 * Policy (safety-first; keep stable — part of the safety core). Only a fully
 * clear view passes; every other category BLOCKS completion until rechecked.
 * Classification precedence (order matters):
 *  1. `possible_occupant`            -> CRITICAL alert, blocks.
 *  2. `suspicious_object`            -> REVIEW alert, blocks.
 *  3. occluded / low-light visibility -> low confidence -> REVIEW alert, blocks.
 *  4. all `empty` AND visibility clear -> PASS.
 *
 * IMPORTANT: suspicious_object is checked BEFORE low confidence. Suspicious-object
 * frames carry `reviewRequired: true`, so a `reviewRequired`-based low-confidence
 * test would wrongly classify them as low confidence. Low confidence is therefore
 * keyed on VISIBILITY (occluded / low-light / blocked), not on `reviewRequired`.
 *
 * Future AI integration: replace `getCameraScenario` with real frame capture +
 * edge inference. Keep this same output contract so alerts / checklist / audit
 * keep working unchanged.
 */
import { getCameraScenario, type CameraScenarioId } from '@/data/cameraScanScenarios';
import type { CameraScanResult } from '@/types';

/** Derived outcome category for a single front-camera scan. */
export type CameraOutcomeCategory =
  | 'clear'
  | 'possible_occupant'
  | 'suspicious_object'
  | 'low_confidence';

export interface CameraScanOutcome {
  results: CameraScanResult[];
  category: CameraOutcomeCategory;
  /** True only for a fully clear view (no occupant, no object, good visibility). */
  passed: boolean;
  /** Frames driving the outcome (the reason to block). */
  flaggedFrames: CameraScanResult[];
}

/** Low confidence = the camera could not see clearly (visibility), not a finding. */
function isLowVisibility(frame: CameraScanResult): boolean {
  return frame.visibility != null && frame.visibility !== 'clear';
}

export function runSimulatedCameraScan(scenario: CameraScenarioId): CameraScanOutcome {
  const results = getCameraScenario(scenario);

  // 1. Possible occupant — most severe, always wins.
  const occupantFrames = results.filter((f) => f.finding === 'possible_occupant');
  if (occupantFrames.length > 0) {
    return { results, category: 'possible_occupant', passed: false, flaggedFrames: occupantFrames };
  }

  // 2. Suspicious object — checked BEFORE low confidence (see header note).
  const suspiciousFrames = results.filter((f) => f.finding === 'suspicious_object');
  if (suspiciousFrames.length > 0) {
    return { results, category: 'suspicious_object', passed: false, flaggedFrames: suspiciousFrames };
  }

  // 3. Low confidence — occluded / low-light / blocked visibility (couldn't see).
  const lowConfidenceFrames = results.filter(isLowVisibility);
  if (lowConfidenceFrames.length > 0) {
    return { results, category: 'low_confidence', passed: false, flaggedFrames: lowConfidenceFrames };
  }

  return { results, category: 'clear', passed: true, flaggedFrames: [] };
}
