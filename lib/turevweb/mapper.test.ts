import { mapLocationId, getLocationDisplayName } from './mapper';

// T013: Mapper contract tests

describe('mapLocationId', () => {
  it('maps known location ID "101" to IATA code "AYT"', () => {
    expect(mapLocationId('101')).toBe('AYT');
  });

  it('maps known location ID "102" to IATA code "IST"', () => {
    expect(mapLocationId('102')).toBe('IST');
  });

  it('maps known location ID "106" to IATA code "BJV"', () => {
    expect(mapLocationId('106')).toBe('BJV');
  });

  it('returns "Unknown Location" for unrecognized ID', () => {
    expect(mapLocationId('9999')).toBe('Unknown Location');
  });

  it('returns "Unknown Location" for empty string without throwing', () => {
    expect(() => mapLocationId('')).not.toThrow();
    expect(mapLocationId('')).toBe('Unknown Location');
  });
});

describe('getLocationDisplayName', () => {
  it('returns "Antalya Airport" for ID "101"', () => {
    expect(getLocationDisplayName('101')).toBe('Antalya Airport');
  });

  it('returns "Istanbul Airport" for ID "102"', () => {
    expect(getLocationDisplayName('102')).toBe('Istanbul Airport');
  });

  it('returns "Unknown Location" for unrecognized ID without throwing', () => {
    expect(() => getLocationDisplayName('9999')).not.toThrow();
    expect(getLocationDisplayName('9999')).toBe('Unknown Location');
  });
});
