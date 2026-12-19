/** A task's recurrence as text in the app language (packages/core only says what it is). */
import { summarizeRecurrence, type Recurrence, type Weekday } from '@choreapp/core';
import { isoWeekdayShort } from './format.js';
import { intlTag, t } from './i18n.svelte.js';

/** "pon., śr., pt." */
function dayList(days: readonly Weekday[]): string {
  return days.map(isoWeekdayShort).join(intlTag().startsWith('ja') ? '・' : ', ');
}

/** "Codziennie", "Co tydzień: pon., śr.", "Co 2 tyg.: sob.", "Co miesiąc, 15." */
export function recurrenceText(r: Recurrence): string {
  const s = summarizeRecurrence(r);
  switch (s.kind) {
    case 'once':
      return t('core.recurrence_once');
    case 'daily':
      return t('core.recurrence_daily');
    case 'weekly':
      return t('core.recurrence_weekly', { days: dayList(s.days) });
    case 'everyNWeeks':
      // `count` lets a language pick a plural form by the number of weeks.
      return t('core.recurrence_every_n_weeks', { interval: s.interval, count: s.interval, days: dayList(s.days) });
    case 'monthly':
      return t(s.orLastDay ? 'core.recurrence_monthly_late' : 'core.recurrence_monthly', { day: s.day });
  }
}
