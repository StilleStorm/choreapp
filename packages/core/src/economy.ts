import type { Rarity } from './drops.js';

export type PointSize = 'small' | 'medium' | 'large';

export const POINT_SIZES: Record<PointSize, number> = { small: 5, medium: 10, large: 20 };
export const DEFAULT_POINT_SIZE: PointSize = 'medium';

export const DEFAULT_PRICES: Record<Rarity, number> = { common: 30, rare: 80, legendary: 200 };

export function pointSizeOf(points: number): PointSize | null {
  for (const [size, value] of Object.entries(POINT_SIZES)) if (value === points) return size as PointSize;
  return null;
}

/** Ledger reasons. The balance is always the sum of a member's ledger. */
export type LedgerReason =
  | 'task' // task approved
  | 'drop_fallback' // drop rolled but sticker pool empty
  | 'streak_fallback' // streak pack slot could not be filled
  | 'shop' // digital item bought (negative)
  | 'reward' // parent reward chosen (negative)
  | 'reward_refund' // parent cancelled a chosen reward
  | 'bonus' // bonus points from a parent
  | 'piggy_in' // put into the piggy bank (negative)
  | 'piggy_out' // taken out of the piggy bank, or the piggy broken (positive)
  | 'piggy_bonus'; // saving bonus, paid when the piggy is broken at its goal

/** Smallest goal a piggy bank can be started with (keeps the rounded-up bonus fair). */
export const PIGGY_MIN_GOAL = 30;

/** The saving bonus for a goal: 10% of its price, rounded up. */
export function piggyBonus(cost: number): number {
  return Math.ceil(cost / 10);
}

/**
 * The bonus the piggy shows on the way: it grows at 25/50/75/100% of the goal.
 * Only a promise; it is paid in full only when the piggy is broken at the goal,
 * and it drops again if points are taken out.
 */
export function piggyShownBonus(saved: number, cost: number): number {
  if (cost <= 0) return 0;
  const quarters = Math.min(4, Math.floor((4 * saved) / cost));
  return Math.ceil((piggyBonus(cost) * quarters) / 4);
}

export function balanceOf(entries: readonly { amount: number }[]): number {
  return entries.reduce((s, e) => s + e.amount, 0);
}
