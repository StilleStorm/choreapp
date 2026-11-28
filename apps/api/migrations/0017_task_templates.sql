-- Task templates: the parent's "Zadania" menu.
--
-- A template holds a task's name, icon, description, rule and defaults. A
-- `task` row stays one assignment (a one-off, or one version of a series), so
-- history, streaks, points and occurrences are unchanged. task.template_id
-- links an assignment to the template it was assigned from; NULL is fine (a
-- template deleted from the menu, or an assignment made by an old app before
-- the backfill ran).
--
-- occurrence_skip takes ONE child out of ONE day ("only for Ola", or deleting
-- a day for one child) while siblings keep their card, report and points.

CREATE TABLE task_template (
  id                TEXT PRIMARY KEY,
  family_id         TEXT NOT NULL REFERENCES family(id),
  title             TEXT NOT NULL,
  icon              TEXT NOT NULL,
  description       TEXT,
  recurrence        TEXT,                    -- default RRULE, NULL = one-off
  points            INTEGER NOT NULL CHECK (points IN (5, 10, 20)),
  shared_mode       TEXT NOT NULL DEFAULT 'each' CHECK (shared_mode IN ('each', 'any')),
  due_time          TEXT,
  default_assignees TEXT NOT NULL DEFAULT '[]', -- JSON member ids, last used (suggestion only)
  created_at        INTEGER NOT NULL,
  updated_at        INTEGER NOT NULL,
  archived_at       INTEGER
);
CREATE INDEX task_template_family ON task_template(family_id);

ALTER TABLE task ADD COLUMN template_id TEXT REFERENCES task_template(id);
CREATE INDEX task_template_link ON task(template_id);

CREATE TABLE occurrence_skip (
  occurrence_id TEXT NOT NULL REFERENCES occurrence(id),
  member_id     TEXT NOT NULL REFERENCES member(id),
  created_at    INTEGER NOT NULL,
  PRIMARY KEY (occurrence_id, member_id)
);
CREATE INDEX occurrence_skip_member ON occurrence_skip(member_id);

-- backfill
-- Every live series becomes a template. Series of one family with the same
-- title (ignoring case and spaces), icon and rule share one template, so
-- "Umyj zęby" given to Ola and to Zosia is one menu entry with two series, and
-- one-offs assigned again and again collapse into one. The newest series of a
-- group gives the defaults. Only rows without a template are touched, so this
-- block can be run again safely (e.g. for a task created by the old worker
-- between the migration and the deploy).
CREATE TABLE _mig0017_head AS
SELECT t.id AS task_id, t.series_id, t.family_id, t.created_at,
       lower(trim(t.title)) || char(31) || t.icon || char(31) || COALESCE(t.recurrence, '') AS k
  FROM task t
 WHERE t.archived_at IS NULL AND t.template_id IS NULL
   AND NOT EXISTS (
     SELECT 1 FROM task n
      WHERE n.series_id = t.series_id AND n.archived_at IS NULL
        AND (n.start_date > t.start_date OR (n.start_date = t.start_date AND (n.created_at > t.created_at OR (n.created_at = t.created_at AND n.id > t.id))))
   );

INSERT INTO task_template (id, family_id, title, icon, description, recurrence, points, shared_mode, due_time, default_assignees, created_at, updated_at)
SELECT 'tpl-' || t.id, t.family_id, trim(t.title), t.icon, t.description, t.recurrence, t.points, t.shared_mode, t.due_time,
       (SELECT json_group_array(ta.member_id) FROM task_assignee ta WHERE ta.task_id = t.id), t.created_at, t.created_at
  FROM _mig0017_head h JOIN task t ON t.id = h.task_id
 WHERE h.task_id = (SELECT h2.task_id FROM _mig0017_head h2 WHERE h2.family_id = h.family_id AND h2.k = h.k
                     ORDER BY h2.created_at DESC, h2.task_id DESC LIMIT 1)
   AND NOT EXISTS (SELECT 1 FROM task_template x WHERE x.id = 'tpl-' || t.id);

UPDATE task
   SET template_id = (SELECT 'tpl-' || w.task_id FROM _mig0017_head h JOIN _mig0017_head w ON w.family_id = h.family_id AND w.k = h.k
                       WHERE h.series_id = task.series_id ORDER BY w.created_at DESC, w.task_id DESC LIMIT 1)
 WHERE template_id IS NULL AND series_id IN (SELECT series_id FROM _mig0017_head);

DROP TABLE _mig0017_head;
