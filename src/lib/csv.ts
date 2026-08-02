/**
 * CSV generation with spreadsheet formula-injection protection.
 *
 * A supplier can put `=cmd|'/c calc'!A1` or `=HYPERLINK("http://evil","click")`
 * in a product name. If we echo that into an exported CSV and the user opens it
 * in Excel, the formula executes in THEIR spreadsheet. We neutralise it by
 * prefixing dangerous leading characters with an apostrophe, which Excel and
 * LibreOffice both treat as "this is literal text".
 */

/** Characters that make Excel/LibreOffice/Sheets treat a cell as a formula. */
const FORMULA_TRIGGERS = ['=', '+', '-', '@'];
/** Tab and CR also start a formula context in some spreadsheet versions. */
const CONTROL_TRIGGERS = ['\t', '\r'];

/**
 * Escape one cell value for safe CSV output.
 *
 * Two independent concerns:
 *  1. CSV syntax — quote when the value contains the delimiter, a quote or a newline.
 *  2. Formula injection — prefix a literal apostrophe when the value starts with
 *     a formula trigger.
 */
export function escapeCsvCell(value: unknown, delimiter = ';'): string {
  if (value === null || value === undefined) return '';
  let s = typeof value === 'string' ? value : String(value);

  const first = s.charAt(0);
  if (FORMULA_TRIGGERS.includes(first) || CONTROL_TRIGGERS.includes(first)) {
    // A leading "-" is legitimate for negative numbers, so only neutralise it
    // when the value is NOT a plain number.
    const isPlainNumber = /^-?\d+([.,]\d+)?$/.test(s);
    if (!isPlainNumber) s = `'${s}`;
  }

  const mustQuote = s.includes(delimiter) || s.includes('"') || s.includes('\n') || s.includes('\r');
  if (mustQuote) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface CsvOptions {
  delimiter?: string;
  /**
   * Prepend a UTF-8 BOM. Excel on Windows needs it to read UTF-8 correctly,
   * and every target user of CjenikSync opens CSVs in Excel.
   */
  bom?: boolean;
  newline?: string;
}

/** Build a CSV document from a header row and data rows. */
export function toCsv(headers: readonly string[], rows: readonly (readonly unknown[])[], options: CsvOptions = {}): string {
  const delimiter = options.delimiter ?? ';';
  const newline = options.newline ?? '\r\n';
  const lines: string[] = [];
  lines.push(headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter));
  for (const row of rows) {
    lines.push(row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter));
  }
  const body = lines.join(newline) + newline;
  return options.bom === false ? body : `\uFEFF${body}`;
}

/** Filename-safe slug for downloaded exports. */
export function csvFilename(prefix: string, isoDate: string): string {
  const safePrefix = prefix
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 60);
  return `${safePrefix || 'export'}-${isoDate}.csv`;
}
