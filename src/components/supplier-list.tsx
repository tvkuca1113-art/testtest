'use client';

import { useState } from 'react';
import {
  createSupplierAction,
  deleteSupplierAction,
  updateSupplierAction,
} from '@/app/actions/suppliers';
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
  Textarea,
  Th,
} from '@/components/ui';
import { bs } from '@/i18n';
import type { SupplierRow } from '@/lib/database.types';

export interface SupplierEntry {
  supplier: SupplierRow;
  productCount: number;
  lastImportAt: string | null;
}

const CURRENCIES = ['BAM', 'EUR', 'RSD', 'HRK', 'MKD', 'USD', 'CHF'] as const;

function formatDate(iso: string | null): string {
  if (!iso) return bs.common.never;
  return new Date(iso).toLocaleDateString('bs-BA', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function daysSince(iso: string | null): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}

export function SupplierList({
  entries,
  canManage,
  unitCodes,
  baseCurrency,
  atLimit,
}: {
  entries: SupplierEntry[];
  canManage: boolean;
  unitCodes: string[];
  baseCurrency: string;
  atLimit: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {canManage ? (
        <div>
          {atLimit ? (
            <Alert tone="warn">Dostigli ste broj dobavljača dozvoljen paketom. Nadogradite paket u Postavkama.</Alert>
          ) : (
            <Button onClick={() => setCreating((value) => !value)} variant={creating ? 'secondary' : 'primary'}>
              {creating ? bs.common.cancel : bs.suppliers.add}
            </Button>
          )}
        </div>
      ) : null}

      {creating && canManage ? (
        <Card title={bs.suppliers.add}>
          <CardBody>
            <ActionForm action={createSupplierAction} submitLabel={bs.common.save}>
              <SupplierFields unitCodes={unitCodes} baseCurrency={baseCurrency} />
            </ActionForm>
          </CardBody>
        </Card>
      ) : null}

      <Card title={bs.suppliers.title}>
        {entries.length === 0 ? (
          <EmptyState
            title="Nema dobavljača"
            description="Dodajte prvog dobavljača da biste mogli uvesti njegov cjenovnik."
          />
        ) : (
          <TableWrap caption={bs.suppliers.title}>
            <thead>
              <tr>
                <Th>{bs.suppliers.name}</Th>
                <Th>{bs.suppliers.currency}</Th>
                <Th>PDV / rabat</Th>
                <Th numeric>{bs.suppliers.productCount}</Th>
                <Th>{bs.suppliers.lastImport}</Th>
                <Th>Status</Th>
                {canManage ? <Th>{bs.common.edit}</Th> : null}
              </tr>
            </thead>
            <tbody>
              {entries.map(({ supplier, productCount, lastImportAt }) => {
                const age = daysSince(lastImportAt);
                return (
                  <tr key={supplier.id}>
                    <Td>
                      <span className="font-medium text-ink-900">{supplier.name}</span>
                      {supplier.contact_email ? (
                        <span className="block text-xs text-ink-500">{supplier.contact_email}</span>
                      ) : null}
                    </Td>
                    <Td>
                      {supplier.default_currency}
                      {supplier.default_currency !== baseCurrency ? (
                        <span className="block text-xs text-ink-500">preračunava se u {baseCurrency}</span>
                      ) : null}
                    </Td>
                    <Td>
                      <span className="text-xs text-ink-600">
                        PDV {supplier.default_vat_rate} %{supplier.prices_include_vat ? ' (u cijeni)' : ''}
                        {Number(supplier.default_discount_pct) > 0 ? ` · rabat ${supplier.default_discount_pct} %` : ''}
                        {Number(supplier.additional_cost_pct) > 0 ? ` · transport ${supplier.additional_cost_pct} %` : ''}
                      </span>
                    </Td>
                    <Td numeric>{productCount}</Td>
                    <Td>
                      {formatDate(lastImportAt)}
                      {age !== null && age > 45 ? (
                        <Badge tone="warn" className="ml-2">
                          {age} dana
                        </Badge>
                      ) : null}
                    </Td>
                    <Td>
                      <Badge tone={supplier.is_active ? 'good' : 'neutral'}>
                        {supplier.is_active ? bs.suppliers.active : bs.suppliers.inactive}
                      </Badge>
                    </Td>
                    {canManage ? (
                      <Td>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            onClick={() => {
                              setEditingId(editingId === supplier.id ? null : supplier.id);
                              setDeletingId(null);
                            }}
                          >
                            {bs.common.edit}
                          </Button>
                          <Button
                            variant="ghost"
                            className="text-bad-600"
                            onClick={() => {
                              setDeletingId(deletingId === supplier.id ? null : supplier.id);
                              setEditingId(null);
                            }}
                          >
                            {bs.common.delete}
                          </Button>
                        </div>
                      </Td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>

      {editingId && canManage
        ? entries
            .filter((entry) => entry.supplier.id === editingId)
            .map(({ supplier }) => (
              <Card key={supplier.id} title={`${bs.common.edit}: ${supplier.name}`}>
                <CardBody>
                  <ActionForm action={updateSupplierAction} submitLabel={bs.common.save}>
                    <input type="hidden" name="id" value={supplier.id} />
                    <SupplierFields unitCodes={unitCodes} baseCurrency={baseCurrency} supplier={supplier} />
                    <Checkbox
                      id={`active-${supplier.id}`}
                      name="isActive"
                      label={bs.suppliers.active}
                      defaultChecked={supplier.is_active}
                    />
                  </ActionForm>
                </CardBody>
              </Card>
            ))
        : null}

      {deletingId && canManage
        ? entries
            .filter((entry) => entry.supplier.id === deletingId)
            .map(({ supplier }) => (
              <Card key={supplier.id} title={`${bs.common.delete}: ${supplier.name}`}>
                <CardBody className="flex flex-col gap-3">
                  <Alert tone="bad">{bs.suppliers.deleteWarning}</Alert>
                  <ActionForm action={deleteSupplierAction} submitLabel={bs.common.delete} submitVariant="danger">
                    <input type="hidden" name="id" value={supplier.id} />
                    <Field
                      label={`Za potvrdu upišite: ${supplier.name}`}
                      htmlFor={`confirm-${supplier.id}`}
                    >
                      <Input id={`confirm-${supplier.id}`} name="confirmName" autoComplete="off" required />
                    </Field>
                  </ActionForm>
                </CardBody>
              </Card>
            ))
        : null}
    </div>
  );
}

function SupplierFields({
  unitCodes,
  baseCurrency,
  supplier,
}: {
  unitCodes: string[];
  baseCurrency: string;
  supplier?: SupplierRow;
}) {
  const prefix = supplier?.id ?? 'new';
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Field label={bs.suppliers.name} htmlFor={`name-${prefix}`} className="md:col-span-2">
        <Input id={`name-${prefix}`} name="name" defaultValue={supplier?.name ?? ''} required maxLength={160} />
      </Field>

      <Field label={`${bs.suppliers.email} (${bs.common.optional})`} htmlFor={`email-${prefix}`}>
        <Input
          id={`email-${prefix}`}
          name="contactEmail"
          type="email"
          defaultValue={supplier?.contact_email ?? ''}
        />
      </Field>
      <Field label={`${bs.suppliers.phone} (${bs.common.optional})`} htmlFor={`phone-${prefix}`}>
        <Input id={`phone-${prefix}`} name="contactPhone" defaultValue={supplier?.contact_phone ?? ''} />
      </Field>

      <Field
        label={bs.suppliers.currency}
        htmlFor={`currency-${prefix}`}
        hint={`Osnovna valuta organizacije je ${baseCurrency}.`}
      >
        <Select id={`currency-${prefix}`} name="defaultCurrency" defaultValue={supplier?.default_currency ?? baseCurrency}>
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={bs.suppliers.unit} htmlFor={`unit-${prefix}`} hint="Koristi se kada datoteka nema kolonu s jedinicom.">
        <Select id={`unit-${prefix}`} name="defaultUnit" defaultValue={supplier?.default_unit ?? 'kom'}>
          {unitCodes.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={bs.suppliers.vat} htmlFor={`vat-${prefix}`}>
        <Input
          id={`vat-${prefix}`}
          name="defaultVatRate"
          inputMode="decimal"
          defaultValue={supplier?.default_vat_rate ?? '17'}
        />
      </Field>
      <Field label={bs.suppliers.discount} htmlFor={`discount-${prefix}`}>
        <Input
          id={`discount-${prefix}`}
          name="defaultDiscountPct"
          inputMode="decimal"
          defaultValue={supplier?.default_discount_pct ?? '0'}
        />
      </Field>

      <Field label={bs.suppliers.additionalPct} htmlFor={`addpct-${prefix}`}>
        <Input
          id={`addpct-${prefix}`}
          name="additionalCostPct"
          inputMode="decimal"
          defaultValue={supplier?.additional_cost_pct ?? '0'}
        />
      </Field>
      <Field
        label={bs.suppliers.additionalAbs}
        htmlFor={`addabs-${prefix}`}
        hint="Fiksni iznos po stavci cjenovnika, u valuti dobavljača."
      >
        <Input
          id={`addabs-${prefix}`}
          name="additionalCostAbs"
          inputMode="decimal"
          defaultValue={supplier?.additional_cost_abs ?? '0'}
        />
      </Field>

      <div className="md:col-span-2">
        <Checkbox
          id={`incvat-${prefix}`}
          name="pricesIncludeVat"
          label={bs.suppliers.pricesIncludeVat}
          defaultChecked={supplier?.prices_include_vat ?? false}
        />
      </div>

      <Field
        label={bs.suppliers.stripPrefixes}
        htmlFor={`prefixes-${prefix}`}
        hint={bs.suppliers.stripPrefixesHint}
        className="md:col-span-2"
      >
        <Input
          id={`prefixes-${prefix}`}
          name="stripPrefixes"
          defaultValue={(supplier?.strip_prefixes ?? []).join(', ')}
        />
      </Field>

      <Field label={`Napomena (${bs.common.optional})`} htmlFor={`notes-${prefix}`} className="md:col-span-2">
        <Textarea id={`notes-${prefix}`} name="notes" defaultValue={supplier?.notes ?? ''} maxLength={2000} />
      </Field>
    </div>
  );
}
