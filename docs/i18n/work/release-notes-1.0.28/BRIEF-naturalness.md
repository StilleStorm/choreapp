# Brief for the blind naturalness reviewer – release notes 1.0.28

Repo: /home/stillestorm/Dev/ChoreApp. These are one-off "what's new" texts for an app update (not app keys): a Google Play release note (`play`, hard limit 500 characters, target under 300, plain text, line breaks allowed) and items of a bulleted "What's new" list in an e-mail to families who test the app (`email_1`…; one line each, the template adds the bullet). Reader of both: a parent.

You review BLIND: do NOT read `docs/i18n/source/`, `FACTS.md`, `src.json`, `pl-*.json`, `tr-*.json`, `BRIEF-translator.md` or any Polish text. Read `docs/i18n/STYLE.md` (skip what concerns the source), the language card `docs/i18n/lang/<code>.md` for each of your languages, and in `docs/i18n/glossary.json` only your languages' column (`_forbidden` included). For the e-mail tone you may look at `tester_email.*` in `docs/i18n/translations/<code>/api.json`.

Input: `docs/i18n/work/release-notes-1.0.28/blind-<wave>.json` – per language: text + `who`, `where`, `max`.

For each text: would a good brand in that country write it this way to parents – plain, warm, no hype, no translated feel? Look for calques, stiff syntax, wrong register or form of address (per card), grammar and typography per the language card (quotes, dashes, spaces, list-item punctuation, consistency across the list items), anything a parent would stumble over. The UI labels in the paths (e.g. Settings → Language) are exact app labels: do not reword them (`docs/i18n/work/release-notes-1.0.28/labels.json` lists them; where a parent path uses the bottom-tab name `parent_layout.tab_settings` instead of the screen title, that is intended); you may change how labels are presented (quotes or not) if the card requires. Do not add or remove information. Do not change things for taste only. Keep `play` ≤ 500 (ideally < 300).

Output: `docs/i18n/work/release-notes-1.0.28/naturalness-<wave>.json` – ONLY entries with remarks: `{ "<lang>": { "<key>": {"verdict": "change", "proposed": "…", "reason": "short, in English"} } }` (languages without remarks: empty object). Valid JSON. Write no other files, no commits. Report ≤ 120 words.
