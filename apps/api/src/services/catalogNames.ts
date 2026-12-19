/**
 * Names of built-in stickers, avatars, frames, packs and albums in the
 * language of the member who asks (catalog_i18n, migration 0020).
 *
 * Polish is the catalogue itself (item.name, item.album, pack.name), so a
 * Polish member gets `null` and every helper returns its input unchanged.
 * Anything without a translation (families' own packs) keeps its stored name.
 * Albums are identified by their Polish name everywhere (routes, favourite
 * album); translations only ever add display fields next to it.
 */
import { SOURCE_LOCALE } from '@choreapp/i18n';
import type { AlbumDto, ItemDto, PackDto } from '@choreapp/shared';
import { all } from '../lib/db.js';

export interface CatalogNames {
  locale: string;
  text: Record<string, string>;
  /** Japanese: the same names in kana, for the entries that have them. */
  kana: Record<string, string>;
}

/** One row per language (two for Japanese); no query at all for Polish. */
export async function loadCatalogNames(db: D1Database, locale: string): Promise<CatalogNames | null> {
  if (locale === SOURCE_LOCALE) return null;
  const rows = await all<{ locale: string; names: string }>(db, "SELECT locale, names FROM catalog_i18n WHERE locale IN (?1, ?1 || '-kana')", locale);
  if (rows.length === 0) return null;
  const names: CatalogNames = { locale, text: {}, kana: {} };
  for (const r of rows) Object.assign(r.locale === locale ? names.text : names.kana, JSON.parse(r.names));
  return names;
}

/** `{ [field]: text, [field + 'Kana']: kana }` for the entries that exist. */
function named<F extends string>(n: CatalogNames, key: string, field: F): { [K in F | `${F}Kana`]?: string } {
  const text = n.text[key];
  const kana = n.kana[key];
  return { ...(text ? { [field]: text } : {}), ...(kana ? { [`${field}Kana`]: kana } : {}) } as { [K in F | `${F}Kana`]?: string };
}

export function localizeItem<T extends ItemDto>(n: CatalogNames | null, item: T): T {
  return n ? { ...item, ...named(n, `item.${item.id}`, 'name'), ...named(n, `album.${item.album}`, 'albumName') } : item;
}

export function localizeItems<T extends ItemDto>(n: CatalogNames | null, items: T[]): T[] {
  return n ? items.map((i) => localizeItem(n, i)) : items;
}

/** Stickers won on approval, named for the adult who approved (no query when nothing dropped). */
export async function localizeDrop<T extends { items: ItemDto[] }>(db: D1Database, locale: string, drop: T): Promise<T> {
  const names = drop.items.length ? await loadCatalogNames(db, locale) : null;
  return names ? { ...drop, items: localizeItems(names, drop.items) } : drop;
}

export function localizeAlbum(n: CatalogNames | null, album: AlbumDto): AlbumDto {
  return n ? { ...album, ...named(n, `album.${album.name}`, 'title'), items: localizeItems(n, album.items) } : album;
}

export function localizePack(n: CatalogNames | null, pack: PackDto): PackDto {
  if (!n) return pack;
  const titles = pack.albums.map((a) => n.text[`album.${a}`] ?? a);
  return { ...pack, ...named(n, `pack.${pack.id}`, 'name'), ...(titles.some((t, i) => t !== pack.albums[i]) ? { albumTitles: titles } : {}) };
}

/** A built-in item's or pack's name (`key`: "item.<id>" or "pack.<id>"), else the stored one. */
export function catalogName(n: CatalogNames | null, key: string, stored: string): string {
  return n?.text[key] ?? stored;
}

/**
 * The catalogue comes out of SQL in Polish alphabetical order. For other
 * languages, re-sort by the shown name (stable, so the order inside an album stays).
 */
export function sortByName<T>(n: CatalogNames | null, list: T[], shown: (x: T) => string): T[] {
  if (!n) return list;
  const collator = new Intl.Collator(n.locale);
  return [...list].sort((a, b) => collator.compare(shown(a), shown(b)));
}
