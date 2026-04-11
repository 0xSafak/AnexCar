# Data Model: Vehicle Universal Type System

**Phase**: 1 | **Date**: 2026-04-11 | **Research**: [research.md](research.md)
**Output file**: `types/index.ts`

---

## Overview

All types are exported from a single file: `types/index.ts`.
No type is defined inside a component file or route handler (constitution rule).
No Prisma models — Vehicle is ephemeral.

---

## Enumerations

```ts
// Canonical supplier codes — matches FR-005
export type SupplierCode = 'YOLCU360' | 'RENTICAR' | 'ENTERPRISE';

// Consumer roles — drives pricing projection (FR-007, FR-008)
export type UserRole = 'TRAVELER' | 'SUBAGENT' | 'ADMIN';

// Vehicle transmission options — ACRISS position 3
export type Transmission = 'manual' | 'automatic' | 'manual_4wd' | 'automatic_4wd';

// Currency codes — matches constitution (EUR | USD | TRY)
export type Currency = 'EUR' | 'USD' | 'TRY';
```

---

## ACRISS Types

```ts
// Parsed breakdown of a 4-character ACRISS code — FR-003
// Position 1: Vehicle category
export type AcrissCategory =
  | 'Mini' | 'Economy' | 'Compact' | 'Standard' | 'Fullsize'
  | 'Premium' | 'Luxury' | 'Special' | 'Other';

// Position 2: Vehicle body type
export type AcrissVehicleType =
  | '2-3 Door' | '2/4 Door' | '4-5 Door' | 'Wagon/Estate'
  | 'Passenger Van' | 'Limousine' | 'Sport' | 'Convertible'
  | 'SUV' | 'Open Air All Terrain' | 'Special' | 'Other';

// Positions 3+4 decoded into Transmission (above) + airConditioning flag

export interface AcrissBreakdown {
  raw: string;                    // original 4-char code, always preserved
  category: AcrissCategory;       // position 1
  vehicleType: AcrissVehicleType; // position 2
  transmission: Transmission;     // position 3
  airConditioning: boolean;       // position 4 (true if AC present)
}
```

---

## Vehicle Sub-Types

```ts
// Physical and mechanical specs — FR-002, FR-003, FR-010
export interface VehicleSpecs {
  acrissCode: string;           // raw 4-char ACRISS, always stored (FR-002)
  acriss: AcrissBreakdown;      // parsed breakdown (FR-003)
  seats: number;                // passenger seat count
  doors: number;                // door count
  luggageLarge: number;         // large bags capacity
  luggageSmall: number;         // small bags capacity
  transmission: Transmission;
  airConditioning: boolean;
  fuelPolicy: string;           // human-readable, e.g. "Full-to-Full"
}

// Imagery — FR-004, capped at 1 primary + 4 gallery (clarification Q5)
export interface VehicleImagery {
  primary: string;              // URL — placeholder used if supplier sends none
  gallery: string[];            // 0–4 additional URLs; extras discarded
}

// Mileage policy — FR-013 (unlimited vs. numeric must be distinct)
export type MileagePolicy =
  | { type: 'unlimited' }
  | { type: 'limited'; kmPerDay: number };

// Supplier identification — FR-005
export interface SupplierInfo {
  code: SupplierCode;
  displayName: string;          // e.g. "Yolcu360", "Renticar", "Enterprise"
}

// Availability window — FR-011
export interface VehicleAvailability {
  pickupLocationCode: string;   // IATA or Turevweb location code
  dropoffLocationCode: string;
  pickupDatetime: string;       // ISO 8601
  dropoffDatetime: string;      // ISO 8601
}
```

---

## Pricing Types (Discriminated Union)

```ts
// Base fields — visible to ALL roles (FR-006, FR-007, FR-008)
interface VehiclePricingBase {
  finalPriceCents: number;      // integer cents — what the customer pays
  displayPrice: string;         // formatted, e.g. "€ 142.00"
  currency: Currency;
}

// TRAVELER — sees final price only
export interface VehiclePricingTraveler extends VehiclePricingBase {
  role: 'TRAVELER';
}

// SUBAGENT — sees final price + their own commission (FR-008)
export interface VehiclePricingSubAgent extends VehiclePricingBase {
  role: 'SUBAGENT';
  commissionCents: number;      // integer cents — sub-agent's earned amount
  commissionPct: number;        // their commission rate, e.g. 10 = 10%
}

// ADMIN — full visibility including net rate and markup (FR-007)
export interface VehiclePricingAdmin extends VehiclePricingBase {
  role: 'ADMIN';
  netRateCents: number;         // integer cents — what we pay the supplier
  markupAmountCents: number;    // integer cents — our management fee amount
  spreadCents: number;          // finalPriceCents - netRateCents
}

// Union type — use this everywhere in components and handlers
export type VehiclePricing =
  | VehiclePricingTraveler
  | VehiclePricingSubAgent
  | VehiclePricingAdmin;
```

---

## Root Vehicle Type

```ts
// Canonical, supplier-agnostic vehicle record — FR-001
export interface Vehicle {
  id: string;                         // FR-014: "{SupplierCode}::{vehicleCode}::{rateCode}"
  name: string;                       // human-readable name, e.g. "Toyota Corolla or similar"
  supplier: SupplierInfo;             // FR-005
  specs: VehicleSpecs;                // FR-002, FR-003, FR-010
  imagery: VehicleImagery;            // FR-004
  mileage: MileagePolicy;             // FR-013
  cancellationPolicy: string;         // FR-012 — human-readable string
  availability: VehicleAvailability;  // FR-011
  pricing: VehiclePricing;            // FR-006, FR-007, FR-008 — role-projected
}
```

---

## Search Response Envelope

```ts
// Wraps search results with partial-failure metadata — FR-016, SC-007
export interface SearchResult {
  vehicles: Vehicle[];               // max 50 (SC-007), ordered by finalPriceCents asc
  failedSuppliers: SupplierCode[];   // empty = all suppliers responded successfully
  totalCount: number;                // vehicles.length after 50-cap applied
}
```

---

## Internal Raw Types (used only inside `lib/turevweb/`)

These types represent the shape of data after `fast-xml-parser` processes
the Turevweb XML response. They are **never exported** from `types/index.ts`
and **never appear in API responses**.

```ts
// Internal — kept in lib/turevweb/normalizer.ts, not in types/index.ts
interface RawTurevwebVehicle {
  VehicleCode: string;
  RateCode: string;
  VehicleName: string;
  AcrissCode: string;
  SeatCount: string;            // XML delivers numbers as strings
  DoorCount: string;
  LuggageLarge: string;
  LuggageSmall: string;
  Transmission: string;
  AirCon: string;               // "true" | "false"
  FuelPolicy: string;
  CancellationPolicy: string;
  Images: { Image: string | string[] }; // XML array quirk
  NetRate: string;              // decimal string, e.g. "142.50"
  Currency: string;
  PickupDateTime: string;
  DropoffDateTime: string;
  PickupLocation: string;
  DropoffLocation: string;
  KmIncluded: string;           // "Unlimited" or numeric string
}
```

---

## Validation Schema (Zod — API boundary only)

Zod schemas are defined in `lib/turevweb/normalizer.ts` and used only at the
API route handler boundary to validate incoming query parameters. The `Vehicle`
type itself is produced by pure functions and is not validated at runtime
(it is always constructed by trusted internal code).

```ts
// Example — SearchParams Zod schema (validates query string in Route Handler)
import { z } from 'zod';

export const SearchParamsSchema = z.object({
  pickupLocationCode:  z.string().min(3).max(10),
  dropoffLocationCode: z.string().min(3).max(10),
  pickupDatetime:      z.string().datetime(),
  dropoffDatetime:     z.string().datetime(),
  driverAgeGroup:      z.enum(['18-25', '26-65', '65+']),
  currency:            z.enum(['EUR', 'USD', 'TRY']).default('EUR'),
});

export type SearchParams = z.infer<typeof SearchParamsSchema>;
```

---

## Field Constraints Summary

| Field | Type | Constraint |
|-------|------|-----------|
| `id` | `string` | `{SupplierCode}::{vehicleCode}::{rateCode}` — deterministic |
| `finalPriceCents` | `number` | Integer ≥ 0 |
| `netRateCents` | `number` | Integer ≥ 0, ADMIN only |
| `markupAmountCents` | `number` | Integer ≥ 0, ADMIN only |
| `commissionCents` | `number` | Integer ≥ 0, SUBAGENT only |
| `commissionPct` | `number` | 0–50 (enforced by Pricing Engine spec) |
| `gallery` | `string[]` | Length 0–4 (extras discarded at normalization) |
| `primary` | `string` | Non-empty URL; placeholder if supplier sends none |
| `acrissCode` | `string` | 4 characters; stored as-is even if unrecognised |
| `vehicles` (SearchResult) | `Vehicle[]` | Length 0–50 |
