import { describe, expect, it } from 'vitest';
import { addDays, zonedToEpoch } from '../src/date.js';
import { type CompletionRecord, approvedReportTime, lateGraceEnd, dueInstant } from '../src/status.js';
import {
  type StreakOccurrence,
  computeStreak,
  dayResults,
  guaranteedRarityFor,
  newStreakAwards,
  SHIELD_EVERY,
  SHIELD_MAX,
  streakThresholdsUpTo,
  tasksLeftToday,
} from '../src/streak.js';

const WAW = 'Europe/Warsaw';
const at = (date: string, time: string) => zonedToEpoch(date, time, WAW);

function occ(
  date: string,
  own: CompletionRecord[] = [],
  extra: Partial<StreakOccurrence> & { dueTime?: string } = {},
): StreakOccurrence {
  return { date, due: dueInstant(date, extra.dueTime ?? null, WAW), sharedMode: 'each', own, ...extra };
}
const done = (date: string, time = '18:00', status: CompletionRecord['status'] = 'approved'): CompletionRecord => ({
  memberId: 'kid',
  status,
  reportedAt: at(date, time),
});
/** n consecutive days ending at `last`, each with one task done on time. */
function perfectDays(last: string, n: number): StreakOccurrence[] {
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(last, i - n + 1);
    return occ(d, [done(d)]);
  });
}

describe('streak counting', () => {
  it('counts consecutive complete days', () => {
    const r = computeStreak(perfectDays('2026-11-23', 5), { now: at('2026-11-24', '09:00') });
    expect(r).toEqual({ current: 5, currentStart: '2026-11-19', longest: 5, shields: { held: 0, progress: 5, used: [] } });
  });

  it('uses the report date, not the approval date', () => {
    // Reported 21:30 on the due day, approved next morning: still on time.
    const c: CompletionRecord = { ...done('2026-11-23', '21:30'), reviewedAt: at('2026-11-24', '08:00') };
    const r = computeStreak([occ('2026-11-23', [c])], { now: at('2026-11-24', '09:00') });
    expect(r.current).toBe(1);
  });

  it('days without tasks do not break the streak', () => {
    const occs = [occ('2026-11-20', [done('2026-11-20')]), occ('2026-11-23', [done('2026-11-23')])];
    expect(computeStreak(occs, { now: at('2026-11-24', '09:00') }).current).toBe(2);
  });

  it('a task that went overdue breaks the streak even if done later', () => {
    const occs = [
      ...perfectDays('2026-11-20', 3),
      occ('2026-11-21', [done('2026-11-22', '10:00')]), // done a day late
      ...perfectDays('2026-11-23', 2),
    ];
    const r = computeStreak(occs, { now: at('2026-11-24', '09:00') });
    expect(r.current).toBe(2);
    expect(r.longest).toBe(3);
  });

  it('all tasks of a day must be done', () => {
    const occs = [occ('2026-11-23', [done('2026-11-23')]), occ('2026-11-23', [])];
    expect(computeStreak(occs, { now: at('2026-11-24', '09:00') }).current).toBe(0);
  });

  it('due time is the deadline when set', () => {
    const late = occ('2026-11-23', [done('2026-11-23', '17:30')], { dueTime: '17:00' });
    const onTime = occ('2026-11-22', [done('2026-11-22', '16:59')], { dueTime: '17:00' });
    expect(computeStreak([onTime], { now: at('2026-11-24', '09:00') }).current).toBe(1);
    expect(computeStreak([onTime, late], { now: at('2026-11-24', '09:00') }).current).toBe(0);
  });

  it('rejected and corrected in time keeps the streak, uncorrected breaks it', () => {
    const rejected: CompletionRecord = { ...done('2026-11-23', '15:00'), status: 'rejected' };
    const fixed = done('2026-11-23', '19:00');
    expect(computeStreak([occ('2026-11-23', [rejected, fixed])], { now: at('2026-11-24', '09:00') }).current).toBe(1);
    expect(computeStreak([occ('2026-11-23', [rejected])], { now: at('2026-11-24', '09:00') }).current).toBe(0);
    const fixedLate = done('2026-11-24', '08:00');
    expect(
      computeStreak([...perfectDays('2026-11-22', 2), occ('2026-11-23', [rejected, fixedLate])], {
        now: at('2026-11-24', '09:00'),
      }).current,
    ).toBe(0);
  });

  it('today in progress neither counts nor breaks', () => {
    const occs = [...perfectDays('2026-11-23', 3), occ('2026-11-24')];
    expect(computeStreak(occs, { now: at('2026-11-24', '12:00') }).current).toBe(3);
    // Once today is done it counts.
    const doneToday = [...perfectDays('2026-11-23', 3), occ('2026-11-24', [done('2026-11-24', '11:00')])];
    expect(computeStreak(doneToday, { now: at('2026-11-24', '12:00') }).current).toBe(4);
  });

  it('pending reports count for display but not in strict mode', () => {
    const pending = done('2026-11-23', '18:00', 'reported');
    const occs = [...perfectDays('2026-11-22', 3), occ('2026-11-23', [pending])];
    const now = at('2026-11-24', '09:00');
    expect(computeStreak(occs, { now }).current).toBe(4);
    const strict = computeStreak(occs, { now, strict: true });
    expect(strict.current).toBe(3); // pending day skipped, not broken
  });

  it('a pending report submitted late fails even in display mode', () => {
    const lateReport = done('2026-11-24', '08:00', 'reported');
    expect(computeStreak([occ('2026-11-23', [lateReport])], { now: at('2026-11-24', '09:00') }).current).toBe(0);
  });

  it('cancelled occurrences are ignored', () => {
    const occs = [...perfectDays('2026-11-23', 2), occ('2026-11-23', [], { cancelled: true })];
    expect(computeStreak(occs, { now: at('2026-11-24', '09:00') }).current).toBe(2);
  });

  it('shared "any" task done on time by a sibling is neutral', () => {
    const sibling: CompletionRecord = { memberId: 'sis', status: 'approved', reportedAt: at('2026-11-23', '12:00') };
    const anyTask = occ('2026-11-23', [], { sharedMode: 'any', others: [sibling] });
    const occs = [...perfectDays('2026-11-22', 2), anyTask];
    expect(computeStreak(occs, { now: at('2026-11-24', '09:00') }).current).toBe(2);
    // ...but if nobody did it in time, it breaks for everyone assigned.
    const lateSibling = { ...sibling, reportedAt: at('2026-11-24', '08:00') };
    const missed = occ('2026-11-23', [], { sharedMode: 'any', others: [lateSibling] });
    expect(computeStreak([...perfectDays('2026-11-22', 2), missed], { now: at('2026-11-24', '09:00') }).current).toBe(
      0,
    );
  });

  it('keeps day boundaries right across the spring DST switch', () => {
    // Report at 23:30 local on the 23-hour day is still on time.
    const occs = [occ('2026-03-28', [done('2026-03-28', '23:30')]), occ('2026-03-29', [done('2026-03-29', '23:30')])];
    expect(computeStreak(occs, { now: at('2026-03-30', '09:00') }).current).toBe(2);
    // 00:30 on the 30th is late for the 29th.
    const late = [occ('2026-03-29', [done('2026-03-30', '00:30')])];
    expect(computeStreak(late, { now: at('2026-03-30', '09:00') }).current).toBe(0);
  });

  it('keeps day boundaries right across the autumn DST switch', () => {
    // The 25-hour day: a report at 23:59 local is on time.
    const occs = [occ('2026-10-25', [done('2026-10-25', '23:59')])];
    expect(computeStreak(occs, { now: at('2026-10-26', '09:00') }).current).toBe(1);
  });
});

describe('streak packs', () => {
  it('thresholds are 7, 14, then every 30', () => {
    expect(streakThresholdsUpTo(6)).toEqual([]);
    expect(streakThresholdsUpTo(29)).toEqual([7, 14]);
    expect(streakThresholdsUpTo(95)).toEqual([7, 14, 30, 60, 90]);
    expect(guaranteedRarityFor(7)).toBe('rare');
    expect(guaranteedRarityFor(14)).toBe('rare');
    expect(guaranteedRarityFor(30)).toBe('legendary');
    expect(guaranteedRarityFor(60)).toBe('legendary');
  });

  it('awards each threshold once per streak', () => {
    const summary = { current: 15, currentStart: '2026-11-10', longest: 15 };
    expect(newStreakAwards(summary, '2026-11-24', [])).toEqual([7, 14]);
    expect(newStreakAwards(summary, '2026-11-24', [{ threshold: 7, streakStart: '2026-11-10' }])).toEqual([14]);
  });

  it('a new streak after a break can earn the thresholds again', () => {
    const summary = { current: 7, currentStart: '2026-11-18', longest: 20 };
    const old = [
      { threshold: 7, streakStart: '2026-10-01' },
      { threshold: 14, streakStart: '2026-10-01' },
    ];
    expect(newStreakAwards(summary, '2026-11-24', old)).toEqual([7]);
  });

  it('does not double award when the streak start moves earlier', () => {
    // Awarded 7 when the streak looked like it started on the 12th; a pending
    // day on the 11th was approved later, so the streak now starts on the 11th.
    const summary = { current: 8, currentStart: '2026-11-11', longest: 8 };
    expect(newStreakAwards(summary, '2026-11-18', [{ threshold: 7, streakStart: '2026-11-12' }])).toEqual([]);
  });
});

describe('streak shield (Tarcza)', () => {
  const NOW = at('2026-12-31', '09:00');
  /** A day whose only task went overdue. */
  const missed = (d: string) => occ(d, []);
  /** Days built from a pattern: c = complete, x = failed, e = empty (no tasks), p = pending report. */
  function pattern(first: string, p: string): StreakOccurrence[] {
    const out: StreakOccurrence[] = [];
    [...p].forEach((ch, i) => {
      const d = addDays(first, i);
      if (ch === 'c') out.push(occ(d, [done(d)]));
      else if (ch === 'x') out.push(missed(d));
      else if (ch === 'p') out.push(occ(d, [done(d, '18:00', 'reported')]));
      else if (ch === 'k') out.push(occ(d, [], { cancelled: true }));
      // 'e': no occurrence at all
    });
    return out;
  }
  const run = (p: string, strict = false) => computeStreak(pattern('2026-11-01', p), { now: NOW, strict });

  it('constants match the parent\'s rules', () => {
    expect(SHIELD_EVERY).toBe(7);
    expect(SHIELD_MAX).toBe(2);
  });

  describe('earning', () => {
    it('earns nothing before 7 complete days and shows progress', () => {
      expect(run('cccccc').shields).toEqual({ held: 0, progress: 6, used: [] });
    });
    it('earns one shield on the 7th complete day', () => {
      expect(run('ccccccc').shields).toEqual({ held: 1, progress: 0, used: [] });
      expect(run('cccccccccc').shields).toEqual({ held: 1, progress: 3, used: [] });
    });
    it('earns a second shield after 14 complete days', () => {
      expect(run('c'.repeat(14)).shields).toEqual({ held: 2, progress: 0, used: [] });
    });
    it('empty days in between neither count nor reset progress', () => {
      expect(run('ccceeecccc').shields).toEqual({ held: 1, progress: 0, used: [] });
      expect(run('cckkcc').shields.progress).toBe(4); // cancelled-only days are empty too
    });
    it('a broken streak (no shield) resets progress', () => {
      expect(run('ccccccxcc').shields).toEqual({ held: 0, progress: 2, used: [] });
      expect(run('ccccccxcc').current).toBe(2);
    });
  });

  describe('cap of 2', () => {
    it('never holds more than 2 shields', () => {
      expect(run('c'.repeat(40)).shields).toEqual({ held: 2, progress: 0, used: [] });
    });
    it('progress stays at 0 while at the cap, so a use does not refund it', () => {
      // 30 complete days at the cap, then a miss: one shield left, start over.
      const r = run('c'.repeat(30) + 'x');
      expect(r.shields).toEqual({ held: 1, progress: 0, used: ['2026-12-01'] });
      expect(run('c'.repeat(30) + 'xcccccc').shields).toEqual({ held: 1, progress: 6, used: ['2026-12-01'] });
      expect(run('c'.repeat(30) + 'xccccccc').shields).toEqual({ held: 2, progress: 0, used: ['2026-12-01'] });
    });
  });

  describe('auto-use', () => {
    it('a held shield is used on a failed day and the streak continues', () => {
      const r = run('cccccccxcc');
      expect(r.shields).toEqual({ held: 0, progress: 2, used: ['2026-11-08'] });
      expect(r.current).toBe(9); // shielded day is not counted
      expect(r.currentStart).toBe('2026-11-01');
      expect(r.longest).toBe(9);
    });
    it('without a shield the failed day breaks the streak', () => {
      const r = run('ccccccxcc');
      expect(r.current).toBe(2);
      expect(r.currentStart).toBe('2026-11-08');
      expect(r.longest).toBe(6);
    });
    it('two shields cover two failed days, a third breaks', () => {
      const base = 'c'.repeat(14);
      const two = run(base + 'xx');
      expect(two.current).toBe(14);
      expect(two.shields).toEqual({ held: 0, progress: 0, used: ['2026-11-15', '2026-11-16'] });
      const three = run(base + 'xxxc');
      expect(three.current).toBe(1);
      expect(three.longest).toBe(14);
      expect(three.shields.used).toEqual(['2026-11-15', '2026-11-16']);
    });
    it('a failed today (task already overdue) uses the shield right away', () => {
      const occs = [...perfectDays('2026-11-23', 7), occ('2026-11-24', [], { dueTime: '10:00' }), occ('2026-11-24', [], { dueTime: '20:00' })];
      const r = computeStreak(occs, { now: at('2026-11-24', '12:00') });
      expect(r.current).toBe(7);
      expect(r.shields).toEqual({ held: 0, progress: 0, used: ['2026-11-24'] });
    });
    it('only touches the streak: the day itself stays failed', () => {
      const occs = pattern('2026-11-01', 'cccccccx');
      expect(dayResults(occs, { now: NOW }).get('2026-11-08')).toBe('failed');
    });
  });

  describe('no chaining', () => {
    it('2 on / 1 off never earns a shield after the first is used', () => {
      const r = run('ccccccc' + 'ccx'.repeat(6));
      // The first miss is shielded, the next one breaks: progress restarted at 0 after the use.
      expect(r.shields.used).toEqual(['2026-11-10']);
      expect(r.shields.held).toBe(0);
      expect(r.current).toBe(0);
    });
    it('a shield must be earned again in full after use', () => {
      expect(run('ccccccc' + 'x' + 'cccccc' + 'x').current).toBe(0);
      expect(run('ccccccc' + 'x' + 'ccccccc' + 'x').current).toBe(14);
    });
    it('progress made before a use does not carry over', () => {
      // 13 days: 1 shield + 6/7. Miss: shield used, progress back to 0, not 6.
      const r = run('c'.repeat(13) + 'x' + 'c');
      expect(r.shields).toEqual({ held: 0, progress: 1, used: ['2026-11-14'] });
    });
  });

  describe('empty and pending days', () => {
    it('empty days never consume a shield', () => {
      expect(run('ccccccc' + 'eeee' + 'c').shields).toEqual({ held: 1, progress: 1, used: [] });
    });
    it('a day still in progress never consumes a shield', () => {
      const occs = [...perfectDays('2026-11-23', 7), occ('2026-11-24', [], { dueTime: '20:00' })];
      const r = computeStreak(occs, { now: at('2026-11-24', '12:00') });
      expect(r.shields).toEqual({ held: 1, progress: 0, used: [] });
      expect(r.current).toBe(7);
    });
    it('a report awaiting review never consumes a shield in strict mode', () => {
      const r = run('ccccccc' + 'p', true);
      expect(r.shields).toEqual({ held: 1, progress: 0, used: [] });
      expect(r.current).toBe(7);
    });
  });

  describe('strict vs display mode', () => {
    it('display counts reports awaiting review towards a shield, strict does not', () => {
      expect(run('ccccccp').shields.held).toBe(1);
      expect(run('ccccccp', true).shields).toEqual({ held: 0, progress: 6, used: [] });
    });
    it('strict may break where display is shielded, until the review comes in', () => {
      const disp = run('ccccccpxc');
      expect(disp.current).toBe(8);
      expect(disp.shields.used).toEqual(['2026-11-08']);
      const strict = run('ccccccpxc', true);
      expect(strict.current).toBe(1);
      expect(strict.shields.used).toEqual([]);
      // After approval strict agrees with display.
      expect(run('cccccccxc', true)).toEqual(disp);
    });
    it('strict never holds more shields or a longer streak than display', () => {
      const pats = ['ccpcccccxcc', 'pcccccccxxc', 'c'.repeat(13) + 'pxx', 'cpcpcpcpcpcpcpxc', 'ccccccppxpc'];
      for (const p of pats) {
        const d = run(p);
        const s = run(p, true);
        expect(s.shields.held).toBeLessThanOrEqual(d.shields.held);
        expect(s.current).toBeLessThanOrEqual(d.current);
      }
    });
    it('approving a pending day never breaks a strict streak or moves its start later', () => {
      const pats = ['ccccccpxcc', 'pccccccxcc', 'c'.repeat(7) + 'xp' + 'c'.repeat(6) + 'xc', 'cccpccccxpccccccxc'];
      for (const p of pats) {
        const before = run(p, true);
        const after = run(p.replace(/p/g, 'c'), true);
        expect(after.current).toBeGreaterThanOrEqual(before.current);
        if (before.currentStart && after.currentStart) expect(after.currentStart <= before.currentStart).toBe(true);
      }
    });
  });

  describe('streak-pack thresholds', () => {
    it('a shielded day does not count towards a pack', () => {
      // 7 complete (pack 7), miss shielded, 6 more: 13 complete days, no 14 yet.
      const r = run('ccccccc' + 'x' + 'cccccc', true);
      expect(r.current).toBe(13);
      expect(newStreakAwards(r, '2026-12-31', [{ threshold: 7, streakStart: '2026-11-01' }])).toEqual([]);
      // The 14th complete day earns the 14-day pack, same streak start.
      const r2 = run('ccccccc' + 'x' + 'ccccccc', true);
      expect(r2.current).toBe(14);
      expect(r2.currentStart).toBe('2026-11-01');
      expect(newStreakAwards(r2, '2026-12-31', [{ threshold: 7, streakStart: '2026-11-01' }])).toEqual([14]);
    });
    it('a pack already awarded in the shielded streak is not given again', () => {
      const r = run('c'.repeat(14) + 'x' + 'c'.repeat(3), true);
      expect(r.currentStart).toBe('2026-11-01');
      expect(
        newStreakAwards(r, '2026-12-31', [
          { threshold: 7, streakStart: '2026-11-01' },
          { threshold: 14, streakStart: '2026-11-01' },
        ]),
      ).toEqual([]);
    });
    it('reaching 7 with a shield in between still needs 7 complete days', () => {
      const r = run('c'.repeat(7) + 'x' + 'c'.repeat(7) + 'x' + 'c', true);
      // 15 complete days, two misses (both shielded: 7th and 14th complete day earned them).
      expect(r.current).toBe(15);
      expect(r.shields.used).toEqual(['2026-11-08', '2026-11-16']);
      expect(newStreakAwards(r, '2026-12-31', [])).toEqual([7, 14]);
    });
    it('the 30-day legendary pack needs 30 complete days, not 30 calendar days', () => {
      const thirty = 'c'.repeat(14) + 'xx' + 'c'.repeat(14);
      const r = run(thirty, true);
      expect(r.current).toBe(28);
      expect(newStreakAwards(r, '2026-12-31', [])).toEqual([7, 14]);
    });
  });
});

describe('tasks left today (streak hint)', () => {
  const today = '2026-11-24';
  const now = at(today, '12:00');

  it('counts open tasks of today only', () => {
    const occs = [
      occ('2026-11-23', [done('2026-11-23')]),
      occ(today),
      occ(today),
      occ(today, [done(today, '10:00')]),
      occ('2026-11-25'),
    ];
    expect(tasksLeftToday(occs, today, now)).toBe(2);
  });

  it('a report waiting for review counts as done; a rejected one is still open', () => {
    const occs = [occ(today, [done(today, '10:00', 'reported')]), occ(today, [done(today, '10:00', 'rejected')])];
    expect(tasksLeftToday(occs, today, now)).toBe(1);
  });

  it('is 0 when today has no tasks or everything is done', () => {
    expect(tasksLeftToday([], today, now)).toBe(0);
    expect(tasksLeftToday([occ(today, [done(today, '10:00')])], today, now)).toBe(0);
  });

  it('ignores cancelled tasks and shared tasks a sibling already did', () => {
    const sib: CompletionRecord = { memberId: 'sib', status: 'approved', reportedAt: at(today, '09:00') };
    const occs = [occ(today, [], { cancelled: true }), occ(today, [], { sharedMode: 'any', others: [sib] }), occ(today)];
    expect(tasksLeftToday(occs, today, now)).toBe(1);
  });

  it('is 0 once a task of today went overdue (the streak cannot grow today)', () => {
    const occs = [occ(today, [], { dueTime: '08:00' }), occ(today)];
    expect(tasksLeftToday(occs, today, now)).toBe(0);
  });
});

describe('backdated tasks (added at/after their due instant)', () => {
  const now = at('2026-11-24', '12:00');
  const added = at('2026-11-24', '10:00');

  it('a backdated task left undone is neutral, not a failed day', () => {
    const occs = [...perfectDays('2026-11-23', 3), occ('2026-11-22', [], { addedAt: added })];
    expect(dayResults(occs, { now }).get('2026-11-22')).toBe('complete');
    expect(computeStreak(occs, { now }).current).toBe(3);
    expect(computeStreak(occs, { now, strict: true }).current).toBe(3);
    // Alone on its day it neither counts nor breaks.
    expect(dayResults([occ('2026-11-20', [], { addedAt: added })], { now }).get('2026-11-20')).toBe('empty');
  });

  it('a backdated task ticked off by the parent (vouched at the due instant) counts', () => {
    const vouched: CompletionRecord = { memberId: 'kid', status: 'approved', reportedAt: dueInstant('2026-11-20', null, WAW) };
    const occs = [...perfectDays('2026-11-23', 3), occ('2026-11-20', [vouched], { addedAt: added })];
    expect(dayResults(occs, { now }).get('2026-11-20')).toBe('complete');
    expect(computeStreak(occs, { now }).current).toBe(4) // the vouched day extends the run;
  });

  it('a backdated task the child reports late is still neutral', () => {
    const lateReport = done('2026-11-24', '11:00');
    const occs = [...perfectDays('2026-11-23', 3), occ('2026-11-23', [lateReport], { addedAt: added })];
    expect(computeStreak(occs, { now }).current).toBe(3);
  });

  it('a series created with a past start date: past days are neutral, today still counts', () => {
    const series = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24'].map((d) => occ(d, [], { addedAt: added }));
    const occs = [...perfectDays('2026-11-23', 4), ...series];
    expect(computeStreak(occs, { now }).current).toBe(4);
    expect(dayResults(occs, { now }).get('2026-11-24')).toBe('pending');
    expect(tasksLeftToday(occs, '2026-11-24', now)).toBe(1);
    const doneToday = [...occs.slice(0, -1), occ('2026-11-24', [done('2026-11-24', '11:30')], { addedAt: added })];
    expect(computeStreak(doneToday, { now }).current).toBe(5);
  });

  it('a task added before its deadline and missed still breaks the streak', () => {
    const occs = [...perfectDays('2026-11-22', 3), occ('2026-11-23', [], { addedAt: at('2026-11-23', '08:00') })];
    expect(computeStreak(occs, { now }).current).toBe(0);
    // Added today with a due time already passed: not the child's to miss.
    const passed = occ('2026-11-24', [], { dueTime: '09:00', addedAt: added });
    expect(computeStreak([...perfectDays('2026-11-23', 2), passed], { now }).current).toBe(2);
  });
});

describe('late but the same day: the parent decides', () => {
  const D = '2026-11-23';
  const due = { dueTime: '17:00' };
  const graceEnd = lateGraceEnd(D, WAW);
  const sameDay = (status: CompletionRecord['status'], time = '19:30'): CompletionRecord => ({ memberId: 'kid', status, reportedAt: at(D, time) });
  const lateOcc = (cs: CompletionRecord[]) => occ(D, cs, { ...due, graceEnd });
  const now = at('2026-11-24', '09:00');
  const base = () => perfectDays('2026-11-22', 3);

  it('waiting for review: the day is pending, the streak is not broken (display and strict)', () => {
    const occs = [...base(), lateOcc([sameDay('reported')])];
    expect(dayResults(occs, { now }).get(D)).toBe('pending');
    expect(computeStreak(occs, { now }).current).toBe(3);
    expect(computeStreak(occs, { now, strict: true }).current).toBe(3);
  });

  it('"Zalicz" / "Zalicz za mniej" (report time moved back to due by the API) counts on time', () => {
    const t = approvedReportTime(at(D, '19:30'), D, '17:00', WAW);
    expect(t).toBe(at(D, '17:00'));
    const occs = [...base(), lateOcc([{ memberId: 'kid', status: 'approved', reportedAt: t }])];
    expect(computeStreak(occs, { now }).current).toBe(4);
    expect(computeStreak(occs, { now, strict: true }).current).toBe(4);
  });

  it('"Odrzuć": the day fails', () => {
    const occs = [...base(), lateOcc([sameDay('rejected')])];
    expect(computeStreak(occs, { now }).current).toBe(0);
  });

  it('the grace ends at 05:00 the next morning', () => {
    expect(lateGraceEnd(D, WAW)).toBe(at('2026-11-24', '05:00'));
    // 04:59 the next morning: still the parent's call.
    expect(approvedReportTime(at('2026-11-24', '04:59'), D, '17:00', WAW)).toBe(at(D, '17:00'));
    expect(dayResults([lateOcc([{ memberId: 'kid', status: 'reported', reportedAt: at('2026-11-24', '04:59') }])], { now }).get(D)).toBe('pending');
    // A task without a time (due at midnight) reported at 00:30: late within the grace too.
    expect(approvedReportTime(at('2026-11-24', '00:30'), D, null, WAW)).toBe(dueInstant(D, null, WAW));
  });

  it('an on-time report approved days later still counts on time', () => {
    const onTime: CompletionRecord = { memberId: 'kid', status: 'approved', reportedAt: at(D, '16:00'), reviewedAt: at('2026-11-26', '10:00') };
    expect(computeStreak([...base(), lateOcc([onTime])], { now: at('2026-11-26', '12:00') }).current).toBe(4);
  });

  it('a report from 05:00 the next morning on still breaks the streak, even approved', () => {
    const next: CompletionRecord = { memberId: 'kid', status: 'reported', reportedAt: at('2026-11-24', '05:00') };
    expect(computeStreak([...base(), lateOcc([next])], { now }).current).toBe(0);
    expect(approvedReportTime(next.reportedAt, D, '17:00', WAW)).toBe(next.reportedAt);
    expect(computeStreak([...base(), lateOcc([{ ...next, status: 'approved' }])], { now }).current).toBe(0);
  });


  it('a waiting late report today is not a task left to do', () => {
    const today = '2026-11-24';
    const n = at(today, '20:00');
    const end = lateGraceEnd(today, WAW);
    const occs = [
      occ(today, [{ memberId: 'kid', status: 'reported', reportedAt: at(today, '19:00') }], { dueTime: '18:00', graceEnd: end }),
      occ(today, [], { graceEnd: end }),
    ];
    expect(tasksLeftToday(occs, today, n)).toBe(1);
  });
});

describe('pause ("Pauza") days are neutral', () => {
  const now = at('2026-11-26', '12:00');

  it('a paused day with only done tasks left does not extend the streak', () => {
    // The pause took out the open task; the one already done stays on the day.
    const occs = [...perfectDays('2026-11-23', 3), occ('2026-11-24', [done('2026-11-24', '09:00')], { paused: true })];
    expect(dayResults(occs, { now }).get('2026-11-24')).toBe('empty');
    expect(computeStreak(occs, { now }).current).toBe(3);
    expect(computeStreak(occs, { now }).longest).toBe(3);
    expect(computeStreak(occs, { now, strict: true }).current).toBe(3);
  });

  it('a paused day does not break the streak (a missed task that stays on it is neutral)', () => {
    const occs = [...perfectDays('2026-11-23', 3), occ('2026-11-24', [], { dueTime: '08:00', paused: true })];
    expect(computeStreak(occs, { now }).current).toBe(3);
    expect(computeStreak(occs, { now }).shields.used).toEqual([]);
  });

  it('the streak continues across a pause', () => {
    const occs = [
      ...perfectDays('2026-11-21', 3),
      occ('2026-11-22', [done('2026-11-22')], { paused: true }),
      occ('2026-11-23', [], { dueTime: '08:00', paused: true }),
      ...perfectDays('2026-11-25', 2),
    ];
    const r = computeStreak(occs, { now });
    expect(r.current).toBe(5);
    expect(r.currentStart).toBe('2026-11-19');
    expect(r.longest).toBe(5);
  });

  it('a paused day neither earns nor uses a shield', () => {
    // 6 complete days, a paused done day, then the 7th complete day earns the shield.
    const occs = [
      ...perfectDays('2026-11-06', 6),
      occ('2026-11-07', [done('2026-11-07')], { paused: true }),
      ...perfectDays('2026-11-08', 1),
    ];
    const r = computeStreak(occs, { now });
    expect(r.current).toBe(7);
    expect(r.shields).toEqual({ held: 1, progress: 0, used: [] });
    const missedInPause = [...occs, occ('2026-11-09', [], { dueTime: '08:00', paused: true })];
    expect(computeStreak(missedInPause, { now }).shields).toEqual({ held: 1, progress: 0, used: [] });
  });

  it('nothing is left for the streak hint on a paused today', () => {
    const today = '2026-11-26';
    expect(tasksLeftToday([occ(today, [], { paused: true }), occ(today, [done(today, '09:00')], { paused: true })], today, now)).toBe(0);
  });
});
