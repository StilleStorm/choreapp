# Italiano (it) – karta języka

Status: **stable** (fala 3, 2026-12-15)

## Wariant i rynek
- **Jeden tekst dla Włoch, szwajcarskiego Ticino/Gryzonii, San Marino i Watykanu** (karta sklepu it-IT; w CH ten sam tekst). Norma: włoski standardowy (italiano standard), bez regionalizmów i bez dialektu.
- Unikamy słów, które różnią się regionalnie albo między IT i CH:
  | Regionalne | Neutralnie |
  |---|---|
  | babbo (Toskania) | **papà** („Babbo Natale” jest ogólnowłoski – w katalogu OK) |
  | cellulare / telefonino / natel (CH) | **telefono**, „tablet” |
  | anguria / cocomero / melone d’acqua | jedno słowo konsekwentnie: **anguria** (rozumiane wszędzie) |
  | „mamma” vs „madre” | do dziecka **mamma / papà**, w tekstach formalnych „genitore” |
  | posiłki | colazione / pranzo / merenda / cena – ogólnowłoskie, bez problemu |
- Waluty: euro (IT, SM, VA), frank szwajcarski (Ticino) → kwot unikać, gdzie się da. Daty, liczby, dni tygodnia i miesiące wyłącznie przez Intl (it).
- Anglicyzmy przyjęte we włoskim UI są OK (jak Google/Android IT): **app** (ż.: „l’app”, „un’app”), **account**, **password**, **email** (bez łącznika, jak Google IT), **tablet**, **avatar**, **bonus**. Nie: „sticker”, „streak”, „booster”, „shop”, „device”, „task”.
- **Nazwa aplikacji: „Fatto!”** (pod ikoną, `{app_name}`), w sklepie **„Fatto! Missioni e figurine”** (names.md). Nie tłumaczyć, nie odmieniać, wykrzyknik jest częścią nazwy.
- **Uwaga – `{app_name}` jako podmiot zdania wymaga ostrożności.** „Fatto!” to imiesłów/okrzyk („Zrobione!”), nie rzeczownik, więc nie ma oczywistego rodzaju, a „app” jest żeńska:
  - źle: „Fatto! è gratuita / gratuito”, „Fatto! ti aiuta…”, „Fatto! è pronta”, „il nuovo Fatto!” (zgoda rodzaju i rodzajnik na nazwie brzmią dziwnie albo są błędne);
  - dobrze: **„l’app Fatto!”** („L’app Fatto! è gratuita”), albo przebudować tak, żeby nazwa nie była podmiotem z orzecznikiem: „Con Fatto! i bambini…”, „Benvenuti in Fatto!”, „Scarica Fatto! sul telefono”, „Nell’app…”;
  - przymiotniki i imiesłowy odnoszące się do aplikacji zgadzamy z „app” (ż.): „l’app è aggiornata”;
  - po „!” w nazwie nie stawiamy drugiego znaku końca zdania („…con Fatto!”, nie „…con Fatto!.”) – lepiej, żeby nazwa nie stała na końcu zdania twierdzącego; przecinek po nazwie OK („Con Fatto!, …” – raczej przebudować);
  - „Fatto!” to też zwykłe słowo („di fatto” = właściwie, „fatto” = fakt): w zdaniach, gdzie mogłoby się czytać jako słowo, dodać „l’app” albo cudzysłów «Fatto!».
- „Fatto!” jest jednocześnie dużym przyciskiem dziecka (patrz Ustalenia) – jak en „I Did It!” i fr „Ça y est !”. W instrukcjach dla dziecka przycisk w cudzysłowie: «Fatto!».

## Forma zwracania się
- do dziecka: **tu**, krótko, ciepło, z radością; tryb rozkazujący w zachętach („Apri la bustina!”, „Scegli un tema”).
- do rodzica: **tu**, uprzejmie i rzeczowo („Aggiungi una missione”, „Puoi cambiarlo nelle Impostazioni”).
- Uzasadnienie: włoskie interfejsy konsumenckie mówią do dorosłych „tu” – Android/Google (także Family Link: „tuo figlio”), Apple („il tuo iPhone”), WhatsApp, Duolingo, aplikacje bankowe nowej generacji i rodzinne. „Lei” brzmi jak urząd, bank tradycyjny lub list handlowy; w aplikacji, gdzie dziecko i rodzic widzą część tych samych komunikatów, jeden głos „tu” jest spójny. W Ticino „Lei” bywa częstsze w korespondencji, ale „tu” w aplikacjach jest tam też normą.
- `who: both`: „tu” (czyta głównie dziecko) albo bezosobowo (bezokolicznik, rzeczownik: „Nessuna connessione”, „Riprova più tardi”).
- `who: public` (sklep, strony prawne): **tu**, spójnie z aplikacją (tak pisze Google IT w polityce prywatności: „le tue informazioni”); precyzja z terminów RODO w wersji IT, nie z „Lei”.
- **Maile testerów do całej rodziny: „voi”** (2. os. l.mn. – naturalnie obejmuje wszystkich; „Grazie per testarla insieme a noi!”). Bez „Voi/Lei” wielką literą.
- Polskie „Ty/Twój” wielką literą → zawsze mała („la tua famiglia”).
- **Rodzaj dziecka:** we włoskim pochwały i orzeczniki z „essere” zależą od płci („Bravo/Brava!”, „Sei pronto/pronta?”, „Sei stato bravissimo”). W tekstach do dziecka używać form bez rodzaju:
  - pochwały: **„Grande!”**, „Fantastico!” (odnosi się do sytuacji), „Super!”, „Evviva!”, „Ottimo!”, **„Ce l’hai fatta!”** („fatta” zgadza się z domyślnym „la”, nie z dzieckiem – bezpieczne);
  - passato prossimo z „avere” nie ma zgody: „Hai guadagnato 20 punti!”, „Hai finito!” – bezpieczne;
  - powitanie: „Ciao, {name}!”, „Ti diamo il benvenuto!”, nie „Benvenuto/a”;
  - bez ukośników, nawiasów i gwiazdek (bravo/a, pront*, bravə) – nieczytelne dla dziecka.
- Przełącznik Zrobiłem/Zrobiłam w it zbędny („Fatto!” jedna forma).

## Typografia
- **Brak spacji przed ! ? : ;** (inaczej niż fr). Spacja po znaku.
- Cudzysłowy: **« … »** (caporali, bez spacji w środku: «Fatto!»), wewnętrzne **“ … ”**. Nigdy proste "…". W krótkich etykietach bez cudzysłowów. Kropka/przecinek po cudzysłowie zamykającym („…in «Impostazioni».”).
- Apostrof: **’ (U+2019)** konsekwentnie („l’album”, „un’app”, „c’è”, „po’”). Uwaga na elizję: **„un’” tylko przed rzeczownikiem żeńskim** („un’app”, „un’avventura”), rodzaj męski bez apostrofu („un avatar”, „un album”); „qual è” bez apostrofu; „po’” z apostrofem, nie z akcentem.
- Akcenty: „è”, „perché”, „già”, „più”, „papà”; **wielka litera z akcentem: „È”**, nigdy „E’”.
- Myślnik: półpauza **ze spacjami** („ – ”) we wtrąceniach; w zakresach bez spacji (2–4). W UI lepiej przecinek lub dwukropek. Tytuł w sklepie bez myślnika (names.md).
- Wielokropek: znak „…”, bez spacji przed.
- **Wielka litera tylko na początku** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Aggiungi missione”, nie „Aggiungi Missione”). Dni tygodnia i miesiące małą literą (z Intl). Tytuł w sklepie dokładnie jak w names.md.
- Przyciski i akcje: **tryb rozkazujący 2. os. l.poj.** („Salva”, „Annulla”, „Elimina”, „Approva”, „Aggiungi missione”) – standard Android/iOS IT, zgodny z „tu”. Nie bezokolicznik („Salvare”) w przyciskach. Pytania potwierdzające: bezokolicznik („Eliminare questa missione?”).
- Komunikaty statusu: imiesłów zgodny z rzeczownikiem („Missione salvata”, „Modifiche salvate”); bez rzeczownika – „Salvato”.
- Liczby (Intl it): separator tysięcy kropka („1.000”), przecinek dziesiętny („2,5”), „50%” bez spacji, waluta po kwocie z Intl („2,00 €”) – ręcznie nie wpisywać. W zdaniu tekstowo naturalnie „2 euro”.
- Skrót punktów: **„pt”** bez kropki, nieodmienny, ze spacją twardą („50 pt”); gdzie jest miejsce – pełne „punti” („1 punto”, „50 punti”).
- Liczebniki porządkowe: „1º”, „2ª” rzadko – lepiej słownie lub przez Intl; daty dnia przez Intl („lunedì 15 dicembre”).

## Liczba mnoga
- Intl.PluralRules('it') (CLDR 42+, przeglądarki 2023+): **one, many, other** – wszystkie trzy obowiązkowe.
  - one: **tylko 1** (inaczej niż fr – 0 to other) → „{count} punto”, „{count} giorno”, „{count} figurina nuova”;
  - many: wielkie okrągłe liczby (1.000.000, 2.000.000…, zapis kompaktowy) → „{count} di punti” (z „di”: „1 milione di punti”);
  - other: 0, 2, 3…, ułamki (1,5) → „{count} punti”, „{count} giorni”.
- W praktyce many = other z „di”; pisać pełne zdania dla każdej kategorii.
- Zgoda przymiotnika, rodzajnika i imiesłowu z liczbą i rodzajem („1 missione approvata” / „3 missioni approvate”; „1 nuovo avatar” / „2 nuovi avatar”).
- Rzeczowniki nieodmienne w l.mn.: **album, avatar, bonus, tablet, serie, app** („3 album”, „2 avatar”, „le serie”). Zmienne: figurina → figurine, bustina → bustine, cornice → cornici, missione → missioni, premio → premi.
- Polskie „{count} dni” bez odmiany → po włosku zawsze „1 giorno / 7 giorni”; prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Raccogli punti” (zbieraj punkty) | „Guadagna punti” („raccolta punti” = karta lojalnościowa w supermarkecie); „colleziona figurine” – OK |
| „Spunta il compito” (odhaczyć zadanie) | dziecko: «Fatto!»; rodzic: „Segna come fatta” |
| „Ho fatto!” (Zrobiłem!) | „Fatto!” / „Ce l’ho fatta!” |
| „Fare la missione” (zrobić zadanie) | „completare la missione”; u dziecka „finire la missione” |
| „Compito” (zadanie) | „missione” – „compito/compiti” = praca domowa ze szkoły! |
| „Motivo” (motyw) | „tema” (jak Android: „Tema scuro”) |
| „Adesivo” / „sticker” (naklejka) | „figurina” (jak Panini, nazwa w sklepie) |
| „Pacchetto” / „pacco” / „booster” (paczka) | „bustina” („bustina di figurine”, jak Panini) |
| „Cognome” dla „nazwa rodziny” (= nazwisko!) | „nome della famiglia” |
| „Menu” (lista szablonów) | „Missioni” (zakładka) |
| „Serie” dla powtarzania zadania | „ripetizione” / „si ripete ogni lunedì”, „Smetti di ripetere”; „serie” tylko dla dni z rzędu |
| „Confermare” dla „Zatwierdź”, „Accetta” w obu znaczeniach | „Approva” (zatwierdź) vs „Accetta” (zalicz po terminie) – celowo różne |
| „Rifiuta” / „Respingi” (odrzuć) | „Fai rifare”, status „Da rifare”; „bocciare” = oblać w szkole – nigdy |
| „Non hai compiti.” (Brak zadań) | „Niente missioni per oggi: goditi la giornata!” |
| „Sei sicuro di voler…?” (+ problem rodzaju sicuro/sicura) | „Eliminare questa missione?” |
| „Bravo!” / „Sei pronto?” / „Benvenuto!” do dziecka | „Grande!”, „Pronti, via!”, „Ciao, {name}!” |
| rzeczowniki odczasownikowe („Cancellazione dell’account”, „Realizzazione”) | czasownik („Elimina account”, „quando elimini l’account”) |
| „Il codice del genitore” (urzędowe) w tekście dziecka | „il codice di mamma o papà”, „chiedi a un grande” |
| „Il genitore chiede…” (Rodzic prosi…) do dziecka | „Mamma o papà ti chiede…” |
| zdrobnienia („negozietto”, „figurinina”, „puntini”) | „negozio”, „figurina”, „punti” |
| „Rompere il porcellino” | „rompere il salvadanaio” (naturalny idiom) albo „aprire il salvadanaio” |
| „Loggarsi”, „fare il login/logout” | „Accedi” / „Esci” |
| „Memorizzato” dla „Zapisano” | „Salvato” |
| „Cancella” vs „Elimina” mieszane | konsekwentnie „Elimina” (jak Android IT) |
| „Schema” / „sagoma” dla „szablon” | „modello” |
| zaimek dzierżawczy bez rodzajnika („tua missione”) i nadmiar „tuo/tua” | „la tua missione” raz, potem bez zaimka |
| polski szyk przymiotnika przed rzeczownikiem („rara figurina”) | „figurina rara” (przymiotnik po rzeczowniku) |
| strona bierna „È stato aggiunto da…” | czynnie: „L’ha aggiunta {parent}” albo „Aggiunta da: {parent}” |
| „Fatto! è…” (nazwa jako podmiot) | „L’app Fatto! è…” / przebudowa |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **faccenda/faccende** („faccende domestiche”), **lavori domestici / lavori di casa**, **lavoretti di casa**, **pulizie di casa**, **mansione/mansioni**, **incombenza/incombenze**, **compito/compiti** (= praca domowa ze szkoły; i pierwsze skojarzenie z obowiązkiem), **dovere/doveri** jako rzeczownik, **obbligo/obblighi** w znaczeniu obowiązków dziecka. Ostrożnie z „lavoro” (praca) – do dziecka „missione”, „sfida”, „impresa”, „completare”.
- Anglicyzmy zakazane: „sticker”, „streak”, „booster” (we włoskim są „figurina”, „serie”, „bustina”).
- Wyjątki prawne: w polityce prywatności „obbligo legale” (art. 6 ust. 1 lit. c RODO) i „esecuzione di un compito di interesse pubblico” (lit. e) – brzmienie z EUR-Lex IT; regex ich nie łapie.
- Czasownik „dovere” („devi”, „deve”) nie jest zakazany – regex łapie tylko rzeczownik l.mn. „doveri” i „il dovere”.
- Regexy: `work/it/glossary-it.json` → `forbidden`.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Approva** (stan „Approvata”); „Zalicz” (po terminie) = **Accetta** („Accetta per {points} pt”) – rozróżnienie celowe.
- „Odrzuć / do poprawki” = łagodnie: przycisk (max 14) **„Fai rifare”** (10), status (max 14) **„Da rifare”** (9), przycisk wysyłki **„Rimanda indietro”**; dziecko widzi „Riprova!” / „Ancora uno sforzo!”. Nigdy „Rifiuta”, „Respingi”, „Bocciata”.
- „Zrobiłem/Zrobiłam” = **„Fatto!”** – jedna forma bez rodzaju, tak jak nazwa aplikacji (patrz en, fr). W motywach z max 14 dopuszczalne „Ce l’ho fatta!” (14). Przełącznik form zbędny – ukryć w kodzie.
- Misja jest rodzaju żeńskiego: statusy i imiesłowy zgadzają się z „missione” („Fatta”, „Approvata”, „Saltata”, „L’ha fatta {name}”).
- Seria (dni z rzędu) = **serie** („una serie di 7 giorni”, „7 giorni di fila”, jak Duolingo IT); tarcza = **scudo** („Lo scudo ha salvato la tua serie!”); powtarzanie zadania = **ripetizione** / „si ripete”.
- Do dziecka „dorosły/grown-up” = **„un grande”** („Chiedi a un grande”, „i grandi di casa” – naturalne w mowie do dzieci) albo „mamma o papà”; w tekstach rodzica i prawnych **„adulto”**.
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **«Codice di mamma o papà»** (22) – instrukcje cytują dokładnie to brzmienie w «…». („Ho il codice di mamma o papà” = 28, nie mieści się; „Ho il codice dei genitori” = 25 i brzmi szkolnie.) Jak de/fr/es: przycisk wybiera też drugi rodzic/dorosły po resecie – akceptowalne, bo to przycisk dziecka.
- **Zakładki (max 10):** ustawienia **„Opzioni”** (7), bo „Impostazioni” ma 12; nagrody **„Premi”** (5). Nagłówki ekranów: „Impostazioni”, „Premi”. Pozostałe: „Oggi” (4), „Settimana” (9), „Missioni” (8), „Bambini” (7), sklep „Negozio” (7).
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu): **„Offrimi un caffè”** (16) – idiomatyczne, forma „tu” jak do rodzica (włoska wersja BMC też tak mówi). URL tylko w kodzie (support.ts).
- **Przykład kwot:** 10 zł ≈ **2 €** (w tekście „2 euro”; w CH ok. 2 CHF – unikać walut, gdzie się da).
- Karta sklepu: jak en/fr – negozio i bustine zawsze „con i punti, mai con soldi veri”; bustine to nagroda za serię, nie zakup.
- Dwa domy: w aplikacji „da mamma” / „da papà” OK; w sklepie neutralnie: „per le famiglie che vivono in due case”.
- Kod: „codice di 6 cifre”, „codice QR”.
- Duplikaty naklejek: włoskie dzieci mówią **„doppione/doppioni”** (kultura Panini) – używać, jeśli tekst mówi o powtórkach.
- Katalog: nazwy naklejek – wielka litera tylko na początku i w nazwach własnych; gry słów zastępować włoskimi; słowa nieznane dziecku z krótką glosą; pułapki znane z innych języków: Mandarynka = «Anatra mandarina» (kaczka) vs «Mandarino» (owoc), Czubatka = «Anatra dal ciuffo» vs «Gallina col ciuffo» (według albumu); ramki z prefiksem «Cornice: » i limitem 28.
- Do etapu kodu: słowo rezygnacji z maili testerów **„disiscrivimi”** (obsługa odpowiedzi musi je akceptować, także „cancellami”); wykrywanie Mama/Tata → „mamma”/„papà”; przełącznik rodzaju ukryć; `{days}` z format.ts w formie „7 giorni”; „Fatto!” w launcherze (6 znaków – OK).

## Przykłady z aplikacji (dobre)
- «Fatto!» (duży przycisk dziecka)
- „Missioni in famiglia: i bambini guadagnano punti, collezionano figurine e scelgono i premi. Senza pubblicità.” (sklep)
- „Nessuna connessione. Il tuo «Fatto!» resta su questo telefono e verrà inviato più tardi.” (rodzajnik „il” przy nazwie przycisku, nie przy nazwie aplikacji)
- „Niente missioni per oggi: goditi la giornata!”
- „Lo scudo ha salvato la tua serie!”
- „Accetta per 20 pt” / „Approva” / „Fai rifare”
- „Ce l’hai fatta! +20 punti”
- „Apri la bustina!” / „Hai un doppione!”

## Źródła prawne
- RODO (GDPR, „Regolamento generale sulla protezione dei dati”) na EUR-Lex, IT: https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32016R0679 – terminologia: «titolare del trattamento», «responsabile del trattamento», «interessato», «dati personali», «consenso», «obbligo legale», «legittimo interesse», «autorità di controllo».
- Organ ochrony danych: Włochy – **Garante per la protezione dei dati personali**: https://www.garanteprivacy.it (Codice in materia di protezione dei dati personali, D.Lgs. 196/2003 zm. D.Lgs. 101/2018: https://www.garanteprivacy.it/codice – art. 2-quinquies: wiek zgody cyfrowej w IT = **14 lat**); San Marino – Autorità Garante per la protezione dei dati personali: https://www.garanteprivacy.sm; Szwajcaria (nie UE, nLPD) – Incaricato federale della protezione dei dati e della trasparenza (IFPDT): https://www.edoeb.admin.ch/it. Organ wiodący dla aplikacji pozostaje UODO (decisions.md, en) – w tekstach prawnych z oryginalną nazwą.
- Google Play – norme del programma Famiglie (IT): https://support.google.com/googleplay/android-developer/answer/9893335?hl=it

## Ustalenia z przeglądu (2026-12-15)

- Przycisk powitalny dziecka: «Codice di mamma o papà» (22) – cytowany identycznie w 5 instrukcjach i w podpowiedzi resetu.
- Zakładki: ustawienia „Opzioni”, nagrody „Premi”; teksty-ścieżki w instrukcjach cytują tytuł ekranu „Impostazioni” (spójnie w A i B) – świadomie.
- „Fatto!” nigdy jako podmiot z orzecznikiem: „l’app Fatto!”, „dell’app {app_name}”, albo przebudowa zdania; przycisk dziecka „Fatto!” w cudzysłowie.
- Kalki wychwycone przez recenzentów: zaimki rodzaju męskiego przy przedmiotach żeńskich (figurina, cornice: „Lo trovi”, „È tuo!”) – używać formy bez rodzaju; „Segnalo” (1. os.) – pisać „Segnalalo”; „Google Play Store” → „Google Play”; „Entro un’ora precisa” dwuznaczne.
- Formy rodzajowe w tekstach rodzica/prawnych („da solo”, „l’unico adulto”) – przepisać neutralnie.
- „Accetta” (zalicz) vs „Approva” – nie mieszać „segnare”; „Ripetizioni” w liczbie mnogiej samo = korepetycje, używać „missioni che si ripetono”.
- Katalog: Mandarynka = „Mandarino” (owoc) / „Anatra mandarina” (kaczka); Czubatka = „Anatra dal ciuffo” / „Gallina col ciuffo”; japońskie nazwy potraw z krótkim glosem („Naruto (tortino di pesce)”); „Maghetta” bez glosy; „Moffetta” (nie „Puzzola”); „Anatroccolo di Pechino” (nie „pechinese”).
- Do kodu: chip rzadkości jest w żeńskim („Rara”, „Leggendaria”) – niezgodny z „avatar” (m.) i z cenami „Raro/Leggendario”; rozważyć klucze rodzajowe.
- Do kodu: słowo wypisu w mailu testerów – akceptować „disiscrivimi” i „cancellami”; powtarzanie dnia miesiąca: „il 1º”.
- Do kodu: skrót „gg” dla „giorni” w etykietach ≤18 znaków; pack_meta wymaga form liczby w źródle.
- Do oryginału PL: etykieta „Przekaż rolę admina i usuń tylko moje konto” nie ma klucza w aplikacji (nie sprawdzalna); „doppione” dla duplikatów naklejek, jeśli pojawi się w tekście.

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Atrybucja utworu zależnego (Creative Commons): «elaborazione di …» (legalcode CC 4.0: „Materiale Elaborato”; „adattamento” w tekstach CC nie występuje – arbiter).
