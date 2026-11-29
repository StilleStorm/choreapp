import type { PiggyDto, ShopDto } from '@choreapp/shared';
import { describe, expect, it } from 'vitest';
import { amountChoices, goalChoices, litCoins, piggyStage, progressOf, saversNote } from './piggy.js';

const goal = { kind: 'reward' as const, id: 'r', name: 'Kino', icon: 'money', imageUrl: null, cost: 100, available: true };
const p = (extra: Partial<PiggyDto> = {}): PiggyDto => ({ goal, saved: 0, bonus: 10, shownBonus: 0, reached: false, room: 100, minGoal: 30, ...extra });

describe('piggy helpers', () => {
  it('stages', () => {
    expect(piggyStage(p({ goal: null }))).toBe('empty');
    expect(piggyStage(p())).toBe('saving');
    expect(piggyStage(p({ reached: true }))).toBe('reached');
    expect(piggyStage(p({ goal: { ...goal, available: false }, reached: false }))).toBe('gone');
  });

  it('coins light up per full quarter; progress caps at 1', () => {
    expect([0, 24, 25, 49, 50, 99, 100, 140].map((saved) => litCoins(p({ saved })))).toEqual([0, 0, 1, 1, 2, 3, 4, 4]);
    expect(litCoins(p({ saved: 80, goal: { ...goal, available: false } }))).toBe(0);
    expect(progressOf(p({ saved: 45 }))).toBe(0.45);
    expect(progressOf(p({ saved: 140 }))).toBe(1);
  });

  it('quick amounts', () => {
    expect(amountChoices(0)).toEqual([]);
    expect(amountChoices(7)).toEqual([5, 7]);
    expect(amountChoices(55)).toEqual([5, 10, 20, 50, 55]);
  });

  it('goal choices: rewards then unowned stickers, at least the minimum', () => {
    const shop = {
      balance: 0,
      pending: [],
      rewards: [
        { id: 'a', name: 'Lizak', icon: 'x', cost: 20, active: true },
        { id: 'b', name: 'Kino', icon: 'x', cost: 100, active: true },
        { id: 'c', name: 'Basen', icon: 'x', cost: 60, active: true },
      ],
      items: [
        { id: 's1', kind: 'sticker', name: 'Lis', price: 80, owned: false, imageUrl: 'u', rarity: 'rare' },
        { id: 's2', kind: 'sticker', name: 'Sowa', price: 80, owned: true, imageUrl: 'u', rarity: 'rare' },
        { id: 'f1', kind: 'frame', name: 'Ramka', price: 80, owned: false, imageUrl: 'u', rarity: 'rare' },
      ],
    } as unknown as ShopDto;
    expect(goalChoices(shop, 30).map((g) => g.id)).toEqual(['c', 'b', 's1']);
  });

  it('parent warning', () => {
    expect(saversNote({ cost: 100, savers: [] })).toBe('');
    expect(saversNote({ cost: 100 })).toBe('');
    expect(saversNote({ cost: 100, savers: [{ memberId: 'o', name: 'Ola', saved: 45 }] })).toBe('Ola (45/100 pkt) zbiera na tę nagrodę w skarbonce.');
    expect(saversNote({ cost: 60, savers: [{ memberId: 'o', name: 'Ola', saved: 5 }, { memberId: 'k', name: 'Kuba', saved: 60 }] })).toBe(
      'Ola (5/60 pkt) i Kuba (60/60 pkt) zbierają na tę nagrodę w skarbonkach.',
    );
  });
});
