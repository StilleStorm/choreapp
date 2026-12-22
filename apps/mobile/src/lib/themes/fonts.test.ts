/**
 * Bundled fonts for the non-Latin languages (static/fonts): every file a stylesheet
 * names exists, and the look-alike faces keep the rules that make them safe.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({ Preferences: { get: async () => ({ value: null }), set: async () => {} } }));
const { i18n } = await import('../i18n.svelte.js');
const { THEME_LIST } = await import('./themes.js');
const { themeFont, VI_FONT_SWAP } = await import('./viFonts.js');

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
const vietnamese = faces(read('fonts/vi/fonts-vi.css'));
const themesCss = readFileSync(join(here, 'themes.css'), 'utf8');
const jaCss = readFileSync(join(here, 'themes-ja.css'), 'utf8');
const viCss = readFileSync(join(here, 'themes-vi.css'), 'utf8');
const themeIds = [...themesCss.matchAll(/^\[data-theme='([\w-]+)'\] \{/gm)].map((m) => m[1]!);

describe('bundled fonts', () => {
  it('every font file named in a stylesheet exists', () => {
    const missing = [...latin, ...cyrillic, ...fixes, ...japanese, ...vietnamese].filter((f) => !existsSync(join(staticDir, f.file)));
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

  // Vietnamese: a theme font has Google's 'vietnamese' subset (added under its own name), or the theme
  // switches to a whole look-alike under :lang(vi). Never a patch: tone marks are on almost every word.
  const VI_RANGE = 'U+1EA0-1EF9';
  const latinFamilies = new Set(latin.map((f) => f.family));
  const viSubset = vietnamese.filter((f) => latinFamilies.has(f.family));
  const lookAlikes = vietnamese.filter((f) => !latinFamilies.has(f.family));

  it('Vietnamese subsets only use weights and styles the Latin family has, and cover the tone marks', () => {
    const known = new Set(latin.map((f) => f.key));
    expect(viSubset.filter((f) => !known.has(f.key)).map((f) => f.key)).toEqual([]);
    for (const face of viSubset) expect(face.range, face.key).toContain(VI_RANGE);
  });

  it('every theme font has Vietnamese at every weight, or is swapped whole for a family that has it', () => {
    const covered = new Set(viSubset.map((f) => f.key));
    const without = [...latinFamilies].filter((family) => latin.some((f) => f.family === family && !covered.has(f.key)));
    expect(without.sort()).toEqual(Object.keys(VI_FONT_SWAP).sort());
    for (const family of Object.values(VI_FONT_SWAP)) {
      const own = [...viSubset, ...lookAlikes].filter((f) => f.family === family);
      expect(own.some((f) => f.range.includes(VI_RANGE)), family).toBe(true);
      expect(own.some((f) => f.range.startsWith('U+0000-00FF')) || latinFamilies.has(family), family).toBe(true);
    }
  });

  it('every theme that names a font without Vietnamese has a :lang(vi) override naming only fonts with it', () => {
    const block = (css: string, selector: string) => new RegExp(`${selector.replace(/[[\]()]/g, '\\$&')} \\{([^}]*)\\}`).exec(css)?.[1] ?? '';
    const families = (stack: string) => [...stack.matchAll(/'([^']+)'/g)].map((m) => m[1]!);
    const fontVars = (body: string) => Object.fromEntries([...body.matchAll(/(--font(?:-display)?):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!]));
    const system = new Set(['Courier New']); // system fallbacks in the theme stacks
    const declared = new Set([...latin, ...vietnamese].map((f) => f.family).concat([...system]));
    for (const id of themeIds) {
      const theme = fontVars(block(themesCss, `[data-theme='${id}']`));
      const override = fontVars(block(viCss, `:root:lang(vi)[data-theme='${id}']`));
      for (const [name, stack] of Object.entries(theme)) {
        const swapped = families(stack).filter((f) => VI_FONT_SWAP[f]);
        if (!swapped.length) continue;
        expect(override[name], `${id} ${name}`).toBeTruthy();
        const named = families(override[name]!);
        expect(named.filter((f) => VI_FONT_SWAP[f] || !declared.has(f)), `${id} ${name}`).toEqual([]);
        for (const f of swapped) expect(named, `${id} ${name}`).toContain(VI_FONT_SWAP[f]);
      }
    }
  });

  it('theme picker previews use the same look-alikes in Vietnamese only', async () => {
    await i18n.use('vi', false);
    const shown = THEME_LIST.map((theme) => themeFont(theme.preview.font)).join(' ');
    for (const family of Object.keys(VI_FONT_SWAP)) expect(shown).not.toContain(`'${family}'`);
    expect(themeFont("'Pixelify Sans', 'Courier New', monospace")).toBe("'VT323', 'Courier New', monospace");
    await i18n.use('pl', false);
    expect(themeFont("'Pixelify Sans', 'Courier New', monospace")).toBe("'Pixelify Sans', 'Courier New', monospace");
  });
});
