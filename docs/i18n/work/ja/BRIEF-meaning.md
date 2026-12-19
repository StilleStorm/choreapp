# Fala 4 – japoński (ja): polecenie dla recenzenta znaczenia

Przeczytaj: `docs/i18n/STYLE.md`, `docs/i18n/lang/ja.md` (karta – wiążąca: pismo, para text/kana, liczniki, długość, ustalenia), `docs/i18n/work/ja/glossary-ja.json` (terminy ja – jeszcze nie w glossary.json), `docs/i18n/names.md` (japońska nazwa: propozycja na końcu pliku).

Wejście dla partii `<partia>`:
- `docs/i18n/work/ja/src-<partia>.json` – polskie źródło z kontekstem,
- `docs/i18n/work/ja/tr-<partia>.json` – wersja tłumacza (`text`/`plural` + `kana` dla who child/both),
- `docs/i18n/work/ja/naturalness-<partia>.json` – propozycje recenzenta naturalności (`proposed`, `proposed_kana`); jeśli istnieje `blind-<partia>-keymap.json`, klucze propozycji to neutralne id – przemapuj je przez ten plik.

Sprawdź KAŻDY klucz tłumacza: sens zgodny z pl (nic dodane, nic zgubione; obietnice dokładnie jak w pl), zmienne identyczne, plural = tylko `other`, terminy z glosariusza, `max` (reguła szerokości z karty), `kana` = to samo zdanie co `text`. Dla KAŻDEGO klucza z propozycją naturalności wydaj decyzję. Nie oceniaj stylu.

Wynik: `docs/i18n/work/ja/meaning-<partia>.json` (klucze PRAWDZIWE, nie neutralne id) – tylko klucze wymagające działania:
`{"<klucz>": {"decision": "use_naturalness" | "keep_translator" | "fix" | "dispute", "text": "<przy fix: tekst albo {\"other\": …}>", "kana": "<przy fix w wpisach child/both: zapis かな albo {\"other\": …}>", "reason": "krótko po polsku"}}`
- `use_naturalness`: propozycja OK znaczeniowo (skrypt weźmie `proposed` + `proposed_kana`); jeśli propozycja jest dobra, ale wymaga drobnej korekty (zmienna, termin, brak `proposed_kana`) – daj `fix` z pełną wersją końcową;
- `keep_translator`: propozycja zmienia sens, zostaje tłumacz;
- `fix`: błąd znaczenia/zmiennych/terminu/pisma – podaj wersję końcową (`text` i przy child/both `kana`);
- `dispute`: sensu nie da się pogodzić z naturalnością → arbiter (podaj `reason`, ewentualnie własną wersję w `text`/`kana`).
Sprawdź poprawność JSON. Nie zmieniaj innych plików.

Raport (≤120 słów, po polsku): liczby decyzji, typowe błędy, rzeczy do karty języka / do oryginału PL / do etapu kodu.
