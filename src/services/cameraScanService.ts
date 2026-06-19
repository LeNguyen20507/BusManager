/**
 * Simulated front-camera verification service.
 *
 * This module simulates the future AI camera system. NO real AI inference is
 * performed in this MVP — results come from `data/cameraScanScenarios.ts`. It
 * models ONE fixed front camera, so it is ONE safety layer, not proof of safety:
 * the rear walkthrough and attendance comparison remain required.
 *
 * Policy (safety-first; keep stable — part of the safety core). Only a fully
 * clear view passes; every other category BLOCKS completion until rechecked:
 *  - `possible_occupant`           -> CRITICAL alert, blocks.
 *  - occluded / low-light frames   -> low confidence -> REVIEW alert, blocks.
 *  - `suspicious_object`           -> REVIEW alert, blocks.
 *  - all `empty` AND visibility clear -> PASS.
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

function isLowConfidence(frame: CameraScanResult): boolean {
  return (
    frame.reviewRequired === true ||
    (frame.visibility != null && frame.visibility !== 'clear')
  );
}

export function runSimulatedCameraScan(scenario: CameraScenarioId): CameraScanOutcome {
  const results = getCameraScenario(scenario);

  // Precedence: a possible occupant (most severe) wins, then a low-confidence
  // view (we couldn't see), then a suspicious object.
  const occupantFrames = results.filter((f) => f.finding === 'possible_occupant');
  if (occupantFrames.length > 0) {
    return { results, category: 'possible_occupant', passed: false, flaggedFrames: occupantFrames };
  }

  const lowConfidenceFrames = results.filter(isLowConfidence);
  if (lowConfidenceFrames.length > 0) {
    return { results, category: 'low_confidence', passed: false, flaggedFrames: lowConfidenceFrames };
  }

  const suspiciousFrames = results.filter((f) => f.finding === 'suspicious_object');
  if (suspiciousFrames.length > 0) {
    return { results, category: 'suspicious_object', passed: false, flaggedFrames: suspiciousFrames };
  }

  return { results, category: 'clear', passed: true, flaggedFrames: [] };
}
