# Fala 4 – japoński (ja): polecenie dla tłumacza partii

Język: japoński (ja). Karta języka `docs/i18n/lang/ja.md` jest OBOWIĄZKOWA w całości (pismo, para text/kana, liczniki, długość, zmienne, zakazane słowa, ustalenia). Glosariusz japoński: `docs/i18n/work/ja/glossary-ja.json` (jeszcze nie scalony do glossary.json – czytaj ten plik; pola `t`, `kana`, `child`, `avoid`, `note`). Nazwa aplikacji (propozycja): `app.name` = 「できた！」, `store.title` = 「できた！ミッションとシール」; w zdaniach zawsze `{app_name}` według karty.

Wejście: `docs/i18n/work/ja/src-<partia>.json` (polskie źródło z kontekstem; wpisy do pominięcia są już usunięte).
Wyjście: `docs/i18n/work/ja/tr-<partia>.json` – te same klucze, w tej samej kolejności.

Format (karta, sekcja „Format dla tłumaczy”):
- who child / both: `{"text": "<漢字, tylko 教育漢字>", "kana": "<かな, wakachigaki>"}`; plural: `{"plural": {"other": "…"}, "kana": {"other": "…"}}`; `kana` pomijasz tylko, gdy byłoby identyczne z `text`.
- who parent / public: `{"text": "…"}` albo `{"plural": {"other": "…"}}`, bez `kana`.
- opcjonalnie `"note"` (po polsku, krótko) – wątpliwość, prośba o podniesienie `max`, niejasne źródło.

Pisz od znaczenia: tak, jak napisałby to japoński rodzic tworzący tę aplikację; bez kalek z polskiego i angielskiego. Możesz podejrzeć `docs/i18n/translations/en/<plik>.json`, żeby zrozumieć intencję, ale nie tłumacz z angielskiego.
Spójność z innymi partiami (pisanymi równolegle): trzymaj się dosłownie sekcji „Ustalenia” i tabeli liczników z karty oraz terminów glosariusza. Gdy tekst cytuje nazwę przycisku/zakładki z innej partii, użyj terminu z glosariusza/karty i dodaj `note`: „cytuje <klucz>”.

Kontrola przed oddaniem (napraw wszystko, co dotyczy Twojej partii; jeśli `max` jest naprawdę nie do spełnienia, zostaw najkrótszą naturalną wersję i dodaj `note`):
`python3 scripts/i18n_tools.py check ja tr | grep -F '[<partia>]'`
Skrypt sprawdza: komplet kluczy, zmienne, plural = tylko `other`, szerokość W ≤ max/2 w obu zapisach, kanji spoza 教育漢字 (child/both) i 常用漢字 (parent/public), brak kanji w `kana` (wyjątek od 19.12.2026: tylko 日 po zmiennej; po stałej cyfrze kana), czy `kana` to to samo zdanie co `text`, słowa zakazane.

Nie zmieniaj żadnych innych plików. Nie commituj. Raport (≤120 słów, po polsku): liczba wpisów, liczba notatek, wynik kontroli, propozycje do karty/glosariusza.
