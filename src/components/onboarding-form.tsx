'use client';

import { useActionState } from 'react';
import { Alert, Button, Field, Input, Select } from '@/components/ui';
import type { ActionState } from '@/app/actions/auth';
import { bs } from '@/i18n';

/** Currencies a first organisation is realistically based in. */
const BASE_CURRENCIES = ['BAM', 'EUR', 'RSD', 'MKD', 'HRK'] as const;

export function OnboardingForm({
  action,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error ? <Alert tone="bad">{state.error}</Alert> : null}
      <Field label={bs.onboarding.orgName} htmlFor="name">
        <Input id="name" name="name" required autoFocus minLength={2} maxLength={120} />
      </Field>
      <Field label={bs.onboarding.baseCurrency} htmlFor="baseCurrency" hint={bs.onboarding.baseCurrencyHint}>
        <Select id="baseCurrency" name="baseCurrency" defaultValue="BAM" aria-describedby="baseCurrency-hint">
          {BASE_CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? bs.common.saving : bs.onboarding.create}
      </Button>
    </form>
  );
}
