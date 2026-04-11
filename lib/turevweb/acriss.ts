import type { AcrissBreakdown, AcrissCategory, AcrissVehicleType, Transmission } from '@/types/index';

// ---------------------------------------------------------------------------
// T013: ACRISS lookup tables — position maps for all 4 ACRISS characters
// Source: specs/001-vehicle-type-system/research.md § Decision 1
// ---------------------------------------------------------------------------

const CATEGORY_MAP: Record<string, AcrissCategory> = {
  M: 'Mini',
  E: 'Economy',
  C: 'Compact',
  S: 'Standard',
  F: 'Fullsize',
  P: 'Premium',
  L: 'Luxury',
  X: 'Special',
};

const VEHICLE_TYPE_MAP: Record<string, AcrissVehicleType> = {
  B: '2-3 Door',
  C: '2/4 Door',
  D: '4-5 Door',
  W: 'Wagon/Estate',
  V: 'Passenger Van',
  L: 'Limousine',
  S: 'Sport',
  T: 'Convertible',
  F: 'SUV',
  J: 'Open Air All Terrain',
  X: 'Special',
};

const TRANSMISSION_MAP: Record<string, Transmission> = {
  M: 'manual',
  A: 'automatic',
  N: 'automatic_4wd',
  C: 'manual_4wd',
};

// Position 4: AC is present when the fuel/AC code is an AC variant
const AC_CODES = new Set(['R', 'D', 'H', 'E', 'I', 'L']); // petrol/diesel/hybrid/electric with AC

// ---------------------------------------------------------------------------
// T014: parseAcriss — decode 4-char ACRISS code into AcrissBreakdown
// ---------------------------------------------------------------------------

/**
 * Decodes a 4-character ACRISS code into human-readable vehicle attributes.
 * Unknown position characters map to 'Other' rather than throwing.
 * The raw code is always preserved in the output.
 *
 * @param code - A 4-character ACRISS code, e.g. 'CCAR'
 * @returns AcrissBreakdown with category, vehicleType, transmission, airConditioning
 */
export function parseAcriss(code: string): AcrissBreakdown {
  const pos1 = code[0] ?? '';
  const pos2 = code[1] ?? '';
  const pos3 = code[2] ?? '';
  const pos4 = code[3] ?? '';

  const category: AcrissCategory = CATEGORY_MAP[pos1] ?? 'Other';
  const vehicleType: AcrissVehicleType = VEHICLE_TYPE_MAP[pos2] ?? 'Other';
  const transmission: Transmission = TRANSMISSION_MAP[pos3] ?? 'automatic';
  const airConditioning: boolean = AC_CODES.has(pos4);

  return {
    raw: code,
    category,
    vehicleType,
    transmission,
    airConditioning,
  };
}
