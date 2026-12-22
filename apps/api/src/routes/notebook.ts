/**
 * Notesik (1.0.30): the child's free notebook, one row per page (see
 * migrations/0023_notebook_pages.sql). The child edits on the phone and saves
 * only the pages that changed; for each page the last save wins. Page JSON is
 * passed through as text when read (never parsed), so reading costs the
 * Worker almost nothing however much is drawn.
 */
import { NOTEBOOK } from '@choreapp/core';
import { NOTEBOOK_PAGE_ID, notebookPageBody, type NotebookIndexDto, type NotebookPageInfo, type NotebookSavedDto } from '@choreapp/shared';
import { Hono } from 'hono';
import type { AppBindings } from '../env.js';
import { requireChild } from '../lib/auth.js';
import { all, first, run } from '../lib/db.js';
import { ApiError, badRequest, conflict, notFound } from '../lib/http.js';
import { resolveChild } from './points.js';

/** The tag in If-None-Match: "5" or W/"5" (a proxy may weaken the tag). */
function tagOf(header: string | undefined): string | null {
  const m = /^\s*(?:W\/)?"([^"]*)"\s*$/.exec(header ?? '');
  return m ? m[1]! : null;
}

/** FNV-1a: a short tag for the index (changes when any page is saved, added or taken out). */
function hashOf(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

const NO_STORE = { 'Cache-Control': 'no-store' };

function pageId(raw: string): string {
  if (!NOTEBOOK_PAGE_ID.test(raw)) throw badRequest('invalid_page_id');
  return raw;
}

export const notebook = new Hono<AppBindings>()
  /** The child's own notebook ("me"); every adult of the family may read any of its children's (the read-only preview, 1.0.31). The list of pages only. */
  .get('/members/:id/notebook', async (c) => {
    const memberId = await resolveChild(c.env, c.get('auth'), c.req.param('id'));
    const pages = await all<NotebookPageInfo>(
      c.env.DB,
      'SELECT id, rev, stickers, ink, stamps, texts FROM notebook_page WHERE member_id = ? ORDER BY pos',
      memberId,
    );
    const tag = hashOf(pages.map((p) => `${p.id}:${p.rev}`).join(','));
    const etag = { ...NO_STORE, ETag: `"${tag}"` };
    if (tagOf(c.req.header('If-None-Match')) === tag) return c.body(null, 304, etag);
    const dto: NotebookIndexDto = { tag, pages };
    return c.json(dto, 200, etag);
  })

  /** One page; 304 when the app already has this revision. */
  .get('/members/:id/notebook/pages/:pageId', async (c) => {
    const memberId = await resolveChild(c.env, c.get('auth'), c.req.param('id'));
    const id = pageId(c.req.param('pageId'));
    const known = tagOf(c.req.header('If-None-Match'));
    // The stored JSON only travels when the app's copy is out of date.
    const row = await first<{ rev: number; data: string | null }>(
      c.env.DB,
      'SELECT rev, CASE WHEN CAST(rev AS TEXT) = ?3 THEN NULL ELSE data END AS data FROM notebook_page WHERE member_id = ?1 AND id = ?2',
      memberId,
      id,
      known ?? '',
    );
    if (!row) throw notFound('page_not_found');
    const etag = { ...NO_STORE, ETag: `"${row.rev}"`, 'Content-Type': 'application/json; charset=UTF-8' };
    if (row.data === null) return c.body(null, 304, etag);
    return c.body(`{"id":${JSON.stringify(id)},"rev":${row.rev},"page":${row.data}}`, 200, etag);
  })

  /**
   * Saves one page (new or changed). Every sticker on it must be one the child
   * owns (a sticker stays theirs, so it may appear any number of times).
   */
  .put('/me/notebook/pages/:pageId', requireChild, async (c) => {
    const memberId = c.get('auth').memberId;
    const id = pageId(c.req.param('pageId'));
    const declared = Number(c.req.header('Content-Length') ?? 0);
    if (declared > NOTEBOOK.pageBytes * 2) throw new ApiError(413, 'notebook_too_big');
    const text = await c.req.text();
    if (new TextEncoder().encode(text).length > NOTEBOOK.pageBytes) throw new ApiError(413, 'notebook_too_big');
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      throw badRequest('invalid_json');
    }
    const parsed = notebookPageBody.safeParse(raw);
    if (!parsed.success) {
      throw new ApiError(400, 'invalid_input', parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
    }
    const { baseRev, page } = parsed.data;

    if (page.stickers.length) {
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
      if (page.stickers.some((s) => !owned.has(s.item))) throw conflict('item_not_owned');
    }

    const data = JSON.stringify(page);
    const counts = [page.stickers.length, page.ink.reduce((n, l) => n + l.p.length / 2, 0), page.stamps.length, page.texts.length] as const;
    const now = Date.now();
    let saved = await first<{ rev: number }>(
      c.env.DB,
      `UPDATE notebook_page SET data = ?3, rev = rev + 1, stickers = ?4, ink = ?5, stamps = ?6, texts = ?7, updated_at = ?8
       WHERE member_id = ?1 AND id = ?2 RETURNING rev`,
      memberId,
      id,
      data,
      ...counts,
      now,
    );
    if (!saved) {
      // A new page goes last, while the notebook has room.
      saved = await first<{ rev: number }>(
        c.env.DB,
        `INSERT INTO notebook_page (member_id, id, pos, data, rev, stickers, ink, stamps, texts, updated_at)
         SELECT ?1, ?2, COALESCE((SELECT MAX(pos) FROM notebook_page WHERE member_id = ?1), 0) + 1, ?3, 1, ?4, ?5, ?6, ?7, ?8
         WHERE (SELECT COUNT(*) FROM notebook_page WHERE member_id = ?1) < ?9
         ON CONFLICT(member_id, id) DO UPDATE SET data = excluded.data, rev = notebook_page.rev + 1, stickers = excluded.stickers,
           ink = excluded.ink, stamps = excluded.stamps, texts = excluded.texts, updated_at = excluded.updated_at
         RETURNING rev`,
        memberId,
        id,
        data,
        ...counts,
        now,
        NOTEBOOK.pages,
      );
      if (!saved) throw conflict('notebook_full');
    }
    const dto: NotebookSavedDto = { rev: saved.rev, replaced: saved.rev !== baseRev + 1 };
    return c.json(dto, 200, NO_STORE);
  })

  /** Takes a page out; the others keep their order. Taking out a page that is not there is fine (another phone did it). */
  .delete('/me/notebook/pages/:pageId', requireChild, async (c) => {
    await run(c.env.DB, 'DELETE FROM notebook_page WHERE member_id = ? AND id = ?', c.get('auth').memberId, pageId(c.req.param('pageId')));
    return c.body(null, 204, NO_STORE);
  });
