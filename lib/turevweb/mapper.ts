import locationMappingsJson from '@/data/location-mappings.json';

// ---------------------------------------------------------------------------
// T008: Internal LocationMapping interface
// ---------------------------------------------------------------------------

interface LocationMapping {
  turevwebId: string;   // bare integer string from Turevweb XML, e.g. "101"
  iataCode: string;     // e.g. "AYT"
  displayName: string;  // e.g. "Antalya Airport"
  city: string;
  country: string;      // ISO 3166-1 alpha-2
}

// ---------------------------------------------------------------------------
// T014: O(1) lookup map — built once at module load time
// ---------------------------------------------------------------------------

const locationMap = new Map<string, LocationMapping>(
  (locationMappingsJson as LocationMapping[]).map(entry => [entry.turevwebId, entry]),
);

const FALLBACK = 'Unknown Location';

/**
 * Maps a raw Turevweb location ID (bare integer string) to its IATA code.
 * Returns 'Unknown Location' if the ID is not in the mapping table.
 *
 * @param id - Raw numeric string from Turevweb XML, e.g. "101"
 * @returns IATA code, e.g. "AYT", or "Unknown Location"
 */
export function mapLocationId(id: string): string {
  return locationMap.get(id)?.iataCode ?? FALLBACK;
}

/**
 * Returns the human-readable display name for a Turevweb location ID.
 * Returns 'Unknown Location' if the ID is not in the mapping table.
 *
 * @param id - Raw numeric string from Turevweb XML, e.g. "101"
 * @returns Display name, e.g. "Antalya Airport", or "Unknown Location"
 */
export function getLocationDisplayName(id: string): string {
  return locationMap.get(id)?.displayName ?? FALLBACK;
}
