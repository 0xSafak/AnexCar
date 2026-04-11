import { fetchSupplierInventory, SUPPLIER_CONFIGS } from './client';
import type { BridgeSearchRequest } from '@/types/index';

// T009: Contract tests for fetchSupplierInventory + SUPPLIER_CONFIGS

const testParams: BridgeSearchRequest = {
  pickupLocationCode: 'AYT',
  dropoffLocationCode: 'AYT',
  pickupDatetime: '2026-05-01T10:00:00Z',
  dropoffDatetime: '2026-05-08T10:00:00Z',
  driverAgeGroup: '26-65',
  currency: 'EUR',
};

const mockXmlResponse = `<?xml version="1.0" encoding="UTF-8"?>
<VehicleList>
  <Vehicle>
    <VehicleCode>CCAR</VehicleCode>
    <NetRate>142.50</NetRate>
  </Vehicle>
</VehicleList>`;

describe('SUPPLIER_CONFIGS', () => {
  it('has 3 entries — one per supplier', () => {
    expect(SUPPLIER_CONFIGS).toHaveLength(3);
    const codes = SUPPLIER_CONFIGS.map(c => c.supplierCode);
    expect(codes).toContain('YOLCU360');
    expect(codes).toContain('RENTICAR');
    expect(codes).toContain('ENTERPRISE');
  });

  it('default timeout is 2500ms', () => {
    SUPPLIER_CONFIGS.forEach(c => {
      expect(c.timeoutMs).toBe(2500);
    });
  });
});

describe('fetchSupplierInventory', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('returns an array of raw vehicle records on success', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => mockXmlResponse,
    }) as jest.Mock;

    const result = await fetchSupplierInventory(SUPPLIER_CONFIGS[0], testParams);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('throws on HTTP error status', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable',
    }) as jest.Mock;

    await expect(
      fetchSupplierInventory(SUPPLIER_CONFIGS[0], testParams)
    ).rejects.toThrow('Turevweb HTTP error for YOLCU360: 503');
  });

  it('throws when fetch itself rejects (network error)', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network failure')) as jest.Mock;

    await expect(
      fetchSupplierInventory(SUPPLIER_CONFIGS[0], testParams)
    ).rejects.toThrow('Network failure');
  });
});
