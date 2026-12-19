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
  fill,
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
import { registerEntry, setCounterReader } from './furigana.js';
import { countValue, kanaOf, templateCounters, type JaReadings } from './jaReadings.js';

export type AppKey = keyof AppMessages;
/** Japanese writing for a child: kanji, kanji with readings above, or kana only. */
export type JaScript = 'kanji' | 'furigana' | 'kana';

const LOCALE_KEY = 'locale';
/** The writing in effect on this phone, for the first screen before /me answers. */
const SCRIPT_KEY = 'ja_script';
/** Whose writing that is and whether the account still has to be told (see `ScriptSync`). */
const SCRIPT_SYNC_KEY = 'ja_script_sync';
const isScript = (s: unknown): s is JaScript => s === 'kanji' || s === 'furigana' || s === 'kana';

/**
 * The writing belongs to the child's account (member.jaScript) and follows the child to another
 * phone; the phone keeps a copy. `dirty`: chosen here and not yet saved on the account (offline).
 * `legacy`: the phone-wide choice from app versions that kept it only on the phone; every child
 * on this phone whose account has none yet gets it, so nobody's screen changes after the update.
 */
interface ScriptSync {
  member: string;
  dirty: boolean;
  legacy?: JaScript;
}
const loaders = import.meta.glob<{ default: Dict }>('../../../../packages/i18n/generated/app/*.json');
const loaded = new Map<string, Dict>([[SOURCE_LOCALE, pl as Dict]]);

/** Japanese only: readings of counted numbers, dates and weekdays (lib/jaReadings.ts). A chunk of its own. */
let readingsLoaded: JaReadings | undefined;
async function loadReadings(): Promise<JaReadings | undefined> {
  readingsLoaded ??= (await import('../../../../packages/i18n/generated/readings/ja.json')).default as JaReadings;
  return readingsLoaded;
}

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
  /** The child's choice of Japanese writing (from the account; a copy is kept on the phone). */
  private chosen = $state<JaScript>('kanji');
  private sync: ScriptSync | null = null;
  private legacy: JaScript | undefined;
  /** An adult is logged in: adults always read standard spelling, whatever the child chose on this phone. */
  private adult = $state(false);
  /** Lookup order: kana (when chosen), the language, English, Polish. */
  private chain = $state.raw<readonly (Dict | undefined)[]>([pl as Dict]);
  private kana: Dict | undefined;
  /** Japanese: how numbers with counters, dates and weekdays are read (undefined in every other language). */
  readings: JaReadings | undefined;
  private counters: ReturnType<typeof templateCounters> | undefined;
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
    if (isScript(script)) this.chosen = script;
    try {
      const sync = JSON.parse((await Preferences.get({ key: SCRIPT_SYNC_KEY })).value ?? 'null') as Partial<ScriptSync> | null;
      if (sync && typeof sync.member === 'string') this.sync = { member: sync.member, dirty: !!sync.dirty, ...(isScript(sync.legacy) ? { legacy: sync.legacy } : {}) };
    } catch {
      /* unreadable: as if never synced */
    }
    // Stored by a version that knew nothing of accounts: the phone-wide choice.
    this.legacy = this.sync ? this.sync.legacy : isScript(script) ? script : undefined;
    this.saved = saved;
    const phone = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
    await this.use(isLocale(saved) ? saved : signedIn ? SOURCE_LOCALE : matchLocale(phone));
  }

  /** Switches the language (dictionaries are loaded first, so no half-translated frame). */
  async use(code: string, remember = true): Promise<void> {
    if (!isLocale(code)) code = FALLBACK_LOCALE;
    this.wanted = code;
    const [dict, en, kana, readings] = await Promise.all([
      load(code),
      code === SOURCE_LOCALE ? undefined : load(FALLBACK_LOCALE),
      code === 'ja' ? load('ja-kana') : undefined,
      code === 'ja' ? loadReadings() : undefined,
    ]);
    if (this.wanted !== code) return; // a later call won
    // Every /me comes through here: the same language again must not re-render the texts.
    if (code !== this.applied) {
      this.applied = code;
      this.kana = kana;
      this.readings = readings;
      this.counters = readings && templateCounters(readings);
      setCounterReader(this.counters ?? null);
      this.locale = code;
      this.rebuild(dict, en);
    }
    if (typeof document !== 'undefined') document.documentElement.lang = code;
    if (remember && this.saved !== code) {
      this.saved = code;
      await Preferences.set({ key: LOCALE_KEY, value: code });
    }
  }

  /**
   * The child's choice of Japanese writing (kept for the child while an adult uses the phone).
   * Remembered on the phone and marked as not yet saved on the account: `session.setJaScript`
   * sends it and calls `scriptUploaded`.
   */
  async setScript(script: JaScript, remember = true): Promise<void> {
    this.chosen = script;
    this.rebuild(loaded.get(this.locale), loaded.get(FALLBACK_LOCALE));
    if (!remember) return;
    if (this.sync) this.sync = { ...this.sync, dirty: true };
    await this.saveScript();
  }

  private async saveScript(): Promise<void> {
    await Preferences.set({ key: SCRIPT_KEY, value: this.chosen });
    if (this.sync) await Preferences.set({ key: SCRIPT_SYNC_KEY, value: JSON.stringify(this.sync) });
  }

  /**
   * The writing of the child now on screen: what was chosen on this phone and not yet saved wins,
   * then the account's, then the phone-wide choice of an older app version, else standard kanji.
   */
  private async adoptScript(member: { id: string; jaScript?: JaScript }): Promise<void> {
    const own = this.sync?.member === member.id;
    const keep = own && this.sync!.dirty;
    const script = keep ? this.chosen : isScript(member.jaScript) ? member.jaScript : (this.legacy ?? 'kanji');
    const dirty = keep || (!isScript(member.jaScript) && !!this.legacy);
    if (own && this.sync!.dirty === dirty && this.chosen === script) return;
    this.sync = { member: member.id, dirty, ...(this.legacy ? { legacy: this.legacy } : {}) };
    if (this.chosen !== script) {
      this.chosen = script;
      this.rebuild(loaded.get(this.locale), loaded.get(FALLBACK_LOCALE));
    }
    await this.saveScript();
  }

  /** The writing to save on `memberId`'s account (PATCH /v1/me `jaScript`), if it is not there yet. */
  scriptToUpload(memberId: string): JaScript | null {
    return this.sync?.member === memberId && this.sync.dirty ? this.chosen : null;
  }

  /** The account now holds `script`. */
  async scriptUploaded(memberId: string, script: JaScript): Promise<void> {
    if (this.sync?.member !== memberId || !this.sync.dirty || this.chosen !== script) return;
    this.sync = { ...this.sync, dirty: false };
    await this.saveScript();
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
  async follow(member: { id?: string; locale?: string; role: 'parent' | 'child'; jaScript?: JaScript }): Promise<void> {
    await this.use(member.locale ?? SOURCE_LOCALE);
    if (member.role === 'child' && member.id) await this.adoptScript({ id: member.id, jaScript: member.jaScript });
    this.setAudience(member.role === 'parent' ? 'adult' : 'child');
  }

  private rebuild(dict: Dict | undefined, en: Dict | undefined): void {
    const useKana = this.locale === 'ja' && this.script === 'kana';
    this.chain = [useKana ? this.kana : undefined, dict, this.locale === SOURCE_LOCALE ? undefined : en, pl as Dict];
  }

  lookup(key: string, vars?: Vars): string | undefined {
    if (this.locale !== 'ja' || this.script === 'kanji') return translate(this.locale, this.chain, key, vars);
    if (this.script === 'kana') return this.kanaCounted(key, vars) ?? translate(this.locale, this.chain, key, vars);
    const text = translate(this.locale, this.chain, key, vars);
    // 漢字＋ふりがな: remember which kana belong to this text; furigana.ts puts them above the kanji on a child's screens.
    // A text without a kana twin (no kanji of its own, or only a counter after a number) still gets
    // the readings a counted number or a date brings: it is its own twin.
    const ja = this.chain[1];
    const twin = this.kana?.[key] ?? (vars ? ja?.[key] : undefined);
    if (text !== undefined && twin != null) {
      const appName = ja?.['app.name'];
      registerEntry(text, ja?.[key], twin, typeof appName === 'string' ? { app_name: appName, ...vars } : vars);
    }
    return text;
  }

  /**
   * かな: a kana text that keeps a counter in kanji after a number ("{count}日 れんぞく", because the
   * reading depends on the number) gets it spelled out: 7 -> なのか れんぞく, 11 -> 11にち れんぞく.
   * Undefined when the text has no such counter.
   */
  private kanaCounted(key: string, vars?: Vars): string | undefined {
    // No kana twin: the text has no kanji but, possibly, such a counter ("{count}日").
    const entry = this.kana?.[key] ?? this.chain[1]?.[key];
    const counters = this.counters;
    if (entry == null || !counters || !vars) return undefined;
    const form = typeof entry === 'string' ? entry : entry.other;
    if (!form) return undefined;
    let found = false;
    const spelled = form.replace(/\{(\w+)\}(\p{Script=Han})/gu, (whole, name: string, next: string) => {
      const n = counters.kanji.has(next) ? countValue(vars[name]) : null;
      const read = n === null ? null : counters.read(n, next);
      if (!read) return whole;
      found = true;
      return kanaOf(read);
    });
    if (!found) return undefined;
    const appName = this.kana?.['app.name'] ?? this.chain[1]?.['app.name'];
    return fill(spelled, typeof appName === 'string' ? { app_name: appName, ...vars } : vars);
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
