/**
 * Notesik (1.0.30): the child's free sticker notebook. One row per child with
 * the layout as JSON (see migrations/0022_notebook.sql). The child edits on the
 * phone and saves the whole notebook; the last save wins.
 */
import { DEFAULT_PAPER, NOTEBOOK } from '@choreapp/core';
import { notebookBody, type NotebookDto, type NotebookSavedDto } from '@choreapp/shared';
import { Hono } from 'hono';
import type { AppBindings } from '../env.js';
import { requireChild } from '../lib/auth.js';
import { all, first } from '../lib/db.js';
import { ApiError, badRequest, conflict } from '../lib/http.js';
import { resolveChild } from './points.js';

/** The rev in If-None-Match: "5" or W/"5" (a proxy may weaken the tag). */
function revOf(header: string | undefined): number | null {
  const m = /^\s*(?:W\/)?"(\d+)"\s*$/.exec(header ?? '');
  return m ? Number(m[1]) : null;
}

const NO_STORE = { 'Cache-Control': 'no-store' };

export const notebook = new Hono<AppBindings>()
  /** The child's own notebook ("me"); a parent may read any child's (no screen for it yet). */
  .get('/members/:id/notebook', async (c) => {
    const memberId = await resolveChild(c.env, c.get('auth'), c.req.param('id'));
    const known = revOf(c.req.header('If-None-Match'));
    // The stored JSON only travels when the app's copy is out of date.
    const row = await first<{ rev: number; data: string | null }>(
      c.env.DB,
      'SELECT rev, CASE WHEN rev = ?2 THEN NULL ELSE data END AS data FROM notebook WHERE member_id = ?1',
      memberId,
      known ?? -1,
    );
    const rev = row?.rev ?? 0;
    const etag = { ...NO_STORE, ETag: `"${rev}"` };
    if (known === rev) return c.body(null, 304, etag);
    const dto: NotebookDto = {
      rev,
      pages: row?.data ? (JSON.parse(row.data) as { pages: NotebookDto['pages'] }).pages : [{ bg: { ...DEFAULT_PAPER }, stickers: [] }],
    };
    return c.json(dto, 200, etag);
  })

  /**
   * Saves the whole notebook. Every sticker must be one the child owns (a
   * sticker stays theirs, so it may appear any number of times).
   */
  .put('/me/notebook', requireChild, async (c) => {
    const memberId = c.get('auth').memberId;
    const declared = Number(c.req.header('Content-Length') ?? 0);
    if (declared > NOTEBOOK.bytes * 2) throw new ApiError(413, 'notebook_too_big');
    const text = await c.req.text();
    if (new TextEncoder().encode(text).length > NOTEBOOK.bytes) throw new ApiError(413, 'notebook_too_big');
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      throw badRequest('invalid_json');
    }
    const parsed = notebookBody.safeParse(raw);
    if (!parsed.success) {
      throw new ApiError(400, 'invalid_input', parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
    }
    const { baseRev, pages } = parsed.data;

    // All the child's stickers in one query (an IN list could pass D1's 100 parameters).
    const owned = new Set(
      (
        await all<{ item_id: string }>(
          c.env.DB,
          `SELECT mi.item_id FROM member_item mi JOIN item i ON i.id = mi.item_id WHERE mi.member_id = ? AND i.kind = 'sticker'`,
          memberId,
        )
      ).map((r) => r.item_id),
    );
    if (pages.some((p) => p.stickers.some((s) => !owned.has(s.item)))) throw conflict('item_not_owned');

    const data = JSON.stringify({ v: 1, pages });
    const saved = await first<{ rev: number }>(
      c.env.DB,
      `INSERT INTO notebook (member_id, data, rev, updated_at) VALUES (?1, ?2, 1, ?3)
       ON CONFLICT(member_id) DO UPDATE SET data = excluded.data, rev = notebook.rev + 1, updated_at = excluded.updated_at
       RETURNING rev`,
      memberId,
      data,
      Date.now(),
    );
    const rev = saved!.rev;
    const dto: NotebookSavedDto = { rev, replaced: rev !== baseRev + 1 };
    return c.json(dto, 200, NO_STORE);
  });
