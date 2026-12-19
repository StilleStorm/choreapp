import { describe, expect, it } from 'vitest';
import { afterAll, beforeAll } from 'vitest';
import { capitalize, dayMonth, days, deviceStatus, devices, isoWeekdayShort, longDate, nameList, points, relativeDay, streakHint, waitingFor } from './format.js';
import { i18n, t, tMaybe } from './i18n.svelte.js';

describe('Polish formatting', () => {
  beforeAll(() => i18n.use('pl', false));

  it('plural forms', () => {
    expect([1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 112, 122].map((n) => points(n))).toEqual([
      '1 punkt', '2 punkty', '4 punkty', '5 punktów', '11 punktów', '12 punktów', '14 punktów',
      '21 punktów', '22 punkty', '25 punktów', '112 punktów', '122 punkty',
    ]);
    expect(points(0)).toBe('0 punktów');
  });

  it('streak hint: tasks left today', () => {
    expect(streakHint(0)).toBe('');
    expect(streakHint(-1)).toBe('');
    expect(streakHint(1)).toBe('Dzisiaj zostało jeszcze 1 zadanie. Zrób je, a seria urośnie!');
    expect(streakHint(2)).toBe('Dzisiaj zostały jeszcze 2 zadania. Zrób je, a seria urośnie!');
    expect(streakHint(4)).toBe('Dzisiaj zostały jeszcze 4 zadania. Zrób je, a seria urośnie!');
    expect(streakHint(5)).toBe('Dzisiaj zostało jeszcze 5 zadań. Zrób je, a seria urośnie!');
    expect(streakHint(12)).toBe('Dzisiaj zostało jeszcze 12 zadań. Zrób je, a seria urośnie!');
    expect(streakHint(22)).toBe('Dzisiaj zostały jeszcze 22 zadania. Zrób je, a seria urośnie!');
  });

  it('device counts', () => {
    expect([0, 1, 2, 3, 4, 5, 11, 12, 13, 21, 22, 24, 25, 102].map(deviceStatus)).toEqual([
      'Bez telefonu', '1 urządzenie', '2 urządzenia', '3 urządzenia', '4 urządzenia', '5 urządzeń', '11 urządzeń',
      '12 urządzeń', '13 urządzeń', '21 urządzeń', '22 urządzenia', '24 urządzenia', '25 urządzeń', '102 urządzenia',
    ]);
    expect(devices(0)).toBe('0 urządzeń');
  });

  it('dates', () => {
    expect(dayMonth('2026-11-25')).toBe('25 listopada');
    expect(longDate('2026-11-25')).toBe('Środa, 25 listopada');
    expect(capitalize('środa')).toBe('Środa');
  });

  it('relative days', () => {
    expect(relativeDay('2026-11-25', '2026-11-25')).toBe('dzisiaj'); // wording comes from Intl (CLDR)
    expect(relativeDay('2026-11-24', '2026-11-25')).toBe('wczoraj');
    expect(relativeDay('2026-11-26', '2026-11-25')).toBe('jutro');
    expect(relativeDay('2026-11-20', '2026-11-25')).toBe('5 dni temu');
    expect(relativeDay('2026-03-30', '2026-03-29')).toBe('jutro'); // across the DST switch
  });

  it('name lists are joined by Intl, never inflected', () => {
    expect(nameList([])).toBe('');
    expect(nameList(['Ola'])).toBe('Ola');
    expect(nameList(['Ola', 'Zosia'])).toBe('Ola i Zosia');
    expect(nameList(['Ola', 'Zosia', 'Kuba'])).toBe('Ola, Zosia i Kuba');
  });

  it('who a reported task waits for: names as typed, no guessing from them', () => {
    expect(waitingFor(['Mama', 'Tata'])).toBe('Czeka na sprawdzenie: Mama i Tata');
    expect(waitingFor(['Anna'])).toBe('Czeka na sprawdzenie: Anna');
    expect(waitingFor([])).toBe('Czeka na sprawdzenie: rodzic');
  });
});

describe('other languages', () => {
  afterAll(() => i18n.use('pl', false));

  it('German: plurals, dates and lists', async () => {
    await i18n.use('de', false);
    expect([1, 2, 5].map(points)).toEqual(['1 Punkt', '2 Punkte', '5 Punkte']);
    expect(dayMonth('2026-11-25')).toBe('25. November');
    expect(longDate('2026-11-25')).toBe('Mittwoch, 25. November');
    expect(relativeDay('2026-11-26', '2026-11-25')).toBe('morgen');
    expect(nameList(['Ola', 'Zosia', 'Kuba'])).toBe('Ola, Zosia und Kuba');
    expect(isoWeekdayShort(1)).toBe('Mo');
  });

  it('Ukrainian: four plural forms', async () => {
    await i18n.use('uk', false);
    expect([1, 2, 5, 21].map(days)).toEqual(['1 день', '2 дні', '5 днів', '21 день']);
  });

  it('Portuguese: zero is plural', async () => {
    await i18n.use('pt', false);
    expect(points(0)).toMatch(/pontos/);
    expect(points(1)).toMatch(/ponto$/);
  });

  it('Japanese: kana mode swaps child texts, parents keep kanji', async () => {
    await i18n.use('ja', false);
    expect(t('child_layout.tab_today')).toBe('今日');
    await i18n.setScript('kana', false);
    expect(t('child_layout.tab_today')).toBe('きょう');
    expect(i18n.reading('child_layout.tab_today')).toBe('きょう');
    await i18n.setScript('kanji', false);
  });

  it('unknown keys', async () => {
    await i18n.use('en', false);
    expect(tMaybe('err.no_such_code')).toBeUndefined();
    expect(tMaybe('err.network')).toBeTruthy();
  });
});
