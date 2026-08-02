/**
 * Small accessible UI primitives.
 *
 * Deliberately not a component library: a handful of typed wrappers that keep
 * spacing, focus rings and ARIA consistent. Every one renders real semantic
 * HTML so keyboard and screen-reader users get the browser's behaviour.
 */
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import Link from 'next/link';

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/* ─────────────────────────────── layout ─────────────────────────────────── */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-ink-900">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-ink-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx('rounded-lg border border-ink-200 bg-white shadow-xs', className)}>
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink-800">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-ink-500">{description}</p> : null}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('px-4 py-4', className)}>{children}</div>;
}

/* ─────────────────────────────── buttons ────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-200',
  secondary: 'border border-ink-300 bg-white text-ink-700 hover:bg-ink-50 disabled:text-ink-300',
  ghost: 'text-ink-600 hover:bg-ink-100 disabled:text-ink-300',
  danger: 'border border-bad-200 bg-white text-bad-600 hover:bg-bad-50 disabled:text-bad-200',
};

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed';

export function Button({
  variant = 'primary',
  className,
  ...props
}: ComponentPropsWithoutRef<'button'> & { variant?: ButtonVariant }) {
  return <button {...props} className={cx(BUTTON_BASE, BUTTON_STYLES[variant], className)} />;
}

export function LinkButton({
  href,
  variant = 'secondary',
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof Link> & { variant?: ButtonVariant }) {
  return (
    <Link href={href} {...props} className={cx(BUTTON_BASE, BUTTON_STYLES[variant], className)}>
      {children}
    </Link>
  );
}

/* ─────────────────────────────── form fields ────────────────────────────── */

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  const hintId = htmlFor ? `${htmlFor}-hint` : undefined;
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink-700">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={hintId} className="text-xs text-ink-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-bad-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const CONTROL =
  'w-full rounded-md border border-ink-300 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 disabled:bg-ink-50 disabled:text-ink-400';

export function Input({ className, ...props }: ComponentPropsWithoutRef<'input'>) {
  return <input {...props} className={cx(CONTROL, className)} />;
}

export function Select({ className, children, ...props }: ComponentPropsWithoutRef<'select'>) {
  return (
    <select {...props} className={cx(CONTROL, className)}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }: ComponentPropsWithoutRef<'textarea'>) {
  return <textarea {...props} className={cx(CONTROL, 'min-h-20', className)} />;
}

export function Checkbox({
  label,
  className,
  id,
  ...props
}: ComponentPropsWithoutRef<'input'> & { label: string }) {
  return (
    <div className={cx('flex items-start gap-2', className)}>
      <input
        {...props}
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600"
      />
      <label htmlFor={id} className="text-sm text-ink-700">
        {label}
      </label>
    </div>
  );
}

/* ─────────────────────────────── feedback ───────────────────────────────── */

export type ToneName = 'info' | 'good' | 'warn' | 'bad';

const TONE_STYLES: Record<ToneName, string> = {
  info: 'border-brand-200 bg-brand-50 text-brand-700',
  good: 'border-good-200 bg-good-50 text-good-700',
  warn: 'border-warn-200 bg-warn-50 text-warn-700',
  bad: 'border-bad-200 bg-bad-50 text-bad-700',
};

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: ToneName;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === 'bad' ? 'alert' : 'status'}
      className={cx('rounded-md border px-3 py-2 text-sm', TONE_STYLES[tone], className)}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={title ? 'mt-0.5' : undefined}>{children}</div> : null}
    </div>
  );
}

export function Badge({
  tone = 'info',
  children,
  className,
}: {
  tone?: ToneName | 'neutral';
  children: ReactNode;
  className?: string;
}) {
  const styles =
    tone === 'neutral' ? 'border-ink-200 bg-ink-100 text-ink-600' : TONE_STYLES[tone];
  return (
    <span
      className={cx(
        'inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap',
        styles,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <p className="text-sm font-medium text-ink-700">{title}</p>
      {description ? <p className="max-w-md text-sm text-ink-500">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

/* ─────────────────────────────── tables ─────────────────────────────────── */

export function TableWrap({ children, caption }: { children: ReactNode; caption?: string }) {
  // The wrapper scrolls, not the page — wide comparison tables must never force
  // horizontal scrolling of the whole document.
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-full border-collapse text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  numeric,
  className,
  ...props
}: ComponentPropsWithoutRef<'th'> & { numeric?: boolean }) {
  return (
    <th
      scope="col"
      {...props}
      className={cx(
        'border-b border-ink-200 bg-ink-50 px-3 py-2 text-xs font-semibold tracking-wide text-ink-600 uppercase',
        numeric ? 'text-right' : 'text-left',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  numeric,
  className,
  ...props
}: ComponentPropsWithoutRef<'td'> & { numeric?: boolean }) {
  return (
    <td
      {...props}
      className={cx('border-b border-ink-100 px-3 py-2 align-top', numeric && 'num', className)}
    >
      {children}
    </td>
  );
}

/* ─────────────────────────────── misc ──────────────────────────────────── */

export function Stat({
  label,
  value,
  hint,
  tone = 'neutral',
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: ToneName | 'neutral';
  href?: string;
}) {
  const toneClass =
    tone === 'neutral'
      ? 'text-ink-900'
      : tone === 'good'
        ? 'text-good-600'
        : tone === 'warn'
          ? 'text-warn-600'
          : tone === 'bad'
            ? 'text-bad-600'
            : 'text-brand-600';

  const body = (
    <>
      <p className="text-xs font-medium tracking-wide text-ink-500 uppercase">{label}</p>
      <p className={cx('mt-1 text-2xl font-semibold', toneClass)}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-500">{hint}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-lg border border-ink-200 bg-white px-4 py-3 shadow-xs transition-colors hover:border-brand-200 hover:bg-brand-50"
      >
        {body}
      </Link>
    );
  }
  return <div className="rounded-lg border border-ink-200 bg-white px-4 py-3 shadow-xs">{body}</div>;
}

/** Expandable disclosure used for calculation breakdowns. */
export function Disclosure({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="cursor-pointer text-xs font-medium text-brand-600 hover:underline">{summary}</summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

export { cx };
