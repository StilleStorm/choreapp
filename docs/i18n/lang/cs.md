# Czeski (cs) – karta języka

Status: **stable** (fala 2, 2026-12-15)

## Wariant i rynek
- Jeden tekst dla Czech (cs-CZ) i czeskojęzycznych użytkowników w innych krajach. Norma: **Pravidla českého pisu** + Internetová jazyková příručka (prirucka.ujc.cas.cz). Język literacki, ale nie książkowy: rozmowny tam, gdzie mówi dziecko, bez potocznych końcówek („obecná čeština”: *dobrý den, mám hotovo*, a nie *dobrej, mam*). Formy „velkej”, „mlíko”, „bysme” – nigdy.
- Czeski i słowacki to **osobne teksty** (sk ma własną kartę). Żadnych słowacyzmów („úloha” w sensie zadania, „nálepka”, „hej”).
- Brak wariantów krajowych typu Mom/Mum, ale są **regionalne słowa morawskie/potoczne** – wybieramy ogólnoczeskie:
  - „kasička” (pot.) / „prasátko” (pot.) → **pokladnička**,
  - „mamka/taťka” (Morawy, pot.) / „maminka/tatínek” (czułe) → **máma / táta**,
  - „rožek” (Morawy, rogal) → nie używać w katalogu,
  - „brambory / zemáky” → **brambory**.
- Daty, liczby, dni tygodnia i miesiące (z odmianą: „15. prosince”) wyłącznie przez Intl (cs-CZ) – nigdy ręcznie.
- Nazwa aplikacji: pod ikoną **„Úkoly”** (`{app_name}`), w sklepie **„Úkoly – rodinné mise”** (names.md). Nie tłumaczyć, nie odmieniać.
- Uwaga: „Úkoly” to l.mn. („Úkoly jsou zdarma”, nie „Úkoly je zdarma”) i odmienia się („v Úkolech”). Gdy odmiana brzmi źle, pisać „aplikace Úkoly” (wtedy nazwa w mianowniku: „v aplikaci Úkoly”).
- **Ryzyko nazwy:** „úkol(y)” w czeskim kojarzy się przede wszystkim ze szkołą („domácí úkoly” = praca domowa, „úkolníček” = zeszyt prac domowych). Dlatego w tekstach dziecka **zawsze w zabawowym otoczeniu** („splnit úkol”, „mise”, „Mám hotovo!”) i nigdy z „domácí”. Patrz Słowa zakazane.

## Forma zwracania się
- do dziecka: **ty** (tykání, mała litera), krótko, ciepło, konkretnie; tryb rozkazujący 2. os. l.poj. w zachętach („Otevři balíček!”, „Vyber si odměnu”).
- do rodzica: **vy** (vykání, **mała litera** w UI; czasowniki w 2. os. l.mn.: „Přidejte úkol”, „Můžete to změnit v Nastavení”).
- Uzasadnienie: w czeskich interfejsach standardem dla dorosłych jest vykání – Android, iOS, Google, Seznam, banki, sklepy (Alza), urzędy i większość aplikacji usługowych. Tykání do obcego dorosłego jest w czeskim silniej nacechowane niż „ty” w polskich aplikacjach (świadomy styl marki „na ty”, np. część start-upów i gier); dla rodziców 30–45 lat w aplikacji, która obiecuje prywatność i bezpieczeństwo dzieci, brzmiałoby poufale. Do dziecka vykání byłoby absurdalne – dzieci 5–12 lat słyszą „ty” wszędzie (szkoła, gry). To ten sam wybór co uk (ти/ви).
- Dwa głosy na jednym urządzeniu łagodzimy formą: **przyciski w bezokoliczniku** („Uložit”, „Schválit”, „Přidat úkol”) – nie zdradzają formy; `who: both` **bezosobowo** („Nelze se připojit.”, „Uloženo.”, „Je potřeba…”) albo „ty”, jeśli tekst czyta głównie dziecko.
- `who: public` (sklep, teksty prawne, maile): **vy**. Maile do testerów do całej rodziny: „vy” (l.mn. naturalnie obejmuje rodzinę). „Vy/Váš” wielką literą tylko w listach osobistych – w UI i mailach marketingowych mała.
- Polskie „Ciebie/Twoja” wielką literą → w cs zawsze mała („tvoje série”).
- Rodzaj: czas przeszły jest rodzajowy jak w pl („udělal/udělala”). Do dziecka unikamy czasu przeszłego w 1./2. os. albo przebudowujemy: „Máš hotovo!”, „Povedlo se!”, „Získáváš 20 bodů”. Bez ukośników („udělal/a”).

## Typografia
- Cudzysłowy: **„…“** (U+201E i U+201C – górny jak „6” odwrócone, **nie** ” U+201D jak w pl!); wewnętrzne **‚…‘** (U+201A, U+2018). Nigdy "…" proste ani »…«. W krótkich etykietach bez cudzysłowów.
- Myślnik: **półpauza ze spacjami** („ – ”); w zakresach bez spacji (2–4). Pauzy (—) nie używamy.
- Brak spacji przed ! ? : ; . Wielokropek „…” jednym znakiem.
- **Twarda spacja (U+00A0) po jednoliterowych przyimkach i spójnikach** (v, s, z, k, o, u, a, i) w dłuższych tekstach (sklep, strony prawne, maile) – czeska norma ČSN 01 6910; w krótkich etykietach UI niepotrzebna. Również między liczbą a jednostką („10 Kč”, „6 číslic”, „20 b.”).
- Wielkie litery: **tylko pierwsza litera** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Přidat úkol”, nigdy „Přidat Úkol”). Title Case nie istnieje. Dni tygodnia i miesiące małą literą (z Intl). Tytuł w sklepie dokładnie jak w names.md.
- Przyciski: **bezokolicznik** dla akcji rodzica i systemu („Uložit”, „Zrušit”, „Smazat”, „Schválit”, „Uznat”) – standard Android/iOS cs. Instrukcje do rodzica: rozkazujący z vy („Vyberte motiv”); do dziecka: rozkazujący z ty („Vyber si motiv”).
- Liczebniki porządkowe z kropką („7. den”, „1. místo”); data przez Intl („15. 12. 2026” – ze spacjami).
- Skrót punktów: **„b.”** („50 b.”) tylko przy ciasnym `max`; gdzie jest miejsce – pełne słowo z odmianą („50 bodů”). Nie „pkt”.
- Liczby: Intl cs (separator tysięcy spacja, ułamek z przecinkiem: „1 000”, „1,5”).

## Długość
- Czeski jest zbliżony długością do polskiego (czasem krótszy: „Nastavení” 9, „Odměny” 6). Zakładki `max: 10` mieszczą się bez skrótów. Nie skracać kropką; przeformułować.

## Liczba mnoga
- Intl.PluralRules('cs'): **one, few, many, other** – wszystkie cztery obowiązkowe. **UWAGA – kategorie znaczą co innego niż w polskim!**
  - one: 1 → „{count} bod”, „{count} den”, „{count} samolepka”
  - few: 2–4 (tylko 2, 3, 4 – **nie** 22–24!) → „{count} body”, „{count} dny”, „{count} samolepky”
  - many: **ułamki** (1,5; 0,5) → „{count} bodu”, „{count} dne”, „{count} samolepky” (dopełniacz l.poj.)
  - other: 0, 5–∞, **także 21, 22, 23, 24, 101…** → „{count} bodů”, „{count} dní”, „{count} samolepek”
- Pułapka: w pl `many` = 0, 5–21, 25… i 22–24 = `few`. Tłumacz kopiujący strukturę polską wpisze „bodů” w many i zostawi other źle. W cs forma dla 5+ idzie do **other**, a many to forma ułamkowa (w aplikacji prawie nieużywana, ale obowiązkowa).
- Zgoda przymiotnika i czasownika: „Máš 1 novou samolepku” / „2 nové samolepky” / „5 nových samolepek”; „zbývají 3 dny” / „zbývá 5 dní” (5+ → czasownik w l.poj. nijakim: „zbývá”, „bylo”). Formy piszemy dla całego zdania.
- „den” w l.mn. po liczbie: „5 dní” (nie „dnů” w UI); „dny” dla 2–4.
- Polskie „{count} dni” bez odmiany → po czesku potrzebna odmiana (1 den / 2 dny / 5 dní) – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki i fałszywi przyjaciele z polskiego (unikać – twardo)
Czeski jest bliski polskiemu, więc największe ryzyko to **słowa, które istnieją w obu językach, ale znaczą co innego**, i polski szyk przeniesiony 1:1. Recenzenci traktują fałszywego przyjaciela jak błąd znaczenia.

| Kalka / fałszywy przyjaciel | Co znaczy po czesku | Lepiej |
|---|---|---|
| „sklep” (sklep) | piwnica | **obchod** |
| „packa” (paczka) | łapa (zwierzęcia) | **balíček** |
| „zadání” (zadanie) | treść zadania / specyfikacja / wprowadzenie danych | **úkol**, **mise** |
| „řídká samolepka” (rzadka) | rzadka = rozwodniona, przerzedzona | **vzácná** |
| „zvyklá” (zwykła) | przyzwyczajona | **běžná** |
| „náhrada” (nagroda) | odszkodowanie / zamiennik | **odměna** |
| „brak” („Brak zadań”) | odpad, wybrakowany towar | „Dnes žádné úkoly.”, „Zatím tu nic není.” |
| „konto” (konto użytkownika) | konto bankowe | **účet** |
| „úvaha” (Uwaga!) | rozważanie | **Pozor!**, „Upozornění” |
| „hledat” ✓, ale **„šukat”** (szukać) | wulgaryzm! | **hledat** – nigdy pod wpływem pl |
| „pokazit” (pokazać) | zepsuć | **ukázat** („Ukázat kód”) |
| „spravit” (sprawdzić) | naprawić | **zkontrolovat**, „ověřit” |
| „zapsat” (zapisz) | zanotować / zapisać do szkoły | **Uložit** |
| „usnout” (usuń – podobne brzmienie) | zasnąć | **Smazat**, „Odstranit” |
| „gotový” (gotowe) | nie istnieje | **Hotovo** |
| „Udělal jsem!” (Zrobiłem!) | niekompletne, rodzajowe | **„Mám hotovo!”** |
| „zatvrdit / potvrdit” (zatwierdzić) | – / potwierdzić (dane) | **Schválit** |
| „započítat” bez kontekstu (zaliczyć) | doliczyć do sumy | **Uznat** („Uznat za 20 b.”) |
| „téma” (motyw graficzny) | temat rozmowy | **motiv** (jak Android cs: „Tmavý motiv”) |
| „kolekce” (kolekcja naklejek) | kolekcja mody | **sbírka** („sbírka samolepek”) |
| „rodinné jméno” (nazwa rodziny) | ≈ nazwisko | „název rodiny” |
| „na telefonu” (na telefonie) | – | **v telefonu** („uloží se v telefonu”) |
| „z řady / z rzędu” | – | „**v řadě**”, „po sobě”, „za sebou” („7 dní v řadě”) |
| „sbírat body” w każdym zdaniu (zbierać punkty) | dopuszczalne, ale monotonne | „**získat** body”, „dostat body”; „sbírat samolepky” ✓ |
| „čerstvý / czerstwy” w katalogu | świeży (odwrotnie!) | znaczenie z cs |
| „jahoda” (jagoda) | truskawka | borůvka = jagoda, jahoda = truskawka |
| „granátový” (granatowy) | ciemnoczerwony (granat-kamień) | **tmavomodrý** |
| „lis” (lis) | prasa | **liška** |
| „drak” | smok **i** latawiec | doprecyzować: „papírový drak” (latawiec) |
| „rozbít” bez dopełnienia | – | „rozbít pokladničku” |
| „Ups, něco poszło…” dosłownie | – | „Jejda, něco se pokazilo.” |
| polskie zdrobnienia („obchůdek”, „samolepečka”, „bodíky”) | brzmi infantylnie | „obchod”, „samolepka”, „body” |
| rzeczowniki odczasownikowe („smazání účtu”, „provedení”) | urzędowo | czasownik („Smazat účet”, „když smažete účet”) |
| „Jste si jistí, že chcete…?” w każdym oknie (+ rodzaj!) | rodzajowe „jistý/jistá” | „Opravdu smazat úkol?” |
| „swój / svůj” wszędzie (polskie nadużycie zaimka) | ciężko | zaimek raz albo wcale („Vyber si odměnu”) |
| polski szyk z „się” w dowolnym miejscu | błąd: w cs zaimki zwrotne i „jsem/jsi/by” muszą stać **na drugim miejscu** w zdaniu (enklityki) | „Pokladnička se změnila.”, „Zítra se ti to uloží.”, nie „Uloží v telefonu se” |
| „Zalogować/Wylogować” jako „zalogovat/vylogovat” | potoczne IT | **Přihlásit se** / **Odhlásit se** |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **povinnost / povinnosti** (obowiązki), **domácí povinnosti**, **domácí práce**, **práce v domácnosti / kolem domu**, **pomoc v domácnosti**, **domácí úkol(y)** (praca domowa ze szkoły – szczególnie groźne przy nazwie „Úkoly”), **úkolníček**, **makat / dřina** (harówka). „Úkol” jest dozwolony **tylko** jako termin aplikacji (patrz glosariusz), nigdy z „domácí”.
- Wyjątek prawny: „**právní povinnost**” (art. 6 ust. 1 lit. c RODO, brzmienie EUR-Lex CS: „splnění právní povinnosti”) i „zákonná povinnost” – regex je pomija; inne „povinnost” w tekstach prawnych regex zgłosi do ręcznej oceny.
- Z polskiego jako błąd: „sklep”, „punkty”, „konto” (dla konta w aplikacji), „zadání”, „nálepka”, „šukat” – w regexach.
- Regexy: `work/cs/glossary-cs.json` → `forbidden`.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- Główny termin: **úkol** (jak nazwa „Úkoly” i pl „zadanie”); **mise** jako zabawowy synonim (ż., l.mn. „mise”, „splnit misi”). W tekstach dziecka dużo „mise”, „splnit”, „hotovo”, żeby „úkol” nie brzmiał szkolnie.
- „Zrobiłem/Zrobiłam” = **„Mám hotovo!”** (11) – jedna forma bez rodzaju, okrzyk dziecka; przełącznik rodzaju **zbędny** (inaczej niż uk). Kalka „Udělal jsem!” niekompletna i rodzajowa.
- „Zatwierdź” = **Schválit** („Schváleno”); „Zalicz” (po terminie) = **Uznat** („Uznat za {points} b.”, „Uznáno!”) – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Vrátit** (łagodnie; status „Vráceno”), nie „Zamítnout/Odmítnout”.
- Seria (dni z rzędu) = **série** („7 dní v řadě”); tarcza = **štít**; powtarzanie zadania = **opakování** („Zrušit opakování”) – nigdy „série” dla powtarzania.
- Do dziecka „**máma nebo táta**”, „**někdo dospělý**”, „rodiče”; „rodič” w l.poj. tylko w tekstach rodzica i prawnych (cs nie ma rozróżnienia adult/grown-up – „dospělý” brzmi dla dziecka naturalnie).
- Dom (dwa domy): „u mámy”, „u táty”, „**domov**” (l.mn. „domovy”); w sklepie neutralnie „pro rodiny, které žijí ve dvou domovech”. Nie „dům” (budynek), nie „domácnost” jako termin (kojarzy się z pracami domowymi).
- Konto: **účet**; aplikacja: **aplikace** (pot. „appka” – nie).
- Rzadkość: samolepka **běžná / vzácná / legendární** (ż.), avatar **běžný / vzácný / legendární** (m.), rámeček **běžný / vzácný** (m.) – zgoda rodzaju.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Mám kód od rodičů”** (17). Naturalne dla dziecka, bez rodzaju, pasuje też dla drugiego rodzica i nowego urządzenia. Instrukcje cytują dokładnie to brzmienie w „…“.
- **Zakładka ustawień** (max 10): **„Nastavení”** (9); nagłówek ekranu też „Nastavení”.
- **Zakładka nagród** (max 10): **„Odměny”** (6).
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu): **„Pozvěte autora na kávu”** (22) – czeski idiom „pozvat na kávu”, vy jak do rodzica. Nie kalka „Postavte kávu” („postavit” = zbudować). URL tylko w kodzie.
- **Przykład kwot**: 10 zł ≈ **60 Kč** (format Intl „60 Kč”, twarda spacja). W tekstach sklepu raczej bez waluty („za body, nikdy za skutečné peníze”).
- Karta sklepu: jak en/de/es – obchod i balíčky zawsze „za body, nikdy za peníze”; balíčky to nagroda za sérię, nie zakup.
- Wołacz: każdy bezpośredni zwrot z imieniem („Ahoj, {name}!”) wymaga po czesku wołacza (Petře, Jano), a zmienna daje mianownik. Preferować „Ahoj!” bez imienia albo imię jako podmiot w 3. os. („{name} má dnes 3 úkoly” w tekstach rodzica). Do etapu kodu: ewentualny wołacz.
- Do etapu kodu (przewidywane): słowo rezygnacji z maili testerów „odhlásit”; wykrywanie Mama/Tata nie złapie „máma/táta”; `{days}` z format.ts musi odmieniać (den/dny/dní).

## Przykłady z aplikacji (dobre)
- „Mám hotovo!” (duży przycisk dziecka)
- „Rodinné mise pro radost: děti získávají body, sbírají samolepky a vybírají si odměny. Bez reklam.” (sklep)
- „Bez internetu. ‚Mám hotovo!‘ se uloží v telefonu a odešle se později.“ (bez rodzaju; nie „Nejsi připojený…”)
- „Dnes žádné úkoly – užij si den!”
- „Štít zachránil tvoji sérii! 🛡️”
- „Pozdě, ale ještě ten den. Když úkol uznáte, série se nepřeruší.”
- „Uznat za 20 b.” / „Schválit” / „Vrátit”
- „Otevři balíček!”

## Źródła prawne
- RODO (GDPR – „obecné nařízení o ochraně osobních údajů”) na EUR-Lex, CS: https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32016R0679. Terminy: „správce”, „zpracovatel”, „subjekt údajů”, „osobní údaje”, „souhlas”, „splnění právní povinnosti”, „oprávněný zájem”, „dozorový úřad”, „pověřenec pro ochranu osobních údajů”.
- Organ ochrony danych (Czechy): Úřad pro ochranu osobních údajů (ÚOOÚ) – https://uoou.gov.cz
- Prawo krajowe: zákon č. 110/2019 Sb., o zpracování osobních údajů (zgoda dziecka na usługi społeczeństwa informacyjnego od **15 lat**) – https://www.e-sbirka.cz/sb/2019/110
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en/de/uk/es.
- Google Play – zasady programu dla rodzin (cs): https://support.google.com/googleplay/android-developer/answer/9893335?hl=cs
- Pisownia i typografia: Internetová jazyková příručka – https://prirucka.ujc.cas.cz

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Mám kód od rodičů“ (≤24); instrukcje i login.reset_hint cytują go dokładnie.
- Zakładki: ustawienia „Nastavení“, nagrody „Odměny“; „Mám hotovo!“ w obu rodzajach (przełącznik rodzaju do ukrycia w kodzie).
- Dorośli: „další dospělý“ (Přidat dalšího dospělého), „správce rodiny“ (rola Správce); na stronach prawnych administrator danych zawsze „správce osobních údajů“.
- „Přepnout na účet dítěte“, „Zpět k rodiči“, „Přeskoč“ (pack_stage.skip, max 8), „Ukončit opakování“ (nie „Zastavit“), „Strana“ (album).
- Kalki wychwycone: rzeczowniki zamiast czasowników („Pro návrat…“), „odevzdat úkol“ (szkolne – zakazane), „sami“ przy vy (użyć sám/sama lub przeformułować), przecinek przed „nebo“, „na telefonu“ → „v telefonu“.
- Teksty „who: both“ nie mogą zwracać się na „vy“ – bezosobowo lub „ty“.
- Katalog: fałszywi przyjaciele „vystřihovánka“, „Hejkal“ (≠ Leszy), „Velká Berta“ (armata); mandarynka-owoc vs „Mandarinská kachnička“; Czubatka per album („Chocholatá kachna/slepice“); polskie realia (smok wawelski, wycinanka) zastąpione odpowiednikami lub opisem.
- Kod: „Ahoj, {name}!“ wymaga wołacza (Petr → Petře); słowo wypisu „odhlásit“; kategoria „many“ tylko dla ułamków (0, 5+ i 21–24 = other); pack_reason.streak_days i fmt.parent_acc_* wymagają zmian; prefiks „Rámeček: “ musi zgadzać się z katalogiem.
- Store: stałe spacje po jednoliterowych przyimkach; „tablet za 100 b.“ do sprawdzenia w kontekście.
