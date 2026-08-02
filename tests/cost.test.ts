import { describe, expect, it } from 'vitest';
import {
  calculateEffectiveUnitCost,
  calculateMargin,
  cheapestOffer,
  CostCalculationError,
  potentialSaving,
  recommendedMinSalePrice,
} from '@/lib/cost';
import { dec } from '@/lib/money';

const BASE = {
  currency: 'BAM',
  baseCurrency: 'BAM',
  sourceUnit: 'kom',
  baseUnit: 'kom',
  vatRate: '17',
  priceIncludesVat: false,
} as const;

describe('calculateEffectiveUnitCost — VAT', () => {
  it('leaves a net price untouched', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100' });
    expect(result.effectiveNetUnitCost.toString()).toBe('100');
    expect(result.effectiveGrossUnitCost.toString()).toBe('117');
  });

  it('strips VAT from a gross price', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '117', priceIncludesVat: true });
    expect(result.effectiveNetUnitCost.toString()).toBe('100');
    expect(result.effectiveGrossUnitCost.toString()).toBe('117');
  });

  it('makes a net and a gross supplier directly comparable', () => {
    const netSupplier = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100' });
    const grossSupplier = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '117', priceIncludesVat: true });
    expect(netSupplier.effectiveNetUnitCost.equals(grossSupplier.effectiveNetUnitCost)).toBe(true);
  });

  it('handles a 0 % VAT rate', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100', vatRate: '0', priceIncludesVat: true });
    expect(result.effectiveNetUnitCost.toString()).toBe('100');
  });

  it('rejects an out-of-range VAT rate', () => {
    expect(() => calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100', vatRate: '120' })).toThrow(
      CostCalculationError,
    );
    expect(() => calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100', vatRate: '-1' })).toThrow(
      CostCalculationError,
    );
  });
});

describe('calculateEffectiveUnitCost — discounts', () => {
  it('applies a rebate to the net price', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100', discountPct: '12.5' });
    expect(result.effectiveNetUnitCost.toString()).toBe('87.5');
  });

  it('applies the rebate after VAT is stripped, not before', () => {
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '117',
      priceIncludesVat: true,
      discountPct: '10',
    });
    expect(result.effectiveNetUnitCost.toString()).toBe('90');
  });

  it('rejects a rebate of 100 % or more', () => {
    expect(() => calculateEffectiveUnitCost({ ...BASE, sourcePrice: '100', discountPct: '100' })).toThrow(
      CostCalculationError,
    );
  });
});

describe('calculateEffectiveUnitCost — package quantity', () => {
  it('splits the price of a 4 m pipe sold per piece', () => {
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '8',
      sourceUnit: 'kom',
      baseUnit: 'm',
      packQty: '4',
    });
    expect(result.effectiveNetUnitCost.toString()).toBe('2');
    expect(result.baseUnitsPerItem.toString()).toBe('4');
    expect(result.warnings).toHaveLength(0);
  });

  it('warns when units are incompatible and no package quantity explains it', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '8', sourceUnit: 'kom', baseUnit: 'm' });
    expect(result.effectiveNetUnitCost.toString()).toBe('8');
    expect(result.warnings.map((w) => w.code)).toContain('unit_dimension_mismatch');
  });

  it('rejects a zero or negative package quantity', () => {
    expect(() => calculateEffectiveUnitCost({ ...BASE, sourcePrice: '8', packQty: '0' })).toThrow(
      CostCalculationError,
    );
    expect(() => calculateEffectiveUnitCost({ ...BASE, sourcePrice: '8', packQty: '-2' })).toThrow(
      CostCalculationError,
    );
  });
});

describe('calculateEffectiveUnitCost — unit conversion', () => {
  it('converts a price quoted per centimetre to per metre', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '0.021', sourceUnit: 'cm', baseUnit: 'm' });
    expect(result.effectiveNetUnitCost.toString()).toBe('2.1');
  });

  it('converts grams to kilograms', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '0.004', sourceUnit: 'g', baseUnit: 'kg' });
    expect(result.effectiveNetUnitCost.toString()).toBe('4');
  });

  it('combines unit conversion and package quantity', () => {
    // Priced per pack of 5 boxes, each box quoted in cm, base unit m.
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '10.5',
      sourceUnit: 'cm',
      baseUnit: 'm',
      packQty: '5',
    });
    // 10.5 / (5 * 0.01) = 210
    expect(result.effectiveNetUnitCost.toString()).toBe('210');
  });
});

describe('calculateEffectiveUnitCost — currency', () => {
  it('converts EUR to BAM at the pegged rate', () => {
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '10',
      currency: 'EUR',
      baseCurrency: 'BAM',
      exchangeRate: '1.95583',
    });
    expect(result.effectiveNetUnitCost.toString()).toBe('19.5583');
  });

  it('throws when the rate is missing for a foreign currency', () => {
    expect(() =>
      calculateEffectiveUnitCost({ ...BASE, sourcePrice: '10', currency: 'EUR', baseCurrency: 'BAM' }),
    ).toThrow(CostCalculationError);
  });

  it('ignores the rate when currencies already match', () => {
    const result = calculateEffectiveUnitCost({ ...BASE, sourcePrice: '10', exchangeRate: '999' });
    expect(result.effectiveNetUnitCost.toString()).toBe('10');
  });

  it('rejects a non-positive exchange rate', () => {
    expect(() =>
      calculateEffectiveUnitCost({
        ...BASE,
        sourcePrice: '10',
        currency: 'EUR',
        baseCurrency: 'BAM',
        exchangeRate: '0',
      }),
    ).toThrow(CostCalculationError);
  });
});

describe('calculateEffectiveUnitCost — transport', () => {
  it('adds a percentage uplift after the discount', () => {
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '100',
      discountPct: '10',
      additionalCostPct: '5',
    });
    // 100 * 0.9 * 1.05 = 94.5
    expect(result.effectiveNetUnitCost.toString()).toBe('94.5');
  });

  it('spreads an absolute per-item transport cost across the package', () => {
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '8',
      additionalCostAbs: '2',
      sourceUnit: 'kom',
      baseUnit: 'm',
      packQty: '4',
    });
    // (8 + 2) / 4
    expect(result.effectiveNetUnitCost.toString()).toBe('2.5');
  });
});

describe('cost breakdown', () => {
  it('records every step so the user can audit the number', () => {
    const result = calculateEffectiveUnitCost({
      ...BASE,
      sourcePrice: '117',
      priceIncludesVat: true,
      discountPct: '10',
      currency: 'EUR',
      baseCurrency: 'BAM',
      exchangeRate: '1.95583',
      sourceUnit: 'kom',
      baseUnit: 'm',
      packQty: '4',
    });
    const keys = result.steps.map((s) => s.key);
    expect(keys).toEqual([
      'source_price',
      'net_listed',
      'after_discount',
      'with_extras',
      'in_base_currency',
      'base_units_per_item',
      'effective_net_unit_cost',
      'effective_gross_unit_cost',
    ]);
    // 117 / 1.17 = 100; * 0.9 = 90; * 1.95583 = 176.0247; / 4 = 44.006175
    expect(result.effectiveNetUnitCost.toString()).toBe('44.006175');
  });

  it('rejects a negative price rather than importing it', () => {
    expect(() => calculateEffectiveUnitCost({ ...BASE, sourcePrice: '-1' })).toThrow(CostCalculationError);
  });
});

describe('margins', () => {
  it('computes margin against the net selling price', () => {
    const result = calculateMargin({
      salePrice: '150',
      salePriceIncludesVat: false,
      vatRate: '17',
      effectiveNetUnitCost: '100',
    });
    expect(result.marginAmount.toString()).toBe('50');
    expect(result.marginPct.toString()).toBe('33.3333');
    expect(result.markupPct?.toString()).toBe('50');
  });

  it('strips VAT from a retail selling price first', () => {
    const result = calculateMargin({
      salePrice: '117',
      salePriceIncludesVat: true,
      vatRate: '17',
      effectiveNetUnitCost: '80',
    });
    expect(result.netSalePrice.toString()).toBe('100');
    expect(result.marginAmount.toString()).toBe('20');
    expect(result.marginPct.toString()).toBe('20');
  });

  it('reports a negative margin when selling below cost', () => {
    const result = calculateMargin({
      salePrice: '90',
      salePriceIncludesVat: false,
      vatRate: '17',
      effectiveNetUnitCost: '100',
    });
    expect(result.marginAmount.isNegative()).toBe(true);
    expect(result.marginPct.toString()).toBe('-11.1111');
  });
});

describe('recommendedMinSalePrice', () => {
  it('returns the net price that hits the target margin', () => {
    expect(recommendedMinSalePrice('100', '20', '17', false).toString()).toBe('125');
  });

  it('can return the VAT-inclusive price', () => {
    expect(recommendedMinSalePrice('100', '20', '17', true).toString()).toBe('146.25');
  });

  it('refuses a target margin of 100 % or more', () => {
    expect(() => recommendedMinSalePrice('100', '100', '17', false)).toThrow(CostCalculationError);
  });
});

describe('comparison helpers', () => {
  it('finds the cheapest offer', () => {
    const best = cheapestOffer([
      { offer: 'a', effectiveNetUnitCost: dec('2.10') },
      { offer: 'b', effectiveNetUnitCost: dec('1.98') },
      { offer: 'c', effectiveNetUnitCost: dec('2.40') },
    ]);
    expect(best?.offer).toBe('b');
  });

  it('returns null for an empty offer list', () => {
    expect(cheapestOffer([])).toBeNull();
  });

  it('computes savings and never returns a negative one', () => {
    expect(potentialSaving('2.50', '2.00', '100').toString()).toBe('50');
    expect(potentialSaving('2.00', '2.50', '100').toString()).toBe('0');
  });
});
