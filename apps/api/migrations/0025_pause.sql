-- 1.0.31: "Pauza" (illness, a trip) and "Zatwierdź wszystkie".
--
-- pause: an adult takes a child off their tasks from start_date to end_date
-- (family-local dates, both inclusive). One row per child. The child's days in
-- the range are taken out with occurrence_skip rows that carry the pause's id
-- (the same per-child mechanism as "only for Ola" / deleting a day for one
-- child: neutral for streaks, siblings on a shared task keep theirs). Days
-- generated later (cron, edits of a series) get the same skips. Days the child
-- already reported or finished stay as they are. Ending or cancelling a pause
-- deletes only its own skips from today on, so days the parent took out by
-- hand (pause_id NULL) and cancelled days stay as they were; past days stay
-- paused. A cancelled pause keeps its row (cancelled_at) for the record.
CREATE TABLE pause (
  id           TEXT PRIMARY KEY,
  family_id    TEXT NOT NULL REFERENCES family(id),
  member_id    TEXT NOT NULL REFERENCES member(id),
  start_date   TEXT NOT NULL,
  end_date     TEXT NOT NULL,
  reason       TEXT CHECK (reason IN ('sick', 'trip', 'other')),
  created_by   TEXT REFERENCES member(id),
  created_at   INTEGER NOT NULL,
  cancelled_at INTEGER
);
CREATE INDEX pause_family ON pause(family_id, end_date);
CREATE INDEX pause_member ON pause(member_id);

ALTER TABLE occurrence_skip ADD COLUMN pause_id TEXT REFERENCES pause(id);
CREATE INDEX occurrence_skip_pause ON occurrence_skip(pause_id) WHERE pause_id IS NOT NULL;

-- "Zatwierdź wszystkie": the idempotency key of the batch that approved a
-- completion, so a retried batch answers with what the first one did.
ALTER TABLE completion ADD COLUMN approve_op_id TEXT;
CREATE INDEX completion_approve_op ON completion(approve_op_id) WHERE approve_op_id IS NOT NULL;
