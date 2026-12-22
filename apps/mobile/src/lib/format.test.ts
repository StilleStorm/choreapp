import { describe, expect, it } from 'vitest';
import { afterAll, beforeAll } from 'vitest';
import {
  capitalize,
  dateTime,
  dayMonth,
  days,
  daysCounter,
  deviceStatus,
  devices,
  isoWeekdayLong,
  isoWeekdayShort,
  longDate,
  nameList,
  points,
  relativeDay,
  streakHint,
  waitingFor,
  weekdayName,
  weekdayShort,
} from './format.js';
import { clearReadings, segmentsFor, type Segment } from './furigana.js';
import { i18n, t, tHtml, tMaybe } from './i18n.svelte.js';
import { counted, kanaOf, writtenDate, writtenRelativeDay } from './jaReadings.js';

/** Monday to Sunday. */
const WEEK = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
const ISO_DAYS = [1, 2, 3, 4, 5, 6, 7];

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

  it('Vietnamese: one plural form, Intl dates, relative days in lower case', async () => {
    await i18n.use('vi', false);
    expect([0, 1, 2, 1000].map(points)).toEqual(['0 điểm', '1 điểm', '2 điểm', '1000 điểm']);
    expect(days(3)).toBe('3 ngày');
    expect(longDate('2026-12-22')).toBe('Thứ Ba, 22 tháng 12');
    expect(nameList(['An', 'Bình', 'Chi'])).toBe('An, Bình và Chi');
    // Intl writes "Hôm qua", "Ngày mai"; the label is also used inside sentences ("Quá hạn · hôm qua").
    expect([-2, -1, 0, 1].map((n) => relativeDay(`2026-12-${22 + n}`, '2026-12-22'))).toEqual(['hôm kia', 'hôm qua', 'hôm nay', 'ngày mai']);
    expect(relativeDay('2026-12-19', '2026-12-22')).toBe('3 ngày trước');
    expect(t('task_card.overdue_flag', { relative_day: relativeDay('2026-12-21', '2026-12-22') })).toBe('Quá hạn · hôm qua');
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

  it('week grid header: abbreviations without the dot; day pickers and recurrence keep Intl’s form', async () => {
    await i18n.use('pl', false);
    expect(WEEK.map(weekdayShort).join(' ')).toBe('pon wt śr czw pt sob nd');
    expect(ISO_DAYS.map(isoWeekdayShort).join(' ')).toBe('pon. wt. śr. czw. pt. sob. niedz.');
    await i18n.use('de', false);
    expect(WEEK.map(weekdayShort).join(' ')).toBe('Mo Di Mi Do Fr Sa So');
    expect(ISO_DAYS.map(isoWeekdayShort).join(' ')).toBe('Mo Di Mi Do Fr Sa So');
    await i18n.use('en', false);
    expect(WEEK.map(weekdayShort).join(' ')).toBe('Mon Tue Wed Thu Fri Sat Sun');
    await i18n.use('ja', false);
    expect(WEEK.map(weekdayShort).join('')).toBe('月火水木金土日');
    // No language leaves a dot in the grid, and none comes out empty.
    // Vietnamese: the calendars' short form, not Intl's "Thứ 2".
    await i18n.use('vi', false);
    expect(WEEK.map(weekdayShort).join(' ')).toBe('T2 T3 T4 T5 T6 T7 CN');
    expect(ISO_DAYS.map(isoWeekdayShort).join(' ')).toBe('T2 T3 T4 T5 T6 T7 CN');
    expect(isoWeekdayLong(7)).toBe('Chủ Nhật');
    for (const l of ['cs', 'sk', 'lt', 'uk', 'es', 'fr', 'it', 'nl', 'nb', 'sv', 'da', 'fi', 'vi']) {
      await i18n.use(l, false);
      for (const d of WEEK) expect(weekdayShort(d), l).toMatch(/^[^.]+$/);
    }
  });

  it('Portuguese: Intl gives whole words for short weekdays, the app cuts them to three letters', async () => {
    await i18n.use('pt', false);
    expect(WEEK.map(weekdayShort).join(' ')).toBe('seg ter qua qui sex sáb dom');
    expect(ISO_DAYS.map(isoWeekdayShort).join(' ')).toBe('seg. ter. qua. qui. sex. sáb. dom.');
    expect(isoWeekdayLong(1)).toBe('segunda-feira');
  });

  it('unknown keys', async () => {
    await i18n.use('en', false);
    expect(tMaybe('err.no_such_code')).toBeUndefined();
    expect(tMaybe('err.network')).toBeTruthy();
  });
});

const flat = (segments: readonly Segment[] | null): string => (segments ?? []).map((s) => (typeof s === 'string' ? s : `[${s.base}|${s.reading}]`)).join('');
/** What the furigana layer would draw for a text shown on its own. */
const ruby = (shown: string): string => flat(segmentsFor(shown));

describe('Japanese readings table (docs/i18n/lang/ja-readings.json)', () => {
  beforeAll(() => i18n.use('ja', false));
  afterAll(() => i18n.use('pl', false));
  const r = () => i18n.readings!;
  const parts = (options: Intl.DateTimeFormatOptions, date: string) => new Intl.DateTimeFormat('ja-JP', { timeZone: 'UTC', ...options }).formatToParts(Date.parse(`${date}T00:00:00Z`));
  const date = (d: string, options: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric' }) => writtenDate(r(), parts(options, d), new Date(`${d}T00:00:00Z`).getUTCDay() || 7);

  it('is loaded with Japanese only', async () => {
    expect(i18n.readings?.weekdayLong['6']).toBe('どようび');
    await i18n.use('de', false);
    expect(i18n.readings).toBeUndefined();
    await i18n.use('ja', false);
  });

  it('a number read as one word with its counter, or digits and the counter’s reading', () => {
    const kana = (n: number, k: string, sense?: string) => kanaOf(counted(r(), n, k, sense)!);
    expect([1, 2, 7, 10, 11, 14, 20, 24, 34, 100, 365].map((n) => kana(n, '日'))).toEqual(['いちにち', 'ふつか', 'なのか', 'とおか', '11にち', 'じゅうよっか', 'はつか', 'にじゅうよっか', 'さんじゅうよっか', '100にち', '365にち']);
    expect(kana(1, '日', 'date')).toBe('ついたち'); // a date, not a duration
    expect([1, 2, 3, 4].map((n) => kana(n, '人'))).toEqual(['ひとり', 'ふたり', '3にん', 'よにん']);
    expect([1, 2, 10, 15].map((n) => kana(n, '分'))).toEqual(['1ぷん', '2ふん', '10ぷん', '15ふん']);
    expect([4, 7, 9, 12].map((n) => kana(n, '月', 'month'))).toEqual(['しがつ', 'しちがつ', 'くがつ', '12がつ']);
    expect(flat(counted(r(), 7, '日'))).toBe('[7日|なのか]');
    expect(flat(counted(r(), 11, '日'))).toBe('11[日|にち]');
    expect(counted(r(), 3, '匹')).toBeNull(); // not in the table
    expect(counted(r(), 1.5, '日')).toBeNull();
  });

  it('the month and day tables agree with the counter rules read aloud', () => {
    for (let m = 1; m <= 12; m++) {
      const segs = counted(r(), m, '月', 'month')!;
      if (segs.length === 1) expect(kanaOf(segs)).toBe(r().month[String(m)]);
      else expect(r().month[String(m)]!.endsWith('がつ')).toBe(true);
    }
    for (let d = 1; d <= 31; d++) {
      const segs = counted(r(), d, '日', 'date')!;
      if (segs.length === 1) expect(kanaOf(segs)).toBe(r().dayOfMonth[String(d)]);
      else expect(r().dayOfMonth[String(d)]!.endsWith('にち')).toBe(true);
    }
  });

  it('dates from Intl: the editors’ examples', () => {
    expect(date('2026-12-19').kana).toBe('12がつ 19にち');
    expect(date('2026-12-01').kana).toBe('12がつ ついたち');
    expect(date('2026-04-03').kana).toBe('しがつ みっか');
    expect(date('2026-09-24').kana).toBe('くがつ にじゅうよっか');
    expect(date('2026-12-19', { month: 'long', day: 'numeric', weekday: 'short' }).kana).toBe('12がつ 19にち(ど)');
    expect(date('2026-12-19', { month: 'long', day: 'numeric', weekday: 'long' }).kana).toBe('12がつ 19にち どようび');
    expect(date('2026-12-19', { weekday: 'long' }).kana).toBe('どようび');
    expect(flat(date('2026-12-19').segments)).toBe('12[月|がつ]19[日|にち]');
    expect(flat(date('2026-04-03').segments)).toBe('[4月|しがつ][3日|みっか]');
    expect(flat(date('2026-12-19', { month: 'long', day: 'numeric', weekday: 'long' }).segments)).toBe('12[月|がつ]19[日|にち][土曜日|どようび]');
    expect(flat(date('2026-12-20', { weekday: 'short' }).segments)).toBe('[日|にち]');
  });

  it('relative days from Intl', () => {
    const rel = (n: number) => writtenRelativeDay(r(), new Intl.RelativeTimeFormat('ja', { numeric: 'auto' }).format(n, 'day'))!;
    expect([-2, -1, 0, 1, 2].map((n) => rel(n).kana)).toEqual(['おととい', 'きのう', 'きょう', 'あした', 'あさって']);
    expect([-3, -10, -12, -14, 3].map((n) => rel(n).kana)).toEqual(['みっかまえ', 'とおかまえ', '12にちまえ', 'じゅうよっかまえ', 'みっかご']);
    expect(flat(rel(-1).segments)).toBe('[昨日|きのう]');
    expect(flat(rel(-3).segments)).toBe('[3日前|みっかまえ]');
    expect(flat(rel(-12).segments)).toBe('12[日前|にちまえ]');
    expect(writtenRelativeDay(r(), '3日目のえさ')).toBeNull();
  });
});

describe('Japanese: Intl output and counted days in the child’s writing', () => {
  beforeAll(async () => {
    await i18n.use('ja', false);
    i18n.setAudience('child');
  });
  afterAll(async () => {
    await i18n.setScript('kanji', false);
    await i18n.use('pl', false);
  });

  it('漢字 and adults: exactly what Intl and the dictionary give, nothing registered', async () => {
    await i18n.setScript('kanji', false);
    clearReadings();
    expect(longDate('2026-12-19')).toBe('12月19日土曜日');
    expect(dayMonth('2026-04-03')).toBe('4月3日');
    expect(weekdayName('2026-12-19')).toBe('土曜日');
    expect(relativeDay('2026-12-18', '2026-12-19')).toBe('昨日');
    expect(relativeDay('2026-12-16', '2026-12-19')).toBe('3 日前');
    expect(days(7)).toBe('7日');
    expect(daysCounter(7)).toEqual({ digits: '7', rest: '日' });
    expect(segmentsFor('12月19日土曜日')).toBeNull();
    await i18n.setScript('kana', false);
    i18n.setAudience('adult');
    expect(longDate('2026-12-19')).toBe('12月19日土曜日');
    expect(relativeDay('2026-12-18', '2026-12-19')).toBe('昨日');
    expect(days(7)).toBe('7日');
    i18n.setAudience('child');
  });

  it('かな: no kanji left in dates, weekdays, relative days and day counts', async () => {
    await i18n.setScript('kana', false);
    expect(longDate('2026-12-19')).toBe('12がつ 19にち どようび');
    expect(dayMonth('2026-04-03')).toBe('しがつ みっか');
    expect(weekdayName('2026-12-20')).toBe('にちようび');
    expect(capitalize(weekdayName('2026-12-14'))).toBe('げつようび');
    expect(WEEK.map(weekdayShort)).toEqual(['げつ', 'か', 'すい', 'もく', 'きん', 'ど', 'にち']);
    expect(ISO_DAYS.map(isoWeekdayLong)[5]).toBe('どようび');
    expect([0, -1, 1].map((d) => relativeDay(WEEK[5 + d]!, WEEK[5]!))).toEqual(['きょう', 'きのう', 'あした']);
    expect(relativeDay('2026-12-16', '2026-12-19')).toBe('みっかまえ');
    expect(relativeDay('2026-12-07', '2026-12-19')).toBe('12にちまえ');
    expect(relativeDay('2026-12-25', '2026-12-19')).toBe('12がつ 25にち'); // later than tomorrow: the date
    expect(dateTime(Date.UTC(2026, 11, 19, 16, 5), 'Europe/Warsaw')).toBe('12がつ 19にち 17:05');
    expect([1, 7, 11, 14, 30].map(days)).toEqual(['いちにち', 'なのか', '11にち', 'じゅうよっか', '30にち']);
    expect(daysCounter(7)).toEqual({ digits: '', rest: 'なのか' });
    expect(daysCounter(11)).toEqual({ digits: '11', rest: 'にち' });
    expect(daysCounter(0)).toEqual({ digits: '0', rest: 'にち' });
    for (const text of [
      t('task_card.overdue_flag', { relative_day: relativeDay('2026-12-18', '2026-12-19') }),
      t('shield_saved_notice.body', { date: dayMonth('2026-12-07') }),
      t('child_points.next_pack_title', { days: days(7) }),
      t('child_points.shield_rule', { days: days(7), max: 3 }),
      t('pack_reason.streak_days', { days: 14 }),
      t('shield_meter.next', { progress: 3, every: 7 }),
    ]) {
      expect(text).not.toMatch(/[\u4E00-\u9FFF{}]/);
    }
    expect(t('pack_reason.streak_days', { days: 7 })).toContain('なのか');
    expect(t('pack_reason.streak_days', { days: 30 })).toContain('30にち');
  });

  it('漢字＋ふりがな: the text stays standard and the readings are registered', async () => {
    await i18n.setScript('furigana', false);
    clearReadings();
    expect(longDate('2026-12-19')).toBe('12月19日土曜日');
    expect(ruby('12月19日土曜日')).toBe('12[月|がつ]19[日|にち][土曜日|どようび]');
    expect(dayMonth('2026-04-03')).toBe('4月3日');
    expect(ruby('4月3日')).toBe('[4月|しがつ][3日|みっか]');
    expect(weekdayName('2026-12-14')).toBe('月曜日');
    expect(ruby('月曜日')).toBe('[月曜日|げつようび]');
    expect(relativeDay('2026-12-18', '2026-12-19')).toBe('昨日');
    expect(ruby('昨日')).toBe('[昨日|きのう]');
    expect(relativeDay('2026-12-16', '2026-12-19')).toBe('3日前'); // Intl's space is dropped with the reading
    expect(ruby('3日前')).toBe('[3日前|みっかまえ]');
    expect(dateTime(Date.UTC(2026, 11, 19, 16, 5), 'Europe/Warsaw')).toBe('12月19日 17:05');
    expect(ruby('12月19日 17:05')).toBe('12[月|がつ]19[日|にち] 17:05');
    expect(days(7)).toBe('7日');
    expect(ruby('7日')).toBe('[7日|なのか]');
    expect(days(11)).toBe('11日');
    expect(ruby('11日')).toBe('11[日|にち]');
    expect(daysCounter(7)).toEqual({ digits: '', rest: '7日' });
    expect(daysCounter(11)).toEqual({ digits: '11', rest: '日' });
    expect(ruby('日')).toBe('[日|にち]');
  });

  it('漢字＋ふりがな: a date, a relative day or a day count inside a sentence keeps its reading', async () => {
    await i18n.setScript('furigana', false);
    clearReadings();
    const overdue = t('task_card.overdue_flag', { relative_day: relativeDay('2026-12-18', '2026-12-19') });
    expect(ruby(overdue)).toContain('[昨日|きのう]');
    const saved = t('shield_saved_notice.body', { date: dayMonth('2026-12-07') });
    expect(ruby(saved)).toMatch(/^12\[月\|がつ\]\[7日\|なのか\]は/);
    expect(ruby(saved)).toContain('[連続記録|れんぞくきろく]');
    expect(ruby(t('child_points.next_pack_title', { days: days(7) }))).toMatch(/^\[7日\|なのか\]\[連続\|れんぞく\]/);
    expect(ruby(t('pack_reason.streak_days', { days: 14 }))).toMatch(/^\[14日\|じゅうよっか\]\[連続\|れんぞく\]/);
    expect(ruby(t('pack_reason.streak_days', { days: 30 }))).toMatch(/^30\[日\|にち\]\[連続\|れんぞく\]/);
    // A name or a title that happens to look like a count is user content: no reading from the counter rule.
    clearReadings();
    expect(segmentsFor(t('task_card.overdue_flag', { relative_day: '3日目のえさ' }))).toBeNull();
  });

  it('the buy sheet and piggy lines carry their own <strong>; kana and furigana both work', async () => {
    await i18n.setScript('kana', false);
    expect(tHtml('child_shop.cost_line', { cost: 30, balance: 505 })).not.toMatch(/[\u4E00-\u9FFF{}]/);
    await i18n.setScript('furigana', false);
    clearReadings();
    const line = tHtml('child_shop.cost_line', { cost: 30, balance: 505 });
    for (const piece of line.split(/<[^>]*>/).filter((p) => /[\u4E00-\u9FFF]/.test(p))) expect(segmentsFor(piece.trim()), piece).not.toBeNull();
    const inside = tHtml('child_piggy.inside', { points: 12 });
    for (const piece of inside.split(/<[^>]*>/).filter((p) => /[\u4E00-\u9FFF]/.test(p))) expect(segmentsFor(piece.trim()), piece).not.toBeNull();
  });
});
