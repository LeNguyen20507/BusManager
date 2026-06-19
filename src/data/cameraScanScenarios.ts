/**
 * Predefined results for the Simulated FRONT Camera Verification.
 *
 * IMPORTANT: No real AI inference happens in this MVP. These are deterministic,
 * hand-authored scenarios so a demo is reproducible. The images are SIMULATED
 * VISUALS (sample interior frames) — NOT real camera output and NOT AI results.
 *
 * Hardware concept: ONE fixed front-mounted camera looking toward the rear cabin
 * (not 10 independent cabin cameras). A single front camera has real blind spots
 * (seat backs, distance, lighting), so some frames are deliberately uncertain.
 *
 * Each scenario is a category with one or more example front-camera frames. The
 * outcome is derived from the frames in `cameraScanService` (data-driven).
 *
 * Future AI integration: replace these scenarios with real frame capture + edge
 * inference. Keep the per-frame contract (`CameraScanResult`) so the rest of the
 * app — alerts, checklist, audit log — keeps working unchanged.
 */
import type { CameraScanResult } from '@/types';

/** The four front-camera scenario categories selectable in the demo. */
export type CameraScenarioId =
  | 'clear'
  | 'possible_occupant'
  | 'suspicious_object'
  | 'low_confidence';

export interface CameraScenario {
  id: CameraScenarioId;
  /** Short label for the selector. */
  label: string;
  /** One-line description shown under the selector. */
  summary: string;
  /** Example front-camera frames for this category. */
  frames: CameraScanResult[];
}

// Static requires so Metro bundles the assets. Paths are relative to this file.
const img = {
  empty: require('../../assets/empty_bus_001.png'),
  occupantMidAisle: require('../../assets/camera_possible_occupant_mid_aisle_01.png'),
  occupantRearSeat: require('../../assets/camera_possible_occupant_rear_seat_02.png'),
  occupantSideSeat: require('../../assets/camera_possible_occupant_side_seat_03.png'),
  suspiciousBagSeat: require('../../assets/camera_suspicious_object_bag_seat_01.png'),
  suspiciousJacketFloor: require('../../assets/camera_suspicious_object_jacket_floor_02.png'),
  suspiciousBagRear: require('../../assets/camera_suspicious_object_bag_rear_03.png'),
  occludedRear: require('../../assets/camera_occluded_low_confidence_rear_01.png'),
  occludedBetweenSeats: require('../../assets/camera_occluded_low_confidence_between_seats_02.png'),
  occludedLowAisle: require('../../assets/camera_occluded_low_confidence_low_aisle_03.png'),
  lowLightRear: require('../../assets/camera_low_light_uncertain_rear_01.png'),
} as const;

export const cameraScenarios: Record<CameraScenarioId, CameraScenario> = {
  clear: {
    id: 'clear',
    label: 'Clear',
    summary: 'Front camera view of an empty cabin.',
    frames: [
      {
        id: 'frame-clear-1',
        cameraAngle: 'Full cabin',
        finding: 'empty',
        visibility: 'clear',
        confidence: 0.97,
        reviewRequired: false,
        cameraPosition: 'front_fixed',
        caption: 'Cabin clear — no occupant detected',
        imageAsset: img.empty,
      },
    ],
  },
  possible_occupant: {
    id: 'possible_occupant',
    label: 'Possible occupant',
    summary: 'A possible person is detected — blocks completion (critical).',
    frames: [
      {
        id: 'frame-occupant-1',
        cameraAngle: 'Mid aisle',
        finding: 'possible_occupant',
        visibility: 'clear',
        confidence: 0.82,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Possible occupant — mid aisle',
        imageAsset: img.occupantMidAisle,
      },
      {
        id: 'frame-occupant-2',
        cameraAngle: 'Rear seat',
        finding: 'possible_occupant',
        visibility: 'clear',
        confidence: 0.78,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Possible occupant — rear seat',
        imageAsset: img.occupantRearSeat,
      },
      {
        id: 'frame-occupant-3',
        cameraAngle: 'Side seat',
        finding: 'possible_occupant',
        visibility: 'clear',
        confidence: 0.8,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Possible occupant — side seat',
        imageAsset: img.occupantSideSeat,
      },
    ],
  },
  suspicious_object: {
    id: 'suspicious_object',
    label: 'Suspicious object',
    summary: 'An object is flagged — review required before completion.',
    frames: [
      {
        id: 'frame-suspicious-1',
        cameraAngle: 'Seat',
        finding: 'suspicious_object',
        visibility: 'clear',
        confidence: 0.71,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Suspicious object — bag on seat',
        imageAsset: img.suspiciousBagSeat,
      },
      {
        id: 'frame-suspicious-2',
        cameraAngle: 'Floor',
        finding: 'suspicious_object',
        visibility: 'clear',
        confidence: 0.68,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Suspicious object — jacket on floor',
        imageAsset: img.suspiciousJacketFloor,
      },
      {
        id: 'frame-suspicious-3',
        cameraAngle: 'Rear',
        finding: 'suspicious_object',
        visibility: 'clear',
        confidence: 0.7,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Suspicious object — bag, rear',
        imageAsset: img.suspiciousBagRear,
      },
    ],
  },
  low_confidence: {
    id: 'low_confidence',
    label: 'Low confidence',
    summary: 'Occluded / low-light view — cannot confirm; manual recheck needed.',
    frames: [
      {
        id: 'frame-lowconf-1',
        cameraAngle: 'Rear',
        finding: 'empty',
        visibility: 'partially_occluded',
        confidence: 0.44,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Low confidence — rear occluded by seat backs',
        imageAsset: img.occludedRear,
      },
      {
        id: 'frame-lowconf-2',
        cameraAngle: 'Between seats',
        finding: 'empty',
        visibility: 'partially_occluded',
        confidence: 0.41,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Low confidence — view blocked between seats',
        imageAsset: img.occludedBetweenSeats,
      },
      {
        id: 'frame-lowconf-3',
        cameraAngle: 'Low aisle',
        finding: 'empty',
        visibility: 'blocked',
        confidence: 0.38,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Low confidence — low aisle blocked',
        imageAsset: img.occludedLowAisle,
      },
      {
        id: 'frame-lowconf-4',
        cameraAngle: 'Rear',
        finding: 'empty',
        visibility: 'low_light',
        confidence: 0.4,
        reviewRequired: true,
        cameraPosition: 'front_fixed',
        caption: 'Low confidence — low light, rear uncertain',
        imageAsset: img.lowLightRear,
      },
    ],
  },
};

/**
 * Returns a fresh copy of the chosen scenario's frames. Falls back to `clear`
 * for an unknown id so a stale value (e.g. left in the store after a hot reload
 * across an id rename) can never crash the scan.
 */
export function getCameraScenario(scenario: CameraScenarioId): CameraScanResult[] {
  const def = cameraScenarios[scenario] ?? cameraScenarios.clear;
  return def.frames.map((frame) => ({ ...frame }));
}

export const cameraScenarioLabels: Record<CameraScenarioId, string> = {
  clear: cameraScenarios.clear.label,
  possible_occupant: cameraScenarios.possible_occupant.label,
  suspicious_object: cameraScenarios.suspicious_object.label,
  low_confidence: cameraScenarios.low_confidence.label,
};
