import { describe, expect, it } from 'vitest';
import { TapGuard } from './tapGuard.js';

describe('TapGuard', () => {
  it('is ready until armed, ignores taps right after arm(), then is ready again', () => {
    let t = 1000;
    const g = new TapGuard(450, () => t);
    expect(g.ready).toBe(true);
    g.arm();
    t += 150; // second tap of a double tap
    expect(g.ready).toBe(false);
    t += 300;
    expect(g.ready).toBe(true);
  });
});
