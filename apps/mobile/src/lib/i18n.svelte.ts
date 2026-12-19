/**
 * App language. Texts live in dictionaries built from docs/i18n (packages/i18n);
 * screens call `t('screen.key', { vars })`. `t` reads reactive state, so a
 * template that calls it re-renders when the language changes. Do not keep
 * translated strings in module-level constants: call `t` where the text is used.
 */
import { Preferences } from '@capacitor/preferences';
import {
  FALLBACK_LOCALE,
  SOURCE_LOCALE,
  escapeVars,
  isLocale,
  localeInfo,
  matchLocale,
  translate,
  type AppMessages,
  type Dict,
  type LocaleInfo,
  type Vars,
  type VarsArg,
} from '@choreapp/i18n';
import pl from '@choreapp/i18n/generated/app/pl.json';
import { registerEntry } from './furigana.js';

export type AppKey = keyof AppMessages;
/** Japanese writing for a child: kanji, kanji with readings above, or kana only. */
export type JaScript = 'kanji' | 'furigana' | 'kana';

const LOCALE_KEY = 'locale';
const SCRIPT_KEY = 'ja_script';
const loaders = import.meta.glob<{ default: Dict }>('../../../../packages/i18n/generated/app/*.json');
const loaded = new Map<string, Dict>([[SOURCE_LOCALE, pl as Dict]]);

async function load(name: string): Promise<Dict | undefined> {
  const hit = loaded.get(name);
  if (hit) return hit;
  const loader = Object.entries(loaders).find(([path]) => path.endsWith(`/${name}.json`))?.[1];
  if (!loader) return undefined;
  const dict = (await loader()).default;
  loaded.set(name, dict);
  return dict;
}

class I18n {
  /** Language code from LOCALES (packages/i18n). */
  locale = $state(SOURCE_LOCALE);
  /** The child's choice of Japanese writing, stored on the phone. */
  private chosen = $state<JaScript>('kanji');
  /** An adult is logged in: adults always read standard spelling, whatever the child chose on this phone. */
  private adult = $state(false);
  /** Lookup order: kana (when chosen), the language, English, Polish. */
  private chain = $state.raw<readonly (Dict | undefined)[]>([pl as Dict]);
  private kana: Dict | undefined;
  private wanted = SOURCE_LOCALE;
  /** What Preferences holds, so an unchanged language is not written again on every /me. */
  private saved: string | null = null;
  private applied: string | null = null;

  /** Japanese writing in effect: the child's choice, or standard spelling for an adult. */
  get script(): JaScript {
    return this.adult ? 'kanji' : this.chosen;
  }

  get info(): LocaleInfo {
    return localeInfo(this.locale);
  }

  /**
   * First start: the saved language, else Polish for an install that was
   * already signed in before languages existed, else the phone's language.
   */
  async init(signedIn: boolean): Promise<void> {
    const saved = (await Preferences.get({ key: LOCALE_KEY })).value;
    const script = (await Preferences.get({ key: SCRIPT_KEY })).value;
    if (script === 'kanji' || script === 'furigana' || script === 'kana') this.chosen = script;
    this.saved = saved;
    const phone = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
    await this.use(isLocale(saved) ? saved : signedIn ? SOURCE_LOCALE : matchLocale(phone));
  }

  /** Switches the language (dictionaries are loaded first, so no half-translated frame). */
  async use(code: string, remember = true): Promise<void> {
    if (!isLocale(code)) code = FALLBACK_LOCALE;
    this.wanted = code;
    const [dict, en, kana] = await Promise.all([
      load(code),
      code === SOURCE_LOCALE ? undefined : load(FALLBACK_LOCALE),
      code === 'ja' ? load('ja-kana') : undefined,
    ]);
    if (this.wanted !== code) return; // a later call won
    // Every /me comes through here: the same language again must not re-render the texts.
    if (code !== this.applied) {
      this.applied = code;
      this.kana = kana;
      this.locale = code;
      this.rebuild(dict, en);
    }
    if (typeof document !== 'undefined') document.documentElement.lang = code;
    if (remember && this.saved !== code) {
      this.saved = code;
      await Preferences.set({ key: LOCALE_KEY, value: code });
    }
  }

  /** The child's choice of Japanese writing (kept for the child while an adult uses the phone). */
  async setScript(script: JaScript, remember = true): Promise<void> {
    this.chosen = script;
    this.rebuild(loaded.get(this.locale), loaded.get(FALLBACK_LOCALE));
    if (remember) await Preferences.set({ key: SCRIPT_KEY, value: script });
  }

  /** Who reads the screen: for an adult the child's kana/furigana choice is not applied (nor changed). */
  setAudience(audience: 'adult' | 'child'): void {
    const adult = audience === 'adult';
    if (adult === this.adult) return;
    this.adult = adult;
    this.rebuild(loaded.get(this.locale), loaded.get(FALLBACK_LOCALE));
  }

  /**
   * The language and writing of the account now on screen. Call it before the
   * account's data is shown, so no frame mixes two accounts' languages.
   */
  async follow(member: { locale?: string; role: 'parent' | 'child' }): Promise<void> {
    await this.use(member.locale ?? SOURCE_LOCALE);
    this.setAudience(member.role === 'parent' ? 'adult' : 'child');
  }

  private rebuild(dict: Dict | undefined, en: Dict | undefined): void {
    const useKana = this.locale === 'ja' && this.script === 'kana';
    this.chain = [useKana ? this.kana : undefined, dict, this.locale === SOURCE_LOCALE ? undefined : en, pl as Dict];
  }

  lookup(key: string, vars?: Vars): string | undefined {
    const text = translate(this.locale, this.chain, key, vars);
    // 漢字＋ふりがな: remember which kana belong to this text; furigana.ts puts them above the kanji on a child's screens.
    if (text !== undefined && this.kana?.[key] != null && this.locale === 'ja' && this.script === 'furigana') {
      const ja = this.chain[1];
      const appName = ja?.['app.name'];
      registerEntry(text, ja?.[key], this.kana[key], typeof appName === 'string' ? { app_name: appName, ...vars } : vars);
    }
    return text;
  }

  /** The kana spelling of a text (Japanese only), for readings above kanji. */
  reading(key: string, vars?: Vars): string | undefined {
    return this.kana ? translate(this.locale, [this.kana], key, vars) : undefined;
  }
}

export const i18n = new I18n();

/** Text for a key from the catalogue; variables are checked against the Polish source. */
export function t<K extends AppKey>(key: K, ...[vars]: VarsArg<AppMessages, K>): string {
  return i18n.lookup(key, vars) ?? key;
}

/** For keys built at run time (`err.${code}`, `task_icon.${id}`): undefined when there is no such text. */
export function tMaybe(key: string, vars?: Vars): string | undefined {
  return i18n.lookup(key, vars);
}

/** For the few texts that carry markup (`<strong>`): variables are escaped, render with {@html}. */
export function tHtml<K extends AppKey>(key: K, ...[vars]: VarsArg<AppMessages, K>): string {
  return i18n.lookup(key, escapeVars(vars)) ?? key;
}

/** BCP 47 tag of the current language for Intl formatters. */
export function intlTag(): string {
  return i18n.info.intl;
}
