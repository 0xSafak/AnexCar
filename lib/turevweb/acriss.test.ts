// T016: Import smoke test — confirm types are importable
import type { Vehicle, VehiclePricing, AcrissBreakdown } from '@/types/index';
import { parseAcriss } from './acriss';

describe('parseAcriss', () => {
  // T012: Contract tests — must FAIL before T013 implementation

  describe('known ACRISS codes', () => {
    it('parses CCAR correctly', () => {
      const result = parseAcriss('CCAR');
      expect(result).toEqual({
        raw: 'CCAR',
        category: 'Compact',
        vehicleType: '2/4 Door',
        transmission: 'automatic',
        airConditioning: true,
      } satisfies AcrissBreakdown);
    });

    it('parses EDMR correctly', () => {
      const result = parseAcriss('EDMR');
      expect(result.raw).toBe('EDMR');
      expect(result.category).toBe('Economy');
      expect(result.vehicleType).toBe('4-5 Door');
      expect(result.transmission).toBe('manual');
      expect(result.airConditioning).toBe(true);
    });

    it('parses SFAR correctly', () => {
      const result = parseAcriss('SFAR');
      expect(result.raw).toBe('SFAR');
      expect(result.category).toBe('Standard');
      expect(result.vehicleType).toBe('SUV');
      expect(result.transmission).toBe('automatic');
      expect(result.airConditioning).toBe(true);
    });
  });

  describe('unknown codes', () => {
    it('returns Other for ZZZZ without throwing', () => {
      expect(() => parseAcriss('ZZZZ')).not.toThrow();
      const result = parseAcriss('ZZZZ');
      expect(result.raw).toBe('ZZZZ');
      expect(result.category).toBe('Other');
      expect(result.vehicleType).toBe('Other');
    });

    it('preserves raw code even for unknown input', () => {
      const result = parseAcriss('XXXX');
      expect(result.raw).toBe('XXXX');
    });
  });

  describe('boundary cases', () => {
    it('handles a single-char code without throwing', () => {
      expect(() => parseAcriss('C')).not.toThrow();
      const result = parseAcriss('C');
      expect(result.raw).toBe('C');
      expect(result.category).toBe('Compact');
      // missing positions → defaults
      expect(result.vehicleType).toBe('Other');
      expect(result.transmission).toBe('automatic');
      expect(result.airConditioning).toBe(false);
    });

    it('handles empty string without throwing', () => {
      expect(() => parseAcriss('')).not.toThrow();
      const result = parseAcriss('');
      expect(result.raw).toBe('');
      expect(result.category).toBe('Other');
    });
  });
});
