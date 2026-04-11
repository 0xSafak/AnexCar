import type {
  VehiclePricingAdmin,
  VehiclePricingTraveler,
  VehiclePricingSubAgent,
  VehiclePricing,
  UserRole,
} from '@/types/index';

/**
 * Projects a full VehiclePricingAdmin object to the appropriate VehiclePricing
 * union member for the given UserRole. Strips sensitive fields for non-ADMIN callers.
 *
 * @param pricing - Full admin pricing object (always produced by normalizeVehicle)
 * @param role - The consumer role determining field visibility
 * @returns Role-appropriate VehiclePricing — no `any`, no type assertions
 */
export function projectPricing(pricing: VehiclePricingAdmin, role: UserRole): VehiclePricing {
  switch (role) {
    case 'TRAVELER': {
      const projected: VehiclePricingTraveler = {
        role: 'TRAVELER',
        finalPriceCents: pricing.finalPriceCents,
        displayPrice: pricing.displayPrice,
        currency: pricing.currency,
      };
      return projected;
    }

    case 'SUBAGENT': {
      // Commission is derived from the markup amount on admin pricing.
      // The commission percentage and cents are stored on the raw record
      // and passed through admin pricing for projection here.
      const commissionCents = pricing.markupAmountCents;
      const commissionPct = pricing.spreadCents > 0
        ? Math.round((commissionCents / (pricing.finalPriceCents - commissionCents)) * 100)
        : 0;

      const projected: VehiclePricingSubAgent = {
        role: 'SUBAGENT',
        finalPriceCents: pricing.finalPriceCents,
        displayPrice: pricing.displayPrice,
        currency: pricing.currency,
        commissionCents,
        commissionPct,
      };
      return projected;
    }

    case 'ADMIN': {
      const projected: VehiclePricingAdmin = {
        role: 'ADMIN',
        finalPriceCents: pricing.finalPriceCents,
        displayPrice: pricing.displayPrice,
        currency: pricing.currency,
        netRateCents: pricing.netRateCents,
        markupAmountCents: pricing.markupAmountCents,
        spreadCents: pricing.spreadCents,
      };
      return projected;
    }
  }
}
