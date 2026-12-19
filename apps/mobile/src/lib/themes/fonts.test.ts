/**
 * Bundled fonts for the non-Latin languages (static/fonts): every file a stylesheet
 * names exists, and the look-alike faces keep the rules that make them safe.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const staticDir = join(here, '../../../static');
const read = (path: string) => readFileSync(join(staticDir, path), 'utf8');

interface Face {
  family: string;
  key: string; // family|weight|style
  file: string;
  range: string;
}

function faces(css: string): Face[] {
  return [...css.matchAll(/@font-face\s*{([^}]+)}/g)].map((m) => {
    const block = m[1]!;
    const get = (re: RegExp) => re.exec(block)?.[1]?.trim() ?? '';
    const family = get(/font-family:\s*'([^']+)'/);
    return {
      family,
      key: `${family}|${get(/font-weight:\s*([^;]+);/)}|${get(/font-style:\s*([^;]+);/)}`,
      file: get(/url\('([^']+)'\)/),
      range: get(/unicode-range:\s*([^;]+);/),
    };
  });
}

const latin = faces(read('fonts/fonts.css'));
const cyrillic = faces(read('fonts/cyrillic/fonts-cyrillic.css'));
const fixes = faces(read('fonts/fonts-latin-fixes.css'));
const japanese = faces(read('fonts/ja/fonts-ja.css'));
const themesCss = readFileSync(join(here, 'themes.css'), 'utf8');
const jaCss = readFileSync(join(here, 'themes-ja.css'), 'utf8');
const themeIds = [...themesCss.matchAll(/^\[data-theme='([\w-]+)'\] \{/gm)].map((m) => m[1]!);

describe('bundled fonts', () => {
  it('every font file named in a stylesheet exists', () => {
    const missing = [...latin, ...cyrillic, ...fixes, ...japanese].filter((f) => !existsSync(join(staticDir, f.file)));
    expect(missing.map((f) => f.file)).toEqual([]);
  });

  // A face whose weight or style the Latin family lacks would win font matching at
  // that weight and send the Latin letters of that family to the system font.
  it('Cyrillic and Latin-fix faces only use weights and styles the Latin family has', () => {
    const known = new Set(latin.map((f) => f.key));
    expect([...cyrillic, ...fixes].filter((f) => !known.has(f.key)).map((f) => f.key)).toEqual([]);
  });

  it('every theme font has Cyrillic at every weight', () => {
    const covered = new Set(cyrillic.map((f) => f.key));
    expect([...new Set(latin.map((f) => f.key))].filter((key) => !covered.has(key))).toEqual([]);
    for (const face of cyrillic) expect(face.range).toContain('U+0400-045F');
  });

  // Japanese files are large: they must never be picked for Latin text or digits.
  it('Japanese faces cover no Basic Latin', () => {
    for (const face of japanese) expect(face.range.startsWith('U+0-') || /U\+00[0-7]/i.test(face.range), face.key).toBe(false);
  });

  it('every theme has a Japanese font override and every family it names is declared', () => {
    for (const id of themeIds) expect(jaCss, id).toContain(`:root:lang(ja)[data-theme='${id}']`);
    expect(themeIds.length).toBe(25);
    const declared = new Set([...latin, ...japanese].map((f) => f.family));
    const generic = new Set(['Segoe UI', 'Noto Sans']); // system fonts in the base stack
    const named = [...jaCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'([^']+)'/g)].map((m) => m[1]!);
    expect(named.filter((name) => !declared.has(name) && !generic.has(name) && !themeIds.includes(name) && !['furigana', 'kana'].includes(name))).toEqual([]);
  });
});
