'use client';

import { useState } from 'react';
import {
  addMemberAction,
  deleteOrganizationAction,
  removeMemberAction,
  updateSettingsAction,
  upsertExchangeRateAction,
} from '@/app/actions/settings';
import { ActionForm } from '@/components/action-form';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  Field,
  Input,
  Select,
  Td,
  TableWrap,
  Th,
} from '@/components/ui';
import { bs } from '@/i18n';
import { t } from '@/i18n';
import type { OrganizationRow } from '@/lib/database.types';
import type { PlanLimits } from '@/lib/plans';

export interface MemberRowView {
  userId: string;
  role: string;
  email: string;
  fullName: string | null;
  isSelf: boolean;
}

const CURRENCIES = ['EUR', 'BAM', 'RSD', 'HRK', 'MKD', 'USD', 'CHF', 'GBP'] as const;

export function SettingsPanels({
  org,
  isOwner,
  plan,
  plans,
  usage,
  exchangeRates,
  members,
  aiKeyConfigured,
}: {
  org: OrganizationRow;
  isOwner: boolean;
  plan: PlanLimits;
  plans: PlanLimits[];
  usage: { suppliers: number; masterProducts: number; importsThisMonth: number; members: number };
  exchangeRates: { currency: string; rate: string; valid_from: string }[];
  members: MemberRowView[];
  aiKeyConfigured: boolean;
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <Card title={bs.settings.organization}>
        <CardBody>
          <ActionForm action={updateSettingsAction}>
            {(pending) => (
              <fieldset disabled={!isOwner || pending} className="flex flex-col gap-4">
                <div className="grid gap-3 md:grid-cols-3">
                  <Field label={bs.settings.orgName} htmlFor="name" className="md:col-span-3">
                    <Input id="name" name="name" defaultValue={org.name} required maxLength={120} />
                  </Field>

                  <Field
                    label={bs.settings.baseCurrency}
                    htmlFor="baseCurrency"
                    hint="Osnovna valuta se ne mijenja nakon kreiranja jer bi sve istorijske cijene postale neuporedive."
                  >
                    <Input id="baseCurrency" value={org.base_currency} readOnly disabled />
                  </Field>
                  <Field label={bs.settings.defaultVat} htmlFor="defaultVatRate">
                    <Input id="defaultVatRate" name="defaultVatRate" inputMode="decimal" defaultValue={org.default_vat_rate} />
                  </Field>
                  <Field label={bs.settings.defaultMargin} htmlFor="defaultTargetMargin">
                    <Input
                      id="defaultTargetMargin"
                      name="defaultTargetMargin"
                      inputMode="decimal"
                      defaultValue={org.default_target_margin}
                    />
                  </Field>
                </div>

                <fieldset className="rounded border border-ink-200 p-3">
                  <legend className="px-1 text-sm font-medium text-ink-700">{bs.settings.alerts}</legend>
                  <div className="grid gap-3 md:grid-cols-4">
                    <Field label={bs.settings.costIncrease} htmlFor="costIncreasePct">
                      <Input id="costIncreasePct" name="costIncreasePct" inputMode="decimal" defaultValue={org.cost_increase_pct} />
                    </Field>
                    <Field label={bs.settings.costDecrease} htmlFor="costDecreasePct">
                      <Input id="costDecreasePct" name="costDecreasePct" inputMode="decimal" defaultValue={org.cost_decrease_pct} />
                    </Field>
                    <Field label={bs.settings.unusualChange} htmlFor="unusualChangePct">
                      <Input id="unusualChangePct" name="unusualChangePct" inputMode="decimal" defaultValue={org.unusual_change_pct} />
                    </Field>
                    <Field label={bs.settings.staleDays} htmlFor="staleDays">
                      <Input id="staleDays" name="staleDays" inputMode="numeric" defaultValue={org.stale_price_list_days} />
                    </Field>
                  </div>
                </fieldset>

                <fieldset className="rounded border border-ink-200 p-3">
                  <legend className="px-1 text-sm font-medium text-ink-700">{bs.settings.matching}</legend>
                  <div className="grid gap-3 md:grid-cols-2">
                    <Field label={bs.settings.autoAccept} htmlFor="autoAccept" hint={bs.settings.thresholdHint}>
                      <Input id="autoAccept" name="autoAccept" inputMode="decimal" defaultValue={org.auto_accept_threshold} />
                    </Field>
                    <Field label={bs.settings.reviewThreshold} htmlFor="reviewThreshold">
                      <Input
                        id="reviewThreshold"
                        name="reviewThreshold"
                        inputMode="decimal"
                        defaultValue={org.review_threshold}
                      />
                    </Field>
                  </div>
                </fieldset>

                <fieldset className="rounded border border-ink-200 p-3">
                  <legend className="px-1 text-sm font-medium text-ink-700">{bs.settings.ai}</legend>
                  <Checkbox
                    id="aiEnabled"
                    name="aiEnabled"
                    label={bs.settings.aiEnabled}
                    defaultChecked={org.ai_matching_enabled}
                  />
                  <p className="mt-2 text-xs text-ink-500">{bs.settings.aiExplain}</p>
                  {!aiKeyConfigured ? (
                    <Alert tone="warn" className="mt-2">
                      {bs.settings.aiNotConfigured}
                    </Alert>
                  ) : null}
                  {!plan.features.aiMatching ? (
                    <Alert tone="info" className="mt-2">
                      AI pomoć nije uključena u paket &quot;{plan.name}&quot;.
                    </Alert>
                  ) : null}
                </fieldset>
              </fieldset>
            )}
          </ActionForm>
        </CardBody>
      </Card>

      <Card title={bs.settings.exchangeRates} description={t(bs.settings.rateHint, { base: org.base_currency })}>
        <TableWrap caption={bs.settings.exchangeRates}>
          <thead>
            <tr>
              <Th>{bs.settings.currency}</Th>
              <Th numeric>{bs.settings.rate}</Th>
              <Th>Vrijedi od</Th>
            </tr>
          </thead>
          <tbody>
            {exchangeRates.length === 0 ? (
              <tr>
                <Td colSpan={3}>
                  <span className="text-sm text-ink-500">Nema unesenih kurseva.</span>
                </Td>
              </tr>
            ) : (
              exchangeRates.map((rate) => (
                <tr key={rate.currency}>
                  <Td>{rate.currency}</Td>
                  <Td numeric>{rate.rate}</Td>
                  <Td>{rate.valid_from}</Td>
                </tr>
              ))
            )}
          </tbody>
        </TableWrap>
        {isOwner ? (
          <CardBody className="border-t border-ink-100">
            <ActionForm action={upsertExchangeRateAction} submitLabel={bs.common.save}>
              <div className="flex flex-wrap items-end gap-3">
                <Field label={bs.settings.currency} htmlFor="rateCurrency">
                  <Select id="rateCurrency" name="currency" defaultValue="EUR">
                    {CURRENCIES.filter((c) => c !== org.base_currency).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={`${bs.settings.rate} (1 valuta = X ${org.base_currency})`} htmlFor="rateValue">
                  <Input id="rateValue" name="rate" inputMode="decimal" placeholder="1,95583" required />
                </Field>
              </div>
            </ActionForm>
          </CardBody>
        ) : null}
      </Card>

      <Card title={bs.settings.plan}>
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-600">{bs.settings.currentPlan}:</span>
            <Badge tone="info">{plan.name}</Badge>
            {org.plan_valid_until ? (
              <span className="text-xs text-ink-500">važi do {org.plan_valid_until}</span>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Usage label={bs.nav.dobavljaci} used={usage.suppliers} limit={plan.maxSuppliers} />
            <Usage label={bs.nav.proizvodi} used={usage.masterProducts} limit={plan.maxMasterProducts} />
            <Usage label="Uvoza (mjesec)" used={usage.importsThisMonth} limit={plan.maxImportsPerMonth} />
            <Usage label={bs.settings.members} used={usage.members} limit={plan.maxMembers} />
          </div>

          <TableWrap caption="Paketi">
            <thead>
              <tr>
                <Th>Paket</Th>
                <Th numeric>Dobavljača</Th>
                <Th numeric>Proizvoda</Th>
                <Th numeric>Uvoza/mj.</Th>
                <Th numeric>Korisnika</Th>
                <Th>Uključeno</Th>
              </tr>
            </thead>
            <tbody>
              {plans.map((entry) => (
                <tr key={entry.id} className={entry.id === plan.id ? 'bg-brand-50' : undefined}>
                  <Td>
                    <span className="font-medium">{entry.name}</span>
                    <span className="block text-xs text-ink-500">
                      {entry.monthlyPriceEur === 0 ? 'besplatno' : `${entry.monthlyPriceEur} € / mjesec`}
                    </span>
                  </Td>
                  <Td numeric>{entry.maxSuppliers}</Td>
                  <Td numeric>{entry.maxMasterProducts}</Td>
                  <Td numeric>{entry.maxImportsPerMonth}</Td>
                  <Td numeric>{entry.maxMembers}</Td>
                  <Td>
                    <span className="text-xs text-ink-600">
                      {[
                        entry.features.priceHistory && 'istorija cijena',
                        entry.features.marginAlerts && 'upozorenja o marži',
                        entry.features.aiMatching && 'AI pomoć',
                        entry.features.purchaseOrders && 'narudžbenice',
                        entry.features.advancedReports && 'napredni izvještaji',
                      ]
                        .filter(Boolean)
                        .join(', ') || 'osnovno poređenje'}
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <Alert tone="info">
            Plaćanje još nije integrisano. Paket se trenutno mijenja ručno u bazi — vidi docs/BILLING.md za korake i
            za mjesto gdje se kasnije priključuje Paddle ili Lemon Squeezy.
          </Alert>
        </CardBody>
      </Card>

      <Card title={bs.settings.members} description={bs.settings.inviteHint}>
        <TableWrap caption={bs.settings.members}>
          <thead>
            <tr>
              <Th>E-mail</Th>
              <Th>Ime</Th>
              <Th>Uloga</Th>
              {isOwner ? <Th>{bs.common.delete}</Th> : null}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.userId}>
                <Td>
                  {member.email}
                  {member.isSelf ? <span className="ml-1 text-xs text-ink-500">(vi)</span> : null}
                </Td>
                <Td>{member.fullName ?? '—'}</Td>
                <Td>
                  <Badge tone={member.role === 'owner' ? 'info' : 'neutral'}>
                    {member.role === 'owner' ? 'vlasnik' : 'član'}
                  </Badge>
                </Td>
                {isOwner ? (
                  <Td>
                    <ActionForm action={removeMemberAction} hideSubmit>
                      {(pending) => (
                        <>
                          <input type="hidden" name="userId" value={member.userId} />
                          <Button type="submit" variant="ghost" className="text-bad-600" disabled={pending}>
                            Ukloni
                          </Button>
                        </>
                      )}
                    </ActionForm>
                  </Td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </TableWrap>
        {isOwner ? (
          <CardBody className="border-t border-ink-100">
            <ActionForm action={addMemberAction} submitLabel={bs.common.add}>
              <div className="flex flex-wrap items-end gap-3">
                <Field label="E-mail postojećeg računa" htmlFor="memberEmail">
                  <Input id="memberEmail" name="email" type="email" required />
                </Field>
                <Field label="Uloga" htmlFor="memberRole">
                  <Select id="memberRole" name="role" defaultValue="member">
                    <option value="member">član</option>
                    <option value="owner">vlasnik</option>
                  </Select>
                </Field>
              </div>
            </ActionForm>
          </CardBody>
        ) : null}
      </Card>

      {isOwner ? (
        <Card title={bs.settings.dangerZone} className="border-bad-200">
          <CardBody className="flex flex-col gap-3">
            <Alert tone="bad">{bs.settings.deleteOrgWarning}</Alert>
            {confirmingDelete ? (
              <ActionForm action={deleteOrganizationAction} submitLabel={bs.settings.deleteOrg} submitVariant="danger">
                <Field label={`${bs.settings.deleteOrgConfirm} ${org.name}`} htmlFor="confirmName">
                  <Input id="confirmName" name="confirmName" autoComplete="off" required />
                </Field>
              </ActionForm>
            ) : (
              <div>
                <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
                  {bs.settings.deleteOrg}
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

function Usage({ label, used, limit }: { label: string; used: number; limit: number }) {
  const ratio = limit === 0 ? 1 : Math.min(1, used / limit);
  const tone = ratio >= 1 ? 'bad' : ratio >= 0.8 ? 'warn' : 'good';
  return (
    <div className="rounded border border-ink-200 px-3 py-2">
      <p className="text-xs text-ink-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold">
        <Badge tone={tone}>
          {used} / {limit}
        </Badge>
      </p>
    </div>
  );
}
