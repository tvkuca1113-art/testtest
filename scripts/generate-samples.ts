/**
 * Writes the demo supplier price lists into ./samples.
 *
 *   npm run samples
 *
 * Produces one CSV and three XLSX workbooks. The XLSX files are generated
 * rather than committed so the repository stays free of binaries and so the
 * fixtures can never drift from scripts/sample-data.ts.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import {
  SUPPLIER_A_HEADERS,
  SUPPLIER_A_ROWS,
  SUPPLIER_B_HEADERS,
  SUPPLIER_B_ROWS,
  SUPPLIER_C_HEADERS,
  SUPPLIER_C_ROWS,
  SUPPLIER_C_UPDATED_ROWS,
  rowToCells,
  type SampleRow,
} from './sample-data';

const OUT_DIR = join(process.cwd(), 'samples');

/** Quote a CSV cell. Sample files are trusted, but stay consistent with exports. */
function csvCell(value: string | number): string {
  const s = String(value);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function writeCsv(filename: string, headers: string[], rows: SampleRow[]): Promise<void> {
  const lines = [headers.map(csvCell).join(';')];
  for (const row of rows) lines.push(rowToCells(row).map(csvCell).join(';'));
  // BOM so Excel on Windows reads the diacritics correctly.
  await writeFile(join(OUT_DIR, filename), `﻿${lines.join('\r\n')}\r\n`, 'utf8');
  console.log(`  ✓ ${filename} (${rows.length} redova)`);
}

async function writeXlsx(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: SampleRow[],
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CjenikSync demo';
  const sheet = workbook.addWorksheet(sheetName);

  sheet.addRow(headers);
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };

  for (const row of rows) {
    const cells = rowToCells(row).map((cell, index) => {
      // Keep prices as TEXT with a decimal comma in the Croatian file, so the
      // parser's regional-number handling is genuinely exercised.
      if (index === 4 && sheetName === 'Cjenovnik') return String(cell);
      return cell;
    });
    sheet.addRow(cells);
  }

  sheet.columns.forEach((column) => {
    column.width = 22;
  });

  await workbook.xlsx.writeFile(join(OUT_DIR, filename));
  console.log(`  ✓ ${filename} (${rows.length} redova)`);
}

async function main(): Promise<void> {
  await mkdir(OUT_DIR, { recursive: true });
  console.log('Generišem demo cjenovnike u ./samples …\n');

  await writeCsv('dobavljac-a-termo-plus.csv', SUPPLIER_A_HEADERS, SUPPLIER_A_ROWS);
  await writeXlsx('dobavljac-b-instal-trade.xlsx', 'Cjenovnik', SUPPLIER_B_HEADERS, SUPPLIER_B_ROWS);
  await writeXlsx('dobavljac-c-balkan.xlsx', 'Price list', SUPPLIER_C_HEADERS, SUPPLIER_C_ROWS);
  await writeXlsx(
    'dobavljac-c-balkan-NOVI.xlsx',
    'Price list',
    SUPPLIER_C_HEADERS,
    SUPPLIER_C_UPDATED_ROWS,
  );

  console.log(`
Gotovo. Datoteke su u ./samples

Redoslijed za demonstraciju:
  1. Dodajte tri dobavljača: "Termo Plus d.o.o.", "Instal Trade d.o.o.", "Balkan Instalacije".
     - Za "Instal Trade" uključite "Cijene sadrže PDV", valutu EUR, rabat 18 % i transport 3 %.
  2. Uvezite dobavljac-a-termo-plus.csv        (uključite "Kreiraj nove proizvode")
  3. Uvezite dobavljac-b-instal-trade.xlsx     (isključite kreiranje — poklapa se sa postojećim)
  4. Uvezite dobavljac-c-balkan.xlsx           (isključite kreiranje)
  5. Riješite red za pregled u "Poklapanja", uz "Zapamti ovu odluku".
  6. Pogledajte "Poređenje" — ista cijev sada ima tri uporedive cijene po metru.
  7. Uvezite dobavljac-c-balkan-NOVI.xlsx      — mapiranje i pravila se koriste automatski,
     pumpa poskupljuje 38 %, nepovratni ventil nestaje iz cjenovnika.
`);
}

main().catch((error: unknown) => {
  console.error('Greška pri generisanju uzoraka:', error);
  process.exitCode = 1;
});
