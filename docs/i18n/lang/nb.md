# Norweski bokmål (nb) – karta języka

Status: **stable** (fala 2, 2026-12-15).

## Wariant i rynek
- **Wyłącznie bokmål**, jeden tekst dla Norwegii (Intl `nb`; w Google Play karta sklepu „Norwegian – no-NO”). Bez nynorsk: nigdy „ikkje”, „eg”, „kva”, „berre”, „heim”, „ein”, „no” (= nå).
- **Umiarkowany, współczesny bokmål** jak w NRK, Vipps, Google/Apple nb – bez form radykalnych i bez staroświeckich (riksmål):
  - rzeczowniki żeńskie: konsekwentnie forma na **-en** („appen”, „rekken”, „siden”, „boken”, „uken”), nie „-a” („boka”, „uka”) – spójność ważniejsza niż wybór; wyjątek tylko w nazwach w katalogu, jeśli gra słów tego wymaga;
  - czas przeszły czasowników słabych na **-et** („lagret”, „åpnet”, „sendt”), nie „lagra”, „åpna”;
  - „hjem”, „hjemme” (nie „heim”); „nå” (nie „nu”); „etter” (nie „efter”).
- **Nie dopuszczać form duńskich i szwedzkich** (najczęstsza pułapka modeli): „mig/dig/sig” → meg/deg/seg; „hvad” → hva; „efter” → etter; „nu” → nå; „opgave” → oppgave; „klistermærke/klistermärke” → klistremerke; „indstillinger/inställningar” → innstillinger; „och/inte/också” (sv) → og/ikke/også; miękkie spółgłoski duńskie („gade”, „købe”) → norweskie („gate”, „kjøpe”). Regexy w `work/nb/glossary-nb.json` → `forbidden`.
- Rodzice w tekstach dziecka: **mamma / pappa** (nie „mor/far”, nie „mamma/pappa” ze skośnikiem). Neutralnie: „en voksen”, „de voksne i familien”.
- Daty, liczby, waluty wyłącznie przez Intl (nb: „1 000” ze spacją, „2,5”, „25 kr”).
- Nazwa aplikacji (od 15.12.2026): pod ikoną **„Klarte det!”** (`{app_name}`), w sklepie **„Klarte det! Oppdrag og merker”** (names.md). Nie tłumaczyć, nie odmieniać, „!” zawsze zostaje.
- **Konwencja `{app_name}` w zdaniu:** „appen {app_name}” bez cudzysłowu („i appen Klarte det!”, „Appen Klarte det! er gratis.”); cudzysłów «…» zostaje tylko dla przycisku dziecka «Klarte det!» – nazwa i przycisk się nie mylą. {app_name} nigdy na końcu zdania przed kropką ani jako pierwsze słowo zdania; unikać też przecinka zaraz po nazwie („…appen Klarte det!, får …” – przebudować). Wyjątki bez „appen”: temat „[{app_name}] …”, tytuł karty „{title} – {app_name}”, napis na opakowaniu.
- „oppdrag” jest znowu **tylko** zwykłym terminem glosariusza (misja), małą literą w zdaniu; wielką tylko na początku etykiety/zakładki („Oppdrag”). Obejścia typu „appen Oppdrag” – nieaktualne.

## Forma zwracania się
- do dziecka: **du** (małą literą), krótko, ciepło, z radością; tryb rozkazujący w zachętach („Åpne pakken din!”, „Velg et tema”).
- do rodzica: **du** (małą literą), rzeczowo i przyjaźnie („Legg til et oppdrag”, „Du kan endre dette i innstillingene”).
- Uzasadnienie: w Norwegii „De” (forma grzecznościowa) praktycznie wyszło z użycia po latach 70.; banki (DNB, Vipps), urzędy (NAV, Helsenorge), szkoły i wszystkie aplikacje rodzinne i dla dzieci mówią „du”. „De” brzmiałoby staroświecko albo ironicznie. Jeden głos „du” dla dziecka, rodzica, sklepu i tekstów prawnych.
- `who: public` (sklep, teksty prawne, maile): też **du**; precyzja prawna z terminów norweskiej wersji RODO („behandlingsansvarlig”, „samtykke”, „rettslig forpliktelse”, „berettiget interesse”, „personopplysninger”), nie z formy.
- Maile testerów do całej rodziny: **„dere”** (l.mn.) – naturalne w zwracaniu się do rodziny („Takk for at dere tester!”).
- Polskie „Ty/Twój” wielką literą → zawsze małą („du”, „din”).
- **Zaimek dzierżawczy po rzeczowniku**, jak w mowie norweskiej: „kontoen din”, „pakken din”, „familien din”. Forma przed rzeczownikiem („din konto”) jest emfatyczna albo brzmi po duńsku – tylko gdy akcent naprawdę pada na „twój”.

## Typografia
- Cudzysłowy: **«…»** (zalecenie Språkrådet); wewnętrzne **‘…’**. Nigdy "…" proste ani „…” polskie. W krótkich etykietach bez cudzysłowów. Nazwy przycisków cytowane w instrukcjach: «Kode fra en voksen».
- Myślnik: **tankestrek „–” ze spacjami** we wtrąceniach („Ingen oppdrag i dag – kos deg!”); w zakresach bez spacji (2–4). Nie używać pauzy (—).
- Brak spacji przed ! ? : ; (inaczej niż fr).
- Wielokropek: znak „…”.
- Wielkie litery: **tylko pierwsza litera** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Legg til oppdrag”, nigdy „Legg Til Oppdrag”). Dni tygodnia i miesiące małą literą (Intl). Tytuł w sklepie dokładnie jak w names.md.
- Przyciski: **tryb rozkazujący** (w norweskim UI = forma bezokolicznika bez „å”): „Lagre”, „Avbryt”, „Legg til”, „Godkjenn”, „Slett”. To standard Android/iOS nb.
- **Złożenia pisać razem** (særskriving to w norweskim rażący błąd): „klistremerkealbum”, „klistremerkepakke”, „sparegrisen”, „familiekode”, „QR-kode”, „e-postadresse”, „6-sifret kode”. Nigdy „klistremerke album”, „QR kode”.
- Skrót punktów: najlepiej **pełne „poeng”** (krótkie, ta sama forma w l.poj. i l.mn.: „1 poeng”, „50 poeng”). Gdy `max` naprawdę wymusza: „p” bez kropki („50 p”). Nie „pkt”, nie „pts”.
- Liczby i daty: Intl (nb: „15.12.2026”, „1 000”, „2,5”, „25 kr” – kwota przed „kr”). Liczebniki porządkowe z kropką („1.”, „15.”) – z Intl.
- Szyk V2: czasownik zawsze na drugim miejscu w zdaniu głównym („I dag har du tre oppdrag”, nie „I dag du har”).

## Długość
- Norweski jest zbliżony długością do polskiego, ale złożenia bywają długie („Innstillinger” 13, „Belønninger” 11, „Klistremerker” 13). Patrz Ustalenia – nie skracać kropką („Innst.”), przeformułować.
- Znane ryzyka limitów: `pack_stage.skip` (max 8): „Hopp over” ma 9 → **„Videre”**; `parent_kid.status_rejected` (max 14): „Sendt tilbake” (13) OK; `parent_today.move_to_today_button` (max 20): „Flytt til i dag” (15) OK; `child_shop.tab_stickers` (max 12): patrz Ustalenia.

## Liczba mnoga
- Intl.PluralRules('nb'): **one, other**. Zero → other („0 poeng”, „0 dager”), choć często lepiej „Ingen poeng ennå”.
- „poeng” i „oppdrag” mają tę samą formę w l.mn. (1 poeng / 5 poeng; 1 oppdrag / 5 oppdrag), ale przymiotnik i forma określona się zmieniają („1 nytt klistremerke / 3 nye klistremerker”; „1 dag / 7 dager”; „1 pakke / 2 pakker”) – formy one/other piszemy dla całego zdania.
- Polskie „{count} dni” bez odmiany → po norwesku zawsze „1 dag / 2 dager”; prosić redaktora o `plural`, gdy go brak. „7 dager på rad”.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Jeg gjorde det!” / „Gjort!” (Zrobiłem!) | **„Klarte det!”** |
| „Huk av oppgaven” (odhaczyć zadanie) w tekście dziecka | „Klarte det!”; u rodzica „Merk som ferdig” |
| „Gjør oppdraget” (zrobić zadanie) | „Fullfør oppdraget”, „Klar oppdraget” |
| „Motiv” (motyw) | „tema” („Mørkt tema” – jak Android) |
| „Serie” dla dni z rzędu | „rekke”, najczęściej „… dager på rad” |
| „Serie” dla powtarzania zadania | „gjentakelse” („Gjentas hver uke”, „Stopp gjentakelsen”) |
| „Meny” (lista szablonów) | „Oppdrag” (zakładka) |
| „Bestått” / „Telle” (Zalicz) | „Godta” („Godta for {points} poeng”) |
| „Familienavn” (= nazwisko!) dla „nazwa rodziny” | „familiens navn”, „navnet på familien” |
| „Du har ingen oppgaver.” (Brak zadań – sucho, „oppgaver” szkolne) | „Ingen oppdrag i dag – kos deg!” |
| „Er du sikker på at du vil …?” w każdym oknie | „Slette oppdraget?” |
| rzeczowniki odczasownikowe („Sletting av kontoen”, „Gjennomføring”) | czasownik („Slett kontoen”, „når du sletter kontoen”) |
| „din konto”, „ditt barn” (polski szyk dzierżawczy) | „kontoen din”, „barnet ditt” |
| „telefonen av barnet” | „barnets telefon”, „telefonen til barnet” |
| strona zwrotna jak pl „zapisze się” → „lagrer seg” | „lagres” / „blir lagret” |
| polski szyk przy przysłówku na początku („Nå du kan …”) | V2: „Nå kan du …” |
| zdrobnienia („butikklille”, „poengene små”) | „butikk”, „poeng” |
| „Booster” | „pakke” („klistremerkepakke”) |
| „Knus sparegrisen” dosłownie wszędzie | w zabawie OK; neutralnie „tøm sparegrisen” / „åpne sparegrisen” |
| „Logge seg på / logge seg av” obok „logg inn” | konsekwentnie „Logg inn” / „Logg ut” |
| „mail”, „e-mail” | „e-post” („e-postadresse”) |
| rozdzielne złożenia („klistremerke album”) | razem („klistremerkealbum”) |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **gjøremål** (standardowe tłumaczenie „chores”/to-do), **husarbeid**, **husstell**, **husoppgaver / husholdningsoppgaver / hjemmeoppgaver**, **arbeidsoppgaver**, **plikt / plikter / husplikter**, **lekser / lekse** (praca domowa ze szkoły – myli), **oppgave** jako główny termin (szkolne; glosariusz: **oppdrag**), **jobb/jobbe** w znaczeniu misji („tjene penger på jobb” sugeruje pracę zarobkową).
- Wyjątek prawny: „rettslig forpliktelse” (art. 6 ust. 1 lit. c RODO, norweska wersja) – regex łapie tylko samodzielne „plikt(er)”, nie „forpliktelse”.
- Dodatkowo regexy łapią anglicyzmy („sticker”, „streak”, „booster”) oraz typowe formy duńskie/szwedzkie/nynorsk – patrz Wariant.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Godkjenn** („Godkjent”); „Zalicz” (po terminie) = **Godta** („Godta for {points} poeng”, „Godtatt!”) – rozróżnienie celowe (różne słowa, choć wspólny rdzeń; recenzenci pilnują, by nie mieszać).
- „Odrzuć / do poprawki” = **Send tilbake** (łagodnie; status „Sendt tilbake”; dziecko widzi „Prøv igjen”), nie „Avvis”.
- „Zrobiłem/Zrobiłam” = **„Klarte det!”** (11, max 12) – jedna forma bez rodzaju; okrzyk dumy, naturalny u dzieci. „Jeg klarte det!” (15) się nie mieści. Przełącznik rodzaju zbędny. Inne motywy (`theme.*.done_label`, „Zrobione”) = „Ferdig!” / „Ferdig”.
- Seria (dni z rzędu) = **rekke** („Rekken din: 7 dager på rad”); tarcza = **skjold** („Skjoldet reddet rekken din!”); powtarzanie zadania = **gjentakelse**.
- Do dziecka **„en voksen”** – w norweskim to zwykłe słowo także w mowie do dzieci („Spør en voksen”), rozróżnienie adult/grown-up nie istnieje. „mamma eller pappa” tam, gdzie chodzi o rodziców.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **«Kode fra en voksen»** (18). Obejmuje też drugiego rodzica i dorosłego po resecie hasła (jak uk). Instrukcje cytują dokładnie to brzmienie w «…». (Alternatywa odrzucona: „Kode fra mamma eller pappa” – 26 > 24.)
- **Zakładka ustawień** (max 10): **„Oppsett”** (7); nagłówek ekranu „Innstillinger” (13 się nie mieści w zakładce).
- **Zakładka nagród** (max 10): **„Premier”** (7); główny termin `reward` = **premie** wszędzie (dzieci i rodzice mówią „premie”; „belønning” brzmi wychowawczo i „Belønninger” ma 11).
- Pozostałe zakładki: „I dag”, „Uke”, „Oppdrag”, „Barn”, „Poeng”, „Butikk”, „Profil”.
- Przełącznik w sklepie (`child_shop.tab_stickers`, max 12): „Klistremerker” ma 13 → propozycja dla leada: podnieść `max` do 13 dla nb; jeśli nie – **„Merker”** (obok „Avatarer”, „Rammer” kontekst jasny). Nie „Stickers”.
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu): **„Spander en kaffe”** (16) – „spandere” to naturalne „postawić komuś”; w zdaniu „Liker du appen? {support_link}”. URL tylko w kodzie.
- **Przykład kwot**: 10 zł ≈ **25 kr** (NOK). W sklepie bez kwot („ekte penger”).
- Karta sklepu: jak en/de/fr – butikk i pakker zawsze „for poeng, aldri for ekte penger”; pakker to nagroda za rekke, nie zakup.
- Dwa domy: w aplikacji „hos mamma” / „hos pappa”; w sklepie neutralnie „for familier med to hjem”.
- Konto: „konto” (m., „kontoen”); aplikacja: „app” („appen”); urządzenie u rodzica „enhet”, u dziecka „telefon”/„nettbrett”.
- Katalog: nazwy klistremerker – zwykła pisownia (wielka tylko pierwsza litera i nazwy własne), złożenia razem; gry słów zastępować norweskimi; słowa nieznane dziecku z krótką glosą; nazwy dwuznaczne według albumu (mandarynka: „mandarinand” vs „mandarin”; czubatka: kaczka vs kura), ramki z prefiksem jak w innych językach („Ramme: …”).
- Do etapu kodu: słowo rezygnacji z maili testerów – propozycja **„avmeld”** (obsługa odpowiedzi musi je akceptować, także „meld av”); wykrywanie Mama/Tata → „mamma”/„pappa”; przełącznik Zrobiłem/Zrobiłam zbędny.

## Przykłady z aplikacji (dobre)
- „Klarte det!” (duży przycisk dziecka, a zarazem nazwa aplikacji)
- „Barna trykker «Klarte det!», tjener poeng og velger premier. Helt uten reklame.” (sklep)
- „Ingen internett. «Klarte det!» lagres på denne telefonen og sendes senere.”
- „Ingen oppdrag i dag – kos deg!”
- „Skjoldet reddet rekken din!”
- „Godta for 20 poeng” / „Godkjenn” / „Send tilbake”
- „Åpne pakken din!”

## Źródła prawne
- RODO: EUR-Lex nie ma wersji norweskiej (Norwegia jest w EOG, nie w UE). Obowiązujący norweski tekst RODO („personvernforordningen”) jest włączony do ustawy o danych osobowych: personopplysningsloven (LOV-2018-06-15-38) – https://lovdata.no/dokument/NL/lov/2018-06-15-38 . Terminy: „personopplysninger”, „behandlingsansvarlig”, „databehandler”, „den registrerte”, „samtykke”, „rettslig forpliktelse”, „berettiget interesse”, „tilsynsmyndighet”. Zgoda dziecka na usługi informacyjne: od 13 lat (personopplysningsloven § 5).
- Organ ochrony danych (Norwegia): **Datatilsynet** – https://www.datatilsynet.no
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en/de/uk/es.
- Marketing do dzieci (terminologia, sklep): Forbrukertilsynet – https://www.forbrukertilsynet.no
- Google Play – zasady programu dla rodzin (nb): https://support.google.com/googleplay/android-developer/answer/9893335?hl=no
- Norma językowa: Språkrådet – https://www.sprakradet.no ; słownik: https://ordbokene.no (Bokmålsordboka)

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: «Kode fra en voksen» (spójny w A i B).
- Zakładki: „Oppsett”, „Premier”; przełącznik sklepu „Merker” (max 12; „Klistremerker” za długie).
- Przycisk powrotu do rodzica: «Tilbake til de voksne» (naturalność zastąpiła „forelderen”); odwołania do zakładek w formie „under «X»”.
- Powtarzające się problemy: „melde inn” zamiast „sende inn” przy zgłaszaniu zadań; „Klar det” dwuznaczne; formy żeńskie -a w etykietach ikon (używać -en); sztywne „forelder(en)” w tekstach dla dziecka.
- Fałszywe tłumaczenia obiektów w katalogu: Sokkadue→Sokkeblekksprut, Risbolle→Riskål, „Kjærlighet på pinne”→Slikkepinne, Toast→Brødristerhval; unikać „drage”/„rev” (smok/lis): Papirdrage, Korallrev.
- Katalog: Mandarynka = Mandarin (owoc) / Mandarinand (kaczka); Czubatka = Toppand / Topphøne; „Eksamenshatt” do sprawdzenia kulturowo.
- Do kodu: ukryć przełącznik Masc./Fem. dla nb („Klarte det!” jednakowe); etykiety punktów max 8 „{points} p”; słowo odpowiedzi przy wypisaniu „avmeld”.
- Przycisk «Overfør administratorrollen og slett bare kontoen min» cytowany w page_delete nie ma klucza w źródle — sprawdzić w kodzie.
- (nieaktualne od 15.12.2026) Nazwa „Oppdrag” zmieniona na „Klarte det!” – patrz konwencja w „Wariant i rynek”.

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Tytuły ekranów logowania/dołączania: ≤ 17 znaków, bez wskazania roli, gdy daje ją przycisk, z którego się przyszło („Logg inn”, „Bli med”, „Andre forelder”, „Legg til hjem”). Unikać w tytułach eliptycznego „et/ett … til(l)” – brzmi jak urwane zdanie.
