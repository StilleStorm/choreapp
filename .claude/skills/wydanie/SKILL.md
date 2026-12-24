---
name: wydanie
description: Wydanie nowej wersji Zadań – podbicie wersji, migracje i deploy API, APK na GitHub/R2, AAB do Google Play, maile i wiadomość do Studio Managera. Użyj, gdy Pjoter (albo Studio Manager w jego imieniu) mówi „wydaj”, „publikuj”, „tak” na wydanie, albo gdy trzeba sprawdzić, na którym kroku wydania jesteśmy.
---

# /wydanie – nowa wersja Zadań

Start tylko po „tak” Pjotera na to wydanie. Potem cały przebieg bez dopytywania o kroki (decyzja 22.12.2026). Jeśli klasyfikator trybu auto zablokuje krok produkcyjny, powiedz raz w czacie, dlaczego krok jest bezpieczny, i poproś o zgodę. Nie kończ na samym zablokowanym wywołaniu.

Ciężkie kroki (build APK/AAB, upload) zlecaj podagentowi i przekaż mu limity grzania z CLAUDE.md. Do rozmowy wraca krótki wynik.

## 0. Przed

- `scripts/sprawdz.sh` przechodzi, QA na Złomku (staging) zrobione, zrzuty w `local-assets/qa-<wersja>/`.
- `apps/mobile/android/app/build.gradle`: `versionCode` +1, `versionName`.
- `docs/release/<wersja>.md`: co użytkownik zobaczy inaczej, kolejność wydania, znane problemy.
- Notatki wydania w 18 językach przez `/teksty`: `docs/play/release-notes/<wersja>.json` (Play, limit 500 znaków) i `docs/play/release-notes/<wersja>-email/<język>.txt`.
- Gałąź i PR, scalenie na main.

## 1. Serwer (produkcja)

Migracje tylko dodają. Przed zastosowaniem przeczytaj nowe pliki w `apps/api/migrations/` i upewnij się, że nic nie usuwa ani nie nadpisuje danych użytkowników.

```bash
cd apps/api
npx wrangler d1 time-travel info choreapp          # zapisz bookmark w notatkach wydania
CI=1 npx wrangler d1 migrations apply choreapp --remote
pnpm db:seed:remote
pnpm deploy
```

Po deployu: liczba rodzin i członków się zgadza (`wrangler d1 execute choreapp --remote --command "select count(*) from family"`), `/privacy` odpowiada 200. API idzie przed aplikacją, bo stare aplikacje muszą działać z nowym serwerem.

## 2. APK (telefony dzieci, GitHub, R2)

```bash
scripts/release-apk.sh "<krótkie notatki po polsku>"      # APK do R2 + wiersz app_release
gh release create v<wersja> choreapp-<wersja>.apk --target main --title "<wersja>" --notes-file …
```

Link do pobrania ma odpowiadać 200. Potem mail do Pjotera (konektor Gmail): temat „Zadania <wersja> – nowa wersja”, link do strony wydania, bezpośredni link do APK i krótkie notatki.

## 3. Google Play (test zamknięty Alpha)

```bash
cd apps/mobile && pnpm aab
cp android/app/build/outputs/bundle/release/app-release.aab ~/Dev/ChoreApp/local-assets/builds/zadania-<wersja>.aab
cd ../.. && RELEASE_ONLY=1 python3 -I scripts/play-upload.py local-assets/builds/zadania-<wersja>.aab "<wersja>" docs/play/release-notes/<wersja>.json docs/play/screenshots
```

Najpierw `DRY_RUN=1`. Zatwierdzenie edycji wysyła ją do przeglądu Google. Stan przeglądu sprawdza agent `play-konsola` („Przegląd publikowanych zmian”). Co 30 min, przez `/loop` albo cron.

## 4. Po zatwierdzeniu przez Google

- Maile do testerów, osobno dla każdego języka listy: `EMAIL_LANG=<język> python3 -I scripts/tester-email.py <wersja> docs/play/release-notes/<wersja>-email/<język>.txt hello@stillestormstudio.com <adresy w BCC…>`. Adresy biorą się z list w Play Console i nigdzie ich nie zapisujemy (repo jest publiczne).
- Centrala: `centrala wyslij wydanie --wersja <wersja> --zmiany docs/release/<wersja>.md --co "<stan w Play, materiały, podziękowania: same imiona>"`. Grafiki albo filmik do `~/StudioManagement/kanaly/facebook-social/grafiki/zadania-<wersja>/` (wideo do `…/wideo/`).
- Zamknij sprawę Centrali, która zleciła wydanie, i usuń cron sprawdzający przegląd.

## 5. Sprzątanie

Usuń worktree scalonej gałęzi. APK z katalogu głównego repo można usunąć: kopia jest w wydaniu GitHub.
