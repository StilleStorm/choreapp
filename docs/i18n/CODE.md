# Teksty w kodzie – zasady dla programisty

Źródłem tekstów jest katalog `docs/i18n/source/*.json` (polski + kontekst) i `docs/i18n/translations/<kod>/`. Kod nie zawiera tekstów widocznych dla użytkownika.

## Skąd kod bierze teksty
- `packages/i18n/scripts/build.mjs` buduje słowniki do `packages/i18n/generated/` (poza gitem; uruchamia się samo przed `dev`, `build`, `test`, `typecheck`):
  - `app/<kod>.json` – aplikacja; `server/<kod>.json` – Worker (push, e-mail, strony prawne, etykiety); `catalog/<kod>.json` – nazwy naklejek, paczek, albumów; `tools/<kod>.json` – karta sklepu i mail do testerów;
  - `keys.ts` – typy: klucz → nazwy zmiennych.
- Polski tekst = `pl_suggested`, jeśli jest (zdanie przebudowane bez odmiany imienia), inaczej `pl`.
- Klucze z notą „zastąpić Intl…”, których nie ma w tłumaczeniach, nie trafiają do słowników: daty, dni tygodnia, „dziś/jutro/wczoraj”, liczby robi `Intl`.
- `node packages/i18n/scripts/keys.mjs <fragment ścieżki pliku albo prefiks klucza>` wypisuje klucze dla danego pliku.
- Rejestr języków: `packages/i18n/src/locales.ts`.

## Aplikacja (`apps/mobile`)
```ts
import { t, tMaybe, tHtml } from '#lib/i18n.svelte.js';
t('parent_today.title')                       // zwykły tekst
t('fmt.points', { count: n })                 // liczba mnoga: zawsze zmienna `count`
tMaybe(`err.${code}`)                         // klucz składany w biegu; undefined, gdy brak
{@html tHtml('parent_settings.delete_family_warning', { family_name })}   // tekst z <strong>; zmienne są escapowane
```
- `t()` czyta stan reaktywny. Wywołuj je tam, gdzie tekst jest używany (szablon, `$derived`, funkcja). **Nie trzymaj przetłumaczonych tekstów w stałych modułu** (`const TABS = [{ label: 'Dziś' }]` → trzymaj klucz: `{ label: 'parent_layout.tab_today' as const }` i wołaj `t(tab.label)`).
- Daty, liczby, listy: tylko funkcje z `#lib/format.js` (`longDate`, `dayMonth`, `weekdayShort`, `isoWeekdayShort`, `relativeDay`, `clockTime`, `dateTime`, `number`, `nameList`, `metaJoin`, `points`, `days`, `devices`). Żadnych własnych tablic miesięcy, `'pl-PL'`, `plural()`.
- Zdania składamy w słowniku, nie w kodzie: jeden klucz ze zmiennymi zamiast `'Masz ' + n + ' zadań'`. Nie doklejaj końcówek do zmiennych, nie odmieniaj imion, nie zgaduj płci ani „Mama/Tata” po imieniu.
- Separatory: lista imion przez `nameList()`, krótkie fakty w jednej linii przez `metaJoin()` (japoński ma inne znaki).
- Treści użytkownika (nazwy zadań, nagród, imiona) wyświetlamy bez zmian.
- Po polsku aplikacja ma wyglądać tak samo jak przed zmianą, poza zdaniami z `pl_suggested` i poprawionymi formami liczby mnogiej.
- Brakuje klucza dla tekstu? Nie wymyślaj tłumaczeń. Nowy tekst przechodzi przez `/teksty` (wpis w `source/` + wszystkie języki).

## Serwer (`apps/api`)
Powiadomienia, mail resetu i etykiety w języku odbiorcy (`member.locale`), strony prawne według `?lang=` lub `Accept-Language`. Błędy: aplikacja tłumaczy kod błędu (`err.<kod>`); tekst z API jest tylko rezerwą dla starych wersji aplikacji (po polsku).

## Kontrola
- `pnpm --filter @choreapp/i18n test` (`build.mjs --strict`): brakujące klucze, zmienne spoza źródła, formy liczby mnogiej.
- Uwagi działu redakcyjnego dla kodu: sekcje „Do etapu kodu” w `lang/<kod>.md` i `decisions.md`.
