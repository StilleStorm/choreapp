// Lists catalogue entries for a code file: node packages/i18n/scripts/keys.mjs <part of file path or key prefix>
// Shows key, Polish text as the app must show it, variables and the editor's note.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../../../docs/i18n/source');
const needle = process.argv[2] ?? '';
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  for (const [key, e] of Object.entries(JSON.parse(readFileSync(join(dir, file), 'utf8')))) {
    if (!(e.file ?? '').includes(needle) && !key.startsWith(needle)) continue;
    const text = e.plural ? JSON.stringify(e.plural) : JSON.stringify(e.pl_suggested ?? e.pl);
    console.log(`${key}\n  pl: ${text}${e.pl_suggested ? `\n  (was: ${JSON.stringify(e.pl)})` : ''}`);
    if (e.vars) console.log(`  vars: ${JSON.stringify(e.vars)}`);
    console.log(`  at: ${e.file}${e.note ? `\n  note: ${e.note}` : ''}`);
  }
}
