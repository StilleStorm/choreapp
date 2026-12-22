# Wniosek o dostęp do produkcji w Google Play – szkic odpowiedzi

Stan na 22.12.2026, odczyt z Play Console:
- 12 z 12 testerów dołączyło do testu, test trwa 2 z 14 dni;
- 14 dni minie około 3.01.2027, jeśli liczba testerów nie spadnie poniżej 12;
- przycisk wniosku jest jeszcze nieaktywny.

Pytania pochodzą ze strony pomocy Google support.google.com/googleplay/android-developer/answer/14151465. Odpowiadamy po angielsku. Konsola przyjmuje każdy język, ale recenzenci czytają po angielsku. Fragmenty w nawiasach kwadratowych uzupełniamy w dniu wysłania.

**Ryzyko:** dziś jest dokładnie 12 testerów. Jeśli ktoś zrezygnuje, licznik dni może się wyzerować. Warto mieć zapas 2–3 osób, które naprawdę zainstalują aplikację (zgłoszenia ze strony, wymiany testów).

## 1. Test zamknięty

**Jak łatwo było znaleźć testerów:** wybrać opcję „trochę trudno” (moderately difficult), jeśli Google pyta skalą.

**Zaangażowanie testerów:**
> Testers are parents (and their children on their own phones) from Poland, Czechia, other EU countries and Vietnam. They used the full loop the app is built for: the parent creates missions and rewards, the child reports a mission as done on their own phone, the parent approves it, the child earns points, opens sticker packs, collects albums, saves in the piggy bank and buys rewards in the family shop. In 1.0.30 children also started using the sticker notebook (drawing, stamps, typed text). Usage matched real use: daily missions on weekdays, more activity in the afternoon and at weekends. The differences: some testers had one child only, so we tested multi-child cases (shared missions, siblings) ourselves on a test family; a few testers tried the app on a single phone using the parent/child switch.

**Podsumowanie uwag testerów i sposób zbierania:**
> Feedback came by e-mail to our support address (linked in the app and in every tester e-mail), through the sign-up form on our website and in direct messages. Each release e-mail asked for feedback. Main points and what we did:
> - No "add a child" button on the Kids tab → added (1.0.29).
> - Password could not be shown while typing → eye button (1.0.29), and the keyboard "Next" key now skips it (1.0.30).
> - "A mission cannot be edited after it is assigned" → the edit path existed but was hard to find; added an "Assigned" section with "Change" on the mission page (1.0.29).
> - Assigning the same mission twice gave a child a duplicate → children who already have it are no longer pre-selected and a warning is shown (1.0.30).
> - Children found the sticker album "dry" → albums redesigned as books on a shelf; children asked for a goal → piggy bank with a sticker goal; children asked for a place to use stickers → sticker notebook with drawing (1.0.30).
> - Streaks broke when a child reported late in the evening → late reports until 5:00 next morning can still be approved.
> - Testers abroad wanted their language → the app now speaks 18 languages.

## 2. Aplikacja

**Grupa docelowa:**
> Families with children aged about 6–12. The parent (an adult account with e-mail and password) creates the family, missions (chores, homework-like routines, reading) and rewards. Children use a separate child profile on their own phone or tablet, signed in by a QR code or one-time code from the parent, with no e-mail, no password, no chat and no public content. The app is designed under the Families policy: no ads, no third-party analytics, no in-app purchases, no external links for children.

**Wartość dla użytkowników:**
> It turns everyday chores into a game the whole family can follow: children see their missions for today, report them done and get points, stickers and rewards their parents chose; parents get one place to plan, check and praise, without nagging. Streaks, a piggy bank goal and a sticker notebook keep children motivated over weeks, not days.

**Szacowana liczba instalacji w pierwszym roku:** wybrać najniższy sensowny przedział, np. 0–10 000. Odpowiedź nie jest publiczna, a mały szacunek jest uczciwy, bo nie mamy budżetu na reklamę.

## 3. Gotowość do produkcji

**Co zmieniło się po teście zamkniętym:** odpowiedź jak w punkcie „Podsumowanie uwag”, w skrócie: ponad 20 wydań od 1.0.10 do 1.0.30, w tym 18 języków i notesik.

**Dlaczego aplikacja jest gotowa:**
> The core loop has been used daily by real families for over a month without data loss; each release is tested on a physical low-end Android phone and on emulators with old WebView versions, with automated tests for the server and app logic. Accounts and data can be deleted in the app and on the web, the privacy policy is available in all 18 languages, and the Data safety form and Families declarations are complete. We release small updates often and answer feedback within days.

## Przed wysłaniem do sprawdzenia
- Policzyć wydania i daty, czy „ponad miesiąc” jest prawdą w dniu wysłania. Zamknięty test działa od 25.11.2026.
- Sprawdzić kraje produkcyjne. Wietnam bez kroków prawnych z `local-assets/wietnam-produkcja/` raczej zostawić tylko w teście.
- Wniosek wysyła Pjoter albo ja po jego „tak”, bo produkcja oznacza publiczną aplikację.
