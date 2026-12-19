# Demo family for the store screenshots

One file per app language (`pl.json` is the master, 16 localized files). Each describes the same invented family as it should appear in the Google Play screenshots of that language: family name, two parents, two children (a girl, 9, and a boy, 7), 8 missions, 5 rewards, one piggy-bank goal, 2 bonus reasons and 2 "do it again" notes.

The files are data only. Nothing reads them yet: the seeding script (`scripts/demo-family.mjs`) still creates the old Polish family and has to be extended to load `<lang>.json` before the screenshots are taken.

## Rules

- **Owner's rule (19.12.2026):** in the screenshots of a language the children have names from that language, and missions, rewards and notes are written in that language. Never the Polish family under a foreign interface.
- **One set per language, for every country of that language** (Spanish = Spain + Latin America, Portuguese = Portugal + Brazil, English = US/UK/IE/CA/AU, French = FR/BE/CA/CH, German = DE/AT/CH, Dutch = NL + Flanders): names and wording must read as natural in all of them.
- **Localized, not translated.** The texts are what a parent there would type. An item may differ from the master when the local habit differs, as long as it fits the same icon and the same child.
- **Only text fields differ.** Ids, e-mails, icons, points, times, weekdays, assignment, costs and the piggy goal are identical in all 17 files. The `fields` block at the top of each file explains every field and is also identical.
- **Never:** religion, politics, brand names (games, sweets, shops, streaming), money or amounts, real persons, personal data. E-mail addresses only under `example.com`.
- **Balanced missions:** both children have a kitchen mission and a tidying mission (girl: helps with dinner, takes out the rubbish; boy: sets the table, tidies his room).
- **Length:** mission title ≤ 28 characters, mission note ≤ 40, reward ≤ 24, bonus reason ≤ 40, redo note ≤ 60, names ≤ 10, family name ≤ 24. Japanese: half of each, counted in full-width characters.
- **Japanese:** every text has a `_kana` twin (same wording in kana with spaces between phrases) for the child's kana and furigana modes. The children's names are written in hiragana.
- **No family note:** the app has no such field (`family_note` is null everywhere).
- **Mission t3 is "read for 20 minutes" everywhere,** not homework: the homework words collide with the app's name or forbidden words in several languages (cs "Úkoly", sk "Úlohy", lt, en, de…).

## Names

| Language | Children (girl, boy) | Parents | Family name |
|---|---|---|---|
| pl | Zosia, Kuba | Mama, Tata | Rodzina Nowakowie |
| en | Emma, Oliver | Mom, Dad | The Smith Family |
| de | Mia, Felix | Mama, Papa | Familie Müller |
| uk | Соломійка, Матвійко | Мама, Тато | Родина Коваленків |
| es | Sofía, Mateo | Mamá, Papá | Familia García |
| fr | Léa, Lucas | Maman, Papa | Famille Martin |
| cs | Eliška, Vojta | Máma, Táta | Novákovi |
| sk | Emka, Samko | Mama, Ocko | Horváthovci |
| lt | Gabija, Matas | Mama, Tėtis | Kazlauskų šeima |
| nb | Nora, Emil | Mamma, Pappa | Familien Hansen |
| sv | Maja, Hugo | Mamma, Pappa | Familjen Andersson |
| da | Alma, Malthe | Mor, Far | Familien Nielsen |
| fi | Helmi, Onni | Äiti, Isä | Virtasen perhe |
| it | Sofia, Tommaso | Mamma, Papà | Famiglia Rossi |
| pt | Alice, Miguel | Mãe, Pai | Família Silva |
| nl | Emma, Lucas | Mama, Papa | Ons gezin |
| ja | ひまり, はると (Himari, Haruto) | ママ, パパ | 田中家 (Tanaka-ke) |

## How the files were made

Polish master by the lead editor; each language by the desk's translator role working as a localizer; then a blind naturalness review per language (the reviewer saw only the target-language texts with context). Briefs, blind files and reviews: `docs/i18n/work/store-demo-2026-12-19/`.

## Open points

- **English "Mom":** kept as the mother's display name (en-US is the default listing); British readers would write "Mum". The reward tile avoids the word ("Family movie night").
- **Names that inflect:** in uk, cs, sk and lt the app's greeting and "Waiting for {name}" may need another case of the name (Соломійко, mámu, ocka, mamos). That is a matter of the app texts, to be checked on the real screenshots.
- **Family names** are the most common surname of each language, chosen so that they point to no one. Dutch uses "Ons gezin" (no surname is common to both the Netherlands and Flanders).
- **Screenshot day:** the weekday patterns put most missions on a Saturday (t3, the reading mission, is Monday to Friday). Choose the day when seeding.
