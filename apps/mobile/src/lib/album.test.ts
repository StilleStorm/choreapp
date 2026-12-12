import type { AlbumDto } from '@choreapp/shared';
import { describe, expect, it } from 'vitest';
import { albumPages, bookTone, coverItem, pageRange, percent, perPage, rows, tilt, titleFit, toGoText } from './album.js';

const item = (id: string, rarity: 'common' | 'rare' | 'legendary', owned: boolean) =>
  ({ id, name: id, rarity, owned, isNew: false, imageUrl: `/${id}.webp` }) as unknown as AlbumDto['items'][number];
const album = (items: AlbumDto['items']): AlbumDto => ({
  name: 'A',
  owned: items.filter((i) => i.owned).length,
  total: items.length,
  items,
});

describe('album helpers', () => {
  it('splits into rows of three', () => {
    expect(rows([1, 2, 3, 4, 5, 6, 7])).toEqual([[1, 2, 3], [4, 5, 6], [7]]);
    expect(rows([])).toEqual([]);
  });

  it('covers with the rarest owned sticker, first on a tie', () => {
    const a = album([item('c', 'common', true), item('r1', 'rare', true), item('l', 'legendary', false), item('r2', 'rare', true)]);
    expect(coverItem(a)).toEqual({ item: a.items[1], owned: true });
  });

  it('falls back to the first sticker as a silhouette, or nothing', () => {
    const a = album([item('x', 'rare', false), item('y', 'common', false)]);
    expect(coverItem(a)).toEqual({ item: a.items[0], owned: false });
    expect(coverItem(album([]))).toBeNull();
  });

  it('progress text', () => {
    expect(percent(7, 10)).toBe(70);
    expect(percent(0, 0)).toBe(0);
    expect(toGoText(7, 10)).toBe('Jeszcze 3 do kompletu!');
    expect(toGoText(10, 10)).toBe('Komplet!');
    expect(toGoText(0, 0)).toBe('');
  });

  it('shrinks book titles with long words', () => {
    expect(titleFit('Dino Odkrywcy')).toBe('');
    expect(titleFit('Kieszonkowe Stworki')).toBe('long');
    expect(titleFit('Pluszaki Niespodzianki')).toBe('longer');
  });

  it('book tone follows the place on the shelf', () => {
    expect([0, 1, 2, 3, 4, 5].map(bookTone)).toEqual(['c1', 'c2', 'c3', 'c1', 'c2', 'c3']);
    expect(bookTone(-1)).toBe('c1');
  });

  it('6 stickers per page, 9 in big albums', () => {
    expect(perPage(10)).toBe(6);
    expect(perPage(30)).toBe(6);
    expect(perPage(31)).toBe(9);
    expect(perPage(400)).toBe(9);
  });

  it('cuts the album into numbered pages', () => {
    const items = Array.from({ length: 14 }, (_, i) => item(`s${i + 1}`, 'common', i % 3 === 0));
    const pages = albumPages(items, 'all', 6);
    expect(pages.map((p) => p.length)).toEqual([6, 6, 2]);
    expect(pages[2]!.map((s) => s.no)).toEqual([13, 14]);
    expect(pages[0]![0]!.item).toBe(items[0]);
  });

  it('filters keep each sticker its own number', () => {
    const items = Array.from({ length: 14 }, (_, i) => item(`s${i + 1}`, 'common', i % 3 === 0));
    const owned = albumPages(items, 'owned', 6);
    expect(owned.flat().map((s) => s.no)).toEqual([1, 4, 7, 10, 13]);
    const missing = albumPages(items, 'missing', 6);
    expect(missing.map((p) => p.map((s) => s.no))).toEqual([[2, 3, 5, 6, 8, 9], [11, 12, 14]]);
  });

  it('an empty result is one empty page', () => {
    expect(albumPages([item('a', 'common', true)], 'missing', 6)).toEqual([[]]);
    expect(albumPages([], 'all', 9)).toEqual([[]]);
  });

  it('page header range and fixed tilts', () => {
    expect(pageRange([{ no: 1 }, { no: 6 }])).toBe('naklejki 1–6');
    expect(pageRange([{ no: 13 }])).toBe('naklejka 13');
    expect(pageRange([])).toBe('');
    expect(tilt(5)).toBe(tilt(5));
    expect(Math.abs(tilt(3))).toBeLessThanOrEqual(2.5);
  });
});
