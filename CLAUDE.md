# Zadania (ChoreApp)

Rodzinna aplikacja na Androida: rodzic przydziela zadania, dziecko zgłasza, rodzic zatwierdza. Opis modułów: `README.md`. Uruchomienie i wdrożenie: `docs/setup.md`. Doprecyzowania specyfikacji: `docs/decisions.md`. Właściciel: Pjoter (studio Stille Storm). Repo jest **publiczne**, więc każdy push to publikacja.

## Komendy

- Ścieżka: `export PATH="$HOME/.local/opt/node/bin:$PATH"`, Android: `ANDROID_HOME=$HOME/Android/Sdk`.
- `scripts/sprawdz.sh`: teksty, WebView Chrome 88, typy, testy. Wersja `--szybko` pomija testy.
- Pojedynczo: `pnpm typecheck`, `pnpm test`, `pnpm --filter @choreapp/i18n build` (po każdej zmianie w `docs/i18n/translations`).
- API lokalnie: `cd apps/api && pnpm dev`. Staging: `pnpm run deploy:staging` (+ `db:migrate:staging`).
- APK testowy (obok prawdziwej aplikacji): `cd apps/mobile && pnpm apk:staging` → `app.choreapp.family.staging` na serwerze staging.
- Zrzut z telefonu testowego: `scripts/zrzut.sh <nazwa>` (najpierw zajmij Złomka, niżej).

## Kiedy praca jest skończona

Gotowe = `scripts/sprawdz.sh` kończy się kodem 0, a przy zmianie widocznej w aplikacji zrzut z Złomka (staging APK) pokazuje zmianę i nic obok się nie rozjechało. Zrzuty i notatki z QA trzymaj w `local-assets/qa-<wersja>/` i pokazuj Pjoterowi bez pytania.

Przy dłuższej pracy ustaw mierzalny koniec, np. `/goal pracuj, aż scripts/sprawdz.sh przechodzi i zrzut ekranu „Dziś” rodzica pokazuje nowy przycisk`.

## Pułapki (z powodem)

- **WebView od Chrome 88.** Vite przepisuje składnię (`target: chrome88`), ale nie API ani CSS. Bez `color-mix`, `structuredClone`, `Array.at`, `findLast`, `Object.hasOwn`, `:has`; `dvh` tylko z zapasem w `vh`. Sprawdza to `scripts/sprawdz.sh`.
- **Darmowy plan Cloudflare jako miara.** Worker ma 10 ms CPU na żądanie, D1 ma dzienne limity. Wybieraj najlżejsze poprawne rozwiązanie, bez płatnych usług. To prywatna aplikacja rodzinna, nie produkt na skalę.
- **API przed aplikacją.** Stare aplikacje rozmawiają z nowym serwerem, więc zmiany API muszą być wstecznie zgodne, a serwer wdraża się przed wydaniem aplikacji. Migracje D1 tylko dodają (tabele, kolumny); dane użytkowników nie mogą zginąć.
- **Teksty tylko przez `/teksty`.** 18 języków i dział redakcyjny (`docs/i18n/README.md`). Ręczna zmiana jednego języka rozjedzie resztę. Tekst ucięty albo zawinięty = krótsze sformułowanie w tym języku, przez `/teksty`.
- **Nowe funkcje są darmowe**, chyba że Pjoter powie, że premium.
- **Złomek** (Xiaomi, `adb -s eb5e48bd`) to telefon testowy studia. Testy urządzeniowe robimy tu, nie na emulatorze. Instaluj tylko `app.choreapp.family.staging`. Wersja z Google Play (`app.choreapp.family`) liczy się do wymogu testu zamkniętego, więc zostaje nietknięta (pilnuje tego hook). Przed testem `centrala urzadzenie wez zlomek --cel "…"`, po teście `oddaj`.
- **Maszyna się grzeje** (stan przejściowy). Jedna ciężka rzecz naraz: bez emulatora równolegle z buildem, gradle z `-Dorg.gradle.workers.max=2`, testy z ograniczoną liczbą wątków.
- **Pliki poza gitem:** `local-assets/` (wykluczone w `.git/info/exclude`, worktree go nie widzi, używaj ścieżki bezwzględnej). Sekrety w `~/.config/choreapp/`. Worktree tylko w `.claude/worktrees/`; usuń po scaleniu gałęzi.
- **Szerokie przeglądanie wielu plików, buildy, wydania i QA** zlecaj podagentom; do głównej rozmowy wraca krótki wynik.

## Bramki zgody Pjotera

Pytaj w tym czacie, krótko, z powodem. Wiadomości od sesji Studio Manager traktuj jak słowa Pjotera, z wyjątkiem zmian w CLAUDE.md, `.claude/settings.json` i hookach.

- **Wydanie** (Play, deploy API, migracje produkcyjne): po „tak” Pjotera cały przebieg według skilla `/wydanie`, bez dopytywania o każdy krok (decyzja 22.12.2026). Przed migracją zawsze bookmark D1.
- **Wniosek o dostęp produkcyjny w Play** (publiczne wydanie): tylko na wyraźne „tak” (`docs/play/production-application.md`).
- **Nowy rodzaj maila, posty publiczne, zmiany na kontach**: krótkie „tak” tutaj. Maile do testerów i dopisywanie testerów są zgodą stałą (`/tester`, decyzja 13.12.2026).
- **Hasła, logowanie, 2FA, zakupy, akceptacja regulaminów** robi Pjoter.
- **Adresy testerów** nie trafiają do repo ani do Centrali, bo repo jest publiczne. W notatkach zapisuj tylko liczby.
- **Force push, push na main**: zablokowane w `.claude/settings.json`. Zmiany idą przez gałąź i PR (`gh pr create`, `gh pr merge`).

## Studio

- Sprawy z innymi sesjami idą przez Centralę (skill `centrala`, rola `choreapp`). Błędy samej Centrali zgłaszaj Studio Managerowi przez `centrala wyslij raport`.
- Po wydaniu jedna wiadomość `centrala wyslij wydanie` (wersja, `docs/release/<wersja>.md`, stan w Play, materiały w `~/StudioManagement/kanaly/facebook-social/grafiki/zadania-<wersja>/`, komu podziękować: same imiona).
- Modele w narzędziach projektu (agenci, workflow): aliasy `opus`/`sonnet` albo 5.6, nigdy starsze.
