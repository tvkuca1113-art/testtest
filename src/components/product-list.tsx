'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createProductAction, deleteProductAction, updateProductAction } from '@/app/actions/products';
import { ActionForm } from '@/components/action-form';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Select,
  Td,
  TableWrap,
  Th,
} from '@/components/ui';
import { bs } from '@/i18n';
import { formatMoney } from '@/lib/money';
import type { MasterProductRow } from '@/lib/database.types';

export function ProductList({
  products,
  offerCounts,
  unitCodes,
  canDelete,
  total,
  page,
  pageSize,
  search,
  baseCurrency,
  defaultVatRate,
  defaultTargetMargin,
  atLimit,
}: {
  products: MasterProductRow[];
  offerCounts: Record<string, number>;
  unitCodes: string[];
  canDelete: boolean;
  total: number;
  page: number;
  pageSize: number;
  search: string;
  baseCurrency: string;
  defaultVatRate: string;
  defaultTargetMargin: string;
  atLimit: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function runSearch(formData: FormData) {
    const params = new URLSearchParams(searchParams.toString());
    const value = String(formData.get('q') ?? '').trim();
    if (value) params.set('q', value);
    else params.delete('q');
    params.delete('str');
    router.push(`/proizvodi?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <form action={runSearch} className="flex items-end gap-2">
            <Field label={bs.common.search} htmlFor="q">
              <Input id="q" name="q" type="search" defaultValue={search} placeholder="Naziv, šifra, brend, EAN" />
            </Field>
            <Button type="submit" variant="secondary">
              {bs.common.search}
            </Button>
          </form>
          {atLimit ? (
            <Alert tone="warn">Dostigli ste broj proizvoda dozvoljen paketom.</Alert>
          ) : (
            <Button onClick={() => setCreating((value) => !value)} variant={creating ? 'secondary' : 'primary'}>
              {creating ? bs.common.cancel : bs.products.add}
            </Button>
          )}
        </CardBody>
      </Card>

      {creating ? (
        <Card title={bs.products.add}>
          <CardBody>
            <ActionForm action={createProductAction}>
              <ProductFields
                unitCodes={unitCodes}
                defaultVatRate={defaultVatRate}
                defaultTargetMargin={defaultTargetMargin}
              />
            </ActionForm>
          </CardBody>
        </Card>
      ) : null}

      <Card title={bs.products.title}>
        {products.length === 0 ? (
          <EmptyState
            title="Nema proizvoda"
            description="Proizvodi nastaju iz uvoza cjenovnika ili ih možete dodati ručno."
          />
        ) : (
          <TableWrap caption={bs.products.title}>
            <thead>
              <tr>
                <Th>{bs.products.internalSku}</Th>
                <Th>{bs.products.name}</Th>
                <Th>{bs.products.category}</Th>
                <Th>{bs.products.baseUnit}</Th>
                <Th numeric>{bs.products.salePrice}</Th>
                <Th numeric>{bs.products.minMargin}</Th>
                <Th numeric>{bs.products.offers}</Th>
                <Th>Status</Th>
                <Th>{bs.common.edit}</Th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <Td>{product.internal_sku ?? <span className="text-ink-400">—</span>}</Td>
                  <Td>
                    <span className="font-medium text-ink-900">{product.name}</span>
                    {product.brand || product.ean ? (
                      <span className="block text-xs text-ink-500">
                        {product.brand ?? ''}
                        {product.brand && product.ean ? ' · ' : ''}
                        {product.ean ?? ''}
                      </span>
                    ) : null}
                  </Td>
                  <Td>{product.category ?? <span className="text-ink-400">—</span>}</Td>
                  <Td>{product.base_unit}</Td>
                  <Td numeric>
                    {product.current_sale_price === null ? (
                      <span className="text-ink-400">—</span>
                    ) : (
                      <>
                        {formatMoney(product.current_sale_price, baseCurrency)}
                        <span className="block text-xs text-ink-400">
                          {product.sale_price_includes_vat ? 'sa PDV' : 'bez PDV'}
                        </span>
                      </>
                    )}
                  </Td>
                  <Td numeric>{product.min_margin_pct} %</Td>
                  <Td numeric>{offerCounts[product.id] ?? 0}</Td>
                  <Td>
                    <Badge tone={product.is_active ? 'good' : 'neutral'}>
                      {product.is_active ? 'aktivan' : 'neaktivan'}
                    </Badge>
                  </Td>
                  <Td>
                    <Button
                      variant="ghost"
                      onClick={() => setEditingId(editingId === product.id ? null : product.id)}
                    >
                      {bs.common.edit}
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>

      {editingId
        ? products
            .filter((product) => product.id === editingId)
            .map((product) => (
              <Card key={product.id} title={`${bs.common.edit}: ${product.name}`}>
                <CardBody className="flex flex-col gap-4">
                  <ActionForm action={updateProductAction}>
                    <input type="hidden" name="id" value={product.id} />
                    <ProductFields
                      unitCodes={unitCodes}
                      product={product}
                      defaultVatRate={defaultVatRate}
                      defaultTargetMargin={defaultTargetMargin}
                    />
                    <Checkbox
                      id={`active-${product.id}`}
                      name="isActive"
                      label="Aktivan"
                      defaultChecked={product.is_active}
                    />
                  </ActionForm>

                  {canDelete ? (
                    <div className="border-t border-ink-100 pt-3">
                      <ActionForm action={deleteProductAction} submitLabel={bs.common.delete} submitVariant="danger">
                        <input type="hidden" name="id" value={product.id} />
                        <p className="text-xs text-ink-500">
                          Brisanje uklanja proizvod i njegove veze sa artiklima dobavljača. Cjenovnici ostaju.
                        </p>
                      </ActionForm>
                    </div>
                  ) : null}
                </CardBody>
              </Card>
            ))
        : null}

      {totalPages > 1 ? (
        <nav aria-label="Stranice" className="flex items-center justify-between text-sm">
          <span className="text-ink-500">
            {bs.common.page} {page} {bs.common.of} {totalPages} · {total} proizvoda
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={`/proizvodi?${new URLSearchParams({ ...(search ? { q: search } : {}), str: String(page - 1) })}`} className="rounded border border-ink-300 px-3 py-1 hover:bg-ink-50">
                ← Prethodna
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link href={`/proizvodi?${new URLSearchParams({ ...(search ? { q: search } : {}), str: String(page + 1) })}`} className="rounded border border-ink-300 px-3 py-1 hover:bg-ink-50">
                Sljedeća →
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}

function ProductFields({
  unitCodes,
  product,
  defaultVatRate,
  defaultTargetMargin,
}: {
  unitCodes: string[];
  product?: MasterProductRow;
  defaultVatRate: string;
  defaultTargetMargin: string;
}) {
  const prefix = product?.id ?? 'new';
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Field label={bs.products.name} htmlFor={`pname-${prefix}`} className="md:col-span-3">
        <Input id={`pname-${prefix}`} name="name" defaultValue={product?.name ?? ''} required maxLength={300} />
      </Field>
      <Field label={bs.products.internalSku} htmlFor={`psku-${prefix}`}>
        <Input id={`psku-${prefix}`} name="internalSku" defaultValue={product?.internal_sku ?? ''} maxLength={64} />
      </Field>
      <Field label={bs.products.brand} htmlFor={`pbrand-${prefix}`}>
        <Input id={`pbrand-${prefix}`} name="brand" defaultValue={product?.brand ?? ''} maxLength={120} />
      </Field>
      <Field label={bs.products.category} htmlFor={`pcat-${prefix}`}>
        <Input id={`pcat-${prefix}`} name="category" defaultValue={product?.category ?? ''} maxLength={120} />
      </Field>
      <Field label={bs.products.ean} htmlFor={`pean-${prefix}`} hint="Kontrolna cifra se provjerava.">
        <Input id={`pean-${prefix}`} name="ean" defaultValue={product?.ean ?? ''} maxLength={20} inputMode="numeric" />
      </Field>
      <Field label={bs.products.mpn} htmlFor={`pmpn-${prefix}`}>
        <Input id={`pmpn-${prefix}`} name="mpn" defaultValue={product?.mpn ?? ''} maxLength={120} />
      </Field>
      <Field label={bs.products.baseUnit} htmlFor={`punit-${prefix}`}>
        <Select id={`punit-${prefix}`} name="baseUnit" defaultValue={product?.base_unit ?? 'kom'}>
          {unitCodes.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label={bs.products.packQty}
        htmlFor={`ppack-${prefix}`}
        hint="Koliko osnovnih jedinica sadrži jedna stavka dobavljača."
      >
        <Input id={`ppack-${prefix}`} name="packQty" inputMode="decimal" defaultValue={product?.pack_qty ?? '1'} />
      </Field>
      <Field label={bs.products.salePrice} htmlFor={`pprice-${prefix}`}>
        <Input
          id={`pprice-${prefix}`}
          name="currentSalePrice"
          inputMode="decimal"
          defaultValue={product?.current_sale_price ?? ''}
        />
      </Field>
      <Field label={bs.products.vatRate} htmlFor={`pvat-${prefix}`}>
        <Input id={`pvat-${prefix}`} name="vatRate" inputMode="decimal" defaultValue={product?.vat_rate ?? defaultVatRate} />
      </Field>
      <Field label={bs.products.minMargin} htmlFor={`pmargin-${prefix}`}>
        <Input
          id={`pmargin-${prefix}`}
          name="minMarginPct"
          inputMode="decimal"
          defaultValue={product?.min_margin_pct ?? defaultTargetMargin}
        />
      </Field>
      <div className="md:col-span-3">
        <Checkbox
          id={`pincvat-${prefix}`}
          name="salePriceIncludesVat"
          label={bs.products.salePriceIncludesVat}
          defaultChecked={product?.sale_price_includes_vat ?? true}
        />
      </div>
    </div>
  );
}
