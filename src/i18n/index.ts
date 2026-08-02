/**
 * Localization.
 *
 * The MVP ships Bosnian only. Adding Croatian, Serbian or English means:
 *   1. copy src/i18n/bs.ts to hr.ts / sr.ts / en.ts and translate the values;
 *   2. register it in `DICTIONARIES` below;
 *   3. resolve the locale from the user/organisation instead of the constant.
 * No component reads a hard-coded string, so nothing else has to change.
 */
import { bs, type Dictionary } from './bs';

export type Locale = 'bs' | 'hr' | 'sr' | 'en';

export const DEFAULT_LOCALE: Locale = 'bs';

const DICTIONARIES: Partial<Record<Locale, Dictionary>> = {
  bs,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? bs;
}

/** Interpolate {placeholders} in a translated string. */
export function t(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export type { Dictionary };
export { bs };
