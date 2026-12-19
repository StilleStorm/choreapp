# Nederlands (nl) – karta języka

Status: **stable** (fala 3, 2026-12-15).

## Wariant i rynek
- **Jeden tekst dla Holandii i Flandrii (Belgia)** (nl; karta sklepu nl-NL, w Belgii ten sam tekst). Norma wspólna: **Nederlandse Taalunie** (instytucja obu krajów) – pisownia według Woordenlijst (Groene Boekje, woordenlijst.org), porady językowe Taaladvies.net. To standaard­nederlands, bez regionalizmów z obu stron.
- Unikamy słów, które różnią się między NL i BE, gdy istnieje słowo wspólne:
  - „mobieltje” (NL) / „gsm” (BE) → **„telefoon”**,
  - „plaatje” (NL, obrazek do kolekcji) / „prentje” (BE) → **„sticker”** (wszędzie),
  - „lijst” (NL, ramka) / „kader” (BE) → **„rand”** (ramka awatara),
  - „lekker bezig!” (typowo holenderskie) / „goed gedaan, zeg” (flamandzkie „zeg”) → **„Goed bezig!”**, „Super!”, „Knap gedaan!”,
  - flamandzkie „plezant”, „goesting”, „ambetant”, „ge/gij” i holenderskie „hartstikke”, „gaaf”, „joh” → nigdy; zamiast tego „leuk”, „zin hebben”, „vervelend”, „heel”,
  - klasy szkolne („groep 5” NL / „derde leerjaar” BE) → wiekiem („kinderen van 8”),
  - kwoty: „€ 2,50” (NL) / „2,50 €” (BE) → wyłącznie przez Intl.NumberFormat albo słownie „2,50 euro”; w tekstach i sklepie najlepiej **bez kwot** („echt geld”).
  - „Zwarte Piet” – nigdy (sporna postać); Sinterklaas i Kerstman są wspólne dla NL i BE, w katalogu raczej opisowo („cadeautje”, „kerstmuts”).
- Słowa wspólne potwierdzone: „mama/papa” (nie „mamma/pappa”), „zakgeld”, „snoep”, „pakje” (Panini: „pakjes” w NL i w BE), „sticker”, „winkel”, „beloning”.
- Daty, liczby, dni tygodnia i miesiące wyłącznie przez Intl (nl-NL: 1.000,5; 15-12-2026; nl-BE: 15/12/2026) – nigdy ręcznie.
- Nazwa aplikacji: **„Missies”** (pod ikoną, `{app_name}`), w sklepie **„Missies voor het hele gezin”** (names.md). Nie tłumaczyć, nie odmieniać.
- Uwaga: „Missies” = l.mn. terminu glosariusza („missie”). „Missies is gratis” brzmi źle (l.mn. + „is”) i dwuznacznie → „de app Missies is gratis”, „Met Missies …”, „In de app …”. Nazwa własna wielką literą, termin małą („Missie toevoegen”).

## Forma zwracania się
- do dziecka: **je/jij** (małą literą), krótko, ciepło, radośnie; tryb rozkazujący w instrukcjach naturalny („Tik op je pakje!”). Domyślnie nieakcentowane **je** (też dzierżawcze: „je reeks”); **jij/jouw** tylko z naciskiem („Jij bent aan de beurt!”).
- do rodzica: **je/jij** (małą literą), rzeczowo i przyjaźnie.
- Uzasadnienie:
  - W Holandii „je” to norma w aplikacjach konsumenckich i rodzinnych (Google i Android nl, Duolingo, Spotify, bol, Albert Heijn, aplikacje do kieszonkowego i rodzinne); „u” brzmi w nich urzędowo i zimno.
  - We Flandrii „u” jest częstsze w urzędach i bankach niż w NL, ale w aplikacjach i markach konsumenckich „je” jest powszechne i neutralne; Google/Android mają jedną wersję nl z „je” dla obu krajów. Flamandzkie potoczne „ge/gij” nigdy (regionalne).
  - Jeden głos w rodzinie: rodzic i dziecko widzą te same ekrany; mieszanie „u” i „je” na jednym urządzeniu byłoby dziwne (ta sama logika co de/sv).
- „jullie” – do całej rodziny (maile testerów: „Bedankt dat jullie testen!”) i we wspólnych komunikatach dla rodziny.
- Teksty prawne i sklep (`who: public`) również **je** – tak pisze m.in. Google w polityce prywatności nl; precyzja z terminów AVG (np. „verwerkingsverantwoordelijke”, „toestemming”, „wettelijke verplichting”, „gerechtvaardigd belang”, „betrokkene”), nie z formy grzecznościowej. „U” nigdy w aplikacji.
- Polskie „Ciebie/Twoja” wielką literą → zawsze małą („je reeks”). Bez „Gelieve …” (flamandzkie urzędowe) i „Wilt u …” – po prostu tryb rozkazujący z uprzejmym tonem („Probeer het straks nog eens.”).

## Typografia
- Cudzysłowy: **“…”** (U+201C/U+201D), wewnętrzne **‘…’** (U+2018/U+2019). Oba systemy są w nl poprawne (Taalunie); wybieramy “…” (częstsze we Flandrii, poprawne w NL, spójne z en). Nie „…“ (niemieckie), nie "…", nie »…«. W krótkich etykietach bez cudzysłowów.
- Apostrof: **’ (U+2019)** – „foto’s”, „menu’s”, „’s ochtends”.
- Myślnik: **półpauza (–) ze spacjami** („Vandaag geen missies – geniet ervan!”), nie pauza (—). Zakresy bez spacji („7–14 dagen”).
- Brak spacji przed ! ? : ; (inaczej niż fr). Wielokropek „…” jednym znakiem, bez spacji przed nim („Laden…”).
- Wielkie litery: **tylko na początku** w przyciskach, zakładkach, tytułach i nagłówkach („Missie toevoegen”, nie „Missie Toevoegen”). Dni tygodnia, miesiące małą literą („maandag”, „december”). Tytuł w sklepie dokładnie jak w names.md. Uwaga na „IJ” na początku zdania: dwuznak wielki w całości („IJsje”, „IJsbeer”).
- Przyciski: **bezokolicznik** („Opslaan”, „Annuleren”, „Missie toevoegen”, „Goedkeuren”) – standard Android/iOS nl. Instrukcje i komunikaty: tryb rozkazujący („Kies een thema”). Duże przyciski zachęty dla dziecka mogą być okrzykiem („Gelukt!”, „Open je pakje!”).
- **Złożenia piszemy razem** – rozdzielanie („sticker album”) to błąd jak w sv: „stickeralbum”, „stickerpakje”, „missielijst”, „spaarvarken”. Łącznik przy cyfrach i skrótach oraz przy zbiegu samogłosek: „QR-code”, „e-mailadres”, „6-cijferige code”, „auto-update”; trema w zbiegu samogłosek: „ideeën”, „beëindigen”, „knieën”.
- Liczba mnoga zapożyczeń: „avatars”, „stickers”, „albums”, „thema’s” (z apostrofem po samogłosce), „bonussen”.
- Skrót punktów: **„pt”** bez kropki, ze spacją („50 pt”) – jak w tabelach i grach; gdzie jest miejsce, pełne „punten” / „1 punt”.
- Liczby i daty: Intl (nl: kropka jako separator tysięcy, przecinek dziesiętny) – nigdy ręcznie.

## Długość
- Niderlandzki jest o 20–35% dłuższy niż polski; złożenia bywają długie („stickerverzameling” 18) – w wąskich miejscach „album”, „pakje”, „verzameling”.
- Zakładki `max: 10`: „Instellingen” (12) się nie mieści → **„Opties”**; „Beloningen” (10) się mieści.
- Nie skracać kropką („Instell.”); przeformułować.

## Liczba mnoga
- Intl.PluralRules('nl'): **one, other**. Zero → other („0 punten”, „0 dagen”).
- Formy one/other wpisujemy dla całego zdania, z przymiotnikiem i rodzajnikiem: „1 nieuwe sticker” / „3 nieuwe stickers”, „1 nieuw pakje” / „2 nieuwe pakjes”, „nog 1 dag” / „nog 2 dagen”, „1 punt” / „5 punten”.
- „keer” po liczbie bez l.mn.: „3 keer”; „uur” też („2 uur”) – plural i tak z obiema formami.
- Polskie „{count} dni” bez odmiany → „1 dag / 2 dagen” – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „familie” dla „rodzina” w aplikacji (familie = dalsza rodzina!) | **„gezin”** („je gezin”, „gezinsnaam” tylko gdy jasne – lepiej „naam van je gezin”) |
| „familienaam” (= nazwisko, zwłaszcza w BE!) dla „nazwa rodziny” | „naam van het gezin” |
| „Ik heb gedaan!” / „Gedaan!” (Zrobiłem!; „gedaan” w BE też = „skończone, koniec”) | **„Gelukt!”** |
| „Klaar!” na przycisku dziecka (brzmi jak odhaczony obowiązek) | „Gelukt!”; „Klaar” tylko jako status u rodzica |
| „Doe de taak” (zrób zadanie) | „Maak je missie af”, „Voltooi de missie” (rodzic) |
| „Afvinken” (odhaczyć) jako główne działanie dziecka | „Markeren als gelukt” / „Gelukt!” |
| „Motief” (motyw) | „thema” („Donker thema” – jak Android) |
| „serie” dla dni z rzędu | „reeks” („7 dagen op rij”) |
| „serie”/„reeks” dla powtarzania zadania | „herhaling” („Herhaling stoppen”) |
| „Bevestigen” dla obu „Zatwierdź” i „Zalicz” | „Goedkeuren” (zatwierdź) vs „Accepteren” (zalicz po terminie) |
| „Menu” (lista szablonów) | „Missies” (zakładka) |
| „Je hebt geen taken.” (Brak zadań) | „Vandaag geen missies – geniet ervan!” |
| „Ben je zeker dat …?” (flamandzkie) / „Weet je zeker dat je … wilt?” w każdym oknie | „Missie verwijderen?” |
| rzeczowniki odczasownikowe („het verwijderen van het account”, „uitvoering”) | czasownik („Account verwijderen”, „als je je account verwijdert”) |
| „Gelieve … in te vullen” / „Vul aub in” (proszę wpisać) | „Vul … in”, „Typ …” |
| „Oeps, er is iets niet goed gegaan” dosłownie | „Er ging iets mis. Probeer het nog eens.” |
| „Verzamel punten” w każdym zdaniu (zbierz punkty) | „Verdien punten”; „sparen” przy skarbonce („sparen voor …”) |
| zdrobnienia z polskiego („winkeltje”, „stickertje” wszędzie) | „winkel”, „sticker”; zdrobnienie tylko, gdy po niderlandzku naturalne („pakje”, „cadeautje”) |
| „Booster” | „pakje” („stickerpakje”) |
| polski szyk z czasownikiem dalej niż na 2. miejscu („Vandaag je hebt 3 missies”) | szyk V2: „Vandaag heb je 3 missies”; w zdaniu podrzędnym czasownik na końcu („als je de missie afmaakt”) |
| „Het spaarvarken kapotslaan” wszędzie dosłownie | w zabawie OK; neutralnie „spaarvarken openen”, punten „opnemen” |
| „Inloggen/uitloggen” obok „aanmelden/afmelden” | konsekwentnie **„Inloggen” / „Uitloggen”** (w NL i BE tak samo zrozumiałe) |
| „ouder” jako ogólne słowo w tekstach dziecka | „mama of papa”, „een volwassene”, „grote mensen” |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **klusje/klusjes** (też „klusjesapp”, „klusjeslijst” – to dokładnie „chores”, tak nazywa się konkurencja), **karwei/karweitje**, **corvee** (NL i BE = obowiązki domowe), **huishoudelijk werk/taken**, **huishoudtaken**, **huishoudklusjes**, **plicht/plichten**, **verplichting** (w tekstach aplikacji), **huiswerk** (praca domowa ze szkoły – myli), **taak/taken/taakje** jako główny termin (glosariusz: missie; „taak” kojarzy się ze szkołą i obowiązkami), **poetsschema / schoonmaakrooster / taakverdeling**. Ostrożnie z „werk”, „klus”, „karwei” w odniesieniu do misji dziecka (brzmi jak praca) – dla dziecka „doen”, „lukken”, „afmaken”.
- Wyjątek prawny: w polityce prywatności „wettelijke verplichting” (art. 6 ust. 1 lit. c AVG) – brzmienie z EUR-Lex NL; regex łapie „verplichting”, więc w plikach prawnych (`page_privacy.*`, `page_terms.*`) to dozwolony wyjątek.
- Regexy: `work/nl/glossary-nl.json` → `forbidden`.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **goedkeuren** (przycisk „Goedkeuren”, status „Goedgekeurd”); „Zalicz” (po terminie) = **accepteren** („Accepteren voor {points} pt”, „Geaccepteerd!”) – rozróżnienie celowe (jak en approve/accept).
- „Odrzuć / do poprawki” = **terugsturen** (przycisk „Terugsturen”, status „Teruggestuurd”); nie „afwijzen”/„weigeren”.
- „Zrobiłem/Zrobiłam” = **„Gelukt!”** (7) – jedna forma bez rodzaju, okrzyk dumy; przełącznik rodzaju zbędny. „Ik heb het gedaan!” (18) za płaskie i długie.
- Seria (dni z rzędu) = **reeks** (jak Duolingo nl: „je reeks”), w tekstach dziecka z dopowiedzeniem „dagen op rij”; tarcza = **schild**; powtarzanie zadania = **herhaling**.
- Do dziecka „een volwassene” / „mama of papa” / „grote mensen” (ciepłe, w NL i BE); „ouder” w ustawieniach i tekstach prawnych.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Code van mama of papa”** (21) – naturalne dla dziecka, zachowuje „od kogo” (lekcja z de: „Ik heb een code” gubi sens). Rezerwa: „Ik heb een code gekregen” (24, na granicy). Instrukcje (invite_sheet.*, login.reset_hint) cytują dokładnie to brzmienie w “…”, także dla drugiego rodzica (jak de).
- **Zakładka ustawień** (max 10): **„Opties”** (6); nagłówek ekranu „Instellingen”. W instrukcjach odsyłających do zakładki – „Opties” (lekcja z sv: ścieżki muszą cytować etykietę zakładki).
- **Zakładka nagród** (max 10): **„Beloningen”** (10); nagłówek ekranu też „Beloningen”.
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu i bez Suppi): **„Trakteer de maker op koffie”** (27; brak `max` w źródle; „trakteren” wspólne dla NL i BE). URL tylko w kodzie (support.ts).
- **Przykład kwot**: 10 zł ≈ **2,50 euro** (NL i BE – ta sama waluta, ale inny zapis symbolu → Intl albo słownie; w sklepie bez kwot).
- Dwa domy: „bij mama en bij papa” w aplikacji OK; w sklepie neutralnie „voor gezinnen met twee thuizen”.
- Karta sklepu: jak en/de – winkel i pakjes zawsze „voor punten, nooit voor echt geld”; pakjes to nagroda za reeks, nie zakup.
- Konto: „account” (het account – rodzaj nijaki wg Taalunie; zdania pisać tak, by rodzajnik nie raził: „je account”); aplikacja: „de app”; urządzenie: „apparaat” (rodzic), do dziecka „telefoon”/„tablet”.
- Rzadkość: przymiotnik odmienia się po rodzajniku/rodzaju: „een zeldzame sticker”, „een zeldzaam pakje”, „de legendarische sticker” – w etykietach chipów forma nieodmieniona: „Gewoon”, „Zeldzaam”, „Legendarisch”.
- Katalog: nazwy naklejek – sentence case; gry słów zastępować niderlandzkimi; nazwy dwuznaczne według albumu (mandarynka: „mandarijn” owoc vs „mandarijneend” kaczka; czubatka: „kuifeend” vs „kuifhoen”); „vlieger” (latawiec) vs „draak” (smok) – w nl rozdzielne, dobrze; uwaga na słowa obciążone (de/uk: „Führer”, „Ghetto”; nl: „Zwarte Piet”, „Indiaan” – lepiej konkretne nazwy) i nazwy kojarzone z Rosją (uk).
- Do etapu kodu: słowo rezygnacji z maili testerów „afmelden” (propozycja); `plural` tam, gdzie pl ma „{count} dni”; ukryć przełącznik rodzaju „Zrobiłem/Zrobiłam” dla nl; waluta przez Intl (nl-NL vs nl-BE); nazwy dni/miesięcy z Intl.

## Przykłady z aplikacji (dobre)
- „Gelukt!” (duży przycisk dziecka)
- „Leuke missies voor het hele gezin: kinderen verdienen punten, verzamelen stickers en kiezen hun beloning. Zonder advertenties.” (sklep)
- „Geen internet. “Gelukt!” wordt op deze telefoon bewaard en later verstuurd.” (wewnątrz innego cytatu ‘…’)
- „Vandaag geen missies – geniet ervan!”
- „Het schild heeft je reeks gered!”
- „Accepteren voor 20 pt” / „Goedkeuren” / „Terugsturen”

## Źródła prawne
- RODO (Algemene verordening gegevensbescherming, AVG) na EUR-Lex, NL: https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679 – w tekstach „AVG” (w BE potocznie „GDPR”; w tekstach prawnych pełna nazwa + „AVG”).
- organy ochrony danych: Holandia – Autoriteit Persoonsgegevens: https://www.autoriteitpersoonsgegevens.nl (temat dzieci i prywatność – podstrona do potwierdzenia przy tekstach prawnych); Belgia – Gegevensbeschermingsautoriteit (GBA): https://www.gegevensbeschermingsautoriteit.be. Organ wiodący dla aplikacji pozostaje UODO (decisions.md, en).
- Google Play – zasady programu dla rodzin (NL): https://support.google.com/googleplay/android-developer/answer/9893335?hl=nl
- Norma językowa (NL i BE wspólnie): Nederlandse Taalunie – https://woordenlijst.org, https://taaladvies.net

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Code van mama of papa”; karty zakładek: „Opties” (ustawienia), „Beloningen” (nagrody); wsparcie: „Trakteer de maker op koffie”.
- „je/jij” wszędzie, „jullie” tylko w mailu do testerów; „mama of papa” przy jednym rodzicu, „je ouders” przy kilku.
- Powtarzający się problem: kalki dosłowne z polskiego i urwane zdania bez orzeczenia w komunikatach błędów (np. „Niet meer dan…”) – pisać pełne zdania.
- „Achterstallig” brzmi jak zaległy rachunek: dzieciom „Te laat”; u rodziców zostało jeszcze w state_badge.overdue, parent_week.legend_overdue, task_form.time_hint, parent_kid.shield_explainer – do ujednolicenia przy następnej poprawce.
- „verzorger” jest na liście avoid, ale etykiety „Ouder of verzorger toevoegen” i „Ouders en verzorgers” go używają (cytaty zgodne); strony prawne mają „voogd” – do decyzji, czy zdjąć ze słownika avoid.
- Katalog: „Mandarijneend” (kaczka) vs mandarynka-owoc, „Kuifkip” (kura czubatka) – tłumaczyć według albumu; przedrostek ramek „Rand: ”; nazwa smoka „Draak van de Weichsel”; unikać słów różnych NL/BE (Bosbessen, Friet).
- Przycisk „Gelukt!”: przełącznik rodzaju (m/ż) można ukryć w nl; tematy kawaii i magical mają done_label „Gelukt!”.
- Do kodu: słowo wypisu z maila testerów „afmelden”; pakiet „pakje”, seria „reeks”, powtarzanie „herhaling”.
- Do oryginału PL: etykieta „Beheerdersrol overdragen en alleen mijn account verwijderen” nie ma klucza w aplikacji; „Gruba Berta” – dwuznaczność kanonu.

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- `state_badge.overdue` = „Te laat” (zamiast „Achterstallig”). Zostało do ujednolicenia przy następnej zmianie: parent_week.legend_overdue, task_form.time_hint, parent_kid.shield_explainer.
- Tytuły ekranów logowania/dołączania bez wskazania roli są dozwolone, gdy rolę daje przycisk, z którego się przyszło: „Inloggen”, „Doe mee!”, „Nog een thuis”.
