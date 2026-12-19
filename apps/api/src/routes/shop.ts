/**
 * The shop (parent rewards + digital items), redemptions, the collection,
 * sticker packs and the licence list.
 */
import {
  favoriteAlbumBody,
  itemUpdate,
  packInput,
  packUpdate,
  rewardInput,
  type AlbumDto,
  type CollectionDto,
  type ItemDto,
  type LicenseDto,
  type NewItemDto,
  type PackDto,
  type RedemptionDto,
  type RewardDto,
  type ShopDto,
} from '@choreapp/shared';
import { SOURCE_LOCALE } from '@choreapp/i18n';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppBindings, AuthInfo, Env } from '../env.js';
import { requireChild, requireParent } from '../lib/auth.js';
import { newId } from '../lib/crypto.js';
import { all, first, isUniqueViolation, run } from '../lib/db.js';
import { requireCustomPacks } from '../lib/features.js';
import { IMAGE_TYPES, MAX_ITEM_BYTES } from '../lib/files.js';
import { KANA_LOCALE, tr } from '../lib/i18n.js';
import { ApiError, background, badRequest, body, conflict, forbidden, notFound, query } from '../lib/http.js';
import { itemDto, loadFamily, priceOf, type ItemRow } from '../lib/rows.js';
import { ACTIVE_PACKS, activeItems } from '../services/catalog.js';
import { notifyRewardChosen } from '../services/notify.js';
import { catalogName, loadCatalogNames, localizeAlbum, localizeItems, localizePack, sortByName } from '../services/catalogNames.js';
import { revealReasons, type NewItemRow } from '../services/rewards.js';
import { rewardSavers } from '../services/piggy.js';
import { balances } from '../services/stats.js';

export interface RewardRow {
  id: string;
  family_id: string;
  name: string;
  icon: string;
  cost: number;
  active: number;
  one_time: number;
  /** When a child took this one-time reward (NULL = available). */
  used_at: number | null;
  deleted_at: number | null;
}

interface PackRow {
  id: string;
  family_id: string | null;
  name: string;
  source: string;
  license: string;
  attribution: string | null;
  active: number;
  effective_active: number;
}

const rewardDto = (r: RewardRow): RewardDto => ({
  id: r.id,
  name: r.name,
  icon: r.icon,
  cost: r.cost,
  active: !!r.active,
  oneTime: !!r.one_time,
  used: !!r.one_time && r.used_at !== null,
});

/**
 * Spends points atomically: the ledger row is only written while the balance
 * covers it, so two taps at once can never go below zero.
 */
async function spend(env: Env, memberId: string, cost: number, reason: 'shop' | 'reward', ref: { redemptionId?: string }): Promise<string> {
  const id = newId();
  const res = await env.DB.prepare(
    `INSERT INTO points_ledger (id, member_id, amount, reason, redemption_id, created_at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6
      WHERE (SELECT COALESCE(SUM(amount), 0) FROM points_ledger WHERE member_id = ?2) >= ?7`,
  )
    .bind(id, memberId, -cost, reason, ref.redemptionId ?? null, Date.now(), cost)
    .run();
  if (res.meta.changes !== 1) throw new ApiError(409, 'insufficient_points');
  return id;
}

/** Buys a sticker for its price; points back if it was bought twice at the same moment. */
export async function buyItem(env: Env, memberId: string, itemId: string, price: number): Promise<string> {
  const ledgerId = await spend(env, memberId, price, 'shop', {});
  const memberItemId = newId();
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO member_item (id, member_id, item_id, acquired_at, how, seen_at) VALUES (?, ?, ?, ?, 'shop', ?)").bind(
        memberItemId,
        memberId,
        itemId,
        Date.now(),
        Date.now(),
      ),
      env.DB.prepare('UPDATE points_ledger SET member_item_id = ? WHERE id = ?').bind(memberItemId, ledgerId),
    ]);
  } catch (e) {
    // Bought twice at the same moment: give the points back.
    await run(env.DB, 'DELETE FROM points_ledger WHERE id = ?', ledgerId);
    if (isUniqueViolation(e)) throw conflict('already_owned');
    throw e;
  }
  return memberItemId;
}

/**
 * Chooses a parent reward: a one-time reward is taken off the shelf first,
 * then the redemption is written and paid; any failure undoes the earlier steps.
 */
export async function redeemReward(env: Env, memberId: string, reward: RewardRow): Promise<string> {
  if (!reward.active || (reward.one_time && reward.used_at !== null)) throw conflict('reward_inactive');
  if (reward.one_time) {
    // Take a one-time reward off the shelf first: of two children choosing it
    // at once only one switches it off, the other gets a conflict before any points move.
    const claim = await run(
      env.DB,
      'UPDATE reward SET used_at = ? WHERE id = ? AND one_time = 1 AND active = 1 AND used_at IS NULL AND deleted_at IS NULL',
      Date.now(),
      reward.id,
    );
    if (claim.meta.changes !== 1) throw conflict('reward_inactive');
  }
  const putBack = async () => {
    if (reward.one_time) await run(env.DB, 'UPDATE reward SET used_at = NULL WHERE id = ?', reward.id);
  };
  const redemptionId = newId();
  try {
    await run(
      env.DB,
      "INSERT INTO redemption (id, reward_id, member_id, cost, status, created_at) VALUES (?, ?, ?, ?, 'requested', ?)",
      redemptionId,
      reward.id,
      memberId,
      reward.cost,
      Date.now(),
    );
  } catch (e) {
    await putBack();
    throw e;
  }
  try {
    await spend(env, memberId, reward.cost, 'reward', { redemptionId });
  } catch (e) {
    await run(env.DB, 'DELETE FROM redemption WHERE id = ?', redemptionId);
    await putBack();
    throw e;
  }
  return redemptionId;
}

async function redemptions(env: Env, familyId: string, where: string, ...args: (string | number)[]): Promise<RedemptionDto[]> {
  const rows = await all<{
    id: string;
    reward_id: string;
    reward_name: string;
    reward_icon: string;
    member_id: string;
    member_name: string;
    cost: number;
    status: RedemptionDto['status'];
    created_at: number;
    resolved_at: number | null;
  }>(
    env.DB,
    `SELECT r.id, r.reward_id, rw.name AS reward_name, rw.icon AS reward_icon, r.member_id, m.name AS member_name,
            r.cost, r.status, r.created_at, r.resolved_at
       FROM redemption r JOIN reward rw ON rw.id = r.reward_id JOIN member m ON m.id = r.member_id
      WHERE rw.family_id = ? ${where}
      ORDER BY r.created_at DESC LIMIT 100`,
    familyId,
    ...args,
  );
  return rows.map((r) => ({
    id: r.id,
    rewardId: r.reward_id,
    rewardName: r.reward_name,
    rewardIcon: r.reward_icon,
    memberId: r.member_id,
    memberName: r.member_name,
    cost: r.cost,
    status: r.status,
    createdAt: r.created_at,
    resolvedAt: r.resolved_at,
  }));
}

async function loadPack(env: Env, familyId: string, id: string): Promise<PackRow> {
  const p = await first<PackRow>(
    env.DB,
    `SELECT p.*, COALESCE(ps.active, p.active) AS effective_active FROM pack p
       LEFT JOIN pack_setting ps ON ps.pack_id = p.id AND ps.family_id = ?1
      WHERE p.id = ?2 AND (p.family_id = ?1 OR p.family_id IS NULL)`,
    familyId,
    id,
  );
  if (!p) throw notFound();
  return p;
}

async function ownedIds(env: Env, memberId: string): Promise<Map<string, number | null>> {
  const rows = await all<{ item_id: string; seen_at: number | null }>(env.DB, 'SELECT item_id, seen_at FROM member_item WHERE member_id = ?', memberId);
  return new Map(rows.map((r) => [r.item_id, r.seen_at]));
}

/** A child sees only themselves; an adult any member of their own family (another family's id is "not found"). */
async function childOrSelf(env: Env, auth: AuthInfo, id: string): Promise<string> {
  const memberId = id === 'me' ? auth.memberId : id;
  if (auth.role === 'child' && memberId !== auth.memberId) throw forbidden();
  if (memberId !== auth.memberId) {
    const m = await first(env.DB, 'SELECT 1 FROM member WHERE id = ? AND family_id = ?', memberId, auth.familyId);
    if (!m) throw notFound('member_not_found');
  }
  return memberId;
}

const uploadQuery = z.object({
  name: z.string().trim().min(1).max(60),
  album: z.string().trim().min(1).max(60),
  rarity: z.enum(['common', 'rare', 'legendary']),
  kind: z.enum(['sticker', 'avatar', 'frame']).default('sticker'),
  /** "drop" = only from drops, "shop" = only for sale, "both". */
  availability: z.enum(['drop', 'shop', 'both']).default('drop'),
});

/**
 * The attribution of a built-in pack in the reader's language. The catalogue (seed) stores it in
 * Polish. Two parts of it are sentences that every language has: the Fluent Emoji packs carry the
 * whole of `api_label.licenses_builtin_attribution`, and the avatar packs remixed from DiceBear
 * carry `api_label.licenses_dicebear_remix` in parentheses after the author. The rest (titles,
 * authors, licence codes) are names and stay as stored.
 */
function builtInAttribution(locale: string, stored: string | null): string | null {
  if (stored === null) return null;
  if (stored === tr(SOURCE_LOCALE, 'api_label.licenses_builtin_attribution')) return tr(locale, 'api_label.licenses_builtin_attribution');
  return stored.replace(`(${tr(SOURCE_LOCALE, 'api_label.licenses_dicebear_remix')})`, `(${tr(locale, 'api_label.licenses_dicebear_remix')})`);
}

/** `attributionKana` only when the kana spelling differs from the standard one. */
function kanaTwin(text: string | null, kana: string | null): { attributionKana?: string } {
  return kana !== null && kana !== text ? { attributionKana: kana } : {};
}

/** Sources of built-in packs that are sentences: stored in Polish, every language has them. */
const BUILT_IN_SOURCES = [
  'api_label.licenses_builtin_source',
  'api_label.licenses_builtin_source_illustrations',
  'api_label.licenses_builtin_source_own',
] as const;

/** The source of a built-in pack in the reader's language; an address stays as stored. */
function builtInSource(locale: string, stored: string): string {
  const key = BUILT_IN_SOURCES.find((k) => tr(SOURCE_LOCALE, k) === stored);
  return key ? tr(locale, key) : stored;
}

export const shop = new Hono<AppBindings>()
  // -------------------------------------------------------------------------
  // Shop
  // -------------------------------------------------------------------------
  .get('/shop', async (c) => {
    const auth = c.get('auth');
    // An adult may look at the shop as one of their children (?member=); without it there is no balance.
    const asMember = c.req.query('member');
    const memberId = auth.role === 'child' ? auth.memberId : asMember ? await childOrSelf(c.env, auth, asMember) : '';
    const family = await loadFamily(c.env, auth.familyId);
    const origin = new URL(c.req.url).origin;
    const [rewards, items, owned, b, pending, names] = await Promise.all([
      all<RewardRow>(c.env.DB, 'SELECT * FROM reward WHERE family_id = ? AND active = 1 AND deleted_at IS NULL AND (one_time = 0 OR used_at IS NULL) ORDER BY cost', family.id),
      activeItems(c.env.DB, family.id),
      ownedIds(c.env, memberId),
      balances(c.env.DB, memberId),
      redemptions(c.env, family.id, "AND r.member_id = ? AND r.status = 'requested'", memberId),
      loadCatalogNames(c.env.DB, auth.locale),
    ]);
    const forSale = items.filter((i) => priceOf(i, family) !== null);
    const shown = localizeItems(names, await Promise.all(forSale.map(async (i) => ({ ...(await itemDto(c.env, origin, i, family)), owned: owned.has(i.id) }))));
    const dto: ShopDto = {
      balance: b.balance,
      rewards: rewards.map(rewardDto),
      // The app groups the items by album in this order.
      items: sortByName(names, shown, (i) => i.albumName ?? i.album),
      pending,
    };
    return c.json(dto);
  })

  .post('/shop/items/:id/buy', requireChild, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const item = await first<ItemRow>(
      c.env.DB,
      `SELECT * FROM item WHERE id = ?2 AND deleted_at IS NULL AND pack_id IN (${ACTIVE_PACKS})`,
      familyId,
      c.req.param('id'),
    );
    if (!item) throw notFound();
    const price = priceOf(item, family);
    if (price === null) throw conflict('not_for_sale');
    if (await first(c.env.DB, 'SELECT 1 FROM member_item WHERE member_id = ? AND item_id = ?', memberId, item.id)) throw conflict('already_owned');

    await buyItem(c.env, memberId, item.id, price);
    return c.json({ ok: true, balance: (await balances(c.env.DB, memberId)).balance });
  })

  // -------------------------------------------------------------------------
  // Parent rewards
  // -------------------------------------------------------------------------
  .get('/rewards', requireParent, async (c) => {
    const rows = await all<RewardRow>(
      c.env.DB,
      'SELECT * FROM reward WHERE family_id = ? AND deleted_at IS NULL ORDER BY active DESC, cost',
      c.get('auth').familyId,
    );
    // Who saves for which reward, so hiding or switching one off can warn first.
    const savers = await rewardSavers(c.env, c.get('auth').familyId);
    return c.json(rows.map((r) => ({ ...rewardDto(r), savers: savers.get(r.id) ?? [] })));
  })

  .post('/rewards', requireParent, async (c) => {
    const b = await body(c, rewardInput);
    const id = newId();
    await run(
      c.env.DB,
      'INSERT INTO reward (id, family_id, name, icon, cost, active, one_time, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id,
      c.get('auth').familyId,
      b.name,
      b.icon,
      b.cost,
      b.active ? 1 : 0,
      b.oneTime ? 1 : 0,
      Date.now(),
    );
    return c.json(rewardDto((await first<RewardRow>(c.env.DB, 'SELECT * FROM reward WHERE id = ?', id))!), 201);
  })

  .patch('/rewards/:id', requireParent, async (c) => {
    const b = await body(c, rewardInput);
    const res = await run(
      c.env.DB,
      // Older apps don't send oneTime: the reward keeps its type.
      // A permanent reward is never "used": switching to permanent clears used_at.
      `UPDATE reward SET name = ?1, icon = ?2, cost = ?3, active = ?4, one_time = COALESCE(?5, one_time),
              used_at = CASE WHEN COALESCE(?5, one_time) = 1 THEN used_at END
        WHERE id = ?6 AND family_id = ?7 AND deleted_at IS NULL`,
      b.name,
      b.icon,
      b.cost,
      b.active ? 1 : 0,
      b.oneTime === undefined ? null : b.oneTime ? 1 : 0,
      c.req.param('id'),
      c.get('auth').familyId,
    );
    if (res.meta.changes !== 1) throw notFound();
    return c.json(rewardDto((await first<RewardRow>(c.env.DB, 'SELECT * FROM reward WHERE id = ?', c.req.param('id')))!));
  })

  /** Puts a used one-time reward back on the shelf ("Przywróć"); visibility (active) stays as the parent set it. */
  .post('/rewards/:id/restore', requireParent, async (c) => {
    const res = await run(
      c.env.DB,
      'UPDATE reward SET used_at = NULL WHERE id = ? AND family_id = ? AND deleted_at IS NULL',
      c.req.param('id'),
      c.get('auth').familyId,
    );
    if (res.meta.changes !== 1) throw notFound();
    return c.json(rewardDto((await first<RewardRow>(c.env.DB, 'SELECT * FROM reward WHERE id = ?', c.req.param('id')))!));
  })

  .delete('/rewards/:id', requireParent, async (c) => {
    await run(c.env.DB, 'UPDATE reward SET deleted_at = ?, active = 0 WHERE id = ? AND family_id = ?', Date.now(), c.req.param('id'), c.get('auth').familyId);
    return c.json({ ok: true });
  })

  .post('/rewards/:id/redeem', requireChild, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const reward = await first<RewardRow>(c.env.DB, 'SELECT * FROM reward WHERE id = ? AND family_id = ? AND deleted_at IS NULL', c.req.param('id'), familyId);
    if (!reward) throw notFound();
    const redemptionId = await redeemReward(c.env, memberId, reward);
    await background(c, notifyRewardChosen(c.env, family, memberId, reward.name, reward.cost));
    return c.json({ ok: true, redemptionId, balance: (await balances(c.env.DB, memberId)).balance }, 201);
  })

  .get('/redemptions', async (c) => {
    const auth = c.get('auth');
    const q = query(c, z.object({ status: z.enum(['requested', 'delivered', 'cancelled']).optional() }));
    const where: string[] = [];
    const args: string[] = [];
    if (auth.role === 'child') {
      where.push('AND r.member_id = ?');
      args.push(auth.memberId);
    }
    if (q.status) {
      where.push('AND r.status = ?');
      args.push(q.status);
    }
    return c.json(await redemptions(c.env, auth.familyId, where.join(' '), ...args));
  })

  .post('/redemptions/:id/deliver', requireParent, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const res = await run(
      c.env.DB,
      `UPDATE redemption SET status = 'delivered', resolved_at = ?, resolved_by = ?
        WHERE id = ? AND status = 'requested' AND reward_id IN (SELECT id FROM reward WHERE family_id = ?)`,
      Date.now(),
      memberId,
      c.req.param('id'),
      familyId,
    );
    if (res.meta.changes !== 1) throw conflict('not_pending');
    return c.json({ ok: true });
  })

  /** Parent declines a chosen reward: the points go back to the child. */
  .post('/redemptions/:id/cancel', requireParent, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const r = await first<{ id: string; reward_id: string; member_id: string; cost: number }>(
      c.env.DB,
      `SELECT r.id, r.reward_id, r.member_id, r.cost FROM redemption r JOIN reward rw ON rw.id = r.reward_id
        WHERE r.id = ? AND rw.family_id = ? AND r.status = 'requested'`,
      c.req.param('id'),
      familyId,
    );
    if (!r) throw conflict('not_pending');
    const now = Date.now();
    const res = await run(
      c.env.DB,
      "UPDATE redemption SET status = 'cancelled', resolved_at = ?, resolved_by = ? WHERE id = ? AND status = 'requested'",
      now,
      memberId,
      r.id,
    );
    if (res.meta.changes !== 1) throw conflict('not_pending');
    await run(
      c.env.DB,
      "INSERT INTO points_ledger (id, member_id, amount, reason, redemption_id, created_at) VALUES (?, ?, ?, 'reward_refund', ?, ?)",
      newId(),
      r.member_id,
      r.cost,
      r.id,
      now,
    );
    // A refunded one-time reward goes back on the shelf (unless another child's choice of it is still waiting).
    await run(
      c.env.DB,
      `UPDATE reward SET used_at = NULL
        WHERE id = ?1 AND one_time = 1
          AND NOT EXISTS (SELECT 1 FROM redemption WHERE reward_id = ?1 AND status = 'requested')`,
      r.reward_id,
    );
    return c.json({ ok: true });
  })

  // -------------------------------------------------------------------------
  // Collection
  // -------------------------------------------------------------------------
  .get('/members/:id/collection', async (c) => {
    const auth = c.get('auth');
    const memberId = await childOrSelf(c.env, auth, c.req.param('id'));
    const family = await loadFamily(c.env, auth.familyId);
    const origin = new URL(c.req.url).origin;
    const owned = await ownedIds(c.env, memberId);
    const active = await activeItems(c.env.DB, family.id);
    // Owned items stay visible even if their pack was later switched off.
    const missing = [...owned.keys()].filter((id) => !active.some((i) => i.id === id));
    const extra = missing.length
      ? await all<ItemRow>(c.env.DB, `SELECT * FROM item WHERE id IN (${missing.map(() => '?').join(', ')})`, ...missing)
      : [];
    const items = [...active, ...extra];
    const toDto = async (i: ItemRow) => ({
      ...(await itemDto(c.env, origin, i, family)),
      owned: owned.has(i.id),
      isNew: owned.has(i.id) && owned.get(i.id) === null,
    });

    const albums = new Map<string, AlbumDto>();
    for (const i of items.filter((x) => x.kind === 'sticker')) {
      const a = albums.get(i.album) ?? { name: i.album, owned: 0, total: 0, items: [] };
      a.items.push(await toDto(i));
      a.total++;
      if (owned.has(i.id)) a.owned++;
      albums.set(i.album, a);
    }
    const fav = await first<{ favorite_album: string | null }>(c.env.DB, 'SELECT favorite_album FROM member WHERE id = ?', memberId);
    // Names in the language of whoever looks (a parent may look at a child's collection).
    const names = await loadCatalogNames(c.env.DB, auth.locale);
    const dto: CollectionDto = {
      // `name` stays the album's identity (its Polish name); `title` is what to show.
      albums: sortByName(names, [...albums.values()].map((a) => localizeAlbum(names, a)), (a) => a.title ?? a.name),
      // An album that disappeared (pack switched off, stickers deleted) is simply no favourite any more.
      favoriteAlbum: fav?.favorite_album && albums.has(fav.favorite_album) ? fav.favorite_album : null,
      // Theme avatars are free for everyone, so they are not collectibles: GET /avatars/themes lists them.
      avatars: localizeItems(names, await Promise.all(items.filter((i) => i.kind === 'avatar' && !i.theme).map(toDto))),
      frames: localizeItems(names, await Promise.all(items.filter((i) => i.kind === 'frame').map(toDto))),
    };
    return c.json(dto);
  })

  /**
   * The child marks one album as favourite (shown next to the avatar), or clears it
   * with null. Only an album in their own collection: a sticker of it is active
   * in the family or owned by the child.
   */
  .put('/me/favorite-album', requireChild, async (c) => {
    const { album } = await body(c, favoriteAlbumBody);
    const { familyId, memberId } = c.get('auth');
    if (album !== null) {
      const exists = await first(
        c.env.DB,
        `SELECT 1 FROM item i
          WHERE i.kind = 'sticker' AND i.album = ?2
            AND ((i.deleted_at IS NULL AND i.pack_id IN (${ACTIVE_PACKS}))
                 OR EXISTS (SELECT 1 FROM member_item mi WHERE mi.member_id = ?3 AND mi.item_id = i.id))
          LIMIT 1`,
        familyId,
        album,
        memberId,
      );
      if (!exists) throw notFound('album_not_found');
    }
    await run(c.env.DB, 'UPDATE member SET favorite_album = ? WHERE id = ?', album, memberId);
    return c.json({ favoriteAlbum: album });
  })

  /** Built-in theme avatars any member may wear without buying (children and adults), in theme order. */
  .get('/avatars/themes', async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const names = await loadCatalogNames(c.env.DB, c.get('auth').locale);
    const origin = new URL(c.req.url).origin;
    const rows = await all<ItemRow>(
      c.env.DB,
      `SELECT i.* FROM item i
        WHERE i.deleted_at IS NULL AND i.kind = 'avatar' AND i.theme IS NOT NULL AND i.pack_id IN (${ACTIVE_PACKS})
        ORDER BY i.sort, i.id`,
      family.id,
    );
    const dto: ItemDto[] = localizeItems(names, await Promise.all(rows.map((r) => itemDto(c.env, origin, r, family))));
    return c.json(dto);
  })

  /** Items the child got but has not seen yet (for the reveal animation). */
  .get('/collection/new', requireChild, async (c) => {
    const { familyId, memberId, locale } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const rows = await all<ItemRow & NewItemRow>(
      c.env.DB,
      `SELECT i.*, mi.how, mi.completion_id, mi.id AS member_item_id FROM member_item mi JOIN item i ON i.id = mi.item_id
        WHERE mi.member_id = ? AND mi.seen_at IS NULL ORDER BY mi.acquired_at`,
      memberId,
    );
    const origin = new URL(c.req.url).origin;
    const reasons = await revealReasons(c.env, family, memberId, rows);
    const dto: NewItemDto[] = await Promise.all(
      rows.map(async (r, i) => ({ ...(await itemDto(c.env, origin, r, family)), how: r.how, ...reasons[i]! })),
    );
    // Nothing new is the usual answer: no names needed then.
    return c.json(dto.length ? localizeItems(await loadCatalogNames(c.env.DB, locale), dto) : dto);
  })

  /** Marks new stickers as seen (after the reveal animation). */
  .post('/collection/seen', requireChild, async (c) => {
    await run(c.env.DB, 'UPDATE member_item SET seen_at = ? WHERE member_id = ? AND seen_at IS NULL', Date.now(), c.get('auth').memberId);
    return c.json({ ok: true });
  })

  // -------------------------------------------------------------------------
  // Packs (parent panel)
  // -------------------------------------------------------------------------
  .get('/packs', requireParent, async (c) => {
    const { familyId, locale } = c.get('auth');
    const rows = await all<PackRow & { item_count: number; albums: string | null }>(
      c.env.DB,
      `SELECT p.*, COALESCE(ps.active, p.active) AS effective_active,
              (SELECT COUNT(*) FROM item i WHERE i.pack_id = p.id AND i.deleted_at IS NULL) AS item_count,
              (SELECT GROUP_CONCAT(DISTINCT i.album) FROM item i WHERE i.pack_id = p.id AND i.deleted_at IS NULL) AS albums
         FROM pack p LEFT JOIN pack_setting ps ON ps.pack_id = p.id AND ps.family_id = ?1
        WHERE p.family_id = ?1 OR p.family_id IS NULL
        ORDER BY p.family_id IS NULL, p.name`,
      familyId,
    );
    const dto: PackDto[] = rows.map((p) => ({
      id: p.id,
      name: p.name,
      source: p.family_id === null ? builtInSource(locale, p.source) : p.source,
      license: p.license,
      attribution: p.family_id === null ? builtInAttribution(locale, p.attribution) : p.attribution,
      builtIn: p.family_id === null,
      active: !!p.effective_active,
      itemCount: p.item_count,
      albums: p.albums ? p.albums.split(',') : [],
    }));
    const names = await loadCatalogNames(c.env.DB, locale);
    const shown = dto.map((p) => localizePack(names, p));
    // The family's own packs first, as in the query; each group by the shown name.
    return c.json([...sortByName(names, shown.filter((p) => !p.builtIn), (p) => p.name), ...sortByName(names, shown.filter((p) => p.builtIn), (p) => p.name)]);
  })

  .post('/packs', requireParent, async (c) => {
    requireCustomPacks();
    const b = await body(c, packInput);
    const id = newId();
    await run(
      c.env.DB,
      'INSERT INTO pack (id, family_id, name, source, license, attribution, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id,
      c.get('auth').familyId,
      b.name,
      b.source,
      b.license,
      b.attribution ?? null,
      b.active ? 1 : 0,
      Date.now(),
    );
    return c.json({ id }, 201);
  })

  .patch('/packs/:id', requireParent, async (c) => {
    const b = await body(c, packUpdate);
    const familyId = c.get('auth').familyId;
    const p = await loadPack(c.env, familyId, c.req.param('id'));
    if (p.family_id === null) {
      // Built-in packs: the family can only switch them on or off.
      if (b.name || b.source || b.license || b.attribution !== undefined) throw forbidden('pack_builtin');
      if (b.active !== undefined) {
        await run(
          c.env.DB,
          'INSERT INTO pack_setting (family_id, pack_id, active) VALUES (?, ?, ?) ON CONFLICT(family_id, pack_id) DO UPDATE SET active = excluded.active',
          familyId,
          p.id,
          b.active ? 1 : 0,
        );
      }
    } else {
      await run(
        c.env.DB,
        'UPDATE pack SET name = ?, source = ?, license = ?, attribution = ?, active = ? WHERE id = ?',
        b.name ?? p.name,
        b.source ?? p.source,
        b.license ?? p.license,
        b.attribution !== undefined ? (b.attribution ?? null) : p.attribution,
        b.active !== undefined ? (b.active ? 1 : 0) : p.active,
        p.id,
      );
    }
    return c.json({ ok: true });
  })

  .get('/packs/:id/items', requireParent, async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const p = await loadPack(c.env, family.id, c.req.param('id'));
    const items = await all<ItemRow>(c.env.DB, 'SELECT * FROM item WHERE pack_id = ? AND deleted_at IS NULL ORDER BY album, sort, name', p.id);
    const origin = new URL(c.req.url).origin;
    const names = p.family_id === null ? await loadCatalogNames(c.env.DB, c.get('auth').locale) : null;
    return c.json(localizeItems(names, await Promise.all(items.map((i) => itemDto(c.env, origin, i, family)))));
  })

  /** One image per request; the panel uploads a batch one by one. */
  .post('/packs/:id/items', requireParent, async (c) => {
    requireCustomPacks();
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const p = await loadPack(c.env, family.id, c.req.param('id'));
    if (p.family_id === null) throw forbidden('pack_builtin');
    const q = query(c, uploadQuery);
    const type = (c.req.header('Content-Type') ?? '').split(';')[0]!.trim();
    const ext = IMAGE_TYPES[type];
    if (!ext) throw badRequest('unsupported_image_type');
    const data = await c.req.arrayBuffer();
    if (data.byteLength === 0) throw badRequest('empty_image');
    if (data.byteLength > MAX_ITEM_BYTES) throw new ApiError(413, 'image_too_large');
    const id = newId();
    const key = `families/${family.id}/packs/${p.id}/${id}.${ext}`;
    await c.env.FILES.put(key, data, { httpMetadata: { contentType: type } });
    const price = q.availability === 'drop' ? null : 0;
    const droppable = q.kind === 'sticker' && q.availability !== 'shop' ? 1 : 0;
    await run(
      c.env.DB,
      'INSERT INTO item (id, pack_id, kind, name, album, rarity, image_key, price, droppable, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      id,
      p.id,
      q.kind,
      q.name,
      q.album,
      q.rarity,
      key,
      // Avatars and frames never drop, so they must be for sale.
      q.kind === 'sticker' ? price : 0,
      droppable,
      Date.now() % 1_000_000,
    );
    const item = (await first<ItemRow>(c.env.DB, 'SELECT * FROM item WHERE id = ?', id))!;
    return c.json(await itemDto(c.env, new URL(c.req.url).origin, item, family), 201);
  })

  .patch('/items/:id', requireParent, async (c) => {
    const b = await body(c, itemUpdate);
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const item = await first<ItemRow & { family_id: string | null }>(
      c.env.DB,
      'SELECT i.*, p.family_id FROM item i JOIN pack p ON p.id = i.pack_id WHERE i.id = ? AND i.deleted_at IS NULL',
      c.req.param('id'),
    );
    if (!item || item.family_id !== family.id) throw item?.family_id === null ? forbidden('pack_builtin') : notFound();
    await run(
      c.env.DB,
      'UPDATE item SET name = ?, album = ?, rarity = ?, kind = ?, price = ?, droppable = ? WHERE id = ?',
      b.name ?? item.name,
      b.album ?? item.album,
      b.rarity ?? item.rarity,
      b.kind ?? item.kind,
      b.price !== undefined ? b.price : item.price,
      b.droppable !== undefined ? (b.droppable ? 1 : 0) : item.droppable,
      item.id,
    );
    return c.json({ ok: true });
  })

  .delete('/items/:id', requireParent, async (c) => {
    const familyId = c.get('auth').familyId;
    const res = await run(
      c.env.DB,
      'UPDATE item SET deleted_at = ? WHERE id = ? AND pack_id IN (SELECT id FROM pack WHERE family_id = ?)',
      Date.now(),
      c.req.param('id'),
      familyId,
    );
    if (res.meta.changes !== 1) throw notFound();
    return c.json({ ok: true });
  })

  /** Sources and licences of everything the family's app shows. */
  .get('/licenses', async (c) => {
    const { familyId, locale } = c.get('auth');
    const names = await loadCatalogNames(c.env.DB, locale);
    const packs = await all<{ id: string; name: string; source: string; license: string; attribution: string | null }>(
      c.env.DB,
      `SELECT MIN(p.id) AS id, p.name, p.source, p.license, p.attribution FROM pack p
        WHERE p.id IN (${ACTIVE_PACKS})
           OR p.id IN (SELECT i.pack_id FROM item i JOIN member_item mi ON mi.item_id = i.id JOIN member m ON m.id = mi.member_id WHERE m.family_id = ?1)
           OR p.id IN (SELECT i.pack_id FROM item i JOIN member m ON m.avatar_item_id = i.id WHERE m.family_id = ?1)
        GROUP BY p.name, p.source, p.license, p.attribution
        ORDER BY p.name`,
      familyId,
    );
    const builtInKana = locale === 'ja' ? tr(KANA_LOCALE, 'api_label.licenses_builtin_pack') : '';
    const dto: LicenseDto[] = [
      {
        pack: tr(locale, 'api_label.licenses_builtin_pack'),
        ...(builtInKana && builtInKana !== tr(locale, 'api_label.licenses_builtin_pack') ? { packKana: builtInKana } : {}),
        source: 'https://github.com/microsoft/fluentui-emoji',
        license: 'MIT',
        attribution: tr(locale, 'api_label.licenses_builtin_attribution'),
      },
      ...sortByName(
        names,
        packs.map((p) => ({
          pack: catalogName(names, `pack.${p.id}`, p.name),
          ...(names?.kana[`pack.${p.id}`] ? { packKana: names.kana[`pack.${p.id}`] } : {}),
          source: p.id.startsWith('builtin-') ? builtInSource(locale, p.source) : p.source,
          ...(locale === 'ja' && p.id.startsWith('builtin-') && builtInSource(KANA_LOCALE, p.source) !== builtInSource(locale, p.source)
            ? { sourceKana: builtInSource(KANA_LOCALE, p.source) }
            : {}),
          license: p.license,
          attribution: p.id.startsWith('builtin-') ? builtInAttribution(locale, p.attribution) : p.attribution,
          // The translated part of a built-in attribution has kanji in Japanese ("DiceBearを改変"): its kana twin for a child.
          ...(locale === 'ja' && p.id.startsWith('builtin-') ? kanaTwin(builtInAttribution(locale, p.attribution), builtInAttribution(KANA_LOCALE, p.attribution)) : {}),
        })),
        (p) => p.pack,
      ),
    ];
    return c.json(dto);
  });

