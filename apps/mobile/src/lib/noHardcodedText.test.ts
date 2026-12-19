import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * User-visible texts live in the dictionaries (docs/i18n), not in code. Polish
 * letters in app code are the tell-tale of a text typed in by hand; comments
 * may quote UI labels.
 */
const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const POLISH = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
/** Theme design notes (not shown to anyone) and sample data in tests. */
const SKIP = [/\.test\.ts$/, /themes\/themes\.ts$/];

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.(svelte|ts)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

function withoutComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

describe('no hand-typed texts in code', () => {
  it('Polish letters appear only in comments', () => {
    const hits = files(SRC)
      .filter((f) => !SKIP.some((s) => s.test(f)))
      .flatMap((f) =>
        withoutComments(readFileSync(f, 'utf8'))
          .split('\n')
          .filter((line) => POLISH.test(line))
          .map((line) => `${f.slice(SRC.length + 1)}: ${line.trim()}`),
      );
    expect(hits).toEqual([]);
  });
});
