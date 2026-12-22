-- Notesik (1.0.30): one row per page instead of one row per child, so a
-- notebook may have 50 pages with drawings and the phone sends only the page
-- that changed (a small request, little Worker time).
--
-- `data` is the page as JSON {"bg":{"p","c"},"stickers":[{"item","x","y","w","r"}],
-- "ink":[{"k","c","s","p":[x,y,…],"w"?}],"stamps":[{"k","x","y","s","r","c"?}],
-- "texts":[{"t","x","y","s","r","c"}]}: only the layout (item ids, positions,
-- points); pictures come from the collection or the app, never URLs.
-- `id` is made by the app (a page may be started offline); `pos` orders pages
-- (gaps are fine after a page is taken out). `rev` grows by one with every
-- save of the page (ETag, If-None-Match → 304). The counts are kept for the
-- index (GET /v1/members/:id/notebook), so it never parses page JSON.
CREATE TABLE notebook_page (
  member_id  TEXT NOT NULL REFERENCES member(id),
  id         TEXT NOT NULL,
  pos        INTEGER NOT NULL,
  data       TEXT NOT NULL,
  rev        INTEGER NOT NULL,
  stickers   INTEGER NOT NULL DEFAULT 0,
  ink        INTEGER NOT NULL DEFAULT 0,
  stamps     INTEGER NOT NULL DEFAULT 0,
  texts      INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (member_id, id)
);

-- Notebooks saved with 0022 (test server only): each page becomes a row.
INSERT INTO notebook_page (member_id, id, pos, data, rev, stickers, updated_at)
SELECT n.member_id,
       lower(hex(randomblob(8))),
       CAST(j.key AS INTEGER) + 1,
       j.value,
       1,
       COALESCE(json_array_length(j.value, '$.stickers'), 0),
       n.updated_at
FROM notebook n, json_each(n.data, '$.pages') j;

DROP TABLE notebook;
