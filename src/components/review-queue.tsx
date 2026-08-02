'use client';

import { useState } from 'react';
import {
  confirmMatchAction,
  createProductFromSupplierAction,
  rejectMatchAction,
  requestAiSuggestionAction,
} from '@/app/actions/matching';
import { ActionForm } from '@/components/action-form';
import { Badge, Button, Card, CardBody, Checkbox, Field, Select } from '@/components/ui';
import { bs } from '@/i18n';

export interface CandidateProduct {
  id: string;
  name: string;
  internalSku: string | null;
  baseUnit: string;
  brand: string | null;
  confidence?: number;
}

export interface ReviewItem {
  id: string;
  supplierName: string;
  supplierSku: string | null;
  originalName: string;
  normalizedName: string;
  brand: string | null;
  sourceUnit: string;
  packQty: string;
  matchStatus: string;
  matchMethod: string;
  confidence: number | null;
  reasons: { code: string; label: string; detail?: string }[];
  conflicts: { code: string; label: string; detail?: string }[];
  suggestion: CandidateProduct | null;
  alternatives: CandidateProduct[];
}

const METHOD_LABELS: Record<string, string> = {
  ean: 'EAN',
  mpn: 'kataloški broj',
  saved_rule_sku: 'sačuvano pravilo (šifra)',
  saved_rule_name: 'sačuvano pravilo (naziv)',
  internal_sku: 'interna šifra',
  exact_normalized_name: 'identičan naziv',
  fuzzy: 'sličnost naziva',
  ai_assisted: 'AI prijedlog',
  manual: 'ručno',
  none: '—',
};

function confidenceTone(confidence: number | null): 'good' | 'warn' | 'bad' | 'neutral' {
  if (confidence === null) return 'neutral';
  if (confidence >= 0.85) return 'good';
  if (confidence >= 0.6) return 'warn';
  return 'bad';
}

export function ReviewQueue({
  items,
  products,
  aiEnabled,
}: {
  items: ReviewItem[];
  products: CandidateProduct[];
  aiEnabled: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => (
        <ReviewCard key={item.id} item={item} products={products} aiEnabled={aiEnabled} />
      ))}
    </div>
  );
}

function ReviewCard({
  item,
  products,
  aiEnabled,
}: {
  item: ReviewItem;
  products: CandidateProduct[];
  aiEnabled: boolean;
}) {
  const [mode, setMode] = useState<'suggestion' | 'choose' | 'create'>(
    item.suggestion ? 'suggestion' : 'create',
  );

  return (
    <Card>
      <CardBody className="flex flex-col gap-4 lg:flex-row">
        {/* left: what the supplier sent */}
        <div className="lg:w-2/5">
          <p className="text-xs font-medium tracking-wide text-ink-500 uppercase">
            {bs.matching.supplierProduct}
          </p>
          <p className="mt-1 font-medium text-ink-900">{item.originalName}</p>
          <p className="mt-0.5 text-xs text-ink-500">
            {item.supplierName}
            {item.supplierSku ? ` · ${item.supplierSku}` : ''} · {item.sourceUnit}
            {item.packQty !== '1' ? ` · pak. ${item.packQty}` : ''}
            {item.brand ? ` · ${item.brand}` : ''}
          </p>
          <p className="mt-1 font-mono text-xs text-ink-400" title="Naziv nakon normalizacije">
            {item.normalizedName}
          </p>

          {item.reasons.length > 0 ? (
            <div className="mt-3">
              <p className="text-xs font-medium text-ink-600">{bs.matching.why}</p>
              <ul className="mt-1 flex flex-col gap-1">
                {item.reasons.map((reason, i) => (
                  <li key={`${reason.code}-${i}`} className="text-xs text-ink-600">
                    <span className="font-medium">{reason.label}</span>
                    {reason.detail ? <span className="text-ink-500"> — {reason.detail}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {item.conflicts.length > 0 ? (
            <div className="mt-3">
              <p className="text-xs font-medium text-bad-600">{bs.matching.conflicts}</p>
              <ul className="mt-1 flex flex-col gap-1">
                {item.conflicts.map((conflict, i) => (
                  <li key={`${conflict.code}-${i}`} className="text-xs text-bad-600">
                    <span className="font-medium">{conflict.label}</span>
                    {conflict.detail ? <span className="opacity-80"> — {conflict.detail}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/* right: the decision */}
        <div className="flex-1 border-t border-ink-100 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium tracking-wide text-ink-500 uppercase">
              {bs.matching.suggestion}
            </span>
            <Badge tone={confidenceTone(item.confidence)}>
              {item.confidence === null
                ? 'bez prijedloga'
                : `${bs.matching.confidence} ${Math.round(item.confidence * 100)} %`}
            </Badge>
            <Badge tone="neutral">{METHOD_LABELS[item.matchMethod] ?? item.matchMethod}</Badge>
          </div>

          <div className="mb-3 flex flex-wrap gap-1">
            {item.suggestion ? (
              <Button variant={mode === 'suggestion' ? 'primary' : 'ghost'} onClick={() => setMode('suggestion')}>
                {bs.matching.confirm}
              </Button>
            ) : null}
            <Button variant={mode === 'choose' ? 'primary' : 'ghost'} onClick={() => setMode('choose')}>
              {bs.matching.chooseOther}
            </Button>
            <Button variant={mode === 'create' ? 'primary' : 'ghost'} onClick={() => setMode('create')}>
              {bs.matching.createNew}
            </Button>
          </div>

          {mode === 'suggestion' && item.suggestion ? (
            <ActionForm action={confirmMatchAction} submitLabel={bs.matching.confirm}>
              <input type="hidden" name="supplierProductId" value={item.id} />
              <input type="hidden" name="masterProductId" value={item.suggestion.id} />
              <div className="rounded border border-brand-200 bg-brand-50 p-3">
                <p className="font-medium text-ink-900">{item.suggestion.name}</p>
                <p className="text-xs text-ink-500">
                  {item.suggestion.internalSku ? `${item.suggestion.internalSku} · ` : ''}
                  {item.suggestion.baseUnit}
                  {item.suggestion.brand ? ` · ${item.suggestion.brand}` : ''}
                </p>
              </div>
              <Checkbox
                id={`rule-${item.id}`}
                name="saveRule"
                label={bs.matching.saveRule}
                defaultChecked
              />
              <p className="text-xs text-ink-500">{bs.matching.saveRuleHint}</p>
            </ActionForm>
          ) : null}

          {mode === 'choose' ? (
            <ActionForm action={confirmMatchAction} submitLabel={bs.matching.confirm}>
              <input type="hidden" name="supplierProductId" value={item.id} />
              <Field label="Odaberite proizvod" htmlFor={`pick-${item.id}`}>
                <Select
                  id={`pick-${item.id}`}
                  name="masterProductId"
                  required
                  defaultValue={item.alternatives[0]?.id ?? item.suggestion?.id ?? ''}
                >
                  <option value="">— odaberite —</option>
                  {item.alternatives.length > 0 ? (
                    <optgroup label="Predloženi kandidati">
                      {item.alternatives.map((alt) => (
                        <option key={alt.id} value={alt.id}>
                          {alt.name}
                          {alt.confidence ? ` (${Math.round(alt.confidence * 100)} %)` : ''}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                  <optgroup label="Svi proizvodi">
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.internalSku ? `${product.internalSku} — ` : ''}
                        {product.name}
                      </option>
                    ))}
                  </optgroup>
                </Select>
              </Field>
              <Checkbox id={`rule2-${item.id}`} name="saveRule" label={bs.matching.saveRule} defaultChecked />
            </ActionForm>
          ) : null}

          {mode === 'create' ? (
            <ActionForm action={createProductFromSupplierAction} submitLabel={bs.matching.createNew}>
              <input type="hidden" name="supplierProductId" value={item.id} />
              <p className="text-sm text-ink-600">
                Kreirat će se novi proizvod sa nazivom <strong>{item.originalName}</strong>, osnovnom jedinicom{' '}
                <strong>{item.sourceUnit}</strong> i pakovanjem <strong>{item.packQty}</strong>. Kasnije ga možete
                urediti u Proizvodima.
              </p>
              <Checkbox id={`rule3-${item.id}`} name="saveRule" label={bs.matching.saveRule} defaultChecked />
            </ActionForm>
          ) : null}

          <div className="mt-4 flex flex-wrap items-start gap-2 border-t border-ink-100 pt-3">
            <ActionForm action={rejectMatchAction} hideSubmit className="flex-none">
              {(pending) => (
                <>
                  <input type="hidden" name="supplierProductId" value={item.id} />
                  <Button type="submit" variant="secondary" disabled={pending}>
                    {bs.matching.reject}
                  </Button>
                </>
              )}
            </ActionForm>

            {aiEnabled ? (
              <ActionForm action={requestAiSuggestionAction} hideSubmit className="flex-none">
                {(pending) => (
                  <>
                    <input type="hidden" name="supplierProductId" value={item.id} />
                    <Button type="submit" variant="ghost" disabled={pending}>
                      {pending ? bs.common.loading : bs.matching.askAi}
                    </Button>
                  </>
                )}
              </ActionForm>
            ) : (
              <p className="self-center text-xs text-ink-400">{bs.matching.aiDisabled}</p>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

