-- Notesik (1.0.30): the child's free sticker notebook, one row per child.
--
-- `data` is JSON {"v":1,"pages":[{"bg":{"p","c"},"stickers":[{"item","x","y","w","r"}]}]}:
-- only the layout (item ids and positions). Pictures come from the child's
-- collection, so no image URLs (own-pack URLs are signed and expire) are stored,
-- and a sticker is never used up. Limits (10 pages, 30 a page, 200 in all,
-- 32 KB) are checked by the API. `rev` grows by one with every save; the app
-- sends it back as If-None-Match to get 304 when nothing changed.
CREATE TABLE notebook (
  member_id  TEXT PRIMARY KEY REFERENCES member(id),
  data       TEXT NOT NULL,
  rev        INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
