# Brief for the translator: new app-name candidates (da, ja, en) – 2026-12-19

Candidates only. The owner decides. Do NOT change `names.md`, `translations/`, `source/`, the glossary, language cards or any code. Write ONLY the one output file named in your order, under `docs/i18n/work/names-2026-12-19/`. No git commands, no builds, no tests, no web access needed.

## Why
The current names under the icon collide with existing apps of the same category in the live Google Play store (found today):
- da "Klaret!" – collides with "Klaret – tjanser & lommepenge" (RegneMatik; child presses "Klaret!").
- ja 「できた！」 – collides with 「できた！」 (parent's to-do list, child checks off); backup 「やったね！」 collides with 「やったね！親子のお手伝い・ごほうびタイマー」. Also taken nearby: アンパンマン おてつだいできた！, できた！DEKITA (school management), できたよ!ワオっち!, 子供のできた!を記録.
- en "I Did It!" – collides with "I did it! Chore & Reward Chart" and two apps called "I Did It" (routine/habit trackers).
Lesson: a plain everyday exclamation is almost always taken already. Prefer distinctive wording.

## The app
Parents set "missions" (everyday things, school work, routines – never called chores) for their children; the child presses a big "done" button, the parent approves, the child earns points and spends them on rewards the family invents; collects stickers in albums, avatars, frames, themes; streaks, piggy bank; no ads. Children 5–12 and their parents.

Names in other languages (docs/i18n/names.md) follow two patterns: the child's shout (sv "Fixat!", nb "Klarte det!", it "Fatto!", fr "Ça y est !") or the word for missions (de "Missionen", es "Misiones", pl "Zadania"; store titles like "Missionen für die Familie", "Fixat! Uppdrag & klistermärken", "Fatto! Missioni e figurine").

## What to deliver: 12 candidates for your language (the editor keeps 8 after review)
For each candidate:
- `label` – name under the icon. da/en: at most 11 characters including spaces and punctuation (Pixel launcher truncates at about 12; shorter and narrower is better). ja: at most 6 full-width characters (count ！ and ー as 1).
- `store_title` – starts with or contains the label, at most 30 characters (Google Play counts characters; for ja every character counts 1), built like the other languages' titles (label + what the app is: missions / stickers / family / rewards / points). Use the glossary terms of the language in the title.
- `chars_label`, `chars_title` – counted by you with python (`len()`), not by eye.
- `pattern` – "shout" | "missions-word" | "coined".
- `reasoning` – one line.
- `risk` – one line: existing brands, apps, TV shows, toys, books, other meanings you know of (be honest: say "unknown to me" when you do not know; the owner checks the stores and trademark registers himself).
- `in_sentence` – one example sentence from the app with the label in the place of `{app_name}`, written under the language card's rules for `{app_name}`.

Requirements:
- Reads naturally to a native parent AND child; gender-neutral; no chore/duty words (forbidden lists in the language card and `glossary.json` `_forbidden`).
- Not a word that is already a UI term of the language in `glossary.json` in a way that would confuse (e.g. a bare glossary term as the name makes `{app_name}` read as a common noun – the earlier problem with da "Udfordringer"; a compound or a phrase built on the term is fine).
- Must NOT be or closely resemble the taken names above. Do not imitate an existing brand (no "…Quest" clones of known apps, no character names).
- Mix the patterns: at least 3 "shout" (but less generic than a bare "done!"), at least 3 built on the missions word, at least 4 coined/compound names (mission / star / sticker / family / hero / point words, or a new blend), as long as a native would find them natural and pronounceable for a 6-year-old.
- Rank them (1 = best) by: distinctiveness (low chance of being taken) × naturalness × fit to the app.

Output: valid JSON, UTF-8, at the path given in your order:
`{"lang": "..", "candidates": [ {"rank":1,"label":"…","chars_label":N,"store_title":"…","chars_title":N,"pattern":"…","reasoning":"…","risk":"…","in_sentence":"…"}, … ], "rejected": ["name – why", …], "note": "…"}`
Check with `python3 -c "import json;json.load(open('…'))"` and verify the limits with python. Write reasoning/risk in English.
