'use client';

import { useActionState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Alert, Button, Field, Input } from '@/components/ui';
import type { ActionState } from '@/app/actions/auth';
import { bs } from '@/i18n';

type AuthAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function SignInForm({ action }: { action: AuthAction }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('nastavi') ?? '';

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      {state.error ? <Alert tone="bad">{state.error}</Alert> : null}
      <Field label={bs.auth.email} htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required autoFocus />
      </Field>
      <Field label={bs.auth.password} htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? bs.common.loading : bs.auth.signInCta}
      </Button>
    </form>
  );
}

export function SignUpForm({ action }: { action: AuthAction }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error ? <Alert tone="bad">{state.error}</Alert> : null}
      {state.message ? <Alert tone="good">{state.message}</Alert> : null}
      <Field label={bs.auth.fullName} htmlFor="fullName">
        <Input id="fullName" name="fullName" autoComplete="name" />
      </Field>
      <Field label={bs.auth.email} htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label={bs.auth.password} htmlFor="password" hint={bs.auth.passwordHint}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-describedby="password-hint"
        />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? bs.common.loading : bs.auth.signUpCta}
      </Button>
    </form>
  );
}
