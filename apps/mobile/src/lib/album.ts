import type { AlbumDto } from '@choreapp/shared';

type AlbumItem = AlbumDto['items'][number];

const RANK = { common: 0, rare: 1, legendary: 2 } as const;

/** Splits a list into rows of `size` (shelves of books, rows of the display case). */
export function rows<T>(list: readonly T[], size = 3): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/**
 * The album's cover: its rarest owned sticker (first one on a tie). With nothing
 * owned yet, the first sticker, shown as a silhouette.
 */
export function coverItem(album: AlbumDto): { item: AlbumItem; owned: boolean } | null {
  let best: AlbumItem | null = null;
  for (const i of album.items) if (i.owned && (!best || RANK[i.rarity] > RANK[best.rarity])) best = i;
  if (best) return { item: best, owned: true };
  const first = album.items[0];
  return first ? { item: first, owned: false } : null;
}

export function percent(owned: number, total: number): number {
  return total ? Math.round((owned / total) * 100) : 0;
}

/** "Jeszcze 3 do kompletu!" under the album's progress bar. */
export function toGoText(owned: number, total: number): string {
  const left = total - owned;
  if (total === 0) return '';
  if (left <= 0) return 'Komplet!';
  return `Jeszcze ${left} do kompletu!`;
}

/**
 * Book spines are narrow: a title with a long word ("Niespodzianki") gets a
 * smaller font instead of being cut mid-word (WebViews have no Polish hyphenation).
 */
export function titleFit(name: string): '' | 'long' | 'longer' {
  const longest = Math.max(0, ...name.split(/\s+/).map((w) => w.length));
  return longest >= 13 ? 'longer' : longest >= 11 ? 'long' : '';
}
