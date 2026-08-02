/**
 * Purchase-order construction and totals.
 *
 * All arithmetic is decimal-safe and lives here rather than in React components,
 * so the same numbers back the screen, the CSV export and the printable page.
 */
import { cheapestOffer } from './cost';
import { dec, Decimal, roundMoney, roundUnit, type DecimalInput } from './money';

export interface OfferForOrder {
  supplierProductId: string;
  supplierId: string;
  supplierName: string;
  supplierSku: string | null;
  /** Net effective cost per base unit, org base currency. */
  effectiveNetUnitCost: string;
  vatRate: string;
  currency: string;
  /** Supplier stock, when known. */
  stockQty: string | null;
  /** Minimum order quantity, when the supplier states one. */
  minOrderQty: string | null;
}

export interface OrderRequestLine {
  masterProductId: string;
  productName: string;
  internalSku: string | null;
  baseUnit: string;
  /** Quantity in base units. */
  quantity: string;
  /** Offers available for this product. */
  offers: OfferForOrder[];
  /** Explicit supplier override; when absent the cheapest offer wins. */
  preferredSupplierId?: string | null;
}

export interface OrderLine {
  masterProductId: string;
  productName: string;
  internalSku: string | null;
  supplierSku: string | null;
  baseUnit: string;
  quantity: Decimal;
  unitCost: Decimal;
  vatRate: Decimal;
  lineNet: Decimal;
  lineVat: Decimal;
  lineGross: Decimal;
  /** True when the chosen supplier is NOT the cheapest one. */
  overridden: boolean;
  /** Extra cost per base unit versus the cheapest offer. Zero when cheapest. */
  costVsCheapest: Decimal;
}

export interface SupplierOrderDraft {
  supplierId: string;
  supplierName: string;
  currency: string;
  lines: OrderLine[];
  totalNet: Decimal;
  totalVat: Decimal;
  totalGross: Decimal;
}

export interface OrderBuildResult {
  drafts: SupplierOrderDraft[];
  /** Products that could not be ordered, with a Bosnian reason. */
  skipped: { masterProductId: string; productName: string; reason: string }[];
  grandTotalNet: Decimal;
  grandTotalGross: Decimal;
  /** Extra spend caused by supplier overrides, versus always buying cheapest. */
  overrideCost: Decimal;
}

/**
 * Group requested lines into one draft purchase order per supplier.
 *
 * Supplier choice: the explicit `preferredSupplierId` when given and available,
 * otherwise the offer with the lowest effective net unit cost.
 */
export function buildPurchaseOrders(requests: readonly OrderRequestLine[], baseCurrency: string): OrderBuildResult {
  const bySupplier = new Map<string, SupplierOrderDraft>();
  const skipped: OrderBuildResult['skipped'] = [];
  let overrideCost = dec(0);

  for (const request of requests) {
    const quantity = dec(request.quantity);
    if (!quantity.isFinite() || quantity.lessThanOrEqualTo(0)) {
      skipped.push({
        masterProductId: request.masterProductId,
        productName: request.productName,
        reason: 'Količina mora biti veća od 0.',
      });
      continue;
    }
    if (request.offers.length === 0) {
      skipped.push({
        masterProductId: request.masterProductId,
        productName: request.productName,
        reason: 'Nema nijedne ponude dobavljača za ovaj proizvod.',
      });
      continue;
    }

    const comparable = request.offers.map((offer) => ({
      offer,
      effectiveNetUnitCost: dec(offer.effectiveNetUnitCost),
    }));
    const cheapest = cheapestOffer(comparable);
    if (!cheapest) {
      skipped.push({
        masterProductId: request.masterProductId,
        productName: request.productName,
        reason: 'Nije moguće odrediti najjeftiniju ponudu.',
      });
      continue;
    }

    let chosen = cheapest;
    let overridden = false;
    if (request.preferredSupplierId) {
      const preferred = comparable.find((c) => c.offer.supplierId === request.preferredSupplierId);
      if (!preferred) {
        skipped.push({
          masterProductId: request.masterProductId,
          productName: request.productName,
          reason: 'Odabrani dobavljač nema ponudu za ovaj proizvod.',
        });
        continue;
      }
      chosen = preferred;
      overridden = preferred.offer.supplierId !== cheapest.offer.supplierId;
    }

    const unitCost = roundUnit(chosen.effectiveNetUnitCost);
    const vatRate = dec(chosen.offer.vatRate);
    const lineNet = roundMoney(unitCost.times(quantity));
    const lineVat = roundMoney(lineNet.times(vatRate).div(100));
    const lineGross = roundMoney(lineNet.plus(lineVat));
    const costVsCheapest = roundUnit(chosen.effectiveNetUnitCost.minus(cheapest.effectiveNetUnitCost));

    if (overridden) {
      overrideCost = overrideCost.plus(costVsCheapest.times(quantity));
    }

    const line: OrderLine = {
      masterProductId: request.masterProductId,
      productName: request.productName,
      internalSku: request.internalSku,
      supplierSku: chosen.offer.supplierSku,
      baseUnit: request.baseUnit,
      quantity,
      unitCost,
      vatRate,
      lineNet,
      lineVat,
      lineGross,
      overridden,
      costVsCheapest,
    };

    const existing = bySupplier.get(chosen.offer.supplierId);
    if (existing) {
      existing.lines.push(line);
    } else {
      bySupplier.set(chosen.offer.supplierId, {
        supplierId: chosen.offer.supplierId,
        supplierName: chosen.offer.supplierName,
        // Orders are always denominated in the organisation's base currency
        // because effective costs are already converted into it.
        currency: baseCurrency,
        lines: [line],
        totalNet: dec(0),
        totalVat: dec(0),
        totalGross: dec(0),
      });
    }
  }

  const drafts = [...bySupplier.values()];
  let grandTotalNet = dec(0);
  let grandTotalGross = dec(0);

  for (const draft of drafts) {
    // Sum the already-rounded line totals so the printed order adds up exactly.
    draft.totalNet = draft.lines.reduce((sum, line) => sum.plus(line.lineNet), dec(0));
    draft.totalVat = draft.lines.reduce((sum, line) => sum.plus(line.lineVat), dec(0));
    draft.totalGross = draft.lines.reduce((sum, line) => sum.plus(line.lineGross), dec(0));
    draft.lines.sort((a, b) => a.productName.localeCompare(b.productName, 'bs'));
    grandTotalNet = grandTotalNet.plus(draft.totalNet);
    grandTotalGross = grandTotalGross.plus(draft.totalGross);
  }
  drafts.sort((a, b) => a.supplierName.localeCompare(b.supplierName, 'bs'));

  return {
    drafts,
    skipped,
    grandTotalNet: roundMoney(grandTotalNet),
    grandTotalGross: roundMoney(grandTotalGross),
    overrideCost: roundMoney(overrideCost),
  };
}

export type PurchaseOrderStatus = 'draft' | 'sent' | 'confirmed' | 'cancelled';

export const PO_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  draft: 'Nacrt',
  sent: 'Poslana',
  confirmed: 'Potvrđena',
  cancelled: 'Otkazana',
};

/** Allowed status transitions. A cancelled or confirmed order is terminal. */
const PO_TRANSITIONS: Record<PurchaseOrderStatus, readonly PurchaseOrderStatus[]> = {
  draft: ['sent', 'cancelled'],
  sent: ['confirmed', 'cancelled'],
  confirmed: [],
  cancelled: [],
};

export function canTransition(from: PurchaseOrderStatus, to: PurchaseOrderStatus): boolean {
  return PO_TRANSITIONS[from].includes(to);
}

/** Recompute one stored order's totals from its persisted lines. */
export function recomputeOrderTotals(
  lines: readonly { quantity: DecimalInput; unitCost: DecimalInput; vatRate: DecimalInput }[],
): { totalNet: Decimal; totalVat: Decimal; totalGross: Decimal } {
  let totalNet = dec(0);
  let totalVat = dec(0);
  for (const line of lines) {
    const net = roundMoney(dec(line.unitCost).times(dec(line.quantity)));
    const vat = roundMoney(net.times(dec(line.vatRate)).div(100));
    totalNet = totalNet.plus(net);
    totalVat = totalVat.plus(vat);
  }
  return { totalNet, totalVat, totalGross: totalNet.plus(totalVat) };
}
