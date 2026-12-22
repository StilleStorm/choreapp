/** Dates, numbers and lists in the app language (Intl) plus counted nouns from the dictionaries. */
import { parseDate, type LocalDate } from '@choreapp/core';
import { registerFormatted, registerSegments } from './furigana.js';
import { i18n, intlTag, t } from './i18n.svelte.js';
import { counted, writtenDate, writtenRelativeDay, type JaReadings, type Written } from './jaReadings.js';

const cache = new Map<string, Intl.DateTimeFormat>();

function dateFormat(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = intlTag() + JSON.stringify(options);
  let f = cache.get(key);
  if (!f) cache.set(key, (f = new Intl.DateTimeFormat(intlTag(), options)));
  return f;
}

/** A calendar day as a UTC instant, formatted with timeZone UTC, so the phone's zone never shifts it. */
function utc(date: LocalDate): number {
  const { y, m, d } = parseDate(date);
  return Date.UTC(y, m - 1, d);
}

/**
 * Japanese for a child who reads kana or kanji with readings above (かな, 漢字＋ふりがな): what
 * Intl writes (12月19日土曜日, 昨日) is spelled in kana, or its readings are handed to the
 * furigana layer. Undefined for everyone else, adults included: Intl's text as it is.
 */
function jaChild(): JaReadings | undefined {
  return i18n.locale === 'ja' && i18n.script !== 'kanji' ? i18n.readings : undefined;
}

/** Kana as it is; kanji with the readings registered for wherever this exact string is shown. */
function jaShown(w: Written): string {
  if (i18n.script === 'kana') return w.kana;
  const shown = w.segments.map((s) => (typeof s === 'string' ? s : s.base)).join('');
  registerSegments(shown, w.segments);
  return shown;
}

/** A date or a weekday; `instant` is formatted in the time zone of `options` (UTC for calendar days). */
function formatDate(options: Intl.DateTimeFormatOptions, instant: number): string {
  const ja = jaChild();
  if (!ja) return dateFormat(options).format(instant);
  // Only calendar days (UTC) are formatted with a weekday, so the weekday is the UTC one.
  const isoWeekday = new Date(instant).getUTCDay() || 7;
  return jaShown(writtenDate(ja, dateFormat(options).formatToParts(instant), isoWeekday));
}

/** "wtorek" */
export function weekdayName(date: LocalDate): string {
  return formatDate({ timeZone: 'UTC', weekday: 'long' }, utc(date));
}

/**
 * Intl's short weekday. pt-PT gives the whole word ("segunda") where every other language gives
 * an abbreviation, so Portuguese is cut to its usual three letters with a dot ("seg.").
 * Vietnamese: Intl's "Thứ 2" … "CN" become the calendars' own short form "T2" … "CN".
 */
function shortWeekday(instant: number): string {
  const short = formatDate({ timeZone: 'UTC', weekday: 'short' }, instant);
  if (intlTag().startsWith('pt')) return short.slice(0, 3) + '.';
  if (intlTag().startsWith('vi')) return short.replace(/^Thứ\s*(\d)$/, 'T$1');
  return short;
}

/**
 * "wt" – a column header of the week grid, where seven of them share the phone's width:
 * no trailing dot, and Polish Sunday ("niedz.") keeps the "nd" the grid always had.
 */
export function weekdayShort(date: LocalDate): string {
  const short = shortWeekday(utc(date)).replace(/\.$/, '');
  return short === 'niedz' ? 'nd' : short;
}

/** Short name of an ISO weekday (1 = Monday … 7 = Sunday) for day pickers and recurrence summaries. */
export function isoWeekdayShort(isoDay: number): string {
  // 2024-01-01 was a Monday.
  return shortWeekday(Date.UTC(2024, 0, isoDay));
}

/** Full name of an ISO weekday (1 = Monday … 7 = Sunday). */
export function isoWeekdayLong(isoDay: number): string {
  return formatDate({ timeZone: 'UTC', weekday: 'long' }, Date.UTC(2024, 0, isoDay));
}

/** "24 listopada" */
export function dayMonth(date: LocalDate): string {
  return formatDate({ timeZone: 'UTC', day: 'numeric', month: 'long' }, utc(date));
}

/** "24 lis" – short month, for tight badges. */
export function dayMonthShort(date: LocalDate): string {
  return formatDate({ timeZone: 'UTC', day: 'numeric', month: 'short' }, utc(date));
}

/** "Wtorek, 24 listopada" */
export function longDate(date: LocalDate): string {
  return capitalize(formatDate({ timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }, utc(date)));
}

export function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase(intlTag()) + s.slice(1);
}

/** "Ola, Zosia i Kuba" in the app language. Names are never inflected. */
export function nameList(names: readonly string[]): string {
  return new Intl.ListFormat(intlTag(), { style: 'long', type: 'conjunction' }).format(names);
}

/**
 * Under a reported task on the child's screen: "Czeka na sprawdzenie: Mama i Tata".
 * Names stay as typed; with no adult's name, a neutral word for a parent.
 */
export function waitingFor(parentNames: readonly string[]): string {
  const names = parentNames.map((n) => n.trim()).filter(Boolean);
  return t('task_card.waiting_for', { parent: names.length > 0 ? nameList(names) : t('fmt.parent_acc_both') });
}

/** Relative day label used on task cards: "dziś", "jutro", "wczoraj", "3 dni temu", else the date. */
export function relativeDay(date: LocalDate, today: LocalDate): string {
  const diff = Math.round((utc(date) - utc(today)) / 86_400_000);
  if (diff > 1) return dayMonth(date);
  const text = new Intl.RelativeTimeFormat(intlTag(), { numeric: 'auto' }).format(diff, 'day');
  // Vietnamese Intl capitalises "Hôm qua", "Ngày mai"; the label also stands inside sentences.
  if (intlTag().startsWith('vi')) return text.charAt(0).toLocaleLowerCase('vi') + text.slice(1);
  const ja = jaChild();
  const written = ja && writtenRelativeDay(ja, text);
  return written ? jaShown(written) : text;
}

/** A plain number in the app language ("1,5" / "1.5"). */
export function number(n: number, fractionDigits = 0): string {
  return new Intl.NumberFormat(intlTag(), { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(n);
}

/** "5 punktów" */
export function points(n: number): string {
  return t('fmt.points', { count: n });
}

/** "2 urządzenia" */
export function devices(n: number): string {
  return t('fmt.devices', { count: n });
}

/** A child's device status in Settings: "Bez telefonu" or "2 urządzenia". */
export function deviceStatus(n: number): string {
  return n > 0 ? devices(n) : t('fmt.no_device');
}

/**
 * Under the streak counter while today is still in progress (the counter only
 * grows once the whole day is done). Empty when nothing is left.
 */
export function streakHint(left: number): string {
  return left <= 0 ? '' : t('fmt.streak_hint', { count: left });
}

/** "3 dni" */
export function days(n: number): string {
  const text = t('fmt.days', { count: n });
  // Japanese with readings: 7日 keeps its reading (なのか) inside the sentence it is put into.
  if (jaChild() && i18n.script === 'furigana') registerFormatted(text);
  return text;
}

/**
 * A number of days for a big counter (the streak): the digits, shown large, and what follows
 * them. Japanese: `digits` + 日, or にち after them in kana; a number read as one word (7日 =
 * なのか) has no digits to enlarge and comes whole in `rest`. Null where the language puts the
 * word elsewhere: show the plain number.
 */
export function daysCounter(n: number): { digits: string; rest: string } | null {
  if (i18n.locale !== 'ja') return null;
  const text = days(n);
  const digits = /^\d+/.exec(text)?.[0] ?? '';
  const rest = text.slice(digits.length);
  if (i18n.script !== 'furigana' || !jaChild()) return { digits, rest };
  // Readings above: one reading over digits and counter cannot be cut in two.
  const read = counted(jaChild()!, n, rest);
  if (!read) return { digits, rest };
  if (read.length === 1) return { digits: '', rest: text };
  registerSegments(rest, read.slice(1));
  return { digits, rest };
}

export function clockTime(epochMs: number, tz: string): string {
  return dateFormat({ timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(epochMs);
}

export function dateTime(epochMs: number, tz: string): string {
  return formatDate({ timeZone: tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }, epochMs);
}

/** Joins short facts on one line ("Codziennie · 10 pkt"); Japanese uses 「・」. */
export function metaJoin(parts: readonly (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(intlTag().startsWith('ja') ? '・' : ' · ');
}
