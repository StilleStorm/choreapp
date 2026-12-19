/**
 * Skarbonka helpers (1.0.22). Pure, and kept free of newer JS (no Array.at,
 * structuredClone, Object.hasOwn) for old Android WebViews.
 */
import type { PiggyDto, RewardDto, ShopDto } from '@choreapp/shared';
import { nameList } from './format.js';
import { intlTag, t } from './i18n.svelte.js';

export type PiggyStage = 'empty' | 'saving' | 'reached' | 'gone';

export function piggyStage(p: PiggyDto): PiggyStage {
  if (!p.goal) return 'empty';
  if (!p.goal.available) return 'gone';
  return p.reached ? 'reached' : 'saving';
}

/** Golden coins lit on the way: one per full quarter of the goal (0-4). */
export function litCoins(p: PiggyDto): number {
  if (!p.goal || !p.goal.available || p.goal.cost <= 0) return 0;
  return Math.min(4, Math.floor((4 * p.saved) / p.goal.cost));
}

/** Progress towards the goal, 0..1. */
export function progressOf(p: PiggyDto): number {
  if (!p.goal || p.goal.cost <= 0) return 0;
  return Math.min(1, p.saved / p.goal.cost);
}

/** Quick amounts for "Wrzuć"/"Wyjmij": a few round steps plus everything that fits. */
export function amountChoices(max: number): number[] {
  const out: number[] = [];
  for (const n of [5, 10, 20, 50]) if (n < max) out.push(n);
  if (max > 0) out.push(max);
  return out;
}

export interface GoalChoice {
  kind: 'reward' | 'item';
  id: string;
  name: string;
  icon: string | null;
  imageUrl: string | null;
  rarity: string | null;
  cost: number;
}

/**
 * The goal list: the parent's rewards priced at least `min`, cheapest first.
 * Stickers are left out (there are hundreds); one becomes a goal from its own
 * card in the shop ("Odkładaj w skarbonce").
 */
export function goalChoices(shop: ShopDto, min: number): GoalChoice[] {
  return shop.rewards
    .filter((r) => r.cost >= min)
    .map((r): GoalChoice => ({ kind: 'reward', id: r.id, name: r.name, icon: r.icon, imageUrl: null, rarity: null, cost: r.cost }))
    .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, intlTag()));
}

/** Parent's warning line for a reward children save for, or '' when nobody does. */
export function saversNote(r: Pick<RewardDto, 'savers' | 'cost'>): string {
  const s = r.savers ?? [];
  if (s.length === 0) return '';
  const names = nameList(s.map((x) => t('piggy.saver_item', { name: x.name, saved: x.saved, cost: r.cost })));
  return t('piggy.savers_note', { count: s.length, names });
}
