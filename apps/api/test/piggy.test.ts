import { describe, expect, it } from 'vitest';
import { addChild, call, env, registerFamily, type Family } from './helpers.js';

async function setup() {
  const fam = await registerFamily();
  const ola = await addChild(fam, 'Ola');
  const kuba = await addChild(fam, 'Kuba');
  return { fam, ola, kuba };
}

async function give(memberId: string, amount: number) {
  await env.DB.prepare("INSERT INTO points_ledger (id, member_id, amount, reason, created_at) VALUES (?, ?, ?, 'task', ?)")
    .bind(crypto.randomUUID(), memberId, amount, Date.now())
    .run();
}

const balance = async (token: string): Promise<number> => (await call('GET', '/v1/members/me/points', { token })).body.balance;
const state = async (token: string) => (await call('GET', '/v1/members/me/piggy', { token })).body;

async function addReward(fam: Family, name: string, cost: number, extra: Record<string, unknown> = {}) {
  return (await call('POST', '/v1/rewards', { token: fam.parentToken, json: { name, icon: 'money', cost, ...extra } })).body;
}

async function sticker(price: number, kind: 'sticker' | 'frame' | 'avatar' = 'sticker') {
  const packId = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO pack (id, family_id, name, source, license, attribution, active, created_at) VALUES (?, NULL, 'W', 'https://x.org', 'CC0-1.0', NULL, 1, ?)")
    .bind(packId, Date.now())
    .run();
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO item (id, pack_id, kind, name, album, rarity, image_key, price, droppable) VALUES (?, ?, ?, 'Lis', 'Las', 'rare', ?, ?, 1)")
    .bind(id, packId, kind, `builtin/${id}.svg`, price)
    .run();
  return id;
}

const goal = (token: string, kind: string, id: string) => call('PUT', '/v1/piggy/goal', { token, json: { kind, id } });
const deposit = (token: string, amount: number) => call('POST', '/v1/piggy/deposit', { token, json: { amount } });
const withdraw = (token: string, amount: number) => call('POST', '/v1/piggy/withdraw', { token, json: { amount } });

describe('skarbonka', () => {
  it('saves towards a reward, shows the bonus in quarters and pays it only on breaking', async () => {
    const { fam, ola } = await setup();
    const reward = await addReward(fam, '10 zł na tablet', 100);
    await give(ola.id, 150);
    expect(await state(ola.token)).toMatchObject({ goal: null, saved: 0, bonus: 0, minGoal: 30 });

    expect((await goal(ola.token, 'reward', reward.id)).body).toMatchObject({ goal: { name: '10 zł na tablet', cost: 100, available: true }, bonus: 10, room: 100 });
    expect((await deposit(ola.token, 24)).body).toMatchObject({ saved: 24, shownBonus: 0, balance: 126 });
    expect((await deposit(ola.token, 1)).body).toMatchObject({ saved: 25, shownBonus: 3 });
    expect((await deposit(ola.token, 50)).body).toMatchObject({ saved: 75, shownBonus: 8, reached: false });
    // Taking out lowers the promise; nothing is paid for moving points around.
    expect((await withdraw(ola.token, 30)).body).toMatchObject({ saved: 45, shownBonus: 3, balance: 105 });
    expect((await call('POST', '/v1/piggy/break', { token: ola.token })).body.error).toBe('goal_not_reached');

    expect((await deposit(ola.token, 56)).body.error).toBe('piggy_full');
    expect((await deposit(ola.token, 55)).body).toMatchObject({ saved: 100, shownBonus: 10, reached: true, room: 0 });
    expect(await balance(ola.token)).toBe(50);

    const br = await call('POST', '/v1/piggy/break', { token: ola.token });
    expect(br.status).toBe(200);
    expect(br.body).toMatchObject({ returned: 100, bonus: 10, itemId: null, balance: 60 });
    expect(br.body.redemptionId).toBeTruthy();
    expect(await state(ola.token)).toMatchObject({ goal: null, saved: 0 });
    // The reward waits for the parent like a normal choice.
    const reds = (await call('GET', '/v1/redemptions', { token: fam.parentToken })).body;
    expect(reds[0]).toMatchObject({ rewardName: '10 zł na tablet', memberName: 'Ola', status: 'requested' });
    const points = (await call('GET', '/v1/members/me/points', { token: ola.token })).body;
    expect(points.ledger.slice(0, 3).map((e: any) => e.label)).toEqual(['Nagroda: 10 zł na tablet', 'Premia za oszczędzanie', 'Ze skarbonki']);
    expect((await call('POST', '/v1/piggy/break', { token: ola.token })).body.error).toBe('no_goal');
  });

  it('refuses a goal under the minimum and deposits beyond the wallet', async () => {
    const { fam, ola } = await setup();
    const small = await addReward(fam, 'Lizak', 20);
    const big = await addReward(fam, 'Kino', 60);
    expect((await goal(ola.token, 'reward', small.id)).body.error).toBe('goal_too_small');
    await goal(ola.token, 'reward', big.id);
    await give(ola.id, 10);
    expect((await deposit(ola.token, 11)).body.error).toBe('insufficient_points');
    expect((await deposit(ola.token, 10)).body.saved).toBe(10);
    expect((await withdraw(ola.token, 11)).body.error).toBe('not_enough_saved');
  });

  it('a goal that leaves the shop blocks deposits; points are never lost and the goal comes back', async () => {
    const { fam, ola } = await setup();
    const reward = await addReward(fam, 'Kino', 60);
    await give(ola.id, 100);
    await goal(ola.token, 'reward', reward.id);
    await deposit(ola.token, 40);

    // The parent sees who saves for it before switching it off.
    const list = (await call('GET', '/v1/rewards', { token: fam.parentToken })).body;
    expect(list[0].savers).toEqual([{ memberId: ola.id, name: 'Ola', saved: 40 }]);

    await call('PATCH', `/v1/rewards/${reward.id}`, { token: fam.parentToken, json: { name: 'Kino', icon: 'money', cost: 60, active: false } });
    expect(await state(ola.token)).toMatchObject({ goal: { available: false }, saved: 40, bonus: 0, shownBonus: 0, reached: false });
    expect((await deposit(ola.token, 5)).body.error).toBe('goal_unavailable');
    expect((await call('POST', '/v1/piggy/break', { token: ola.token })).body.error).toBe('goal_unavailable');

    // Switched back on: the goal is there again by itself.
    await call('PATCH', `/v1/rewards/${reward.id}`, { token: fam.parentToken, json: { name: 'Kino', icon: 'money', cost: 60, active: true } });
    expect(await state(ola.token)).toMatchObject({ goal: { available: true }, saved: 40, shownBonus: 3 });

    // Deleted: the child takes everything back, no bonus.
    await call('DELETE', `/v1/rewards/${reward.id}`, { token: fam.parentToken });
    expect((await state(ola.token)).goal.available).toBe(false);
    const gaveUp = await call('DELETE', '/v1/piggy', { token: ola.token });
    expect(gaveUp.body).toMatchObject({ goal: null, saved: 0, balance: 100 });
  });

  it('a dearer goal keeps the saved points; a cheaper one returns the surplus to the wallet at once', async () => {
    const { fam, ola } = await setup();
    const a = await addReward(fam, 'Kino', 60);
    const b = await addReward(fam, 'Basen', 50);
    const c = await addReward(fam, 'Rower', 200);
    await give(ola.id, 100);
    await goal(ola.token, 'reward', a.id);
    await deposit(ola.token, 55);
    expect((await goal(ola.token, 'reward', c.id)).body).toMatchObject({ saved: 55, reached: false, bonus: 20, balance: 45 });
    expect((await goal(ola.token, 'reward', b.id)).body).toMatchObject({ saved: 50, reached: true, bonus: 5, room: 0, balance: 50 });
    const br = (await call('POST', '/v1/piggy/break', { token: ola.token })).body;
    expect(br).toMatchObject({ returned: 50, bonus: 5, balance: 50 + 50 + 5 - 50 });
  });

  it('changing to a goal under the saved points: piggy full, surplus back once, break pays the bonus only', async () => {
    const { fam, ola } = await setup();
    const big = await addReward(fam, 'Kino', 80);
    const id = await sticker(30);
    await give(ola.id, 50);
    await goal(ola.token, 'reward', big.id);
    await deposit(ola.token, 50);
    expect(await balance(ola.token)).toBe(0);
    const [r1, r2] = await Promise.all([goal(ola.token, 'item', id), goal(ola.token, 'item', id)]);
    for (const r of [r1, r2]) expect(r.status).toBe(200);
    expect(await state(ola.token)).toMatchObject({ saved: 30, reached: true, room: 0 });
    expect(await balance(ola.token)).toBe(20);
    expect((await goal(ola.token, 'item', id)).body).toMatchObject({ saved: 30, balance: 20 });
    const br = (await call('POST', '/v1/piggy/break', { token: ola.token })).body;
    expect(br).toMatchObject({ returned: 30, bonus: 3, itemId: id, balance: 20 + 30 + 3 - 30 });
  });

  it('a one-time reward taken by a sibling first leaves the other piggy untouched', async () => {
    const { fam, ola, kuba } = await setup();
    const r = await addReward(fam, 'Rower', 30, { oneTime: true });
    for (const k of [ola, kuba]) {
      await give(k.id, 30);
      await goal(k.token, 'reward', r.id);
      await deposit(k.token, 30);
    }
    expect((await call('POST', '/v1/piggy/break', { token: kuba.token })).status).toBe(200);
    expect((await call('POST', '/v1/piggy/break', { token: ola.token })).body.error).toBe('goal_unavailable');
    expect(await state(ola.token)).toMatchObject({ saved: 30, goal: { available: false } });
    expect(await balance(ola.token)).toBe(0);
  });

  it('breaks for a sticker, which then belongs to the child', async () => {
    const { ola } = await setup();
    const id = await sticker(40);
    await give(ola.id, 40);
    expect((await goal(ola.token, 'item', id)).body.goal).toMatchObject({ kind: 'item', name: 'Lis', cost: 40, available: true });
    await deposit(ola.token, 40);
    const br = (await call('POST', '/v1/piggy/break', { token: ola.token })).body;
    expect(br).toMatchObject({ itemId: id, bonus: 4, balance: 4 });
    expect((await call('POST', `/v1/shop/items/${id}/buy`, { token: ola.token })).body.error).toBe('already_owned');
  });

  it('a frame or an avatar can be the goal too, even with enough points to buy it', async () => {
    const { ola } = await setup();
    for (const kind of ['frame', 'avatar'] as const) {
      const id = await sticker(50, kind);
      await give(ola.id, 50);
      expect((await goal(ola.token, 'item', id)).body.goal).toMatchObject({ kind: 'item', cost: 50, available: true });
      await deposit(ola.token, 50);
      expect((await call('POST', '/v1/piggy/break', { token: ola.token })).body).toMatchObject({ itemId: id, bonus: 5 });
      expect((await call('POST', `/v1/shop/items/${id}/buy`, { token: ola.token })).body.error).toBe('already_owned');
    }
  });

  it('only the child changes their piggy; a parent can look', async () => {
    const { fam, ola, kuba } = await setup();
    const r = await addReward(fam, 'Kino', 60);
    expect((await goal(fam.parentToken, 'reward', r.id)).status).toBe(403);
    expect((await call('GET', `/v1/members/${ola.id}/piggy`, { token: fam.parentToken })).status).toBe(200);
    expect((await call('GET', `/v1/members/${ola.id}/piggy`, { token: kuba.token })).status).toBe(403);
    const other = await registerFamily();
    const foreign = await addReward(other, 'Obce', 60);
    expect((await goal(ola.token, 'reward', foreign.id)).body.error).toBe('goal_not_found');
  });
});
