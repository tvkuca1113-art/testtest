/**
 * Demo catalogue for three fictional suppliers of plumbing and heating material.
 *
 * The inconsistencies are DELIBERATE — this is the fixture that proves the
 * matching engine and the effective-cost formula do their job:
 *
 *   - the same PPR pipe written three different ways;
 *   - supplier A prices per piece (a 4 m pipe), B prices per metre;
 *   - supplier B quotes gross prices in EUR, A and C quote net in BAM;
 *   - different package quantities for the same article;
 *   - one duplicate SKU inside supplier C's file;
 *   - one product with no EAN anywhere;
 *   - one product where supplier C states the wrong unit;
 *   - one large price increase between C's first and second price list.
 */

export interface SampleProduct {
  /** Stable key used to line the three suppliers up in the seed script. */
  key: string;
  category: string;
  /** Canonical name for the demo master catalogue. */
  canonicalName: string;
  brand: string | null;
  baseUnit: string;
  /** EAN-13 with a valid check digit, or null to exercise the "no EAN" path. */
  ean: string | null;
  /** Retail selling price used to make the margin screens meaningful. */
  salePriceGross: string;
  targetMarginPct: string;
}

export const SAMPLE_PRODUCTS: SampleProduct[] = [
  { key: 'ppr20', category: 'PPR cijevi', canonicalName: 'PPR cijev 20x3.4 PN20', brand: 'Pestan', baseUnit: 'm', ean: '3831110000015', salePriceGross: '4.20', targetMarginPct: '25' },
  { key: 'ppr25', category: 'PPR cijevi', canonicalName: 'PPR cijev 25x4.2 PN20', brand: 'Pestan', baseUnit: 'm', ean: '3831110000022', salePriceGross: '6.10', targetMarginPct: '25' },
  { key: 'ppr32', category: 'PPR cijevi', canonicalName: 'PPR cijev 32x5.4 PN20', brand: 'Pestan', baseUnit: 'm', ean: '3831110000039', salePriceGross: '9.90', targetMarginPct: '25' },
  { key: 'koljeno20', category: 'PPR fitinzi', canonicalName: 'PPR koljeno 20 90 stepeni', brand: 'Pestan', baseUnit: 'kom', ean: '3831110000046', salePriceGross: '1.10', targetMarginPct: '30' },
  { key: 'koljeno25', category: 'PPR fitinzi', canonicalName: 'PPR koljeno 25 90 stepeni', brand: 'Pestan', baseUnit: 'kom', ean: '3831110000053', salePriceGross: '1.60', targetMarginPct: '30' },
  { key: 'tkomad20', category: 'PPR fitinzi', canonicalName: 'PPR T-komad 20', brand: 'Pestan', baseUnit: 'kom', ean: '3831110000060', salePriceGross: '1.30', targetMarginPct: '30' },
  { key: 'mufa20', category: 'PPR fitinzi', canonicalName: 'PPR mufa 20', brand: 'Pestan', baseUnit: 'kom', ean: '3831110000077', salePriceGross: '0.85', targetMarginPct: '30' },
  // Deliberately no EAN anywhere for this one.
  { key: 'holender20', category: 'PPR fitinzi', canonicalName: 'PPR holender 20x1/2 unutrasnji navoj', brand: 'Pestan', baseUnit: 'kom', ean: null, salePriceGross: '3.40', targetMarginPct: '30' },
  { key: 'ventil12', category: 'Ventili', canonicalName: 'Kuglicni ventil 1/2 mesing', brand: 'Itap', baseUnit: 'kom', ean: '8012345000018', salePriceGross: '9.50', targetMarginPct: '28' },
  { key: 'ventil34', category: 'Ventili', canonicalName: 'Kuglicni ventil 3/4 mesing', brand: 'Itap', baseUnit: 'kom', ean: '8012345000025', salePriceGross: '13.90', targetMarginPct: '28' },
  { key: 'ventil1', category: 'Ventili', canonicalName: 'Kuglicni ventil 1 mesing', brand: 'Itap', baseUnit: 'kom', ean: '8012345000032', salePriceGross: '19.90', targetMarginPct: '28' },
  { key: 'nepovratni12', category: 'Ventili', canonicalName: 'Nepovratni ventil 1/2', brand: 'Itap', baseUnit: 'kom', ean: '8012345000049', salePriceGross: '11.50', targetMarginPct: '28' },
  { key: 'pumpaGrundfos', category: 'Pumpe', canonicalName: 'Cirkulaciona pumpa UPS 25-60 180', brand: 'Grundfos', baseUnit: 'kom', ean: '5700831000012', salePriceGross: '289.00', targetMarginPct: '20' },
  { key: 'pumpaWilo', category: 'Pumpe', canonicalName: 'Cirkulaciona pumpa Star-RS 25/6', brand: 'Wilo', baseUnit: 'kom', ean: '4048482000019', salePriceGross: '245.00', targetMarginPct: '20' },
  { key: 'termostatD', category: 'Regulacija', canonicalName: 'Sobni termostat digitalni programabilni', brand: 'Salus', baseUnit: 'kom', ean: '5901947000014', salePriceGross: '89.00', targetMarginPct: '30' },
  { key: 'termostatA', category: 'Regulacija', canonicalName: 'Sobni termostat analogni', brand: 'Salus', baseUnit: 'kom', ean: '5901947000021', salePriceGross: '42.00', targetMarginPct: '30' },
  { key: 'bojlerPlin', category: 'Bojleri', canonicalName: 'Plinski kombi bojler 24 kW', brand: 'Vaillant', baseUnit: 'kom', ean: '4024074000017', salePriceGross: '1890.00', targetMarginPct: '15' },
  { key: 'bojlerEl80', category: 'Bojleri', canonicalName: 'Elektricni bojler 80 l', brand: 'Gorenje', baseUnit: 'kom', ean: '3838942000013', salePriceGross: '349.00', targetMarginPct: '18' },
  { key: 'radAlu600', category: 'Radijatori', canonicalName: 'Aluminijski radijator clan 600 mm', brand: 'Global', baseUnit: 'kom', ean: '8032842000015', salePriceGross: '24.50', targetMarginPct: '25' },
  { key: 'radPanel', category: 'Radijatori', canonicalName: 'Panelni radijator 22/600/1000', brand: 'Vogel Noot', baseUnit: 'kom', ean: '9002424000010', salePriceGross: '215.00', targetMarginPct: '22' },
  { key: 'teflon', category: 'Pribor', canonicalName: 'Teflon traka 12mm x 12m', brand: null, baseUnit: 'kom', ean: '5901234000019', salePriceGross: '1.90', targetMarginPct: '40' },
  { key: 'kudelja', category: 'Pribor', canonicalName: 'Konopljina kudelja 80 g', brand: null, baseUnit: 'kom', ean: '5901234000026', salePriceGross: '4.60', targetMarginPct: '40' },
];

export interface SampleRow {
  /** Which SAMPLE_PRODUCTS entry this row is meant to be, for the seed script. */
  productKey: string;
  sku: string;
  name: string;
  unit: string;
  packQty: string;
  price: string;
  vat: string;
  discount: string;
  currency: string;
  stock: string;
  ean: string;
  brand: string;
  category: string;
}

/**
 * Supplier A — Termo Plus d.o.o.
 * CSV, semicolon-separated, Bosnian headers, NET prices in BAM.
 * Pipes are priced PER PIECE with a 4 m pack quantity.
 */
export const SUPPLIER_A_ROWS: SampleRow[] = [
  { productKey: 'ppr20', sku: 'TP-1001', name: 'PPR CIJEV 20x3.4 4M', unit: 'kom', packQty: '4', price: '8,40', vat: '17', discount: '10', currency: 'BAM', stock: '340', ean: '3831110000015', brand: 'Pestan', category: 'PPR cijevi' },
  { productKey: 'ppr25', sku: 'TP-1002', name: 'PPR CIJEV 25x4.2 4M', unit: 'kom', packQty: '4', price: '12,80', vat: '17', discount: '10', currency: 'BAM', stock: '210', ean: '3831110000022', brand: 'Pestan', category: 'PPR cijevi' },
  { productKey: 'ppr32', sku: 'TP-1003', name: 'PPR CIJEV 32x5.4 4M', unit: 'kom', packQty: '4', price: '21,60', vat: '17', discount: '10', currency: 'BAM', stock: '120', ean: '3831110000039', brand: 'Pestan', category: 'PPR cijevi' },
  { productKey: 'koljeno20', sku: 'TP-2001', name: 'PPR KOLJENO 20 90°', unit: 'kom', packQty: '1', price: '0,62', vat: '17', discount: '10', currency: 'BAM', stock: '1500', ean: '3831110000046', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'koljeno25', sku: 'TP-2002', name: 'PPR KOLJENO 25 90°', unit: 'kom', packQty: '1', price: '0,94', vat: '17', discount: '10', currency: 'BAM', stock: '900', ean: '3831110000053', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'tkomad20', sku: 'TP-2003', name: 'PPR T KOMAD 20', unit: 'kom', packQty: '1', price: '0,75', vat: '17', discount: '10', currency: 'BAM', stock: '1100', ean: '3831110000060', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'mufa20', sku: 'TP-2004', name: 'PPR MUFA 20', unit: 'kom', packQty: '1', price: '0,48', vat: '17', discount: '10', currency: 'BAM', stock: '2000', ean: '3831110000077', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'holender20', sku: 'TP-2005', name: 'PPR HOLENDER 20x1/2 UN', unit: 'kom', packQty: '1', price: '1,95', vat: '17', discount: '10', currency: 'BAM', stock: '450', ean: '', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'ventil12', sku: 'TP-3001', name: 'KUGLICNI VENTIL 1/2 MS', unit: 'kom', packQty: '1', price: '5,80', vat: '17', discount: '12', currency: 'BAM', stock: '260', ean: '8012345000018', brand: 'Itap', category: 'Ventili' },
  { productKey: 'ventil34', sku: 'TP-3002', name: 'KUGLICNI VENTIL 3/4 MS', unit: 'kom', packQty: '1', price: '8,40', vat: '17', discount: '12', currency: 'BAM', stock: '180', ean: '8012345000025', brand: 'Itap', category: 'Ventili' },
  { productKey: 'ventil1', sku: 'TP-3003', name: 'KUGLICNI VENTIL 1 MS', unit: 'kom', packQty: '1', price: '12,10', vat: '17', discount: '12', currency: 'BAM', stock: '95', ean: '8012345000032', brand: 'Itap', category: 'Ventili' },
  { productKey: 'nepovratni12', sku: 'TP-3004', name: 'NEPOVRATNI VENTIL 1/2', unit: 'kom', packQty: '1', price: '7,20', vat: '17', discount: '12', currency: 'BAM', stock: '140', ean: '8012345000049', brand: 'Itap', category: 'Ventili' },
  { productKey: 'pumpaGrundfos', sku: 'TP-4001', name: 'CIRK. PUMPA GRUNDFOS UPS 25-60 180', unit: 'kom', packQty: '1', price: '198,00', vat: '17', discount: '8', currency: 'BAM', stock: '18', ean: '5700831000012', brand: 'Grundfos', category: 'Pumpe' },
  { productKey: 'pumpaWilo', sku: 'TP-4002', name: 'CIRK. PUMPA WILO STAR-RS 25/6', unit: 'kom', packQty: '1', price: '172,00', vat: '17', discount: '8', currency: 'BAM', stock: '22', ean: '4048482000019', brand: 'Wilo', category: 'Pumpe' },
  { productKey: 'termostatD', sku: 'TP-5001', name: 'SOBNI TERMOSTAT DIGITALNI PROGRAMABILNI', unit: 'kom', packQty: '1', price: '54,00', vat: '17', discount: '10', currency: 'BAM', stock: '40', ean: '5901947000014', brand: 'Salus', category: 'Regulacija' },
  { productKey: 'termostatA', sku: 'TP-5002', name: 'SOBNI TERMOSTAT ANALOGNI', unit: 'kom', packQty: '1', price: '25,00', vat: '17', discount: '10', currency: 'BAM', stock: '60', ean: '5901947000021', brand: 'Salus', category: 'Regulacija' },
  { productKey: 'bojlerPlin', sku: 'TP-6001', name: 'PLINSKI KOMBI BOJLER VAILLANT 24KW', unit: 'kom', packQty: '1', price: '1420,00', vat: '17', discount: '5', currency: 'BAM', stock: '6', ean: '4024074000017', brand: 'Vaillant', category: 'Bojleri' },
  { productKey: 'bojlerEl80', sku: 'TP-6002', name: 'EL. BOJLER GORENJE 80L', unit: 'kom', packQty: '1', price: '245,00', vat: '17', discount: '5', currency: 'BAM', stock: '14', ean: '3838942000013', brand: 'Gorenje', category: 'Bojleri' },
  { productKey: 'radAlu600', sku: 'TP-7001', name: 'ALU RADIJATOR CLAN 600', unit: 'kom', packQty: '1', price: '15,80', vat: '17', discount: '10', currency: 'BAM', stock: '500', ean: '8032842000015', brand: 'Global', category: 'Radijatori' },
  { productKey: 'radPanel', sku: 'TP-7002', name: 'PANELNI RADIJATOR 22/600/1000', unit: 'kom', packQty: '1', price: '148,00', vat: '17', discount: '10', currency: 'BAM', stock: '25', ean: '9002424000010', brand: 'Vogel Noot', category: 'Radijatori' },
  { productKey: 'teflon', sku: 'TP-8001', name: 'TEFLON TRAKA 12mm x 12m', unit: 'kom', packQty: '1', price: '0,95', vat: '17', discount: '15', currency: 'BAM', stock: '800', ean: '5901234000019', brand: '', category: 'Pribor' },
  { productKey: 'kudelja', sku: 'TP-8002', name: 'KONOPLJINA KUDELJA 80g', unit: 'kom', packQty: '1', price: '2,60', vat: '17', discount: '15', currency: 'BAM', stock: '300', ean: '5901234000026', brand: '', category: 'Pribor' },
];

/**
 * Supplier B — Instal Trade d.o.o.
 * XLSX, Croatian headers, GROSS prices (VAT included) in EUR.
 * Pipes priced PER METRE — the exact case the effective-cost formula exists for.
 */
export const SUPPLIER_B_ROWS: SampleRow[] = [
  { productKey: 'ppr20', sku: 'IT-PPR-020', name: 'Cijev PPR Ø20 PN20, komad 4 m', unit: 'm', packQty: '1', price: '1,29', vat: '17', discount: '18', currency: 'EUR', stock: '1200', ean: '3831110000015', brand: 'Pestan', category: 'PPR cijevi' },
  { productKey: 'ppr25', sku: 'IT-PPR-025', name: 'Cijev PPR Ø25 PN20, komad 4 m', unit: 'm', packQty: '1', price: '1,95', vat: '17', discount: '18', currency: 'EUR', stock: '860', ean: '3831110000022', brand: 'Pestan', category: 'PPR cijevi' },
  { productKey: 'ppr32', sku: 'IT-PPR-032', name: 'Cijev PPR Ø32 PN20, komad 4 m', unit: 'm', packQty: '1', price: '3,35', vat: '17', discount: '18', currency: 'EUR', stock: '400', ean: '3831110000039', brand: 'Pestan', category: 'PPR cijevi' },
  { productKey: 'koljeno20', sku: 'IT-FIT-020K', name: 'Koljeno PPR Ø20 90°', unit: 'kom', packQty: '1', price: '0,41', vat: '17', discount: '18', currency: 'EUR', stock: '2600', ean: '3831110000046', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'koljeno25', sku: 'IT-FIT-025K', name: 'Koljeno PPR Ø25 90°', unit: 'kom', packQty: '1', price: '0,58', vat: '17', discount: '18', currency: 'EUR', stock: '1400', ean: '3831110000053', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'tkomad20', sku: 'IT-FIT-020T', name: 'T-komad PPR Ø20', unit: 'kom', packQty: '1', price: '0,47', vat: '17', discount: '18', currency: 'EUR', stock: '1800', ean: '3831110000060', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'mufa20', sku: 'IT-FIT-020M', name: 'Mufa PPR Ø20', unit: 'kom', packQty: '1', price: '0,29', vat: '17', discount: '18', currency: 'EUR', stock: '3000', ean: '3831110000077', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'holender20', sku: 'IT-FIT-020H', name: 'Holender PPR Ø20 x 1/2" UN', unit: 'kom', packQty: '1', price: '1,22', vat: '17', discount: '18', currency: 'EUR', stock: '620', ean: '', brand: 'Pestan', category: 'PPR fitinzi' },
  { productKey: 'ventil12', sku: 'IT-VNT-012', name: 'Ventil kuglični 1/2" mesing', unit: 'kom', packQty: '1', price: '3,55', vat: '17', discount: '18', currency: 'EUR', stock: '400', ean: '8012345000018', brand: 'Itap', category: 'Ventili' },
  { productKey: 'ventil34', sku: 'IT-VNT-034', name: 'Ventil kuglični 3/4" mesing', unit: 'kom', packQty: '1', price: '5,20', vat: '17', discount: '18', currency: 'EUR', stock: '260', ean: '8012345000025', brand: 'Itap', category: 'Ventili' },
  { productKey: 'ventil1', sku: 'IT-VNT-100', name: 'Ventil kuglični 1" mesing', unit: 'kom', packQty: '1', price: '7,60', vat: '17', discount: '18', currency: 'EUR', stock: '130', ean: '8012345000032', brand: 'Itap', category: 'Ventili' },
  { productKey: 'pumpaGrundfos', sku: 'IT-PMP-2560', name: 'Pumpa cirkulacijska Grundfos UPS 25-60 180 mm', unit: 'kom', packQty: '1', price: '119,00', vat: '17', discount: '18', currency: 'EUR', stock: '9', ean: '5700831000012', brand: 'Grundfos', category: 'Pumpe' },
  { productKey: 'pumpaWilo', sku: 'IT-PMP-WSR', name: 'Pumpa cirkulacijska Wilo Star RS 25/6', unit: 'kom', packQty: '1', price: '108,00', vat: '17', discount: '18', currency: 'EUR', stock: '11', ean: '4048482000019', brand: 'Wilo', category: 'Pumpe' },
  { productKey: 'termostatD', sku: 'IT-TRM-DIG', name: 'Termostat sobni digitalni, programabilni', unit: 'kom', packQty: '1', price: '33,50', vat: '17', discount: '18', currency: 'EUR', stock: '25', ean: '5901947000014', brand: 'Salus', category: 'Regulacija' },
  { productKey: 'bojlerEl80', sku: 'IT-BOJ-080', name: 'Bojler električni 80 litara', unit: 'kom', packQty: '1', price: '158,00', vat: '17', discount: '18', currency: 'EUR', stock: '8', ean: '3838942000013', brand: 'Gorenje', category: 'Bojleri' },
  { productKey: 'radAlu600', sku: 'IT-RAD-A600', name: 'Radijator aluminijski, članak 600 mm', unit: 'kom', packQty: '1', price: '10,40', vat: '17', discount: '18', currency: 'EUR', stock: '700', ean: '8032842000015', brand: 'Global', category: 'Radijatori' },
  { productKey: 'radPanel', sku: 'IT-RAD-P22', name: 'Radijator panelni 22/600/1000', unit: 'kom', packQty: '1', price: '95,00', vat: '17', discount: '18', currency: 'EUR', stock: '16', ean: '9002424000010', brand: 'Vogel Noot', category: 'Radijatori' },
  { productKey: 'teflon', sku: 'IT-PRB-TFL', name: 'Traka teflonska 12 mm x 12 m', unit: 'kom', packQty: '1', price: '0,62', vat: '17', discount: '18', currency: 'EUR', stock: '1200', ean: '5901234000019', brand: '', category: 'Pribor' },
  { productKey: 'kudelja', sku: 'IT-PRB-KUD', name: 'Kudelja konopljina 80 g', unit: 'kom', packQty: '1', price: '1,70', vat: '17', discount: '18', currency: 'EUR', stock: '450', ean: '5901234000026', brand: '', category: 'Pribor' },
];

/**
 * Supplier C — Balkan Instalacije.
 * XLSX, English headers, NET prices in BAM. Deliberately the messiest file:
 *   - "PPR pipe 20mm x 4m" — the third spelling of the same pipe;
 *   - row TP-C-2001 appears TWICE (duplicate SKU);
 *   - the 25 mm pipe is listed with unit "kom" and NO pack quantity, so the
 *     effective cost cannot be derived — the app must flag it;
 *   - several products are simply absent, exercising the "missing from the
 *     latest price list" alert.
 */
export const SUPPLIER_C_ROWS: SampleRow[] = [
  { productKey: 'ppr20', sku: 'BI-5001', name: 'PPR pipe 20mm x 4m', unit: 'kom', packQty: '4', price: '8.10', vat: '17', discount: '5', currency: 'BAM', stock: '95', ean: '3831110000015', brand: 'Pestan', category: 'Pipes' },
  // Wrong unit on purpose: priced per piece but declared "kom" with no pack qty.
  { productKey: 'ppr25', sku: 'BI-5002', name: 'PPR pipe 25mm x 4m', unit: 'kom', packQty: '', price: '13.20', vat: '17', discount: '5', currency: 'BAM', stock: '60', ean: '3831110000022', brand: 'Pestan', category: 'Pipes' },
  { productKey: 'koljeno20', sku: 'BI-6001', name: 'PPR elbow 20 90deg', unit: 'kom', packQty: '1', price: '0.59', vat: '17', discount: '5', currency: 'BAM', stock: '820', ean: '3831110000046', brand: 'Pestan', category: 'Fittings' },
  // Duplicate SKU — the second occurrence must be reported and skipped.
  { productKey: 'koljeno20', sku: 'BI-6001', name: 'PPR elbow 20 90deg (staro pakovanje)', unit: 'kom', packQty: '1', price: '0.64', vat: '17', discount: '5', currency: 'BAM', stock: '40', ean: '3831110000046', brand: 'Pestan', category: 'Fittings' },
  { productKey: 'tkomad20', sku: 'BI-6002', name: 'PPR tee 20', unit: 'kom', packQty: '1', price: '0.71', vat: '17', discount: '5', currency: 'BAM', stock: '640', ean: '3831110000060', brand: 'Pestan', category: 'Fittings' },
  { productKey: 'mufa20', sku: 'BI-6003', name: 'PPR socket 20', unit: 'kom', packQty: '1', price: '0.44', vat: '17', discount: '5', currency: 'BAM', stock: '1500', ean: '3831110000077', brand: 'Pestan', category: 'Fittings' },
  { productKey: 'ventil12', sku: 'BI-7001', name: 'Ball valve 1/2 brass', unit: 'kom', packQty: '1', price: '6.10', vat: '17', discount: '0', currency: 'BAM', stock: '150', ean: '8012345000018', brand: 'Itap', category: 'Valves' },
  { productKey: 'ventil34', sku: 'BI-7002', name: 'Ball valve 3/4 brass', unit: 'kom', packQty: '1', price: '8.90', vat: '17', discount: '0', currency: 'BAM', stock: '90', ean: '8012345000025', brand: 'Itap', category: 'Valves' },
  { productKey: 'nepovratni12', sku: 'BI-7003', name: 'Check valve 1/2', unit: 'kom', packQty: '1', price: '6.95', vat: '17', discount: '0', currency: 'BAM', stock: '70', ean: '8012345000049', brand: 'Itap', category: 'Valves' },
  { productKey: 'pumpaGrundfos', sku: 'BI-8001', name: 'Circulation pump Grundfos UPS 25-60 180', unit: 'kom', packQty: '1', price: '205.00', vat: '17', discount: '0', currency: 'BAM', stock: '4', ean: '5700831000012', brand: 'Grundfos', category: 'Pumps' },
  { productKey: 'termostatA', sku: 'BI-9001', name: 'Room thermostat analog', unit: 'kom', packQty: '1', price: '23.50', vat: '17', discount: '0', currency: 'BAM', stock: '35', ean: '5901947000021', brand: 'Salus', category: 'Controls' },
  { productKey: 'bojlerPlin', sku: 'BI-9500', name: 'Gas combi boiler Vaillant 24 kW', unit: 'kom', packQty: '1', price: '1465.00', vat: '17', discount: '0', currency: 'BAM', stock: '2', ean: '4024074000017', brand: 'Vaillant', category: 'Boilers' },
  { productKey: 'teflon', sku: 'BI-9900', name: 'PTFE tape 12mm 12m', unit: 'kom', packQty: '1', price: '1.05', vat: '17', discount: '0', currency: 'BAM', stock: '400', ean: '5901234000019', brand: '', category: 'Accessories' },
];

/**
 * Supplier C's SECOND price list, used to demonstrate re-import:
 *   - the saved column mapping and match rules are reused automatically;
 *   - the Grundfos pump jumps 38 % (the "unusually large change" alert);
 *   - the ball valve gets slightly cheaper;
 *   - the check valve disappears entirely (missing-product alert).
 */
export const SUPPLIER_C_UPDATED_ROWS: SampleRow[] = SUPPLIER_C_ROWS
  .filter((row) => row.sku !== 'BI-7003' && row.name !== 'PPR elbow 20 90deg (staro pakovanje)')
  .map((row) => {
    if (row.sku === 'BI-8001') return { ...row, price: '283.00', stock: '3' };
    if (row.sku === 'BI-7001') return { ...row, price: '5.75' };
    if (row.sku === 'BI-5001') return { ...row, price: '8.60' };
    return row;
  });

/** Column headers per supplier — deliberately different in every file. */
export const SUPPLIER_A_HEADERS = [
  'Šifra',
  'Naziv artikla',
  'JM',
  'Pakovanje',
  'Nabavna cijena',
  'PDV',
  'Rabat',
  'Valuta',
  'Stanje',
  'Barkod',
  'Proizvođač',
  'Grupa',
];

export const SUPPLIER_B_HEADERS = [
  'Kataloški broj',
  'Naziv proizvoda',
  'Jedinica mjere',
  'Pakiranje',
  'MPC',
  'PDV %',
  'Rabat %',
  'Valuta',
  'Zaliha',
  'EAN',
  'Robna marka',
  'Kategorija',
];

export const SUPPLIER_C_HEADERS = [
  'SKU',
  'Product name',
  'Unit',
  'Pack qty',
  'Net price',
  'VAT rate',
  'Discount',
  'Currency',
  'Stock',
  'EAN',
  'Brand',
  'Category',
];

export function rowToCells(row: SampleRow): (string | number)[] {
  return [
    row.sku,
    row.name,
    row.unit,
    row.packQty,
    row.price,
    row.vat,
    row.discount,
    row.currency,
    row.stock,
    row.ean,
    row.brand,
    row.category,
  ];
}

export const SUPPLIERS = [
  {
    name: 'Termo Plus d.o.o.',
    file: 'dobavljac-a-termo-plus.csv',
    format: 'csv' as const,
    headers: SUPPLIER_A_HEADERS,
    rows: SUPPLIER_A_ROWS,
    defaults: {
      default_currency: 'BAM',
      default_unit: 'kom',
      prices_include_vat: false,
      default_discount_pct: '0',
      additional_cost_pct: '0',
      additional_cost_abs: '0',
    },
  },
  {
    name: 'Instal Trade d.o.o.',
    file: 'dobavljac-b-instal-trade.xlsx',
    format: 'xlsx' as const,
    headers: SUPPLIER_B_HEADERS,
    rows: SUPPLIER_B_ROWS,
    defaults: {
      default_currency: 'EUR',
      default_unit: 'kom',
      // This supplier's price column is a VAT-inclusive retail price.
      prices_include_vat: true,
      default_discount_pct: '18',
      // 3 % handling/transport uplift agreed with this supplier.
      additional_cost_pct: '3',
      additional_cost_abs: '0',
    },
  },
  {
    name: 'Balkan Instalacije',
    file: 'dobavljac-c-balkan.xlsx',
    format: 'xlsx' as const,
    headers: SUPPLIER_C_HEADERS,
    rows: SUPPLIER_C_ROWS,
    defaults: {
      default_currency: 'BAM',
      default_unit: 'kom',
      prices_include_vat: false,
      default_discount_pct: '0',
      additional_cost_pct: '0',
      additional_cost_abs: '0',
    },
  },
];
