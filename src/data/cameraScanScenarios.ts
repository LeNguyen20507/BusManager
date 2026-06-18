/**
 * Predefined results for the Simulated Camera Scan.
 *
 * IMPORTANT: No real AI inference happens in this MVP. These are deterministic,
 * hand-authored results so a demo is reproducible.
 *
 * Future AI integration: replace these scenarios with real camera frame capture
 * and edge inference. Keep the same output contract per frame
 * (`CameraScanResult` with finding = empty | possible_occupant | suspicious_object)
 * so the rest of the app — alerts, checklist, audit log — keeps working unchanged.
 */
import type { CameraScanResult, ScanFinding } from '@/types';

/** The MVP supports two scan modes selected from the UI. */
export type CameraScenarioId = 'safe' | 'risk';

/** Ten camera angles covering the cabin, used by both scenarios. */
const cameraAngles = [
  'Front Aisle',
  'Front Left Row 1',
  'Front Right Row 1',
  'Mid Left Row 3',
  'Mid Right Row 3',
  'Mid Aisle',
  'Rear Left Row 5',
  'Rear Right Row 5',
  'Rear Aisle',
  'Rear Bench',
] as const;

function buildScan(
  findingFor: (index: number) => { finding: ScanFinding; confidence: number },
): CameraScanResult[] {
  return cameraAngles.map((cameraAngle, index) => {
    const { finding, confidence } = findingFor(index);
    return {
      id: `scan-${index + 1}`,
      cameraAngle,
      finding,
      confidence,
    };
  });
}

/**
 * Returns a fresh set of 10 frame results for the chosen scenario.
 *
 * - `safe`: all 10 frames empty.
 * - `risk`: one frame (the rear bench) reports a possible occupant.
 */
export function getCameraScenario(scenario: CameraScenarioId): CameraScanResult[] {
  if (scenario === 'risk') {
    // The last frame ("Rear Bench") is the classic blind spot a child is missed in.
    const riskIndex = cameraAngles.length - 1;
    return buildScan((index) =>
      index === riskIndex
        ? { finding: 'possible_occupant', confidence: 0.82 }
        : { finding: 'empty', confidence: 0.97 },
    );
  }

  return buildScan(() => ({ finding: 'empty', confidence: 0.98 }));
}

export const cameraScenarioLabels: Record<CameraScenarioId, string> = {
  safe: 'Safe scenario (all clear)',
  risk: 'Risk scenario (possible occupant)',
};
