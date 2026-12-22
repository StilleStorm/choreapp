/**
 * Notesik (1.0.30): the child's sticker notebook, edited on the phone first.
 *
 * The phone keeps a copy per child (`notebook:<memberId>`: rev, dirty, pages),
 * so the notebook opens at once and edits survive without the internet. Edits
 * are written to the phone shortly after they happen and sent to the server on
 * leaving the screen, when the app goes to the background, after a minute of
 * quiet and when the child part of the app starts. The server keeps the last
 * save. Only the layout is kept (item ids), never image URLs: pictures of own
 * packs are signed URLs that expire, so they always come from the collection.
 */
import { Preferences } from '@capacitor/preferences';
import { emptyPage, normalizePages, type NotebookPage } from '@choreapp/core';
import type { CollectionDto, NotebookDto, NotebookSavedDto } from '@choreapp/shared';
import { ApiFailure, api } from './api.js';

const keyOf = (memberId: string) => `notebook:${memberId}`;
const SAVE_DELAY_MS = 400;
const IDLE_FLUSH_MS = 60_000;

interface Stored {
  rev: number;
  dirty: boolean;
  pages: NotebookPage[];
}

async function readStored(memberId: string): Promise<Stored | null> {
  try {
    const raw = (await Preferences.get({ key: keyOf(memberId) })).value;
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<Stored>;
    return { rev: typeof s.rev === 'number' ? s.rev : 0, dirty: !!s.dirty, pages: normalizePages(s.pages) };
  } catch {
    return null;
  }
}

class NotebookStore {
  /** Whose notebook is held (only the active child can edit theirs). */
  member = $state<string | null>(null);
  pages = $state<NotebookPage[]>([emptyPage()]);
  /** The phone copy is in place (the screen can show it). */
  ready = $state(false);
  rev = 0;
  /** Edited since the last save that reached the server. */
  dirty = false;
  /** Bumped by every edit, so an answer that arrives later never overwrites newer edits. */
  private edits = 0;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private sending: Promise<void> | null = null;
  private switching: Promise<void> | null = null;

  /** Holds `memberId`'s notebook, from the phone copy. */
  private async use(memberId: string): Promise<void> {
    if (this.member === memberId) {
      await this.switching;
      return;
    }
    // Another child's unsaved edits are written to the phone before switching.
    if (this.member && this.saveTimer) await this.persist();
    this.switching = (async () => {
      this.member = memberId;
      this.ready = false;
      clearTimeout(this.idleTimer);
      const s = await readStored(memberId);
      if (this.member !== memberId) return;
      this.rev = s?.rev ?? 0;
      this.dirty = s?.dirty ?? false;
      this.pages = s?.pages ?? [emptyPage()];
      this.edits++;
      this.ready = true;
    })();
    await this.switching;
  }

  /** Writes the copy on the phone. */
  private async persist(): Promise<void> {
    clearTimeout(this.saveTimer);
    this.saveTimer = undefined;
    if (!this.member) return;
    const s: Stored = { rev: this.rev, dirty: this.dirty, pages: $state.snapshot(this.pages) as NotebookPage[] };
    try {
      await Preferences.set({ key: keyOf(this.member), value: JSON.stringify(s) });
    } catch {
      /* storage full or unavailable: the copy in memory still goes to the server */
    }
  }

  /**
   * The notebook screen opens: the phone copy at once; then unsaved edits go
   * to the server, or else the server's version is fetched if it changed
   * (another phone, an adult's phone switched into this child).
   */
  async open(memberId: string): Promise<void> {
    await this.use(memberId);
    if (this.dirty) return this.flush(memberId);
    const edits = this.edits;
    let r: NotebookDto | null;
    try {
      r = await api.get<NotebookDto | null>('/v1/members/me/notebook', { headers: { 'If-None-Match': `"${this.rev}"` } });
    } catch {
      return; // offline: the phone copy it is
    }
    // 304, or the child already changed something while it loaded: keep what is on screen.
    if (!r || this.member !== memberId || this.edits !== edits || this.dirty) return;
    this.rev = r.rev;
    this.pages = normalizePages(r.pages);
    await this.persist();
  }

  /** An edit on screen: kept on the phone shortly after, sent after a minute of quiet. */
  change(pages: NotebookPage[]): void {
    if (!this.member) return;
    const member = this.member;
    this.pages = pages;
    this.dirty = true;
    this.edits++;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => void this.persist(), SAVE_DELAY_MS);
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => void this.flush(member), IDLE_FLUSH_MS);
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

  /** The child part of the app starts or another child becomes active: a copy left unsaved goes now. */
  async resume(memberId: string): Promise<void> {
    await this.use(memberId);
    if (this.dirty) await this.flush(memberId);
  }

  private async send(member: string, retried = false): Promise<void> {
    const edits = this.edits;
    const pages = $state.snapshot(this.pages) as NotebookPage[];
    await this.persist();
    try {
      const r = await api.put<NotebookSavedDto>('/v1/me/notebook', { baseRev: this.rev, pages });
      if (this.member !== member) return;
      this.rev = r.rev;
      if (this.edits === edits) this.dirty = false;
      await this.persist();
    } catch (e) {
      // A sticker that is no longer the child's (rare: a removed pack): take it off and try once more.
      if (!retried && e instanceof ApiFailure && e.code === 'item_not_owned' && this.member === member) {
        try {
          const col = await api.get<CollectionDto>('/v1/members/me/collection');
          const owned = new Set(col.albums.flatMap((a) => a.items.filter((i) => i.owned).map((i) => i.id)));
          if (this.member !== member) return;
          this.pages = this.pages.map((p) => ({ ...p, stickers: p.stickers.filter((s) => owned.has(s.item)) }));
          this.edits++;
          return this.send(member, true);
        } catch {
          return;
        }
      }
      // Offline or refused: the edits stay on the phone (dirty) and go with the next save.
    }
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
