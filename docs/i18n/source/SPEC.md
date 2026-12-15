# Format katalogu tekstów źródłowych (pl)

Cel: kompletna lista polskich tekstów widocznych dla użytkownika, z kontekstem dla tłumaczy. NIE zmieniamy kodu aplikacji; to tylko katalog (później posłuży do budowy messages/pl.json).

Każdy obszar to plik JSON `local-assets/i18n/source/<obszar>.json`: obiekt `{ "<klucz>": wpis }`, klucze w kolejności występowania.

Klucz: `<ekran_lub_moduł>.<krótki_opis>` snake_case po angielsku, np. `parent_today.empty_state_title`, `child_shop.buy_button`, `notify.task_approved_title`, `err.invalid_pin`. Unikalny w obrębie pliku; prefiks ekranu = nazwa trasy/komponentu.

Wpis:
```json
{
  "pl": "Zatwierdź {count} zadań",          // tekst; zmienne jako {nazwa}
  "plural": {"one": "…", "few": "…", "many": "…"},   // TYLKO gdy tekst zależy od liczby (zamiast "pl"); zmienna {count}
  "vars": {"count": "liczba zadań", "name": "imię dziecka"},   // opis każdej zmiennej
  "who": "parent" | "child" | "both" | "public",  // kto czyta
  "where": "Ekran Dziś rodzica, przycisk pod listą zgłoszeń",  // gdzie się pojawia, jak wygląda (przycisk, nagłówek, toast, pusty stan, etykieta pola, placeholder, dymek, powiadomienie push…)
  "where_en": "Parent's Today screen, button under the submitted list",  // to samo po angielsku, BEZ cytowania tekstu UI – dla recenzentów na ślepo w innych językach
  "max": 24,            // limit znaków jeśli UI go wymusza (przycisk, zakładka, chip, etykieta ikony); pomiń, gdy brak
  "file": "apps/mobile/src/routes/parent/+page.svelte:123",
  "note": "gra słów / ton / odmiana imienia — opcjonalnie"
}
```

Zasady:
- Zbieraj wszystko, co widzi użytkownik: etykiety, przyciski, nagłówki, puste stany, toasty, komunikaty błędów, placeholdery, aria-label/title, teksty w tablicach (nazwy dni, opcje selectów), teksty w powiadomieniach, mailach i stronach HTML.
- Tekst złożony w kodzie z kawałków (`'Masz ' + n + ' zadań'`, ternary, plural()) zapisz jako JEDNO zdanie ze zmiennymi, a wariant liczby mnogiej jako "plural". Jeśli kod odmienia imię (np. parentAccusative) lub łączy listę imion spójnikiem, zaznacz w "note": "PRZEBUDOWA: odmiana imienia" i zaproponuj zdanie z imieniem w mianowniku w polu "pl_suggested".
- Pomijaj: logi, teksty developerskie, nazwy klas CSS, klucze, adresy URL, treści użytkownika, testy.
- Nazwy własne (nazwa aplikacji „Zadania”) jako osobny klucz `app.name` tylko raz; w zdaniach użyj {app_name}.
- Identyczny tekst w kilku miejscach: osobne klucze, jeśli kontekst inny; jeden klucz z listą plików w "file" (oddzielone „; ”), jeśli to ten sam element.
- Na końcu policz wpisy i zgłoś pliki/miejsca wątpliwe.
