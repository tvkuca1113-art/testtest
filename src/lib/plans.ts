/**
 * Subscription plans and usage limits.
 *
 * The MVP ships plans + enforcement but NO payment provider. `organizations.plan`
 * is set manually (see docs/ADMIN.md). Where a merchant of record would plug in
 * is documented in docs/BILLING.md.
 */

export type PlanId = 'free' | 'starter' | 'business';

export interface PlanLimits {
  id: PlanId;
  /** Bosnian display name. */
  name: string;
  /** Indicative monthly price in EUR. Not charged anywhere in the MVP. */
  monthlyPriceEur: number;
  maxSuppliers: number;
  maxMasterProducts: number;
  maxImportsPerMonth: number;
  maxMembers: number;
  features: {
    priceHistory: boolean;
    marginAlerts: boolean;
    aiMatching: boolean;
    purchaseOrders: boolean;
    advancedReports: boolean;
  };
}

export const PLANS: Record<PlanId, PlanLimits> = {
  free: {
    id: 'free',
    name: 'Besplatan',
    monthlyPriceEur: 0,
    maxSuppliers: 2,
    maxMasterProducts: 500,
    maxImportsPerMonth: 2,
    maxMembers: 1,
    features: {
      priceHistory: false,
      marginAlerts: false,
      aiMatching: false,
      purchaseOrders: false,
      advancedReports: false,
    },
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    monthlyPriceEur: 19,
    maxSuppliers: 5,
    maxMasterProducts: 5_000,
    maxImportsPerMonth: 20,
    maxMembers: 2,
    features: {
      priceHistory: true,
      marginAlerts: true,
      aiMatching: true,
      purchaseOrders: true,
      advancedReports: false,
    },
  },
  business: {
    id: 'business',
    name: 'Business',
    monthlyPriceEur: 49,
    maxSuppliers: 15,
    maxMasterProducts: 20_000,
    maxImportsPerMonth: 100,
    maxMembers: 10,
    features: {
      priceHistory: true,
      marginAlerts: true,
      aiMatching: true,
      purchaseOrders: true,
      advancedReports: true,
    },
  },
};

export const PLAN_IDS: readonly PlanId[] = ['free', 'starter', 'business'];

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === 'string' && (PLAN_IDS as readonly string[]).includes(value);
}

export function getPlan(planId: string | null | undefined): PlanLimits {
  return isPlanId(planId) ? PLANS[planId] : PLANS.free;
}

export type LimitKind = 'suppliers' | 'master_products' | 'imports_per_month' | 'members' | 'ai_matching' | 'purchase_orders';

export interface LimitCheck {
  allowed: boolean;
  /** Bosnian message shown when the limit is hit. */
  message?: string;
  limit?: number;
  current?: number;
}

export interface UsageSnapshot {
  suppliers: number;
  masterProducts: number;
  importsThisMonth: number;
  members: number;
}

const UPGRADE_HINT = 'Nadogradite paket u Postavkama → Pretplata.';

/**
 * Check whether adding one more of `kind` is within the plan.
 * Called server-side before every create operation.
 */
export function checkLimit(plan: PlanLimits, usage: UsageSnapshot, kind: LimitKind): LimitCheck {
  switch (kind) {
    case 'suppliers':
      return usage.suppliers < plan.maxSuppliers
        ? { allowed: true }
        : {
            allowed: false,
            limit: plan.maxSuppliers,
            current: usage.suppliers,
            message: `Paket "${plan.name}" dozvoljava ${plan.maxSuppliers} dobavljača. ${UPGRADE_HINT}`,
          };
    case 'master_products':
      return usage.masterProducts < plan.maxMasterProducts
        ? { allowed: true }
        : {
            allowed: false,
            limit: plan.maxMasterProducts,
            current: usage.masterProducts,
            message: `Paket "${plan.name}" dozvoljava ${plan.maxMasterProducts} proizvoda. ${UPGRADE_HINT}`,
          };
    case 'imports_per_month':
      return usage.importsThisMonth < plan.maxImportsPerMonth
        ? { allowed: true }
        : {
            allowed: false,
            limit: plan.maxImportsPerMonth,
            current: usage.importsThisMonth,
            message: `Paket "${plan.name}" dozvoljava ${plan.maxImportsPerMonth} uvoza mjesečno. ${UPGRADE_HINT}`,
          };
    case 'members':
      return usage.members < plan.maxMembers
        ? { allowed: true }
        : {
            allowed: false,
            limit: plan.maxMembers,
            current: usage.members,
            message: `Paket "${plan.name}" dozvoljava ${plan.maxMembers} korisnika. ${UPGRADE_HINT}`,
          };
    case 'ai_matching':
      return plan.features.aiMatching
        ? { allowed: true }
        : {
            allowed: false,
            message: `AI pomoć pri poklapanju nije uključena u paket "${plan.name}". ${UPGRADE_HINT}`,
          };
    case 'purchase_orders':
      return plan.features.purchaseOrders
        ? { allowed: true }
        : {
            allowed: false,
            message: `Narudžbenice nisu uključene u paket "${plan.name}". ${UPGRADE_HINT}`,
          };
  }
}

/** How many of the plan's monthly imports are left. */
export function remainingImports(plan: PlanLimits, importsThisMonth: number): number {
  return Math.max(0, plan.maxImportsPerMonth - importsThisMonth);
}
