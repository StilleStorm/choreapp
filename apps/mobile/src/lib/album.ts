import type { AlbumDto } from '@choreapp/shared';
import { t } from './i18n.svelte.js';

type AlbumItem = AlbumDto['items'][number];

const RANK = { common: 0, rare: 1, legendary: 2 } as const;

/** Cover styles of the album books (AlbumBook `tone`), one per place on a shelf of three. */
export const COVERS = ['c1', 'c2', 'c3'] as const;
export type Tone = (typeof COVERS)[number];

/** The cover style of the album at `index` in the collection: the same colour as its book on the shelf. */
export function bookTone(index: number): Tone {
  return COVERS[(index < 0 ? 0 : index) % COVERS.length]!;
}

/** Albums with more stickers than this (the big packs) get 9 per page in the opened album, others 6. */
export const BIG_ALBUM = 30;

export function perPage(total: number): 6 | 9 {
  return total > BIG_ALBUM ? 9 : 6;
}

export type AlbumFilter = 'all' | 'owned' | 'missing';
export interface Slot<T> {
  /** The sticker's place in the whole album, 1-based; kept when a filter hides others. */
  no: number;
  item: T;
}

/**
 * Pages of the opened album: the stickers numbered in album order, then filtered
 * and cut into pages of `per`. Always at least one (maybe empty) page.
 */
export function albumPages<T extends { owned: boolean }>(items: readonly T[], filter: AlbumFilter, per: number): Slot<T>[][] {
  const slots = items
    .map((item, i) => ({ no: i + 1, item }))
    .filter(({ item }) => (filter === 'owned' ? item.owned : filter === 'missing' ? !item.owned : true));
  const pages = rows(slots, per);
  return pages.length ? pages : [[]];
}

/** "naklejki 1–6" in a page's header (numbers of its first and last slot). */
export function pageRange(slots: readonly { no: number }[]): string {
  if (!slots.length) return '';
  const a = slots[0]!.no;
  const b = slots[slots.length - 1]!.no;
  // i18n-missing: no catalogue key for the page header ("naklejka 13" / "naklejki 1–6").
  return a === b ? `naklejka ${a}` : `naklejki ${a}–${b}`;
}

const TILTS = [-2.5, 1.5, -1, 2.5, -1.8, 1, 2, -2.2, 0.8];
/** A stuck-in sticker is slightly crooked: a fixed tilt (degrees) per number, so it never jumps. */
export function tilt(no: number): number {
  return TILTS[(no * 7) % TILTS.length]!;
}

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
  if (left <= 0) return t('album.complete');
  return t('album.to_go', { count: left });
}

/**
 * Book spines are narrow: a title with a long word ("Niespodzianki") gets a
 * smaller font instead of being cut mid-word (WebViews have no Polish hyphenation).
 */
export function titleFit(name: string): '' | 'long' | 'longer' {
  const longest = Math.max(0, ...name.split(/\s+/).map((w) => w.length));
  return longest >= 13 ? 'longer' : longest >= 11 ? 'long' : '';
}
