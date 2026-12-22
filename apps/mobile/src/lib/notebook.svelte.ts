/**
 * Notesik (1.0.30): the child's notebook, edited on the phone first and kept
 * page by page.
 *
 * The phone keeps a copy per child: an index (`notebook2:<memberId>`: page ids
 * in order with their revision and whether they changed, pages taken out but
 * not yet told to the server, the server index tag) and each page on its own
 * (`notebook2:<memberId>:<pageId>`), so a change writes only that page. Edits
 * are written to the phone shortly after they happen, in a quiet moment and
 * never while a finger is on the page (`hold`); only the changed page is
 * serialized, never the whole notebook and never through a deep copy (pages
 * are plain objects replaced on every edit, `$state.raw`, so screens do not
 * track thousands of points one by one). The
 * changed pages are sent on leaving the screen, when the app goes to the
 * background, after a minute of quiet and when the child part of the app
 * starts. For each page the server keeps the last save. Only the layout is
 * kept (item ids, points, stamp ids), never image URLs: pictures of own packs
 * are signed URLs that expire, so they always come from the collection.
 */
import { Preferences } from '@capacitor/preferences';
import { emptyPage, normalizePage, type NotebookPage } from '@choreapp/core';
import type { CollectionDto, NotebookIndexDto, NotebookPageDto, NotebookSavedDto } from '@choreapp/shared';
import { ApiFailure, api } from './api.js';
import { whenIdle } from './notebookDraw.js';

const indexKey = (memberId: string) => `notebook2:${memberId}`;
const pageKey = (memberId: string, pageId: string) => `notebook2:${memberId}:${pageId}`;
/** The one-row notebook of the first 1.0.30 test builds (staging only); dropped on sight. */
const oldKey = (memberId: string) => `notebook:${memberId}`;
const SAVE_DELAY_MS = 800;
/** A save that waited for a finger goes this long after it is lifted. */
const AFTER_GESTURE_MS = 300;
const IDLE_FLUSH_MS = 60_000;
/** Pages fetched at once when another phone changed many. */
const FETCH_AT_ONCE = 4;

interface PageMeta {
  id: string;
  /** Server revision of this page (0 = never saved). */
  rev: number;
  /** Changed since the last save that reached the server. */
  dirty: boolean;
}
interface StoredIndex {
  v: 2;
  pages: PageMeta[];
  /** Pages taken out here; the server is told on the next save. */
  deleted: string[];
  /** ETag of the server index last taken in. */
  tag: string;
}

function mark(name: string) {
  try {
    performance.mark(name);
  } catch {
    /* no User Timing */
  }
}
function measure(name: string, start: string) {
  try {
    performance.measure(name, start);
  } catch {
    /* start mark missing */
  }
}

/** A page id made on the phone (a page may be started offline): 16 hex digits. */
export function newPageId(): string {
  const b = new Uint8Array(8);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

async function readJson(key: string): Promise<unknown> {
  try {
    const raw = (await Preferences.get({ key })).value;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
async function write(key: string, value: unknown): Promise<void> {
  try {
    await Preferences.set({ key, value: typeof value === 'string' ? value : JSON.stringify(value) });
  } catch {
    /* storage full or unavailable: the copy in memory still goes to the server */
  }
}
async function drop(key: string): Promise<void> {
  try {
    await Preferences.remove({ key });
  } catch {
    /* nothing to drop */
  }
}

class NotebookStore {
  /** Whose notebook is held (only the active child can edit theirs). */
  member = $state<string | null>(null);
  /**
   * Plain pages, replaced (never changed in place) on every edit: no deep
   * proxies over thousands of points, and a page is written as it is.
   */
  pages = $state.raw<NotebookPage[]>([emptyPage()]);
  /** The phone copy is in place (the screen can show it). */
  ready = $state(false);
  /** Page ids and their sync state, in the order of `pages`. */
  private metas: PageMeta[] = [{ id: newPageId(), rev: 0, dirty: false }];
  private deleted: string[] = [];
  private tag = '';
  /** Bumped by every edit, so an answer that arrives later never overwrites newer edits. */
  private edits = 0;
  private pageEdits = new Map<string, number>();
  /** Pages to write to the phone with the next save. */
  private unsaved = new Set<string>();
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  /** A write to the phone is due (timer running, or waiting for a quiet moment or a lifted finger). */
  private savePending = false;
  /** A finger is on the page: writes wait (no long task in the middle of a line). */
  private held = false;
  private heldSave = false;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private sending: Promise<void> | null = null;
  private switching: Promise<void> | null = null;

  /** Something here has not reached the server. */
  get dirty(): boolean {
    return this.deleted.length > 0 || this.metas.some((m) => m.dirty);
  }

  /** Page ids in order (tests, sharing later). */
  get ids(): string[] {
    return this.metas.map((m) => m.id);
  }

  /** Holds `memberId`'s notebook, from the phone copy. */
  private async use(memberId: string): Promise<void> {
    if (this.member === memberId) {
      await this.switching;
      return;
    }
    // Another child's unsaved edits are written to the phone before switching.
    if (this.member && this.savePending) await this.persist();
    this.switching = (async () => {
      mark('nb:open-start');
      this.member = memberId;
      this.ready = false;
      clearTimeout(this.idleTimer);
      const ix = (await readJson(indexKey(memberId))) as Partial<StoredIndex> | null;
      void drop(oldKey(memberId));
      const metas = (Array.isArray(ix?.pages) ? ix.pages : []).filter((m): m is PageMeta => !!m && typeof m.id === 'string');
      const pages = await Promise.all(metas.map((m) => readJson(pageKey(memberId, m.id))));
      if (this.member !== memberId) return;
      this.metas = metas.map((m, i) => ({ id: m.id, rev: pages[i] ? Number(m.rev) || 0 : 0, dirty: !!m.dirty && !!pages[i] }));
      this.pages = pages.map((p) => normalizePage(p));
      this.deleted = Array.isArray(ix?.deleted) ? ix.deleted.filter((d): d is string => typeof d === 'string') : [];
      this.tag = typeof ix?.tag === 'string' ? ix.tag : '';
      this.pageEdits.clear();
      this.unsaved.clear();
      if (!this.pages.length) this.startEmpty();
      this.edits++;
      this.ready = true;
      // The phone copy is read and in place (the screen draws it next).
      measure('nb:open-local', 'nb:open-start');
    })();
    await this.switching;
  }

  private startEmpty() {
    this.metas = [{ id: newPageId(), rev: 0, dirty: false }];
    this.pages = [emptyPage()];
  }

  /** Writes the index and the pages changed since the last write to the phone. */
  /**
   * Writes the index and the pages changed since the last write to the phone:
   * one JSON string per changed page, nothing else is copied or serialized.
   * `nb:save-sync` is the part that holds the screen, `nb:save` the whole write.
   */
  private async persist(): Promise<void> {
    clearTimeout(this.saveTimer);
    this.saveTimer = undefined;
    this.savePending = false;
    this.heldSave = false;
    const member = this.member;
    if (!member) return;
    mark('nb:save-start');
    const ids = [...this.unsaved];
    this.unsaved.clear();
    const writes: Promise<void>[] = [];
    for (const id of ids) {
      const i = this.metas.findIndex((m) => m.id === id);
      if (i >= 0) writes.push(write(pageKey(member, id), JSON.stringify(this.pages[i])));
    }
    const ix: StoredIndex = { v: 2, pages: this.metas.map((m) => ({ ...m })), deleted: [...this.deleted], tag: this.tag };
    writes.push(write(indexKey(member), ix));
    measure('nb:save-sync', 'nb:save-start');
    await Promise.all(writes);
    measure('nb:save', 'nb:save-start');
  }

  /** The delay is over: write in a quiet moment, and never while a finger is on the page. */
  private saveWhenIdle() {
    this.saveTimer = undefined;
    whenIdle(() => {
      if (!this.savePending || this.saveTimer) return;
      if (this.held) this.heldSave = true;
      else void this.persist();
    });
  }

  /**
   * A finger is on the page (true) or lifted (false); the page calls it, so a
   * write never lands in the middle of a line.
   */
  hold(on: boolean): void {
    this.held = on;
    if (on || !this.heldSave) return;
    this.heldSave = false;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.saveWhenIdle(), AFTER_GESTURE_MS);
  }

  private schedule(member: string) {
    clearTimeout(this.saveTimer);
    this.savePending = true;
    this.heldSave = false;
    this.saveTimer = setTimeout(() => this.saveWhenIdle(), SAVE_DELAY_MS);
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => void this.flush(member), IDLE_FLUSH_MS);
  }

  /**
   * The notebook screen opens: the phone copy at once; then unsaved edits go
   * to the server, and pages changed elsewhere (another phone, an adult's
   * phone switched into this child) are fetched.
   */
  async open(memberId: string): Promise<void> {
    await this.use(memberId);
    if (this.dirty) await this.flush(memberId);
    await this.sync(memberId);
  }

  /** Takes in the server's pages that changed; keeps pages edited here. */
  private async sync(member: string): Promise<void> {
    const edits = this.edits;
    let ix: NotebookIndexDto | null;
    try {
      ix = await api.get<NotebookIndexDto | null>('/v1/members/me/notebook', { headers: this.tag ? { 'If-None-Match': `"${this.tag}"` } : {} });
    } catch {
      return; // offline: the phone copy it is
    }
    if (!ix || this.member !== member) return;
    mark('nb:sync-start');
    const local = new Map(this.metas.map((m, i) => [m.id, { meta: m, page: this.pages[i]! }]));
    const gone = new Set(this.deleted);
    const server = ix.pages.filter((p) => !gone.has(p.id));
    const wanted = server.filter((p) => {
      const l = local.get(p.id);
      return !l || (!l.meta.dirty && l.meta.rev !== p.rev);
    });
    const fetched = new Map<string, NotebookPageDto>();
    try {
      for (let i = 0; i < wanted.length; i += FETCH_AT_ONCE) {
        const got = await Promise.all(
          wanted.slice(i, i + FETCH_AT_ONCE).map((p) => {
            const l = local.get(p.id);
            return api.get<NotebookPageDto | null>(`/v1/members/me/notebook/pages/${p.id}`, l ? { headers: { 'If-None-Match': `"${l.meta.rev}"` } } : {});
          }),
        );
        got.forEach((g) => g && fetched.set(g.id, g));
        if (this.member !== member) return;
      }
    } catch {
      return; // half fetched: next time
    }
    // The child changed something while it loaded: keep what is on screen (taken in on the next open).
    if (this.member !== member || this.edits !== edits) return;
    const metas: PageMeta[] = [];
    const pages: NotebookPage[] = [];
    for (const p of server) {
      const got = fetched.get(p.id);
      const l = local.get(p.id);
      if (got) {
        metas.push({ id: p.id, rev: got.rev, dirty: false });
        pages.push(normalizePage(got.page));
        this.unsaved.add(p.id);
      } else if (l) {
        metas.push(l.meta);
        pages.push(l.page);
      }
      local.delete(p.id);
    }
    // Pages edited here and not on the server yet (new, or taken out elsewhere but changed here) stay.
    for (const [id, l] of local) {
      if (l.meta.dirty) {
        metas.push(l.meta);
        pages.push(l.page);
      } else void drop(pageKey(member, id));
    }
    this.metas = metas;
    this.pages = pages;
    if (!pages.length) this.startEmpty();
    this.tag = ix.tag;
    this.edits++;
    measure('nb:sync', 'nb:sync-start');
    await this.persist();
  }

  /** An edit of page `index` on screen: kept on the phone shortly after, sent after a minute of quiet. */
  change(index: number, page: NotebookPage): void {
    const member = this.member;
    const meta = this.metas[index];
    if (!member || !meta) return;
    this.pages = this.pages.map((p, i) => (i === index ? page : p));
    meta.dirty = true;
    this.edits++;
    this.pageEdits.set(meta.id, (this.pageEdits.get(meta.id) ?? 0) + 1);
    this.unsaved.add(meta.id);
    this.schedule(member);
  }

  /** A new empty page at the end (sent once something is on it). Returns its index. */
  addPage(): number {
    this.metas = [...this.metas, { id: newPageId(), rev: 0, dirty: false }];
    this.pages = [...this.pages, emptyPage()];
    if (this.member) this.schedule(this.member);
    return this.pages.length - 1;
  }

  /** Takes page `index` out (the server is told on the next save). The last page left is emptied instead. */
  removePage(index: number): void {
    const member = this.member;
    const meta = this.metas[index];
    if (!member || !meta) return;
    if (meta.rev > 0) this.deleted = [...this.deleted, meta.id];
    void drop(pageKey(member, meta.id));
    this.unsaved.delete(meta.id);
    this.metas = this.metas.filter((_, i) => i !== index);
    this.pages = this.pages.filter((_, i) => i !== index);
    if (!this.pages.length) this.startEmpty();
    this.edits++;
    this.schedule(member);
  }

  /**
   * Sends unsaved edits. `activeMemberId` is whose session the API uses now:
   * nothing is sent with another child's session.
   */
  async flush(activeMemberId: string | null | undefined): Promise<void> {
    if (this.switching) await this.switching;
    if (!activeMemberId || this.member !== activeMemberId) return;
    if (this.sending) await this.sending;
    if (!this.dirty || this.member !== activeMemberId) return;
    clearTimeout(this.idleTimer);
    this.sending = this.send(activeMemberId).finally(() => (this.sending = null));
    return this.sending;
  }

  /** The child part of the app starts or another child becomes active: pages left unsaved go now. */
  async resume(memberId: string): Promise<void> {
    await this.use(memberId);
    if (this.dirty) await this.flush(memberId);
  }

  private async send(member: string): Promise<void> {
    await this.persist();
    try {
      for (const id of [...this.deleted]) {
        try {
          await api.del(`/v1/me/notebook/pages/${id}`);
        } catch (e) {
          if (!(e instanceof ApiFailure) || e.status !== 404) throw e;
        }
        if (this.member !== member) return;
        this.deleted = this.deleted.filter((d) => d !== id);
      }
      let owned: Set<string> | null = null;
      for (const meta of this.metas.filter((m) => m.dirty)) {
        if (this.member !== member) return;
        for (let attempt = 0; attempt < 2; attempt++) {
          const i = this.metas.indexOf(meta);
          if (i < 0) break;
          const edits = this.pageEdits.get(meta.id) ?? 0;
          const page = this.pages[i]!;
          try {
            const r = await api.put<NotebookSavedDto>(`/v1/me/notebook/pages/${meta.id}`, { baseRev: meta.rev, page });
            if (this.member !== member) return;
            meta.rev = r.rev;
            if ((this.pageEdits.get(meta.id) ?? 0) === edits) meta.dirty = false;
            break;
          } catch (e) {
            // A sticker that is no longer the child's (rare: a removed pack): take it off and try once more.
            if (attempt === 0 && e instanceof ApiFailure && e.code === 'item_not_owned') {
              if (!owned) {
                const col = await api.get<CollectionDto>('/v1/members/me/collection');
                owned = new Set(col.albums.flatMap((a) => a.items.filter((it) => it.owned).map((it) => it.id)));
              }
              const j = this.metas.indexOf(meta);
              if (this.member !== member || j < 0) return;
              const cur = this.pages[j]!;
              const keep = owned;
              this.change(j, { ...cur, stickers: cur.stickers.filter((s) => keep.has(s.item)) });
              continue;
            }
            // The notebook is full on the server (pages added on another phone): this page waits.
            if (e instanceof ApiFailure && e.code === 'notebook_full') break;
            throw e;
          }
        }
      }
    } catch {
      // Offline or refused: the edits stay on the phone (dirty) and go with the next save.
    }
    if (this.member === member) await this.persist();
  }
}

export const notebook = new NotebookStore();

/**
 * Sends unsaved edits when the app is hidden or goes to the background.
 * Returns a function that stops listening.
 */
export function watchNotebook(activeMemberId: () => string | null | undefined): () => void {
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') void notebook.flush(activeMemberId());
  };
  document.addEventListener('visibilitychange', onVisibility);
  let stopApp: (() => void) | null = null;
  let stopped = false;
  void (async () => {
    try {
      const { Capacitor } = await import('@capacitor/core');
      if (!Capacitor.isNativePlatform()) return;
      const { App } = await import('@capacitor/app');
      const handle = await App.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) void notebook.flush(activeMemberId());
      });
      if (stopped) void handle.remove();
      else stopApp = () => void handle.remove();
    } catch {
      /* no native app layer (desktop browser) */
    }
  })();
  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', onVisibility);
    stopApp?.();
  };
}
