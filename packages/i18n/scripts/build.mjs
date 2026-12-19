// Builds the runtime dictionaries from the editorial catalogue (docs/i18n).
// Source of truth: docs/i18n/source (Polish + context) and docs/i18n/translations/<code>.
// Output (git-ignored): generated/<bundle>/<locale>.json, generated/readings/ja.json and generated/keys.ts.
//   app     – mobile UI          server – Worker (push, e-mail, legal pages, labels)
//   catalog – sticker/pack names  tools  – store listing and tester e-mail (scripts/)
// `--strict` fails on missing keys, variable mismatches or missing plural forms.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '../../../docs/i18n');
const out = join(here, '../generated');
const strict = process.argv.includes('--strict');
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));

const SERVER_PREFIXES = ['notify', 'api_err', 'api_label', 'email_reset', 'page_privacy', 'page_delete', 'page_common'];
function bundlesOf(file, key) {
  const prefix = key.split('.')[0];
  if (key === 'app.name') return ['app', 'server', 'tools'];
  if (file === 'catalog.json') return ['catalog'];
  if (file === 'store.json' || prefix === 'tester_email') return ['tools'];
  if (file === 'api.json') return SERVER_PREFIXES.includes(prefix) ? ['server'] : ['tools'];
  return ['app'];
}

const varsOf = (entry) => {
  const texts = typeof entry === 'string' ? [entry] : Object.values(entry);
  return [...new Set(texts.flatMap((t) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1])))].sort();
};

/** Polish text: the rebuilt sentence (`pl_suggested`, no name inflection) wins over the original. */
function polish(e) {
  if (e.plural) {
    const forms = { ...e.plural };
    const fix = /^(one|few|many|other):\s*(.+)$/.exec(e.pl_suggested ?? '');
    if (fix) forms[fix[1]] = fix[2];
    return forms;
  }
  return e.pl_suggested ?? e.pl;
}

const files = readdirSync(join(docs, 'source')).filter((f) => f.endsWith('.json')).sort();
const locales = readdirSync(join(docs, 'translations')).sort();
const bundles = { app: {}, server: {}, catalog: {}, tools: {} };
const put = (bundle, locale, key, value) => ((bundles[bundle][locale] ??= {})[key] = value);
const problems = [];
const keyVars = { app: {}, server: {}, catalog: {}, tools: {} };

for (const file of files) {
  const source = read(join(docs, 'source', file));
  const translated = Object.fromEntries(locales.map((l) => [l, read(join(docs, 'translations', l, file))]));
  for (const [key, e] of Object.entries(source)) {
    // Dates, weekdays, relative days and number formats come from Intl, not from dictionaries.
    if (locales.every((l) => !(key in translated[l])) && /Intl/.test(e.note ?? '')) continue;
    const pl = polish(e);
    // A plural entry always takes {count}, even when no form prints it.
    const plVars = [...new Set([...varsOf(pl), ...(e.plural ? ['count'] : [])])].sort();
    const where = bundlesOf(file, key);
    for (const b of where) {
      put(b, 'pl', key, pl);
      keyVars[b][key] = plVars;
    }
    for (const l of locales) {
      const tr = translated[l][key];
      const value = tr?.plural ?? tr?.text;
      if (value == null) {
        problems.push(`${l} ${key}: missing`);
        continue;
      }
      // A language may need plural forms where Polish gets by with one sentence, never the reverse.
      if (typeof value === 'string' && typeof pl !== 'string') problems.push(`${l} ${key}: plural forms expected`);
      if (typeof value !== 'string' && !plVars.includes('count')) problems.push(`${l} ${key}: plural without {count}`);
      const extra = varsOf(value).filter((v) => !plVars.includes(v) && v !== 'app_name');
      if (extra.length) problems.push(`${l} ${key}: unknown variables ${extra.join(', ')}`);
      if (typeof value !== 'string') {
        const need = new Intl.PluralRules(l).resolvedOptions().pluralCategories;
        const lacking = need.filter((c) => !(c in value));
        if (lacking.length && !('other' in value)) problems.push(`${l} ${key}: plural forms missing ${lacking.join(', ')}`);
      }
      for (const b of where) {
        put(b, l, key, value);
        // Japanese: the same sentence in kana, for the child's かな and ふりがな modes.
        if (tr.kana != null) put(b, `${l}-kana`, key, tr.kana);
      }
    }
  }
}

// Files are replaced one by one (write + rename), never the whole folder: several
// builds may run at once (tests, dev server) and none may see a missing dictionary.
const writeAtomic = (file, text) => {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
};
for (const [bundle, byLocale] of Object.entries(bundles)) {
  mkdirSync(join(out, bundle), { recursive: true });
  for (const [locale, dict] of Object.entries(byLocale)) writeAtomic(join(out, bundle, `${locale}.json`), JSON.stringify(dict));
}

// Japanese readings of numbers with counters, dates and weekdays (what Intl and variables produce,
// so no dictionary entry can spell it in kana): docs/i18n/lang/ja-readings.json without its notes.
// The app loads it together with the Japanese dictionaries only (apps/mobile/src/lib/jaReadings.ts).
{
  const file = join(docs, 'lang', 'ja-readings.json');
  if (!existsSync(file)) problems.push('ja-readings.json: missing');
  else {
    const { notes: _notes, ...readings } = read(file);
    for (const table of ['month', 'dayOfMonth', 'weekdayLong', 'weekdayShort', 'relative']) {
      if (!readings[table] || typeof readings[table] !== 'object') problems.push(`ja-readings.json: ${table} missing`);
    }
    for (const [table, size] of [['month', 12], ['dayOfMonth', 31], ['weekdayLong', 7], ['weekdayShort', 7]]) {
      for (let n = 1; n <= size; n++) if (!readings[table]?.[n]) problems.push(`ja-readings.json: ${table}.${n} missing`);
    }
    if (!Array.isArray(readings.counters)) problems.push('ja-readings.json: counters missing');
    for (const c of readings.counters ?? []) {
      if (!c.kanji || !c.sense || typeof c.default !== 'string' || typeof c.special !== 'object') problems.push(`ja-readings.json: counter ${c.kanji ?? '?'} incomplete`);
    }
    mkdirSync(join(out, 'readings'), { recursive: true });
    writeAtomic(join(out, 'readings', 'ja.json'), JSON.stringify(readings));
  }
}

const iface = (name, vars) =>
  `export interface ${name} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${v.length ? v.map((x) => JSON.stringify(x)).join(' | ') : 'never'};`)
    .join('\n')}\n}\n`;
writeAtomic(
  join(out, 'keys.ts'),
  `// Generated by packages/i18n/scripts/build.mjs. Key → names of its variables.\n${iface('AppMessages', keyVars.app)}${iface('ServerMessages', keyVars.server)}${iface('ToolMessages', keyVars.tools)}`,
);

// Launcher label per phone language (Android picks it by the system language, not the app's).
// Default resources are English, the app's fallback language; Polish gets values-pl.
const res = join(here, '../../../apps/mobile/android/app/src/main/res');
const xml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'").replace(/"/g, '\\"');
const strings = (name, extra = '') =>
  `<?xml version='1.0' encoding='utf-8'?>\n<!-- app_name is generated from docs/i18n (key app.name) by packages/i18n/scripts/build.mjs -->\n<resources>\n    <string name="app_name">${xml(name)}</string>\n    <string name="title_activity_main">${xml(name)}</string>\n${extra}</resources>\n`;
for (const [locale, dict] of Object.entries(bundles.app)) {
  if (locale.includes('-')) continue;
  const dir = join(res, locale === 'en' ? 'values' : `values-${locale}`);
  mkdirSync(dir, { recursive: true });
  const fixed = locale === 'en' ? '    <string name="package_name">app.choreapp.family</string>\n    <string name="custom_url_scheme">app.choreapp.family</string>\n' : '';
  writeFileSync(join(dir, 'strings.xml'), strings(dict['app.name'], fixed));
}

// The WebView error page (apps/mobile/static/webview.html) cannot load the app bundle:
// its texts are written into the page, between the two i18n markers.
{
  const page = join(here, '../../../apps/mobile/static/webview.html');
  const keys = ['app.name', 'webview.update_webview', 'webview.open_failed', 'webview.retry'];
  const rows = Object.keys(bundles.app)
    .filter((l) => !l.includes('-'))
    .sort()
    .map((l) => `    ${l}: ${JSON.stringify(keys.map((k) => bundles.app[l][k] ?? bundles.app.en[k])).replace(/</g, '\\u003c')},`);
  const html = readFileSync(page, 'utf8');
  const block = /(\/\* i18n:start[^\n]*\n)[\s\S]*?(\n[ \t]*\/\* i18n:end \*\/)/;
  if (!block.test(html)) problems.push('webview.html: i18n markers not found');
  const next = html.replace(block, (_, start, end) => `${start}  var TEXTS = {\n${rows.join('\n')}\n  };${end}`);
  if (next !== html) writeFileSync(page, next);
}

const count = Object.fromEntries(Object.entries(bundles).map(([b, d]) => [b, Object.keys(d.pl).length]));
console.log(`i18n: ${locales.length + 1} locales`, JSON.stringify(count), problems.length ? `, ${problems.length} problems` : '');
if (problems.length) {
  for (const p of problems.slice(0, strict ? 5000 : 15)) console.warn('  ' + p);
  if (strict) process.exit(1);
}
