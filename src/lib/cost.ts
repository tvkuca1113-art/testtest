/**
 * EFFECTIVE UNIT COST — the single source of truth for CjenikSync money maths.
 *
 * This module is 100% deterministic. No LLM is ever allowed to produce or alter
 * a number here. Every step is recorded in a `CostBreakdown` so the UI can show
 * the user exactly how a figure was derived.
 *
 * ── THE FORMULA ────────────────────────────────────────────────────────────
 *
 *   1. netListed   = priceIncludesVat ? sourcePrice / (1 + vatRate/100)
 *                                     : sourcePrice
 *   2. afterDisc   = netListed * (1 - discountPct/100)
 *   3. withExtras  = afterDisc * (1 + additionalCostPct/100) + additionalCostAbs
 *   4. inBase      = withExtras * exchangeRate
 *   5. baseUnits   = packQty * unitFactor            // base units per priced item
 *   6. effectiveNet= inBase / baseUnits              // <- comparable cost
 *   7. effectiveGross = effectiveNet * (1 + vatRate/100)
 *
 * ── WHY THIS ORDER ─────────────────────────────────────────────────────────
 *  - VAT is stripped FIRST so that suppliers quoting gross and net prices become
 *    comparable. Net cost is what actually hits the buyer's margin, because a
 *    VAT-registered business reclaims input VAT.
 *  - Rebate (rabat) applies to the net list price — this is how supplier
 *    contracts in the region are written.
 *  - Transport / handling is added AFTER the discount because carriers do not
 *    give the buyer's rebate. `additionalCostAbs` is an absolute amount per
 *    PRICED ITEM (per package as listed), in the SOURCE currency, so splitting
 *    it across `baseUnits` in step 6 is correct.
 *  - Currency conversion happens before the per-unit division; multiplication
 *    and division commute, so the order is arithmetically irrelevant, but doing
 *    it here keeps the breakdown readable.
 *  - `unitFactor` = how many base units one source unit contains, when the two
 *    units share a physical dimension (cm -> m = 0.01). When they do not
 *    (e.g. "kom" priced, "m" base unit) the factor is 1 and `packQty` must carry
 *    the relationship (a 4 m pipe sold per piece has packQty = 4).
 *
 * ── EXCHANGE RATE CONVENTION ───────────────────────────────────────────────
 *   rate = how many units of the ORG BASE currency you get for 1 unit of the
 *   SOURCE currency. EUR -> BAM is 1.95583.
 */
import {
  Decimal,
  dec,
  HUNDRED,
  ONE,
  percentChange,
  roundMoney,
  roundUnit,
  ZERO,
  type DecimalInput,
} from './money';
import { conversionFactor, unitsCompatible } from './units';

export type CostWarningCode =
  | 'unit_dimension_mismatch'
  | 'pack_quantity_assumed'
  | 'exchange_rate_assumed'
  | 'vat_rate_missing'
  | 'zero_or_negative_price';

export interface CostWarning {
  code: CostWarningCode;
  /** Bosnian message shown next to the calculation. */
  message: string;
}

export interface EffectiveCostInput {
  /** Price exactly as it appears in the supplier file. */
  sourcePrice: DecimalInput;
  /** True when `sourcePrice` already contains VAT (gross / "sa PDV"). */
  priceIncludesVat: boolean;
  /** VAT percentage, e.g. 17 for BiH. */
  vatRate: DecimalInput;
  /** Rebate percentage granted by the supplier, e.g. 12.5. */
  discountPct?: DecimalInput;
  /** Transport / handling as a percentage uplift. */
  additionalCostPct?: DecimalInput;
  /** Transport / handling as an absolute amount per priced item, source currency. */
  additionalCostAbs?: DecimalInput;
  /** Currency of `sourcePrice`, e.g. "EUR". */
  currency: string;
  /** Organisation base currency, e.g. "BAM". */
  baseCurrency: string;
  /** Base-currency units per 1 source-currency unit. Required when currencies differ. */
  exchangeRate?: DecimalInput | null;
  /** Unit the supplier price refers to, canonical code. */
  sourceUnit: string;
  /** Master product base unit, canonical code. */
  baseUnit: string;
  /** How many base units are contained in one priced item. Defaults to 1. */
  packQty?: DecimalInput | null;
}

export interface CostStep {
  key: string;
  /** Bosnian label for the UI breakdown. */
  label: string;
  /** Human-readable arithmetic, e.g. "23,40 / (1 + 17/100)". */
  expression: string;
  /** Value after this step, full precision, as a string. */
  value: string;
}

export interface CostBreakdown {
  /** Net effective cost per base unit, in the org base currency. */
  effectiveNetUnitCost: Decimal;
  /** Gross (VAT-inclusive) effective cost per base unit. */
  effectiveGrossUnitCost: Decimal;
  /** Net price of one priced item, source currency, after discount + extras. */
  netPricePerItem: Decimal;
  /** Base units contained in one priced item (packQty * unitFactor). */
  baseUnitsPerItem: Decimal;
  unitFactor: Decimal;
  steps: CostStep[];
  warnings: CostWarning[];
}

export class CostCalculationError extends Error {
  constructor(
    readonly code: 'invalid_price' | 'invalid_vat' | 'invalid_pack_qty' | 'missing_exchange_rate' | 'invalid_discount',
    message: string,
  ) {
    super(message);
    this.name = 'CostCalculationError';
  }
}

function optional(value: DecimalInput | null | undefined, fallback: Decimal): Decimal {
  if (value === null || value === undefined || value === '') return fallback;
  return dec(value);
}

/**
 * Compute the effective unit cost together with a step-by-step breakdown.
 * Throws `CostCalculationError` on inputs that cannot produce a trustworthy
 * number — callers surface these as row-level import errors.
 */
export function calculateEffectiveUnitCost(input: EffectiveCostInput): CostBreakdown {
  const warnings: CostWarning[] = [];
  const steps: CostStep[] = [];

  const price = dec(input.sourcePrice);
  if (!price.isFinite()) {
    throw new CostCalculationError('invalid_price', 'Cijena nije ispravan broj.');
  }
  if (price.isNegative()) {
    throw new CostCalculationError('invalid_price', 'Cijena ne može biti negativna.');
  }
  if (price.isZero()) {
    warnings.push({ code: 'zero_or_negative_price', message: 'Cijena je 0 — provjerite izvorni cjenovnik.' });
  }

  const vatRate = dec(input.vatRate);
  if (!vatRate.isFinite() || vatRate.isNegative() || vatRate.greaterThan(100)) {
    throw new CostCalculationError('invalid_vat', `Neispravna stopa PDV-a: ${String(input.vatRate)}`);
  }

  const discountPct = optional(input.discountPct, ZERO);
  if (!discountPct.isFinite() || discountPct.isNegative() || discountPct.greaterThanOrEqualTo(100)) {
    throw new CostCalculationError(
      'invalid_discount',
      `Rabat mora biti između 0 i 99,99 % (dobiveno: ${discountPct.toString()}).`,
    );
  }

  const addPct = optional(input.additionalCostPct, ZERO);
  const addAbs = optional(input.additionalCostAbs, ZERO);
  if (addPct.isNegative() || addAbs.isNegative()) {
    throw new CostCalculationError('invalid_price', 'Dodatni trošak ne može biti negativan.');
  }

  steps.push({
    key: 'source_price',
    label: 'Cijena iz cjenovnika',
    expression: `${price.toString()} ${input.currency}`,
    value: price.toString(),
  });

  // 1. strip VAT when the listed price is gross
  const vatDivisor = ONE.plus(vatRate.div(HUNDRED));
  const netListed = input.priceIncludesVat ? price.div(vatDivisor) : price;
  steps.push({
    key: 'net_listed',
    label: input.priceIncludesVat ? 'Bez PDV-a (cijena sadrži PDV)' : 'Bez PDV-a (cijena je već neto)',
    expression: input.priceIncludesVat
      ? `${price.toString()} / (1 + ${vatRate.toString()}/100)`
      : `${price.toString()}`,
    value: netListed.toString(),
  });

  // 2. rebate
  const afterDiscount = netListed.times(ONE.minus(discountPct.div(HUNDRED)));
  steps.push({
    key: 'after_discount',
    label: `Nakon rabata (${discountPct.toString()} %)`,
    expression: `${netListed.toString()} × (1 − ${discountPct.toString()}/100)`,
    value: afterDiscount.toString(),
  });

  // 3. transport / handling
  const withExtras = afterDiscount.times(ONE.plus(addPct.div(HUNDRED))).plus(addAbs);
  steps.push({
    key: 'with_extras',
    label: 'Nakon transporta i dodatnih troškova',
    expression: `${afterDiscount.toString()} × (1 + ${addPct.toString()}/100) + ${addAbs.toString()}`,
    value: withExtras.toString(),
  });

  // 4. currency
  let rate = ONE;
  if (input.currency !== input.baseCurrency) {
    if (input.exchangeRate === null || input.exchangeRate === undefined) {
      throw new CostCalculationError(
        'missing_exchange_rate',
        `Nedostaje kurs za ${input.currency} → ${input.baseCurrency}.`,
      );
    }
    rate = dec(input.exchangeRate);
    if (!rate.isFinite() || rate.lessThanOrEqualTo(0)) {
      throw new CostCalculationError(
        'missing_exchange_rate',
        `Neispravan kurs za ${input.currency} → ${input.baseCurrency}: ${rate.toString()}`,
      );
    }
  }
  const inBase = withExtras.times(rate);
  steps.push({
    key: 'in_base_currency',
    label: `Preračunato u ${input.baseCurrency}`,
    expression: `${withExtras.toString()} × ${rate.toString()}`,
    value: inBase.toString(),
  });

  // 5. base units contained in one priced item
  const packQtyRaw = optional(input.packQty, ONE);
  if (!packQtyRaw.isFinite() || packQtyRaw.lessThanOrEqualTo(0)) {
    throw new CostCalculationError(
      'invalid_pack_qty',
      `Količina u pakovanju mora biti veća od 0 (dobiveno: ${packQtyRaw.toString()}).`,
    );
  }
  const packQty = packQtyRaw;

  let unitFactor = ONE;
  if (input.sourceUnit !== input.baseUnit) {
    if (unitsCompatible(input.sourceUnit, input.baseUnit)) {
      unitFactor = conversionFactor(input.sourceUnit, input.baseUnit);
    } else {
      // Different physical dimensions (e.g. priced per "kom", sold per "m").
      // Only the package quantity can bridge that. If it is 1 we are almost
      // certainly missing information — warn instead of silently guessing.
      if (packQty.equals(ONE)) {
        warnings.push({
          code: 'unit_dimension_mismatch',
          message:
            `Jedinica dobavljača "${input.sourceUnit}" i osnovna jedinica "${input.baseUnit}" nisu uporedive, ` +
            'a količina u pakovanju nije zadana. Provjerite jedinicu ili unesite pakovanje.',
        });
      }
    }
  }

  const baseUnitsPerItem = packQty.times(unitFactor);
  if (baseUnitsPerItem.lessThanOrEqualTo(0)) {
    throw new CostCalculationError('invalid_pack_qty', 'Broj osnovnih jedinica po stavci mora biti veći od 0.');
  }
  steps.push({
    key: 'base_units_per_item',
    label: 'Osnovnih jedinica po stavci',
    expression: `${packQty.toString()} (pakovanje) × ${unitFactor.toString()} (${input.sourceUnit} → ${input.baseUnit})`,
    value: baseUnitsPerItem.toString(),
  });

  // 6. effective net unit cost
  const effectiveNet = inBase.div(baseUnitsPerItem);
  steps.push({
    key: 'effective_net_unit_cost',
    label: `Efektivna nabavna cijena po ${input.baseUnit} (bez PDV-a)`,
    expression: `${inBase.toString()} / ${baseUnitsPerItem.toString()}`,
    value: effectiveNet.toString(),
  });

  // 7. gross variant, for users who think in VAT-inclusive terms
  const effectiveGross = effectiveNet.times(vatDivisor);
  steps.push({
    key: 'effective_gross_unit_cost',
    label: `Efektivna nabavna cijena po ${input.baseUnit} (sa PDV-om)`,
    expression: `${effectiveNet.toString()} × (1 + ${vatRate.toString()}/100)`,
    value: effectiveGross.toString(),
  });

  return {
    effectiveNetUnitCost: roundUnit(effectiveNet),
    effectiveGrossUnitCost: roundUnit(effectiveGross),
    netPricePerItem: roundUnit(inBase),
    baseUnitsPerItem,
    unitFactor,
    steps,
    warnings,
  };
}

/* ────────────────────────────── margins ────────────────────────────────── */

export interface MarginInput {
  /** Selling price per base unit. */
  salePrice: DecimalInput;
  /** True when `salePrice` includes VAT (retail price / MPC). */
  salePriceIncludesVat: boolean;
  /** VAT rate applied to the sale. */
  vatRate: DecimalInput;
  /** Net effective purchase cost per base unit, base currency. */
  effectiveNetUnitCost: DecimalInput;
}

export interface MarginResult {
  /** Net selling price (VAT excluded). */
  netSalePrice: Decimal;
  /** Absolute margin per base unit, net. */
  marginAmount: Decimal;
  /** Margin as % of the NET SELLING price (trgovačka marža). */
  marginPct: Decimal;
  /** Mark-up as % of cost (nabavna marža / razlika u cijeni). */
  markupPct: Decimal | null;
}

/**
 * Margin is expressed against the NET SELLING price, which is the convention
 * used by retailers in the region ("marža na prodajnu cijenu"). Mark-up on cost
 * is returned alongside it because wholesalers often think in those terms.
 */
export function calculateMargin(input: MarginInput): MarginResult {
  const vatRate = dec(input.vatRate);
  const vatDivisor = ONE.plus(vatRate.div(HUNDRED));
  const sale = dec(input.salePrice);
  const netSale = input.salePriceIncludesVat ? sale.div(vatDivisor) : sale;
  const cost = dec(input.effectiveNetUnitCost);

  const marginAmount = netSale.minus(cost);
  const marginPct = netSale.isZero() ? ZERO : marginAmount.div(netSale).times(HUNDRED);
  const markupPct = cost.isZero() ? null : marginAmount.div(cost).times(HUNDRED);

  return {
    netSalePrice: roundUnit(netSale),
    marginAmount: roundUnit(marginAmount),
    marginPct: marginPct.toDecimalPlaces(4, Decimal.ROUND_HALF_UP),
    markupPct: markupPct ? markupPct.toDecimalPlaces(4, Decimal.ROUND_HALF_UP) : null,
  };
}

/**
 * Lowest selling price that still reaches `targetMarginPct` (margin on net sale
 * price) given a net cost.  netSale = cost / (1 - target/100)
 */
export function recommendedMinSalePrice(
  effectiveNetUnitCost: DecimalInput,
  targetMarginPct: DecimalInput,
  vatRate: DecimalInput,
  includeVat: boolean,
): Decimal {
  const target = dec(targetMarginPct);
  if (target.greaterThanOrEqualTo(100)) {
    throw new CostCalculationError('invalid_discount', 'Ciljana marža mora biti manja od 100 %.');
  }
  const cost = dec(effectiveNetUnitCost);
  const net = cost.div(ONE.minus(target.div(HUNDRED)));
  const result = includeVat ? net.times(ONE.plus(dec(vatRate).div(HUNDRED))) : net;
  return roundMoney(result);
}

/* ─────────────────────────── comparison helpers ─────────────────────────── */

export interface ComparableOffer<T> {
  offer: T;
  effectiveNetUnitCost: Decimal;
}

/** Cheapest offer by effective net unit cost. Ties resolve to the first entry. */
export function cheapestOffer<T>(offers: ComparableOffer<T>[]): ComparableOffer<T> | null {
  let best: ComparableOffer<T> | null = null;
  for (const candidate of offers) {
    if (best === null || candidate.effectiveNetUnitCost.lessThan(best.effectiveNetUnitCost)) {
      best = candidate;
    }
  }
  return best;
}

/**
 * Savings from moving a purchase of `quantity` base units from `current` to
 * `cheapest`. Never negative.
 */
export function potentialSaving(
  currentCost: DecimalInput,
  cheapestCost: DecimalInput,
  quantity: DecimalInput = 1,
): Decimal {
  const diff = dec(currentCost).minus(dec(cheapestCost));
  if (diff.lessThanOrEqualTo(0)) return ZERO;
  return roundMoney(diff.times(dec(quantity)));
}

export { percentChange };
