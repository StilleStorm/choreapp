/**
 * Skarbonka (piggy bank, 1.0.22). Rules:
 *  - one goal per child, a reward or a sticker from the shop, at least
 *    PIGGY_MIN_GOAL when chosen; only its id is stored, so availability and
 *    price are always read live from the shop,
 *  - saved points are the child's piggy_in/piggy_out ledger rows; they never
 *    get lost: a goal that leaves the shop only blocks deposits, the child
 *    picks a new goal or takes everything back,
 *  - the 10% bonus is shown growing on the way but paid only when the piggy
 *    is broken with the goal reached, so putting in and taking out earns nothing.
 */
import { PIGGY_MIN_GOAL, piggyBonus, piggyShownBonus } from '@choreapp/core';
import type { PiggyDto, PiggyGoalDto } from '@choreapp/shared';
import type { Env } from '../env.js';
import { all, first } from '../lib/db.js';
import { signedFileUrl } from '../lib/files.js';
import { priceOf, type FamilyRow, type ItemRow } from '../lib/rows.js';
import { ACTIVE_PACKS } from './catalog.js';
import { catalogName, loadCatalogNames } from './catalogNames.js';

export interface PiggyRow {
  member_id: string;
  goal_kind: 'reward' | 'item';
  goal_id: string;
  created_at: number;
}

interface GoalRewardRow {
  id: string;
  name: string;
  icon: string;
  cost: number;
  active: number;
  one_time: number;
  used_at: number | null;
  deleted_at: number | null;
}

/** SQL for a member's saved points (bind the member id as ?1 or as given). */
export const SAVED_SQL = (member: string) =>
  `(SELECT COALESCE(-SUM(amount), 0) FROM points_ledger WHERE member_id = ${member} AND reason IN ('piggy_in', 'piggy_out'))`;

export async function savedOf(env: Env, memberId: string): Promise<number> {
  const r = await first<{ saved: number }>(env.DB, `SELECT ${SAVED_SQL('?1')} AS saved`, memberId);
  return r?.saved ?? 0;
}

export async function loadPiggy(env: Env, memberId: string): Promise<PiggyRow | null> {
  return first<PiggyRow>(env.DB, 'SELECT * FROM piggy WHERE member_id = ?', memberId);
}

/**
 * The goal as the shop sees it now. A reward the parent hid, switched off or a
 * sibling took (one-time), or a sticker that left the catalogue or that the
 * child already owns, comes back with available = false. Null when it never
 * belonged to this family.
 */
export async function goalOf(
  env: Env,
  family: FamilyRow,
  memberId: string,
  kind: 'reward' | 'item',
  id: string,
  origin: string,
  /** Language of whoever looks at the piggy, for a built-in sticker's name. */
  locale: string,
): Promise<PiggyGoalDto | null> {
  if (kind === 'reward') {
    const r = await first<GoalRewardRow>(env.DB, 'SELECT * FROM reward WHERE id = ? AND family_id = ?', id, family.id);
    if (!r) return null;
    const available = r.deleted_at === null && !!r.active && !(r.one_time && r.used_at !== null);
    return { kind, id, name: r.name, icon: r.icon, imageUrl: null, cost: r.cost, available };
  }
  const item = await first<ItemRow & { deleted_at: number | null }>(
    env.DB,
    `SELECT i.* FROM item i JOIN pack p ON p.id = i.pack_id WHERE i.id = ?2 AND (p.family_id = ?1 OR p.family_id IS NULL)`,
    family.id,
    id,
  );
  if (!item) return null;
  const [inShop, owned] = await Promise.all([
    first(env.DB, `SELECT 1 FROM item WHERE id = ?2 AND deleted_at IS NULL AND pack_id IN (${ACTIVE_PACKS})`, family.id, id),
    first(env.DB, 'SELECT 1 FROM member_item WHERE member_id = ? AND item_id = ?', memberId, id),
  ]);
  const price = priceOf(item, family);
  const names = await loadCatalogNames(env.DB, locale);
  const kana = names?.kana[`item.${id}`];
  return {
    kind,
    id,
    name: catalogName(names, `item.${id}`, item.name),
    ...(kana ? { nameKana: kana } : {}),
    icon: null,
    imageUrl: await signedFileUrl(env, origin, item.image_key),
    cost: price ?? 0,
    available: !!inShop && !owned && price !== null,
  };
}

export function piggyDto(goal: PiggyGoalDto | null, saved: number): PiggyDto {
  const live = goal?.available ? goal : null;
  return {
    goal,
    saved,
    bonus: live ? piggyBonus(live.cost) : 0,
    shownBonus: live ? piggyShownBonus(saved, live.cost) : 0,
    reached: !!live && saved >= live.cost,
    room: live ? Math.max(0, live.cost - saved) : 0,
    minGoal: PIGGY_MIN_GOAL,
  };
}

export async function piggyState(
  env: Env,
  family: FamilyRow,
  memberId: string,
  origin: string,
  locale: string,
): Promise<{ row: PiggyRow | null; dto: PiggyDto }> {
  const [row, saved] = await Promise.all([loadPiggy(env, memberId), savedOf(env, memberId)]);
  const goal = row ? await goalOf(env, family, memberId, row.goal_kind, row.goal_id, origin, locale) : null;
  return { row, dto: piggyDto(goal, saved) };
}

/** For the parent's reward list: who saves for which reward, and how much. */
export async function rewardSavers(env: Env, familyId: string): Promise<Map<string, { memberId: string; name: string; saved: number }[]>> {
  const rows = await all<{ goal_id: string; member_id: string; name: string; saved: number }>(
    env.DB,
    `SELECT p.goal_id, p.member_id, m.name, ${SAVED_SQL('p.member_id')} AS saved
       FROM piggy p JOIN member m ON m.id = p.member_id
      WHERE m.family_id = ? AND m.removed_at IS NULL AND p.goal_kind = 'reward'
      ORDER BY m.name`,
    familyId,
  );
  const out = new Map<string, { memberId: string; name: string; saved: number }[]>();
  for (const r of rows) {
    const list = out.get(r.goal_id) ?? [];
    list.push({ memberId: r.member_id, name: r.name, saved: r.saved });
    out.set(r.goal_id, list);
  }
  return out;
}
