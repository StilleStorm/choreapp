# Lietuvių (lt) – karta języka

Status: **stable** (fala 2, 2026-12-15)

## Wariant i rynek
- **Jeden tekst dla Litwy i diaspory** (Wielka Brytania, Irlandia, Norwegia, Polska itd.). Norma: standardowy język litewski według VLKK (Valstybinė lietuvių kalbos komisija) – bez dialektów, bez slangu, bez **barbaryzmów** z listy VLKK „Didžiųjų kalbos klaidų sąrašas”. Litewski nie ma wariantów krajowych, więc problemu typu Mom/Mum nie ma; jedyne ryzyko to język potoczny z naleciałościami (rusycyzmy, polonizmy, anglicyzmy) – patrz niżej.
- Rusycyzmy i polonizmy traktujemy jak błąd, nie kwestię gustu (tak jak uk). Gdy słowo „brzmi znajomo po polsku”, sprawdzić, czy to nie kalka (szczególnie: przyimek „nuo”, „pas mane yra”, „punktai”, „užskaityti”).
- Rodzice: **mama / tėtis** (wołacz: mama / tėti); nigdy „papa”, „tėvukas” (staroświeckie), „tėvas” w tekstach dziecka (= ojciec, formalnie). Neutralnie: „mama ar tėtis”, „tėvai”, „suaugusieji”.
- „App” = **programėlė** (zalecenie VLKK dla aplikacji mobilnej), nie „aplikacija”. Konto = **paskyra** (nie „akauntas”, nie „kontas” – to konto bankowe).
- Waluta: euro (od 2015). Daty i liczby wyłącznie przez Intl (lt): data „2026-12-15” (litewski standard ISO), miesiące i dni tygodnia małą literą.
- Nazwa aplikacji: pod ikoną **„Užduotys”** (`{app_name}`), w sklepie **„Užduotys – šeimos misijos”** (names.md). Nie tłumaczyć, nie odmieniać.
- Uwaga: „Užduotys” to rzeczownik w liczbie mnogiej (jak de „Missionen”). Zdania „Užduotys yra nemokama” są niemożliwe. Zawsze dopowiedzenie w mianowniku: „programėlė „Užduotys“”, „programėlėje „Užduotys“” (nazwa w cudzysłowie się nie odmienia, odmienia się „programėlė”), albo przebudować zdanie.

## Forma zwracania się
- do dziecka: **tu** (mała litera), krótko, ciepło, z radością; tryb rozkazujący 2. os. l.poj. w zachętach („Atidaryk pakelį!”, „Pasirink temą”). „Jūs” do dziecka brzmiałoby jak szkoła.
- do rodzica: **jūs** (mała litera w UI; czasowniki w 2. os. l.mn.: „Pridėkite užduotį”, „Galite…”).
- Uzasadnienie: w litewskim „tu” do obcego dorosłego jest wyraźnie poufałe – bardziej niż w polskim. Standardem interfejsów wobec dorosłych jest „jūs”: Android/Google lt („Pasirinkite…”, „Įveskite…”), Apple, banki (Swedbank, SEB, Luminor), e-valdžia, sklepy i aplikacje usługowe, także szkolne (Tamo, e-dienynas wobec rodziców). Aplikacja dla rodziców 30–45 lat z „tu” byłaby ryzykiem. Mieszanie form nie razi, bo ekrany rodzica i dziecka są osobne (`who`).
- „Jūs/Jūsų” wielką literą tylko w listach do konkretnej osoby (zwyczaj grzecznościowy dopuszczony przez VLKK) – w UI, sklepie i mailach do wielu odbiorców zawsze małą.
- `who: both`: jeśli czyta głównie dziecko – „tu”; inaczej bezosobowo (bezokolicznik, rzeczownik, forma bierna nijaka: „Išsaugota”, „Nėra ryšio”, „Bandyti dar kartą”).
- `who: public` (sklep, strony prawne): **jūs**. Maile testerów do całej rodziny: „jūs” (liczba mnoga naturalnie obejmuje wszystkich).
- Polskie „Ty/Twój” wielką literą → zawsze mała („tavo serija”, „jūsų šeima”).

## Typografia
- Cudzysłowy: **„…“** (U+201E dolny, U+201C górny – jak w de); wewnętrzne ‚…‘ (rzadko). Nigdy "…" proste ani «…». W krótkich etykietach bez cudzysłowów.
- Myślnik: półpauza **ze spacjami** („ – ”) we wtrąceniach („Nėra interneto – bandyk vėliau”); w zakresach bez spacji (2–4, 7–14 d.).
- **Brak spacji przed ! ? : ;** (inaczej niż fr). Wielokropek jednym znakiem „…”.
- Wielkie litery: **tylko pierwsza litera** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Pridėti užduotį”, nigdy „Pridėti Užduotį”). Title Case w litewskim nie istnieje. Miesiące, dni tygodnia, nazwy języków – małą literą. Tytuł w sklepie dokładnie jak w names.md.
- Przyciski akcji rodzica i systemu: **bezokolicznik** („Išsaugoti”, „Atšaukti”, „Ištrinti”, „Pridėti užduotį”) – standard Android/iOS lt. Zachęty dla dziecka: tryb rozkazujący z „tu” („Atidaryk!”, „Pasirink”). Instrukcje dla rodzica: tryb rozkazujący z „jūs” („Pasirinkite…”, „Nuskaitykite QR kodą”).
- Szyk: przydawka dopełniaczowa **przed** rzeczownikiem („lipdukų albumas”, „šeimos pavadinimas”, „avataro rėmelis”) – polski szyk „albumas lipdukų” to kalka.
- Liczby (Intl lt): separator tysięcy – twarda spacja („1 000”), przecinek dziesiętny („2,5”), „50 %” ze spacją, waluta po kwocie ze spacją („2 €”). Ręcznie nie wpisywać.
- Skrót punktów: **„tšk.”** („50 tšk.”) – standardowy skrót litewski; dni: „d.” („7 d.”) tylko przy ciasnym `max`, normalnie pełne słowo z odmianą.
- Liczebniki porządkowe: „1-as”, „2-oji” (z łącznikiem i końcówką) – lepiej omijać, Intl dla dat.
- QR kod: **„QR kodas”** (bez łącznika); „6 skaitmenų kodas”.
- **Rodzaj gramatyczny dziecka:** czas przeszły w 1. i 2. osobie nie ma rodzaju („Padariau!”, „Tu padarei!”, „Uždirbai 20 taškų”) – bezpieczna konstrukcja. Unikać imiesłowów i przymiotników zależnych od płci („Tu pasiruošęs/pasiruošusi?”, „Esi šaunus/šauni”) → „Pirmyn?”, „Puiku!”, „Šaunu!” (także „šaunuolis/šaunuolė” ma rodzaj – unikać). Powitanie „Sveikas/Sveika” ma rodzaj → **„Labas!”**.

## Liczba mnoga
- Intl.PluralRules('lt'): **one, few, many, other** – wszystkie cztery obowiązkowe. **Kategorie NIE pokrywają się z polskimi** – nie przepisywać pozycyjnie z pl:
  - **one**: liczby kończące się na 1, oprócz 11 (1, 21, 31, 101…) → mianownik l.poj.: „{count} taškas”, „{count} diena”, „{count} lipdukas”, „{count} užduotis”. Uwaga: „21 diena”, „31 taškas” (po polsku byłoby „21 dni”!).
  - **few**: liczby kończące się na 2–9, oprócz 12–19 (2–9, 22–29, 102–109…) → mianownik l.mn.: „{count} taškai”, „{count} dienos”, „{count} lipdukai”, „{count} užduotys”. Uwaga: także 5–9 („7 dienos”, „5 taškai”) – w pl to „many”.
  - **many**: ułamki (1,5; 2,5; 0,5) → dopełniacz l.poj.: „{count} taško”, „{count} dienos”, „{count} lipduko”, „{count} užduoties”.
  - **other**: 0, 10–20, 30, 40… 100, 110–120… (końcówka 0 albo 11–19) → dopełniacz l.mn.: „{count} taškų”, „{count} dienų”, „{count} lipdukų”, „{count} užduočių”. Uwaga: „0 taškų”, „11 dienų”, „15 taškų”.
- Ściąga mapowania z polskiego źródła: pl one → lt one (+21, 31…); pl few (2–4) → lt few (2–9); pl many (0, 5–21…) → lt **other** dla 0 i 10–20 oraz lt **few** dla 5–9; pl other (ułamki) → lt **many**. Gdy źródło pl ma tylko one/few/many – tłumacz i tak pisze wszystkie cztery formy lt.
- Formy piszemy dla **całego zdania**, bo przypadek zależy od czasownika: „Uždirbai {count} tašką” (one, biernik) / „taškus” (few) / „taško” (many) / „taškų” (other). Po „gauti/uždirbti” bez liczby – dopełniacz cząstkowy („Uždirbk taškų!”).
- Przymiotniki zgadzają się: „1 naujas lipdukas” / „3 nauji lipdukai” / „10 naujų lipdukų”.
- Pluralia tantum („namai”, „durys”): przy liczbach słownie liczebniki zbiorowe („dveji namai”); z cyfrą bez problemu, ale lepiej „du namai” omijać: „pas mamą ir pas tėtį”.
- Polskie „{count} dni” bez odmiany → po litewsku zawsze odmiana („1 diena / 7 dienos / 10 dienų”) – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Kodas nuo tėvų” (kod od rodzica – pl „od”) | „Kodas iš tėvų”, „Turiu kodą iš tėvų” („nuo” nie oznacza źródła/nadawcy) |
| „Albumas lipdukų”, „pavadinimas šeimos” (szyk polski) | „lipdukų albumas”, „šeimos pavadinimas” (dopełniacz przed rzeczownikiem) |
| „Punktai” (punkty) | „taškai” („punktas” = punkt listy/paragrafu) |
| „Užskaityti” / „zaliczyti” (Zalicz) | „Įskaityti” („Įskaityti už 20 tšk.”) – celowo inne niż „Patvirtinti” |
| „Daryti užduotį”, „padaryti misiją” w tekstach rodzica | „atlikti užduotį”; dla dziecka „Padariau!” OK |
| „Atžymėti” jako „odhaczyć” (po lit. = ODznaczyć, cofnąć zaznaczenie!) | „Pažymėti kaip atliktą” |
| „Motyvas” (motyw graficzny) | „tema” (Android: „Tamsioji tema”) |
| „Pakas”, „paketas”, „busteris” (paczka/booster) | „lipdukų pakelis” |
| „Ramka”, „ramkė” (ramka) | „rėmelis” |
| „Šeimos pavardė” / „pavardė” dla „nazwa rodziny” (pavardė = nazwisko!) | „šeimos pavadinimas” |
| „Meniu” (lista szablonów) | „Užduotys” (zakładka) |
| „Serija” dla powtarzania zadania | „kartojimas” („Baigti kartojimą”); „serija” tylko dla dni z rzędu |
| „Rinkti taškus” w każdym zdaniu (zbierać punkty) | „uždirbti taškų”, „gauti taškų” (zbiera się lipdukus) |
| polskie zdrobnienia („parduotuvėlė”, „lipdukėlis”, „užduotėlė”) | „parduotuvė”, „lipdukas” – litewskie zdrobnienia tylko, gdy naturalne w mowie do dziecka |
| „Nėra užduočių” sucho / „Trūksta užduočių” (pl „brak”) | „Šiandien užduočių nėra – smagios dienos!” |
| „Ar tikrai esate tikri, kad norite…?” w każdym oknie (plus rodzaj tikras/tikra) | „Ištrinti užduotį?” |
| rzeczowniki odczasownikowe („Paskyros ištrynimas”, „Užduoties atlikimas”) | czasownik („Ištrinti paskyrą”, „kai ištrinsite paskyrą”) |
| „Aplikacija” (aplikacja) | „programėlė” |
| „Kontas”, „akauntas” (konto) | „paskyra” |
| „Prisiloginti”, „užsiloginti”, „atsiloginti” (zalogować) | konsekwentnie „Prisijungti” / „Atsijungti” |
| „Pilnai” (w pełni) | „visiškai”, „iki galo” |
| „Pas mane yra kodas” (= ros. у меня есть, pl potoczne „u mnie jest”) | „Turiu kodą” |
| „Zrobiłem/Zrobiłam” jako „Atlikta!” w przycisku dziecka (urzędowe) | „Padariau!” (bez rodzaju) |
| „Rozbić skarbonkę” dosłownie „sulaužyti taupyklę” | „sudaužyti taupyklę” albo łagodniej „atidaryti taupyklę” |
| „Wsparcie” jako „palaikymas” (techniczne/finansowe) | pomoc: „pagalba”; dotacja: „parama”, „paremti” |

## Rusycyzmy i barbaryzmy (unikać – twardo)
| Źle | Dobrze |
|---|---|
| očkai | taškai |
| kopilka | taupyklė |
| naklejka (ros. наклейка / pl naklejka) | lipdukas |
| magazinas (sklep) | parduotuvė |
| užskaityti | įskaityti |
| sekantis (następny) | kitas |
| duotas („duotu atveju”) | šis („šiuo atveju”) |
| kaip taisyklė | paprastai |
| tame tarpe | iš jų, įskaitant |
| nežiūrint į | nepaisant |
| imti dalyvavimą | dalyvauti |
| daryti klaidą | suklysti, padaryti klaidą (dopuszczalne potocznie – w UI „suklydote”) |
| skaitytis su | atsižvelgti į |
| pas mane yra | turiu |
| davai, nu, blyn (wykrzykniki) | pirmyn, eime, na |
| šiuo momentu | dabar, šiuo metu |
| pilnai | visiškai |
| Anglicyzmy: stikeris, streakas, bonusas, šopas, levelis, apdeitas, akauntas | lipdukas, serija, papildomi taškai, parduotuvė, lygis, atnaujinimas, paskyra |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **pareiga / pareigos** (obowiązek), **prievolė / prievolės**, **namų ruoša**, **namų ruošos darbai**, **buities darbai**, **namų ūkio darbai**, **ruošos darbai**, **namų darbai** (praca domowa ze szkoły – myli), **darbai** jako główny termin (brzmi jak praca/obowiązek; regex go nie łapie, pilnuje recenzent). Ostrożnie z „triūsas”, „darbelis” (prace plastyczne w przedszkolu) – dla dziecka „užduotis”, „misija”, „iššūkis”.
- Wyjątek prawny: w polityce prywatności **„teisinė prievolė”** (art. 6 ust. 1 lit. c BDAR – brzmienie z EUR-Lex LT); regex ma wyjątek dla „teisinė/teisinės/teisinę/teisine/teisinei/teisinėje prievol…”.
- „Užduotis” jest głównym terminem (spójnie z nazwą „Užduotys”) – po litewsku to słowo neutralne, z gier („kasdienės užduotys” = daily quests) i zagadek, **nie** kojarzy się z obowiązkami domowymi. Unikać tylko połączeń szkolnych („namų užduotis”, „namų darbų užduotis”).
- Regexy: `work/lt/glossary-lt.json` → `forbidden` (zawierają też najczęstsze rusycyzmy, polonizmy i anglicyzmy).

## Ustalenia
- „Zatwierdź” = **Patvirtinti** (stan „Patvirtinta”); „Zalicz” (po terminie) = **Įskaityti** („Įskaityta!”) – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Grąžinti** (łagodnie, nie „Atmesti”); dziecko widzi np. „Pabandyk dar kartą”.
- „Zrobiłem/Zrobiłam” = **„Padariau!”** – jedna forma, czas przeszły 1. os. nie ma rodzaju. Przełącznik form zbędny (jak en, de, fr).
- Seria (dni z rzędu) = **serija** („7 dienos iš eilės”); tarcza = **skydas** (nie „skydelis” = panel); powtarzanie zadania = **kartojimas**.
- Statusy zadań w rodzaju żeńskim (užduotis – ż.): „Atlikta”, „Patvirtinta”, „Grąžinta”, „Įskaityta”. Rzadkość w rodzaju męskim dla lipdukas/avataras/rėmelis/pakelis: „paprastas”, „retas”, „legendinis”.
- Do dziecka: **„suaugusieji”**, „kas nors iš suaugusiųjų”, „mama ar tėtis”, „tėvai”. Rozróżnienie adult/grown-up w lt nie istnieje (oba „suaugęs”).
- **Przycisk powitalny dziecka** „Mam kod od rodzica” (max 24): **„Turiu kodą iš tėvų”** (18). Naturalne dla dziecka („tėvai” w l.mn. = rodzice, dziecko tak mówi), bez kalki „nuo”. Instrukcje cytują dokładnie to brzmienie: „Turiu kodą iš tėvų“. (Jak de/fr: przycisk wybiera też babcia/drugi dorosły – akceptowalne.)
- **Zakładka ustawień** (max 10): **„Nustatymai”** (10, jak Android lt). Nagłówek ekranu też „Nustatymai”.
- **Zakładka nagród** (max 10): **„Prizai”** (6). Nagłówek ekranu „Prizai”; w tekstach dłuższych i prawnych dopuszczalne „apdovanojimai”, nigdy „atlygis” (= wynagrodzenie).
- Pozostałe zakładki: „Šiandien” (8), „Savaitė” (7), „Užduotys” (8, szablony rodzica – jak nazwa aplikacji), „Vaikai” (6), „Taškai” (6), „Parduotuvė” (10 – dokładnie max), „Profilis” (8).
- **Link wsparcia** (Buy Me a Coffee, bez nazwy serwisu): **„Nupirkite man kavos”** (19; forma jūs, dopełniacz cząstkowy „kavos”). Alternatywa przy krótszym max: „Paremti kava” (12).
- **Przykład kwot:** 10 zł ≈ **2,50 €** (okrągło w przykładach: „2 €”; w tekstach sklepu raczej bez waluty).
- Karta sklepu: jak en/de/fr – parduotuvė i pakeliai zawsze „už taškus, niekada už pinigus”; pakeliai to nagroda za serię, nie zakup.
- Dwa domy: w aplikacji „pas mamą” / „pas tėtį” OK; w sklepie neutralnie „šeimoms, gyvenančioms dvejuose namuose”.
- Katalog: nazwy naklejek – zwykła pisownia (wielka tylko pierwsza litera i nazwy własne); gry słów zastępować litewskimi; słowa nieznane dziecku z krótką glosą; nazwy dwuznaczne według albumu (mandarynka: „mandarinas” owoc vs „mandarinė antis”; czubatka: kaczka vs kura); folklor litewski mile widziany (laumė, kaukas, aitvaras), nazwy kojarzone z Rosją – neutralnie (np. zamiast „matrioška” opisowo „medinės lėlės viena kitoje”; dokładne brzmienie – tłumacz, z `max`).
- Do etapu kodu: **wołacz imienia** w „Labas, {name}!” (lt wymaga wołacza: Jonas → Jonai, Ona → Ona, Petras → Petrai; mianownik razi) – na razie pisać „Labas!” bez imienia albo imię w pozycji neutralnej („{name} · 120 tšk.”); słowo rezygnacji z maili testerów **„atsisakyti”**; wykrywanie Mama/Tata → „mama”/„tėtis”; przełącznik Zrobiłem/Zrobiłam ukryć dla lt.

## Przykłady z aplikacji (dobre)
- „Šeimos misijos: vaikai uždirba taškų, renka lipdukus ir išsirenka prizus. Be reklamos.” (sklep)
- „Nėra interneto. „Padariau!“ bus išsaugota šiame telefone ir išsiųsta vėliau.”
- „Skydas išgelbėjo tavo seriją! 🛡️”
- „Pavėluota, bet tą pačią dieną. Jei įskaitysite, serija nenutrūks.” (rodzic, jūs)
- „Šiandien užduočių nėra – smagios dienos!”
- „Atidaryk pakelį!” / „Įdėk taškų į taupyklę”
- „Įskaityti už 20 tšk.” / „Patvirtinti” / „Grąžinti”

## Źródła prawne
- RODO (lt: **BDAR** – Bendrasis duomenų apsaugos reglamentas) na EUR-Lex, LT: https://eur-lex.europa.eu/legal-content/LT/TXT/?uri=CELEX:32016R0679. Terminologia: „asmens duomenys”, „duomenų subjektas”, „duomenų valdytojas” (administrator), „duomenų tvarkytojas” (podmiot przetwarzający), „sutikimas”, „teisinė prievolė”, „teisėtas interesas”.
- Prawo litewskie: Asmens duomenų teisinės apsaugos įstatymas (ADTAĮ) – https://www.e-tar.lt/portal/lt/legalAct/TAR.5368B592234C/asr (wiek zgody na usługi społeczeństwa informacyjnego na Litwie: 14 lat, art. 6).
- Organ ochrony danych (Litwa): Valstybinė duomenų apsaugos inspekcija (VDAI) – https://vdai.lrv.lt
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en.
- Google Play – zasady programu dla rodzin (lt): https://support.google.com/googleplay/android-developer/answer/9893335?hl=lt
- Norma językowa: VLKK – https://vlkk.lt (Didžiųjų kalbos klaidų sąrašas, Kalbos patarimai); Terminų bankas: https://terminai.vlkk.lt; Valstybinės kalbos įstatymas (interfejs i informacja dla konsumenta po litewsku).

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Turiu kodą iš tėvų” – cytowany identycznie w zaproszeniach i login.reset_hint. Zakładki: „Nustatymai”, „Prizai”.
- Pułapka „dvejuose namuose” (namai tylko w l.mn. → liczebnik zbiorowy), nie „dviejuose”.
- Przycisk przekazania roli: „Perduoti administravimą”; etykieta „…ir ištrinti tik mano paskyrą” z strony usuwania nie ma klucza w aplikacji.
- Powtarzające się błędy: „šiuo metu” (= teraz) zamiast „w tym czasie”; dopełniacz po rzeczowniku jak w polskim („Pabaisiukai kolekcijai”) – w lt przed rzeczownikiem; „nustatyti užduotis” z „ustalać” → „skirti”; „įtaisytas” dla wbudowanych; „palaikyk” → „ilgai paspausk”.
- „Daugiau” znaczy „więcej”, nie „średnio”: skala punktów „Mažai / Vidut. · 10 / Daug”.
- „Grąžinta” zarezerwowane dla statusu zadania (odrzucone do poprawy); zwrot punktów: „Taškai grąžinti: {reward}”.
- Katalog: Mandarynka-kaczka = „Mandarininė antis” (nie owoc), Czubatka kura = „Kuoduotoji višta”; Franek zostaje; „Vyslos drakonas” = Smok znad Wisły.
- Rzeczownik „priedas” dla bonusu dopuszczony (glosariusz); regex \bbonus daje fałszywy alarm na {bonus}.
- Do kodu: wołacz imienia w „Labas, {name}!” (teraz „Labas!” bez imienia), days() w mianowniku, prefiks „Rėmelis: ” zgodny z katalogiem, słowo wypisu z newslettera (atsisakau/„Atsisakyti”), fmt.parent_acc_* w mianowniku, many = ułamki.

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Plakietki stanu misji jako imiesłowy bierne / formy stanu, nie bezokoliczniki (bezokolicznik wygląda jak przycisk): „Neatlikta“, „Laukia patikros“, „Pavėluota“, „Atlikta“.
- Tytuły ekranów z przyciskiem języka: ≤ 17 znaków („Prisijungimas“, „Keisti slaptažodį“, „Kitas iš tėvų“, „Prisijunk su kodu“, „Dar vieni namai“).
