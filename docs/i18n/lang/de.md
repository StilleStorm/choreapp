# Deutsch (de) – karta języka

Status: **stable** (fala 1, 15.12.2026).

## Wariant i rynek
- **Jeden tekst dla DE, AT i CH** (de; karty sklepu de-DE, de-AT, de-CH dostają ten sam tekst). Pisownia według Duden (reforma 2006), z **ß** (de-DE jako domyślna karta; w CH ß razi lekko, ale jest zrozumiałe – osobny wariant de-CH dopiero przy realnej potrzebie).
- Unikamy słów, które różnią się między krajami:
  - „Tüte” (DE) / „Sackerl” (AT) / „Säckli” (CH) → **„Päckchen”** (zrozumiałe wszędzie),
  - „Tschüss” / „Servus” / „Grüezi” → „Hallo”, „Bis bald!”,
  - „Weihnachtsmann” (północ) / „Christkind” (południe, AT) → w katalogu opisowo („Weihnachtsmütze”, „Geschenk”), bez postaci przynoszącej prezenty,
  - „Fasching” / „Karneval” / „Fasnacht” → w katalogu najlepiej „Verkleidung”, „Kostüm”,
  - „die E-Mail” (DE) / „das E-Mail” (AT, CH) → zdania bez rodzajnika („per E-Mail”, „E-Mail-Adresse”).
- Daty, liczby, dni tygodnia i miesiące (Jänner w AT) wyłącznie przez Intl – nigdy ręcznie.
- Nazwa aplikacji: **„Missionen”** (pod ikoną, `{app_name}`), w sklepie **„Missionen für die Familie”** (names.md). Nie tłumaczyć, nie odmieniać.
- Uwaga: „Missionen” to rzeczownik w liczbie mnogiej, więc zdania typu „Missionen ist kostenlos” brzmią źle. Zawsze „die App „Missionen”” albo przebudować zdanie („In der App …”, „Willkommen!”).

## Forma zwracania się
- do dziecka: **du** (małą literą), krótko, ciepło, z radością; tryb rozkazujący w instrukcjach jest OK („Tippe auf dein Päckchen!”).
- do rodzica: **du** (małą literą), rzeczowo i przyjaźnie.
- Uzasadnienie: aplikacje konsumenckie i rodzinne w niemieckim (Duolingo, Spotify, Instagram, aplikacje dla dzieci, większość aplikacji rodzinnych i do kieszonkowego) mówią „du”. Aplikacja to jeden głos w rodzinie: rodzic i dziecko widzą te same ekrany i komunikaty, mieszanie „Sie” i „du” na jednym urządzeniu byłoby dziwne. „Sie” brzmiałoby urzędowo i zimno.
- Teksty prawne i sklep (`who: public`) również **du** – spójnie z aplikacją (tak robią marki „na du”, np. Spotify, IKEA). Precyzja prawna wynika z terminów (np. „Verantwortlicher”, „Einwilligung”, „rechtliche Verpflichtung” – brzmienie z RODO w wersji DE), nie z formy grzecznościowej.
- „Du/Dein” wielką literą tylko w listach/mailach, jeśli kiedyś redaktor tak postanowi – w aplikacji zawsze małą.

## Typografia
- Cudzysłowy: **„…“** (dolny i górny, U+201E i U+201C); wewnętrzne **‚…‘**. W krótkich etykietach bez cudzysłowów. Nie używać »…« (szwajcarskie/książkowe) ani "…".
- Myślnik: półpauza **ze spacjami** („ – ”), nie pauza (—).
- Brak spacji przed ! ? : ; (inaczej niż fr).
- Wielokropek: znak „…”.
- Przyciski: **bezokolicznik** („Speichern”, „Mission hinzufügen”, „Abbrechen”), nie tryb rozkazujący („Füge hinzu”). Instrukcje i komunikaty: tryb rozkazujący z du („Wähle ein Design”).
- Wielkie litery: rzeczowniki zawsze wielką literą (gramatyka); poza tym zwykła pisownia zdania – nie ma Title Case. Tytuł w sklepie dokładnie jak w names.md.
- Złożenia z łącznikiem przy obcych/skrótach: „Sticker-Album” lub „Stickeralbum” (wybrać jedno: **Stickeralbum**), „QR-Code”, „E-Mail-Adresse”, „6-stelliger Code”.
- Skrót punktów: **„Pkt.”** („50 Pkt.”). Bez kropek skrótów w wąskich chipach tylko, jeśli `max` naprawdę wymusza.
- Język neutralny płciowo **bez** gwiazdek i dwukropków (Gendersternchen, Doppelpunkt, Binnen-I) – w aplikacji dla dzieci i w kilku landach w szkołach są niemile widziane. Zamiast tego formy neutralne: „Eltern”, „Erwachsene”, „Kind”, „alle in der Familie”, „wer …”.
- Liczby i daty: Intl (de-DE: 1.000,5; 15.12.2026).

## Długość
- Niemiecki jest o 30–40% dłuższy. Szczególnie zakładki (`max: 10`): „Einstellungen” (13) i „Belohnungen” (11) się nie mieszczą – do decyzji redaktora (podnieść `max` w UI albo krótsze: „Optionen”, „Prämien”?). Nie skracać kropką.
- Długie złożenia („Familieneinstellungen”) rozbijać: „Einstellungen der Familie” albo po prostu „Familie”.

## Liczba mnoga
- Intl.PluralRules('de'): **one, other**. Zero → other („0 Punkte”).
- Uwaga na celownik l.mn. („mit 3 Punkten”, „in 2 Tagen”) – formy one/other piszemy dla całego zdania, nie dla samego rzeczownika.
- Polskie „{count} dni” bez odmiany: po niemiecku „1 Tag / 2 Tage” – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Ich habe gemacht!” / „Gemacht!” (Zrobiłem!) | „Geschafft!” |
| „Motiv” (motyw) | „Design” (jak w Androidzie: „Dunkles Design”) |
| „Serie” dla powtarzania zadania (seria = harmonogram) | „Wiederholung” („Wiederholung beenden”); „Serie” tylko dla dni z rzędu |
| „Zählen” / „Bestanden” (Zalicz) | „Anrechnen” („Für {points} Pkt. anrechnen”) |
| „Menü” (lista szablonów) | „Missionen” (zakładka) |
| „Lädchen”, „Stickerchen” (zdrobnienia) | „Shop”, „Sticker” |
| „Familienname” (= nazwisko!) dla „nazwa rodziny” | „Name der Familie” |
| „Keine Aufgaben vorhanden.” (Brak zadań – urzędowe „vorhanden”) | „Heute keine Missionen.” / „Hier ist noch nichts.” |
| „Bist du sicher, dass du … willst?” w każdym oknie | „Mission wirklich löschen?” |
| rzeczowniki odczasownikowe („Löschung des Kontos”, „Durchführung”) | czasownik („Konto löschen”, „wenn du dein Konto löschst”) |
| „Code vom Elternteil” (kod od rodzica – urzędowe „Elternteil”) | „Code von Mama oder Papa” / „Code von deinen Eltern” (dziecko); „Elternteil” tylko w ustawieniach |
| polski szyk z czasownikiem na początku zdania podrzędnego | normalny szyk niemiecki (czasownik na końcu) |
| „einloggen/ausloggen” obok „anmelden” | konsekwentnie „Anmelden” / „Abmelden” |
| „Ups, coś poszło nie tak” dosłownie | „Da ist etwas schiefgelaufen.” |
| „Das Sparschwein schlachten” (dosłowne „rozbić” + idiom „zabić”) | „Sparschwein knacken” / „Sparschwein öffnen” |
| „Booster” (pl booster) | „Päckchen” (Booster to żargon kart kolekcjonerskich) |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **Pflicht/Pflichten**, **Haushaltspflichten**, **Hausarbeit(en)**, **Haushaltsarbeit**, **Haushaltsaufgaben**, **Hausaufgaben** (to praca domowa ze szkoły – myli), **Ämtli** (CH = obowiązki domowe), **Hausdienst**, **Putzplan**, **Aufgabe** jako główny termin (glosariusz: Mission; „Aufgabe” kojarzy się ze szkołą i „Hausaufgaben”). Ostrożnie z „erledigen” (brzmi jak odhaczanie obowiązków) – dla dziecka „schaffen”, „machen”.
- Wyjątek prawny: w polityce prywatności „rechtliche Verpflichtung” (art. 6 ust. 1 lit. c RODO) – brzmienie z EUR-Lex; regex nie łapie „Verpflichtung”.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Bestätigen**; „Zalicz” (po terminie) = **Anrechnen** – rozróżnienie celowe.
- „Zrobiłem/Zrobiłam” = **„Geschafft!”** – jedna forma, bez rodzaju; przełącznik form zbędny.
- Seria (dni z rzędu) = **Serie** (tak jak w Duolingo; tarcza: „Schild”, por. „Serienschutz”); powtarzanie zadania = **Wiederholung**.
- Do dziecka „Erwachsene” w l.mn. albo „Mama oder Papa”/„deine Eltern”; „Elternteil” tylko w ustawieniach i tekstach prawnych.
- Propozycja przycisku „Mam kod od rodzica” (max 24): „Ich habe einen Code” (19) – instrukcje muszą cytować dokładnie to brzmienie.
- Przykład kwot: 10 zł ≈ 2 € (euro w DE i AT; w CH franki – unikać walut, gdzie się da).
- Karta sklepu: jak en – sklep i paczki zawsze „für Punkte, nie für echtes Geld”; paczki to nagroda za serię, nie zakup.
- Dwa domy: „bei Mama und bei Papa” w aplikacji OK (nie ma wariantów Mom/Mum), ale w sklepie neutralnie: „für Familien mit zwei Zuhause”.
- Katalog: nazwy naklejek – zwykła pisownia (rzeczowniki wielką literą); gry słów zastępować niemieckimi; słowa nieznane dziecku z krótką glosą.

## Ustalenia z przeglądu (15.12.2026)
- Przycisk powitalny dziecka: „Code von Mama oder Papa“ (≤24); instrukcje cytują dokładnie ten tekst.
- Zakładki (max 10): ustawienia „Optionen“, nagrody „Prämien“; nagłówki ekranów: „Einstellungen“, „Belohnungen“.
- Odesłane zadanie: przycisk „Zurückschicken“, etykieta statusu „Zurückgegeben“ (max 14 – arbiter).
- „Pomiń“ w otwieraniu paczki: „Weiter“ (max 8; czytnik ekranu: „Überspringen“ – arbiter).
- Przeniesienie na dziś: „Auf heute schieben“ (wszędzie to samo).
- Wspólny `{days}` z format.ts musi zwracać mianownik/biernik („7 Tage“); zdania pisać tak, by pasował.
- Złożenia pisać razem: „Stickerpäckchen“; „rausnehmen“ (skarbonka) w tekstach dziecka.
- „6-stelliger Code“ w tekstach formalnych; „6 Ziffern“ w instrukcjach dla dziecka.
- Maile testerów do całej rodziny: „ihr“ (wyjątek od „du“).
- Nazwy w katalogu: uważać na słowa obciążone („Führer“, „Ghetto“); nazwy dwuznaczne według albumu (Mandarine vs Mandarinente, Haubenente vs Haubenhuhn); „Drachen“ = latawiec i smok – doprecyzować kontekstem.
- Słowo rezygnacji z maili testerów: „abmelden“ (do etapu kodu).

## Przykłady z aplikacji (dobre)
- „Geschafft!” (duży przycisk dziecka)
- „Familienmissionen mit Spaß: Kinder sammeln Punkte und Sticker und suchen sich Belohnungen aus. Ohne Werbung.” (sklep)
- „Kein Internet. ‚Geschafft!‘ wird auf diesem Handy gespeichert und später gesendet.“ (zagnieżdżone cudzysłowy ‚…‘)
- „Heute keine Missionen – genieß den Tag!”
- „Der Schild hat deine Serie gerettet!”
- „Für 20 Pkt. anrechnen” / „Bestätigen” / „Zurückschicken”

## Źródła prawne
- RODO (DSGVO) na EUR-Lex, DE: https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016R0679
- organy ochrony danych: Niemcy – BfDI: https://www.bfdi.bund.de (plus urzędy krajów związkowych); Austria – Datenschutzbehörde: https://www.dsb.gv.at; Szwajcaria (nie UE, revDSG) – EDÖB: https://www.edoeb.admin.ch. Organ wiodący dla aplikacji pozostaje UODO (decisions.md, en).
- Google Play – zasady programu „Für Familien” (DE): https://support.google.com/googleplay/android-developer/answer/9893335?hl=de
- Ochrona młodzieży (terminologia, oceny wieku USK/IARC): https://usk.de

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Tytuły ekranów z przyciskiem języka w nagłówku: najwyżej 17 znaków, lepiej ≤ 16 (wielkie litery są szerokie). Złożenia z łącznikiem są w porządku: „Eltern-Anmeldung“, „Eltern-Beitritt“; ekran dziecka: „Familie beitreten“; „Noch ein Zuhause“. Dwa ekrany dołączania (rodzic / dziecko) muszą mieć różne tytuły.
- Atrybucja utworu zależnego (Creative Commons): „Bearbeitung nach …“ (termin CC „Bearbeiten/Bearbeitung“; „von“ byłoby dwuznaczne – jakby autorem był pierwowzór; „auf Basis von“ to nie termin CC – arbiter).
