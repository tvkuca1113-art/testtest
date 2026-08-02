'use client';

import { useActionState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Alert, Button } from '@/components/ui';
import { bs } from '@/i18n';

export interface ActionResult {
  error?: string;
  message?: string;
}

type ServerAction = (state: ActionResult, formData: FormData) => Promise<ActionResult>;

/**
 * Wraps a server action with consistent pending / error / success states.
 * Children receive the current pending flag so individual controls can disable.
 */
export function ActionForm({
  action,
  children,
  className,
  submitLabel,
  submitVariant = 'primary',
  hideSubmit = false,
  resetOnSuccess = false,
}: {
  action: ServerAction;
  children: ReactNode | ((pending: boolean) => ReactNode);
  className?: string;
  submitLabel?: string;
  submitVariant?: 'primary' | 'secondary' | 'danger';
  hideSubmit?: boolean;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(action, {});

  return (
    <form
      action={formAction}
      className={className ?? 'flex flex-col gap-3'}
      noValidate
      key={resetOnSuccess && state.message ? state.message : undefined}
    >
      {state.error ? <Alert tone="bad">{state.error}</Alert> : null}
      {state.message ? <Alert tone="good">{state.message}</Alert> : null}
      {typeof children === 'function' ? children(pending) : children}
      {hideSubmit ? null : (
        <div>
          <Button type="submit" variant={submitVariant} disabled={pending}>
            {pending ? bs.common.saving : (submitLabel ?? bs.common.save)}
          </Button>
        </div>
      )}
    </form>
  );
}

/** Submit button that reads the enclosing form's pending state. */
export function SubmitButton({
  children,
  variant = 'primary',
  className,
  ...props
}: {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  className?: string;
} & React.ComponentPropsWithoutRef<'button'>) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className={className} {...props}>
      {pending ? bs.common.saving : children}
    </Button>
  );
}
