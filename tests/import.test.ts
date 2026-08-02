import { describe, expect, it } from 'vitest';
import { normalizeHeader, suggestMapping, validateMappingCompleteness } from '@/lib/import/fields';
import {
  detectDelimiter,
  detectFormat,
  FileValidationError,
  MAX_FILE_BYTES,
  assertFileSize,
  parseCsvBuffer,
  parseCsvText,
  parseSpreadsheet,
} from '@/lib/import/parse';
import { DEFAULT_SUPPLIER_DEFAULTS, parseDateCell, processRows, type ColumnMapping } from '@/lib/import/rows';

const enc = (s: string) => new TextEncoder().encode(s);

describe('column-header suggestions', () => {
  it('normalises headers for comparison', () => {
    expect(normalizeHeader('Kataloški broj')).toBe('kataloskibroj');
    expect(normalizeHeader('  KAT. BROJ ')).toBe('katbroj');
    expect(normalizeHeader('PDV %')).toBe('pdv%');
  });

  it('maps a Bosnian header row', () => {
    const headers = ['Šifra', 'Naziv artikla', 'JM', 'Pakovanje', 'Nabavna cijena', 'PDV', 'Rabat', 'Valuta', 'Stanje'];
    const fields = suggestMapping(headers).map((s) => s.field);
    expect(fields).toEqual([
      'supplier_sku',
      'name',
      'unit',
      'pack_qty',
      'net_price',
      'vat_rate',
      'discount_pct',
      'currency',
      'stock',
    ]);
  });

  it('maps a Croatian/Serbian header row', () => {
    const headers = ['Kataloški broj', 'Naziv proizvoda', 'Jedinica mjere', 'Veleprodajna cijena', 'MPC', 'Zaliha'];
    const fields = suggestMapping(headers).map((s) => s.field);
    expect(fields).toEqual(['supplier_sku', 'name', 'unit', 'net_price', 'gross_price', 'stock']);
  });

  it('maps an English header row', () => {
    const headers = ['SKU', 'Product name', 'Brand', 'EAN', 'Unit', 'Net price', 'VAT rate', 'Currency'];
    const fields = suggestMapping(headers).map((s) => s.field);
    expect(fields).toEqual(['supplier_sku', 'name', 'brand', 'ean', 'unit', 'net_price', 'vat_rate', 'currency']);
  });

  it('finds a field inside a decorated header', () => {
    const [suggestion] = suggestMapping(['Cijena bez PDV-a (KM)']);
    expect(suggestion?.field).toBe('net_price');
  });

  it('never assigns the same field to two columns', () => {
    const fields = suggestMapping(['Cijena', 'Cijena', 'Naziv']).map((s) => s.field);
    expect(fields.filter((f) => f === 'net_price')).toHaveLength(1);
  });

  it('leaves unknown headers unmapped', () => {
    const [suggestion] = suggestMapping(['Interna napomena skladištara']);
    expect(suggestion?.field).toBeNull();
  });
});

describe('mapping completeness', () => {
  it('requires a name and at least one price', () => {
    expect(validateMappingCompleteness({})).toHaveLength(2);
    expect(validateMappingCompleteness({ name: 0 })).toHaveLength(1);
    expect(validateMappingCompleteness({ name: 0, net_price: 1 })).toHaveLength(0);
    expect(validateMappingCompleteness({ name: 0, gross_price: 1 })).toHaveLength(0);
  });
});

describe('file validation', () => {
  it('rejects unsupported extensions', () => {
    expect(() => detectFormat('cjenovnik.pdf', enc('x'))).toThrow(FileValidationError);
    expect(() => detectFormat('slika.png', enc('x'))).toThrow(FileValidationError);
  });

  it('rejects a legacy .xls by its OLE signature', () => {
    const ole = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0]);
    expect(() => detectFormat('cjenovnik.xls', ole)).toThrow(/xls format nije podržan/);
  });

  it('rejects an .xlsx whose content is not a ZIP', () => {
    expect(() => detectFormat('cjenovnik.xlsx', enc('naziv;cijena'))).toThrow(/nije Excel radna knjiga/);
  });

  it('rejects a .csv that is actually a ZIP', () => {
    const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]);
    expect(() => detectFormat('cjenovnik.csv', zip)).toThrow(/zapravo Excel/);
  });

  it('accepts a real CSV', () => {
    expect(detectFormat('cjenovnik.csv', enc('naziv;cijena'))).toBe('csv');
  });

  it('rejects empty and oversized files', () => {
    expect(() => assertFileSize(0)).toThrow(/prazna/);
    expect(() => assertFileSize(MAX_FILE_BYTES + 1)).toThrow(/veća od/);
    expect(() => assertFileSize(1024)).not.toThrow();
  });
});

describe('delimiter detection', () => {
  it('detects semicolons even when names contain commas', () => {
    const text = 'Naziv;Cijena\nCijev, PPR 20;12,50\nVentil, mesing;8,20\n';
    expect(detectDelimiter(text)).toBe(';');
  });

  it('detects commas', () => {
    expect(detectDelimiter('Name,Price\nPipe,12.50\nValve,8.20\n')).toBe(',');
  });

  it('detects tabs', () => {
    expect(detectDelimiter('Naziv\tCijena\nCijev\t12,50\n')).toBe('\t');
  });
});

describe('CSV parsing', () => {
  it('handles quoted fields containing the delimiter and newlines', () => {
    const { rows } = parseCsvText('a;b\n"x;y";"line1\nline2"\n', ';');
    expect(rows[1]).toEqual(['x;y', 'line1\nline2']);
  });

  it('handles escaped double quotes', () => {
    const { rows } = parseCsvText('a;b\n"say ""hi""";2\n', ';');
    expect(rows[1]?.[0]).toBe('say "hi"');
  });

  it('skips completely blank lines', () => {
    const { rows } = parseCsvText('a;b\n\n1;2\n\n', ';');
    expect(rows).toHaveLength(2);
  });

  it('reads the final row when the file has no trailing newline', () => {
    const { rows } = parseCsvText('a;b\n1;2', ';');
    expect(rows[1]).toEqual(['1', '2']);
  });

  it('strips a UTF-8 BOM from the first header', () => {
    const sheet = parseCsvBuffer(enc('﻿Naziv;Cijena\nCijev;10\n'), 'c.csv');
    expect(sheet.headers[0]).toBe('Naziv');
  });

  it('decodes windows-1250 when the bytes are not valid UTF-8', () => {
    // "Šifra" in windows-1250: 0x8A = Š
    const bytes = new Uint8Array([0x8a, 0x69, 0x66, 0x72, 0x61, 0x3b, 0x43, 0x0a, 0x31, 0x3b, 0x32, 0x0a]);
    const sheet = parseCsvBuffer(bytes, 'c.csv');
    expect(sheet.encoding).toBe('windows-1250');
    expect(sheet.headers[0]).toBe('Šifra');
  });

  it('rejects a file without a header row', () => {
    expect(() => parseCsvBuffer(enc('\n\n'), 'c.csv')).toThrow(FileValidationError);
  });

  it('truncates and reports when there are more rows than allowed', () => {
    const lines = ['Naziv;Cijena', ...Array.from({ length: 12 }, (_, i) => `Artikal ${i};1${i}`)];
    const sheet = parseCsvBuffer(enc(lines.join('\n')), 'c.csv', { maxRows: 5 });
    expect(sheet.rows).toHaveLength(5);
    expect(sheet.truncated).toBe(true);
  });

  it('rejects a file with a header but no data rows', async () => {
    await expect(parseSpreadsheet(enc('Naziv;Cijena\n'), 'c.csv')).rejects.toThrow(/nijedan red sa podacima/);
  });
});

describe('date cells', () => {
  it('accepts ISO, dotted and slashed dates', () => {
    expect(parseDateCell('2026-03-01')).toBe('2026-03-01');
    expect(parseDateCell('1.3.2026')).toBe('2026-03-01');
    expect(parseDateCell('01/03/2026')).toBe('2026-03-01');
  });

  it('converts an Excel serial date', () => {
    expect(parseDateCell(45352)).toBe('2024-03-01');
  });

  it('returns null for junk', () => {
    expect(parseDateCell('uskoro')).toBeNull();
    expect(parseDateCell(null)).toBeNull();
  });
});

describe('row processing', () => {
  const ORG = { baseCurrency: 'BAM', exchangeRates: { EUR: '1.95583' } };
  const MAPPING: ColumnMapping = {
    supplier_sku: 0,
    name: 1,
    unit: 2,
    pack_qty: 3,
    net_price: 4,
    vat_rate: 5,
    discount_pct: 6,
    currency: 7,
  };

  it('normalises a clean row', () => {
    const { rows, rejected } = processRows(
      [['A-1', 'PPR cijev 20x3.4', 'kom', '4', '8,00', '17', '10', 'BAM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rejected).toHaveLength(0);
    const row = rows[0];
    expect(row?.supplierSkuNorm).toBe('A1');
    expect(row?.sourceUnit).toBe('kom');
    // 8 * 0.9 / 4 = 1.8 per base unit (base unit == source unit pre-match)
    expect(row?.effectiveNetUnitCost).toBe('1.8');
  });

  it('converts EUR rows into the base currency', () => {
    const { rows } = processRows(
      [['A-2', 'Pumpa', 'kom', '1', '100', '17', '0', 'EUR']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows[0]?.effectiveNetUnitCost).toBe('195.583');
  });

  it('rejects a row whose currency has no exchange rate', () => {
    const { rejected } = processRows(
      [['A-3', 'Pumpa', 'kom', '1', '100', '17', '0', 'RSD']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rejected[0]?.issues[0]?.code).toBe('missing_exchange_rate');
  });

  it('rejects an unsupported currency', () => {
    const { rejected } = processRows(
      [['A-4', 'Pumpa', 'kom', '1', '100', '17', '0', 'XYZ']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rejected[0]?.issues.map((i) => i.code)).toContain('unknown_currency');
  });

  it('treats "KM" as BAM', () => {
    const { rows } = processRows(
      [['A-5', 'Pumpa', 'kom', '1', '100', '17', '0', 'KM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows[0]?.currency).toBe('BAM');
  });

  it('rejects rows with no name and rows with no price', () => {
    const { rejected } = processRows(
      [
        ['A-6', '', 'kom', '1', '10', '17', '0', 'BAM'],
        ['A-7', 'Ventil', 'kom', '1', '', '17', '0', 'BAM'],
      ],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rejected.map((r) => r.issues[0]?.code)).toEqual(['missing_name', 'missing_price']);
  });

  it('rejects a non-numeric price instead of importing zero', () => {
    const { rejected, rows } = processRows(
      [['A-8', 'Ventil', 'kom', '1', 'na upit', '17', '0', 'BAM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows).toHaveLength(0);
    expect(rejected[0]?.issues[0]?.code).toBe('invalid_price');
  });

  it('interprets a VAT rate written as a fraction', () => {
    const { rows } = processRows(
      [['A-9', 'Ventil', 'kom', '1', '100', '0,17', '0', 'BAM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows[0]?.vatRate).toBe('17');
    expect(rows[0]?.warnings.some((w) => w.code === 'invalid_vat')).toBe(true);
  });

  it('rejects an out-of-range VAT rate', () => {
    const { rejected } = processRows(
      [['A-10', 'Ventil', 'kom', '1', '100', '150', '0', 'BAM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rejected[0]?.issues.map((i) => i.code)).toContain('invalid_vat');
  });

  it('drops a duplicate supplier SKU and reports it', () => {
    const { rows, duplicates } = processRows(
      [
        ['A-11', 'Ventil', 'kom', '1', '10', '17', '0', 'BAM'],
        ['A-11', 'Ventil ponovo', 'kom', '1', '11', '17', '0', 'BAM'],
      ],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.netUnitPrice).toBe('10');
    expect(duplicates).toHaveLength(1);
    expect(duplicates[0]?.issues[0]?.code).toBe('duplicate_in_file');
  });

  it('falls back to the supplier default unit and warns', () => {
    const { rows } = processRows(
      [['A-12', 'Ventil', 'paleta', '1', '10', '17', '0', 'BAM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows[0]?.sourceUnit).toBe('kom');
    expect(rows[0]?.warnings.some((w) => w.code === 'unknown_unit')).toBe(true);
  });

  it('reads a gross price column as VAT-inclusive', () => {
    const { rows } = processRows(
      [['A-13', 'Ventil', 'kom', '1', '117']],
      { supplier_sku: 0, name: 1, unit: 2, pack_qty: 3, gross_price: 4 },
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows[0]?.netUnitPrice).toBe('100');
    expect(rows[0]?.effectiveNetUnitCost).toBe('100');
  });

  it('honours a supplier configured as VAT-inclusive', () => {
    const { rows } = processRows(
      [['A-14', 'Ventil', 'kom', '1', '117', '17', '0', 'BAM']],
      MAPPING,
      { ...DEFAULT_SUPPLIER_DEFAULTS, pricesIncludeVat: true },
      ORG,
    );
    expect(rows[0]?.effectiveNetUnitCost).toBe('100');
  });

  it('applies supplier transport costs to every row', () => {
    const { rows } = processRows(
      [['A-15', 'Ventil', 'kom', '1', '100', '17', '0', 'BAM']],
      MAPPING,
      { ...DEFAULT_SUPPLIER_DEFAULTS, additionalCostPct: '5' },
      ORG,
    );
    expect(rows[0]?.effectiveNetUnitCost).toBe('105');
  });

  it('keeps the full calculation breakdown for the UI', () => {
    const { rows } = processRows(
      [['A-16', 'Ventil', 'kom', '1', '100', '17', '10', 'BAM']],
      MAPPING,
      DEFAULT_SUPPLIER_DEFAULTS,
      ORG,
    );
    expect(rows[0]?.costBreakdown.steps.length).toBeGreaterThan(5);
  });
});
