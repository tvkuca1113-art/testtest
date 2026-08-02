import { describe, expect, it } from 'vitest';
import {
  Decimal,
  formatMoney,
  formatPercent,
  parseDecimal,
  percentChange,
  roundMoney,
  toMoneyString,
  toUnitString,
} from '@/lib/money';

describe('parseDecimal', () => {
  it('parses plain numbers', () => {
    expect(parseDecimal('12.5')?.toString()).toBe('12.5');
    expect(parseDecimal(12.5)?.toString()).toBe('12.5');
    expect(parseDecimal('0')?.toString()).toBe('0');
  });

  it('treats a lone comma as the decimal separator (regional convention)', () => {
    expect(parseDecimal('12,50')?.toString()).toBe('12.5');
    expect(parseDecimal('0,17')?.toString()).toBe('0.17');
  });

  it('handles dot thousands with comma decimals', () => {
    expect(parseDecimal('1.234,56')?.toString()).toBe('1234.56');
    expect(parseDecimal('1.234.567,89')?.toString()).toBe('1234567.89');
  });

  it('handles comma thousands with dot decimals', () => {
    expect(parseDecimal('1,234.56')?.toString()).toBe('1234.56');
    expect(parseDecimal('1,234,567.89')?.toString()).toBe('1234567.89');
  });

  it('handles space and non-breaking-space thousands separators', () => {
    expect(parseDecimal('1 234,56')?.toString()).toBe('1234.56');
    expect(parseDecimal('1 234,56')?.toString()).toBe('1234.56');
  });

  it('strips currency text', () => {
    expect(parseDecimal('12,50 KM')?.toString()).toBe('12.5');
    expect(parseDecimal('€ 8.90')?.toString()).toBe('8.9');
  });

  it('handles negatives including accounting parentheses', () => {
    expect(parseDecimal('-5,5')?.toString()).toBe('-5.5');
    expect(parseDecimal('(5,5)')?.toString()).toBe('-5.5');
  });

  it('returns null for values that are not numbers', () => {
    expect(parseDecimal('')).toBeNull();
    expect(parseDecimal('   ')).toBeNull();
    expect(parseDecimal(null)).toBeNull();
    expect(parseDecimal(undefined)).toBeNull();
    expect(parseDecimal('na upit')).toBeNull();
    expect(parseDecimal('-')).toBeNull();
    expect(parseDecimal(true)).toBeNull();
    expect(parseDecimal(Number.NaN)).toBeNull();
  });

  it('treats several dots as thousands separators', () => {
    expect(parseDecimal('1.234.567')?.toString()).toBe('1234567');
  });
});

describe('decimal-safe arithmetic', () => {
  it('does not suffer from binary floating point error', () => {
    // The canonical failure: 0.1 + 0.2 === 0.30000000000000004 with JS numbers.
    const sum = new Decimal('0.1').plus('0.2');
    expect(sum.equals(new Decimal('0.3'))).toBe(true);
    expect(sum.toString()).toBe('0.3');
  });

  it('keeps 100 additions of 0.01 exact', () => {
    let total = new Decimal(0);
    for (let i = 0; i < 100; i++) total = total.plus('0.01');
    expect(total.toString()).toBe('1');
  });

  it('divides without precision loss at unit scale', () => {
    expect(toUnitString(new Decimal('10').div(3))).toBe('3.333333');
  });
});

describe('rounding', () => {
  it('rounds money half-up to 2 decimals', () => {
    expect(toMoneyString('2.345')).toBe('2.35');
    expect(toMoneyString('2.344')).toBe('2.34');
    expect(toMoneyString('2.005')).toBe('2.01');
    expect(roundMoney('-2.345').toString()).toBe('-2.35');
  });
});

describe('formatting', () => {
  it('formats in the Bosnian convention', () => {
    expect(formatMoney('1234.5')).toBe('1.234,50');
    expect(formatMoney('1234.5', 'BAM')).toBe('1.234,50 BAM');
    expect(formatMoney('-1234.5')).toBe('-1.234,50');
    expect(formatMoney('0.5')).toBe('0,50');
    expect(formatPercent('12.345')).toBe('12,35 %');
  });
});

describe('percentChange', () => {
  it('computes relative change', () => {
    expect(percentChange('100', '110')?.toString()).toBe('10');
    expect(percentChange('100', '90')?.toString()).toBe('-10');
  });

  it('returns null when the base is zero', () => {
    expect(percentChange('0', '10')).toBeNull();
  });
});
