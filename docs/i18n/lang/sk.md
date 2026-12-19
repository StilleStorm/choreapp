# Słowacki (sk) – karta języka

Status: **stable** (fala 2, 15.12.2026)

## Wariant i rynek
- **Jeden tekst dla Słowacji** (karta sklepu sk). Norma: spisovná slovenčina według **Pravidiel slovenského pravopisu** i słownika **KSSJ/SSSJ** (slovnik.juls.savba.sk). Bez gwary (wschodnie „tato”, „bars”, „šak”) i bez potocznego „dneska”, „decko”.
- Największe ryzyko to **czeszczyzny (bohemizmy)** i **kalki z polskiego** – słowacki jest blisko obu, więc błąd „brzmi prawie dobrze”. Recenzenci traktują bohemizm i polonizm jak błąd, nie kwestię gustu (tak jak rusycyzmy w uk). Gdy słowo jest takie samo jak po czesku lub po polsku – sprawdzić w KSSJ, czy po słowacku znaczy to samo.
- Rodzice: **mama / ocko** w tekstach do dziecka („mama alebo ocko”), „otec” neutralnie i w tekstach rodzica; nie „tato” (regionalne/czeskie „táta”), nie „fotrík”. Biernik: „mamu alebo ocka” (np. „Čaká na mamu alebo ocka”).
- Waluta: euro. Daty, liczby, waluty wyłącznie przez Intl (sk: „1 000,5”, „2,00 €” – spacja przed €, przecinek dziesiętny, spacja jako separator tysięcy).
- Nazwa aplikacji: pod ikoną **„Úlohy”** (`{app_name}`), w sklepie **„Úlohy – rodinné misie”** (names.md). Nie tłumaczyć, nie odmieniać.
- Uwaga: „Úlohy” to rzeczownik w l.mn. („zadania”), więc „Úlohy je zadarmo” jest niegramatyczne, a „Úlohy sú zadarmo” brzmi jak zdanie o zadaniach. Pisać **„aplikácia Úlohy”** albo przebudować („V aplikácii Úlohy …”, „Vitajte!”). Słowo „úlohy” bez kontekstu kojarzy się też ze szkołą („domáce úlohy” = praca domowa) – w tekstach unikać zestawienia „úloha” + „domáci”.

## Forma zwracania się
- do dziecka: **ty** (małą literą), krótko, ciepło, z radością; tryb rozkazujący OK („Otvor balíček!”, „Vyber si motív”).
- do rodzica: **vy** (vykanie; małą literą w UI; czasowniki w 2. os. l.mn.: „Pridajte úlohu”, „Môžete to zmeniť v Nastaveniach”).
- Uzasadnienie: w słowackich interfejsach standardem jest vykanie – Android i Google (Family Link: „Schváľte…”, „Vyberte…”), Microsoft, banki, e-shopy, slovensko.sk. Tykanie dorosłego (styl niektórych startupów i marek młodzieżowych) w aplikacji dla rodziców 30–45 lat brzmiałoby poufale. Dziecku mówi się „ty” zawsze (tak też robią słowackie aplikacje i gry dla dzieci). To ten sam układ co uk (ти/ви), inaczej niż de/es (du/tú wszędzie).
- Czas przeszły przy vy jest w l.mn. i bez rodzaju („Pridali ste dieťa”) – wygodne. Przy ty czas przeszły ma rodzaj („získal/získala si”) – w tekstach do dziecka **unikać rodzaju**: czas teraźniejszy („Máš 5 bodov”), forma nieosobowa („Podarilo sa ti to!”, „Hotovo!”), 2. os. przyszła („Dostaneš…”). Ukośników „získal/a” nie używamy.
- `who: both` i `who: public`: neutralnie (bezosobowo: „Dá sa…”, „Možno…”, rzeczowniki) albo vy; jeśli tekst czyta głównie dziecko – ty.
- „Vy/Váš” wielką literą tylko w osobistym liście do jednej osoby; w UI zawsze małą. Maile testerów do całej rodziny: „vy” w l.mn., małą literą. Polskie „Ciebie/Twoja” pisane wielką literą → w sk małą („tvoja séria”).
- Brak wołacza: słowacki (inaczej niż pl i uk) nie odmienia imienia w powitaniu – „Ahoj, {name}!” jest poprawne z mianownikiem.

## Typografia
- Cudzysłowy: **„…“** (dolny U+201E i górny U+201C, jak cs/de); wewnętrzne **‚…‘**. Nigdy "…" proste ani »…«. W krótkich etykietach bez cudzysłowów.
- Myślnik (pomlčka): półpauza **ze spacjami** („ – ”); w zakresach liczb bez spacji (2–4). Łącznik (spojovník) bez spacji: „QR kód” bez łącznika, „6-ciferný kód” z łącznikiem.
- Brak spacji przed ! ? : ; (inaczej niż fr). Wielokropek „…” jednym znakiem.
- **Wielka litera tylko na początku** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Pridať úlohu”, nigdy „Pridať Úlohu”). Dni tygodnia i miesiące małą literą (z Intl). Nazwy zakładek i przycisków cytowane w tekście: wielką literą, bez cudzysłowu, gdy odmienione („v Nastaveniach”); w cudzysłowie „…“, gdy cytowane dosłownie („Ťukni na „Mám kód od rodičov“.”).
- Przyciski: **bezokolicznik** dla akcji rodzica i systemu („Uložiť”, „Pridať úlohu”, „Zrušiť”, „Schváliť”) – standard Android/iOS sk. Instrukcje i komunikaty dla rodzica: tryb rozkazujący z vy („Vyberte motív”). Przyciski-zachęty dla dziecka: tryb rozkazujący z ty („Otvor!”).
- Liczba porządkowa z kropką („1. deň”). Skróty z kropką i spacją: „t. j.”, „napr.”, „a pod.” (nie czeskie „tzn.”, „apod.”).
- Skrót punktów: **„b.”** („50 b.”); gdzie jest miejsce, pełne słowo z odmianą („50 bodov”).
- Twarda spacja po jednoliterowych przyimkach (v, z, k, s, o, a, i, u) – zalecana w dłuższych tekstach (sklep, strony prawne, maile), w UI niewymagana.
- Diakrytyka zawsze, także na wielkich literach (ľ, ĺ, ŕ, ô, ä, ď, ť, ň). Uwaga: „ä” i „ô” nie występują w cs ani pl – częsty błąd to „mäso” → „maso”, „kôň” → „koň”.

## Długość
- Słowacki ma podobną długość jak polski (czasem o 5–10% dłuższy). Zakładki (`max: 10`): „Nastavenia” = dokładnie 10, „Odmeny” = 6 – mieszczą się.
- Znane ciasne miejsca z innych języków: „Pomiń” w otwieraniu paczki (max 8) – „Preskočiť” (9) się NIE mieści → **„Ďalej”**; status „odesłane” (max 14) – „Vrátené”; „Przenieś na dziś” (max 20) – „Presunúť na dnes” (16).
- Nie skracać kropką („Nastav.”); przeformułować.

## Liczba mnoga
- Intl.PluralRules('sk'): **one, few, many, other** – wszystkie cztery obowiązkowe. **Uwaga: inaczej niż pl i uk!** (sprawdzone w CLDR: few = `i in 2..4 and v = 0`, many = `v ≠ 0`):
  - one: tylko 1 → „{count} bod”, „{count} deň”, „{count} nálepka”
  - few: tylko 2–4 → „{count} body”, „{count} dni”, „{count} nálepky”
  - many: **ułamki** (1,5; 0,5) → „{count} bodu”, „{count} dňa”, „{count} nálepky”
  - other: **0, 5 i więcej, także 21, 22, 23, 24** → „{count} bodov”, „{count} dní”, „{count} nálepiek”
- Pułapka dla tłumacza znającego pl/uk: w sk „many” NIE znaczy „5+”, a 22 to **other** („22 bodov”), nie few. Kto skopiuje schemat z pl/uk, zamieni formy many/other.
- Zero → other („0 bodov”), choć często lepiej „Zatiaľ nemáš žiadne body”.
- Przymiotnik i czasownik też się zgadzają: „1 nová nálepka”, „2 nové nálepky”, „5 nových nálepiek”; „Zostáva 1 deň / zostávajú 2 dni / zostáva 5 dní” – formy piszemy dla całego zdania.
- Polskie „{count} dni” bez odmiany → po słowacku „1 deň / 2 dni / 5 dní”; prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
Fałszywi przyjaciele pl → sk (słowo istnieje po słowacku, ale znaczy co innego):
| Kalka | Co znaczy po słowacku | Lepiej |
|---|---|---|
| „sklep” (sklep) | piwnica! | **obchod** |
| „rzadka naklejka” → „riedka nálepka” | rzadki = rozcieńczony, wodnisty | **vzácna nálepka** |
| „nagroda” → „náhrada” | odszkodowanie, zamiennik | **odmena** |
| „zadanie” → „zadanie” | specyfikacja zlecenia, brief, polecenie w teście | **úloha** |
| „dodaj” → „dodať” | dostarczyć | **pridať** („Pridať úlohu”) |
| „zapisz” → „zapísať” | zapisać pismem / zapisać kogoś na listę | **uložiť** |
| „konto” → „konto” | konto bankowe | **účet** („detský účet”) |
| „dane osobowe” → „osobné dane” | dane = podatki! | **osobné údaje** |
| „zgoda” → „zhoda” | zgodność, dopasowanie | **súhlas** |
| „przypomnienie” → „pripomienka” | uwaga, poprawka (do dokumentu) | **pripomenutie** |
| „ostatni” → „ostatný” | pozostały, inny | **posledný** („posledná úloha”) |
| „obecny” → „obecný” | gminny / ogólny | **súčasný**, „aktuálny” |
| „na razie” → „naraz” | nagle; jednocześnie | **zatiaľ** |
| „jutro” → „jutro” | (archaicznie) poranek | **zajtra** |
| „wolny” (powolny) → „voľný” | wolny = nie zajęty | **pomalý** |
| „pokój” → „pokoj” | spokój | **izba** |
| „kolej” (twoja kolej) → „koľaj” | tor kolejowy | **„si na rade”** |
| „odebrać nagrodę” → „odobrať” | zabrać, odebrać komuś | **získať / prevziať / vyzdvihnúť** |
| „szukać” → „šukať” | **wulgaryzm!** | **hľadať** |
| „uroda” → „úroda” | plon, zbiór | **krása** |
| „zapach” → „zápach” | smród | **vôňa** |
| „czerstwy” → „čerstvý” | świeży (odwrotnie!) | **starý, tvrdý** (chlieb) |
| „dynia” → „dyňa” | arbuz | **tekvica** |
| „jagody” → „jahody” | truskawki | **čučoriedky** (jagody), jahody = truskawki |
| „punkt” w sensie wynik | „punkt” = punkt w przestrzeni | **bod / body** |

Kalki składni i frazeologii:
| Kalka | Lepiej |
|---|---|
| „Zrobil som!” / „Urobil som!” (Zrobiłem!) – bez dopełnienia, z rodzajem | **„Mám hotovo!”** |
| „zatvrdiť” (zatwierdzić – nie istnieje) | **schváliť** |
| „zaliczyť / zarátať” (zaliczyć) | **uznať** („Uznať za 20 b.”) |
| „odhačiť / odfajknúť” (odhaczyć) | **označiť ako hotové**, „Mám hotovo!” |
| „zbierať body” w każdym zdaniu | **získavať body**, „dostať body” |
| „7 dní z radu / v rade” (z rzędu) | **„7 dní za sebou”** / „po sebe” |
| „na telefóne” (na telefonie) | **„v telefóne”** („v tomto telefóne”) |
| „v internete” (w internecie) | **„na internete”** |
| „Brak internetu” → „Chýba internet” | **„Bez internetu”** / „Nie ste pripojení na internet” |
| „pačka / balík” (paczka) | **balíček** (balík = paczka pocztowa) |
| „booster” | **balíček** |
| „menu” (lista szablonów) | **„Úlohy”** (zakładka), „Uložiť len do zoznamu” |
| „séria” dla powtarzania zadania | **opakovanie** („Zrušiť opakovanie”) |
| „zleciť úlohu” (zlecić) | **„zadať úlohu”** / „priradiť úlohu” |
| „Naozaj chcete …?” w każdym oknie (pl „Czy na pewno…”) | **„Odstrániť úlohu?”** |
| rzeczowniki odczasownikowe („odstránenie účtu”, „vykonanie úlohy”) | czasownik („Odstrániť účet”, „keď odstránite účet”, „keď splníš úlohu”) |
| „swoje” wszędzie (pl „swoje zadania”) | sk też ma „svoj”, ale bez nadmiaru: „tvoje úlohy” raz, potem bez zaimka |
| polskie zdrobnienia („obchodík”, „nálepôčka”, „bodíky”) | **obchod, nálepka, body** (zdrobnienia tylko utarte: balíček, rámček, pokladnička) |
| „Gratulacje!” → „Gratulácie!” | **„Gratulujeme!”**, „Super!”, „Skvelé!” |
| „Ups, coś poszło nie tak” → „Ups, niečo išlo nie tak” | **„Ups, niečo sa pokazilo.”** |
| „Pan/Pani” formy 3. os. | **vy** (2. os. l.mn.) |
| czas przeszły z „-ł” bez „som/si” („Urobil!” jako 1. os.) | słowacki wymaga posiłkowego: „urobil som”, „získal si” – lepiej formy bez rodzaju |
| szyk polski z „się” na końcu | „sa/si” na drugiej pozycji w zdaniu („Úloha sa uložila”, „Vyber si motív”) |

## Bohemizmy (unikać – twardo)
Młodzi Słowacy znają czeski z mediów, więc te formy „przechodzą” w mowie, ale w porządnym słowackim tekście są błędem:
| Bohemizm | Dobrze po słowacku |
|---|---|
| tlačítko | **tlačidlo** |
| úkol | **úloha** |
| kasička | **pokladnička** |
| zdarma | **zadarmo**, bezplatne |
| naviac | **navyše** |
| užívateľ, užívať (aplikáciu) | **používateľ, používať** |
| jedná sa o | **ide o** |
| pokiaľ (= jeśli) | **ak** („Ak chcete…”) |
| doporučiť | **odporučiť** |
| ohľadne | **pokiaľ ide o**, „o”, „v súvislosti s” |
| kľudne, v kľude | **pokojne, v pokoji** |
| behom (= w trakcie) | **počas** |
| zrovna | **práve** |
| obdržať | **dostať** |
| zhliadnuť | **pozrieť si** |
| zaistiť | **zabezpečiť** |
| zhruba | **približne, asi** |
| presto | **napriek tomu** |
| tzn., apod. | **t. j., a pod.** |
| smazať / zmazať (w UI) | **odstrániť** (Android sk); „vymazať” dla tekstu |
| nastavení | **nastavenia** |
| táta | **ocko / otec** |
| skvělé, díky, jestli, ještě | **skvelé, vďaka, či/ak, ešte** |
| obnos | **suma** |
| prevedenie / previesť (wykonać) | **vykonanie / vykonať** |
| tázať sa | **pýtať sa** |
| oblíbený | **obľúbený** |
| mise | **misia** |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **povinnosť / povinnosti**, **domáce povinnosti**, **domáce práce**, **práce v domácnosti / okolo domu**, **úlohy v domácnosti**, **domáce úlohy** (= praca domowa ze szkoły – myli), **domáca robota**, **upratovacie úlohy**. „Úloha” jest głównym terminem (jak pl „zadanie” i nazwa aplikacji), ale zawsze w sensie zabawowym, nigdy w zestawieniu z „domáci/domácnosť”. „Misia” – w tonie zabawy i w sklepie.
- Ostrożnie: „robota”, „práca” (brzmi jak harówka), „splniť povinnosť”; dla dziecka „zvládnuť”, „urobiť”, „splniť úlohu”.
- Wyjątek prawny: w polityce prywatności „splnenie zákonnej povinnosti” (čl. 6 ods. 1 písm. c) GDPR, brzmienie EUR-Lex SK) – regex pomija „zákonnej/zákonná/zákonnú/zmluvnej povinnosti”.
- „povinné pole” (pole obowiązkowe w formularzu) – dozwolone, regex go nie łapie.
- Regexy w `work/sk/glossary-sk.json` → `forbidden` (zawierają też najczęstsze bohemizmy i polonizmy: tlačítko, kasička, zdarma, užívateľ, sklep, zadanie, šukať…).

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Schváliť** (stan „Schválené”); „Zalicz” (po terminie) = **Uznať** („Uznať za {points} b.”, „Uznané!”) – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Vrátiť** (łagodnie, stan „Vrátené”; dziecko widzi „Skús to ešte raz”), nie „Zamietnuť”.
- „Zrobiłem/Zrobiłam” = **„Mám hotovo!”** (11, max 12) – jedna forma bez rodzaju, tak mówią dzieci. Przełącznik rodzaju zbędny (obie wartości identyczne). „Urobil/a som to!” odpada (rodzaj, 14–15 znaków).
- Seria dni (streak) = **séria** („7 dní za sebou”); tarcza = **štít**; powtarzanie zadania (schedule) = **opakovanie** – nigdy „séria” dla powtarzania.
- Do dziecka „niekto dospelý”, „dospelí”, „mama alebo ocko” (sk nie rozróżnia adult/grown-up); „rodič” w ustawieniach i tekstach prawnych.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Mám kód od rodičov”** (18). Instrukcje cytują dokładnie to brzmienie w „…“. („Mám kód od mamy alebo ocka” = 25, nie mieści się.)
- **Zakładka ustawień** (max 10): **„Nastavenia”** (10); nagłówek ekranu też „Nastavenia”.
- **Zakładka nagród** (max 10): **„Odmeny”** (6).
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu): **„Pozvite ma na kávu”** (18) – idiomatyczne sk „pozvať na kávu”, vy jak do rodzica; URL tylko w kodzie (support.ts).
- **Przykład kwot**: 10 zł ≈ **2 €** (zapis „2 €” ze spacją; w kodzie przez Intl).
- Dom: „u mamy”, „u ocka”, „dva domovy”; w sklepie neutralnie „pre rodiny s dvoma domovmi”. „domov” (miejsce), nie „dom” (budynek) i nie „domácnosť” (kojarzy się z „práce v domácnosti”).
- Karta sklepu: jak en/de/es – obchod i balíčky zawsze „za body, nikdy za skutočné peniaze”; balíček to nagroda za sériu, nie zakup.
- Konto: **účet**; aplikacja: **aplikácia** (potocznie „appka” – nie); zalogować: **prihlásiť sa / odhlásiť sa**; usuwać: **odstrániť**; zapisać: **uložiť**; wysłać: **odoslať**.
- „Pomiń” (paczka, max 8): **„Ďalej”**; „Przenieś na dziś” (max 20): **„Presunúť na dnes”** wszędzie to samo.
- Wspólny `{days}` z format.ts musi dawać formę pasującą po liczbie (1 deň / 2 dni / 5 dní) – zdania pisać tak, by pasował mianownik/biernik.
- Placeholder `{parent}` w bierniku: „mamu alebo ocka” („Čaká na mamu alebo ocka”) – sprawdzić przy etapie kodu (parentAccusative).
- Przymiotniki rzadkości zgadzają się rodzajem: nálepka bežná/vzácna/legendárna (ż.), avatar bežný/vzácny/legendárny (m.), rámček (m.).
- „6-ciferný kód” w tekstach formalnych; „6 číslic” w instrukcjach dla dziecka; „QR kód” bez łącznika.
- Katalog: nazwy naklejek zwykłą pisownią (wielka tylko pierwsza litera); gry słów zastępować słowackimi; nazwy dwuznaczne według albumu (mandarynka: owoc „mandarínka” vs kaczka „kačička mandarínska”; czubatka: kaczka vs kura); fałszywi przyjaciele w jedzeniu (dynia/dyňa, jagody/jahody, czerstwy/čerstvý) – patrz tabela; słowa nieznane dziecku z krótką glosą.
- Do etapu kodu: słowo rezygnacji z maili testerów **„odhlásiť”**; przełącznik Zrobiłem/Zrobiłam zbędny; brak wołacza w „Ahoj, {name}!”; wykrywanie Mama/Tata – sk „mama/ocko/otec”.

## Przykłady z aplikacji (dobre)
- „Mám hotovo!” (duży przycisk dziecka)
- „Zábavné rodinné misie: deti získavajú body, zbierajú nálepky a vyberajú si odmeny. Bez reklám.” (sklep)
- „Bez internetu. „Mám hotovo!“ sa uloží v tomto telefóne a odošle neskôr.”
- „Dnes žiadne úlohy – užite si deň!” / do dziecka: „Dnes nemáš žiadne úlohy – užívaj si deň!”
- „Štít zachránil tvoju sériu! 🛡️”
- „Uznať za 20 b.” / „Schváliť” / „Vrátiť”
- „Otvor balíček!”
- „Neskoro, ale v ten istý deň. Ak úlohu uznáte, séria sa nepreruší.”

## Źródła prawne
- RODO (všeobecné nariadenie o ochrane údajov) na EUR-Lex, SK: https://eur-lex.europa.eu/legal-content/SK/TXT/?uri=CELEX:32016R0679. Terminy: „osobné údaje”, „spracúvanie” (nie „spracovanie”), „prevádzkovateľ” (administrator), „sprostredkovateľ” (podmiot przetwarzający), „dotknutá osoba”, „súhlas”, „oprávnený záujem”, „zákonná povinnosť”, „dozorný orgán”.
- Organ ochrony danych: Úrad na ochranu osobných údajov Slovenskej republiky – https://dataprotection.gov.sk
- Prawo krajowe: zákon č. 18/2018 Z. z. o ochrane osobných údajov (zgoda dziecka na usługi społeczeństwa informacyjnego od 16 lat) – https://www.slov-lex.sk/pravne-predpisy/SK/ZZ/2018/18/
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en/de/uk/es.
- Google Play – zasady programu dla rodzin (SK): https://support.google.com/googleplay/android-developer/answer/9893335?hl=sk
- Norma językowa: Jazykovedný ústav Ľ. Štúra SAV, słowniki (KSSJ, SSSJ, Pravidlá) – https://slovnik.juls.savba.sk ; zákon č. 270/1995 Z. z. o štátnom jazyku (język państwowy w handlu i usługach) – https://www.slov-lex.sk/pravne-predpisy/SK/ZZ/1995/270/

## Ustalenia z przeglądu (15.12.2026)
- Przycisk powitalny dziecka: „Mám kód od rodičov” (zgodny we wszystkich zaproszeniach i login.reset_hint); zakładki: Nastavenia / Odmeny.
- Odrzucenie po terminie: przycisk „Neuznať” (para z „Uznať”), stan „Vrátené”; move_hint_future używa „uznať” spójnie z hintem po terminie.
- Bohemizmy wychwycone: nevratné → nezvratné, nožke → nôžke, triešť → tríšť (zawsze ô w zdrobnieniach); „naviac” unikać (używać „navyše”).
- Kalki z polskiego: „poznáte zásady” → „oboznámili ste sa so zásadami”; „súhlas patrí rodičovi” → „súhlas dáva rodič”; zwrotne svojho zamiast tvojho; nie pomijać „sa” (prihlásiť sa).
- Bez skrótów (np. „týž.”); „Každý {interval}. týždeň”. Status wysyłania: „Odosiela sa…”.
- many = tylko ułamki (1,5 bodu); 5+ i 21–24 to other – kod nie może zakładać reguły pl/uk.
- Katalog: Mandarínka (owoc) vs Kačica mandarínska (kaczka); Chochlatá kačica vs Chochlatá sliepka; dyňa = arbuz, tekvica = dynia; „Plyšiaky” (rodzaj nieożywiony); „Šermiari duchov”; Franek zostaje (Ferko odrzucone); „Drak z Visly” (nie „od”).
- Ramka Berty: „Rámček: Bertin rybník” (limit 28 wymusił skrót, brak „kráľovský”).
- Do kodu: {parent} w bierniku (task_card.waiting_for); {every}/{days} poprawne dla 5+ (w praktyce 7); prefiks „Rámček: ” zgodny z katalogiem; {date} na początku zdania (shield_saved_notice.body) tylko jako data, nie dzień tygodnia; słowo wypisu „odhlásiť”.
- Do oryginału PL: przycisk „Przekaż rolę administratora i usuń tylko moje konto” nie istnieje w aplikacji (source/api.json, apps/api/src/pages.ts:130, docs/decisions.md:28); pending.busy_label „loading” vs kontekst „wysyłanie”.
- Motyw „Malá detektívka” – „detektívka” też znaczy kryminał; do ewentualnej decyzji.
