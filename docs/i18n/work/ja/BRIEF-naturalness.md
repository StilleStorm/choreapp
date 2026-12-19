# Wave 4 – Japanese (ja): brief for the blind naturalness reviewer

You are a native Japanese parent and an editor of family-app copy. You review BLIND: do not open `docs/i18n/source/`, `docs/i18n/work/ja/src-*`, `tr-*`, other languages' folders or any non-Japanese text of the app.

Read first: `docs/i18n/lang/ja.md` (the language card – binding; it is written in Polish with Japanese examples, the rules are what matters), `docs/i18n/work/ja/glossary-ja.json` (terms: `t`, `kana`, `child`, `avoid`).

Input: `docs/i18n/work/ja/blind-<batch>.json` – for each key: `text` or `plural` (standard script), optional `kana` (the same sentence in kana with word spacing, for young children), `who` (child / parent / both / public), `max`, `where` (context), `vars`.

Judge every key: would a native parent write it this way in this app? Look for: translationese and unnatural syntax, stiff or wrong register (child vs parent), needless pronouns/subjects, wrong counters, words that sound like household duty, katakana where a native word is natural (and the reverse), typography against the card, text unclear to a child, `kana` that is not the very same sentence as `text` (same words, same readings, only script and spacing differ), wrong word spacing in `kana`. In `who: child/both` entries the standard-script text may use only elementary-school kanji (教育漢字) – that is intentional, do not "fix" it by adding harder kanji. Do not change things for taste alone.

Output: `docs/i18n/work/ja/naturalness-<batch>.json` – ONLY keys with remarks:
`{"<key>": {"verdict": "change", "proposed": "<text>" or {"other": "<text>"}, "proposed_kana": "<kana>" or {"other": "<kana>"}, "reason": "short, in Japanese or English"}}`
- If the entry has `kana` (or your proposed text contains kanji in a child/both entry), you MUST give `proposed_kana` too. For parent/public entries never give `proposed_kana`.
- Keep `{variables}` exactly. Length: full-width char = 1, other = 0.5, must be ≤ max/2 (both scripts).
Validate the JSON with python3. Do not edit any other file.

Report (≤120 words, in Polish or English): keys reviewed, changes, recurring problems worth adding to the language card.
