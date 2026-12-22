-- Notesik sharing (1.0.30): an adult of the family lets a child share pages of
-- their notebook from the child's phone (an image made on the phone, sent with
-- Android's share sheet to an app the child picks; nothing goes through the
-- server). Off by default; only adults change it (PATCH /v1/members/:id).
ALTER TABLE member ADD COLUMN notebook_share INTEGER NOT NULL DEFAULT 0;
