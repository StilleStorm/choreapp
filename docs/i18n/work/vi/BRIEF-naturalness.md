# Wave 5 – Vietnamese (vi): brief for the blind naturalness reviewer

You are a native Vietnamese parent and an editor of family-app copy (standard nationwide Vietnamese). You review BLIND: do not open `docs/i18n/source/`, `docs/i18n/work/vi/src-*`, `tr-*`, other languages' folders or any non-Vietnamese text of the app.

Read first (binding):
- `docs/i18n/lang/vi.md` – the language card. It is written in Polish with Vietnamese examples; the rules are what matters: pronoun system (the app is the studio's voice: "bạn" or no pronoun for both child and parent; never "con/em/bé/cháu" addressing the child; the child speaking about itself – no pronoun, "mình" if unavoidable; "bố mẹ" in child texts, "người lớn" for adults in general), particles ("nhé", "nào", "rồi"; no regional "nha/nè/hen", no "ạ"), typography (“ ”, sentence case, no Title Case, NFC, traditional tone placement "hòa/Hủy"), plurals (no "các/những" with numbers), Hán-Việt words too formal for children, forbidden words, and the section "Ustalenia" (fixed button/tab texts – quoted texts must match them exactly).
- `docs/i18n/glossary.json` – terms: fields `vi`, `vi_avoid`, `note_vi` (status pilot).
- The app name is APPROVED (22.12.2026): „Xong rồi!” under the icon, „Xong rồi! Nhiệm vụ & hình dán” in the store (= also the child's big button); do not change `app.name`/`store.title`.

Input: `docs/i18n/work/vi/blind-<batch>.json` – for each key: `text` or `plural` (`{"other": …}`), `who` (child / parent / both / public), `max` (character limit, a `{variable}` counts as 2), `where` (context in English), `vars`. In some batches keys are neutral ids (`k0001`…) – keep them as they are.

Judge every key: would a native Vietnamese parent write it this way in this app? Look for: translationese and English/Polish word order ("của bạn" everywhere, passive "bởi", "được" on every verb, article-like "một", "các" before every plural), wrong register (child vs parent), wrong or missing pronoun discipline, regionalisms, Hán-Việt words a 6-year-old would not understand, words that sound like household duty or work ("việc nhà", "nghĩa vụ"…), English loanwords where a Vietnamese word is natural, typography against the card, missing or wrong diacritics, text unclear to a child, length over `max`. Do not change things for taste alone; do not "fix" the glossary terms – if a term sounds wrong, say so in `reason` and keep it.

Output: `docs/i18n/work/vi/naturalness-<batch>.json` – ONLY keys with remarks, keys exactly as in the blind file:
```json
{"<key>": {"verdict": "change", "proposed": "<text>", "reason": "short, in Vietnamese, English or Polish"}}
{"<key>": {"verdict": "change", "proposed": {"other": "<text>"}, "reason": "…"}}
```
- `proposed` = the full final text (a string for `text` entries, `{"other": "…"}` for `plural` entries) – the merge script takes it as is. Never other plural categories.
- Keep `{variables}` exactly; respect `max`; write NFC.
Validate the JSON with python3 (`python3 -m json.tool <file> >/dev/null`). Do not edit any other file.

Report (≤120 words, in Polish or English): keys reviewed, changes, recurring problems worth adding to the language card.
