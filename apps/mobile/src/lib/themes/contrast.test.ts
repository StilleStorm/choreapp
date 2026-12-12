/**
 * WCAG contrast of every text/background token pair the UI uses, in all 25
 * themes, read from the generated themes.css (what the app really ships).
 *
 * Contexts:
 *   page   tokens of [data-theme='x'], text sits on the page background (--bg-color)
 *   card   tokens inside .card/.list/.task-card (the theme's card block applies), on --card-bg
 *   sheet  tokens inside .sheet (same card block), on --surface
 *
 * Each pair names where it is used. When a component starts pairing other
 * tokens, add the pair here.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from '@choreapp/shared';
import { describe, expect, it } from 'vitest';

type Ctx = 'page' | 'card' | 'sheet';
interface Pair {
  ctx: Ctx;
  fg: string;
  bg: string;
  /** 4.5 body text, 3 large/bold text and icons */
  min: number;
  where: string;
}

const BODY = 4.5;
const LARGE = 3;

// Pairs that read the same in every context (both colours are tokens of the element itself).
const own = (fg: string, bg: string, where: string, min = BODY): Pair[] =>
  (['page', 'card', 'sheet'] as const).map((ctx) => ({ ctx, fg, bg, min, where }));

export const PAIRS: Pair[] = [
  // Text straight on the page
  { ctx: 'page', fg: 'text', bg: 'bg-color', min: BODY, where: 'body, h1, screen headers, child profile name' },
  { ctx: 'page', fg: 'muted', bg: 'bg-color', min: BODY, where: '.section-title, .muted, .empty, .home-line, today .hello .sub' },
  { ctx: 'page', fg: 'accent-ink', bg: 'bg-color', min: BODY, where: 'a, .btn.ghost ("Wygląd aplikacji", "Pokaż wszystkie")' },
  { ctx: 'page', fg: 'danger', bg: 'bg-color', min: BODY, where: 'today .overdue-title ("Zaległe")' },
  { ctx: 'page', fg: 'success', bg: 'bg-color', min: BODY, where: 'update .success-text' },
  // Text on cards and list rows
  { ctx: 'card', fg: 'card-text', bg: 'card-bg', min: BODY, where: 'decorations.css .card/.list/.task-card' },
  { ctx: 'card', fg: 'text', bg: 'card-bg', min: BODY, where: 'album name, reward name, row titles (color: var(--text) inside cards), album page .nm sticker name and .lf-head title' },
  { ctx: 'card', fg: 'muted', bg: 'card-bg', min: BODY, where: '.muted/.meta in cards ("0 z 10", "?"), album page .nm "???", "naklejki 1–6", "— 1 —", TaskCard .meta/.desc, ShieldMeter empty shield + "do następnej tarczy"' },
  { ctx: 'card', fg: 'points', bg: 'card-bg', min: BODY, where: 'TaskCard .points, shop .reward .price' },
  { ctx: 'card', fg: 'danger', bg: 'card-bg', min: BODY, where: 'TaskCard .flag.overdue, points .amount.neg, settings .danger-text row' },
  { ctx: 'card', fg: 'success', bg: 'card-bg', min: BODY, where: 'points .amount, kids .plus' },
  { ctx: 'card', fg: 'warning', bg: 'card-bg', min: BODY, where: 'week .cell text' },
  { ctx: 'card', fg: 'accent-ink', bg: 'card-bg', min: BODY, where: 'links in cards, week th.today, ShieldMeter held shield (icon)' },
  // Text on sheets (bottom dialogs)
  { ctx: 'sheet', fg: 'text', bg: 'surface', min: BODY, where: 'Sheet content' },
  { ctx: 'sheet', fg: 'muted', bg: 'surface', min: BODY, where: 'Sheet .muted/.hint' },
  { ctx: 'sheet', fg: 'accent-ink', bg: 'surface', min: BODY, where: 'Sheet .btn.ghost, links' },
  { ctx: 'sheet', fg: 'danger', bg: 'surface', min: BODY, where: '.btn.ghost.danger-text, OccurrenceSheet .danger-text' },
  { ctx: 'sheet', fg: 'success', bg: 'surface', min: BODY, where: 'shop/OccurrenceSheet .success-text, .done-msg' },
  // Surfaces with their own text (plain buttons, fields, chips, tiles)
  ...own('text', 'surface-2', '.btn ("Nazwa", "Awatar i ramka"), .pick, .icon-cell, week .cell'),
  ...own('muted', 'surface-2', '.badge, .segmented, TaskCard .status.sibling'),
  ...own('text', 'surface', 'inputs, .chip (album "Ustaw jako ulubiony"), .segmented [aria-pressed], TaskForm .day, PackStage .why, shop .cell, points .balance .btn'),
  ...own('points', 'surface', 'shop .cell .price'),
  ...own('muted', 'surface', 'shop .cell .price.short, .no-frame'),
  ...own('success', 'surface', 'shop .cell .owned'),
  ...own('surface', 'text', 'BackNotice (inverted)'),
  ...own('text', 'accent-soft', '.info-box (ShieldSavedNotice, points .streak-hint), .pick/.icon-cell [aria-pressed], .home-pick current'),
  ...own('accent-ink', 'accent-soft', '.badge.accent (parent "Tarcza uratowała serię"), .chip [aria-pressed] (album "Mój ulubiony album"), ShieldSavedNotice icon, points .streak-hint flame'),
  ...own('danger', 'danger-soft', '.badge.danger, .error-box, .btn.danger, week .has-overdue'),
  ...own('success', 'success-soft', '.badge.success, TaskCard .status.done, InviteSheet .tick'),
  ...own('warning', 'warning-soft', '.badge.warning, TaskCard .rejection/.status.waiting'),
  // Filled buttons and bars
  ...own('accent-text', 'accent', '.btn.primary, .cam, TaskForm .day pressed, ThemePicker .current'),
  ...own('btn-text', 'btn-bg', 'TaskCard .done-btn'),
  { ctx: 'page', fg: 'hero-text', bg: 'hero-bg', min: BODY, where: 'points .balance, shop .balance-pill' },
  ...own('success-text', 'success', '.btn.success ("Tak, zrobione", "Wydane")'),
  ...own('danger-text', 'danger', 'tab bar .dot, album .cell.new counter (bold, tiny)', LARGE),
  { ctx: 'page', fg: 'tabbar-text', bg: 'tabbar-bg', min: BODY, where: '.tabbar a' },
  // Sticker album: profile shelf and favourite album (AlbumBook.svelte) and the opened album (album/[name]).
  // Books, the cover and the ribbon sit straight on the page. The opened album's pages are a .card
  // (card pairs above); on them slots use text/muted on surface and surface-2 (the own() pairs).
  { ctx: 'page', fg: 'text', bg: 'surface', min: BODY, where: 'book .ribbon "7/10", album cover .ribbon' },
  { ctx: 'page', fg: 'accent-text', bg: 'accent', min: BODY, where: 'book cover and album cover .c1 title, .new-badge "Nowe!"/"Nowa!"' },
  { ctx: 'page', fg: 'text', bg: 'surface-2', min: BODY, where: 'book cover and album cover .c2 title' },
  { ctx: 'page', fg: 'text', bg: 'accent-soft', min: BODY, where: 'book cover and album cover .c3 title' },
  { ctx: 'page', fg: 'text', bg: 'bg-color', min: BODY, where: 'album .top "7 z 10"' },
  { ctx: 'page', fg: 'muted', bg: 'bg-color', min: BODY, where: 'album .top "Jeszcze 3 do kompletu!", pager "Strona 1 z 2"' },
  // Rarity labels: fixed colours (app.css --r-*), the same in every theme.
  { ctx: 'page', fg: '#FFFFFF', bg: '#1B5E9E', min: BODY, where: '.chip-r.rare "Rzadka" (--r-rare-chip-text on --r-rare-chip)' },
  { ctx: 'page', fg: '#5C3D00', bg: '#FFE08A', min: BODY, where: 'album page legendary slot number (--r-leg-chip on --r-leg-bg2, the darker end)' },
  { ctx: 'page', fg: '#FFE9A8', bg: '#5C3D00', min: BODY, where: '.chip-r.legendary, book.done .ribbon (--r-leg-chip-text on --r-leg-chip)' },
  { ctx: 'page', fg: 'tabbar-active-text', bg: 'tabbar-bg', min: BODY, where: '.tabbar a[aria-current] label' },
  { ctx: 'page', fg: 'tabbar-active-ink', bg: 'tabbar-active', min: LARGE, where: '.tabbar a[aria-current] svg (icon on the pill)' },
];

// ---------------------------------------------------------------------------

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'themes.css'), 'utf8');

function decls(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]!] = m[2]!.trim();
  return out;
}

export function tokens(theme: string, ctx: Ctx): Record<string, string> {
  const esc = theme.replace(/[-]/g, '\\-');
  const base = new RegExp(`\\[data-theme='${esc}'\\]\\s*\\{([^}]*)\\}`).exec(css);
  if (!base) throw new Error(`no block for ${theme}`);
  const vars = decls(base[1]!);
  if (ctx !== 'page') {
    const card = new RegExp(`\\[data-theme='${esc}'\\]\\s*:is\\(([^)]*)\\)\\s*\\{([^}]*)\\}`).exec(css);
    if (card) {
      if (!card[1]!.includes(ctx === 'card' ? '.card' : '.sheet')) throw new Error(`card block of ${theme} misses .${ctx}`);
      Object.assign(vars, decls(card[2]!));
    }
  }
  return vars;
}

function rgb(c: string): [number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) throw new Error(`expected #rrggbb, got ${c}`);
  return [0, 2, 4].map((i) => parseInt(m[1]!.slice(i, i + 2), 16)) as [number, number, number];
}
function luminance(c: string): number {
  const [r, g, b] = rgb(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

const BACKDROP: Record<Ctx, string> = { page: 'bg-color', card: 'card-bg', sheet: 'surface' };

function resolve(vars: Record<string, string>, token: string, theme: string, ctx: Ctx): string {
  if (token.startsWith('#')) return token.toUpperCase();
  const v = vars[token];
  if (!v) throw new Error(`${theme}: --${token} missing`);
  // A see-through fill shows what is behind it (ink's hero).
  if (v === 'transparent') return resolve(vars, BACKDROP[ctx], theme, ctx);
  return v.toUpperCase();
}

describe('theme contrast (WCAG)', () => {
  it('covers all 25 themes', () => {
    expect(THEMES).toHaveLength(25);
  });

  it('rarity label pairs above match app.css', () => {
    const app = decls(readFileSync(join(here, '../../app.css'), 'utf8'));
    expect([app['r-rare-chip-text'], app['r-rare-chip'], app['r-leg-chip-text'], app['r-leg-chip']].map((c) => c?.toUpperCase())).toEqual([
      '#FFFFFF',
      '#1B5E9E',
      '#FFE9A8',
      '#5C3D00',
    ]);
  });

  for (const theme of THEMES) {
    it(`${theme}: every used text/background pair is readable`, () => {
      const failures: string[] = [];
      for (const p of PAIRS) {
        const vars = tokens(theme, p.ctx);
        const fg = resolve(vars, p.fg, theme, p.ctx);
        const bg = resolve(vars, p.bg, theme, p.ctx);
        const ratio = contrast(fg, bg);
        if (ratio < p.min) failures.push(`${p.ctx}: ${p.fg} ${fg} on ${p.bg} ${bg} = ${ratio.toFixed(2)} < ${p.min} (${p.where})`);
      }
      expect(failures).toEqual([]);
    });
  }
});
