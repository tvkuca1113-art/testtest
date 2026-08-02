import { describe, expect, it } from 'vitest';
import {
  countBySeverity,
  DEFAULT_ALERT_THRESHOLDS,
  duplicateSupplierProductAlert,
  evaluateMargin,
  evaluatePriceChange,
  evaluateStaleSupplier,
  missingFromImportAlert,
  noActiveSupplierAlert,
  outOfStockAlert,
  sortAlerts,
  unexpectedCurrencyAlert,
  unitMismatchAlert,
  unresolvedMatchAlert,
} from '@/lib/alerts';

const base = {
  masterProductId: 'p1',
  productName: 'PPR cijev 20x3.4',
  supplierId: 's1',
  supplierName: 'Termo Plus',
  baseCurrency: 'BAM',
};

describe('price-change alerts', () => {
  it('raises a warning above the increase threshold', () => {
    const alerts = evaluatePriceChange({ ...base, previousCost: '2.00', currentCost: '2.20' }, DEFAULT_ALERT_THRESHOLDS);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.code).toBe('cost_increase');
    expect(alerts[0]?.severity).toBe('warning');
  });

  it('stays silent inside the threshold band', () => {
    expect(evaluatePriceChange({ ...base, previousCost: '2.00', currentCost: '2.05' }, DEFAULT_ALERT_THRESHOLDS)).toHaveLength(0);
  });

  it('reports decreases as information, not a problem', () => {
    const alerts = evaluatePriceChange({ ...base, previousCost: '2.00', currentCost: '1.80' }, DEFAULT_ALERT_THRESHOLDS);
    expect(alerts[0]?.code).toBe('cost_decrease');
    expect(alerts[0]?.severity).toBe('info');
  });

  it('escalates an unusually large jump — the data-error case', () => {
    const alerts = evaluatePriceChange({ ...base, previousCost: '2.00', currentCost: '5.00' }, DEFAULT_ALERT_THRESHOLDS);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.code).toBe('unusual_change');
    expect(alerts[0]?.severity).toBe('critical');
    expect(alerts[0]?.detail).toMatch(/jedinicu mjere/);
  });

  it('cannot compute a change from a zero baseline', () => {
    expect(evaluatePriceChange({ ...base, previousCost: '0', currentCost: '2.00' }, DEFAULT_ALERT_THRESHOLDS)).toHaveLength(0);
  });
});

describe('margin alerts', () => {
  it('flags a margin below target', () => {
    const alerts = evaluateMargin({ ...base, currentMarginPct: '12', targetMarginPct: '25' });
    expect(alerts[0]?.code).toBe('margin_below_target');
  });

  it('escalates a negative margin', () => {
    const alerts = evaluateMargin({ ...base, currentMarginPct: '-4', targetMarginPct: '25' });
    expect(alerts[0]?.code).toBe('negative_margin');
    expect(alerts[0]?.severity).toBe('critical');
  });

  it('stays silent when the target is met', () => {
    expect(evaluateMargin({ ...base, currentMarginPct: '30', targetMarginPct: '25' })).toHaveLength(0);
  });

  it('says nothing when there is no selling price', () => {
    expect(evaluateMargin({ ...base, currentMarginPct: null, targetMarginPct: '25' })).toHaveLength(0);
  });
});

describe('stale price lists', () => {
  const now = new Date('2026-06-01T00:00:00Z');

  it('flags a supplier that has never been imported', () => {
    const alerts = evaluateStaleSupplier({ ...base, lastImportAt: null, now }, DEFAULT_ALERT_THRESHOLDS);
    expect(alerts[0]?.code).toBe('stale_price_list');
    expect(alerts[0]?.detail).toMatch(/nijedan cjenovnik/);
  });

  it('flags a price list older than the threshold', () => {
    const alerts = evaluateStaleSupplier({ ...base, lastImportAt: '2026-03-01T00:00:00Z', now }, DEFAULT_ALERT_THRESHOLDS);
    expect(alerts[0]?.code).toBe('stale_price_list');
  });

  it('accepts a recent price list', () => {
    expect(evaluateStaleSupplier({ ...base, lastImportAt: '2026-05-20T00:00:00Z', now }, DEFAULT_ALERT_THRESHOLDS)).toHaveLength(0);
  });
});

describe('operational alerts', () => {
  it('covers the remaining rules from the brief', () => {
    expect(missingFromImportAlert({ ...base, importId: 'i1' }).code).toBe('product_missing_from_import');
    expect(unresolvedMatchAlert(3)?.code).toBe('unresolved_match');
    expect(unresolvedMatchAlert(0)).toBeNull();
    expect(unexpectedCurrencyAlert('RSD', ['BAM', 'EUR'], 'Termo Plus', 's1')?.code).toBe('unexpected_currency');
    expect(unexpectedCurrencyAlert('EUR', ['BAM', 'EUR'], 'Termo Plus', 's1')).toBeNull();
    expect(duplicateSupplierProductAlert('TP-1', 'Termo Plus', 's1').code).toBe('duplicate_supplier_product');
    expect(unitMismatchAlert('Cijev', 'kom', 'm', 'p1').code).toBe('unit_or_pack_mismatch');
    expect(outOfStockAlert('Cijev', 'Termo Plus', 'p1').code).toBe('out_of_stock');
    expect(noActiveSupplierAlert('Cijev', 'p1').code).toBe('no_active_supplier');
  });
});

describe('alert ordering', () => {
  it('surfaces the most serious alerts first', () => {
    const sorted = sortAlerts([
      outOfStockAlert('A', 'S', 'p1'),
      ...evaluateMargin({ ...base, currentMarginPct: '-4', targetMarginPct: '25' }),
      ...evaluateMargin({ ...base, currentMarginPct: '12', targetMarginPct: '25' }),
    ]);
    expect(sorted.map((a) => a.severity)).toEqual(['critical', 'warning', 'info']);
  });

  it('counts by severity', () => {
    const counts = countBySeverity([outOfStockAlert('A', 'S', 'p1'), noActiveSupplierAlert('B', 'p2')]);
    expect(counts).toEqual({ critical: 0, warning: 1, info: 1 });
  });
});
