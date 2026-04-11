import { normalizeVehicle, assembleSearchResult, VEHICLE_IMAGE_PLACEHOLDER } from './normalizer';
import type { Vehicle } from '@/types/index';

// ---------------------------------------------------------------------------
// T017: Normalizer contract tests — must FAIL before T018 implementation
// ---------------------------------------------------------------------------

// Minimal raw record fixture — represents fast-xml-parser output from Turevweb XML
const rawYolcu360Record = {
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
  Images: { Image: ['https://cdn.example.com/corolla.jpg', 'https://cdn.example.com/corolla-int.jpg'] },
  NetRate: '142.50',
  Currency: 'EUR',
  PickupDateTime: '2026-05-01T10:00:00Z',
  DropoffDateTime: '2026-05-08T10:00:00Z',
  PickupLocation: 'IST',
  DropoffLocation: 'IST',
  KmIncluded: 'Unlimited',
  MarkupAmountCents: 4200,
  CommissionPct: 10,
};

const rawRecordWithNoImages = {
  ...rawYolcu360Record,
  Images: { Image: [] as string[] },
};

const rawRecordWith10Images = {
  ...rawYolcu360Record,
  Images: {
    Image: [
      'https://cdn.example.com/img1.jpg',
      'https://cdn.example.com/img2.jpg',
      'https://cdn.example.com/img3.jpg',
      'https://cdn.example.com/img4.jpg',
      'https://cdn.example.com/img5.jpg',
      'https://cdn.example.com/img6.jpg',
      'https://cdn.example.com/img7.jpg',
      'https://cdn.example.com/img8.jpg',
      'https://cdn.example.com/img9.jpg',
      'https://cdn.example.com/img10.jpg',
    ],
  },
};

describe('normalizeVehicle', () => {
  it('produces an ID matching {supplierCode}::{vehicleCode}::{rateCode}', () => {
    const vehicle = normalizeVehicle(rawYolcu360Record, 'YOLCU360');
    expect(vehicle.id).toBe('YOLCU360::CCAR::STANDARD-RATE');
  });

  it('has all 9 required top-level fields', () => {
    const vehicle = normalizeVehicle(rawYolcu360Record, 'YOLCU360');
    expect(vehicle).toHaveProperty('id');
    expect(vehicle).toHaveProperty('name');
    expect(vehicle).toHaveProperty('supplier');
    expect(vehicle).toHaveProperty('specs');
    expect(vehicle).toHaveProperty('imagery');
    expect(vehicle).toHaveProperty('mileage');
    expect(vehicle).toHaveProperty('cancellationPolicy');
    expect(vehicle).toHaveProperty('availability');
    expect(vehicle).toHaveProperty('pricing');
  });

  it('always produces ADMIN pricing role', () => {
    const vehicle = normalizeVehicle(rawYolcu360Record, 'YOLCU360');
    expect(vehicle.pricing.role).toBe('ADMIN');
  });

  it('netRateCents is a positive integer', () => {
    const vehicle = normalizeVehicle(rawYolcu360Record, 'YOLCU360');
    if (vehicle.pricing.role !== 'ADMIN') throw new Error('Expected ADMIN pricing');
    expect(vehicle.pricing.netRateCents).toBeGreaterThan(0);
    expect(Number.isInteger(vehicle.pricing.netRateCents)).toBe(true);
  });

  it('caps gallery at 4 when supplier sends 10 images', () => {
    const vehicle = normalizeVehicle(rawRecordWith10Images, 'YOLCU360');
    expect(vehicle.imagery.gallery.length).toBeLessThanOrEqual(4);
  });

  it('uses placeholder for primary when supplier sends zero images', () => {
    const vehicle = normalizeVehicle(rawRecordWithNoImages, 'RENTICAR');
    expect(vehicle.imagery.primary).toBe(VEHICLE_IMAGE_PLACEHOLDER);
    expect(vehicle.imagery.gallery).toEqual([]);
  });

  it('converts decimal NetRate "142.50" to finalPriceCents without float error', () => {
    const vehicle = normalizeVehicle(rawYolcu360Record, 'YOLCU360');
    if (vehicle.pricing.role !== 'ADMIN') throw new Error('Expected ADMIN pricing');
    // NetRate 142.50 → 14250 cents; + markup 4200 = finalPriceCents 18450
    expect(vehicle.pricing.netRateCents).toBe(14250);
    expect(Number.isInteger(vehicle.pricing.netRateCents)).toBe(true);
  });

  it('returns unlimited mileage when KmIncluded is "Unlimited"', () => {
    const vehicle = normalizeVehicle(rawYolcu360Record, 'YOLCU360');
    expect(vehicle.mileage).toEqual({ type: 'unlimited' });
  });

  it('returns limited mileage with kmPerDay when KmIncluded is numeric', () => {
    const rawLimited = { ...rawYolcu360Record, KmIncluded: '200' };
    const vehicle = normalizeVehicle(rawLimited, 'YOLCU360');
    expect(vehicle.mileage).toEqual({ type: 'limited', kmPerDay: 200 });
  });

  it('handles single Image string (XML array quirk) without error', () => {
    const rawSingleImage = {
      ...rawYolcu360Record,
      Images: { Image: 'https://cdn.example.com/single.jpg' },
    };
    const vehicle = normalizeVehicle(rawSingleImage, 'YOLCU360');
    expect(vehicle.imagery.primary).toBe('https://cdn.example.com/single.jpg');
    expect(vehicle.imagery.gallery).toEqual([]);
  });
});

describe('assembleSearchResult', () => {
  const makeVehicle = (i: number): Vehicle => ({
    ...normalizeVehicle({ ...rawYolcu360Record, VehicleCode: `V${i}` }, 'YOLCU360'),
    id: `YOLCU360::V${i}::STANDARD-RATE`,
  });

  it('caps vehicles at 50', () => {
    const vehicles = Array.from({ length: 60 }, (_, i) => makeVehicle(i));
    const result = assembleSearchResult(vehicles, []);
    expect(result.vehicles.length).toBe(50);
    expect(result.totalCount).toBe(50);
  });

  it('sets totalCount to vehicles.length after cap', () => {
    const vehicles = Array.from({ length: 10 }, (_, i) => makeVehicle(i));
    const result = assembleSearchResult(vehicles, []);
    expect(result.totalCount).toBe(10);
  });

  it('includes failedSuppliers in the result', () => {
    const result = assembleSearchResult([], ['ENTERPRISE']);
    expect(result.failedSuppliers).toEqual(['ENTERPRISE']);
  });
});
