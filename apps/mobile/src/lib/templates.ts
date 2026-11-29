/**
 * The parent's task menu (templates) and the forms around it. Pure helpers,
 * kept free of newer JS (no Array.at, structuredClone, Object.hasOwn) for old
 * Android WebViews.
 */
import { addDays, isoWeekday, parseDate, type LocalDate, type Recurrence, type Weekday } from '@choreapp/core';
import type { TaskDto, TemplateDto } from '@choreapp/shared';
import { dayMonth } from './format.js';

/** "Ola", "Ola i Zosia", "Ola, Zosia i Kuba" (names stay as typed, no declension). */
export function nameList(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} i ${names[names.length - 1]}`;
}

/** The short status under a menu entry. */
export function templateBadge(t: TemplateDto, nameOf: (id: string) => string | undefined, today: LocalDate): string {
  const namesOf = (ids: string[]) => ids.map(nameOf).filter((n): n is string => !!n);
  const recurring = t.recurrence.kind !== 'once';
  const running = namesOf(t.activeMembers);
  if (recurring && running.length > 0) return `Trwa: ${nameList(running)}`;
  if (t.upcoming > 0 && t.lastDate) {
    // An older server sends no upcomingMembers; its activeMembers are the one-offs' children.
    const names = namesOf(t.upcomingMembers ?? (recurring ? [] : t.activeMembers));
    // For a recurring template this is a day changed by hand after its series ended.
    const when = t.lastDate === today ? 'dziś' : t.lastDate === addDays(today, 1) ? 'jutro' : dayMonth(t.lastDate);
    return names.length > 0 ? `Zlecone na ${when}: ${nameList(names)}` : `Zlecone na ${when}`;
  }
  if (recurring) return 'Nie zlecone';
  if (t.lastDate) return `Ostatnio ${dayMonth(t.lastDate)}`;
  return 'Jeszcze nie zlecone';
}

/**
 * A new assignment's form, filled from the template: today, the suggested
 * children (or the only child), its defaults. Shaped like a TaskDto because
 * that is what the task form is seeded with.
 */
export function assignmentFromTemplate(t: TemplateDto, today: LocalDate, childIds: string[]): TaskDto {
  const assignees = t.defaultAssignees.filter((id) => childIds.indexOf(id) >= 0);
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
    assignees: assignees.length > 0 ? assignees : childIds.length === 1 ? [childIds[0]!] : [],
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
