import type { AlbumDto } from '@choreapp/shared';
import { describe, expect, it } from 'vitest';
import { coverItem, percent, rows, titleFit, toGoText } from './album.js';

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
});
