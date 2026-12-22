import { describe, expect, it } from 'vitest';
import { SHARE_FILE, SHARE_WIDTH, wrapText } from './notebookShare.js';

/** Every character is 10 px wide (code points, so an emoji counts once). */
const measure = (s: string) => Array.from(s).length * 10;

describe('notesik sharing: texts laid out like on the page', () => {
  it('keeps a short text on one line', () => {
    expect(wrapText('Hura!', 100, measure)).toEqual(['Hura!']);
  });

  it('keeps the child’s own line break', () => {
    expect(wrapText('Ala\nma kota', 100, measure)).toEqual(['Ala', 'ma kota']);
  });

  it('wraps between words at the width', () => {
    expect(wrapText('Wesołych Świąt i dużo śniegu', 120, measure)).toEqual(['Wesołych', 'Świąt i dużo', 'śniegu']);
  });

  it('cuts a word longer than the line, never inside an emoji', () => {
    expect(wrapText('abcdefghijkl', 50, measure)).toEqual(['abcde', 'fghij', 'kl']);
    expect(wrapText('😀😀😀😀😀😀😀', 30, measure)).toEqual(['😀😀😀', '😀😀😀', '😀']);
  });

  it('keeps Vietnamese letters whole', () => {
    expect(wrapText('Chúc mừng năm mới', 100, measure)).toEqual(['Chúc mừng', 'năm mới']);
  });

  it('makes a 1080 px picture in one reused cache file', () => {
    expect(SHARE_WIDTH).toBe(1080);
    expect(SHARE_FILE).toMatch(/^[a-z-]+\.png$/);
  });
});
