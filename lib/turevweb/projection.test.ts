import { projectPricing } from './projection';
import type { VehiclePricingAdmin } from '@/types/index';

// ---------------------------------------------------------------------------
// T024: Projection contract tests — must FAIL before T025 implementation
// ---------------------------------------------------------------------------

const adminPricing: VehiclePricingAdmin = {
  role: 'ADMIN',
  finalPriceCents: 14200,
  displayPrice: '€ 142.00',
  currency: 'EUR',
  netRateCents: 10000,
  markupAmountCents: 4200,
  spreadCents: 4200,
};

describe('projectPricing — TRAVELER', () => {
  it('returns role TRAVELER', () => {
    const result = projectPricing(adminPricing, 'TRAVELER');
    expect(result.role).toBe('TRAVELER');
  });

  it('does NOT include netRateCents', () => {
    const result = projectPricing(adminPricing, 'TRAVELER');
    expect('netRateCents' in result).toBe(false);
  });

  it('does NOT include markupAmountCents', () => {
    const result = projectPricing(adminPricing, 'TRAVELER');
    expect('markupAmountCents' in result).toBe(false);
  });

  it('does NOT include spreadCents', () => {
    const result = projectPricing(adminPricing, 'TRAVELER');
    expect('spreadCents' in result).toBe(false);
  });

  it('always includes finalPriceCents and currency', () => {
    const result = projectPricing(adminPricing, 'TRAVELER');
    expect(result.finalPriceCents).toBe(14200);
    expect(result.currency).toBe('EUR');
  });
});

describe('projectPricing — SUBAGENT', () => {
  it('returns role SUBAGENT', () => {
    const result = projectPricing(adminPricing, 'SUBAGENT');
    expect(result.role).toBe('SUBAGENT');
  });

  it('includes commissionCents', () => {
    const result = projectPricing(adminPricing, 'SUBAGENT');
    expect('commissionCents' in result).toBe(true);
  });

  it('includes commissionPct', () => {
    const result = projectPricing(adminPricing, 'SUBAGENT');
    expect('commissionPct' in result).toBe(true);
  });

  it('does NOT include netRateCents', () => {
    const result = projectPricing(adminPricing, 'SUBAGENT');
    expect('netRateCents' in result).toBe(false);
  });

  it('does NOT include markupAmountCents', () => {
    const result = projectPricing(adminPricing, 'SUBAGENT');
    expect('markupAmountCents' in result).toBe(false);
  });

  it('always includes finalPriceCents and currency', () => {
    const result = projectPricing(adminPricing, 'SUBAGENT');
    expect(result.finalPriceCents).toBe(14200);
    expect(result.currency).toBe('EUR');
  });
});

describe('projectPricing — ADMIN', () => {
  it('returns role ADMIN', () => {
    const result = projectPricing(adminPricing, 'ADMIN');
    expect(result.role).toBe('ADMIN');
  });

  it('includes all fields including netRateCents', () => {
    const result = projectPricing(adminPricing, 'ADMIN');
    expect('netRateCents' in result).toBe(true);
  });

  it('includes markupAmountCents', () => {
    const result = projectPricing(adminPricing, 'ADMIN');
    expect('markupAmountCents' in result).toBe(true);
  });

  it('includes spreadCents', () => {
    const result = projectPricing(adminPricing, 'ADMIN');
    expect('spreadCents' in result).toBe(true);
  });

  it('always includes finalPriceCents and currency', () => {
    const result = projectPricing(adminPricing, 'ADMIN');
    expect(result.finalPriceCents).toBe(14200);
    expect(result.currency).toBe('EUR');
  });
});

// ---------------------------------------------------------------------------
// T027: Role-based response shape tests
// Verifies that the combination of normalizeVehicle + projectPricing produces
// correctly shaped pricing objects for each role.
// ---------------------------------------------------------------------------

import { normalizeVehicle } from './normalizer';

const rawRecord = {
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
  NetRate: '100.00',
  Currency: 'EUR',
  PickupDateTime: '2026-05-01T10:00:00Z',
  DropoffDateTime: '2026-05-08T10:00:00Z',
  PickupLocation: 'IST',
  DropoffLocation: 'IST',
  KmIncluded: 'Unlimited',
  MarkupAmountCents: 4200,
  CommissionPct: 10,
};

describe('normalizeVehicle + projectPricing integration', () => {
  it('SUBAGENT session returns pricing.role === SUBAGENT on each vehicle', () => {
    const vehicle = normalizeVehicle(rawRecord, 'YOLCU360');
    const subagentVehicle = {
      ...vehicle,
      pricing: projectPricing(vehicle.pricing as VehiclePricingAdmin, 'SUBAGENT'),
    };
    expect(subagentVehicle.pricing.role).toBe('SUBAGENT');
  });

  it('TRAVELER session strips sensitive fields from all vehicles', () => {
    const vehicle = normalizeVehicle(rawRecord, 'YOLCU360');
    const travelerPricing = projectPricing(vehicle.pricing as VehiclePricingAdmin, 'TRAVELER');
    expect('netRateCents' in travelerPricing).toBe(false);
    expect('markupAmountCents' in travelerPricing).toBe(false);
    expect(travelerPricing.role).toBe('TRAVELER');
  });

  it('ADMIN session retains all pricing fields', () => {
    const vehicle = normalizeVehicle(rawRecord, 'YOLCU360');
    const adminResult = projectPricing(vehicle.pricing as VehiclePricingAdmin, 'ADMIN');
    expect(adminResult.role).toBe('ADMIN');
    expect('netRateCents' in adminResult).toBe(true);
    expect('markupAmountCents' in adminResult).toBe(true);
    expect('spreadCents' in adminResult).toBe(true);
  });
});
