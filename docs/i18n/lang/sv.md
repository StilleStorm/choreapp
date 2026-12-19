# Svenska (sv) – karta języka

Status: **stable** (fala 2, 2026-12-15).

## Wariant i rynek
- **Jeden tekst dla Szwecji i szwedzkojęzycznej Finlandii** (sv; karta sklepu sv-SE, w Finlandii ten sam tekst). Standardowa szwedzczyzna (rikssvenska) według SAOL i Språkrådet; norma fińsko-szwedzka (Institutet för de inhemska språken) w zasadach pisowni jest ta sama.
- Unikamy słów, które różnią się między krajami albo są w Finlandii nieznane/inne:
  - „jultomte” (SE) / „julgubbe” (FI) → w katalogu opisowo („tomteluva”, „julklapp”), bez postaci przynoszącej prezenty,
  - „semla” (SE) / „fastlagsbulle” (FI) → inny przysmak („kanelbulle” – wszędzie),
  - „kälke” (SE) / „pulka” (FI) → „pulka” zna też SE, ale lepiej „snowracer”/„skidor” lub inny obiekt,
  - „lördagsgodis”, „fika” jako rzeczownik w tekstach rodzica – zrozumiałe w FI, ale typowo szwedzkie; „godis” OK, „fika” tylko w katalogu,
  - slang szwedzki („typ”, „asså”, „najs”) i fińsko-szwedzki („kiva”, „ba”) – nigdy,
  - waluta: kronor (SE) i euro (FI) → w tekstach i sklepie **bez waluty** („riktiga pengar”, nie „25 kr”).
- Daty, liczby, dni tygodnia i miesiące wyłącznie przez Intl (sv-SE: 1 000,5; 2026-12-15) – nigdy ręcznie. W FI Intl `sv-FI` daje 15.12.2026 – to dobrze, nie wpisywać dat.
- Nazwa aplikacji (od 15.12.2026): pod ikoną **„Fixat!”** (`{app_name}`), w sklepie **„Fixat! Uppdrag & klistermärken”** (names.md). Nie tłumaczyć, nie odmieniać, „!” zawsze zostaje.
- **Konwencja `{app_name}` w zdaniu:** „appen {app_name}” bez cudzysłowu („i appen Fixat!”, „Appen Fixat! är gratis.”); cudzysłów ”…” zostaje tylko dla przycisku dziecka ”Fixat!” – tak nazwa i przycisk się nie mylą. {app_name} nigdy na końcu zdania przed kropką („…appen Fixat!.”) ani jako pierwsze słowo zdania – przebudować szyk. Wyjątki bez „appen”: temat „[{app_name}] …”, tytuł karty „{title} – {app_name}”, napis na opakowaniu.
- „uppdrag” jest znowu **tylko** zwykłym terminem glosariusza (misja), małą literą w zdaniu („Lägg till uppdrag”); wielką tylko na początku etykiety/zakładki („Uppdrag”). Obejścia typu „appen Uppdrag” – nieaktualne.

## Forma zwracania się
- do dziecka: **du** (małą literą), krótko, ciepło, radośnie; tryb rozkazujący w instrukcjach jest naturalny („Tryck på ditt paket!”).
- do rodzica: **du** (małą literą), rzeczowo i przyjaźnie.
- Uzasadnienie: od reformy du (lata 60.–70.) „du” to norma wobec wszystkich – urzędy (Skatteverket, Försäkringskassan), banki, Spotify, Klarna, aplikacje dla dzieci i rodziców. W Finlandii szwedzkojęzyczne marki i urzędy też mówią „du”. „Ni” jako forma grzecznościowa brzmi staroświecko, a nawet zdystansowanie (dla części starszych osób wręcz niegrzecznie) – nigdy w aplikacji.
- „Ni” wyłącznie jako zwykła l.mn. – do całej rodziny w mailach testerów („Tack för att ni testar!”) i we wspólnych komunikatach dla rodziny. Nigdy „Ni” wielką literą.
- Teksty prawne i sklep (`who: public`) również **du** – tak piszą szwedzkie urzędy i firmy w politykach prywatności; precyzja z terminów dataskyddsförordningen (np. „personuppgiftsansvarig”, „samtycke”, „rättslig förpliktelse”, „berättigat intresse”).
- Unikać „Vänligen …” (sztywne, kalka z „proszę”) – po prostu tryb rozkazujący; uprzejmość tonem („Försök igen om en stund.”).

## Typografia
- Cudzysłowy: **”…”** (oba U+201D – szwedzki zwyczaj, ten sam znak na początku i końcu); wewnętrzne **’…’** (U+2019). Nie „…“ (niemieckie), nie "…", nie »…« (książkowe, rzadkie). W krótkich etykietach bez cudzysłowów.
- Myślnik: **tankstreck (–) ze spacjami** („Inga uppdrag i dag – njut av dagen!”), nie pauza (—). Zakresy bez spacji („7–14 dagar”).
- Brak spacji przed ! ? : ; (inaczej niż fr).
- Wielokropek „…” jednym znakiem.
- Wielkie litery: **tylko na początku** w przyciskach, zakładkach, tytułach i nagłówkach („Lägg till uppdrag”, nie „Lägg Till Uppdrag”). Dni tygodnia, miesiące, języki i narodowości małą literą. „du/din/dig” zawsze małą (pl „Twoja/Ciebie” → „din/dig”). Tytuł w sklepie dokładnie jak w names.md.
- Przyciski: **tryb rozkazujący** („Spara”, „Avbryt”, „Lägg till uppdrag”, „Godkänn”) – standard Android/iOS sv (tryb rozkazujący = krótka forma czasownika); nie bezokolicznik z „att”.
- **Złożenia piszemy razem – särskrivning to poważny błąd** („klistermärkesalbum”, „klistermärkespaket”, „uppdragslista”, nie „klistermärke album”). Z łącznikiem tylko przy skrótach i cyfrach: „QR-kod”, „e-postadress”, „6-siffrig kod”.
- Skrót punktów: **„p”** bez kropki, ze spacją („50 p”). Gdzie jest miejsce – pełne „poäng”.
- Liczby i daty: Intl (spacja twarda jako separator tysięcy, przecinek dziesiętny) – nigdy ręcznie.

## Długość
- Szwedzki jest zwykle podobnej długości co polski albo krótszy; złożenia bywają długie („klistermärkesalbum” 18) – w wąskich miejscach „album”, „paket”.
- Zakładki `max: 10`: „Inställningar” (13) się nie mieści → „Alternativ” (patrz Ustalenia); „Belöningar” (10) się mieści.
- Nie skracać kropką („Inst.”); przeformułować.

## Liczba mnoga
- Intl.PluralRules('sv'): **one, other**. Zero → other („0 poäng”, „0 dagar”).
- „poäng” ma tę samą formę w l.poj. i l.mn. („1 poäng”, „5 poäng”), ale „uppdrag” też („1 uppdrag”, „3 uppdrag”) – formy one/other i tak wpisujemy zawsze (dla całego zdania: „1 nytt klistermärke” / „3 nya klistermärken”, „1 dag kvar” / „2 dagar kvar”).
- Uwaga na przymiotnik i rodzaj (en/ett): „ett nytt paket”, „en ny belöning”, „nya paket”.
- Polskie „{count} dni” bez odmiany → po szwedzku „1 dag / 2 dagar” – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Jag har gjort!” / „Gjort!” (Zrobiłem!) | **„Fixat!”** |
| „Gör uppgiften” (zrób zadanie) | „Klara uppdraget”, „Slutför uppdraget” |
| „Bocka av uppgiften” (odhaczyć) | „Markera som klart” / „Fixat!” |
| „Motiv” (motyw) | „tema” („Mörkt tema” – jak Android) |
| „Serie” dla dni z rzędu | „svit” („7 dagar i rad”) |
| „Serie” dla powtarzania zadania | „upprepning” („Sluta upprepa”) |
| „Bekräfta” dla „Zatwierdź” w obu znaczeniach | „Godkänn” (zatwierdź) vs „Godta” (zalicz po terminie) |
| „Familjenamn” (= nazwisko!) dla „nazwa rodziny” | „familjens namn” |
| „Meny” (lista szablonów) | „Uppdrag” (zakładka) |
| „Du har inga uppgifter.” (Brak zadań) | „Inga uppdrag i dag – njut av dagen!” |
| „Är du säker på att du vill …?” w każdym oknie | „Ta bort uppdraget?” |
| rzeczowniki odczasownikowe („borttagning av kontot”, „genomförande”) | czasownik („Ta bort kontot”, „när du tar bort ditt konto”) |
| „Vänligen ange …” (proszę wpisać) | „Skriv …”, „Ange …” |
| „Ups, coś poszło nie tak” dosłownie („Ups, något gick inte som det skulle”) | „Något gick fel.” / „Oj, något gick fel. Försök igen.” |
| zdrobnienia („lilla butiken”, „små klistermärken”) | „butik”, „klistermärke” (szwedzki nie ma produktywnych zdrobnień) |
| „Booster” | „paket” („klistermärkespaket”) |
| polski szyk z czasownikiem dalej niż na 2. miejscu („I dag du har 3 uppdrag”) | szyk V2: „I dag har du 3 uppdrag” |
| „hans/hennes” zamiast zwrotnego „sin/sitt/sina” (pl „swój”) | „{name} ser sina uppdrag” (podmiot = właściciel) |
| „Slå sönder spargrisen” wszędzie dosłownie | OK w zabawie; neutralnie „öppna spargrisen”, „ta ut” (poäng) |
| „Logga på / signa in” obok „logga in” | konsekwentnie „Logga in” / „Logga ut” |
| „Samla poäng” – w sv to **nie** kalka | „samla poäng” jest naturalne (jak „tjäna poäng”); oba OK |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **syssla/sysslor** (też złożenia: hushållssysslor, hemsysslor), **hushållsarbete**, **hemarbete**, **hushållsuppgifter**, **plikt/plikter**, **läxa/läxor** (praca domowa ze szkoły – myli; też „läxhjälp”), **göromål**, **måsten** (rzeczownik), **städschema**, **städlista**, **uppgift** jako główny termin (glosariusz: uppdrag; „uppgift” kojarzy się ze szkołą i obowiązkami). Ostrożnie z „jobb” i „arbete” w odniesieniu do misji dziecka (brzmi jak praca) – dla dziecka „klara”, „fixa”, „göra”.
- Wyjątek prawny: w polityce prywatności „rättslig förpliktelse” (art. 6.1 c) i „skyldigheter” – brzmienie z EUR-Lex SV; regexy ich nie łapią.
- Regexy: `work/sv/glossary-sv.json` → `forbidden`.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **godkänna** (przycisk „Godkänn”, status „Godkänt”); „Zalicz” (po terminie) = **godta** („Godta för {points} p”, „Godtaget!”) – rozróżnienie celowe (godta = przyjąć mimo spóźnienia).
- „Odrzuć / do poprawki” = **skicka tillbaka** (przycisk „Skicka tillbaka”; dziecko widzi „Försök igen”), nie „avvisa”/„neka”.
- „Zrobiłem/Zrobiłam” = **„Fixat!”** (6) – jedna forma bez rodzaju, okrzyk dumy, max 12 („Jag klarade det!” 16 i „Jag gjorde det!” 15 się nie mieszczą). Przełącznik rodzaju zbędny. Status rodzica „Zrobione” = „Klart” (nie przycisk dziecka).
- Seria (dni z rzędu) = **svit** (jak w sporcie: „segersvit”), w tekstach dziecka najlepiej z dopowiedzeniem „dagar i rad” („Din svit: 7 dagar i rad!”); tarcza = **sköld**; powtarzanie zadania = **upprepning**.
- Do dziecka „en vuxen” / „mamma eller pappa”; szwedzkie „vuxen” jest naturalne także w mowie dziecięcej, więc rozróżnienie adult/grown-up jest w sv jednym słowem. „Förälder” w ustawieniach i tekstach prawnych.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Kod från en vuxen”** (17). „Kod från mamma eller pappa” (26) za długie, „Jag har en kod” (14) gubi sens (lekcja z de). Instrukcje cytują dokładnie to brzmienie w ”…”.
- **Zakładka ustawień** (max 10): **„Alternativ”** (10); nagłówek ekranu „Inställningar”.
- **Zakładka nagród** (max 10): **„Belöningar”** (10); nagłówek ekranu też „Belöningar”.
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu i bez Suppi): **„Bjud skaparen på en kaffe”** (25; brak `max` w źródle). URL tylko w kodzie (support.ts).
- **Przykład kwot**: 10 zł ≈ **25 kr** (Szwecja) / ≈ **2,30 €** (Finlandia) – w tekstach i sklepie bez waluty.
- Dwa domy: „hos mamma och hos pappa” w aplikacji OK (mamma/pappa takie same w SE i FI); w sklepie neutralnie „för familjer med två hem”.
- Karta sklepu: jak en/de – butik i paket zawsze „för poäng, aldrig för riktiga pengar”; paket to nagroda za svit, nie zakup.
- Konto: „konto”; aplikacja: „appen”; urządzenie: „enhet” (rodzic), do dziecka „telefon”/„surfplatta”. „Mobil” zrozumiałe wszędzie, ale „telefon” bezpieczniejsze.
- „I dag” rozdzielnie (zalecenie Språkrådet i normy fińsko-szwedzkiej), także w zakładce.
- Katalog: nazwy naklejek – sentence case; gry słów zastępować szwedzkimi; nazwy dwuznaczne według albumu (mandarynka: „mandarin” owoc vs „mandarinand” kaczka; czubatka: „tofsand” vs „tofshöna”); „drake” = smok i latawiec – doprecyzować („pappersdrake” dla latawca); uwaga na słowa obciążone (de/uk: „Führer”, „Ghetto”) i nazwy kojarzone z Rosją (uk).
- Do etapu kodu: słowo rezygnacji z maili testerów „avregistrera” (propozycja); `plural` tam, gdzie pl ma „{count} dni”; ukryć przełącznik rodzaju „Zrobiłem/Zrobiłam” dla sv.

## Przykłady z aplikacji (dobre)
- „Fixat!” (duży przycisk dziecka, a zarazem nazwa aplikacji)
- „Barnet trycker på ”Fixat!”, samlar poäng och väljer belöningar. Inga annonser.” (sklep)
- Inget internet. ”Fixat!” sparas på den här telefonen och skickas senare. (cudzysłów ”…”; wewnątrz innego cytatu ’…’)
- „Inga uppdrag i dag – njut av dagen!”
- „Skölden räddade din svit!”
- „Godta för 20 p” / „Godkänn” / „Skicka tillbaka”

## Źródła prawne
- RODO (dataskyddsförordningen) na EUR-Lex, SV: https://eur-lex.europa.eu/legal-content/SV/TXT/?uri=CELEX:32016R0679
- organy ochrony danych: Szwecja – Integritetsskyddsmyndigheten (IMY): https://www.imy.se (dzieci: https://www.imy.se/privatperson/dataskydd/barn-och-unga/); Finlandia – Dataombudsmannens byrå (po szwedzku): https://tietosuoja.fi/sv. Organ wiodący dla aplikacji pozostaje UODO (decisions.md, en).
- Google Play – zasady programu dla rodzin (SV): https://support.google.com/googleplay/android-developer/answer/9893335?hl=sv
- Terminologia (pisownia, złożenia): Språkrådet / Svenska skrivregler https://www.isof.se/sprak; fińsko-szwedzka: https://www.sprakinstitutet.fi/sv

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: ”Kod från en vuxen”; zakładki: „Alternativ” (ustawienia, w ścieżkach też tak), „Belöningar”; ekran ustawień nadal nagłówkiem „Inställningar”.
- Zakładka naklejek w sklepie: „Stickers” (arbiter; „Klistermärken” 13 > max 12, „Klistrisar” odrzucone).
- Pułapki: „ge igen” = oddać (nie „ponów”), „ta igen” = nadrobić; „varje” + liczba pojedyncza; „engångs” nigdy samodzielnie; „Neka” zakazane (użyto „Godta inte”).
- (nieaktualne od 15.12.2026) Nazwa „Uppdrag” zmieniona na „Fixat!” – patrz konwencja w „Wariant i rynek”.
- Spójność etykiet: strony WWW muszą cytować „Ta bort kontot” jak aplikacja; brak w aplikacji etykiety „Lämna över rollen och ta bort bara mitt konto” – sprawdzić z realnym flow.
- Katalog: „Skoter” = skuter śnieżny (motorower = „Moped”); kaczki: „Mandarinand”, „Tofsand”, „Tofshöna”; ostrożnie z „Husanden/Skogsanden” (and = kaczka); „Tv-spel”.
- Kod: słowo odpowiedzi do rezygnacji z listy testerów: „avregistrera”.
- Kod: „co N tygodni” – szwedzki „varannan vecka”, potrzebna liczba/porządkowe; dzień miesiąca bez liczebnika porządkowego (1:a, 3:e); przełącznik rodzaju Zrobiłem/Zrobiłam ukryć (obie formy „Fixat!”).
- Kod: skrót dnia „Tor” (torsdag) wątpliwy; szwedzki wspólny dla Szwecji i fińskich Szwedów (waluta bez symbolu).

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Tytuły ekranów logowania/dołączania: ≤ 17 znaków, bez wskazania roli, gdy daje ją przycisk, z którego się przyszło („Logga in”, „Andra föräldern”, „Lägg till hem”). Unikać w tytułach eliptycznego „et/ett … til(l)” – brzmi jak urwane zdanie.
