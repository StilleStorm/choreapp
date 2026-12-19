# Polecenie dla tłumacza – „co nowego” 1.0.28 (mała zmiana, teksty jednorazowe)

Repo: /home/stillestorm/Dev/ChoreApp. To NIE są klucze aplikacji: nic nie zapisuj w `docs/i18n/translations/` ani `docs/i18n/source/`. Żadnych commitów.

Przeczytaj: `docs/i18n/STYLE.md`, `docs/i18n/names.md`, kartę każdego swojego języka `docs/i18n/lang/<kod>.md` (forma zwracania się, typografia, cudzysłowy, nazwa aplikacji w zdaniu, kropki w punktach list, słowa zakazane), w `docs/i18n/glossary.json` tylko potrzebne terminy (`family`, `parent`, `child`, `profile`) i `_forbidden`. Dla tonu e-maila: klucze `tester_email.*` w `docs/i18n/translations/<kod>/api.json`.

Źródło: `docs/i18n/work/release-notes-1.0.28/src.json` (zatwierdzony polski + `where_en`). Tło: `FACTS.md` w tym samym folderze – wolno pisać tylko o tych faktach; żadnych dodatkowych obietnic, ani słowa o powiadomieniach.

Dla każdego języka napisz od znaczenia (nie kalkuj polskiej składni; ścieżkę „rodzic – … → …, dziecko – … → …” możesz zbudować inaczej, jeśli w języku brzmi to naturalniej, ale informacja zostaje: rodzic zmienia w ustawieniach, dziecko w profilu):
- `play` – notatka wydania Google Play; twardy limit 500 znaków, cel < 300; zwykły tekst, znaki nowej linii dozwolone, bez markdownu. Czyta rodzic.
- `email_1`, `email_2`, `email_3` – pozycje listy „co nowego” w e-mailu do rodzin testujących (zwrot jak w `tester_email.*` danego języka). Jedna linia każda, bez znaku wypunktowania; kropka końcowa według karty języka, spójnie we wszystkich trzech.
- Klucze `play_ja_extra` i `email_ja_script` dotyczą WYŁĄCZNIE japońskiego: w `ja` treść `play_ja_extra` wpleć jako zdanie w `play` (bez osobnego klucza), a `email_ja_script` daj jako czwartą pozycję `email_4`. W pozostałych językach ich nie ma i nie wolno wspominać o sposobach zapisu.
- Japoński: czytelnik to rodzic → zapis standardowy, tylko pole `text` (bez `kana`); grzecznie (です・ます), jak `tester_email.*` w ja. Nazwy trybów dokładnie: かな, 漢字＋ふりがな, 漢字; nagłówek dokładnie 「どの文字で読む？」.

Etykiety aplikacji cytuj DOKŁADNIE z `labels.json` (ten folder): `lang.title` = wiersz wyboru języka; `parent_settings.title` = ekran ustawień rodzica (uwaga: w de, nb, sv, da, it, nl zakładka na dolnym pasku rodzica nazywa się inaczej – `parent_layout.tab_settings`; jeśli podajesz ścieżkę do stuknięcia, użyj nazwy zakładki, bo to ją rodzic widzi na pasku, a jeśli piszesz ogólnie „w ustawieniach”, użyj słowa z tytułu ekranu); `child_layout.tab_profile` = zakładka profilu dziecka. Jeśli etykieta musiałaby być odmieniona, zbuduj zdanie tak, żeby stała w formie podstawowej.
Nazwa aplikacji: najprościej jej nie wymieniać („aplikacja”); jeśli wymieniasz – `app_name` z `labels.json` według reguł karty języka dla nazwy w zdaniu.
Polskie „rodziny dwu- i wielojęzyczne / w domu mówicie w dwóch językach lub więcej” – oddaj tak, jak mówi się o tym w danym języku. „Poza tym bez zmian” zostaje we wszystkich językach (uczciwa informacja: reszta aplikacji się nie zmieniła).

Wynik: `docs/i18n/work/release-notes-1.0.28/tr-<kod>.json` dla każdego języka osobno: `{ "play": {"text": "…"}, "email_1": {"text": "…"}, "email_2": {…}, "email_3": {…} }` (+ `email_4` w ja), opcjonalnie `"note"` przy kluczu. Poprawny JSON, UTF-8. Sprawdź pythonem `len()` każdego `play` (≤ 500, cel < 300) i wypisz długości w raporcie. Raport ≤120 słów.
