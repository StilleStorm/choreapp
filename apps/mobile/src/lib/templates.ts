/**
 * The parent's task menu (templates) and the forms around it. Pure helpers,
 * kept free of newer JS (no Array.at, structuredClone, Object.hasOwn) for old
 * Android WebViews.
 */
import { addDays, isoWeekday, parseDate, type LocalDate, type Recurrence, type Weekday } from '@choreapp/core';
import type { TaskDto, TemplateDto } from '@choreapp/shared';
import { dayMonth, nameList, relativeDay } from './format.js';
import { t, tMaybe } from './i18n.svelte.js';

/** @deprecated Import it from `#lib/format.js`. */
export { nameList };

/** The short status under a menu entry. */
export function templateBadge(tpl: TemplateDto, nameOf: (id: string) => string | undefined, today: LocalDate): string {
  const namesOf = (ids: string[]) => ids.map(nameOf).filter((n): n is string => !!n);
  const recurring = tpl.recurrence.kind !== 'once';
  const running = namesOf(tpl.activeMembers);
  if (recurring && running.length > 0) return t('templates.badge_running', { names: nameList(running) });
  if (tpl.upcoming > 0 && tpl.lastDate) {
    // An older server sends no upcomingMembers; its activeMembers are the one-offs' children.
    const names = namesOf(tpl.upcomingMembers ?? (recurring ? [] : tpl.activeMembers));
    // For a recurring template this is a day changed by hand after its series ended.
    const when = relativeDay(tpl.lastDate, today);
    return names.length > 0 ? t('templates.badge_assigned_names', { when, names: nameList(names) }) : t('templates.badge_assigned', { when });
  }
  if (recurring) return t('templates.badge_not_assigned');
  if (tpl.lastDate) {
    const date = dayMonth(tpl.lastDate);
    return t('templates.badge_last', { date });
  }
  return t('templates.badge_never');
}

/** Children who already have the mission from a template, by what they have it on. */
export interface TemplateHolders {
  /** On a recurring series from it that goes on after today. */
  series: string[];
  /** On a one-off from it for today or later. */
  once: string[];
}

/**
 * Who already has the mission: exactly the assignments the template's page
 * lists with a "Zmień" button (its active series and its one-offs from today
 * on). Read from GET /templates/:id; the member lists cover old servers and
 * one-offs past the page's limit.
 */
export function templateHolders(tpl: TemplateDto): TemplateHolders {
  const uniq = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) === i);
  const recurring = tpl.recurrence.kind !== 'once';
  const series: string[] = [];
  for (const s of tpl.activeSeries) series.push(...s.assignees);
  if (recurring) series.push(...tpl.activeMembers);
  const once: string[] = [];
  for (const o of tpl.upcomingOnce ?? []) once.push(...o.assignees);
  once.push(...(tpl.upcomingMembers ?? (recurring ? [] : tpl.activeMembers)));
  return { series: uniq(series), once: uniq(once) };
}

/**
 * Under the children in the "Zleć" form: the chosen ones who already have the
 * mission would get it a second time. A note, not a block; null when none.
 */
export function alreadyHasNote(chosen: string[], holders: TemplateHolders, nameOf: (id: string) => string | undefined): string | null {
  const dup = chosen.filter((id) => holders.series.indexOf(id) >= 0 || holders.once.indexOf(id) >= 0);
  const names = dup.map(nameOf).filter((n): n is string => !!n);
  if (names.length === 0) return null;
  const onSeries = dup.some((id) => holders.series.indexOf(id) >= 0);
  const button = onSeries ? t('parent_task.change_series_button') : t('parent_task.change_assigned_button');
  return t('parent_tasks_assign.already_has_note', { count: names.length, names: nameList(names), button });
}

/**
 * A new assignment's form, filled from the template: today, the suggested
 * children (or the only child), its defaults. Children who already have the
 * mission are not suggested (a second "Zleć" to add a child must not give the
 * first one the mission twice). Shaped like a TaskDto because that is what
 * the task form is seeded with.
 */
export function assignmentFromTemplate(t: TemplateDto, today: LocalDate, childIds: string[]): TaskDto {
  const holders = templateHolders(t);
  const free = childIds.filter((id) => holders.series.indexOf(id) < 0 && holders.once.indexOf(id) < 0);
  const assignees = t.defaultAssignees.filter((id) => free.indexOf(id) >= 0);
  return {
    id: '',
    seriesId: '',
    title: t.title,
    icon: t.icon,
    description: t.description,
    points: t.points,
    sharedMode: t.sharedMode,
    startDate: today,
    endDate: null,
    dueTime: t.dueTime,
    recurrence: t.recurrence,
    recurrenceText: t.recurrenceText,
    assignees: assignees.length > 0 ? assignees : childIds.length === 1 && free.length === 1 ? [free[0]!] : [],
    nextDate: null,
    hasHistory: false,
    templateId: t.id,
  };
}

/** A series opened in the series editor: changes start tomorrow at the earliest. */
export function seriesFormStart(t: TaskDto, today: LocalDate): TaskDto {
  const tomorrow = addDays(today, 1);
  return { ...t, startDate: t.startDate < tomorrow ? tomorrow : t.startDate };
}

// --- Recurrence fields shared by the task and template forms ---------------

export type RecurrenceMode = 'once' | 'daily' | 'days' | 'everyN' | 'monthly';

export interface RecurrenceState {
  mode: RecurrenceMode;
  days: Weekday[];
  interval: number;
  monthDay: number;
}

export function recurrenceState(r: Recurrence | null | undefined, today: LocalDate): RecurrenceState {
  return {
    mode: !r ? 'once' : r.kind === 'weekly' ? (r.interval > 1 ? 'everyN' : 'days') : r.kind,
    days: r && r.kind === 'weekly' ? [...r.days] : [isoWeekday(today) as Weekday],
    interval: r && r.kind === 'weekly' && r.interval > 1 ? r.interval : 2,
    monthDay: r && r.kind === 'monthly' ? r.day : parseDate(today).d,
  };
}

export function recurrenceOf(s: RecurrenceState): Recurrence {
  switch (s.mode) {
    case 'once':
      return { kind: 'once' };
    case 'daily':
      return { kind: 'daily' };
    case 'days':
      return { kind: 'weekly', interval: 1, days: s.days };
    case 'everyN':
      return { kind: 'weekly', interval: s.interval, days: s.days };
    case 'monthly':
      return { kind: 'monthly', day: s.monthDay };
  }
}
