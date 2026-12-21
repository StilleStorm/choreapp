/**
 * The parent's "Zadania" menu: task templates (1.0.21+).
 *
 * A template is a recipe with defaults. Assigning from it (POST /tasks with
 * templateId) creates assignments; it is never changed by that. Editing a
 * template changes its defaults and, when asked, its active series from
 * tomorrow on (only the fields that changed, so a series with its own time
 * keeps it). Assigned one-offs and today's days are never touched. Deleting a
 * template only removes it from the menu, optionally ending its series after
 * today.
 */
import { addDays, describeRecurrence, parseRRule, toRRule, type LocalDate, type Recurrence } from '@choreapp/core';
import { templateInput, templatePatch, type TaskInput, type TemplateDto, type TemplateInput } from '@choreapp/shared';
import { Hono } from 'hono';
import type { AppBindings, Env } from '../env.js';
import { requireParent } from '../lib/auth.js';
import { newId } from '../lib/crypto.js';
import { all, allIn, first, run } from '../lib/db.js';
import { body, notFound } from '../lib/http.js';
import { loadFamily, taskDtos, type TaskRow, type TemplateRow } from '../lib/rows.js';
import { editSeries, endSeries, todayOf, validateAssignees } from '../services/series.js';

interface Usage {
  /** Recurring series from the template that go on after today. */
  heads: TaskRow[];
  assignees: { task_id: string; member_id: string }[];
  /** Assigned one-offs (not archived). */
  onceRows: { template_id: string; id: string; start_date: string }[];
}

async function loadUsage(env: Env, templateIds: string[], today: LocalDate): Promise<Usage> {
  const heads = await allIn<TaskRow>(
    env.DB,
    (ph) => `SELECT * FROM task WHERE template_id IN (${ph}) AND archived_at IS NULL AND recurrence IS NOT NULL
               AND (end_date IS NULL OR end_date > '${today}') ORDER BY start_date, created_at`,
    templateIds,
  );
  const onceRows = await allIn<{ template_id: string; id: string; start_date: string }>(
    env.DB,
    (ph) => `SELECT template_id, id, start_date FROM task WHERE template_id IN (${ph}) AND archived_at IS NULL AND recurrence IS NULL`,
    templateIds,
  );
  const upcomingOnce = onceRows.filter((r) => r.start_date >= today).map((r) => r.id);
  const assignees = await allIn<{ task_id: string; member_id: string }>(
    env.DB,
    (ph) => `SELECT task_id, member_id FROM task_assignee WHERE task_id IN (${ph})`,
    [...heads.map((h) => h.id), ...upcomingOnce],
  );
  return { heads, assignees, onceRows };
}

async function childIds(env: Env, familyId: string): Promise<Set<string>> {
  const rows = await all<{ id: string }>(env.DB, "SELECT id FROM member WHERE family_id = ? AND role = 'child' AND removed_at IS NULL", familyId);
  return new Set(rows.map((r) => r.id));
}

function toDto(t: TemplateRow, usage: Usage, children: Set<string>, today: LocalDate): TemplateDto {
  const recurrence = parseRRule(t.recurrence);
  let defaults: string[] = [];
  try {
    const parsed: unknown = JSON.parse(t.default_assignees);
    if (Array.isArray(parsed)) defaults = parsed.filter((m): m is string => typeof m === 'string' && children.has(m));
  } catch {
    /* bad JSON: no suggestion */
  }
  const heads = usage.heads.filter((h) => h.template_id === t.id).map((h) => h.id);
  const once = usage.onceRows.filter((r) => r.template_id === t.id);
  const upcoming = once.filter((r) => r.start_date >= today);
  // A recurring template's children are those on its running series only: a
  // day changed by hand is a one-off from the same template and must not keep
  // an ended series showing "Trwa" (it counts in `upcoming` instead).
  const taskIds = new Set(recurrence.kind === 'once' ? upcoming.map((r) => r.id) : heads);
  const membersOf = (ids: Set<string>) => [...new Set(usage.assignees.filter((a) => ids.has(a.task_id) && children.has(a.member_id)).map((a) => a.member_id))];
  const members = membersOf(taskIds);
  const lastDate = once.reduce<string | null>((m, r) => (m === null || r.start_date > m ? r.start_date : m), null);
  return {
    id: t.id,
    title: t.title,
    icon: t.icon,
    description: t.description,
    recurrence,
    recurrenceText: describeRecurrence(recurrence),
    points: t.points,
    dueTime: t.due_time,
    sharedMode: t.shared_mode,
    defaultAssignees: defaults,
    activeSeries: [],
    activeMembers: members,
    // Separate from activeMembers, so a 1.0.21 app doesn't show these as "Trwa".
    upcomingMembers: membersOf(new Set(upcoming.map((r) => r.id))),
    lastDate,
    upcoming: upcoming.length,
  };
}

async function loadTemplate(env: Env, familyId: string, id: string): Promise<TemplateRow> {
  const t = await first<TemplateRow>(env.DB, 'SELECT * FROM task_template WHERE id = ? AND family_id = ? AND archived_at IS NULL', id, familyId);
  if (!t) throw notFound('template_not_found');
  return t;
}

async function templateDetail(env: Env, t: TemplateRow, familyId: string, today: LocalDate): Promise<TemplateDto> {
  const [usage, children] = await Promise.all([loadUsage(env, [t.id], today), childIds(env, familyId)]);
  // The one-offs waiting from today on, so the template's page can lead to changing them.
  const upcomingRows = await all<TaskRow>(
    env.DB,
    `SELECT * FROM task WHERE template_id = ? AND archived_at IS NULL AND recurrence IS NULL AND start_date >= ?
       ORDER BY start_date, created_at LIMIT 20`,
    t.id,
    today,
  );
  return {
    ...toDto(t, usage, children, today),
    activeSeries: await taskDtos(env, usage.heads, today),
    upcomingOnce: await taskDtos(env, upcomingRows, today),
  };
}

async function cleanDefaults(env: Env, familyId: string, ids: string[]): Promise<string> {
  return JSON.stringify(ids.length > 0 ? await validateAssignees(env, familyId, ids) : []);
}

function columns(input: TemplateInput) {
  return {
    title: input.title,
    icon: input.icon,
    description: input.description?.trim() || null,
    recurrence: toRRule(input.recurrence as Recurrence),
    points: input.points,
    shared_mode: input.sharedMode,
    due_time: input.dueTime ?? null,
  };
}

export const templates = new Hono<AppBindings>()
  .get('/templates', requireParent, async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const today = todayOf(family);
    const rows = await all<TemplateRow>(
      c.env.DB,
      'SELECT * FROM task_template WHERE family_id = ? AND archived_at IS NULL ORDER BY title COLLATE NOCASE',
      family.id,
    );
    const [usage, children] = await Promise.all([loadUsage(c.env, rows.map((r) => r.id), today), childIds(c.env, family.id)]);
    return c.json(rows.map((t) => toDto(t, usage, children, today)));
  })

  .get('/templates/:id', requireParent, async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const t = await loadTemplate(c.env, family.id, c.req.param('id'));
    return c.json(await templateDetail(c.env, t, family.id, todayOf(family)));
  })

  .post('/templates', requireParent, async (c) => {
    const input = await body(c, templateInput);
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const defaults = await cleanDefaults(c.env, familyId, input.defaultAssignees);
    const col = columns(input);
    const id = newId();
    const now = Date.now();
    await run(
      c.env.DB,
      `INSERT INTO task_template (id, family_id, title, icon, description, recurrence, points, shared_mode, due_time, default_assignees, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      familyId,
      col.title,
      col.icon,
      col.description,
      col.recurrence,
      col.points,
      col.shared_mode,
      col.due_time,
      defaults,
      now,
      now,
    );
    const t = await loadTemplate(c.env, familyId, id);
    return c.json(await templateDetail(c.env, t, familyId, todayOf(family)), 201);
  })

  .patch('/templates/:id', requireParent, async (c) => {
    const input = await body(c, templatePatch);
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const old = await loadTemplate(c.env, familyId, c.req.param('id'));
    const defaults = await cleanDefaults(c.env, familyId, input.defaultAssignees);
    const col = columns(input);
    await run(
      c.env.DB,
      `UPDATE task_template SET title = ?, icon = ?, description = ?, recurrence = ?, points = ?, shared_mode = ?, due_time = ?, default_assignees = ?, updated_at = ?
        WHERE id = ?`,
      col.title,
      col.icon,
      col.description,
      col.recurrence,
      col.points,
      col.shared_mode,
      col.due_time,
      defaults,
      Date.now(),
      old.id,
    );

    if (input.applyToSeries) {
      const changed = {
        title: col.title !== old.title,
        icon: col.icon !== old.icon,
        description: col.description !== old.description,
        recurrence: col.recurrence !== old.recurrence && col.recurrence !== null,
        points: col.points !== old.points,
        sharedMode: col.shared_mode !== old.shared_mode,
        dueTime: col.due_time !== old.due_time,
      };
      if (Object.values(changed).some(Boolean)) {
        const { heads, assignees } = await loadUsage(c.env, [old.id], today);
        const tomorrow = addDays(today, 1);
        for (const h of heads) {
          const kids = assignees.filter((a) => a.task_id === h.id).map((a) => a.member_id);
          if (kids.length === 0) continue;
          const next: TaskInput = {
            title: changed.title ? col.title : h.title,
            icon: changed.icon ? col.icon : h.icon,
            description: changed.description ? col.description : h.description,
            recurrence: (changed.recurrence ? parseRRule(col.recurrence) : parseRRule(h.recurrence)) as TaskInput['recurrence'],
            points: (changed.points ? col.points : h.points) as 5 | 10 | 20,
            sharedMode: changed.sharedMode ? col.shared_mode : h.shared_mode,
            dueTime: changed.dueTime ? col.due_time : h.due_time,
            assignees: kids,
            startDate: h.start_date,
          };
          await editSeries(c.env, h, next, kids, tomorrow, today);
        }
      }
    }
    const t = await loadTemplate(c.env, familyId, old.id);
    return c.json(await templateDetail(c.env, t, familyId, today));
  })

  /** Removes a template from the menu. Assigned tasks stay; ?endSeries=1 also ends its series after today. */
  .delete('/templates/:id', requireParent, async (c) => {
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const t = await loadTemplate(c.env, familyId, c.req.param('id'));
    if (c.req.query('endSeries') === '1') {
      const { heads } = await loadUsage(c.env, [t.id], today);
      for (const h of heads) await endSeries(c.env, h, today);
    }
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE task_template SET archived_at = ? WHERE id = ?').bind(Date.now(), t.id),
      // Assignments outlive the template; they no longer point at a menu entry.
      c.env.DB.prepare('UPDATE task SET template_id = NULL WHERE template_id = ?').bind(t.id),
    ]);
    return c.json({ ok: true });
  });
