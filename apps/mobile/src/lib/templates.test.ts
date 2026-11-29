import type { TemplateDto } from '@choreapp/shared';
import { describe, expect, it } from 'vitest';
import { assignmentFromTemplate, nameList, recurrenceOf, recurrenceState, seriesFormStart, templateBadge } from './templates.js';

const today = '2026-11-28';
const names: Record<string, string> = { o: 'Ola', z: 'Zosia', k: 'Kuba' };
const nameOf = (id: string) => names[id];

function tpl(extra: Partial<TemplateDto> = {}): TemplateDto {
  return {
    id: 't1',
    title: 'Wypuść kaczki',
    icon: 'duck',
    description: null,
    recurrence: { kind: 'once' },
    recurrenceText: 'Jednorazowo',
    points: 10,
    dueTime: null,
    sharedMode: 'each',
    defaultAssignees: [],
    activeSeries: [],
    activeMembers: [],
    lastDate: null,
    upcoming: 0,
    ...extra,
  };
}

describe('template helpers', () => {
  it('lists names the Polish way', () => {
    expect(nameList([])).toBe('');
    expect(nameList(['Ola'])).toBe('Ola');
    expect(nameList(['Ola', 'Zosia'])).toBe('Ola i Zosia');
    expect(nameList(['Ola', 'Zosia', 'Kuba'])).toBe('Ola, Zosia i Kuba');
  });

  it('badges for recurring and one-off templates', () => {
    expect(templateBadge(tpl({ recurrence: { kind: 'daily' }, activeMembers: ['o', 'z'] }), nameOf, today)).toBe('Trwa: Ola i Zosia');
    expect(templateBadge(tpl({ recurrence: { kind: 'daily' } }), nameOf, today)).toBe('Nie zlecone');
    // Ended series, one hand-changed day still ahead: not "Trwa".
    expect(templateBadge(tpl({ recurrence: { kind: 'daily' }, lastDate: '2026-12-02', upcoming: 1 }), nameOf, today)).toBe('Zlecone na 2 grudnia');
    expect(templateBadge(tpl({ recurrence: { kind: 'daily' }, lastDate: '2026-12-02', upcoming: 1, upcomingMembers: ['o'] }), nameOf, today)).toBe(
      'Zlecone na 2 grudnia: Ola',
    );
    expect(templateBadge(tpl({ lastDate: '2026-12-02', upcoming: 1, activeMembers: ['o'], upcomingMembers: ['z'] }), nameOf, today)).toBe('Zlecone na 2 grudnia: Zosia');
    expect(templateBadge(tpl({ recurrence: { kind: 'daily' }, lastDate: '2026-11-10' }), nameOf, today)).toBe('Nie zlecone');
    expect(templateBadge(tpl(), nameOf, today)).toBe('Jeszcze nie zlecone');
    expect(templateBadge(tpl({ lastDate: '2026-11-12' }), nameOf, today)).toBe('Ostatnio 12 listopada');
    expect(templateBadge(tpl({ lastDate: '2026-11-29', upcoming: 1, activeMembers: ['o'] }), nameOf, today)).toBe('Zlecone na jutro: Ola');
    expect(templateBadge(tpl({ lastDate: today, upcoming: 1, activeMembers: ['gone'] }), nameOf, today)).toBe('Zlecone na dziś');
  });

  it('fills a new assignment from the template', () => {
    const t = tpl({ defaultAssignees: ['o', 'removed'], dueTime: '07:30', points: 20 });
    const a = assignmentFromTemplate(t, today, ['o', 'z']);
    expect(a).toMatchObject({ title: 'Wypuść kaczki', startDate: today, dueTime: '07:30', points: 20, assignees: ['o'], templateId: 't1' });
    expect(assignmentFromTemplate(tpl(), today, ['k']).assignees).toEqual(['k']);
    expect(assignmentFromTemplate(tpl(), today, ['o', 'z']).assignees).toEqual([]);
  });

  it('series editor starts tomorrow at the earliest', () => {
    const a = assignmentFromTemplate(tpl({ recurrence: { kind: 'daily' } }), '2026-11-01', ['o']);
    expect(seriesFormStart(a, today).startDate).toBe('2026-11-29');
    expect(seriesFormStart({ ...a, startDate: '2026-12-05' }, today).startDate).toBe('2026-12-05');
  });

  it('recurrence fields round-trip', () => {
    for (const r of [
      { kind: 'once' as const },
      { kind: 'daily' as const },
      { kind: 'weekly' as const, interval: 1, days: [1, 3] as (1 | 3)[] },
      { kind: 'weekly' as const, interval: 2, days: [6] as 6[] },
      { kind: 'monthly' as const, day: 31 },
    ]) {
      expect(recurrenceOf(recurrenceState(r, today))).toEqual(r);
    }
    expect(recurrenceState(null, today)).toMatchObject({ mode: 'once', days: [6], monthDay: 28 });
  });
});
