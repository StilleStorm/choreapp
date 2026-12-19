# Brief: demo family for the store screenshots (localizer)

Read first: `docs/i18n/STYLE.md`, `docs/i18n/lang/<code>.md` (your languages), `docs/play/demo/pl.json` (the Polish master; its `fields` block explains every field).

You write `docs/play/demo/<code>.json` for each language you are given. Same structure, same ids, same order. Copy the `fields` block and EVERY non-text field (ids, emails, role, gender, age, icon, points, time, recurrence, assignees, cost, piggy_goal, child, from, task, family_note) unchanged; set `lang`. Only the TEXT fields change: `family.name`, parents' `name`, children's `name`, tasks' `title` and `note`, rewards' `name`, bonuses' `reason`, redo_notes' `note`. A `note` that is null in the master stays null.

This is user content a parent in that country would type into the app – NOT a translation. Localize:
- **Children's names:** common for children born about 2015–2020 where the language is spoken, clearly a girl's name and a boy's name, as the family says them at home. ONE screenshot set serves every country of the language (Spanish = Spain + all Latin America; Portuguese = Portugal + Brazil; English = US, UK, Ireland, Canada, Australia…; French = France, Belgium, Canada, Switzerland; German = DE, AT, CH; Dutch = NL + Flanders), so choose names and wording natural in all of them, not tied to one country. Max 10 characters. Not the name of a currently famous child or of a well-known fictional character.
- **Parents' names:** what a child calls them (the display name; appears as "Waiting for {name}"). Must be the same word in all countries of the language where possible (English: Mom/Mum differ – pick the form with the least friction and say why in your report).
- **Family name:** as a family would name itself at registration. A very common surname is fine if it is common in all the language's countries; otherwise a surname-free name ("Our family"-style). No real persons.
- **Missions and rewards:** what families there really do and choose. If a master item is odd in your country (e.g. the pet, the meal, the reward), replace it with a local equivalent that still fits the SAME icon and the same child. Titles are what a parent would type: short imperative or noun phrase, as is natural in the language. The app's rule about never saying chores/duties applies to app copy; here just write natural family wording and avoid those words anyway.
- **Bonus reasons and redo notes:** a parent's warm, short, concrete words to the child. The Polish bonus b2 is addressed to a girl (gendered verb); keep grammar correct for the child's gender in your language.

Hard limits (count characters): task title ≤ 28, task note ≤ 40, reward name ≤ 24, bonus reason ≤ 40, redo note ≤ 60, names ≤ 10, family name ≤ 24. Shorter is better: titles must fit one line on a 360 px phone where you can.

Forbidden in every language: anything religious or political; brand names (games, consoles, sweets, shops, streaming services – "30 more minutes of games", never a product); money or amounts of money; real persons; stereotypes. Typography per the language card.

Japanese (`ja`): natural everyday spelling a parent types (kanji/kana mix). Children's `name` as parents write it at home, plus `name_kana` in hiragana; choose very common names with an unambiguous reading. Add a `_kana` twin for EVERY text field (family.name_kana, parents name_kana, name_kana, title_kana, note_kana, reason_kana; redo `note_kana`): same wording word for word, in kana with spaces between phrases, as in `docs/i18n/lang/ja.md`. Limits: title ≤ 14 full-width characters, task note ≤ 20, reward ≤ 12, reason ≤ 20, redo note ≤ 30 (kana twins may be longer). For text a child reads, prefer kanji from elementary school (`docs/i18n/lang/ja-kanji.json`) where the card says so.

Validate each file with `python3 -c "import json;json.load(open('…'))"`. Write nothing outside `docs/play/demo/`. Do not run git, builds or tests.

Report (≤ 200 words in total): per language the names chosen and why, every master item you replaced and why, any doubt.
