import { afterAll, describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({ Preferences: { get: async () => ({ value: null }), set: async () => {} } }));

const { THEMES } = await import('@choreapp/shared');
const { doneLabel } = await import('./doneLabel.svelte.js');
const { i18n, tMaybe } = await import('./i18n.svelte.js');
const { recurrenceText } = await import('./recurrence.js');
const { kindLabel, rarityLabel } = await import('./rarity.js');
const { supportLabel, supportUrl } = await import('./support.js');
const { iconGroupLabel, iconLabel, REWARD_ICON_GROUPS, TASK_ICON_GROUPS, TASK_ICONS } = await import('./taskIcons.js');
const { themeTitle } = await import('./themes/pickable.js');
const { updaterError } = await import('./updater.js');

afterAll(async () => {
  await i18n.use('pl', false);
  await doneLabel.set('m');
});

describe('texts of lib tables, Polish', () => {
  it('done button: the plain label follows the chosen form, themed labels stay', async () => {
    await i18n.use('pl', false);
    expect(doneLabel.hasForms).toBe(true);
    expect(doneLabel.for(undefined)).toBe('Zrobiłem!');
    expect(doneLabel.for('neutral')).toBe('Zrobiłem!');
    expect(doneLabel.for('kawaii')).toBe('Zrobiłem!'); // the theme's own text is "Zrobiłam!"
    expect(doneLabel.for('pixel')).toBe('ZROBIONE');
    await doneLabel.set('f');
    expect(doneLabel.for('kawaii')).toBe('Zrobiłam!');
    expect(doneLabel.for('manga')).toBe('Zrobione!');
    expect([doneLabel.text('m'), doneLabel.text('f')]).toEqual(['Zrobiłem!', 'Zrobiłam!']);
    await doneLabel.set('m');
  });

  it('every icon, group and theme has a name', () => {
    expect(TASK_ICONS.map((i) => iconLabel(i.id)).filter((l) => !l)).toEqual([]);
    expect(iconLabel('broom')).toBe('Zamiatanie');
    expect(iconLabel('no-such-icon')).toBe('');
    expect(TASK_ICON_GROUPS.map(iconGroupLabel)).toEqual(['Dom', 'Kuchnia', 'Higiena', 'Ubrania', 'Szkoła', 'Pasje', 'Ruch', 'Zwierzaki', 'Natura', 'Inne', 'Nagrody']);
    expect(REWARD_ICON_GROUPS[0]).toBe('rewards');
    expect(THEMES.filter((id) => !tMaybe(`theme.${id}.title`) || !tMaybe(`theme.${id}.done_label`))).toEqual([]);
    expect(themeTitle('kawaii')).toBe('Pastelowe kawaii');
    expect(themeTitle('neutral')).toBe('Domyślny');
  });

  it('rarity, kind, support, updater errors', () => {
    expect([rarityLabel('common'), rarityLabel('rare'), rarityLabel('legendary')]).toEqual(['Zwykła', 'Rzadka', 'Legendarna']);
    expect(kindLabel('frame')).toBe('Ramka');
    expect(supportUrl()).toContain('suppi.pl');
    expect(supportLabel()).toBe('Wesprzyj twórcę (Suppi)');
    expect(updaterError({ code: 'busy' })).toBe('Aktualizacja już się pobiera.');
    expect(updaterError({ code: 'http_404' })).toBe('Nie udało się pobrać aktualizacji. Sprawdź internet i spróbuj ponownie.');
    expect(updaterError(new Error('x'))).toBe('Coś poszło nie tak z aktualizacją. Spróbuj ponownie.');
  });

  it('recurrence summary', () => {
    expect(recurrenceText({ kind: 'once' })).toBe('Jednorazowo');
    expect(recurrenceText({ kind: 'weekly', interval: 1, days: [1, 2, 3, 4, 5, 6, 7] })).toBe('Codziennie');
    expect(recurrenceText({ kind: 'weekly', interval: 1, days: [5, 1] })).toBe('Co tydzień: pon., pt.');
    expect(recurrenceText({ kind: 'weekly', interval: 2, days: [6] })).toBe('Co 2 tyg.: sob.');
    expect(recurrenceText({ kind: 'monthly', day: 15 })).toBe('Co miesiąc, 15.');
    expect(recurrenceText({ kind: 'monthly', day: 31 })).toBe('Co miesiąc, 31. (lub ostatni dzień)');
  });
});

describe('texts of lib tables, other languages', () => {
  it('German: one done label, Buy Me a Coffee, Intl weekdays', async () => {
    await i18n.use('de', false);
    expect(doneLabel.hasForms).toBe(false);
    expect(doneLabel.for('kawaii')).toBe('Geschafft!');
    expect(supportUrl()).toContain('buymeacoffee.com');
    expect(supportLabel()).toBe('Spendier mir einen Kaffee');
    expect(recurrenceText({ kind: 'weekly', interval: 1, days: [1, 3] })).toBe('Jede Woche: Mo, Mi');
  });

  it('Ukrainian keeps the two forms, also in a theme that uses one of them', async () => {
    await i18n.use('uk', false);
    expect(doneLabel.hasForms).toBe(true);
    expect(doneLabel.for('kawaii')).toBe('Я зробив!');
    await doneLabel.set('f');
    expect(doneLabel.for(undefined)).toBe('Я зробила!');
  });

  it('Vietnamese: no grammatical gender, so no choice of done label; Buy Me a Coffee', async () => {
    await i18n.use('vi', false);
    expect(doneLabel.hasForms).toBe(false);
    expect(doneLabel.for(undefined)).toBe('Xong rồi!');
    expect(supportUrl()).toContain('buymeacoffee.com');
    expect(recurrenceText({ kind: 'weekly', interval: 1, days: [1, 3] })).toMatch(/T2, T4$/);
  });

  it('Japanese joins weekdays its own way', async () => {
    await i18n.use('ja', false);
    expect(recurrenceText({ kind: 'weekly', interval: 1, days: [1, 3] })).toBe('毎週：月・水');
  });
});
