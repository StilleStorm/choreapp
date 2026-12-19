// Seed rows for catalog_i18n (migration 0020): the names of built-in items,
// packs and albums in every language but Polish, one JSON object per language.
// Source: packages/i18n/generated/catalog/<locale>.json (pnpm --filter @choreapp/i18n build).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../i18n/generated/catalog');
/** D1 refuses statements over 100 KB; a language that outgrows this is split into parts. */
const MAX_BYTES = 60_000;
const q = (s) => `'${s.replace(/'/g, "''")}'`;

/**
 * @param {{ items: string[], packs: string[], albums: string[] }} seeded ids (albums: Polish names) the seed creates
 * @returns {string[]} idempotent SQL statements
 */
export function catalogI18nSql(seeded) {
  if (!existsSync(join(dir, 'pl.json'))) throw new Error('catalogue dictionaries missing: run `pnpm --filter @choreapp/i18n build` first');
  const keys = [...seeded.items.map((id) => `item.${id}`), ...seeded.packs.map((id) => `pack.${id}`), ...seeded.albums.map((a) => `album.${a}`)];
  const sql = [];
  for (const file of readdirSync(dir).sort()) {
    const locale = file.replace(/\.json$/, '');
    if (locale === 'pl') continue; // Polish is the catalogue itself
    const dict = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    // Only names of things that exist; a missing translation gets no entry (Polish is shown).
    const entries = keys.filter((k) => typeof dict[k] === 'string').map((k) => [k, dict[k]]);
    if (!locale.endsWith('-kana') && entries.length < keys.length) console.warn(`catalog i18n: ${locale} lacks ${keys.length - entries.length} of ${keys.length} names`);
    const parts = [[]];
    let size = 0;
    for (const e of entries) {
      const bytes = Buffer.byteLength(JSON.stringify(e)) + 1;
      if (size + bytes > MAX_BYTES) {
        parts.push([]);
        size = 0;
      }
      parts.at(-1).push(e);
      size += bytes;
    }
    parts.forEach((p, i) =>
      sql.push(
        `INSERT INTO catalog_i18n (locale, part, names) VALUES (${q(locale)}, ${i}, ${q(JSON.stringify(Object.fromEntries(p)))})` +
          ` ON CONFLICT(locale, part) DO UPDATE SET names = excluded.names;`,
      ),
    );
    sql.push(`DELETE FROM catalog_i18n WHERE locale = ${q(locale)} AND part >= ${parts.length};`);
  }
  return sql;
}
