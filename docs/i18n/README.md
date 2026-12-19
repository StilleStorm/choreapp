# Dział redakcyjny – wielojęzyczność aplikacji Zadania

Ten folder to pamięć działu. Po /clear albo w nowej sesji **zacznij tutaj**; nic z rozmów nie jest potrzebne.

Wejście do procesu: skill `/teksty` (`.claude/skills/teksty/SKILL.md`). Role: `.claude/agents/i18n-*.md`.

## Pliki
| Plik | Co to jest |
|---|---|
| `STYLE.md` | zasady pisania we wszystkich językach (bez kalek, ton, zmienne, liczba mnoga) |
| `lang/<kod>.md` | karta języka: forma zwracania się, typografia, kalki i słowa zakazane, źródła prawne |
| `glossary.json` | terminy aplikacji we wszystkich językach (obowiązkowe) |
| `names.md` | zatwierdzone nazwy aplikacji (tytuł w sklepie, nazwa pod ikoną) – nie tłumaczyć, kopiować |
| `ARBITER.md` | jak rozstrzygać spory recenzentów |
| `decisions.md` | dziennik rozstrzygnięć arbitra i ważnych decyzji redakcyjnych |
| `source/*.json` | polskie teksty źródłowe z kontekstem (format: `source/SPEC.md`) |
| `translations/<kod>/*.json` | gotowe tłumaczenia, ten sam podział na pliki i te same klucze co `source/` |
| `lang/ja-kanji.json` | listy kanji według klas (教育漢字, 常用漢字) do kontroli skryptem |
| `../../scripts/i18n_tools.py` | narzędzia redaktora: `split` (partie), `blind` (plik na ślepo), `merge` (scalenie przeglądów), `check` (kontrola) |
| `CODE.md` | zasady dla kodu: jak aplikacja i serwer korzystają ze słowników |
| `work/<kod>/` | robocze wyniki przeglądów (można usuwać po zamknięciu fali) |

Języki i fale (decyzja Pjotera 15.12.2026): pl (źródło); fala 1: en, de, uk, es, fr; fala 2: cs, sk, lt, nb, sv, da, fi; fala 3: it, pt, nl; fala 4 (18.12.2026): ja. Białoruski i rosyjski: nie.

## Proces (każdy nowy lub zmieniony tekst)
1. **Źródło (redaktor):** tekst polski ma wpis w `source/` z `who`, `where`, `max`, `vars`, `plural` (format SPEC.md). Zmiana pl = zmiana wpisu; klucze się nie zmieniają, tylko dodają.
2. **Tłumaczenie (`i18n-translator`):** dla każdego języka, od znaczenia, według STYLE + karty języka + glosariusza. Wynik w `translations/<kod>/`.
3. **Przegląd naturalności na ślepo (`i18n-naturalness-reviewer`):** dostaje TYLKO tekst docelowy + `who/where/max` (bez polskiego). Wynik: `work/<kod>/naturalness-<plik>.json`.
4. **Przegląd znaczenia (`i18n-meaning-reviewer`):** widzi pl, wersję tłumacza i propozycję recenzenta naturalności; wybiera lub zgłasza spór. Wynik: `work/<kod>/meaning-<plik>.json`. To druga i ostatnia runda.
5. **Arbiter (`i18n-arbiter`):** tylko klucze ze sporem; według `ARBITER.md`; dopisuje `decisions.md`.
6. **Scalenie (redaktor):** wersja końcowa trafia do `translations/<kod>/`; glosariusz i karta języka dostają nowe ustalenia.
7. **Kontrola:** komplet kluczy, te same zmienne, wszystkie formy liczby mnogiej wymagane przez język, `max`, brak słów zakazanych, terminy z glosariusza. (Dziś ręcznie/skryptem jednorazowym; skrypt `i18n-check` i lint dochodzą na etapie kodu.)

Tryby:
- **mała zmiana** (do ~20 kluczy): jeden tłumacz na wszystkie języki naraz, po jednym recenzencie naturalności na falę, jeden recenzent znaczenia, arbiter tylko przy sporze;
- **fala / duża zmiana:** tłumacz, recenzent naturalności i recenzent znaczenia osobno dla każdego języka (duże pliki dzielone na partie).

Nazwy naklejek, awatarów, ramek, albumów i paczek (`source/catalog.json`) przechodzą tę samą ścieżkę; to krótkie nazwy, często z grą słów – tłumacz może zastąpić grę słów inną, naturalną w danym języku.

## Japoński – dwa zapisy
Wpisy `who: child` / `both` (oraz `task_icon.*`) mają w `translations/ja/` dwa pola: `text` (zapis 漢字, tylko kanji szkoły podstawowej) i `kana` (zapis かな ze spacjami między frazami) – to samo zdanie, słowo w słowo. Aplikacja da dziecku trzy tryby pisma: かな, 漢字＋ふりがな (furigana generowana w kodzie z pary), 漢字; rodzic zawsze widzi `text`. Szczegóły i reguła długości: `lang/ja.md`. Recenzent zmieniający taki wpis podaje oba zapisy (`proposed` + `proposed_kana`; `text` + `kana`). Polecenia dla ról w tej fali: `work/ja/BRIEF-*.md`.

## Zasady nadrzędne
- Polski jest źródłem prawdy co do **treści i obietnic**; język docelowy decyduje o **formie**.
- Nie tłumaczymy treści użytkowników (nazwy zadań, nagród, imiona).
- Nazwa aplikacji tylko z `names.md`.
- Każde odstępstwo od glosariusza = wpis w `decisions.md` i aktualizacja glosariusza, nie cicha zmiana.
