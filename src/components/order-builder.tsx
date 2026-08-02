'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createPurchaseOrdersAction } from '@/app/actions/orders';
import { ActionForm } from '@/components/action-form';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Field,
  Input,
  Select,
  Td,
  TableWrap,
  Textarea,
  Th,
} from '@/components/ui';
import { bs } from '@/i18n';
import { dec, formatMoney } from '@/lib/money';

export interface OrderCandidateOffer {
  supplierId: string;
  supplierName: string;
  unitCost: string;
  isCheapest: boolean;
  stockQty: string | null;
}

export interface OrderCandidate {
  masterProductId: string;
  productName: string;
  internalSku: string | null;
  baseUnit: string;
  category: string | null;
  offers: OrderCandidateOffer[];
}

interface BasketEntry {
  quantity: string;
  preferredSupplierId: string;
}

export function OrderBuilder({
  products,
  baseCurrency,
  categories,
  search,
  category,
}: {
  products: OrderCandidate[];
  baseCurrency: string;
  categories: string[];
  search: string;
  category: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [basket, setBasket] = useState<Record<string, BasketEntry>>({});

  function setEntry(productId: string, patch: Partial<BasketEntry>) {
    setBasket((current) => {
      const existing = current[productId] ?? { quantity: '', preferredSupplierId: '' };
      const next = { ...existing, ...patch };
      if (next.quantity.trim() === '' || Number(next.quantity.replace(',', '.')) <= 0) {
        const copy = { ...current };
        delete copy[productId];
        // Keep an explicit supplier choice even while the quantity is empty.
        if (next.preferredSupplierId) copy[productId] = { ...next, quantity: '' };
        return copy;
      }
      return { ...current, [productId]: next };
    });
  }

  /**
   * Preview totals, grouped by the supplier that would actually receive the
   * order. Uses the same "cheapest unless overridden" rule as the server, so
   * what the user sees here is what gets written.
   */
  const preview = useMemo(() => {
    const bySupplier = new Map<string, { supplierName: string; net: ReturnType<typeof dec>; lines: number }>();
    let grandNet = dec(0);
    let lineCount = 0;

    for (const product of products) {
      const entry = basket[product.masterProductId];
      const quantityRaw = entry?.quantity.replace(',', '.') ?? '';
      if (!quantityRaw || Number(quantityRaw) <= 0) continue;

      const cheapest = product.offers.reduce<OrderCandidateOffer | null>(
        (best, offer) => (best === null || dec(offer.unitCost).lessThan(dec(best.unitCost)) ? offer : best),
        null,
      );
      const chosen = entry?.preferredSupplierId
        ? (product.offers.find((offer) => offer.supplierId === entry.preferredSupplierId) ?? cheapest)
        : cheapest;
      if (!chosen) continue;

      const net = dec(chosen.unitCost).times(dec(quantityRaw));
      grandNet = grandNet.plus(net);
      lineCount++;

      const bucket = bySupplier.get(chosen.supplierId) ?? {
        supplierName: chosen.supplierName,
        net: dec(0),
        lines: 0,
      };
      bucket.net = bucket.net.plus(net);
      bucket.lines++;
      bySupplier.set(chosen.supplierId, bucket);
    }

    return { bySupplier: [...bySupplier.entries()], grandNet, lineCount };
  }, [basket, products]);

  const basketJson = useMemo(
    () =>
      JSON.stringify(
        Object.entries(basket)
          .filter(([, entry]) => entry.quantity.trim() !== '' && Number(entry.quantity.replace(',', '.')) > 0)
          .map(([masterProductId, entry]) => ({
            masterProductId,
            quantity: entry.quantity.replace(',', '.'),
            preferredSupplierId: entry.preferredSupplierId || null,
          })),
      ),
    [basket],
  );

  function runFilter(formData: FormData) {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ['q', 'kategorija'] as const) {
      const value = String(formData.get(key) ?? '').trim();
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(`/narudzbenice/nova?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardBody>
          <form action={runFilter} className="flex flex-wrap items-end gap-3">
            <Field label={bs.common.search} htmlFor="q">
              <Input id="q" name="q" type="search" defaultValue={search} placeholder="Naziv ili šifra" />
            </Field>
            <Field label={bs.comparison.filterCategory} htmlFor="kategorija">
              <Select id="kategorija" name="kategorija" defaultValue={category}>
                <option value="">{bs.common.all}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Button type="submit" variant="secondary">
              {bs.common.filter}
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card title={bs.orders.selectProducts} description={bs.orders.autoCheapest}>
        {products.length === 0 ? (
          <EmptyState
            title="Nema proizvoda sa potvrđenim ponudama"
            description="Uvezite cjenovnik i potvrdite poklapanja da bi proizvod mogao ući u narudžbenicu."
          />
        ) : (
          <TableWrap caption={bs.orders.selectProducts}>
            <thead>
              <tr>
                <Th>{bs.comparison.product}</Th>
                <Th>{bs.orders.supplier}</Th>
                <Th numeric>{bs.orders.unitCost}</Th>
                <Th numeric>{bs.orders.quantity}</Th>
                <Th numeric>{bs.orders.lineTotal}</Th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const entry = basket[product.masterProductId];
                const cheapest = product.offers.reduce<OrderCandidateOffer | null>(
                  (best, offer) => (best === null || dec(offer.unitCost).lessThan(dec(best.unitCost)) ? offer : best),
                  null,
                );
                const chosen = entry?.preferredSupplierId
                  ? (product.offers.find((offer) => offer.supplierId === entry.preferredSupplierId) ?? cheapest)
                  : cheapest;
                const quantityRaw = entry?.quantity.replace(',', '.') ?? '';
                const lineNet =
                  chosen && quantityRaw && Number(quantityRaw) > 0
                    ? dec(chosen.unitCost).times(dec(quantityRaw))
                    : null;
                const overridden = Boolean(chosen && cheapest && chosen.supplierId !== cheapest.supplierId);

                return (
                  <tr key={product.masterProductId}>
                    <Td>
                      <span className="font-medium text-ink-900">{product.productName}</span>
                      <span className="block text-xs text-ink-500">
                        {product.internalSku ? `${product.internalSku} · ` : ''}
                        {product.baseUnit}
                      </span>
                    </Td>
                    <Td>
                      <Select
                        aria-label={`${bs.orders.supplier} za ${product.productName}`}
                        value={entry?.preferredSupplierId ?? ''}
                        onChange={(event) =>
                          setEntry(product.masterProductId, { preferredSupplierId: event.target.value })
                        }
                        className="min-w-45"
                      >
                        <option value="">
                          {bs.orders.autoCheapest}
                          {cheapest ? ` — ${cheapest.supplierName}` : ''}
                        </option>
                        {product.offers.map((offer) => (
                          <option key={offer.supplierId} value={offer.supplierId}>
                            {offer.supplierName} — {formatMoney(offer.unitCost, undefined, 4)}
                          </option>
                        ))}
                      </Select>
                      {overridden ? (
                        <Badge tone="warn" className="mt-1">
                          {bs.orders.overriddenBadge}
                        </Badge>
                      ) : null}
                      {chosen?.stockQty !== null && chosen?.stockQty !== undefined ? (
                        <span className="block text-xs text-ink-500">
                          {bs.comparison.stock}: {chosen.stockQty}
                        </span>
                      ) : null}
                    </Td>
                    <Td numeric>{chosen ? formatMoney(chosen.unitCost, undefined, 4) : '—'}</Td>
                    <Td numeric>
                      <Input
                        aria-label={`${bs.orders.quantity} za ${product.productName}`}
                        inputMode="decimal"
                        value={entry?.quantity ?? ''}
                        onChange={(event) => setEntry(product.masterProductId, { quantity: event.target.value })}
                        className="w-25 text-right"
                        placeholder="0"
                      />
                    </Td>
                    <Td numeric>{lineNet ? formatMoney(lineNet) : <span className="text-ink-400">—</span>}</Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>

      <Card title="Sažetak" description="Kreira se po jedan nacrt narudžbenice za svakog dobavljača.">
        <CardBody className="flex flex-col gap-3">
          {preview.lineCount === 0 ? (
            <p className="text-sm text-ink-500">Unesite količinu za barem jedan proizvod.</p>
          ) : (
            <>
              <ul className="flex flex-col gap-1 text-sm">
                {preview.bySupplier.map(([supplierId, bucket]) => (
                  <li key={supplierId} className="flex justify-between border-b border-ink-100 py-1">
                    <span>
                      {bucket.supplierName}{' '}
                      <span className="text-ink-500">
                        ({bucket.lines} {bucket.lines === 1 ? 'stavka' : 'stavki'})
                      </span>
                    </span>
                    <span className="num font-medium">{formatMoney(bucket.net, baseCurrency)}</span>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between text-sm font-semibold">
                <span>
                  {bs.common.total} ({bs.orders.totalNet})
                </span>
                <span className="num">{formatMoney(preview.grandNet, baseCurrency)}</span>
              </p>
            </>
          )}

          <ActionForm action={createPurchaseOrdersAction} submitLabel={bs.orders.create}>
            <input type="hidden" name="basket" value={basketJson} />
            <Field label={`${bs.orders.notes} (${bs.common.optional})`} htmlFor="notes">
              <Textarea id="notes" name="notes" maxLength={2000} placeholder="Npr. rok isporuke, mjesto isporuke…" />
            </Field>
            <Alert tone="info">{bs.orders.noEmailNotice}</Alert>
          </ActionForm>
        </CardBody>
      </Card>
    </div>
  );
}
