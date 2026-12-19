// Creates the demo family on a local or test API (never production).
//
//   node scripts/demo-family.mjs http://localhost:8787
//     The plain Polish family: mama@example.com / haslo-12345, adult tata@example.com,
//     children Zosia and Kuba (no phone; use "Przełącz na konto dziecka"). Nothing else.
//
//   node scripts/demo-family.mjs http://localhost:8787 --lang de [options]
//     The store-screenshot family of docs/play/demo/<lang>.json with the account language
//     set to <lang>: two parents, two children without a phone, the missions, rewards,
//     piggy goal, and today's state for the screenshots (approved / waiting / sent back,
//     bonuses, a reward waiting to be handed over, stickers, frames, avatars, themes).
//     --file <path>      read this JSON instead of docs/play/demo/<lang>.json
//     --tag <text>       e-mails become mama-<text>@example.com (a fresh family per run)
//     --date YYYY-MM-DD  the family's "today": picks a time zone where it is that day and
//                        already evening (the API has no clock override; the zone is not shown)
//     --ja-script kana|furigana|kanji   Japanese children: writing mode on the account
//     --kana             Japanese: type the family's texts with their _kana twins
//     --family-name <text>  register the family under this name instead of the JSON's (the app's
//                        Settings line already says "Family …" in front of it)
//     --out <path>       write ids, e-mails and the time zone as JSON (for the screenshot driver)
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = {};
const rest = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--kana') opt.kana = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = args[++i];
  else rest.push(a);
}
const base = (rest[0] ?? 'http://localhost:8787').replace(/\/$/, '');
const PASSWORD = 'haslo-12345';

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(data)}`);
  return data;
}

async function plainFamily() {
  let token;
  try {
    ({ token } = await call('POST', '/v1/auth/register', {
      familyName: 'Rodzina Demo',
      parentName: 'Mama',
      email: 'mama@example.com',
      password: PASSWORD,
      timezone: 'Europe/Warsaw',
    }));
  } catch (e) {
    if (!String(e).includes('email_taken')) throw e;
    console.log('Demo family already exists.');
    process.exit(0);
  }
  for (const name of ['Zosia', 'Kuba']) {
    try {
      await call('POST', '/v1/members', { name }, token); // 1.0.16+: a child without a phone
    } catch (e) {
      if (!String(e).includes(': 404')) throw e;
      const inv = await call('POST', '/v1/invites', { role: 'child' }, token); // older API
      await call('POST', '/v1/invites/redeem', { code: inv.code, name });
    }
  }
  const inv = await call('POST', '/v1/invites', { role: 'parent' }, token);
  await call('POST', '/v1/invites/redeem', { code: inv.code, name: 'Tata', email: 'tata@example.com', password: PASSWORD });
  console.log(`Demo family ready on ${base}: mama@example.com / ${PASSWORD}`);
}

// ---------------------------------------------------------------------------
// The store-screenshot family
// ---------------------------------------------------------------------------

/** Local date and minutes since midnight in a zone, now. */
function localNow(tz) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** Epoch ms of a local date + HH:MM in a zone (no DST change on the demo day matters here). */
function instant(tz, date, hhmm) {
  const guess = Date.parse(`${date}T${hhmm}:00Z`);
  const shown = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(guess))
    .reduce((o, x) => ((o[x.type] = x.value), o), {});
  const asUtc = Date.parse(`${shown.year}-${shown.month}-${shown.day}T${shown.hour}:${shown.minute}:00Z`);
  return guess - (asUtc - guess);
}

/** Warsaw first, then westwards: the first zone where it is `date` and 18:30 or later. */
const ZONES = [
  'Europe/Warsaw', 'Europe/London', 'Atlantic/Azores', 'America/Noronha', 'America/Sao_Paulo', 'America/Halifax',
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'Pacific/Pago_Pago',
];
function zoneFor(date) {
  if (!date) return 'Europe/Warsaw';
  const tz = ZONES.find((z) => { const n = localNow(z); return n.date === date && n.minutes >= 18 * 60 + 30; });
  if (!tz) throw new Error(`No time zone in which it is the evening of ${date} right now.`);
  return tz;
}

/** The app accepts 5, 10 or 20 points for a mission. */
const missionPoints = (p) => (p <= 5 ? 5 : p <= 10 ? 10 : 20);
const op = () => 'demo' + Math.random().toString(36).slice(2) + Date.now();

async function storeFamily() {
  const file = opt.file ?? new URL(`../docs/play/demo/${opt.lang}.json`, import.meta.url);
  const D = JSON.parse(readFileSync(file, 'utf8'));
  const lang = D.lang;
  /** A text field, or its kana twin when asked for. */
  const tx = (o, k) => (opt.kana && o[k + '_kana'] != null ? o[k + '_kana'] : o[k]);
  const mail = (e) => (opt.tag ? e.replace('@', `-${opt.tag}@`) : e);
  const tz = zoneFor(opt.date);
  const today = localNow(tz).date;

  const mother = D.parents.find((p) => p.role === 'admin');
  const father = D.parents.find((p) => p.role !== 'admin');
  const tok = {};
  tok.mother = (
    await call('POST', '/v1/auth/register', {
      familyName: opt['family-name'] ?? D.family.name_short ?? tx(D.family, 'name'),
      parentName: tx(mother, 'name'),
      email: mail(mother.email),
      password: PASSWORD,
      timezone: tz,
      locale: lang,
    })
  ).token;
  const kid = {};
  for (const c of D.children) kid[c.id] = await call('POST', '/v1/members', { name: tx(c, 'name'), locale: lang }, tok.mother);
  const inv = await call('POST', '/v1/invites', { role: 'parent' }, tok.mother);
  tok.father = (await call('POST', '/v1/invites/redeem', { code: inv.code, name: tx(father, 'name'), email: mail(father.email), password: PASSWORD, locale: lang })).token;
  if (opt['ja-script']) for (const c of D.children) await call('PATCH', '/v1/members/' + kid[c.id].id, { jaScript: opt['ja-script'] }, tok.mother);
  for (const c of D.children) tok[c.id] = (await call('POST', '/v1/members/' + kid[c.id].id + '/session', null, tok.mother)).token;

  // Missions and rewards, as typed by the mother.
  for (const t of D.tasks) {
    await call('POST', '/v1/tasks', {
      title: tx(t, 'title'),
      icon: t.icon,
      description: tx(t, 'note') ?? null,
      assignees: t.assignees.map((c) => kid[c].id),
      sharedMode: 'each',
      startDate: today,
      dueTime: t.time,
      recurrence: t.recurrence,
      points: missionPoints(t.points),
    }, tok.mother);
  }
  const reward = {};
  for (const r of D.rewards) reward[r.id] = await call('POST', '/v1/rewards', { name: tx(r, 'name'), icon: r.icon, cost: r.cost, active: true, oneTime: false }, tok.mother);

  // Looks: the girl in pastel kawaii, the boy in the space theme (as in the Polish screenshots).
  const LOOK = {
    girl: { theme: 'kawaii', avatar: 'avatar-theme-kawaii-girl2', frame: 'frame-v2_rainbow_halo' },
    boy: { theme: 'space', avatar: 'avatar-theme-space-boy2', frame: 'frame-neon' },
  };
  for (const c of D.children) await call('PATCH', '/v1/me', { theme: LOOK[c.id].theme }, tok[c.id]);

  // Today. Which mission is in which state (ids from the JSON; a mission not planned for today is skipped).
  //   approved: done and accepted; waiting: reported, for the parent's "to check" list;
  //   redo: reported and sent back with the note from redo_notes.
  const PLAN = {
    boy: { t2: ['waiting', '07:38'], t3: ['waiting', '16:19'], t7: ['redo', '10:48'], t4: ['waiting', '17:41'] },
    girl: { t1: ['approved', '07:15'], t3: ['approved', '16:33'], t6: ['approved', '18:05'], t5: ['redo', '15:20'], t8: ['waiting', '17:22'] },
  };
  const taskList = (await call('GET', '/v1/tasks', null, tok.mother));
  const tasks = taskList.tasks ?? taskList;
  const titleToId = new Map(D.tasks.map((t) => [tx(t, 'title'), t.id]));
  const state = {};
  for (const c of D.children) {
    const items = (await call('GET', `/v1/agenda?from=${today}&to=${today}`, null, tok[c.id])).items.filter((i) => i.date === today);
    state[c.id] = [];
    for (const item of items) {
      const tid = titleToId.get(item.title);
      const plan = PLAN[c.id][tid];
      if (!plan) { state[c.id].push(`${tid}:todo`); continue; }
      const [what, at] = plan;
      const r = await call('POST', `/v1/occurrences/${item.occurrenceId}/report`, { clientOpId: op(), reportedAt: Math.min(Date.now() - 1000, instant(tz, today, at)) }, tok[c.id]);
      if (what === 'approved') await call('POST', `/v1/completions/${r.completionId}/approve`, {}, tok.mother);
      if (what === 'redo') {
        const n = D.redo_notes.find((x) => x.task === tid && x.child === c.id);
        await call('POST', `/v1/completions/${r.completionId}/reject`, { comment: n ? tx(n, 'note') : null }, tok[n?.from ?? 'mother']);
      }
      state[c.id].push(`${tid}:${what}`);
    }
  }

  // Bonuses with their reasons. The girl's is topped up (same reason) so that the piggy
  // bank, the reward and the stickers below are covered and about 57 points stay in the shop.
  const balance = async (c) => (await call('GET', '/v1/shop', null, tok[c])).balance;
  for (const b of D.bonuses) await call('POST', `/v1/members/${kid[b.child].id}/bonus`, { amount: b.points, reason: tx(b, 'reason'), clientOpId: op() }, tok[b.from]);

  // Stickers and frames from the shop: for the demo every digital thing costs 1 point, then the prices go back.
  const fam = await call('GET', '/v1/family', null, tok.mother);
  const prices = fam.prices ?? fam.family?.prices;
  await call('PATCH', '/v1/family', { priceCommon: 1, priceRare: 1, priceLegendary: 1 }, tok.mother);
  const BUY = {
    girl: [
      'frame-v2_flower_wreath', 'frame-v2_candy_ring', 'frame-v2_golden_laurel', 'frame-v2_starry_night', 'frame-v2_crystal_ice',
      'frame-v2_dragon_coil', 'frame-v2_phoenix_flames', 'frame-v2_rainbow_halo', 'frame-v2_celestial_moon',
      'set-pluszaki-niespodzianki-sleepy-dino', 'set-pluszaki-niespodzianki-mushroom', 'set-pluszaki-niespodzianki-frog-hoodie',
    ],
    boy: ['frame-neon'],
  };
  const girlBonus = D.bonuses.find((b) => b.child === 'girl');
  const saved = D.piggy_goal.child === 'girl' ? D.piggy_goal.saved : 0;
  const firstReward = D.rewards[0];
  const need = BUY.girl.length + saved + firstReward.cost + 57 - (await balance('girl'));
  for (let left = need; left > 0; left -= 500) {
    await call('POST', `/v1/members/${kid.girl.id}/bonus`, { amount: Math.min(500, left), reason: tx(girlBonus, 'reason'), clientOpId: op() }, tok[girlBonus.from]);
  }
  try {
    for (const c of D.children) for (const id of BUY[c.id]) await call('POST', `/v1/shop/items/${id}/buy`, null, tok[c.id]);
  } finally {
    if (prices) await call('PATCH', '/v1/family', { priceCommon: prices.common, priceRare: prices.rare, priceLegendary: prices.legendary }, tok.mother);
  }
  for (const c of D.children) await call('PUT', '/v1/me/appearance', { avatarItemId: LOOK[c.id].avatar, frameItemId: LOOK[c.id].frame }, tok[c.id]);

  // Piggy bank and a reward waiting to be handed over.
  const g = D.piggy_goal;
  await call('PUT', '/v1/piggy/goal', { kind: 'reward', id: reward[g.reward].id }, tok[g.child]);
  await call('POST', '/v1/piggy/deposit', { amount: g.saved }, tok[g.child]);
  await call('POST', `/v1/rewards/${reward[firstReward.id].id}/redeem`, { clientOpId: op() }, tok.girl);

  // Only the girl's new sticker (for her first approved mission today) stays unopened, for the pack-opening screenshot.
  await call('POST', '/v1/collection/seen', null, tok.boy);

  const out = {
    base, lang, timezone: tz, today, password: PASSWORD,
    emails: { mother: mail(mother.email), father: mail(father.email) },
    names: { mother: tx(mother, 'name'), father: tx(father, 'name'), girl: tx(D.children.find((c) => c.id === 'girl'), 'name'), boy: tx(D.children.find((c) => c.id === 'boy'), 'name') },
    ids: { girl: kid.girl.id, boy: kid.boy.id },
    state, tasks: tasks.length, balance: { girl: await balance('girl'), boy: await balance('boy') },
  };
  if (opt.out) writeFileSync(opt.out, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out));
}

if (!opt.lang && !opt.file) {
  await plainFamily();
} else {
  await storeFamily();
}
