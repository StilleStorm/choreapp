/**
 * Japanese readings of what the dictionaries cannot spell out: a number with a counter
 * (7日 = なのか, 11日 = 11にち), dates and weekdays from Intl, relative days. For a child who
 * reads kana (kanji replaced) or kanji with readings above (ruby). The tables and the rules are
 * the editors': docs/i18n/lang/ja-readings.json (its `notes` say how to apply them), built to
 * packages/i18n/generated/readings/ja.json and loaded with the Japanese dictionaries only.
 *
 * Pure functions over that table; lib/format.ts and lib/i18n.svelte.ts decide when to call them.
 * Everything works on templates and on Intl's parts, never on a finished sentence, so a task
 * title such as 「3日目のえさ」 is never touched.
 */
import type { Segment } from './furigana.js';

export interface JaCounter {
  kanji: string;
  sense: string;
  /** Numbers read as one word together with the counter (7日 = なのか): the whole reading. */
  special: Record<string, string>;
  /** The counter's reading by the number's last digit (1分 = ぷん, 2分 = ふん). */
  byLastDigit?: Record<string, string>;
  default: string;
}

export interface JaReadings {
  month: Record<string, string>;
  dayOfMonth: Record<string, string>;
  /** ISO weekday (1 = Monday) -> げつようび */
  weekdayLong: Record<string, string>;
  weekdayShort: Record<string, string>;
  /** 今日 -> きょう … exactly as Intl.RelativeTimeFormat writes them. */
  relative: Record<string, string>;
  counters: JaCounter[];
}

/** Senses that only occur in Intl output; a counter in a dictionary text is never one of these. */
const INTL_SENSES = new Set(['date', 'month', 'relative_past', 'relative_future']);

function counter(r: JaReadings, kanji: string, sense?: string): JaCounter | undefined {
  return r.counters.find((c) => c.kanji === kanji && (sense ? c.sense === sense : !INTL_SENSES.has(c.sense)));
}

/**
 * A number with its counter. Read as one word (7日): one reading over digits and kanji.
 * Otherwise the digits stay and only the counter is read (11日: 11 + にち).
 * `sense` picks among counters written with the same kanji (日 as a date, 月 as a month);
 * without it, the counter as dictionary texts use it (日 = a number of days).
 */
export function counted(r: JaReadings, n: number, kanji: string, sense?: string): Segment[] | null {
  const c = counter(r, kanji, sense);
  if (!c || !Number.isInteger(n) || n < 0) return null;
  const whole = c.special[String(n)];
  if (whole) return [{ base: `${n}${kanji}`, reading: whole }];
  return [String(n), { base: kanji, reading: c.byLastDigit?.[String(n % 10)] ?? c.default }];
}

/** The kana spelling of segments: readings in place of what they stand above. */
export function kanaOf(segments: readonly Segment[]): string {
  return segments.map((s) => (typeof s === 'string' ? s : s.reading)).join('');
}

export const baseOf = (segments: readonly Segment[]): string => segments.map((s) => (typeof s === 'string' ? s : s.base)).join('');

/**
 * Counters that dictionary texts may keep in kanji right after a number variable ("{count}日"):
 * the kanji to look for, and the reading for a value.
 */
export function templateCounters(r: JaReadings): { kanji: ReadonlySet<string>; read: (n: number, kanji: string) => Segment[] | null } {
  const kanji = new Set(r.counters.filter((c) => c.kanji.length === 1 && !INTL_SENSES.has(c.sense)).map((c) => c.kanji));
  return { kanji, read: (n, k) => counted(r, n, k) };
}

/** An integer written with digits only (a count from the app; "1,000" or a name is not one). */
export function countValue(value: string | number | undefined): number | null {
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 ? value : null;
  return typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : null;
}

export interface Written {
  /** Standard spelling with the readings to put above it. */
  segments: Segment[];
  /** The same in kana, with a space between phrases (wakachigaki). */
  kana: string;
}

/**
 * A date from `Intl.DateTimeFormat('ja-JP').formatToParts`: 12月19日土曜日, 12月19日 17:05, 土曜日, 土.
 * Month and day follow the counter rules (4月 = しがつ, 1日 = ついたち), a weekday is read as one
 * word. Kana: a space between month and day and before a long weekday. Punctuation and times stay.
 */
export function writtenDate(r: JaReadings, parts: readonly Intl.DateTimeFormatPart[], isoWeekday: number): Written {
  const segments: Segment[] = [];
  let kana = '';
  let last: 'month' | 'day' | '' = '';
  const add = (kind: 'month' | 'day' | 'weekday' | '', segs: Segment[]): void => {
    if ((last === 'month' && kind === 'day') || (last === 'day' && kind === 'weekday')) kana += ' ';
    kana += kanaOf(segs);
    segments.push(...segs);
    last = kind === 'month' || kind === 'day' ? kind : '';
  };
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    const next = parts[i + 1];
    if (part.type === 'weekday') {
      const long = part.value.length > 1;
      const reading = (long ? r.weekdayLong : r.weekdayShort)[String(isoWeekday)];
      add(long ? 'weekday' : '', reading ? [{ base: part.value, reading }] : [part.value]);
      continue;
    }
    const unit = part.type === 'month' ? '月' : part.type === 'day' ? '日' : '';
    const segs = unit && /^\d+$/.test(part.value) && next?.type === 'literal' && next.value.startsWith(unit) ? counted(r, Number(part.value), unit, part.type === 'month' ? 'month' : 'date') : null;
    if (segs) {
      add(part.type as 'month' | 'day', segs);
      // The counter was the start of the next literal: the rest of it (a space, a bracket) follows.
      const rest = next!.value.slice(unit.length);
      if (rest) add('', [rest]);
      i++;
    } else add('', [part.value]);
  }
  return { segments, kana };
}

/**
 * A day from `Intl.RelativeTimeFormat('ja', { numeric: 'auto' })`: 今日, 明日, 昨日, 一昨日, "3 日前".
 * The counted forms lose Intl's space ("3日前"). Null when the text is none of these.
 */
export function writtenRelativeDay(r: JaReadings, text: string): Written | null {
  const word = r.relative[text];
  if (word) return { segments: [{ base: text, reading: word }], kana: word };
  const m = /^(\d+)\s*日(前|後)$/.exec(text);
  const segments = m && counted(r, Number(m[1]), `日${m[2]}`, m[2] === '前' ? 'relative_past' : 'relative_future');
  return segments ? { segments, kana: kanaOf(segments) } : null;
}
