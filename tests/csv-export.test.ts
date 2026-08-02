import { describe, expect, it } from 'vitest';
import { csvFilename, escapeCsvCell, toCsv } from '@/lib/csv';

describe('CSV formula-injection protection', () => {
  it('neutralises every formula trigger character', () => {
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
    expect(escapeCsvCell('+1')).toBe("'+1");
    expect(escapeCsvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(escapeCsvCell('-cmd')).toBe("'-cmd");
  });

  it('neutralises the classic command-execution payload', () => {
    const payload = '=cmd|\'/c calc\'!A1';
    const out = escapeCsvCell(payload);
    expect(out.startsWith("'")).toBe(true);
    expect(out.startsWith('=')).toBe(false);
  });

  it('neutralises HYPERLINK exfiltration', () => {
    // The cell also contains quotes, so it is CSV-quoted; the apostrophe guard
    // still sits immediately before the "=".
    const out = escapeCsvCell('=HYPERLINK("http://evil","x")');
    expect(out.startsWith('=')).toBe(false);
    expect(out).toContain("'=HYPERLINK");
  });

  it('neutralises a leading tab', () => {
    expect(escapeCsvCell('\t=1+1')).toBe("'\t=1+1");
  });

  it('does NOT mangle legitimate negative numbers', () => {
    expect(escapeCsvCell('-12.5')).toBe('-12.5');
    expect(escapeCsvCell('-12,5')).toBe('-12,5');
    expect(escapeCsvCell(-12.5)).toBe('-12.5');
  });

  it('protects injected product names inside a full document', () => {
    const csv = toCsv(['Naziv', 'Cijena'], [['=cmd|calc', '10']]);
    expect(csv).toContain("'=cmd|calc");
    expect(csv.includes('\n=cmd')).toBe(false);
  });
});

describe('CSV syntax escaping', () => {
  it('quotes cells containing the delimiter', () => {
    expect(escapeCsvCell('Cijev; PPR', ';')).toBe('"Cijev; PPR"');
    expect(escapeCsvCell('Cijev, PPR', ';')).toBe('Cijev, PPR');
  });

  it('doubles embedded quotes', () => {
    expect(escapeCsvCell('cijev "PPR"')).toBe('"cijev ""PPR"""');
  });

  it('quotes cells containing newlines', () => {
    expect(escapeCsvCell('a\nb')).toBe('"a\nb"');
  });

  it('renders null and undefined as empty cells', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
  });
});

describe('toCsv', () => {
  it('emits a BOM by default so Excel reads UTF-8 correctly', () => {
    const csv = toCsv(['Naziv'], [['Šipka']]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('Šipka');
  });

  it('can omit the BOM', () => {
    expect(toCsv(['a'], [['b']], { bom: false }).charCodeAt(0)).not.toBe(0xfeff);
  });

  it('uses CRLF line endings', () => {
    expect(toCsv(['a'], [['b']], { bom: false })).toBe('a\r\nb\r\n');
  });

  it('honours a custom delimiter', () => {
    expect(toCsv(['a', 'b'], [['1', '2']], { bom: false, delimiter: ',' })).toBe('a,b\r\n1,2\r\n');
  });
});

describe('csvFilename', () => {
  it('produces a safe slug', () => {
    expect(csvFilename('Narudžbenica Termo d.o.o.', '2026-03-01')).toBe('narudzbenica-termo-d-o-o-2026-03-01.csv');
  });

  it('falls back when the prefix has nothing usable', () => {
    expect(csvFilename('...', '2026-03-01')).toBe('export-2026-03-01.csv');
  });
});
