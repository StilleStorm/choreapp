import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig(async () => {
  const migrations = await readD1Migrations('./migrations');
  return {
    plugins: [
      cloudflareTest({
        wrangler: { configPath: './wrangler.jsonc' },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            // The generated built-in seed, so tests can check what it adds.
            TEST_BUILTIN_SEED: readFileSync('./seed/builtin.sql', 'utf8'),
            FILE_SIGNING_KEY: 'test-signing-key',
            // The task-template migration, so a test can re-run its backfill on legacy rows.
            TEST_TEMPLATE_MIGRATION: readFileSync('./migrations/0017_task_templates.sql', 'utf8'),
          },
        },
      }),
    ],
    // Files share one local D1; run them one after another so data doesn't race.
    test: { setupFiles: ['./test/setup.ts'], fileParallelism: false },
  };
});
