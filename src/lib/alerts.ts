/**
 * Rule-based alerts. Entirely deterministic — thresholds come from the
 * organisation's settings, never from a model.
 */
import { Decimal, dec, formatMoney, formatPercent, percentChange, type DecimalInput } from './money';

export type AlertCode =
  | 'cost_increase'
  | 'cost_decrease'
  | 'unusual_change'
  | 'margin_below_target'
  | 'negative_margin'
  | 'stale_price_list'
  | 'product_missing_from_import'
  | 'unexpected_currency'
  | 'duplicate_supplier_product'
  | 'unit_or_pack_mismatch'
  | 'unresolved_match'
  | 'out_of_stock'
  | 'no_active_supplier';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Alert {
  code: AlertCode;
  severity: AlertSeverity;
  /** Bosnian headline. */
  title: string;
  /** Bosnian detail line. */
  detail: string;
  masterProductId?: string;
  supplierId?: string;
  importId?: string;
}

export interface AlertThresholds {
  /** Effective cost increase above this % raises an alert. */
  costIncreasePct: string;
  /** Effective cost decrease beyond this % (absolute value) is reported. */
  costDecreasePct: string;
  /** Change beyond this % is treated as "unusual" — likely a data error. */
  unusualChangePct: string;
  /** A supplier price list older than this many days is stale. */
  stalePriceListDays: number;
}

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  costIncreasePct: '5',
  costDecreasePct: '5',
  unusualChangePct: '40',
  stalePriceListDays: 45,
};

export interface PriceChangeContext {
  masterProductId: string;
  productName: string;
  supplierId: string;
  supplierName: string;
  previousCost: DecimalInput;
  currentCost: DecimalInput;
  baseCurrency: string;
}

/** Cost movement alerts for one supplier offer between two imports. */
export function evaluatePriceChange(ctx: PriceChangeContext, thresholds: AlertThresholds): Alert[] {
  const change = percentChange(ctx.previousCost, ctx.currentCost);
  if (change === null) return [];

  const alerts: Alert[] = [];
  const abs = change.abs();
  const money = `${formatMoney(ctx.previousCost, ctx.baseCurrency)} → ${formatMoney(ctx.currentCost, ctx.baseCurrency)}`;

  if (abs.greaterThanOrEqualTo(dec(thresholds.unusualChangePct))) {
    alerts.push({
      code: 'unusual_change',
      severity: 'critical',
      title: 'Neuobičajena promjena cijene',
      detail: `${ctx.productName} — ${ctx.supplierName}: ${formatPercent(change)} (${money}). Provjerite jedinicu mjere i pakovanje.`,
      masterProductId: ctx.masterProductId,
      supplierId: ctx.supplierId,
    });
    return alerts;
  }

  if (change.greaterThanOrEqualTo(dec(thresholds.costIncreasePct))) {
    alerts.push({
      code: 'cost_increase',
      severity: 'warning',
      title: 'Poskupljenje',
      detail: `${ctx.productName} — ${ctx.supplierName}: ${formatPercent(change)} (${money}).`,
      masterProductId: ctx.masterProductId,
      supplierId: ctx.supplierId,
    });
  } else if (change.lessThanOrEqualTo(dec(thresholds.costDecreasePct).neg())) {
    alerts.push({
      code: 'cost_decrease',
      severity: 'info',
      title: 'Pojeftinjenje',
      detail: `${ctx.productName} — ${ctx.supplierName}: ${formatPercent(change)} (${money}).`,
      masterProductId: ctx.masterProductId,
      supplierId: ctx.supplierId,
    });
  }
  return alerts;
}

export interface MarginContext {
  masterProductId: string;
  productName: string;
  currentMarginPct: DecimalInput | null;
  targetMarginPct: DecimalInput;
}

export function evaluateMargin(ctx: MarginContext): Alert[] {
  if (ctx.currentMarginPct === null) return [];
  const current = dec(ctx.currentMarginPct);
  const target = dec(ctx.targetMarginPct);

  if (current.isNegative()) {
    return [
      {
        code: 'negative_margin',
        severity: 'critical',
        title: 'Negativna marža',
        detail: `${ctx.productName}: prodajna cijena je ispod nabavne (${formatPercent(current)}).`,
        masterProductId: ctx.masterProductId,
      },
    ];
  }
  if (current.lessThan(target)) {
    return [
      {
        code: 'margin_below_target',
        severity: 'warning',
        title: 'Marža ispod cilja',
        detail: `${ctx.productName}: ${formatPercent(current)} < ciljanih ${formatPercent(target)}.`,
        masterProductId: ctx.masterProductId,
      },
    ];
  }
  return [];
}

export interface StaleSupplierContext {
  supplierId: string;
  supplierName: string;
  /** ISO date of the last completed import, or null when never imported. */
  lastImportAt: string | null;
  /** Reference "now" — passed in so the function stays pure and testable. */
  now: Date;
}

export function evaluateStaleSupplier(ctx: StaleSupplierContext, thresholds: AlertThresholds): Alert[] {
  if (ctx.lastImportAt === null) {
    return [
      {
        code: 'stale_price_list',
        severity: 'warning',
        title: 'Dobavljač bez cjenovnika',
        detail: `${ctx.supplierName}: nijedan cjenovnik još nije uvezen.`,
        supplierId: ctx.supplierId,
      },
    ];
  }
  const last = new Date(ctx.lastImportAt);
  if (Number.isNaN(last.getTime())) return [];
  const days = Math.floor((ctx.now.getTime() - last.getTime()) / 86_400_000);
  if (days >= thresholds.stalePriceListDays) {
    return [
      {
        code: 'stale_price_list',
        severity: 'warning',
        title: 'Zastario cjenovnik',
        detail: `${ctx.supplierName}: posljednji uvoz prije ${days} dana.`,
        supplierId: ctx.supplierId,
      },
    ];
  }
  return [];
}

export interface MissingProductContext {
  masterProductId: string;
  productName: string;
  supplierId: string;
  supplierName: string;
  importId: string;
}

export function missingFromImportAlert(ctx: MissingProductContext): Alert {
  return {
    code: 'product_missing_from_import',
    severity: 'warning',
    title: 'Proizvod nije u novom cjenovniku',
    detail: `${ctx.productName} više se ne nalazi u cjenovniku dobavljača ${ctx.supplierName}.`,
    masterProductId: ctx.masterProductId,
    supplierId: ctx.supplierId,
    importId: ctx.importId,
  };
}

export function unresolvedMatchAlert(count: number): Alert | null {
  if (count <= 0) return null;
  return {
    code: 'unresolved_match',
    severity: 'warning',
    title: 'Neriješena poklapanja',
    detail: `${count} stavki čeka vašu potvrdu u redu za pregled.`,
  };
}

export function unexpectedCurrencyAlert(
  currency: string,
  expected: readonly string[],
  supplierName: string,
  supplierId: string,
): Alert | null {
  if (expected.includes(currency)) return null;
  return {
    code: 'unexpected_currency',
    severity: 'warning',
    title: 'Neočekivana valuta',
    detail: `${supplierName}: cjenovnik sadrži valutu ${currency}, koja nije očekivana za ovog dobavljača.`,
    supplierId,
  };
}

export function duplicateSupplierProductAlert(sku: string, supplierName: string, supplierId: string): Alert {
  return {
    code: 'duplicate_supplier_product',
    severity: 'info',
    title: 'Duplirana šifra dobavljača',
    detail: `${supplierName}: šifra "${sku}" pojavljuje se više puta u cjenovniku. Zadržan je prvi red.`,
    supplierId,
  };
}

export function unitMismatchAlert(
  productName: string,
  supplierUnit: string,
  baseUnit: string,
  masterProductId: string,
): Alert {
  return {
    code: 'unit_or_pack_mismatch',
    severity: 'warning',
    title: 'Nespojive jedinice mjere',
    detail: `${productName}: dobavljač koristi "${supplierUnit}", a osnovna jedinica je "${baseUnit}". Provjerite pakovanje.`,
    masterProductId,
  };
}

export function outOfStockAlert(productName: string, supplierName: string, masterProductId: string): Alert {
  return {
    code: 'out_of_stock',
    severity: 'info',
    title: 'Nema na stanju',
    detail: `${productName}: ${supplierName} prijavljuje 0 na stanju.`,
    masterProductId,
  };
}

export function noActiveSupplierAlert(productName: string, masterProductId: string): Alert {
  return {
    code: 'no_active_supplier',
    severity: 'warning',
    title: 'Proizvod bez dobavljača',
    detail: `${productName} nema nijednu aktivnu ponudu dobavljača.`,
    masterProductId,
  };
}

/** Sort alerts so the most serious ones surface first in the dashboard. */
const SEVERITY_ORDER: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 };

export function sortAlerts(alerts: readonly Alert[]): Alert[] {
  return [...alerts].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.title.localeCompare(b.title, 'bs'),
  );
}

export function countBySeverity(alerts: readonly Alert[]): Record<AlertSeverity, number> {
  const counts: Record<AlertSeverity, number> = { critical: 0, warning: 0, info: 0 };
  for (const alert of alerts) counts[alert.severity]++;
  return counts;
}

export { Decimal };
