/** Every language the app speaks. Adding one = translations in docs/i18n + one row here. */
export interface LocaleInfo {
  /** Dictionary code, stored in member.locale. */
  code: string;
  /** Name in the language itself, shown in the picker. */
  name: string;
  /** BCP 47 tag for Intl (dates, numbers, lists). */
  intl: string;
  /** Tag for plural rules when it differs from `intl` (pt: CLDR "one" covers 0 in pt-BR). */
  plural?: string;
  /** Google Play listing language. */
  play: string;
  script: 'latin' | 'cyrillic' | 'cjk';
  /** `beta` languages may fall back to English for missing texts. */
  status: 'stable' | 'beta';
}

export const SOURCE_LOCALE = 'pl';
export const FALLBACK_LOCALE = 'en';

export const LOCALES: readonly LocaleInfo[] = [
  { code: 'pl', name: 'Polski', intl: 'pl-PL', play: 'pl-PL', script: 'latin', status: 'stable' },
  { code: 'en', name: 'English', intl: 'en-GB', play: 'en-GB', script: 'latin', status: 'stable' },
  { code: 'de', name: 'Deutsch', intl: 'de-DE', play: 'de-DE', script: 'latin', status: 'stable' },
  { code: 'uk', name: 'Українська', intl: 'uk-UA', play: 'uk', script: 'cyrillic', status: 'stable' },
  { code: 'es', name: 'Español', intl: 'es-ES', play: 'es-ES', script: 'latin', status: 'stable' },
  { code: 'fr', name: 'Français', intl: 'fr-FR', play: 'fr-FR', script: 'latin', status: 'stable' },
  { code: 'cs', name: 'Čeština', intl: 'cs-CZ', play: 'cs-CZ', script: 'latin', status: 'stable' },
  { code: 'sk', name: 'Slovenčina', intl: 'sk-SK', play: 'sk', script: 'latin', status: 'stable' },
  { code: 'lt', name: 'Lietuvių', intl: 'lt-LT', play: 'lt', script: 'latin', status: 'stable' },
  { code: 'nb', name: 'Norsk', intl: 'nb-NO', play: 'no-NO', script: 'latin', status: 'stable' },
  { code: 'sv', name: 'Svenska', intl: 'sv-SE', play: 'sv-SE', script: 'latin', status: 'stable' },
  { code: 'da', name: 'Dansk', intl: 'da-DK', play: 'da-DK', script: 'latin', status: 'stable' },
  { code: 'fi', name: 'Suomi', intl: 'fi-FI', play: 'fi-FI', script: 'latin', status: 'stable' },
  { code: 'it', name: 'Italiano', intl: 'it-IT', play: 'it-IT', script: 'latin', status: 'stable' },
  { code: 'pt', name: 'Português', intl: 'pt-PT', plural: 'pt-PT', play: 'pt-PT', script: 'latin', status: 'stable' },
  { code: 'nl', name: 'Nederlands', intl: 'nl-NL', play: 'nl-NL', script: 'latin', status: 'stable' },
  { code: 'ja', name: '日本語', intl: 'ja-JP', play: 'ja-JP', script: 'cjk', status: 'stable' },
  { code: 'vi', name: 'Tiếng Việt', intl: 'vi-VN', play: 'vi', script: 'latin', status: 'stable' },
];

export const LOCALE_CODES: readonly string[] = LOCALES.map((l) => l.code);

export function localeInfo(code: string): LocaleInfo {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]!;
}

export function isLocale(code: unknown): code is string {
  return typeof code === 'string' && LOCALE_CODES.includes(code);
}

/**
 * First supported language among BCP 47 tags (phone languages, Accept-Language),
 * else English. "no"/"nn" count as Norwegian, region and script are ignored.
 */
export function matchLocale(tags: readonly string[], fallback: string = FALLBACK_LOCALE): string {
  for (const tag of tags) {
    let base = tag.trim().toLowerCase().split(/[-_;]/)[0] ?? '';
    if (base === 'no' || base === 'nn') base = 'nb';
    const hit = LOCALES.find((l) => l.code === base && l.status === 'stable');
    if (hit) return hit.code;
  }
  return fallback;
}
