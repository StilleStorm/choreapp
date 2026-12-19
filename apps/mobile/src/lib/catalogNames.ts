/**
 * Names of catalogue things (stickers, avatars, frames, albums, packs, a piggy
 * goal) as shown on screen. The API sends `name` in the member's language;
 * album identities (`ItemDto.album`, `AlbumDto.name`, `PackDto.albums`) stay
 * Polish for routes, grouping, favourites and API calls, with a separate name
 * to show. A Japanese child reading kana gets the kana twin where the catalogue
 * has one. These read the app language: call them where the text is used.
 */
import { registerFormatted, registerReading } from './furigana.js';
import { i18n } from './i18n.svelte.js';

interface Named {
  name: string;
  nameKana?: string;
}
interface InAlbum {
  album: string;
  albumName?: string;
  albumNameKana?: string;
}
interface Album {
  name: string;
  title?: string;
  titleKana?: string;
}

const kana = (): boolean => i18n.locale === 'ja' && i18n.script === 'kana';
const furigana = (): boolean => i18n.locale === 'ja' && i18n.script === 'furigana';

/** A sticker's, avatar's, frame's, pack's or piggy goal's name. */
export function itemName(x: Named): string {
  // Furigana mode shows the kanji name; the reading goes to the layer that draws ruby (furigana.ts).
  if (furigana()) registerReading(x.name, x.nameKana);
  return (kana() && x.nameKana) || x.name;
}

/** The reading to put above `itemName` (furigana mode only). */
export function itemReading(x: Named): string | undefined {
  return furigana() ? x.nameKana : undefined;
}

/** The name of the album an item belongs to. */
export function itemAlbum(x: InAlbum): string {
  if (furigana() && x.albumName) {
    registerReading(x.albumName, x.albumNameKana);
    // Also shown inside a sentence ("レア・シール帳『…』" after opening a pack): the name brings its readings there.
    registerFormatted(x.albumName);
  }
  return (kana() && x.albumNameKana) || x.albumName || x.album;
}

export function itemAlbumReading(x: InAlbum): string | undefined {
  return furigana() ? x.albumNameKana : undefined;
}

/** An album's name on its book and page. */
export function albumTitle(a: Album): string {
  if (furigana() && a.title) registerReading(a.title, a.titleKana);
  return (kana() && a.titleKana) || a.title || a.name;
}

export function albumReading(a: Album): string | undefined {
  return furigana() ? a.titleKana : undefined;
}

/**
 * A text the server wrote, with its kana spelling when it sent one (points history labels,
 * pack names on the licences screen): kana for a child who reads kana, readings above the kanji
 * in furigana mode.
 */
export function serverText(text: string, textKana: string | undefined): string {
  if (furigana()) registerReading(text, textKana);
  return (kana() && textKana) || text;
}

/** The names of a pack's albums, in the order of `pack.albums`. */
export function packAlbumTitles(p: { albums: string[]; albumTitles?: string[] }): string[] {
  return p.albums.map((id, i) => p.albumTitles?.[i] || id);
}

/**
 * A frame's name without the leading word for "frame" ("Ramka Tęcza" under a
 * round preview reads "Tęcza"). Only when the name really starts with that
 * word; languages that put it elsewhere ("Rainbow frame") keep the full name.
 */
export function withoutPrefix(name: string, prefix: string): string {
  const rest = prefix && name.startsWith(prefix) ? name.slice(prefix.length).trim() : '';
  return rest || name;
}
