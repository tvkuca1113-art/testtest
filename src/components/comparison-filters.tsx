'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { Button, Card, CardBody, Field, Input, Select } from '@/components/ui';
import { bs } from '@/i18n';

export interface FilterState {
  q: string;
  kategorija: string;
  dobavljac: string;
  filter: string;
  sort: string;
}

/**
 * Filters drive the URL, not component state: a filtered comparison view is
 * something a procurement manager wants to bookmark and share.
 */
export function ComparisonFilters({
  categories,
  suppliers,
  current,
}: {
  categories: string[];
  suppliers: { id: string; name: string }[];
  current: FilterState;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function apply(formData: FormData) {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ['q', 'kategorija', 'dobavljac', 'filter', 'sort'] as const) {
      const value = String(formData.get(key) ?? '').trim();
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete('str'); // any filter change resets to the first page
    startTransition(() => router.push(`/poredjenje?${params.toString()}`));
  }

  function reset() {
    startTransition(() => router.push('/poredjenje'));
  }

  return (
    <Card>
      <CardBody>
        <form action={apply} className="grid gap-3 md:grid-cols-5">
          <Field label={bs.common.search} htmlFor="q" className="md:col-span-2">
            <Input
              id="q"
              name="q"
              defaultValue={current.q}
              placeholder="Naziv, šifra, brend ili EAN"
              type="search"
            />
          </Field>

          <Field label={bs.comparison.filterCategory} htmlFor="kategorija">
            <Select id="kategorija" name="kategorija" defaultValue={current.kategorija}>
              <option value="">{bs.common.all}</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={bs.comparison.filterSupplier} htmlFor="dobavljac">
            <Select id="dobavljac" name="dobavljac" defaultValue={current.dobavljac}>
              <option value="">{bs.common.all}</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Prikaz" htmlFor="filter">
            <Select id="filter" name="filter" defaultValue={current.filter}>
              <option value="">Svi proizvodi</option>
              <option value="ispod-marze">{bs.comparison.onlyBelowMargin}</option>
              <option value="bez-dobavljaca">{bs.comparison.onlyWithoutSupplier}</option>
            </Select>
          </Field>

          <Field label="Sortiranje" htmlFor="sort">
            <Select id="sort" name="sort" defaultValue={current.sort}>
              <option value="name">Naziv (A–Ž)</option>
              <option value="cost">Najniža nabavna cijena</option>
              <option value="margin">Najniža marža</option>
              <option value="saving">Najveća moguća ušteda</option>
            </Select>
          </Field>

          <div className="flex items-end gap-2 md:col-span-4">
            <Button type="submit" disabled={pending}>
              {pending ? bs.common.loading : bs.common.filter}
            </Button>
            <Button type="button" variant="secondary" onClick={reset} disabled={pending}>
              Poništi
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
