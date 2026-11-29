-- Skarbonka (piggy bank, 1.0.22). A child saves points towards one goal: a
-- reward or a sticker from the shop.
--
-- The goal row stores only what the child chose; whether it is still in the
-- shop and what it costs is checked live, so a reward the parent hides and
-- brings back returns as the goal by itself. The saved amount is not stored
-- either: it is the sum of the child's piggy_in/piggy_out ledger rows (the
-- wallet balance stays the sum of all rows, so deposits leave the wallet).
--
-- points_ledger is rebuilt (SQLite can't alter a CHECK constraint) with
-- piggy_in (deposit, negative), piggy_out (withdrawal or break, positive) and
-- piggy_bonus (saving bonus, paid only when the piggy is broken at its goal).
-- No table references points_ledger, so dropping the old one is safe.
PRAGMA defer_foreign_keys = true;

CREATE TABLE points_ledger_new (
  id             TEXT PRIMARY KEY,
  member_id      TEXT NOT NULL REFERENCES member(id),
  amount         INTEGER NOT NULL,
  reason         TEXT NOT NULL CHECK (reason IN
                   ('task', 'drop_fallback', 'streak_fallback', 'shop', 'reward', 'reward_refund', 'bonus',
                    'piggy_in', 'piggy_out', 'piggy_bonus')),
  completion_id  TEXT REFERENCES completion(id),
  redemption_id  TEXT REFERENCES redemption(id),
  member_item_id TEXT REFERENCES member_item(id),
  created_at     INTEGER NOT NULL,
  note           TEXT,
  created_by     TEXT REFERENCES member(id),
  client_op_id   TEXT UNIQUE
);
INSERT INTO points_ledger_new (id, member_id, amount, reason, completion_id, redemption_id, member_item_id, created_at, note, created_by, client_op_id)
  SELECT id, member_id, amount, reason, completion_id, redemption_id, member_item_id, created_at, note, created_by, client_op_id
    FROM points_ledger ORDER BY rowid;
DROP TABLE points_ledger;
ALTER TABLE points_ledger_new RENAME TO points_ledger;
CREATE INDEX ledger_member ON points_ledger(member_id, created_at);

CREATE TABLE piggy (
  member_id  TEXT PRIMARY KEY REFERENCES member(id),
  goal_kind  TEXT NOT NULL CHECK (goal_kind IN ('reward', 'item')),
  goal_id    TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX piggy_goal ON piggy(goal_kind, goal_id);
