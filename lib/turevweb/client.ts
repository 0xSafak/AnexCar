import { XMLParser } from 'fast-xml-parser';
import type { BridgeSearchRequest, SupplierCode } from '@/types/index';

// ---------------------------------------------------------------------------
// T007: Internal SupplierConfig + SUPPLIER_CONFIGS
// ---------------------------------------------------------------------------

interface SupplierConfig {
  supplierCode: SupplierCode;
  turevwebAccountId: string;
  timeoutMs: number;
}

const DEFAULT_TIMEOUT_MS = parseInt(process.env.TUREVWEB_TIMEOUT_MS ?? '2500', 10);

const SUPPLIER_CONFIGS: SupplierConfig[] = [
  {
    supplierCode: 'YOLCU360',
    turevwebAccountId: process.env.TUREVWEB_ACCOUNT_YOLCU360 ?? '',
    timeoutMs: DEFAULT_TIMEOUT_MS,
  },
  {
    supplierCode: 'RENTICAR',
    turevwebAccountId: process.env.TUREVWEB_ACCOUNT_RENTICAR ?? '',
    timeoutMs: DEFAULT_TIMEOUT_MS,
  },
  {
    supplierCode: 'ENTERPRISE',
    turevwebAccountId: process.env.TUREVWEB_ACCOUNT_ENTERPRISE ?? '',
    timeoutMs: DEFAULT_TIMEOUT_MS,
  },
];

export { SUPPLIER_CONFIGS };
export type { SupplierConfig };

// ---------------------------------------------------------------------------
// T011: fetchSupplierInventory — HTTP fetch + XML parse per supplier
// ---------------------------------------------------------------------------

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  parseAttributeValue: true,
  isArray: (_name, jpath) => jpath === 'VehicleList.Vehicle',
});

const TUREVWEB_ENDPOINT = process.env.TUREVWEB_ENDPOINT ?? '';
const TUREVWEB_API_KEY = process.env.TUREVWEB_API_KEY ?? '';

/**
 * Fetches and parses raw vehicle records for a single supplier from the Turevweb XML gateway.
 * Throws on HTTP error, XML parse failure, or if called without valid env vars.
 * The caller (bridge.ts) wraps this in Promise.race with a timeout.
 *
 * @param config - Supplier configuration including account ID and timeout
 * @param params - Normalized search parameters
 * @returns Array of raw vehicle records ready for normalizeVehicle()
 */
export async function fetchSupplierInventory(
  config: SupplierConfig,
  params: BridgeSearchRequest,
): Promise<unknown[]> {
  const requestBody = buildXmlRequest(config.turevwebAccountId, params);

  const response = await fetch(TUREVWEB_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/xml; charset=utf-8',
      'X-API-Key': TUREVWEB_API_KEY,
    },
    body: requestBody,
  });

  if (!response.ok) {
    throw new Error(
      `Turevweb HTTP error for ${config.supplierCode}: ${response.status} ${response.statusText}`,
    );
  }

  const xmlText = await response.text();
  const parsed = xmlParser.parse(xmlText);

  const vehicles: unknown[] = parsed?.VehicleList?.Vehicle ?? [];
  return Array.isArray(vehicles) ? vehicles : [vehicles];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildXmlRequest(accountId: string, params: BridgeSearchRequest): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<SearchRequest>
  <AccountId>${accountId}</AccountId>
  <PickupLocation>${params.pickupLocationCode}</PickupLocation>
  <DropoffLocation>${params.dropoffLocationCode}</DropoffLocation>
  <PickupDateTime>${params.pickupDatetime}</PickupDateTime>
  <DropoffDateTime>${params.dropoffDatetime}</DropoffDateTime>
  <DriverAgeGroup>${params.driverAgeGroup}</DriverAgeGroup>
  <Currency>${params.currency}</Currency>
</SearchRequest>`;
}
