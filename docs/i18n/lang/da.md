# Dansk (da) – karta języka

Status: **stable** (fala 2, 2026-12-15)

## Wariant i rynek
- **Jeden tekst dla całego rynku duńskiego** (Dania; Wyspy Owcze, Grenlandia i duńskojęzyczni w Szlezwiku dostają to samo). Jedna karta sklepu da-DK.
- Pisownia według **Retskrivningsordbogen** (Dansk Sprognævn). Przecinek gramatyczny **bez przecinka startowego** (DSN dopuszcza oba warianty; wybieramy jeden: „Jeg håber at du kan lide appen.”, ale „Hvis du er færdig, så tryk her.”) – ta sama konwencja w całym tekście.
- Wariantów krajowych prawie nie ma; uważamy natomiast na **norwegizmy** (fala 2 tłumaczy też nb równolegle): „innstillinger”, „oppdrag”, „barnet ditt”, „ikke noe” → po duńsku „indstillinger”, „udfordring”, „dit barn”, „ikke noget”.
- Rodzice: „mor” i „far” (nie „mamma/pappa” – brzmi norwesko/szwedzko lub dziecinnie w tekście); w tekstach dla dziecka kolejność „mor eller far”.
- Waluta: korony duńskie („kr.”), ale tylko tam, gdzie polski mówi o prawdziwych pieniądzach (przykład kieszonkowego). Punkty nigdy nie są pieniędzmi.
- Daty, liczby, dni tygodnia i miesiące wyłącznie przez Intl (da-DK: 1.000,5; 15.12.2026; nazwy dni i miesięcy małą literą).
- Nazwa aplikacji (od 19.12.2026 wieczór): **„Heltedag”** (pod ikoną, `{app_name}`, 8 znaków), w sklepie **„Heltedag – sjove udfordringer”** (29; names.md). Nie tłumaczyć, nie odmieniać (bez dopełniacza „Heltedags” – przebudować: „udvikleren af appen Heltedag”). Poprzednie nazwy: „Udfordringer” (12 znaków, ucinana w launcherze), „Klaret!” (19.12 rano; kolizja z „Klaret – tjanser & lommepenge” w Google Play DK). Ryzyko odnotowane: „DayHero” (App Store DK).
- Konwencja `{app_name}` w zdaniu: zawsze **„appen {app_name}”** bez cudzysłowu; cudzysłów »…« tylko dla przycisku dziecka »Klaret!« (przycisk zostaje, nie jest już nazwą aplikacji). Nazwa może stać przed kropką, przecinkiem i nawiasem (reguły dla „!” i echa „Klaret! … er klar” uchylone 19.12.2026 wieczorem); nadal nie sama na początku zdania. Wyjątki: temat „[{app_name}]”, tytuły stron, sam tytuł marki. „udfordring(er)” jest wyłącznie terminem („misja”); w tytule sklepu i pierwszym zdaniu z dodatnim słowem („sjove udfordringer”) – samo „udfordringer”, zwłaszcza obok „familie”, bywa czytane jako „problemy”.

## Forma zwracania się
- do dziecka: **du** (małą literą), krótko, ciepło, z radością; tryb rozkazujący w instrukcjach jest naturalny („Tryk på din pakke!”).
- do rodzica: **du**, rzeczowo i przyjaźnie.
- Uzasadnienie: w duńskim forma „De” praktycznie zniknęła z codziennego języka (od lat 70.); używają jej tylko niektóre listy do osób starszych i rodzina królewska. Wszystkie aplikacje konsumenckie i rodzinne (MitID, MobilePay, Aula – szkolna platforma rodziców, DR, Netflix DK) mówią „du”. „De” w aplikacji rodzinnej brzmiałoby archaicznie i komicznie.
- Teksty prawne, sklep i maile (`who: public`): również **du**. Precyzja prawna z terminów RODO w wersji DA („dataansvarlig”, „samtykke”, „retlig forpligtelse”, „den registrerede”), nie z formy.
- Mail do całej rodziny (testerzy): **I / jer** (2. os. l.mn., „I” wielką literą – zaimek), np. „Tak fordi I tester med!”.

## Typografia
- Cudzysłowy: **»…«** (zwrócone do środka, standard duńskiej typografii); wewnętrzne **›…‹**. W krótkich etykietach bez cudzysłowów. Nie używać „…“ (niemieckie) ani "…".
- Myślnik: półpauza **ze spacjami** („ – ”); nie pauza (—).
- Brak spacji przed ! ? : ; (nie jak fr).
- Wielokropek: znak „…”.
- **Wielkie litery:** zwykła pisownia zdania wszędzie – w przyciskach, tytułach, zakładkach i nagłówkach („Tilføj udfordring”, „Mine klistermærker”). Rzeczowniki małą literą (inaczej niż de), nazwy dni i miesięcy małą literą. Tytuł w sklepie dokładnie jak w names.md.
- Przyciski: **tryb rozkazujący** (w duńskim to forma przycisków: „Gem”, „Annuller”, „Slet”, „Tilføj udfordring”, „Send tilbage”), nie bezokolicznik z „at”.
- Forma określona: duński ma rodzajnik doklejany (-en/-et/-ne). Przycisk ogólny bez rodzajnika („Slet udfordring”), pytanie potwierdzające z formą określoną („Slet udfordringen?”).
- Rodzaj gramatyczny: **et klistermærke, et point, et tema, et album, et skjold** (nijaki) vs **en udfordring, en belønning, en pakke, en serie, en ramme** (wspólny). Przymiotniki zgadzają się: „et sjældent klistermærke”, „en sjælden ramme”; statusy i chipy pisać zgodnie z rzeczownikiem, którego dotyczą (np. cena nagrody „Almindelig”, ale rzadkość naklejki „Almindeligt”).
- Dopełniacz imienia: **nigdy `{name}s`** (Jonas → „Jonas'”, nie „Jonass”). Imię w pozycji neutralnej: „Fra: {name}”, „{name} har klaret …”.
- Skrót punktów: domyślnie pełne „point” („50 point”); w chipach z `max: 8` – **„p”** („150 p”). Nie „pt.” (= „p.t.”, „obecnie”) i nie „pts”.
- Liczby i daty: Intl (da-DK).

## Długość
- Duński jest zbliżony długością do polskiego, ale złożenia rosną szybko („klistermærkepakke”, „indstillinger”). Zakładki (`max: 10`): „Indstillinger” (13) i „Belønninger” (11) się nie mieszczą → patrz Ustalenia. Nie skracać kropką.
- Złożenia pisać razem (duńska zasada): „klistermærkealbum”, „bonuspakke”, „QR-kode”, „6-cifret kode”.

## Liczba mnoga
- Intl.PluralRules('da'): **one, other**. Zero → other („0 udfordringer”). Uwaga: w Intl dla da kategoria `one` obejmuje też liczby ułamkowe typu 0,1–1,9 przy części dziesiętnej – dla liczb całkowitych tylko 1.
- **„point” nie zmienia się w liczbie mnogiej** („1 point”, „5 point”) – formy one/other mogą być identyczne, ale obie muszą być wpisane. Nie pisać angielskiego „points”.
- Inne: „1 dag / 2 dage”, „1 udfordring / 2 udfordringer”, „1 klistermærke / 2 klistermærker”, „1 pakke / 2 pakker”.
- Polskie „{count} dni” bez odmiany: po duńsku „1 dag / 2 dage” – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Jeg har gjort det!” / „Gjort!” (Zrobiłem!) | „Klaret!” |
| „Motiv” (motyw) | „Tema” („Mørkt tema”, jak w Androidzie DA) |
| „Serie” dla powtarzania zadania (seria = harmonogram) | „Gentagelse” („Stop gentagelsen”); „serie” tylko dla dni z rzędu |
| „Godkend” także dla „Zalicz” | „Tæl med” (zgłoszenie po terminie) – celowo inne słowo |
| „Menu” (lista szablonów) | zakładka z udfordringer (patrz Ustalenia) |
| „Familienavn” (= nazwisko!) dla „nazwa rodziny” | „familiens navn” |
| „Der findes ingen udfordringer.” (Brak zadań – urzędowo) | „Ingen udfordringer i dag.” / „Her er ikke noget endnu.” |
| „Er du sikker på, at du vil …?” w każdym oknie | „Slet udfordringen?” |
| rzeczowniki odczasownikowe („Sletning af konto”, „Gennemførelse”) | czasownik („Slet konto”, „når du sletter din konto”) |
| „Kode fra forælderen” (urzędowe „forælder” w tekście dziecka) | „Kode fra mor eller far”; „forælder” tylko w ustawieniach i tekstach prawnych |
| polski szyk; „ikke” po czasowniku w zdaniu podrzędnym („hvis du har ikke”) | szyk V2 w zdaniu głównym; w podrzędnym „hvis du ikke har” |
| „Indsamle point” (zbierać punkty dosłownie, urzędowo) | „få point”, „tjene point”, „samle klistermærker” |
| „Knuse sparegrisen” (rozbić dosłownie, brutalnie) | „tømme sparegrisen” / „åbne sparegrisen” |
| „Logge ind/logge på/logge af” na zmianę | konsekwentnie „Log ind” / „Log ud” |
| „Ups, noget gik forkert” | „Hov, noget gik galt.” |
| „Booster” (pl booster) | „pakke” („klistermærkepakke”) |
| zdrobnienia („butikken lille”, „klistermærkerne små”) | „butik”, „klistermærke” |
| „Telefon” zawsze dla „urządzenie” | „enhed” w ustawieniach; „telefon/mobil” tylko, gdy chodzi naprawdę o telefon |
| „Køb skaberen en kaffe” (kalka z angielskiego) | „Giv skaberen en kop kaffe” |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **pligt/pligter**, **huslige pligter/opgaver/gøremål**, **husarbejde**, **husholdningsopgaver**, **tjans/tjanser** (duńskie słowo na domowe „dyżury” – dokładnie to, czym aplikacja nie chce być), **lektier** (praca domowa ze szkoły – myli), **rengøringsplan**. „Opgave” nie jako główny termin (glosariusz: udfordring; „opgave” kojarzy się ze szkołą i pracą). Ostrożnie z „udføre/udført” (urzędowe) – dla dziecka „klare”, „lave”.
- Wyjątek prawny: „retlig forpligtelse” (art. 6 ust. 1 lit. c RODO) – brzmienie z EUR-Lex; regex `\bpligt…` nie łapie „forpligtelse” ani „oplysningspligt”.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- Główny termin: **udfordring** (jak nazwa aplikacji); „mission” odpada – w duńskim kojarzy się z misją religijną (Indre Mission).
- „Zatwierdź” = **Godkend**; „Zalicz” (po terminie) = **Tæl med** – rozróżnienie celowe („Tæl med for {points} point”).
- „Zrobiłem/Zrobiłam” = **„Klaret!”** – jedna forma, bez rodzaju; przełącznik form zbędny (do kodu).
- Seria (dni z rzędu) = **serie** („7 dage i træk”); powtarzanie zadania = **gentagelse**.
- Do dziecka **„mor eller far”** albo **„en voksen”**; „forælder/forældre” w tekstach rodzica i prawnych. Duński ma jedno słowo „voksen” dla adult i grown-up: rozróżnienie robimy kontekstem – dziecko: „en voksen”, „de voksne derhjemme”; rodzic: „voksne i familien”.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Kode fra mor eller far”** (22). Instrukcje i podpowiedzi cytują dokładnie to brzmienie.
- **Zakładka ustawień** (max 10): **„Opsætning”** (9); nagłówek ekranu: „Indstillinger”.
- **Zakładka nagród** (max 10): **„Præmier”** (7); nagłówek ekranu i termin: „Belønninger”.
- **Zakładka szablonów** (parent_layout.tab_tasks, max 10): naturalne „Udfordringer” ma 12 znaków. Propozycja dla redaktora: podnieść `max` tej zakładki do 12 (uwaga 19.12.2026: nazwa pod ikoną to już „Klaret!”); jeśli niemożliwe – „Opgaver” (7) jako jedyny wyjątek od zasady „opgave nie jako termin”. Do decyzji przed tłumaczeniem.
- **Zakładka naklejek w sklepie** (child_shop.tab_stickers, max 12): „Klistermærker” ma 13 znaków → podnieść `max` do 13 albo „Mærker” (6) – do decyzji redaktora.
- **Link wsparcia** (support.label): **„Giv skaberen en kop kaffe”** – bez nazwy serwisu, bez adresu (URL tylko w kodzie).
- **Przykład kwot:** 10 zł ≈ 17 kr. (w przykładach okrągło „20 kr.”).
- Karta sklepu: jak en/de – sklep i paczki zawsze „for point, aldrig for rigtige penge”; paczki to nagroda za serię, nie zakup.
- Dwa domy: „hos mor og hos far” w aplikacji OK; w sklepie neutralnie „familier med to hjem”.
- Katalog: nazwy naklejek zwykłą pisownią (małe litery poza imionami własnymi); gry słów zastępować duńskimi; słowa nieznane dziecku z krótką glosą; nazwy dwuznaczne według albumu (mandarynka: „mandarinand” vs „mandarin”; czubatka: „toppet and” vs „tophøne”); ramki z prefiksem „Ramme: ”.
- Do etapu kodu: słowo rezygnacji z maili testerów – propozycja „afmeld”; ukryć przełącznik Zrobiłem/Zrobiłam; zakładki wymagające decyzji o `max` (wyżej); dopełniacz imion (`{name}s` niedozwolony).

## Przykłady z aplikacji (dobre)
- „Klaret!” (duży przycisk dziecka)
- „Sjove udfordringer for hele familien: børn får point, samler klistermærker og vælger belønninger. Uden reklamer.” (sklep)
- „Ingen internetforbindelse. »Klaret!« bliver gemt på telefonen og sendt senere.”
- „Ingen udfordringer i dag – nyd dagen!”
- „Skjoldet reddede din serie! 🛡️”
- „Tæl med for 20 point” / „Godkend” / „Send tilbage”
- „Læg i sparegrisen” / „Tøm sparegrisen”

## Źródła prawne
- RODO (databeskyttelsesforordningen, GDPR) na EUR-Lex, DA: https://eur-lex.europa.eu/legal-content/DA/TXT/?uri=CELEX:32016R0679
- Prawo krajowe: databeskyttelsesloven (lov nr. 502 af 23. maj 2018) – https://www.retsinformation.dk/eli/lta/2018/502 (§ 6: zgoda dziecka na usługi społeczeństwa informacyjnego od 13 lat).
- Organ ochrony danych: Datatilsynet – https://www.datatilsynet.dk. Organ wiodący dla aplikacji pozostaje UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en.
- Google Play – zasady programu dla rodzin (DA): https://support.google.com/googleplay/android-developer/answer/9893335?hl=da
- Język i pisownia: Dansk Sprognævn / Retskrivningsordbogen – https://dsn.dk

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Kode fra mor eller far” (22), cytowany identycznie we wszystkich podpowiedziach; zakładki: „Opsætning”, „Præmier”; powrót: „Tilbage til de voksne” (parent_return.button, max 24); w tekście o odblokowaniu „forælderen”.
- Max nie podniesiony: zakładka szablonów „Opgaver” (max 10) i zakładka naklejek „Mærker” (max 12) to jedyne wyjątki od zasady „opgave nie jako termin”; ekran nadal „Udfordringer”. Wyjątek także: parent_kid.tab_tasks „Opgaver (30 dage)” (arbiter). Regex `opgave` w glosariuszu nie łapie tych kluczy – OK.
- Typowe kalki: „…bliver” na końcu zdania, „meldt klar” (→ „sendt”), „telefoner” zamiast „enheder”, „Noget gik galt” jako komunikat o dniu bez zadania, rzeczowniki odczasownikowe w nagłówkach („Sletning af konto”), „6 cifre” samotnie (→ „6-cifret kode”).
- Katalog: gołe bezokoliczniki jako nazwy naklejek brzmią jak polecenie; wykrzyknienia/emoji kopiowane z angielskiego („Ruller af grin”); „Bæ” = kupa (zostaje), nie język.
- Katalog: latawiec = „papirdrage” (drage = smok); Goblin zostaje (nisse = elf świąteczny); Mandarynka = „Mandarin”/„Mandarinand”, Czubatka = „Toppet and”/„Tophøne”; duchy słowiańskie z krótkim objaśnieniem („Domovoj, husånden”, „Leszy, skovånden”).
- Fałszywe alarmy check: „{done} af {total}” (max) i „Dragen fra Wisła” (nazwa rzeki).
- Do etapu kodu: słowo odpowiedzi „afmeld” na mail testerów; krótkie dni tygodnia man/tir/ons/tor/fre/lør/søn; przełącznik rodzaju „Klaret!” zbędny (jedna forma); „Ingen telefon” w fmt.no_device zostaje (PL: telefon); launcher: od 19.12.2026 wieczorem „Heltedag” (8 znaków; wcześniej „Klaret!”, a „Udfordringer” było ucinane).
- Etykieta „Giv administratorrollen videre, og slet kun min konto” (page_delete.in_app_p1) nie ma odpowiednika w aplikacji (jak w innych językach).
