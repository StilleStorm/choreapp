-- Names of the built-in stickers, avatars, frames, packs and albums in every
-- language but Polish (Polish stays in item.name, item.album and pack.name;
-- existing tables and rows are untouched).
--
-- One JSON object per language instead of one row per name: a screen such as
-- the collection shows hundreds of names, and D1 bills every row read. This
-- way a request reads one row (two for Japanese) and the catalogue queries
-- stay as they are; the Worker looks names up by id (services/catalogNames.ts).
--   names: {"item.<item id>": "...", "pack.<pack id>": "...", "album.<Polish album name>": "..."}
--   locale: a member.locale code, or "<code>-kana" (Japanese spelled in kana)
--   part: 0, 1, ... when a language no longer fits one SQL statement (D1: 100 KB)
-- A name that is missing here (families' own packs, a new sticker before its
-- translation) is shown as stored: in Polish.
-- Filled by seed/builtin.sql (packages/seed). Run the seed after this migration.
CREATE TABLE catalog_i18n (
  locale TEXT NOT NULL,
  part   INTEGER NOT NULL,
  names  TEXT NOT NULL,
  PRIMARY KEY (locale, part)
);
