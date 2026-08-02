/**
 * Spreadsheet ingestion: file validation, decoding, delimiter detection and
 * sheet reading. Produces a plain `ParsedSheet` that the rest of the import
 * pipeline consumes, so CSV and XLSX behave identically downstream.
 */
import { sanitizeFilename } from '../normalize';

export const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_ROWS = 20_000;
export const PREVIEW_ROWS = 10;

export type SupportedFormat = 'csv' | 'xlsx';

export class FileValidationError extends Error {
  constructor(
    readonly code:
      | 'unsupported_type'
      | 'too_large'
      | 'empty_file'
      | 'missing_header'
      | 'too_many_rows'
      | 'unreadable'
      | 'no_sheets',
    message: string,
  ) {
    super(message);
    this.name = 'FileValidationError';
  }
}

export interface ParsedSheet {
  headers: string[];
  /** Data rows, header row excluded. Cells are raw strings or numbers. */
  rows: RawCell[][];
  /** Name of the worksheet the data came from (CSV: the sanitized filename). */
  sheetName: string;
  format: SupportedFormat;
  /** Delimiter detected for CSV, null for XLSX. */
  delimiter: string | null;
  /** Encoding used to decode a CSV, null for XLSX. */
  encoding: string | null;
  /** True when the file had more rows than MAX_ROWS and was truncated. */
  truncated: boolean;
  totalRowsInFile: number;
}

export type RawCell = string | number | boolean | Date | null;

/* ───────────────────────────── file validation ──────────────────────────── */

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04]; // "PK\x03\x04"
const OLE_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0]; // legacy .xls

/**
 * Decide the format from the extension AND the file's magic bytes.
 * A ".csv" that is really a ZIP, or an ".xlsx" that is really text, is rejected
 * rather than guessed at.
 */
export function detectFormat(filename: string, bytes: Uint8Array): SupportedFormat {
  const safe = sanitizeFilename(filename);
  const ext = safe.toLowerCase().split('.').pop() ?? '';

  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b);

  if (startsWith(OLE_SIGNATURE)) {
    throw new FileValidationError(
      'unsupported_type',
      'Stari .xls format nije podržan. Otvorite datoteku u Excelu i snimite je kao .xlsx ili .csv.',
    );
  }

  if (ext === 'xlsx') {
    if (!startsWith(ZIP_SIGNATURE)) {
      throw new FileValidationError(
        'unsupported_type',
        'Datoteka ima ekstenziju .xlsx ali njen sadržaj nije Excel radna knjiga.',
      );
    }
    return 'xlsx';
  }

  if (ext === 'csv' || ext === 'txt') {
    if (startsWith(ZIP_SIGNATURE)) {
      throw new FileValidationError(
        'unsupported_type',
        'Datoteka ima ekstenziju .csv ali je zapravo Excel/ZIP datoteka. Preimenujte je u .xlsx.',
      );
    }
    return 'csv';
  }

  throw new FileValidationError(
    'unsupported_type',
    `Format ".${ext}" nije podržan. Dozvoljeni su .csv i .xlsx.`,
  );
}

export function assertFileSize(byteLength: number): void {
  if (byteLength === 0) {
    throw new FileValidationError('empty_file', 'Datoteka je prazna.');
  }
  if (byteLength > MAX_FILE_BYTES) {
    const mb = (MAX_FILE_BYTES / 1024 / 1024).toFixed(0);
    throw new FileValidationError(
      'too_large',
      `Datoteka je veća od ${mb} MB. Podijelite cjenovnik na manje datoteke.`,
    );
  }
}

/* ─────────────────────────────── decoding ───────────────────────────────── */

/** Encodings tried in order for CSV files, best guess first. */
const CSV_ENCODINGS = ['utf-8', 'windows-1250', 'windows-1252'] as const;

export interface DecodedText {
  text: string;
  encoding: string;
}

/**
 * Decode CSV bytes. Strict UTF-8 first (the common case, and the only one we
 * can verify); on failure fall back to the Central-European code pages still
 * produced by older accounting software in the region.
 */
export function decodeCsv(bytes: Uint8Array): DecodedText {
  // Strip a UTF-8 BOM so it does not end up inside the first header cell.
  let input = bytes;
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    input = bytes.subarray(3);
    return { text: new TextDecoder('utf-8').decode(input), encoding: 'utf-8' };
  }
  // UTF-16 BOMs.
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(bytes.subarray(2)), encoding: 'utf-16le' };
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(bytes.subarray(2)), encoding: 'utf-16be' };
  }

  for (const encoding of CSV_ENCODINGS) {
    try {
      const text = new TextDecoder(encoding, { fatal: true }).decode(input);
      return { text, encoding };
    } catch {
      // try the next candidate
    }
  }
  // Last resort: lossy UTF-8. Never throws, may contain U+FFFD.
  return { text: new TextDecoder('utf-8').decode(input), encoding: 'utf-8 (lossy)' };
}

/* ────────────────────────────── CSV parsing ─────────────────────────────── */

const DELIMITER_CANDIDATES = [';', ',', '\t', '|'] as const;

/**
 * Pick the delimiter that yields the most *consistent* column count across the
 * first few lines. Counting raw occurrences is not enough: product names are
 * full of commas, and a semicolon file with commas in names would otherwise be
 * split on the comma.
 */
export function detectDelimiter(text: string): string {
  const sample = text.split(/\r?\n/).filter((line) => line.trim() !== '').slice(0, 20);
  if (sample.length === 0) return ';';

  let best = ';';
  let bestScore = -1;
  for (const delimiter of DELIMITER_CANDIDATES) {
    const counts = sample.map((line) => splitCsvLine(line, delimiter).length);
    const first = counts[0] ?? 0;
    if (first < 2) continue;
    const consistent = counts.filter((c) => c === first).length / counts.length;
    // Prefer consistency, then more columns.
    const score = consistent * 100 + Math.min(first, 40);
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

/** Split one already-extracted line. Used only for delimiter scoring. */
function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

/**
 * RFC-4180 style CSV reader with support for quoted fields containing the
 * delimiter, quotes and newlines. Returns rows of raw strings.
 */
export function parseCsvText(text: string, delimiter: string, maxRows = MAX_ROWS): { rows: string[][]; total: number } {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  let rowHasContent = false;

  const endCell = () => {
    row.push(cell);
    cell = '';
  };
  const endRow = () => {
    endCell();
    // Skip lines that are entirely empty (trailing newlines, separator rows).
    if (rowHasContent && rows.length <= maxRows) rows.push(row);
    row = [];
    rowHasContent = false;
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
        rowHasContent = true;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      rowHasContent = true;
    } else if (ch === delimiter) {
      endCell();
    } else if (ch === '\n') {
      endRow();
    } else if (ch === '\r') {
      // handled by the following \n; a lone \r also ends the row
      if (text[i + 1] !== '\n') endRow();
    } else {
      cell += ch;
      if (ch !== undefined && ch.trim() !== '') rowHasContent = true;
    }
  }
  // Flush the final row when the file does not end with a newline.
  if (cell !== '' || row.length > 0 || rowHasContent) endRow();

  return { rows, total: rows.length };
}

/* ─────────────────────────── the public entry point ─────────────────────── */

export interface ParseOptions {
  maxRows?: number;
  /** Force a delimiter instead of detecting one. */
  delimiter?: string;
  /** Which worksheet to read (1-based). Defaults to the first non-empty one. */
  sheetIndex?: number;
}

/** Parse a CSV buffer into a `ParsedSheet`. */
export function parseCsvBuffer(bytes: Uint8Array, filename: string, options: ParseOptions = {}): ParsedSheet {
  const maxRows = options.maxRows ?? MAX_ROWS;
  const { text, encoding } = decodeCsv(bytes);
  if (text.trim() === '') {
    throw new FileValidationError('empty_file', 'Datoteka ne sadrži nijedan red.');
  }
  const delimiter = options.delimiter ?? detectDelimiter(text);
  // Read one extra row so we can tell "exactly at the limit" from "truncated".
  const { rows } = parseCsvText(text, delimiter, maxRows + 1);

  const headerRow = rows[0];
  if (!headerRow || headerRow.every((cell) => cell.trim() === '')) {
    throw new FileValidationError('missing_header', 'Prvi red datoteke mora sadržavati nazive kolona.');
  }

  const dataRows = rows.slice(1);
  const truncated = dataRows.length > maxRows;

  return {
    headers: headerRow.map((h) => h.trim()),
    rows: dataRows.slice(0, maxRows),
    sheetName: sanitizeFilename(filename),
    format: 'csv',
    delimiter,
    encoding,
    truncated,
    totalRowsInFile: dataRows.length,
  };
}

/**
 * Parse an XLSX buffer. `exceljs` is imported dynamically so that the ~1 MB
 * parser is only pulled into the serverless function that actually needs it.
 */
export async function parseXlsxBuffer(
  bytes: Uint8Array,
  filename: string,
  options: ParseOptions = {},
): Promise<ParsedSheet> {
  const maxRows = options.maxRows ?? MAX_ROWS;
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  try {
    // exceljs expects a Node Buffer / ArrayBuffer.
    await workbook.xlsx.load(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  } catch (error) {
    throw new FileValidationError(
      'unreadable',
      `Excel datoteku nije moguće pročitati: ${error instanceof Error ? error.message : 'nepoznata greška'}`,
    );
  }

  const worksheets = workbook.worksheets.filter((ws) => ws.rowCount > 0);
  if (worksheets.length === 0) {
    throw new FileValidationError('no_sheets', 'Radna knjiga ne sadrži nijedan list sa podacima.');
  }
  const sheet = options.sheetIndex ? worksheets[options.sheetIndex - 1] : worksheets[0];
  if (!sheet) {
    throw new FileValidationError('no_sheets', 'Traženi list ne postoji u radnoj knjizi.');
  }

  const allRows: RawCell[][] = [];
  sheet.eachRow({ includeEmpty: false }, (row) => {
    const values: RawCell[] = [];
    // `row.values` is 1-indexed with a leading hole.
    const raw = row.values as unknown[];
    for (let i = 1; i < raw.length; i++) {
      values.push(toRawCell(raw[i]));
    }
    if (values.some((v) => v !== null && String(v).trim() !== '')) {
      allRows.push(values);
    }
  });

  const headerRow = allRows[0];
  if (!headerRow) {
    throw new FileValidationError('missing_header', 'Prvi red lista mora sadržavati nazive kolona.');
  }

  const dataRows = allRows.slice(1);
  const truncated = dataRows.length > maxRows;

  return {
    headers: headerRow.map((cell) => (cell === null ? '' : String(cell).trim())),
    rows: dataRows.slice(0, maxRows),
    sheetName: sheet.name,
    format: 'xlsx',
    delimiter: null,
    encoding: null,
    truncated,
    totalRowsInFile: dataRows.length,
  };
}

/** Flatten the shapes exceljs produces (formulas, rich text, hyperlinks). */
function toRawCell(value: unknown): RawCell {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
  if (value instanceof Date) return value;
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    // Formula cell: prefer the cached result over the formula text.
    if ('result' in obj) return toRawCell(obj.result);
    if ('text' in obj && typeof obj.text === 'string') return obj.text;
    if ('richText' in obj && Array.isArray(obj.richText)) {
      return obj.richText.map((part) => (part as { text?: string }).text ?? '').join('');
    }
    if ('error' in obj) return null;
  }
  return String(value);
}

/** Format-agnostic entry point used by the upload route. */
export async function parseSpreadsheet(
  bytes: Uint8Array,
  filename: string,
  options: ParseOptions = {},
): Promise<ParsedSheet> {
  assertFileSize(bytes.byteLength);
  const format = detectFormat(filename, bytes);
  const sheet =
    format === 'csv' ? parseCsvBuffer(bytes, filename, options) : await parseXlsxBuffer(bytes, filename, options);
  if (sheet.rows.length === 0) {
    throw new FileValidationError('empty_file', 'Datoteka sadrži zaglavlje ali nijedan red sa podacima.');
  }
  return sheet;
}
