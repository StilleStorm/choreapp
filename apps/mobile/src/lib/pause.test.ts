import { describe, expect, it } from 'vitest';
import { backOn, pauseOn, pauseStarted } from './pause.js';

const P = { id: 'p1', memberId: 'ola', startDate: '2026-12-24', endDate: '2026-12-27', reason: 'trip' as const };

describe('pauses', () => {
  it('finds the child’s pause on a day, ends included', () => {
    expect(pauseOn([P], 'ola', '2026-12-24')).toBe(P);
    expect(pauseOn([P], 'ola', '2026-12-27')).toBe(P);
    expect(pauseOn([P], 'ola', '2026-12-28')).toBeUndefined();
    expect(pauseOn([P], 'ola', '2026-12-23')).toBeUndefined();
    expect(pauseOn([P], 'kuba', '2026-12-25')).toBeUndefined();
    expect(pauseOn(undefined, 'ola', '2026-12-25')).toBeUndefined();
  });
  it('tasks come back the day after the end, across a month', () => {
    expect(backOn(P)).toBe('2026-12-28');
    expect(backOn({ ...P, endDate: '2026-12-31' })).toBe('2027-01-01');
  });
  it('a pause starting today has not begun yet (it can still be cancelled whole)', () => {
    expect(pauseStarted(P, '2026-12-24')).toBe(false);
    expect(pauseStarted(P, '2026-12-25')).toBe(true);
  });
});
