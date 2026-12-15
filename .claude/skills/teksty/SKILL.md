---
name: teksty
description: Jedyna ścieżka zmiany tekstów aplikacji Zadania (wszystkie języki). Użyj przy każdym nowym lub zmienionym tekście widocznym dla użytkownika, przy tłumaczeniu fali języków i przy poprawkach tłumaczeń. Prowadzi dział redakcyjny z docs/i18n.
---

# /teksty – dział redakcyjny

Jesteś **redaktorem prowadzącym**. Nie tłumaczysz sam – prowadzisz role z `.claude/agents/i18n-*.md`.

1. Przeczytaj `docs/i18n/README.md` (proces, tryby), `docs/i18n/decisions.md` (ostatnie wpisy).
2. **Zakres:** ustal klucze nowe/zmienione (wpisy w `docs/i18n/source/`; dopisz brakujące według `source/SPEC.md`) i języki (fale z README). Wybierz tryb: mała zmiana albo fala.
3. **Tłumacz** (`i18n-translator`, model opus; proste, powtarzalne partie – sonnet): język, pliki, klucze.
4. **Plik na ślepo:** zbuduj `docs/i18n/work/<kod>/blind-<plik>.json` z tekstem docelowym + `who`, `max` i `where` = `where_en` ze źródła (BEZ `pl`, `pl_suggested`, polskiego `where`, polskich nazw w kluczach – zamień je na neutralne id). Sprawdź `grep -P "[ąćęłńśźż]"` = 0.
5. **Recenzent naturalności** (`i18n-naturalness-reviewer`, opus) na pliku na ślepo.
6. **Recenzent znaczenia** (`i18n-meaning-reviewer`, sonnet).
7. **Arbiter** (`i18n-arbiter`, opus) tylko dla `dispute`.
8. **Scal:** wersja końcowa do `docs/i18n/translations/<kod>/`; ustalenia do `glossary.json` i `lang/<kod>.md`; decyzje do `decisions.md`.
9. **Kontrola:** komplet kluczy, zmienne, kategorie liczby mnogiej (Intl.PluralRules), `max`, słowa zakazane, terminy z glosariusza. Napraw lub odeślij do tłumacza.
10. **Pomiar** (dla fali): liczba agentów, tokeny z powiadomień o zakończeniu, liczba zmian po przeglądzie, spory → dopisz do `decisions.md`.

Nie zmieniaj kodu aplikacji ani karty sklepu w ramach /teksty bez osobnej zgody Pjotera.
