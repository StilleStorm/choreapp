import { describe, expect, it } from 'vitest';
import { addChild, env, registerFamily } from './helpers.js';

/** The statements after "-- backfill" in migration 0017. */
function backfillStatements(): string[] {
  const sql = env.TEST_TEMPLATE_MIGRATION.split('-- backfill')[1] ?? '';
  return sql
    .split('\n')
    .filter((l) => !l.trim().startsWith('--'))
    .join('\n')
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

async function runBackfill() {
  for (const s of backfillStatements()) await env.DB.prepare(s).run();
}

let n = 0;
/** A task row as the old code wrote it (no template). */
async function legacyTask(
  familyId: string,
  createdBy: string,
  assignees: string[],
  t: { series?: string; title: string; icon?: string; recurrence?: string | null; start: string; end?: string | null; archived?: boolean; createdAt?: number },
): Promise<string> {
  const id = `legacy-${Date.now()}-${n++}`;
  await env.DB.prepare(
    `INSERT INTO task (id, family_id, series_id, title, icon, points, shared_mode, start_date, end_date, recurrence, created_by, created_at, archived_at)
     VALUES (?, ?, ?, ?, ?, 10, 'each', ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, familyId, t.series ?? id, t.title, t.icon ?? 'broom', t.start, t.end ?? null, t.recurrence ?? null, createdBy, t.createdAt ?? Date.now() + n, t.archived ? Date.now() : null)
    .run();
  for (const m of assignees) await env.DB.prepare('INSERT INTO task_assignee (task_id, member_id) VALUES (?, ?)').bind(id, m).run();
  return id;
}

async function templateOf(taskId: string): Promise<string | null> {
  const r = await env.DB.prepare('SELECT template_id FROM task WHERE id = ?').bind(taskId).first<{ template_id: string | null }>();
  return r?.template_id ?? null;
}

describe('migration 0017 backfill', () => {
  // SQLite lower() only folds ASCII letters, which is enough for typing differences like 'umyj' / 'Umyj'.
  it('turns live series into templates, merging same title, icon and rule', async () => {
    const fam = await registerFamily();
    const ola = await addChild(fam, 'Ola');
    const zosia = await addChild(fam, 'Zosia');
    const f = fam.familyId;
    const p = fam.parentId;

    const teethOla = await legacyTask(f, p, [ola.id], { title: 'Umyj zęby', icon: 'tooth', recurrence: 'FREQ=DAILY', start: '2026-11-01', createdAt: 1000 });
    const teethZosia = await legacyTask(f, p, [zosia.id], { title: ' UMYJ zęby ', icon: 'tooth', recurrence: 'FREQ=DAILY', start: '2026-11-02', createdAt: 2000 });
    const teethWeekly = await legacyTask(f, p, [ola.id], { title: 'Umyj zęby', icon: 'tooth', recurrence: 'FREQ=WEEKLY;BYDAY=MO', start: '2026-11-01' });
    // An edited series: old version ended, new version live.
    const dishesOld = await legacyTask(f, p, [ola.id], { series: 'dishes-s', title: 'Zmywanie', recurrence: 'FREQ=DAILY', start: '2026-10-01', end: '2026-11-10', createdAt: 10 });
    const dishesNew = await legacyTask(f, p, [ola.id, zosia.id], { series: 'dishes-s', title: 'Zmywanie (nowe)', recurrence: 'FREQ=DAILY', start: '2026-11-11', createdAt: 20 });
    // Two identical one-offs, and a one-off assigned again (old row archived).
    const ducks1 = await legacyTask(f, p, [ola.id], { title: 'Wypuść kaczki', icon: 'duck', start: '2026-11-03', createdAt: 30 });
    const ducks2 = await legacyTask(f, p, [zosia.id], { title: 'Wypuść kaczki', icon: 'duck', start: '2026-11-05', createdAt: 40 });
    const reOld = await legacyTask(f, p, [ola.id], { series: 're-s', title: 'Pościel łóżko', start: '2026-11-01', archived: true, createdAt: 50 });
    const reNew = await legacyTask(f, p, [ola.id], { series: 're-s', title: 'Pościel łóżko', start: '2026-11-20', createdAt: 60 });
    // A deleted series stays without a template.
    const gone = await legacyTask(f, p, [ola.id], { title: 'Usunięte', start: '2026-11-01', archived: true });

    await runBackfill();

    const tTeeth = await templateOf(teethOla);
    expect(tTeeth).not.toBeNull();
    expect(await templateOf(teethZosia)).toBe(tTeeth);
    expect(tTeeth).toBe(`tpl-${teethZosia}`); // newest of the group gives the defaults
    expect(await templateOf(teethWeekly)).not.toBe(tTeeth);
    expect(await templateOf(dishesOld)).toBe(`tpl-${dishesNew}`);
    expect(await templateOf(dishesNew)).toBe(`tpl-${dishesNew}`);
    expect(await templateOf(ducks1)).toBe(`tpl-${ducks2}`);
    expect(await templateOf(ducks2)).toBe(`tpl-${ducks2}`);
    expect(await templateOf(reOld)).toBe(`tpl-${reNew}`);
    expect(await templateOf(gone)).toBeNull();

    const templates = await env.DB.prepare('SELECT * FROM task_template WHERE family_id = ? ORDER BY title').bind(f).all<Record<string, unknown>>();
    expect(templates.results.map((t) => t.title).sort()).toEqual(['Pościel łóżko', 'Umyj zęby', 'Wypuść kaczki', 'Zmywanie (nowe)', 'UMYJ zęby'].sort());
    const dishes = templates.results.find((t) => t.id === `tpl-${dishesNew}`)!;
    expect(JSON.parse(dishes.default_assignees as string).sort()).toEqual([ola.id, zosia.id].sort());
    expect(dishes.recurrence).toBe('FREQ=DAILY');

    // Running it again changes nothing.
    await runBackfill();
    const again = await env.DB.prepare('SELECT COUNT(*) AS n FROM task_template WHERE family_id = ?').bind(f).first<{ n: number }>();
    expect(again?.n).toBe(5);
  });
});
