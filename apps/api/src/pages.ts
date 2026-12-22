/**
 * Public pages linked from Google Play and the app: the privacy policy and
 * how to delete an account. Static HTML with inline styles, no external resources.
 *
 * Language: `?lang=` if given, else the browser's Accept-Language, else Polish
 * (the addresses are registered in Google Play as the Polish documents).
 */
import { LOCALES, SOURCE_LOCALE, isLocale, localeInfo, matchLocale } from '@choreapp/i18n';
import { Hono, type Context } from 'hono';
import type { AppBindings } from './env.js';
import { translator, type PlainKey, type Translator } from './lib/i18n.js';

const CONTACT = 'hello@stillestormstudio.com';
const CONTROLLER = 'Stille Storm Studio';
/** Day of the last change to the policy (UTC noon, so every zone prints the same date). */
const UPDATED = Date.UTC(2026, 11, 22, 12);

type PageId = 'privacy' | 'delete-account';

/**
 * The texts carry their own markup (<strong>, <a>) and come from our catalogue,
 * not from users, so they go into the page as they are.
 */
function page(id: PageId, locale: string, title: string, content: string): string {
  const t = translator(locale);
  const switcher = LOCALES.map((l) =>
    l.code === locale ? `<strong lang="${l.code}">${l.name}</strong>` : `<a href="/${id}?lang=${l.code}" lang="${l.code}" hreflang="${l.code}">${l.name}</a>`,
  ).join(' · ');
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t('page_common.html_title', { title })}</title>
<style>
  :root { color-scheme: light dark; --bg: #fbfaf7; --fg: #1f2328; --muted: #5b6168; --accent: #2f6f5e; --card: #ffffff; --line: #e4e1da; }
  @media (prefers-color-scheme: dark) { :root { --bg: #16181b; --fg: #e9e7e2; --muted: #a4a9af; --accent: #7cc4ad; --card: #1f2226; --line: #33373c; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 17px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: 24px 16px 48px; }
  h1 { font-size: 1.7rem; line-height: 1.25; margin: 0 0 4px; }
  h2 { font-size: 1.2rem; margin: 32px 0 8px; }
  p, li { margin: 0 0 10px; }
  ul, ol { padding-left: 22px; margin: 0 0 10px; }
  a { color: var(--accent); }
  .muted { color: var(--muted); font-size: 0.95rem; }
  .box { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px; margin: 16px 0; }
  table { border-collapse: collapse; width: 100%; font-size: 0.95rem; }
  th, td { text-align: left; vertical-align: top; padding: 8px 6px; border-bottom: 1px solid var(--line); }
  .table { overflow-x: auto; }
  .langs { margin: 40px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 0.9rem; line-height: 2; }
</style>
</head>
<body><main>
${content
    // Links between the two pages keep the reader's language.
    .replace(/href="\/(privacy|delete-account)"/g, `href="/$1?lang=${locale}"`)}
<nav class="langs">${switcher}</nav>
</main></body>
</html>`;
}

const items = (t: Translator, keys: PlainKey[]) => keys.map((k) => `<li>${t<PlainKey>(k)}</li>`).join('\n');

function privacy(locale: string): string {
  const t = translator(locale);
  const contact = { contact_email: CONTACT };
  const updated = new Intl.DateTimeFormat(localeInfo(locale).intl, { dateStyle: 'long', timeZone: 'UTC' }).format(UPDATED);
  const rows = Array.from({ length: 11 }, (_, i) => {
    const cell = (column: 'data' | 'whose' | 'purpose') => `<td>${t<PlainKey>(`page_privacy.s2_row${i + 1}_${column}` as PlainKey)}</td>`;
    return `<tr>${cell('data')}${cell('whose')}${cell('purpose')}</tr>`;
  }).join('\n');
  return page(
    'privacy',
    locale,
    t('page_privacy.html_title'),
    `<h1>${t('page_privacy.title')}</h1>
<p class="muted">${t('page_privacy.updated', { updated_date: updated })}</p>

<div class="box">
<p>${t('page_privacy.intro_summary')}</p>
</div>

<h2>${t('page_privacy.s1_heading')}</h2>
<p>${t('page_privacy.s1_p1', { controller: CONTROLLER, ...contact })}</p>

<h2>${t('page_privacy.s2_heading')}</h2>
<div class="table"><table>
<tr><th>${t('page_privacy.s2_table_header_1')}</th><th>${t('page_privacy.s2_table_header_2')}</th><th>${t('page_privacy.s2_table_header_3')}</th></tr>
${rows}
</table></div>
<p>${t('page_privacy.s2_p1')}</p>
<p>${t('page_privacy.s2_p2')}</p>

<h2>${t('page_privacy.s3_heading')}</h2>
<ul>
${items(t, ['page_privacy.s3_item1', 'page_privacy.s3_item2', 'page_privacy.s3_item3', 'page_privacy.s3_item4', 'page_privacy.s3_item5'])}
</ul>

<h2>${t('page_privacy.s4_heading')}</h2>
<ul>
${items(t, ['page_privacy.s4_item1', 'page_privacy.s4_item2', 'page_privacy.s4_item3'])}
</ul>

<h2>${t('page_privacy.s5_heading')}</h2>
<p>${t('page_privacy.s5_p1')}</p>
<ul>
${items(t, ['page_privacy.s5_item1', 'page_privacy.s5_item2', 'page_privacy.s5_item3'])}
</ul>
<p>${t('page_privacy.s5_p2')}</p>
<p>${t('page_privacy.s5_p3')}</p>

<h2>${t('page_privacy.s6_heading')}</h2>
<ul>
${items(t, ['page_privacy.s6_item1', 'page_privacy.s6_item2', 'page_privacy.s6_item3', 'page_privacy.s6_item4', 'page_privacy.s6_item5'])}
</ul>

<h2>${t('page_privacy.s7_heading')}</h2>
<p>${t('page_privacy.s7_p1', contact)}</p>

<h2>${t('page_privacy.s8_heading')}</h2>
<p>${t('page_privacy.s8_p1', contact)}</p>
<p>${t('page_privacy.s8_p2')}</p>

<h2>${t('page_privacy.s9_heading')}</h2>
<p>${t('page_privacy.s9_p1')}</p>`,
  );
}

function deleteAccount(locale: string): string {
  const t = translator(locale);
  return page(
    'delete-account',
    locale,
    t('page_delete.html_title'),
    `<h1>${t('page_delete.title')}</h1>
<p class="muted">${t('page_delete.subtitle', { controller: CONTROLLER })}</p>

<h2>${t('page_delete.in_app_heading')}</h2>
<ol>
${items(t, ['page_delete.in_app_item1', 'page_delete.in_app_item2', 'page_delete.in_app_item3', 'page_delete.in_app_item4'])}
</ol>
<p>${t('page_delete.in_app_p1')}</p>
<p>${t('page_delete.in_app_p2')}</p>

<h2>${t('page_delete.by_email_heading')}</h2>
<p>${t('page_delete.by_email_p1', { contact_email: CONTACT })}</p>

<h2>${t('page_delete.what_deleted_heading')}</h2>
<ul>
${items(t, ['page_delete.what_deleted_item1', 'page_delete.what_deleted_item2', 'page_delete.what_deleted_item3'])}
</ul>
<p>${t('page_delete.what_deleted_p1')}</p>
<p>${t('page_delete.what_deleted_p2')}</p>`,
  );
}

/** `?lang=` wins; then the browser's languages in its order of preference; then Polish. */
export function pageLocale(lang: string | undefined, acceptLanguage: string | undefined): string {
  if (isLocale(lang)) return lang;
  const tags = (acceptLanguage ?? '')
    .split(',')
    .map((part) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find((v) => v !== undefined);
      return { tag, q: q === undefined ? 1 : Number(q) };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q)
    .map((x) => x.tag);
  return matchLocale(tags, SOURCE_LOCALE);
}

// Each page is built once per language and isolate.
const built = new Map<string, string>();

function serve(id: PageId, build: (locale: string) => string) {
  return (c: Context<AppBindings>) => {
    const locale = pageLocale(c.req.query('lang'), c.req.header('Accept-Language'));
    const key = `${id}:${locale}`;
    let html = built.get(key);
    if (!html) built.set(key, (html = build(locale)));
    // The same address answers in several languages: caches must not mix them up.
    c.header('Content-Language', locale);
    c.header('Vary', 'Accept-Language');
    return c.html(html);
  };
}

export const pages = new Hono<AppBindings>().get('/privacy', serve('privacy', privacy)).get('/delete-account', serve('delete-account', deleteAccount));
