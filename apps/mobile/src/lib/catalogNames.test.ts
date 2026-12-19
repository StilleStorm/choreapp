import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: async () => ({ value: null }), set: async () => {}, remove: async () => {} },
}));

const { i18n } = await import('./i18n.svelte.js');
const { albumReading, albumTitle, itemAlbum, itemName, itemReading, packAlbumTitles, withoutPrefix } = await import('./catalogNames.js');

const item = { name: '恐竜', nameKana: 'きょうりゅう', album: 'Dino Odkrywcy', albumName: '恐竜たんけん', albumNameKana: 'きょうりゅうたんけん' };
const album = { name: 'Dino Odkrywcy', title: '恐竜たんけん', titleKana: 'きょうりゅうたんけん' };

describe('catalogue names on screen', () => {
  beforeEach(async () => {
    i18n.setAudience('child');
    await i18n.use('ja', false);
    await i18n.setScript('kanji', false);
  });

  it('shows the translated album name, falling back to the identity', () => {
    expect(itemAlbum(item)).toBe('恐竜たんけん');
    expect(albumTitle(album)).toBe('恐竜たんけん');
    expect(itemAlbum({ album: 'Moje rysunki' })).toBe('Moje rysunki');
    expect(albumTitle({ name: 'Moje rysunki' })).toBe('Moje rysunki');
    expect(packAlbumTitles({ albums: ['Minki', 'Pojazdy'], albumTitles: ['Faces', 'Vehicles'] })).toEqual(['Faces', 'Vehicles']);
    expect(packAlbumTitles({ albums: ['Minki', 'Pojazdy'] })).toEqual(['Minki', 'Pojazdy']);
  });

  it('kana mode prefers the kana twin, and keeps the name when there is none', async () => {
    await i18n.setScript('kana', false);
    expect(itemName(item)).toBe('きょうりゅう');
    expect(itemAlbum(item)).toBe('きょうりゅうたんけん');
    expect(albumTitle(album)).toBe('きょうりゅうたんけん');
    expect(itemName({ name: 'Kubek Oli' })).toBe('Kubek Oli');
    expect(itemReading(item)).toBeUndefined();
  });

  it('furigana mode shows kanji and offers the reading', async () => {
    await i18n.setScript('furigana', false);
    expect(itemName(item)).toBe('恐竜');
    expect(itemReading(item)).toBe('きょうりゅう');
    expect(albumTitle(album)).toBe('恐竜たんけん');
    expect(albumReading(album)).toBe('きょうりゅうたんけん');
  });

  it('an adult always gets the standard spelling', async () => {
    await i18n.setScript('kana', false);
    i18n.setAudience('adult');
    expect(itemName(item)).toBe('恐竜');
    expect(albumTitle(album)).toBe('恐竜たんけん');
    expect(itemReading(item)).toBeUndefined();
  });

  it('kana twins are ignored outside Japanese', async () => {
    await i18n.setScript('kana', false);
    await i18n.use('en', false);
    expect(itemName(item)).toBe('恐竜');
  });

  it('strips the word for "frame" only from the start of a name', () => {
    expect(withoutPrefix('Ramka: Manga shonen', 'Ramka: ')).toBe('Manga shonen');
    expect(withoutPrefix('フレーム：少年まんが', 'フレーム：')).toBe('少年まんが');
    expect(withoutPrefix('Rainbow frame', 'Frame: ')).toBe('Rainbow frame');
    expect(withoutPrefix('Ramka: ', 'Ramka: ')).toBe('Ramka: ');
    expect(withoutPrefix('Moja ramka', '')).toBe('Moja ramka');
  });
});
