# Suomi (fi) – karta języka

Status: **stable** (fala 2, 2026-12-15)

## Wariant i rynek
- **Jeden tekst dla Finlandii** (karta sklepu fi-FI). Fiński ma praktycznie jeden rynek, więc problem typu Mom/Mum nie występuje: „äiti”, „isä”, „koti”, „kauppa” są wszędzie takie same.
- **Yleiskieli** (standardowy język pisany) wszędzie, także w tekstach do dziecka. Bez form mówionych („mä/sä”, „meen”, „kato”) i bez slangu (Helsinki „stadi”, „skidi”, „faija”). Ciepło budujemy słowami i krótkimi zdaniami, nie potocznością.
- Szwedzkojęzyczni Finowie dostają kartę sv; nie wplatać szwedzkich słów do fi.
- Waluta tylko euro; daty, liczby, dni tygodnia i miesiące wyłącznie przez Intl (fi-FI) – nigdy ręcznie.
- Nazwa aplikacji: **„Tehtävät”** (pod ikoną, `{app_name}`), w sklepie **„Tehtävät – perheen seikkailut”** (names.md). Nie tłumaczyć, nie odmieniać.
- Uwaga: „Tehtävät” to rzeczownik w liczbie mnogiej i jednocześnie zwykłe słowo (główny termin glosariusza). Zdania typu „Tehtävät on ilmainen” są niegramatyczne/dwuznaczne. Zawsze **„{app_name}-sovellus”** – przypadek niesie „sovellus”, nie nazwa: „{app_name}-sovelluksessa”, „{app_name}-sovelluksen”. Albo przebudować zdanie („Tervetuloa!”, „Sovelluksessa …”).

## Forma zwracania się
- do dziecka: **sinä** (sinuttelu), krótko, ciepło, z radością; tryb rozkazujący w zachętach jest OK („Avaa tarrapussi!”). Zaimków „sinä/minä” zwykle nie piszemy – końcówka czasownika wystarcza („Sait 20 pistettä!”, nie „Sinä sait…”).
- do rodzica: **sinä**, rzeczowo i przyjaźnie.
- Uzasadnienie: fińskie aplikacje konsumenckie, bankowe i nawet urzędowe (Wolt, MobilePay, Yle Areena, OP, Kela, Vero, Google/Android FI) mówią do użytkownika „sinä”. Teititely („te”) w interfejsie brzmi dziś staroświecko i urzędowo, a w rodzinnej aplikacji – zimno. Jeden głos dla rodzica i dziecka.
- `who: both`: bezosobowo albo „sinä” (często fiński pasyw: „Tehtävä tallennettiin”, „Yritetään uudelleen”).
- `who: public` (sklep, strony prawne): również **sinä**, jak Kela i Vero; precyzja prawna z terminów RODO w wersji FI (patrz Źródła), nie z formy grzecznościowej.
- Maile testerów do całej rodziny: **te** (l.mn. „wy” – „Kiitos, että testaatte!”), wyjątek jak de „ihr”.
- Polskie „Ty/Twój” wielką literą → zawsze mała („sinun”, „albumisi”).

## Zmienne – zawsze w mianowniku (zasada nadrzędna dla fi)
Fiński ma ok. 15 przypadków i dołącza końcówki do wyrazu (also do imion: „Annan”, „Annalle”, „Annalta”). **Zmienna (`{name}`, `{parent}`, `{child}`, `{app_name}`, `{item}`, `{reward}`, `{album}`, `{date}` itd.) nie może dostać końcówki przypadka ani sufiksu** – kod nie zna tematu fleksyjnego (Anna → Annan, Iiris → Iiriksen, Joel → Joelin; „Tehtävät” → „Tehtävien”), a końcówka po dwukropku („{name}:lle”) wygląda technicznie i bywa błędna.
- Zmienna stoi **w mianowniku**: jako podmiot („{name} teki tehtävän”, „{name} sai {points} pistettä”), w apozycji albo po etykiecie z dwukropkiem („Lähettäjä: {name}”, „Palkinto: {reward}”, „Lapsi: {child}”), w nawiasie lub po myślniku („Tehtävät – {name}”).
- **Zakazane:** „{name}n”, „{name}:n”, „{name}lle”, „{name}:lta”, „{item}ssa”, „{app_name}ssa”, „{name}-kin”, sufiksy dzierżawcze.
- Gdy zdanie wymaga przypadka, przypadek dostaje **słowo obok**: „{app_name}-sovelluksessa”, „tarra {item} on nyt albumissa” (apozycja), „Kenelle? {name}”. Dopełniacz dzierżawczy („Annan tehtävät”) przebudować: „{name}: tehtävät” / „Tehtävät ({name})”.
- `{count}` / `{points}` jako cyfra też bez końcówki („{count}:llä” – nie); przypadek niesie rzeczownik: „{count} päivän putki”, „{points} pisteellä”.
- Wołacz nie istnieje – „Hei, {name}!” jest poprawne.

## Typografia
- Cudzysłowy: **”…”** (oba znaki U+201D – fińska norma, nie „…“ ani “…”); wewnętrzne **’…’** (oba U+2019). W krótkich etykietach bez cudzysłowów. Nazwy przycisków cytowane w instrukcjach – w ”…”.
- Myślnik: półpauza **ze spacjami** („ – ”); w zakresach bez spacji („2–4”). Bez pauzy (—).
- Brak spacji przed ! ? : ; (inaczej niż fr). Wielokropek „…”.
- Wielkie litery: **tylko pierwsza litera** w przyciskach, zakładkach, tytułach i nagłówkach („Lisää tehtävä”, nigdy „Lisää Tehtävä”). Tytuł w sklepie dokładnie jak w names.md. Nazwy dni i miesięcy małą literą (Intl to robi).
- Przyciski: **tryb rozkazujący 2. os. l.poj.** – standard Android/iOS FI („Tallenna”, „Peruuta”, „Lisää tehtävä”, „Hyväksy”), nie bezokolicznik („Tallentaa”). Pytania potwierdzające: fiński pasyw z „-ko/-kö” („Poistetaanko tehtävä?”) – naturalne i bez „Czy na pewno…”.
- Złożenia piszemy razem („tarrapussi”, „säästöpossu”, „bonuspisteet”); przy skrótach, cyfrach i identycznych samogłoskach na styku – łącznik („QR-koodi”, „6-numeroinen”, „tarra-albumi”, „{app_name}-sovellus”).
- Liczby (Intl fi): spacja twarda jako separator tysięcy („1 000”), przecinek dziesiętny („2,5”), „50 %” ze spacją, waluta po kwocie ze spacją („2 €”).
- Skrót punktów: **„p”** bez kropki z twardą spacją („50 p”, „+20 p”) – tylko gdy `max` wymusza; inaczej pełne „pistettä”.
- Liczebniki porządkowe z kropką („1.”, „7. päivä”); daty przez Intl.
- Bez rodzaju gramatycznego: „hän” = on/ona; przełącznik Zrobiłem/Zrobiłam zbędny.

## Długość
- Fiński bywa o 30–40% dłuższy, a złożenia rosną szybko („tehtäväpohjaluettelo”). Przy `max` rozbijać złożenia na dwa słowa albo wybrać krótszy rdzeń („Uusi”, „Pohjat”). Nie skracać kropką.
- Zakładki (max 10) mieszczą się: Tänään (6), Viikko (6), Tehtävät (8), Lapset (6), Palkinnot (9), Asetukset (9), Pisteet (7), Kauppa (6), Profiili (8).
- Końcówki przypadków wydłużają też chipy z liczbami („{points} pisteellä”) – sprawdzać `max` dla całego tekstu.

## Liczba mnoga
- Intl.PluralRules('fi'): **one, other**. Zero → other („0 pistettä”).
- **Po liczebniku > 1 rzeczownik w partitivusie liczby pojedynczej**, nie w liczbie mnogiej: one „{count} piste” / other „{count} pistettä”; „1 päivä / {count} päivää”; „1 tarra / {count} tarraa”. Częsty błąd: „{count} pisteet”.
- W przypadkach innych niż mianownik i partitivus rzeczownik po liczbie stoi w tym samym przypadku l.poj. dla obu kategorii („{points} pisteellä”, „{count} päivän putki”) – formy one/other mogą być wtedy identyczne, ale obie muszą być wpisane.
- Uzgodnienie przymiotnika: „1 uusi tarra” / „{count} uutta tarraa”.
- Polskie „{count} dni” bez odmiany: po fińsku zawsze odmiana – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „missio” (misja) | „tehtävä” – „missio” brzmi religijnie/korporacyjnie |
| zaimki przy każdym czasowniku („Sinä voit…”, „Minä tein…”) | sama końcówka: „Voit…”, „Tein sen!” |
| „sinun albumi” / „sinun putki” (polski zaimek dzierżawczy) | sufiks: „albumisi”, „putkesi” albo bez zaimka („Albumi”) |
| „Oletko varma, että haluat…?” (Czy na pewno chcesz…?) | „Poistetaanko tehtävä?” |
| „Tehty!” / „Valmis!” (Zrobione!) dla przycisku dziecka | „Tein sen!” |
| „Hyväksy” dla „Zalicz” (po terminie) | „Kuittaa” – celowo inne niż „Hyväksy” |
| „sarja” dla powtarzania zadania (seria = harmonogram) | „toisto” („Lopeta toisto”); dni z rzędu = „putki” |
| „Motiivi” (motyw) | „teema” (jak Android: „Tumma teema”) |
| „Valikko” (menu = lista szablonów) | „Tehtävät” (zakładka), szablon = „tehtäväpohja” |
| „Paketti” / „booster” (paczka) | „tarrapussi” (jak saszetki Panini) |
| „Koodi vanhemmalta” („vanhempi” = też „starszy”) | „aikuiselta”, „äidiltä tai isältä” |
| „perheen sukunimi” / „sukunimi” dla „nazwa rodziny” | „perheen nimi” |
| „talo” (budynek) / „talous” dla „dom” | „koti”, „äidin luona”, „isän luona” |
| zdrobnienia („kauppanen”, „tarranen”, „possunen”) | „kauppa”, „tarra”, „säästöpossu” |
| rzeczowniki odczasownikowe („Tilin poistaminen suoritetaan”) | czasownik: „Poista tili”, „kun poistat tilisi” |
| „Klikkaa” (kliknij) na telefonie | „Napauta” |
| „Ups, coś poszło nie tak” dosłownie („Ups, jotain meni ei niin”) | „Hups, jokin meni vikaan.” |
| „Tallennettiin onnistuneesti” (urzędowe) | „Tallennettu” |
| „Ei ole tehtäviä.” (Brak zadań – sucho) | „Ei tehtäviä tänään – nauti päivästä!” |
| „{name}:lle” / „{name}n” (odmiana zmiennej) | patrz sekcja Zmienne |
| formy rodzajowe z pl („znalazłem”, „Zrobiłam”) | fiński nie ma rodzaju – jedna forma |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **kotityö(t)**, **kotiaskare(et)** / **askare**, **velvollisuus / velvollisuudet**, **kotitehtävä(t)** (to i praca domowa ze szkoły, i obowiązki – myli), **läksyt**, **kotihommat**, **siivousvuoro**, **taloustyöt**, **duuni**, **missio** (glosariusz: tehtävä). Ostrożnie z „homma” i „työ” w tekstach dziecka (brzmią jak praca) – „tehtävä”, „onnistua”, „tehdä”.
- Wyjątek prawny: w polityce prywatności „lakisääteinen velvoite” (art. 6 ust. 1 lit. c RODO) – brzmienie z EUR-Lex FI; regex jej nie łapie („velvoite” ≠ „velvollisuus”).
- Uwaga: „tehtävä” jest głównym terminem (jak nazwa aplikacji) – dozwolone; zakazane jest tylko złożenie „kotitehtävä”.
- Regexy: `work/fi/glossary-fi.json` → `forbidden` (zawierają też anglicyzmy „sticker/stikkeri”, „streak”, „booster”). Sprawdzone, że nie łapią „askarrella/askartelu” (prace plastyczne).

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Hyväksy** (stan „Hyväksytty”); „Zalicz” (po terminie) = **Kuittaa** (stan „Kuitattu!”, „Kuittaa tehdyksi”) – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Palauta** (stan „Palautettu”), łagodnie; dziecko widzi „Yritä vielä kerran”.
- „Zrobiłem/Zrobiłam” = **„Tein sen!”** – jedna forma; przełącznik rodzaju ukryć dla fi.
- Seria (dni z rzędu) = **putki** („7 päivän putki”, „päivää putkeen”); tarcza = **kilpi** („Kilpi pelasti putkesi!”); powtarzanie zadania = **toisto**.
- Do dziecka: **„aikuinen”** („Pyydä aikuista”), „äiti tai isä”, „vanhempasi” (l.mn. „vanhemmat” jednoznaczne); fi nie rozróżnia adult/grown-up.
- Przycisk powitalny dziecka „Mam kod od rodzica” (max 24): **„Sain koodin aikuiselta”** (22) – naturalne dla dziecka („Dostałem kod od dorosłego”), pasuje też do drugiego rodzica i resetu hasła; unika dwuznacznego „vanhemmalta”. Instrukcje cytują dokładnie: valitse ”Sain koodin aikuiselta”.
- Zakładki (max 10): ustawienia **„Asetukset”** (9, jak Android FI); nagrody **„Palkinnot”** (9). Nagłówki ekranów te same. Pozostałe: Tänään, Viikko, Tehtävät, Lapset; u dziecka Pisteet, Kauppa, Profiili; w sklepie dziecka Tarrat, Avatarit, Kehykset.
- Link wsparcia (Buy Me a Coffee, bez nazwy serwisu): **„Tarjoa tekijälle kahvit”** (23) – fiński idiom „tarjota kahvit” (ugościć kawą), forma sinä; nie kalka „Osta minulle kahvi”.
- Przykład kwot: 10 zł ≈ **2 €** („esim. 2 € tablettiaikaa 100 pisteellä” – kwota przez Intl: „2 €”).
- Karta sklepu: jak en/de – kauppa i tarrapussit zawsze „pisteillä, ei koskaan oikealla rahalla”; tarrapussi to nagroda za putki, nie zakup.
- Dwa domy: „äidin luona” / „isän luona” w aplikacji OK; w sklepie neutralnie: „perheille, joilla on kaksi kotia”.
- Kod: „6-numeroinen koodi”, „QR-koodi”.
- Zmienne zawsze w mianowniku (sekcja Zmienne) – recenzenci sprawdzają to w każdym kluczu z `vars`.
- Katalog: nazwy naklejek – zwykła pisownia (wielka tylko pierwsza litera i nazwy własne); gry słów zastępować fińskimi; słowa nieznane dziecku z krótką glosą; uwaga na dwuznaczne nazwy według albumu (jak de/fr: mandarynka owoc vs kaczka).
- Do etapu kodu: ukryć przełącznik Zrobiłem/Zrobiłam; wykrywanie Mama/Tata → „äiti”/„isä”; słowo rezygnacji z maili testerów **„peruuta”** (obsługa odpowiedzi musi je akceptować); sprawdzić, czy kod nigdzie nie dokleja końcówek do zmiennych.

## Przykłady z aplikacji (dobre)
- „Tein sen!” (duży przycisk dziecka)
- „Perheen yhteiset tehtävät: lapset keräävät pisteitä ja tarroja ja valitsevat palkintoja. Ei mainoksia.” (sklep)
- „Ei verkkoyhteyttä. ”Tein sen!” tallennetaan tähän puhelimeen ja lähetetään myöhemmin.”
- „Ei tehtäviä tänään – nauti päivästä!”
- „Kilpi pelasti putkesi!”
- „{name} sai 20 pistettä” (zmienna jako podmiot) / „Lähettäjä: {parent}”
- „Hyväksy” / „Palauta” / „Kuittaa tehdyksi”
- „Poistetaanko tehtävä?”

## Źródła prawne
- RODO (yleinen tietosuoja-asetus) na EUR-Lex, FI: https://eur-lex.europa.eu/legal-content/FI/TXT/?uri=CELEX:32016R0679 – terminologia: „yleinen tietosuoja-asetus”, „henkilötiedot”, „rekisterinpitäjä”, „henkilötietojen käsittelijä”, „rekisteröity”, „suostumus”, „lakisääteinen velvoite”, „oikeutettu etu”.
- Organ ochrony danych (Finlandia): Tietosuojavaltuutetun toimisto – https://tietosuoja.fi. Organ wiodący dla aplikacji pozostaje UODO (decisions.md, en) – w tekstach prawnych z oryginalną nazwą.
- Prawo krajowe: Tietosuojalaki 1050/2018 (wiek zgody dziecka na usługi online: 13 lat) – https://www.finlex.fi/fi/laki/ajantasa/2018/20181050
- Google Play – zasady programu dla rodzin (FI): https://support.google.com/googleplay/android-developer/answer/9893335?hl=fi

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Sain koodin aikuiselta” (22 zn.), cytowany identycznie w 5 podpowiedziach zaproszeń i w login.reset_hint.
- Zakładki: Asetukset / Palkinnot; „Tarjoa tekijälle kahvit” jako link wsparcia.
- Rzadkość „Legenda” (max 12), bo „legendaarinen” ma 13 zn.; etykieta ceny tak samo.
- Etykiety w partii B zgodne z A: „Vanhemmat ja muut aikuiset”, „Lisää vanhempi tai muu aikuinen”, „Lisää vielä yksi laite”, „Vaihda lapsen tilille”.
- Powtarzający się błąd: przecinek przed „eikä/etkä/tai/ja” łączącym zdania – w fińskim bez przecinka.
- „vanhempi” = także „starszy”: wobec dziecka używać „aikuinen” (np. „Palaa aikuisen tilille”).
- Kalki/błędy: „Valmista!” zamiast „Valmis!”; zdania bez rzeczownika („on oltava eri”); czasowniki z błędnym przypadkiem (osua + illatiivi); 1. osoba w toastach.
- „vartti” potoczne – używać „15 minuuttia” spójnie.
- Katalog: wymyślone słowa sprawdzać jako prawdziwą fińszczyznę (Sukkakaija -> Sukkamustekala, Voisarvikonna -> Voisarvikilpikonna); Mandarynka = Mandariinisorsa, Czubatka = Töyhtöankka/Töyhtökana; ramki zaczynają się „Kehys: ”.
- Do kodu: słowo wypisu (unsubscribe) do ustalenia; {days} przyjmowane jako „N päivää” (partitiivi) – sprawdzić lib/format; fmt.parent_acc_* to mianownik („Odottaa tarkistusta: {parent}”); ceny „{points} p” z twardą spacją.
- Do oryginału PL: page_delete.in_app_p1 cytuje przycisk „Przekaż rolę administratora i usuń tylko moje konto” bez klucza źródłowego; welcome.second_parent_button „Mam kod” nie mieści się w max 28 w pełnej formie.
