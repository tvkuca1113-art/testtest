/**
 * Standard import fields + the column-header aliases seen in Bosnian, Croatian,
 * Serbian and English supplier price lists.
 *
 * Aliases are compared after `normalizeHeader` (transliterated, lowercased,
 * punctuation and spaces removed) so "Kataloški broj", "kat. broj" and
 * "KAT-BROJ" all reduce to "katbroj".
 */
import { transliterate } from '../normalize';

export const STANDARD_FIELDS = [
  'supplier_sku',
  'name',
  'brand',
  'ean',
  'mpn',
  'category',
  'unit',
  'pack_qty',
  'net_price',
  'gross_price',
  'vat_rate',
  'discount_pct',
  'currency',
  'stock',
  'valid_from',
] as const;

export type StandardField = (typeof STANDARD_FIELDS)[number];

export interface FieldDef {
  key: StandardField;
  /** Bosnian label shown in the mapping UI. */
  label: string;
  /** Short help text. */
  hint: string;
  type: 'text' | 'number' | 'percent' | 'money' | 'date';
  aliases: readonly string[];
}

export const FIELD_DEFS: readonly FieldDef[] = [
  {
    key: 'supplier_sku',
    label: 'Šifra dobavljača',
    hint: 'Kataloška šifra pod kojom dobavljač vodi artikal.',
    type: 'text',
    aliases: [
      'sifra', 'šifra', 'sifraartikla', 'šifraartikla', 'sifraart', 'sif',
      'katbroj', 'kataloskibroj', 'kataloški broj', 'katalog', 'katbr',
      'code', 'sku', 'itemcode', 'artikelnr', 'artno', 'productcode',
      'sifradobavljaca', 'dobavljacsifra', 'ident', 'idroba', 'barkod sifra',
      'partnumber', 'partno', 'ref', 'referenca',
    ],
  },
  {
    key: 'name',
    label: 'Naziv proizvoda',
    hint: 'Opisni naziv artikla iz cjenovnika.',
    type: 'text',
    aliases: [
      'naziv', 'nazivartikla', 'nazivproizvoda', 'nazivrobe', 'artikal', 'artikl',
      'proizvod', 'roba', 'opis', 'opisartikla', 'opisrobe', 'imeartikla', 'ime',
      'name', 'productname', 'description', 'itemname', 'item', 'product',
      'bezeichnung', 'artikelname',
    ],
  },
  {
    key: 'brand',
    label: 'Brend',
    hint: 'Marka ili proizvođač.',
    type: 'text',
    aliases: [
      'brend', 'brand', 'marka', 'proizvodjac', 'proizvođač', 'proizvodac',
      'manufacturer', 'make', 'robnamarka', 'hersteller', 'dobavljacbrend',
    ],
  },
  {
    key: 'ean',
    label: 'EAN / barkod',
    hint: 'EAN-8/12/13/14 barkod. Kontrolna cifra se provjerava.',
    type: 'text',
    aliases: [
      'ean', 'ean13', 'ean8', 'barkod', 'barcode', 'gtin', 'upc', 'bar kod',
      'eankod', 'sifrabarkod',
    ],
  },
  {
    key: 'mpn',
    label: 'Kataloški broj proizvođača',
    hint: 'Oznaka proizvođača (MPN). Najpouzdaniji način poklapanja poslije EAN-a.',
    type: 'text',
    aliases: [
      'mpn', 'kataloskibrojproizvodjaca', 'brojproizvodjaca', 'oznakaproizvodjaca',
      'manufacturerpartnumber', 'manufacturercode', 'mfrpn', 'mfgpartno',
      'tvornickibroj', 'fabrickibroj', 'oem', 'oemcode', 'artikelnummer',
    ],
  },
  {
    key: 'category',
    label: 'Kategorija',
    hint: 'Grupa artikala, npr. "PPR fitinzi".',
    type: 'text',
    aliases: [
      'kategorija', 'grupa', 'grupaartikala', 'podgrupa', 'category', 'group',
      'klasa', 'vrsta', 'tipartikla', 'odjel', 'odjeljenje', 'segment',
    ],
  },
  {
    key: 'unit',
    label: 'Jedinica mjere',
    hint: 'kom, m, kg, l, pak…',
    type: 'text',
    aliases: [
      'jm', 'jmj', 'jedinicamjere', 'jedinicamere', 'jedinica', 'mjera', 'mera',
      'unit', 'uom', 'measure', 'unitofmeasure', 'einheit', 'me',
    ],
  },
  {
    key: 'pack_qty',
    label: 'Količina u pakovanju',
    hint: 'Koliko osnovnih jedinica sadrži jedna stavka (npr. cijev od 4 m → 4).',
    type: 'number',
    aliases: [
      'pakovanje', 'pakiranje', 'kolicinaupakovanju', 'količinaupakovanju',
      'kolicinapak', 'pak', 'kompak', 'komuupakovanju', 'transportnopakovanje',
      'packqty', 'packsize', 'packagequantity', 'qtyperpack', 'unitsperpack',
      'vpk', 'kolicina', 'količina', 'sadrzaj', 'sadržaj', 'duzina', 'dužina',
    ],
  },
  {
    key: 'net_price',
    label: 'Neto cijena (bez PDV-a)',
    hint: 'Nabavna ili veleprodajna cijena bez PDV-a.',
    type: 'money',
    aliases: [
      'cijena', 'cena', 'netocijena', 'netocena', 'cijenabezpdv', 'cenabezpdv',
      'nabavnacijena', 'nabavnacena', 'veleprodajnacijena', 'veleprodajnacena',
      'vpc', 'vpcijena', 'vp', 'netto', 'neto', 'netprice', 'price', 'unitprice',
      'cijenakom', 'cenakom', 'cijenajm', 'osnovica', 'preis', 'einzelpreis',
      'cijenaeur', 'cijenakm', 'listprice', 'cjenovnik',
    ],
  },
  {
    key: 'gross_price',
    label: 'Bruto cijena (sa PDV-om)',
    hint: 'Cijena koja već sadrži PDV (npr. MPC).',
    type: 'money',
    aliases: [
      'mpc', 'mpcijena', 'maloprodajnacijena', 'maloprodajnacena',
      'cijenasapdv', 'cenasapdv', 'brutocijena', 'brutocena', 'bruto',
      'grossprice', 'priceinclvat', 'retailprice', 'pricewithvat', 'ukupnosapdv',
    ],
  },
  {
    key: 'vat_rate',
    label: 'Stopa PDV-a (%)',
    hint: 'U BiH je najčešće 17.',
    type: 'percent',
    aliases: [
      'pdv', 'pdvstopa', 'stopapdv', 'pdvproc', 'porez', 'poreznastopa',
      'vat', 'vatrate', 'tax', 'taxrate', 'mwst', 'pdv%',
    ],
  },
  {
    key: 'discount_pct',
    label: 'Rabat (%)',
    hint: 'Ugovoreni popust dobavljača.',
    type: 'percent',
    aliases: [
      'rabat', 'rabatproc', 'popust', 'popustproc', 'diskont', 'skonto',
      'discount', 'discountpct', 'rebate', 'rabatt', 'odobrenirabat',
    ],
  },
  {
    key: 'currency',
    label: 'Valuta',
    hint: 'BAM, EUR, HRK, RSD…',
    type: 'text',
    aliases: ['valuta', 'currency', 'vrstavalute', 'devizna', 'waehrung', 'val'],
  },
  {
    key: 'stock',
    label: 'Stanje / zaliha',
    hint: 'Raspoloživa količina kod dobavljača.',
    type: 'number',
    aliases: [
      'stanje', 'zaliha', 'zalihe', 'raspolozivo', 'raspoloživo', 'nastanju',
      'lager', 'stock', 'qtyinstock', 'available', 'availability', 'bestand',
      'stanjeskladista', 'skladiste',
    ],
  },
  {
    key: 'valid_from',
    label: 'Vrijedi od',
    hint: 'Datum od kojeg cjenovnik važi.',
    type: 'date',
    aliases: [
      'vrijediod', 'vaziod', 'važiod', 'datum', 'datumcjenovnika', 'datumvazenja',
      'validfrom', 'datefrom', 'effectivedate', 'pricedate', 'gueltigab',
    ],
  },
];

export const FIELD_BY_KEY: Record<StandardField, FieldDef> = Object.fromEntries(
  FIELD_DEFS.map((f) => [f.key, f]),
) as Record<StandardField, FieldDef>;

/** Reduce a raw header cell to its comparison key. */
export function normalizeHeader(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return transliterate(String(raw))
    .toLowerCase()
    .replace(/[^a-z0-9%]+/g, '')
    .trim();
}

const ALIAS_LOOKUP: Map<string, StandardField> = (() => {
  const map = new Map<string, StandardField>();
  for (const field of FIELD_DEFS) {
    map.set(normalizeHeader(field.label), field.key);
    map.set(normalizeHeader(field.key), field.key);
    for (const alias of field.aliases) {
      const key = normalizeHeader(alias);
      // First definition wins: earlier fields in FIELD_DEFS are more specific.
      if (key && !map.has(key)) map.set(key, field.key);
    }
  }
  return map;
})();

export interface HeaderSuggestion {
  /** Zero-based column index in the source file. */
  columnIndex: number;
  header: string;
  field: StandardField | null;
  /** 'exact' when an alias matched outright, 'partial' for substring matches. */
  quality: 'exact' | 'partial' | 'none';
}

/**
 * Suggest a mapping for every column header.
 *
 * Exact alias hits win. Otherwise we look for an alias contained in the header
 * (or vice-versa) — this catches "Cijena bez PDV-a (KM)" -> net_price. Each
 * field is proposed at most once; the first (left-most) column wins, which
 * matches how these files are laid out in practice.
 */
export function suggestMapping(headers: readonly string[]): HeaderSuggestion[] {
  const used = new Set<StandardField>();
  const suggestions: HeaderSuggestion[] = headers.map((header, columnIndex) => ({
    columnIndex,
    header,
    field: null as StandardField | null,
    quality: 'none' as const,
  }));

  // Pass 1: exact alias hits.
  suggestions.forEach((suggestion) => {
    const key = normalizeHeader(suggestion.header);
    if (!key) return;
    const field = ALIAS_LOOKUP.get(key);
    if (field && !used.has(field)) {
      suggestion.field = field;
      (suggestion as { quality: HeaderSuggestion['quality'] }).quality = 'exact';
      used.add(field);
    }
  });

  // Pass 2: substring hits, longest alias first so "nabavnacijena" beats "cijena".
  const sortedAliases = [...ALIAS_LOOKUP.entries()].sort((a, b) => b[0].length - a[0].length);
  suggestions.forEach((suggestion) => {
    if (suggestion.field !== null) return;
    const key = normalizeHeader(suggestion.header);
    if (key.length < 3) return;
    for (const [alias, field] of sortedAliases) {
      if (alias.length < 3 || used.has(field)) continue;
      if (key.includes(alias)) {
        suggestion.field = field;
        (suggestion as { quality: HeaderSuggestion['quality'] }).quality = 'partial';
        used.add(field);
        return;
      }
    }
  });

  return suggestions;
}

/** A price column is required: either net or gross must be mapped. */
export function validateMappingCompleteness(mapping: Partial<Record<StandardField, number>>): string[] {
  const errors: string[] = [];
  if (mapping.name === undefined) {
    errors.push('Kolona "Naziv proizvoda" je obavezna.');
  }
  if (mapping.net_price === undefined && mapping.gross_price === undefined) {
    errors.push('Mapirajte barem jednu cijenu — neto (bez PDV-a) ili bruto (sa PDV-om).');
  }
  return errors;
}
