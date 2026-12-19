# Przewodnik stylu (wszystkie języki)

## 1. Najważniejsza zasada: bez kalek
Tekst ma brzmieć tak, jak napisałby go **rodzic, dla którego to język ojczysty**, tworząc tę aplikację od zera. Tłumacz czyta polski, rozumie, co ma się wydarzyć na ekranie, i pisze to od nowa. Nie przenosimy:
- polskiej kolejności słów i budowy zdań,
- polskich zdrobnień tam, gdzie w danym języku brzmią infantylnie,
- polskich idiomów dosłownie („zebrać punkty”, „odhaczyć zadanie” → to, co mówi się w tym języku),
- polskiej interpunkcji i typografii (cudzysłowy, myślniki, spacje – według karty języka).

Znak końca zdania: pełne zdanie stojące jako akapit lub komunikat (np. `webview.update_webview`, `webview.open_failed`) kończy znak końca zdania danego języka – tak samo we wszystkich językach; przyciski, zakładki, etykiety, nagłówki i krótkie dymki – bez kropki (japoński: według karty `lang/ja.md`).

## 2. Odbiorcy i ton
- `who: child` – dziecko 5–12 lat: krótko, ciepło, konkretnie, z radością; forma „ty”; bez ironii i bez trudnych słów.
- `who: parent` – rodzic: uprzejmie i rzeczowo, forma przyjęta w aplikacjach w danym języku (zwykle „ty”/du/tu/tú; wyjątki w karcie języka).
- `who: both` – neutralnie, zrozumiale dla dziecka.
- `who: public` – sklep, strony prawne, maile: jak dobra marka w tym kraju; teksty prawne precyzyjnie (patrz ARBITER.md).
- Słownictwo: **nigdy** słowa o obowiązkach i pracach domowych (chores, duties, Pflichten, tâches ménagères, faccende, tareas del hogar…). Aplikacja mówi o misjach/zadaniach w zabawowym sensie.

## 3. Zmienne
- `{nazwa}` zostają dokładnie takie same, bez tłumaczenia i bez zmiany liczby. Można je przestawić w zdaniu.
- Imię (`{name}`, `{parent}`, `{child}`) stoi tak, żeby nie wymagało odmiany (mianownik lub pozycja neutralna, np. „Od: {parent}”).
- Listy imion skleja kod (Intl.ListFormat) – w tekście jest jedna zmienna.
- `{app_name}` = nazwa pod ikoną z `names.md`.

## 4. Liczba mnoga
- Wpis z `plural` wymaga form dla kategorii `Intl.PluralRules` danego języka (np. en: one/other; pl, uk, cs, sk, lt: one/few/many/other; fr: one/many/other). Brakujące kategorie = błąd.
- Gdy polski unika odmiany („{count} dni”), a w języku docelowym zdanie bez odmiany brzmi źle – można zrobić wpis z `plural` (redaktor dopisuje kategorie w source).

## 5. Długość
- `max` to limit miejsca w interfejsie (przycisk, zakładka, chip, etykieta). Przekroczenie = przeformułuj, nie skracaj słów kropką.
- Niemiecki, fiński i niderlandzki bywają o 30–40% dłuższe: szukaj krótszego naturalnego sformułowania.
- Tekst, który na ekranie się zawija, dostaje krótsze sformułowanie (decyzja Pjotera 19.12.2026). Tytuł ekranu z przyciskiem języka w nagłówku (logowanie, rejestracja, dołączanie): łacinka ≤ 17 znaków, cyrylica ≤ 16, japoński ≤ 9 znaków pełnej szerokości; tytuł może pominąć to, co wyjaśnia tekst pod nim, ale dwa różne ekrany nie mogą mieć tego samego tytułu. Plakietka stanu misji: cel ≤ 12 znaków.

## 6. Obietnice i fakty
- Nie dodawaj i nie odejmuj obietnic (bez reklam, bez śledzenia, dane, usuwanie). Treść z polskiego, słowa z języka docelowego.
- Liczby (25 motywów, 6 cyfr kodu) zostają.

## 7. Terminy
- Terminy z `glossary.json` są obowiązkowe. Jeśli termin brzmi w zdaniu źle, nie zmieniaj go po cichu – zgłoś w notatce (`note`), redaktor zdecyduje i zaktualizuje glosariusz.

## 8. Format wyniku tłumacza
`translations/<kod>/<plik>.json`: `{ "<klucz>": {"text": "…"} }` albo `{ "<klucz>": {"plural": {"one": "…", "other": "…"}} }`, opcjonalnie `"note"`. Te same klucze co w source, nic więcej, nic mniej. Wpisy z `"note": "PRZEBUDOWA: zastąpić Intl…"` (nazwy dni/miesięcy) pomijamy – zastąpi je Intl.
