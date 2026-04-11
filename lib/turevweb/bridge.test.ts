import type { BridgeSearchRequest, BridgeSearchResult, VehiclePricingAdmin } from '@/types/index';

// T010 + T016 + T018: Bridge contract tests

const testParams: BridgeSearchRequest = {
  pickupLocationCode: 'AYT',
  dropoffLocationCode: 'AYT',
  pickupDatetime: '2026-05-01T10:00:00Z',
  dropoffDatetime: '2026-05-08T10:00:00Z',
  driverAgeGroup: '26-65',
  currency: 'EUR',
};

const rawFixture = {
  VehicleCode: 'CCAR',
  RateCode: 'STANDARD-RATE',
  VehicleName: 'Toyota Corolla or similar',
  AcrissCode: 'CCAR',
  SeatCount: '5',
  DoorCount: '4',
  LuggageLarge: '1',
  LuggageSmall: '1',
  Transmission: 'A',
  AirCon: 'true',
  FuelPolicy: 'Full-to-Full',
  CancellationPolicy: 'Free cancellation up to 48 hours before pick-up.',
  Images: { Image: 'https://cdn.example.com/corolla.jpg' },
  NetRate: '142.50',
  Currency: 'EUR',
  PickupDateTime: '2026-05-01T10:00:00Z',
  DropoffDateTime: '2026-05-08T10:00:00Z',
  PickupLocation: '101',
  DropoffLocation: '101',
  KmIncluded: 'Unlimited',
  MarkupAmountCents: 4200,
  CommissionPct: 10,
};

// Mock at the top level — applies to all tests in this file
const mockFetchSupplierInventory = jest.fn();

jest.mock('./client', () => ({
  SUPPLIER_CONFIGS: [
    { supplierCode: 'YOLCU360', turevwebAccountId: 'acct1', timeoutMs: 2500 },
    { supplierCode: 'RENTICAR', turevwebAccountId: 'acct2', timeoutMs: 2500 },
    { supplierCode: 'ENTERPRISE', turevwebAccountId: 'acct3', timeoutMs: 2500 },
  ],
  fetchSupplierInventory: (...args: unknown[]) => mockFetchSupplierInventory(...args),
}));

// Import bridge AFTER mock is set up
import { searchInventory } from './bridge';

beforeEach(() => {
  mockFetchSupplierInventory.mockReset();
  // Default: all suppliers succeed with one record each
  mockFetchSupplierInventory.mockResolvedValue([rawFixture]);
});

// ---------------------------------------------------------------------------
// T010: US1 — Live inventory fetch
// ---------------------------------------------------------------------------

describe('searchInventory — US1: live inventory fetch', () => {
  it('returns BridgeSearchResult (not BridgeAllFailed) when suppliers respond', async () => {
    const result = await searchInventory(testParams);
    expect('type' in result).toBe(false);
    expect('vehicles' in result).toBe(true);
  });

  it('all returned vehicles have pricing.role === ADMIN', async () => {
    const result = await searchInventory(testParams) as BridgeSearchResult;
    expect(result.vehicles.length).toBeGreaterThan(0);
    result.vehicles.forEach(v => {
      expect(v.pricing.role).toBe('ADMIN');
    });
  });

  it('Vehicle.id matches {SupplierCode}::{vehicleCode}::{rateCode} pattern', async () => {
    const result = await searchInventory(testParams) as BridgeSearchResult;
    result.vehicles.forEach(v => {
      expect(v.id).toMatch(/^(YOLCU360|RENTICAR|ENTERPRISE)::.+::.+$/);
    });
  });

  it('netRateCents is a positive integer on all vehicles', async () => {
    const result = await searchInventory(testParams) as BridgeSearchResult;
    result.vehicles.forEach(v => {
      const pricing = v.pricing as VehiclePricingAdmin;
      expect(pricing.netRateCents).toBeGreaterThan(0);
      expect(Number.isInteger(pricing.netRateCents)).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// T016: US3 — Partial supplier failure
// ---------------------------------------------------------------------------

describe('searchInventory — US3: partial supplier failure', () => {
  it('failedSuppliers contains code when one supplier rejects', async () => {
    mockFetchSupplierInventory
      .mockResolvedValueOnce([rawFixture])   // YOLCU360 succeeds
      .mockResolvedValueOnce([rawFixture])   // RENTICAR succeeds
      .mockRejectedValueOnce(new Error('Enterprise timeout')); // ENTERPRISE fails

    const result = await searchInventory(testParams) as BridgeSearchResult;
    expect(result.failedSuppliers).toContain('ENTERPRISE');
    expect(result.vehicles.length).toBeGreaterThan(0);
  });

  it('returns BridgeAllFailed when all 3 suppliers reject', async () => {
    mockFetchSupplierInventory.mockRejectedValue(new Error('All down'));

    const result = await searchInventory(testParams);
    expect('type' in result).toBe(true);
    if ('type' in result) {
      expect(result.type).toBe('ALL_SUPPLIERS_UNAVAILABLE');
    }
  });

  it('failedSuppliers is empty when all 3 suppliers succeed', async () => {
    const result = await searchInventory(testParams) as BridgeSearchResult;
    expect(result.failedSuppliers).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// T018: US4 — Cap and sort
// ---------------------------------------------------------------------------

describe('searchInventory — US4: cap and sort', () => {
  it('caps result at 50 vehicles when suppliers return more than 50 combined', async () => {
    const manyRecords = Array.from({ length: 30 }, (_, i) => ({
      ...rawFixture,
      VehicleCode: `CAR${i}`,
      NetRate: `${(100 + i).toFixed(2)}`,
    }));
    mockFetchSupplierInventory.mockResolvedValue(manyRecords); // 3 × 30 = 90 records

    const result = await searchInventory(testParams) as BridgeSearchResult;
    expect(result.vehicles.length).toBeLessThanOrEqual(50);
    expect(result.totalCount).toBeLessThanOrEqual(50);
  });

  it('sorts vehicles by finalPriceCents ascending', async () => {
    const records = [
      { ...rawFixture, VehicleCode: 'EXPENSIVE', RateCode: 'R1', NetRate: '300.00' },
      { ...rawFixture, VehicleCode: 'CHEAP', RateCode: 'R2', NetRate: '50.00' },
      { ...rawFixture, VehicleCode: 'MID', RateCode: 'R3', NetRate: '150.00' },
    ];
    mockFetchSupplierInventory.mockResolvedValue(records);

    const result = await searchInventory(testParams) as BridgeSearchResult;
    for (let i = 1; i < result.vehicles.length; i++) {
      const prev = (result.vehicles[i - 1].pricing as VehiclePricingAdmin).finalPriceCents;
      const curr = (result.vehicles[i].pricing as VehiclePricingAdmin).finalPriceCents;
      expect(prev).toBeLessThanOrEqual(curr);
    }
  });
});
