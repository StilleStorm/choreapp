# Fala 5 – wietnamski (vi): polecenie dla recenzenta znaczenia

Przeczytaj: `docs/i18n/STYLE.md`, `docs/i18n/lang/vi.md` (karta – wiążąca: zaimki, liczba mnoga tylko `other`, długość, słowa zakazane, „Ustalenia”), `docs/i18n/glossary.json` (pola `vi`, `vi_avoid`, `note_vi`), `docs/i18n/work/vi/names-proposal.md` (nazwa – propozycja: „Xong rồi!” / „Xong rồi! Nhiệm vụ & hình dán”, w zdaniach `{app_name}`).

Wejście dla partii `<partia>`:
- `docs/i18n/work/vi/src-<partia>.json` – polskie źródło z kontekstem,
- `docs/i18n/work/vi/tr-<partia>.json` – wersja tłumacza (`text` albo `plural: {"other": …}`, opcjonalnie `note`),
- `docs/i18n/work/vi/naturalness-<partia>.json` – propozycje recenzenta naturalności (`proposed`, `reason`); jeśli istnieje `blind-<partia>-keymap.json`, klucze propozycji to neutralne id – przemapuj je przez ten plik (`{"k0001": "<prawdziwy klucz>"}`).

Sprawdź KAŻDY klucz tłumacza: sens zgodny z pl (nic dodane, nic zgubione; obietnice dokładnie jak w pl – reklamy, śledzenie, dane, usuwanie), zmienne identyczne, plural = tylko `other`, terminy z glosariusza, `max` (znaki; zmienna = 2), cytaty przycisków/zakładek zgodne z „Ustaleniami” karty co do znaku, zaimki zgodne z kartą (do dziecka nie „con/em/bé”; tekst rodzica o dziecku: „con”). Dla KAŻDEGO klucza z propozycją naturalności wydaj decyzję. Nie oceniaj stylu.

Wynik: `docs/i18n/work/vi/meaning-<partia>.json` (klucze PRAWDZIWE, nie neutralne id) – tylko klucze wymagające działania:
```json
{"<klucz>": {"decision": "use_naturalness", "reason": "…"}}
{"<klucz>": {"decision": "keep_translator", "reason": "…"}}
{"<klucz>": {"decision": "fix", "text": "<wersja końcowa>", "reason": "…"}}
{"<klucz>": {"decision": "fix", "text": {"other": "<wersja końcowa>"}, "reason": "…"}}
{"<klucz>": {"decision": "dispute", "text": "<opcjonalnie własna wersja>", "reason": "…"}}
```
- `use_naturalness`: propozycja OK znaczeniowo (skrypt weźmie `proposed` recenzenta naturalności); jeśli propozycja jest dobra, ale wymaga drobnej korekty (zmienna, termin, cytat przycisku, `max`) – daj `fix` z pełną wersją końcową;
- `keep_translator`: propozycja zmienia sens, zostaje tłumacz;
- `fix`: błąd znaczenia/zmiennych/terminu/zaimka/cytatu – pole `text` z pełną wersją końcową (napis albo `{"other": …}` dla wpisów z `plural`); bez `text` skrypt zostawi tłumacza;
- `dispute`: sensu nie da się pogodzić z naturalnością → arbiter (podaj `reason`, ewentualnie własną wersję w `text`).
Klucz pominięty w Twoim pliku = zostaje wersja tłumacza (propozycja naturalności bez decyzji jest liczona jako „bez odpowiedzi” – dlatego decyzja przy KAŻDEJ propozycji). Sprawdź poprawność JSON (`python3 -m json.tool <plik> >/dev/null`). Nie zmieniaj innych plików.

Raport (≤120 słów, po polsku): liczby decyzji, typowe błędy, rzeczy do karty języka / do oryginału PL / do etapu kodu.
