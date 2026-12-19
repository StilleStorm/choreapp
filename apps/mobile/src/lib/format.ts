/** Dates, numbers and lists in the app language (Intl) plus counted nouns from the dictionaries. */
import { parseDate, type LocalDate } from '@choreapp/core';
import { intlTag, t } from './i18n.svelte.js';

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

/** "wtorek" */
export function weekdayName(date: LocalDate): string {
  return dateFormat({ timeZone: 'UTC', weekday: 'long' }).format(utc(date));
}

/**
 * Intl's short weekday. pt-PT gives the whole word ("segunda") where every other language gives
 * an abbreviation, so Portuguese is cut to its usual three letters with a dot ("seg.").
 */
function shortWeekday(instant: number): string {
  const short = dateFormat({ timeZone: 'UTC', weekday: 'short' }).format(instant);
  return intlTag().startsWith('pt') ? short.slice(0, 3) + '.' : short;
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
  return dateFormat({ timeZone: 'UTC', weekday: 'long' }).format(Date.UTC(2024, 0, isoDay));
}

/** "24 listopada" */
export function dayMonth(date: LocalDate): string {
  return dateFormat({ timeZone: 'UTC', day: 'numeric', month: 'long' }).format(utc(date));
}

/** "Wtorek, 24 listopada" */
export function longDate(date: LocalDate): string {
  return capitalize(dateFormat({ timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(utc(date)));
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
  return new Intl.RelativeTimeFormat(intlTag(), { numeric: 'auto' }).format(diff, 'day');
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
  return t('fmt.days', { count: n });
}

export function clockTime(epochMs: number, tz: string): string {
  return dateFormat({ timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(epochMs);
}

export function dateTime(epochMs: number, tz: string): string {
  return dateFormat({ timeZone: tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(epochMs);
}

/** Joins short facts on one line ("Codziennie · 10 pkt"); Japanese uses 「・」. */
export function metaJoin(parts: readonly (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(intlTag().startsWith('ja') ? '・' : ' · ');
}
