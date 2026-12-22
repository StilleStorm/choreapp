import { beforeEach, describe, expect, it, vi } from 'vitest';

const prefs = new Map<string, string>();
vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: async ({ key }: { key: string }) => ({ value: prefs.get(key) ?? null }),
    set: async ({ key, value }: { key: string; value: string }) => void prefs.set(key, value),
    remove: async ({ key }: { key: string }) => void prefs.delete(key),
  },
}));

const get = vi.fn();
const put = vi.fn();
const del = vi.fn();
vi.mock('./api.js', async (orig) => ({ ...(await orig<typeof import('./api.js')>()), api: { get, put, del } }));

const { ApiFailure } = await import('./api.js');
const { notebook } = await import('./notebook.svelte.js');
const { emptyPage } = await import('@choreapp/core');
const { Preferences } = await import('@capacitor/preferences');

const st = (item: string) => ({ item, x: 0.5, y: 0.5, w: 0.3, r: 0 });
const withStickers = (...items: string[]) => ({ ...emptyPage(), stickers: items.map(st) });
const index = (member: string) => JSON.parse(prefs.get(`notebook2:${member}`) ?? 'null');
const storedPage = (member: string, id: string) => JSON.parse(prefs.get(`notebook2:${member}:${id}`) ?? 'null');
let n = 0;
/** Each test works on its own child (the store is one for the whole app). */
const kid = () => `kid-${++n}`;
/** The phone copy of a child: pages with ids, revisions and changed flags. */
function seed(member: string, pages: { id: string; rev: number; dirty?: boolean; page: unknown }[], extra: Record<string, unknown> = {}) {
  prefs.set(`notebook2:${member}`, JSON.stringify({ v: 2, pages: pages.map((p) => ({ id: p.id, rev: p.rev, dirty: !!p.dirty })), deleted: [], tag: 't0', ...extra }));
  for (const p of pages) prefs.set(`notebook2:${member}:${p.id}`, JSON.stringify(p.page));
}

beforeEach(() => {
  get.mockReset();
  put.mockReset();
  del.mockReset();
});

describe('notebook on the phone', () => {
  it('a first open shows one empty page; an empty server notebook changes nothing', async () => {
    const id = kid();
    get.mockResolvedValueOnce({ tag: 'e', pages: [] });
    await notebook.open(id);
    expect(get).toHaveBeenCalledWith('/v1/members/me/notebook', { headers: {} });
    expect(notebook.pages).toEqual([emptyPage()]);
    expect(notebook.ready).toBe(true);
    expect(notebook.dirty).toBe(false);
  });

  it('asks with the index tag; 304 keeps the phone copy (older pages get the defaults)', async () => {
    const id = kid();
    seed(id, [{ id: 'p1', rev: 2, page: { stickers: [st('a')] } }]);
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    expect(get).toHaveBeenCalledWith('/v1/members/me/notebook', { headers: { 'If-None-Match': '"t0"' } });
    expect(notebook.pages).toEqual([withStickers('a')]);
  });

  it('fetches only pages changed elsewhere, in the server order; drops pages taken out elsewhere', async () => {
    const id = kid();
    seed(id, [
      { id: 'p1', rev: 2, page: withStickers('a') },
      { id: 'p2', rev: 1, page: withStickers('b') },
      { id: 'gone', rev: 1, page: withStickers('c') },
    ]);
    get.mockResolvedValueOnce({
      tag: 't1',
      pages: [
        { id: 'p2', rev: 1, stickers: 1, ink: 0, stamps: 0, texts: 0 },
        { id: 'p1', rev: 3, stickers: 1, ink: 0, stamps: 0, texts: 0 },
        { id: 'new', rev: 1, stickers: 0, ink: 2, stamps: 0, texts: 0 },
      ],
    });
    get.mockImplementation(async (path: string) => {
      if (path.endsWith('/p1')) return { id: 'p1', rev: 3, page: withStickers('z') };
      if (path.endsWith('/new')) return { id: 'new', rev: 1, page: { ...emptyPage(), ink: [{ k: 'pen', c: 0, s: 0, p: [1, 1, 2, 2] }] } };
      throw new Error(path);
    });
    await notebook.open(id);
    expect(get.mock.calls.map((c) => c[0])).toEqual(['/v1/members/me/notebook', '/v1/members/me/notebook/pages/p1', '/v1/members/me/notebook/pages/new']);
    expect(get.mock.calls[1]![1]).toEqual({ headers: { 'If-None-Match': '"2"' } });
    expect(notebook.ids).toEqual(['p2', 'p1', 'new']);
    expect(notebook.pages[1]).toEqual(withStickers('z'));
    expect(notebook.pages[2]!.ink).toHaveLength(1);
    expect(index(id)).toMatchObject({ tag: 't1', pages: [{ id: 'p2' }, { id: 'p1', rev: 3 }, { id: 'new', rev: 1 }] });
    expect(storedPage(id, 'p1')).toEqual(withStickers('z'));
    await vi.waitFor(() => expect(prefs.has(`notebook2:${id}:gone`)).toBe(false));
  });

  it('an answer arriving after an edit does not overwrite the edit', async () => {
    const id = kid();
    seed(id, [{ id: 'p1', rev: 1, page: withStickers('a') }]);
    let answer: (v: unknown) => void = () => {};
    get.mockReturnValueOnce(new Promise((r) => (answer = r)));
    const opening = notebook.open(id);
    await vi.waitFor(() => expect(get).toHaveBeenCalled());
    notebook.change(0, withStickers('mine'));
    answer({ tag: 'x', pages: [{ id: 'p1', rev: 9, stickers: 1, ink: 0, stamps: 0, texts: 0 }] });
    get.mockResolvedValueOnce({ id: 'p1', rev: 9, page: withStickers('other') });
    await opening;
    expect(notebook.pages[0]!.stickers[0]!.item).toBe('mine');
    expect(notebook.dirty).toBe(true);
  });

  it('a change writes only that page and the index, never while a finger is on the page; other pages are not serialized', async () => {
    const id = kid();
    const drawn = { ...emptyPage(), ink: Array.from({ length: 60 }, (_, i) => ({ k: 'pen', c: 0, s: 0, p: [i, i, i + 9, i + 4, i + 20, i] })) };
    seed(id, [
      { id: 'p1', rev: 1, page: drawn },
      { id: 'p2', rev: 1, page: withStickers('b') },
      { id: 'p3', rev: 1, page: drawn },
    ]);
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    const set = vi.spyOn(Preferences, 'set');
    const stringify = vi.spyOn(JSON, 'stringify');
    vi.useFakeTimers();
    try {
      notebook.hold(true);
      notebook.change(1, withStickers('b', 'c'));
      await vi.advanceTimersByTimeAsync(5000);
      expect(set).not.toHaveBeenCalled(); // a finger is still on the page
      notebook.hold(false);
      await vi.advanceTimersByTimeAsync(1000);
      expect(set.mock.calls.map(([o]) => o.key).sort()).toEqual([`notebook2:${id}`, `notebook2:${id}:p2`]);
      // One string for the page, one for the index; the other pages (the big ones) never.
      const others: unknown[] = [notebook.pages[0], notebook.pages[2]];
      expect(stringify.mock.calls.some(([v]) => others.includes(v))).toBe(false);
      expect(stringify).toHaveBeenCalledTimes(2);
      expect(index(id).pages.map((m: { id: string; dirty: boolean }) => [m.id, m.dirty])).toEqual([
        ['p1', false],
        ['p2', true],
        ['p3', false],
      ]);
      expect(storedPage(id, 'p2')).toEqual(withStickers('b', 'c'));
    } finally {
      vi.useRealTimers();
      stringify.mockRestore();
      set.mockRestore();
    }
  });

  it('sends only the changed page with the rev it was made on; then clean', async () => {
    const id = kid();
    seed(id, [
      { id: 'p1', rev: 4, page: withStickers('a') },
      { id: 'p2', rev: 7, page: withStickers('b') },
    ]);
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    notebook.change(1, withStickers('b', 'b'));
    put.mockResolvedValueOnce({ rev: 8, replaced: false });
    await notebook.flush(id);
    expect(put).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledWith('/v1/me/notebook/pages/p2', { baseRev: 7, page: withStickers('b', 'b') });
    expect(notebook.dirty).toBe(false);
    expect(index(id).pages).toEqual([
      { id: 'p1', rev: 4, dirty: false },
      { id: 'p2', rev: 8, dirty: false },
    ]);
    expect(storedPage(id, 'p2')).toEqual(withStickers('b', 'b'));
    // Nothing new: nothing sent.
    await notebook.flush(id);
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('a new page is sent once something is on it; a page taken out is deleted on the server', async () => {
    const id = kid();
    seed(id, [
      { id: 'p1', rev: 1, page: withStickers('a') },
      { id: 'p2', rev: 1, page: withStickers('b') },
    ]);
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    const at = notebook.addPage();
    expect(at).toBe(2);
    expect(notebook.dirty).toBe(false);
    notebook.change(at, withStickers('c'));
    notebook.removePage(0);
    expect(notebook.pages).toHaveLength(2);
    const newId = notebook.ids[1]!;
    expect(newId).toMatch(/^[0-9a-f]{16}$/);
    put.mockResolvedValueOnce({ rev: 1, replaced: false });
    del.mockResolvedValueOnce(null);
    await notebook.flush(id);
    expect(del).toHaveBeenCalledWith('/v1/me/notebook/pages/p1');
    expect(put).toHaveBeenCalledWith(`/v1/me/notebook/pages/${newId}`, { baseRev: 0, page: withStickers('c') });
    expect(index(id)).toMatchObject({ deleted: [], pages: [{ id: 'p2' }, { id: newId, rev: 1, dirty: false }] });
  });

  it('taking out the last page leaves one empty page', async () => {
    const id = kid();
    seed(id, [{ id: 'p1', rev: 0, dirty: true, page: withStickers('a') }]);
    get.mockResolvedValueOnce(null);
    put.mockRejectedValueOnce(new ApiFailure(0, 'network'));
    await notebook.open(id);
    notebook.removePage(0);
    expect(notebook.pages).toEqual([emptyPage()]);
    // Never saved: nothing to tell the server.
    expect(notebook.dirty).toBe(false);
  });

  it('offline: edits stay on the phone and go first on the next open', async () => {
    const id = kid();
    get.mockResolvedValueOnce({ tag: 'e', pages: [] });
    await notebook.open(id);
    notebook.change(0, withStickers('a'));
    put.mockRejectedValueOnce(new ApiFailure(0, 'network'));
    await notebook.flush(id);
    expect(notebook.dirty).toBe(true);
    const pageId = notebook.ids[0]!;
    expect(index(id).pages).toEqual([{ id: pageId, rev: 0, dirty: true }]);
    expect(storedPage(id, pageId)).toEqual(withStickers('a'));

    // Another child in between, then back: the stored copy is sent, then the index asked.
    get.mockResolvedValueOnce({ tag: 'e', pages: [] });
    await notebook.open(kid());
    put.mockResolvedValueOnce({ rev: 1, replaced: false });
    get.mockResolvedValueOnce({ tag: 'f', pages: [{ id: pageId, rev: 1, stickers: 1, ink: 0, stamps: 0, texts: 0 }] });
    await notebook.open(id);
    expect(put).toHaveBeenCalledTimes(2);
    expect(get).toHaveBeenCalledTimes(3);
    expect(notebook.dirty).toBe(false);
    expect(notebook.pages).toEqual([withStickers('a')]);
  });

  it("never sends with another child's session", async () => {
    const id = kid();
    get.mockResolvedValueOnce({ tag: 'e', pages: [] });
    await notebook.open(id);
    notebook.change(0, withStickers('a'));
    await notebook.flush('someone-else');
    await notebook.flush(null);
    expect(put).not.toHaveBeenCalled();
  });

  it('a sticker no longer owned is taken off and the page tried once more', async () => {
    const id = kid();
    get.mockResolvedValueOnce({ tag: 'e', pages: [] });
    await notebook.open(id);
    notebook.change(0, withStickers('a', 'gone', 'a'));
    put.mockRejectedValueOnce(new ApiFailure(409, 'item_not_owned'));
    put.mockResolvedValueOnce({ rev: 1, replaced: false });
    get.mockResolvedValueOnce({ albums: [{ items: [{ id: 'a', owned: true }, { id: 'gone', owned: false }] }] });
    await notebook.flush(id);
    expect(put).toHaveBeenCalledTimes(2);
    expect(put.mock.calls[1]![1].page.stickers.map((s: { item: string }) => s.item)).toEqual(['a', 'a']);
    expect(notebook.dirty).toBe(false);
  });

  it('resume sends pages left unsaved when the app starts', async () => {
    const id = kid();
    seed(id, [{ id: 'p1', rev: 3, dirty: true, page: withStickers('a') }]);
    put.mockResolvedValueOnce({ rev: 4, replaced: false });
    await notebook.resume(id);
    expect(put).toHaveBeenCalledWith('/v1/me/notebook/pages/p1', { baseRev: 3, page: withStickers('a') });
    expect(index(id).pages).toEqual([{ id: 'p1', rev: 4, dirty: false }]);
  });

  it('the one-row copy of early test builds is dropped', async () => {
    const id = kid();
    prefs.set(`notebook:${id}`, JSON.stringify({ rev: 1, dirty: false, pages: [{ stickers: [st('a')] }] }));
    get.mockResolvedValueOnce({ tag: 'e', pages: [] });
    await notebook.open(id);
    expect(prefs.has(`notebook:${id}`)).toBe(false);
    expect(notebook.pages).toEqual([emptyPage()]);
  });
});
