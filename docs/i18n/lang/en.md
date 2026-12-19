# English (en) – karta języka

Status: **stable** (pilotaż 15.12.2026 zakończony).

## Wariant i rynek
- Pisownia **amerykańska** (color, favorite, center), bo en-US to domyślna karta sklepu. en-GB dostaje ten sam tekst; różnice tylko tam, gdzie razi (do ustalenia po pilotażu).
- Nazwa aplikacji (od 19.12.2026): **„Missionaut”** (pod ikoną, `{app_name}`, 10 znaków), w sklepie „Missionaut: Stickers & Rewards” (names.md; dwukropek, bo z „–” wychodzi 31 znaków). Poprzednia nazwa „I Did It!” kolidowała w Google Play.
- `{app_name}` w zdaniu: sama nazwa, bez cudzysłowu i bez „the”; może zaczynać i kończyć zdanie oraz stać jako przydawka („a Missionaut account”, „the Missionaut developer”); dopełniacz „Missionaut’s” tylko gdy nie da się inaczej. Nie dzielić i nie zmieniać wielkości liter (nie „MissionAut”, nie „Mission-aut”); nie używać „missionaut” jako rzeczownika pospolitego o dziecku. Cudzysłów tylko dla przycisku dziecka “I did it!”, który zostaje i nie jest już nazwą aplikacji.

## Forma zwracania się
- do dziecka: „you”, krótkie zdania, ciepło, wykrzykniki z umiarem; czasowniki w trybie rozkazującym są OK („Tap to open your pack!”).
- do rodzica: „you”, rzeczowo i przyjaźnie, jak w dobrych aplikacjach rodzinnych (bez korporacyjnego „Please be advised”).

## Typografia
- Przyciski i zakładki: **Sentence case** („Add mission”, nie „Add Mission”). Tytuł w sklepie: Title Case (names.md).
- Cudzysłowy “ ” i apostrof ’ w tekstach dłuższych; w krótkich etykietach bez cudzysłowów.
- Myślnik: em dash bez spacji (—) w zdaniach; w tytułach „–” tak jak names.md.
- Daty i liczby wyłącznie przez Intl (en-US).

## Liczba mnoga
- Intl.PluralRules('en'): one, other.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Collect points” jako dosłowne „zbierz punkty” w każdym zdaniu | „Earn points” |
| „Do the task” | „Finish your mission” / „Complete a mission” |
| „Tick off” (odhaczyć) | „Mark as done” / „I did it!” |
| „You have no tasks” (sucho) | „Nothing for today — enjoy!” (gdy kontekst pozwala) |
| polskie zdrobnienia („sklepik”, „naklejeczka”) | po prostu „shop”, „sticker” |
| „Family” w każdym zdaniu jak pl „rodzina” | tylko tam, gdzie niesie sens |

| „menu” (lista szablonów) | „Missions” (zakładka) |
| „… by itself” / „itself” w szyku polskim | „updates itself”, przebudować zdanie |
| rzeczowniki odczasownikowe („their handover”, „the maker of”) | czasownik („when you hand it over”) |
| przycisk bez rodzajnika („Download for kid’s phone”) | „Download for your kid’s phone” |
| „Private” (licencja) | „Proprietary” |
| „family name” (= nazwisko!) | „the family’s name” / „last name” |

## Słowa zakazane
chore(s), duty/duties, housework, homework (w znaczeniu zadań w aplikacji), task jako główny termin (glossary: mission).

## Ustalenia
- Nazwy w katalogu: albumy, paczki, ramki – Title Case; naklejki – sentence case (wyjątek: rasy/imiona własne). Słowa, których dziecko nie zna (Domovoi, Hamsa, Moai) – krótka glosa w nazwie.
- „Zalicz” (po terminie) = Accept; „Zatwierdź” = Approve – rozróżnienie celowe.
- „Zrobiłem/Zrobiłam” = „I did it!” – w en jedna forma.
- Przycisk powitalny dziecka: „I have a parent’s code” – instrukcje cytują dokładnie ten tekst.
- Przykład kwot: 10 zł ≈ $3.
- Karta sklepu: jeden tekst dla en-US i en-GB, więc unikamy słów z różną pisownią (Mom/Mum, color/colour) – pisać neutralnie („two places”). Osobny wariant en-GB dopiero przy realnej potrzebie.
- Sklep i paczki w karcie sklepu: zawsze z dopowiedzeniem „za punkty, nigdy za pieniądze”; paczki to nagroda za serię (nie zakup).
- Do dziecka „grown-up”, nie „adult”; skrót punktów „pts”; Sign in / Sign out.

## Przykłady z aplikacji (dobre)
- „Fun family missions: kids earn points, collect stickers & pick rewards. No ads.” (sklep)
- „No internet. “I did it!” will be saved on this phone and sent later.”

## Źródła prawne
- GDPR (EUR-Lex, EN): https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679
- ICO (UK, dzieci i dane): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/
- Google Play – Families policy (EN): https://support.google.com/googleplay/android-developer/answer/9893335
- COPPA (US, terminologia): https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa
