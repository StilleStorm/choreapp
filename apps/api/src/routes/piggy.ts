/** Skarbonka (piggy bank, 1.0.22). The rules are in services/piggy.ts. */
import { PIGGY_MIN_GOAL, piggyBonus } from '@choreapp/core';
import { piggyAmountBody, piggyGoalBody, type PiggyBreakDto } from '@choreapp/shared';
import { Hono } from 'hono';
import type { AppBindings } from '../env.js';
import { requireChild } from '../lib/auth.js';
import { newId } from '../lib/crypto.js';
import { first, run } from '../lib/db.js';
import { ApiError, background, body, conflict, notFound } from '../lib/http.js';
import { loadFamily } from '../lib/rows.js';
import { goalOf, piggyState, SAVED_SQL, savedOf } from '../services/piggy.js';
import { notifyRewardChosen } from '../services/notify.js';
import { balances } from '../services/stats.js';
import { resolveChild } from './points.js';
import { buyItem, redeemReward, type RewardRow } from './shop.js';

const WALLET_SQL = '(SELECT COALESCE(SUM(amount), 0) FROM points_ledger WHERE member_id = ?2)';

export const piggy = new Hono<AppBindings>()
  /** The child's own piggy ("me"), or any child's for a parent. */
  .get('/members/:id/piggy', async (c) => {
    const auth = c.get('auth');
    const memberId = await resolveChild(c.env, auth, c.req.param('id'));
    const family = await loadFamily(c.env, auth.familyId);
    return c.json((await piggyState(c.env, family, memberId, new URL(c.req.url).origin, c.get('auth').locale)).dto);
  })

  /** Choose or change the goal. Saved points stay; the bonus follows the new goal. */
  .put('/piggy/goal', requireChild, async (c) => {
    const input = await body(c, piggyGoalBody);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const origin = new URL(c.req.url).origin;
    const goal = await goalOf(c.env, family, memberId, input.kind, input.id, origin, c.get('auth').locale);
    if (!goal) throw notFound('goal_not_found');
    if (!goal.available) throw conflict('goal_unavailable');
    if (goal.cost < PIGGY_MIN_GOAL) throw conflict('goal_too_small');
    await run(
      c.env.DB,
      `INSERT INTO piggy (member_id, goal_kind, goal_id, created_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(member_id) DO UPDATE SET goal_kind = excluded.goal_kind, goal_id = excluded.goal_id, created_at = excluded.created_at`,
      memberId,
      input.kind,
      input.id,
      Date.now(),
    );
    // A cheaper goal than what is saved: the piggy is full and the surplus goes
    // straight back to the wallet (only if nothing moved since, so a double tap returns it once).
    const saved = await savedOf(c.env, memberId);
    if (saved > goal.cost) {
      await c.env.DB.prepare(
        `INSERT INTO points_ledger (id, member_id, amount, reason, created_at)
         SELECT ?1, ?2, ?3, 'piggy_out', ?4 WHERE ${SAVED_SQL('?2')} = ?5`,
      )
        .bind(newId(), memberId, saved - goal.cost, Date.now(), saved)
        .run();
    }
    return c.json({ ...(await piggyState(c.env, family, memberId, origin, c.get('auth').locale)).dto, balance: (await balances(c.env.DB, memberId)).balance });
  })

  /** Put points in: only towards an available goal, and never past its price. */
  .post('/piggy/deposit', requireChild, async (c) => {
    const { amount } = await body(c, piggyAmountBody);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const origin = new URL(c.req.url).origin;
    const { dto } = await piggyState(c.env, family, memberId, origin, c.get('auth').locale);
    if (!dto.goal) throw conflict('no_goal');
    if (!dto.goal.available) throw conflict('goal_unavailable');
    if (amount > dto.room) throw conflict('piggy_full');
    // Both limits are checked again in the write, so two taps at once can't overdraw.
    const res = await c.env.DB.prepare(
      `INSERT INTO points_ledger (id, member_id, amount, reason, created_at)
       SELECT ?1, ?2, ?3, 'piggy_in', ?4
        WHERE ${WALLET_SQL} >= ?5 AND ${SAVED_SQL('?2')} + ?5 <= ?6`,
    )
      .bind(newId(), memberId, -amount, Date.now(), amount, dto.goal.cost)
      .run();
    if (res.meta.changes !== 1) throw new ApiError(409, 'insufficient_points');
    return c.json({ ...(await piggyState(c.env, family, memberId, origin, c.get('auth').locale)).dto, balance: (await balances(c.env.DB, memberId)).balance });
  })

  /** Take points out (any time, any amount up to what is saved). The shown bonus drops with it. */
  .post('/piggy/withdraw', requireChild, async (c) => {
    const { amount } = await body(c, piggyAmountBody);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const res = await c.env.DB.prepare(
      `INSERT INTO points_ledger (id, member_id, amount, reason, created_at)
       SELECT ?1, ?2, ?3, 'piggy_out', ?4 WHERE ${SAVED_SQL('?2')} >= ?3`,
    )
      .bind(newId(), memberId, amount, Date.now())
      .run();
    if (res.meta.changes !== 1) throw conflict('not_enough_saved');
    return c.json({ ...(await piggyState(c.env, family, memberId, new URL(c.req.url).origin, c.get('auth').locale)).dto, balance: (await balances(c.env.DB, memberId)).balance });
  })

  /**
   * Break the piggy at its goal: everything saved goes back to the wallet with
   * the bonus, and the goal is bought from it like in the shop (a reward waits
   * for the parent as usual). Any surplus over the price stays in the wallet.
   */
  .post('/piggy/break', requireChild, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const { row, dto } = await piggyState(c.env, family, memberId, new URL(c.req.url).origin, c.get('auth').locale);
    if (!row || !dto.goal) throw conflict('no_goal');
    if (!dto.goal.available) throw conflict('goal_unavailable');
    if (!dto.reached) throw conflict('goal_not_reached');
    const saved = dto.saved;
    const bonus = piggyBonus(dto.goal.cost);
    const outId = newId();
    const bonusId = newId();
    const now = Date.now();
    const took = `EXISTS (SELECT 1 FROM points_ledger WHERE id = '${outId}')`;
    await c.env.DB.batch([
      // Only if nothing moved since we looked (a second tap finds saved changed).
      c.env.DB.prepare(
        `INSERT INTO points_ledger (id, member_id, amount, reason, created_at)
         SELECT ?1, ?2, ?3, 'piggy_out', ?4 WHERE ${SAVED_SQL('?2')} = ?3`,
      ).bind(outId, memberId, saved, now),
      c.env.DB.prepare(`INSERT INTO points_ledger (id, member_id, amount, reason, created_at) SELECT ?, ?, ?, 'piggy_bonus', ? WHERE ${took}`).bind(
        bonusId,
        memberId,
        bonus,
        now,
      ),
      c.env.DB.prepare(`DELETE FROM piggy WHERE member_id = ? AND ${took}`).bind(memberId),
    ]);
    if (!(await first(c.env.DB, 'SELECT 1 FROM points_ledger WHERE id = ?', outId))) throw conflict('piggy_changed');

    const undo = () =>
      c.env.DB.batch([
        c.env.DB.prepare('DELETE FROM points_ledger WHERE id IN (?, ?)').bind(outId, bonusId),
        c.env.DB.prepare('INSERT OR IGNORE INTO piggy (member_id, goal_kind, goal_id, created_at) VALUES (?, ?, ?, ?)').bind(
          memberId,
          row.goal_kind,
          row.goal_id,
          row.created_at,
        ),
      ]);
    let redemptionId: string | null = null;
    let itemId: string | null = null;
    try {
      if (row.goal_kind === 'reward') {
        const reward = await first<RewardRow>(c.env.DB, 'SELECT * FROM reward WHERE id = ? AND family_id = ? AND deleted_at IS NULL', row.goal_id, familyId);
        if (!reward) throw conflict('goal_unavailable');
        redemptionId = await redeemReward(c.env, memberId, reward);
        await background(c, notifyRewardChosen(c.env, family, memberId, reward.name, reward.cost));
      } else {
        await buyItem(c.env, memberId, row.goal_id, dto.goal.cost);
        itemId = row.goal_id;
      }
    } catch (e) {
      // e.g. a sibling took the one-time reward a moment ago: the piggy is as it was.
      await undo();
      if (e instanceof ApiError && (e.code === 'reward_inactive' || e.code === 'already_owned')) throw conflict('goal_unavailable');
      throw e;
    }
    const result: PiggyBreakDto = { returned: saved, bonus, redemptionId, itemId, balance: (await balances(c.env.DB, memberId)).balance };
    return c.json(result);
  })

  /** Give up the goal: everything saved goes back to the wallet, no bonus. */
  .delete('/piggy', requireChild, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const outId = newId();
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT INTO points_ledger (id, member_id, amount, reason, created_at)
         SELECT ?1, ?2, ${SAVED_SQL('?2')}, 'piggy_out', ?3 WHERE ${SAVED_SQL('?2')} > 0`,
      ).bind(outId, memberId, Date.now()),
      c.env.DB.prepare('DELETE FROM piggy WHERE member_id = ?').bind(memberId),
    ]);
    return c.json({ ...(await piggyState(c.env, family, memberId, new URL(c.req.url).origin, c.get('auth').locale)).dto, balance: (await balances(c.env.DB, memberId)).balance });
  });
