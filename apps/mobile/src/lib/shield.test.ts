import { describe, expect, it } from 'vitest';
import { shieldSaveToAnnounce } from './shield.js';

describe('shield save notice', () => {
  const today = '2026-11-28';
  it('announces the newest save once', () => {
    expect(shieldSaveToAnnounce(['2026-11-27', '2026-11-20'], null, today)).toBe('2026-11-27');
    expect(shieldSaveToAnnounce(['2026-11-27', '2026-11-20'], '2026-11-27', today)).toBeNull();
    expect(shieldSaveToAnnounce(['2026-11-28', '2026-11-27'], '2026-11-27', today)).toBe('2026-11-28');
  });
  it('nothing to announce without saves or with an older API', () => {
    expect(shieldSaveToAnnounce([], null, today)).toBeNull();
    expect(shieldSaveToAnnounce(undefined, null, today)).toBeNull();
  });
  it('old saves are not announced', () => {
    expect(shieldSaveToAnnounce(['2026-11-21'], null, today)).toBe('2026-11-21');
    expect(shieldSaveToAnnounce(['2026-11-20'], null, today)).toBeNull();
  });
});
