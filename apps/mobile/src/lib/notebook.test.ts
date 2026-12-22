import { beforeEach, describe, expect, it, vi } from 'vitest';

const prefs = new Map<string, string>();
vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: async ({ key }: { key: string }) => ({ value: prefs.get(key) ?? null }),
    set: async ({ key, value }: { key: string; value: string }) => void prefs.set(key, value),
  },
}));

const get = vi.fn();
const put = vi.fn();
vi.mock('./api.js', async (orig) => ({ ...(await orig<typeof import('./api.js')>()), api: { get, put } }));

const { ApiFailure } = await import('./api.js');
const { notebook } = await import('./notebook.svelte.js');

const paper = { p: 'lines', c: 'theme' } as const;
const st = (item: string) => ({ item, x: 0.5, y: 0.5, w: 0.3, r: 0 });
const stored = (member: string) => JSON.parse(prefs.get(`notebook:${member}`) ?? 'null');
let n = 0;
/** Each test works on its own child (the store is one for the whole app). */
const kid = () => `kid-${++n}`;

beforeEach(() => {
  get.mockReset();
  put.mockReset();
});

describe('notebook on the phone', () => {
  it('a first open asks with rev 0; 304 keeps one empty page', async () => {
    const id = kid();
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    expect(get).toHaveBeenCalledWith('/v1/members/me/notebook', { headers: { 'If-None-Match': '"0"' } });
    expect(notebook.pages).toEqual([{ bg: paper, stickers: [] }]);
    expect(notebook.ready).toBe(true);
  });

  it("takes the server's newer version and keeps it on the phone", async () => {
    const id = kid();
    prefs.set(`notebook:${id}`, JSON.stringify({ rev: 2, dirty: false, pages: [{ stickers: [st('a')] }] }));
    get.mockResolvedValueOnce({ rev: 4, pages: [{ bg: { p: 'dots', c: 'pink' }, stickers: [st('b')] }] });
    await notebook.open(id);
    expect(get.mock.calls[0]![1]).toEqual({ headers: { 'If-None-Match': '"2"' } });
    expect(notebook.pages).toEqual([{ bg: { p: 'dots', c: 'pink' }, stickers: [st('b')] }]);
    expect(stored(id)).toMatchObject({ rev: 4, dirty: false });
  });

  it('an older copy without paper opens with the default paper', async () => {
    const id = kid();
    prefs.set(`notebook:${id}`, JSON.stringify({ rev: 1, dirty: false, pages: [{ stickers: [st('a')] }] }));
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    expect(notebook.pages).toEqual([{ bg: paper, stickers: [st('a')] }]);
  });

  it('an answer arriving after an edit does not overwrite the edit', async () => {
    const id = kid();
    let answer: (v: unknown) => void = () => {};
    get.mockReturnValueOnce(new Promise((r) => (answer = r)));
    const opening = notebook.open(id);
    await vi.waitFor(() => expect(get).toHaveBeenCalled());
    notebook.change([{ bg: paper, stickers: [st('mine')] }]);
    answer({ rev: 9, pages: [{ bg: paper, stickers: [st('other')] }] });
    await opening;
    expect(notebook.pages[0]!.stickers[0]!.item).toBe('mine');
    expect(notebook.dirty).toBe(true);
  });

  it('sends edits with the rev they were made on; then clean', async () => {
    const id = kid();
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    notebook.change([{ bg: paper, stickers: [st('a'), st('a')] }]);
    put.mockResolvedValueOnce({ rev: 1, replaced: false });
    await notebook.flush(id);
    expect(put).toHaveBeenCalledWith('/v1/me/notebook', { baseRev: 0, pages: [{ bg: paper, stickers: [st('a'), st('a')] }] });
    expect(notebook.dirty).toBe(false);
    expect(stored(id)).toMatchObject({ rev: 1, dirty: false });
    // Nothing new: nothing sent.
    await notebook.flush(id);
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('offline: edits stay on the phone and go first on the next open', async () => {
    const id = kid();
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    notebook.change([{ bg: paper, stickers: [st('a')] }]);
    put.mockRejectedValueOnce(new ApiFailure(0, 'network'));
    await notebook.flush(id);
    expect(notebook.dirty).toBe(true);
    expect(stored(id)).toMatchObject({ dirty: true, pages: [{ stickers: [st('a')] }] });

    // Another child in between, then back: the stored copy is sent, not fetched over.
    get.mockResolvedValueOnce(null);
    await notebook.open(kid());
    put.mockResolvedValueOnce({ rev: 1, replaced: false });
    await notebook.open(id);
    expect(put).toHaveBeenCalledTimes(2);
    expect(get).toHaveBeenCalledTimes(2);
    expect(notebook.dirty).toBe(false);
  });

  it("never sends with another child's session", async () => {
    const id = kid();
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    notebook.change([{ bg: paper, stickers: [st('a')] }]);
    await notebook.flush('someone-else');
    await notebook.flush(null);
    expect(put).not.toHaveBeenCalled();
  });

  it('a sticker no longer owned is taken off and the save tried once more', async () => {
    const id = kid();
    get.mockResolvedValueOnce(null);
    await notebook.open(id);
    notebook.change([{ bg: paper, stickers: [st('a'), st('gone'), st('a')] }]);
    put.mockRejectedValueOnce(new ApiFailure(409, 'item_not_owned'));
    put.mockResolvedValueOnce({ rev: 1, replaced: false });
    get.mockResolvedValueOnce({ albums: [{ items: [{ id: 'a', owned: true }, { id: 'gone', owned: false }] }] });
    await notebook.flush(id);
    expect(put).toHaveBeenCalledTimes(2);
    expect(put.mock.calls[1]![1].pages[0].stickers.map((s: { item: string }) => s.item)).toEqual(['a', 'a']);
    expect(notebook.dirty).toBe(false);
  });

  it('resume sends a copy left unsaved when the app starts', async () => {
    const id = kid();
    prefs.set(`notebook:${id}`, JSON.stringify({ rev: 3, dirty: true, pages: [{ bg: paper, stickers: [st('a')] }] }));
    put.mockResolvedValueOnce({ rev: 4, replaced: false });
    await notebook.resume(id);
    expect(put).toHaveBeenCalledWith('/v1/me/notebook', { baseRev: 3, pages: [{ bg: paper, stickers: [st('a')] }] });
    expect(stored(id)).toMatchObject({ rev: 4, dirty: false });
  });
});
