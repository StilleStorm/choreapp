import { localeInfo } from './locales.js';

export type PluralForms = Partial<Record<'zero' | 'one' | 'two' | 'few' | 'many' | 'other', string>>;
export type Entry = string | PluralForms;
export type Dict = Record<string, Entry>;
export type Vars = Record<string, string | number>;

const rules = new Map<string, Intl.PluralRules>();

function pluralForm(locale: string, forms: PluralForms, count: number): string {
  const info = localeInfo(locale);
  const tag = info.plural ?? info.intl;
  let rule = rules.get(tag);
  if (!rule) rules.set(tag, (rule = new Intl.PluralRules(tag)));
  // Fractions never reach the UI; Math.abs keeps "-1 punkt" singular.
  const category = rule.select(Math.abs(count));
  return forms[category] ?? forms.other ?? forms.many ?? forms.few ?? forms.one ?? '';
}

/** Fills `{name}` placeholders; an unknown placeholder stays visible so tests catch it. */
export function fill(text: string, vars: Vars | undefined): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/**
 * Looks a key up in the dictionaries in order (language, then fallbacks) and
 * renders it. A plural entry is chosen by `vars.count`. Returns undefined when
 * no dictionary has the key.
 */
export function translate(locale: string, dicts: readonly (Dict | undefined)[], key: string, vars?: Vars): string | undefined {
  for (let i = 0; i < dicts.length; i++) {
    const entry = dicts[i]?.[key];
    if (entry == null) continue;
    const text = typeof entry === 'string' ? entry : pluralForm(locale, entry, Number(vars?.count ?? 0));
    const appName = dicts[i]?.['app.name'];
    return fill(text, typeof appName === 'string' ? { app_name: appName, ...vars } : vars);
  }
  return undefined;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Variables escaped for texts that carry their own markup (`<strong>`), rendered with {@html}. */
export function escapeVars(vars: Vars | undefined): Vars | undefined {
  if (!vars) return vars;
  return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === 'string' ? escapeHtml(v) : v]));
}
