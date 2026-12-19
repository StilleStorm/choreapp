# Brief for the translator: store titles and name sentences for the chosen labels (2026-12-19, evening)

Proposals only. The owner decides. Do NOT change `names.md`, `translations/`, `source/`, the glossary, language cards or any code. Write ONLY the one output file named in your order, under `docs/i18n/work/names-2026-12-19/`. No git commands, no builds, no tests, no web access.

Read first: `docs/i18n/STYLE.md`, your language card `docs/i18n/lang/<code>.md`, `docs/i18n/glossary.json` (your language), `docs/i18n/names.md`, `docs/i18n/work/names-2026-12-19/shortlist.md`, and `docs/i18n/translations/<code>/store.json`.

## Chosen labels (name under the icon = `{app_name}`)
- ja: 「がんばりシール」 (7 full-width characters; the owner's own proposal, "a sticker for trying hard"). Replaces 「できた！」.
- da: "Heltedag" (8). Replaces "Klaret!".
- en: "Missionaut" (10). Replaces "I Did It!".
The child's big button keeps its text (ja 「できた！」, da »Klaret!«, en "I did it!"). Only the app NAME changes.

## The app
Parents set "missions" (everyday things, routines – never called chores) for children aged 5–12; the child presses the big "done" button, the parent approves, the child earns points and swaps them for rewards the family invents; collects stickers in albums, avatars, frames, themes; streak bonus packs, piggy bank; no ads, no purchases.

## Deliver (per language)
1. `store_titles`: 5 candidates for the Google Play title, each AT MOST 30 characters (count with python `len()`; for ja each full-width character counts 1, a full-width space counts 1). Each starts with the label. Ranked, 1 = best. One line of reasoning each (English).
   - ja: the title must NOT repeat シール and must not repeat がんば…; say what the app is with other glossary words (ミッション, ごほうび, ポイント, 家族, おうち…). Separator after a label without ！: full-width space (no dashes); 「｜」 is allowed. Shorter is better (aim at 20 or fewer). Do not offer the old pattern 「…　家族のミッションとシール」 (it repeats シール); five real candidates, all `"baseline": false`.
   - da: include as candidate marked `"baseline": true` the title "Heltedag – sjove udfordringer" (29), plus 4 alternatives. Pattern "Name – lowercase noun phrase" with a spaced en dash is the house style. Use glossary terms (udfordring, point, klistermærker, belønninger).
   - en: include as candidate marked `"baseline": true` the title "Missionaut – Stickers & Points" (30), plus 4 alternatives. Title Case, en dash as in names.md (a colon is allowed when a dash does not fit). Avoid forbidden words (chore, task, duty…). Note: the earlier meaning review said the baseline omits missions/rewards; but repeating "Mission" right after "Missionaut" is a repetition to weigh.
2. `store_description`: the new OPENING sentence (first paragraph's first sentence) and the CLOSING sentence of `store.full_description` with the new name, following the card's rule for the name in a sentence (ja: 「がんばりシール」アプリ…; da: "appen Heltedag"; en: bare name). Keep the rest of the description unchanged; if any other passage of the description or of `store.short_description` now reads badly next to the new name (ja: repetition of シール right after the name; da: the description still says "appen Udfordringer" – the OLD old name – twice), list it under `other_passages` with a proposed wording.
3. `sentences`: for every key in `docs/i18n/translations/<code>/api.json` whose text contains `{app_name}`, give `current`, `filled` (current text with the new label inserted), and `proposed` (a better wording for a name WITHOUT "!" – or null when the current text is already the best). Keep `{app_name}` and every other variable in `proposed`.
   - da: seven keys were rebuilt this morning ONLY to work around "Klaret!" (the "!" and the echo with "klar"). Their earlier wordings are listed below; decide per key whether the earlier wording, the current one, or a new one is best for "Heltedag", and say why in `reason`.
     - email_reset.intro – earlier: "Nogen har bedt om at skifte adgangskoden til en konto i appen {app_name} (familiens udfordringer og belønninger)."
     - email_reset.reply_footer – earlier: "Svar på denne mail går til udvikleren af appen {app_name}."
     - page_delete.subtitle – earlier: "Appen {app_name}, {controller}"
     - tester_email.subject – earlier: "En ny version af appen {app_name} ({version}) er klar!"
     - tester_email.intro_html – earlier: "Der er kommet en ny version af appen {app_name}. Tak fordi I tester med!"
     - tester_email.intro_text – earlier: "Der er kommet en ny version af appen {app_name} ({version}). Tak fordi I tester med!"
     - tester_email.footer_unsubscribe – earlier: "I er på listen over testere af appen {app_name}. Vil I ikke teste mere? Svar »afmeld«."
   - en: the current sentences were written around "I Did It!" (e.g. "{app_name} app, {controller}", no full stop right after the name). Say which could now be simpler.
   - ja: the card rule 「{app_name}」アプリ / 【{app_name}】 / ｜{app_name} stays. Flag any sentence where the name now sits next to シール or がんばる in a repetitive or confusing way.
4. ja only – `kana_twin`: the label's writing in the child's かな mode (the label is all kana already; confirm), and the label inside a kana-mode sentence with wakachigaki (one example).
5. `card_rule`: 2–4 lines proposing the new text of the "app name" rule in the language card (in English; the editor will translate it into the card).

## Output
Valid JSON, UTF-8, at the path given in your order:
`{"lang":"..","label":"…","store_titles":[{"rank":1,"title":"…","chars":N,"baseline":false,"reasoning":"…"}],"store_description":{"opening":"…","closing":"…","other_passages":[{"where":"…","current":"…","proposed":"…","reason":"…"}]},"sentences":[{"key":"…","current":"…","filled":"…","proposed":null,"reason":"…"}],"kana_twin":{…},"card_rule":"…","note":"…"}`
Verify with `python3 -c "import json;json.load(open('…'))"` and verify every title length with python. Reasoning in English. Final report: at most 120 words.
