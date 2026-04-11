import { NextRequest, NextResponse } from 'next/server';
import { SearchParamsSchema } from '@/lib/turevweb/normalizer';
import { searchInventory } from '@/lib/turevweb/bridge';
import { projectPricing } from '@/lib/turevweb/projection';
import type { SearchResult, UserRole, VehiclePricingAdmin } from '@/types/index';

// ---------------------------------------------------------------------------
// GET /api/search — Route Handler
// Per specs/001-vehicle-type-system/contracts/search-api.md
//
// Flow:
//   1. Validate query params via SearchParamsSchema
//   2. Resolve user role via getUserRole()
//   3. Fetch inventory from all Turevweb suppliers via searchInventory()
//   4. On BridgeAllFailed → 503
//   5. Project pricing per caller's role (strips sensitive fields)
//   6. Return SearchResult (50-vehicle cap enforced inside assembleSearchResult)
// ---------------------------------------------------------------------------

export async function GET(req: NextRequest): Promise<NextResponse> {
  // Step 1: Validate query parameters
  const parsed = SearchParamsSchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams),
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'VALIDATION_ERROR',
        message: 'Invalid search parameters',
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          issue: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  // Step 2: Resolve caller's role
  const role: UserRole = await getUserRole(req);

  // Step 3: Fetch live inventory from all Turevweb suppliers in parallel
  const bridgeResult = await searchInventory(parsed.data);

  // Step 4: All suppliers failed → 503
  if ('type' in bridgeResult) {
    return NextResponse.json(
      {
        error: 'ALL_SUPPLIERS_UNAVAILABLE',
        message: 'Vehicle inventory is temporarily unavailable. Please try again.',
      },
      { status: 503 },
    );
  }

  // Step 5: Project pricing per caller's role (strips admin-only fields for non-admins)
  const projectedVehicles = bridgeResult.vehicles.map((vehicle) => ({
    ...vehicle,
    pricing: projectPricing(vehicle.pricing as VehiclePricingAdmin, role),
  }));

  // Step 6: Return SearchResult
  const result: SearchResult = {
    vehicles: projectedVehicles,
    failedSuppliers: bridgeResult.failedSuppliers,
    totalCount: bridgeResult.totalCount,
  };

  return NextResponse.json(result);
}

// ---------------------------------------------------------------------------
// getUserRole — placeholder auth helper
// TODO: Replace with real NextAuth.js v5 session lookup.
// See specs/core/AUTH.md
// ---------------------------------------------------------------------------

async function getUserRole(req: NextRequest): Promise<UserRole> {
  // Placeholder: read X-User-Role header for development/testing.
  // In production this will come from the NextAuth.js session.
  const headerRole = req.headers.get('x-user-role');
  if (headerRole === 'ADMIN' || headerRole === 'SUBAGENT') {
    return headerRole;
  }
  return 'TRAVELER';
}
