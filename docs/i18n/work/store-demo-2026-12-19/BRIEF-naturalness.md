# Brief: demo family for the store screenshots (blind naturalness review)

You review blind, as a native-speaker parent. Do NOT open `docs/play/demo/`, `docs/i18n/source/` or any Polish text. Read only: `docs/i18n/lang/<code>.md` (typography and register) and your input file(s) `docs/i18n/work/store-demo-2026-12-19/blind-<code>.json`.

What it is: an invented family whose data will appear in the app's Google Play screenshots in your language. Everything in the file is content a parent in your country would have typed into a family app (names, missions for the children, rewards, short notes). One screenshot set serves EVERY country where the language is spoken (Spanish: Spain and all Latin America; Portuguese: Portugal and Brazil; English: US, UK, Ireland, Canada, Australia; French: France, Belgium, Canada, Switzerland; German: DE, AT, CH; Dutch: NL and Flanders).

Each entry: `text`, `who` (reader), `where`, `max` (characters), `context` (icon the text sits next to, which child, etc.). Japanese entries also have `kana` (the same wording in kana with spaces).

Check each entry:
1. **Names:** are the children's names really common for children born about 2015-2020, unmistakably a girl's / a boy's name, natural in all countries of the language, not dated, not comic, not tied to a famous person or character? Is the parents' name what children really say? Is the family name natural and neutral?
2. **Texts:** would a parent really type this? Natural, idiomatic, correct grammar (including the child's gender), right typography, fits `max`, matches its icon, a mission/reward families there really have. Flag anything stiff, translated-sounding, regional (works in one country only), or odd.
3. **Forbidden:** religion, politics, brand names, money amounts, real persons, stereotypes.
4. **Japanese:** `kana` must be the same wording as `text`, word for word, with natural phrase spacing; the name readings must be the common ones.

Do not change things for taste only. Output per language: `docs/i18n/work/store-demo-2026-12-19/naturalness-<code>.json` with ONLY the entries you would change:
`{ "<key>": {"verdict": "change", "proposed": "…", "reason": "short, in English"} }` (Japanese: also `"proposed_kana"`). Proposals must respect `max`. If nothing needs changing write `{}`. Write nothing else anywhere; no git.

Report (≤ 150 words in total): per language the number of changes and a one-line verdict on the names.
