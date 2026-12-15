# Dziennik decyzji redakcyjnych

Najnowsze na dole. Wpisy arbitra według wzoru z ARBITER.md; decyzje redaktora (zmiany glosariusza, zasad) krótko z datą.

## 2026-12-15 · ustalenia startowe (Pjoter)
- Języki i fale: fala 1 en, de, uk, es, fr; fala 2 cs, sk, lt, nb, sv, da, fi; fala 3 it, pt, nl; be i ru – nie.
- Nazwy aplikacji: osobne w każdym języku, lista w names.md (przegląd agentowy + kolizje w Play, 15.12).
- Przegląd tłumaczeń agentowy, twarda zasada bez kalek; spory rozstrzyga arbiter, bez eskalacji do Pjotera; teksty prawne według opublikowanych dokumentów w danym języku.
- Dział redakcyjny: dokumentacja w docs/i18n/, role w .claude/agents/i18n-*.md, wejście /teksty.

## 2026-12-15 · en · pilotaż (redaktor)
- Sporów do arbitra: 0. Recenzent znaczenia 5× utrzymał wersję tłumacza („Accept” dla „Zalicz” – celowo inne niż „Approve”); naturalność zgłaszała spójność z glosariuszem, nie nienaturalność → bez sporu, termin dopisany do glosariusza (pass_late).
- „nazwa rodziny” w polityce prywatności = nazwa rodziny w aplikacji, nie nazwisko (meaning fix).
- Przycisk „Mam kod od rodzica” = „I have a parent’s code” (max 24); 5 instrukcji w components wyrównanych do tego brzmienia.
- page_privacy.s8_p2: zostaje polski organ (UODO) z oryginalną nazwą; prawo skargi do organu w kraju zamieszkania NIE dopisane – nowa treść wymaga zmiany polskiego oryginału.
- tester_email.footer_unsubscribe: słowo odpowiedzi „unsubscribe” – obsługa odpowiedzi musi je akceptować (przy etapie kodu).
- Dla kodu (etap Paraglide): `{app_name}` w kluczach, gdzie pl miało „Zadania”; liczba mnoga dla pts i pack_meta; Intl ordinal dla dni miesiąca; wykrywanie Mama/Tata nie działa dla en; przełącznik Zrobiłem/Zrobiłam zbędny w en.
- Pliki na ślepo: kontekst z `where_en` (dodany do źródła), polskie nazwy w kluczach zamieniane na neutralne id.

## 2026-12-15 · en · karta sklepu po przeglądzie tonu (Studio Manager)
- „shop” w opisie z dopowiedzeniem „paid for in points, never money” – rozwinięcie istniejącej obietnicy „bez zakupów w aplikacji”, nie nowa obietnica.
- Paczki: w aplikacji paczki dostaje się za serię (7/14/30 dni, rewards.ts), nie kupuje za punkty → „Bonus sticker packs for keeping a streak going”.
- „Mom’s place and Dad’s place” → „for families who live in two places” (jeden tekst en-US/en-GB).

### 2026-12-15 · de · parent_kid.status_rejected
- Tłumacz: „Zurückgegeben“
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Zurückgeschickt“, 15 znaków > max 14)
- Wybór: „Zurückgegeben“ (tłumaczenie zwrotne: „Oddane (do poprawki)”)
- Powód: kryterium 1 – mieści się w max 14 (max nie podnosimy); ten sam łagodny sens co glosariuszowe „zurückschicken“, status jednoznaczny
- Źródło (teksty prawne): –

### 2026-12-15 · de · pack_stage.skip
- Tłumacz: „Weiter“
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Überspringen“ 12 > max 8)
- Wybór: „Weiter“ (tłumaczenie zwrotne: „Dalej”)
- Powód: kryterium 1 – max 8 wyklucza „Überspringen“/„Auslassen“; „Weiter“ to typowy niemiecki napis pomijania animacji, skutek ten sam; aria-label przycisku już brzmi „Überspringen (…)“
- Źródło (teksty prawne): –

### 2026-12-15 · de · pending.busy_label
- Tłumacz: „Wird geladen …“
- Recenzent naturalności: „Wird gesendet …“
- Wybór: „Bitte warten …“ – trzecia wersja (tłumaczenie zwrotne: „Proszę czekać…”)
- Powód: kryterium 1 – ukryty tekst czytnika ekranu w przycisku w trakcie akcji; „geladen“ myli przy wysyłaniu, „gesendet“ jest węższe niż generyczny pl; „Bitte warten …“ prawdziwe w każdym użyciu i naturalne (kryterium 2)
- Źródło (teksty prawne): –

## 2026-12-15 · fala 1 (część): de, uk (redaktor)
- Przebieg na prośbę Pjotera (przez Studio Manager) tylko dla de i uk – pomiar zużycia; es i fr wstrzymane (agenci przygotowawczy es/fr zatrzymani po ok. 2 min, bez plików).
- Nowy krok procesu: agent przygotowawczy (karta + glosariusz) przed tłumaczeniem; po równoległych partiach – redaktor spójności (partia B cytuje nazwy z ekranów partii A).
- uk: 0 sporów. de: 3 spory → arbiter (wpisy wyżej).
- de: „Auf heute verschieben“ (21 > 20) → „Auf heute schieben“ we wszystkich 3 miejscach (redaktor, kryterium długości).
- de: recenzent znaczenia przeczytał przycisk dziecka przed wyrównaniem – 5 poprawek cofniętych do „Code von Mama oder Papa“ (redaktor). Lekcja: recenzja znaczenia dopiero po redakcji spójności.
- Do etapu kodu: słowa rezygnacji z maili testerów „abmelden“ (de), «відписатися» (uk); wołacz w uk; `{days}` w de; Suppi w support.label – serwis polski, dla innych języków do wyboru (BMC zachowany w kodzie).

## 2026-12-15 · link wsparcia (Pjoter, przez Studio Manager)
- Języki inne niż polski: Buy Me a Coffee; polski zostaje przy Suppi. Adres poda Pjoter później – w tekstach żadnego adresu (URL tylko w kodzie, support.ts – etap kodu, miejsce oznaczone w notatce support.label).
- uk support.label poprawiony z „(Suppi)” na «Пригостити автора кавою».
- Pjoter: zgoda na pozostałe języki (es, fr, fala 2, fala 3); dwa języki ≈ 1% tygodniowego limitu.

### 2026-12-15 · es · item.fluent-goblin
- Tłumacz: „Goblin”
- Recenzent naturalności: „Duende”
- Wybór: „Duende” (tłumaczenie zwrotne: „Goblin (skrzat)”)
- Powód: kryterium 2 – „goblin” to anglicyzm spoza DLE; hiszpańskie wersje gier i książek oddają goblina jako „duende” (Clash Royale „Duendes”, Harry Potter ES), znane dzieciom w ES i LA; sens zachowany
- Źródło (teksty prawne): –

### 2026-12-15 · es · album.Straszne, ale słodkie duszki
- Tłumacz: „Fantasmas de miedo y ternura”
- Recenzent naturalności: „Fantasmas tiernos”
- Wybór: „Fantasmitas que asustan” – trzecia wersja (tłumaczenie zwrotne: „Duszki, które straszą”)
- Powód: kryterium 2+3 – wersja tłumacza sztywna, wersja recenzenta gubi „straszne”; zdrobnienie oddaje „słodkie”, „que asustan” – „straszne”; spójne z „Fantasmita” w katalogu; 23 ≤ max 28
- Źródło (teksty prawne): –

## 2026-12-15 · es (lead)
- Spory: 2 (katalog: Goblin→Duende, album duszków→„Fantasmitas que asustan”). Poprawki redaktora: 7 kluczy spójności, 12 poprawek recenzenta znaczenia.
- Do etapu kodu: słowo rezygnacji „baja”; `plural` dla album.to_go; fallback_title/task_from_day (gramatyka); zbędny przełącznik rodzaju done; poprawić opis przycisku w page_delete.in_app_p1 (pl).

### 2026-12-15 · fr · parent_today.move_to_today_button
- Tłumacz: „Pour aujourd’hui”
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Mettre à aujourd’hui”; „Déplacer à aujourd’hui” 22 > max 20)
- Wybór: „Mettre à aujourd’hui” (tłumaczenie zwrotne: „Ustaw na dziś”)
- Powód: kryterium 1 – przycisk musi nazywać akcję; max 20 bez zmian wyklucza „Déplacer/Reporter à aujourd’hui” (22) i „Décaler à aujourd’hui” (21); „Passer à aujourd’hui” myli z pominięciem; 20 ≤ 20, podpowiedź obok mówi „déplacez-la à aujourd’hui”
- Źródło (teksty prawne): –

### 2026-12-15 · fr · tester_email.signoff
- Tłumacz: „Bises à toute la famille !”
- Recenzent naturalności: „Belle journée à toute la famille !”
- Wybór: „Nos amitiés à toute la famille !” – trzecia wersja (tłumaczenie zwrotne: „Serdeczne pozdrowienia dla całej rodziny!”)
- Powód: kryterium 2 – „Bises” poufałe przy „vous” w mailu publicznym; „Amicalement à …” (propozycja recenzenta znaczenia) niegramatyczne; „Belle journée” gubi ciepło „Ściskamy”; „Nos amitiés” ciepłe, zgodne z „vous”, najbliższe pl (kryterium 3)
- Źródło (teksty prawne): –

## 2026-12-15 · fr (lead)
- Spory: 2 (parent_today.move_to_today_button, tester_email.signoff), oba rozstrzygnięte przez arbitra.
- Poprawki redaktora: „Today” tab = „Jour” (max 10); frame-v2_sunflower_fence skrócony do „Cadre : Clôture tournesols” (limit 28).
- Do kodu: ukryć przełącznik Masc./Fem. dla fr; słowo odpowiedzi przy wypisaniu „désabonner”; zakładka „Jour”.

## 2026-12-15 · nb (lead)
- Spory: 0 (arbiter niepotrzebny). Poprawki: use_nat 41 + fix 16 = 57 (merge).
- Poprawki redaktora: 2 klucze w api (tester_email.kids_no_phone_*: „under «Oppsett»”).
- Do kodu: ukryć przełącznik Masc./Fem.; słowo wypisu „avmeld”; etykieta „Merker” (max 12); sprawdzić przycisk „Overfør administratorrollen og slett bare kontoen min”.

### 2026-12-15 · sv · child_shop.tab_stickers
- Tłumacz: „Klistrisar”
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Klistermärken” – 13 > max 12)
- Wybór: „Stickers” – trzecia wersja (tłumaczenie zwrotne: „Naklejki (stickers)”)
- Powód: kryterium 1+2 – max 12 bez zmian wyklucza „Klistermärken” (13); „Klistrisar” potoczne, bez hasła w słownikach, niepewne w Finlandii (karta: bez slangu) i niespójne z UI; „Märken” dwuznaczne (odznaki/marki); „Stickers” (8) zrozumiałe w SE i FI, glosariusz zakazuje „sticker” tylko jako terminu głównego – wyjątek tylko dla tej zakładki, wszędzie indziej „klistermärke”
- Źródło (teksty prawne): –

## 2026-12-15 · sv (lead)
- Spory: 1 (child_shop.tab_stickers) → arbiter: „Stickers” (max 12 nie podniesiony). Poprawki redaktora: 0 (check: 2 fałszywe alarmy – {done} av {total}, nazwa rzeki Wisła).
- Do etapu kodu: słowo „avregistrera” w odpowiedzi na maila testerów; „varannan vecka”/liczebniki porządkowe; ukrycie przełącznika rodzaju; skrót „Tor”; etykieta „Lämna över rollen och ta bort bara mitt konto” bez odpowiednika w aplikacji.
- Uwaga: nazwa aplikacji „Uppdrag” = słowo „misja”; ryzyko wyszukiwania w sklepie.

## 2026-12-15 · fi (lead)
- Spory: 0 (arbiter nie wywołany). Poprawki: 38 użyte propozycje naturalności + 7 fix recenzenta znaczenia (m.in. Sukkamustekala, Voisarvikilpikonna, Herra Mandariinisorsa, Pekinginankan poikanen, Intianjuoksuankka, Valmis!); redaktor 5 kluczy spójności (partia B -> etykiety z A).
- Do kodu: słowo wypisu, partitiivi przy {days}, „{points} p”, prefiks „Kehys: ” w nazwach ramek, rarity „Legenda”.
- Do oryginału PL: patrz karta fi (in_app_p1, second_parent_button).

### 2026-12-15 · da · parent_kid.tab_tasks
- Tłumacz: „Udfordringer”
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Opgaver (30 dage)” – „Udfordringer” gubi zakres 30 dni, „Udfordringer (30 dage)” 22 > max 18)
- Wybór: „Opgaver (30 dage)” (tłumaczenie zwrotne: „Zadania (30 dni)”)
- Powód: kryterium 1+3 – zakres 30 dni informuje rodzica, że historia nie jest pełna; max 18 bez zmian wyklucza „Udfordringer (30 dage)” (22); „Udfordr. (30 dage)” łamie zasadę karty (bez skrótów z kropką) i jest nienaturalne (kryterium 2); „Opgaver” to już etykieta zakładki rodzica w nawigacji (parent_layout.tab_tasks, decyzja leada) – spójnie; 17 ≤ 18. Drugi i ostatni wyjątek od „opgave nie jako termin”, tylko w etykietach zakładek rodzica; regex glosariusza `\bopgave` musi dopuścić ten klucz
- Źródło (teksty prawne): –

## 2026-12-15 · da (lead)
- Spory: 1 (parent_kid.tab_tasks) → arbiter: „Opgaver (30 dage)”. Poprawki: 33+12+4+13+3 użyte propozycje naturalności, 16 fix recenzenta znaczenia; redaktor spójności 8 kluczy (partia B → etykiety z A); lead: max nie podniesiony (zakładki „Opgaver”, „Mærker”).
- Do kodu: słowo „afmeld”, dni tygodnia skrótem, ukrycie przełącznika rodzaju, launcher 12 znaków.
- Do oryginału PL: brak; uwaga: etykieta „…og slet kun min konto” bez odpowiednika w aplikacji.

## 2026-12-15 · cs (lead)
- Spory: 0 (arbiter nie wywołany). Poprawki: 53 użyte propozycje naturalności + 34 fix recenzenta znaczenia (m.in. Mandarinská kachnička, Chocholatá kachna/slepice, Vystřihovaný kohout, Praní, Načítá se…, Přeskoč); redaktor spójności 4 klucze (partia B → etykiety z A).
- Do kodu: słowo wypisu „odhlásit“, wołacz imienia w „Ahoj, {name}!“, ukrycie przełącznika rodzaju, prefiks „Rámeček: “, pack_reason.streak_days, fmt.parent_acc_*, many = ułamki.
- Do oryginału PL: etykieta „Předat roli správce a smazat jen můj účet“ bez klucza w aplikacji; „60 Kč na tablet za 100 b.“ do weryfikacji.

## 2026-12-15 · lt (lead)
- Spory: 0 (arbiter nie wywołany). Poprawki: 35 użytych propozycji naturalności + 20 fix recenzenta znaczenia (m.in. Mandarininė antis, Kuoduotoji višta, Vidut. · 10, Baisūs, bet mieli vaiduokliai, Taškai grąžinti); redaktor spójności 1 klucz (join.already_here_warning); lead: bez poprawek max.
- Do kodu: wołacz imienia w powitaniu „Labas, {name}!”, days() w mianowniku, prefiks „Rėmelis: ”, słowo wypisu, fmt.parent_acc_* w mianowniku, many = ułamki.
- Do oryginału PL: etykieta „…ir ištrinti tik mano paskyrą” bez klucza w aplikacji; prawo skargi do VDAI nieobecne w polskim tekście prywatności.


## 2026-12-15 · sk (lead)
- Spory: 0 (arbiter nie wywołany). Poprawki: 41 użytych propozycji naturalności + 14 fix recenzenta znaczenia (m.in. Neuznať, Šermiari duchov, Ponožkochobotnica, Drak z Visly, Niekam von, Axolotl a žaby); redaktor spójności 0 kluczy; lead: 1 (ramka Berty, max 28 → „Rámček: Bertin rybník”).
- Do kodu: {parent} w bierniku, many = ułamki (5+ i 21–24 = other), prefiks „Rámček: ”, {date} jako data, słowo wypisu „odhlásiť”.
- Do oryginału PL: etykieta „…i usuń tylko moje konto” bez klucza w aplikacji; pending.busy_label „loading” vs „wysyłanie”.

### 2026-12-15 · nl · item.set-kacze-rasy-gruba-berta
- Tłumacz: „Dikke Berta”
- Recenzent naturalności: „Grote Berta” („Dikke Bertha” to przydomek działa z I wojny, „dik” może brzmieć kpiąco); recenzent znaczenia: „Dikke Berta” (zachowuje sens i grę słów)
- Wybór: „Mollige Berta” (tłumaczenie zwrotne: „Pulchna Berta”) – trzecia wersja
- Powód: kryterium 2+3 – „mollig” zachowuje „gruba” (pulchna kaczka), którego „Grote” nie oddaje, bez kpiącego tonu „dik” wobec postaci w aplikacji dla dzieci; gra słów z działem przepada (dzieci jej nie znają); spójne z de „Pummelige”, sv „Knubbiga”, sk „Bucľatá”, fr „dodue”; 13 ≤ max 28, max bez zmian
- Źródło (teksty prawne): –

## 2026-12-15 · nl (lead)
- Spory: 1 (Gruba Berta -> arbiter: „Mollige Berta”). Poprawki: 51 użytych propozycji naturalności + 17 fix recenzentów znaczenia + 1 poprawka redaktora (update.download_install -> „Downloaden + installeren”, max 24).
- Do kodu: słowo wypisu „afmelden”, ukrycie przełącznika rodzaju „Gelukt!”, plural one/other.
- Do oryginału PL: etykieta „…i usuń tylko moje konto” bez klucza w aplikacji; do ujednolicenia „achterstallig”/„Te laat”.

### 2026-12-15 · it · routes-other-lib-core:theme.lanterns.done_label
- Tłumacz: „Accendi!”
- Recenzent naturalności: „Accesa!” (rozkaz brzmi jak polecenie, nie okrzyk zakończonej misji); recenzent znaczenia: „Accendi!” (pl „Zapal!” to rozkaz, „Accesa!” to stan i zmienia funkcję)
- Wybór: „Accendi!” (tłumaczenie zwrotne: „Zapal!”)
- Powód: kryterium 1+3 – na nienaciśniętym przycisku stan „Accesa!” może sugerować, że latarnia już świeci (misja zrobiona); rozkaz mówi, co się stanie po kliknięciu. Karta it: przyciski w trybie rozkazującym, więc „Accendi!” jest naturalne (kryterium 2 nie przeważa). Zgodne z pl i en „Light it!”, cs „Rozsviť!”, nb „Tenn!”, sv „Tänd!”; 8 ≤ max 14, max bez zmian
- Źródło (teksty prawne): –

## 2026-12-15 · it (lead)
- Spory: 1 (theme.lanterns.done_label -> arbiter: „Accendi!”). Poprawki: 52 użyte propozycje naturalności + 16 fix recenzentów znaczenia + 6 poprawek redaktora spójności (join.intro_*, page_delete.in_app_p1, noty).
- Do kodu: chip rzadkości żeński vs „avatar”; słowo wypisu „disiscrivimi”/„cancellami”; „il 1º”; „gg”; pack_meta liczby.
- Do oryginału PL: etykieta „…i usuń tylko moje konto” bez klucza w aplikacji.

### 2026-12-15 · pt · catalog:item.fluent-broccoli
- Tłumacz: „Brócolo”
- Recenzent naturalności: „Arvorezinha verde” („Brócolo”/„brócolis” zdradzają kraj); recenzent znaczenia: „Brócolos” („Arvorezinha verde” nierozpoznawalne, myli się z naklejką „Árvore”)
- Wybór: „Brócolo” (tłumaczenie zwrotne: „Brokuł”)
- Powód: kryterium 1+3 – naklejka musi być rozpoznawalna; „Brócolo” to słownikowa l.poj. zrozumiała w PT i BR, „Brócolos” to forma portugalska; 7 ≤ max 28, max bez zmian
- Źródło (teksty prawne): –

### 2026-12-15 · pt · catalog:pack.builtin-fluent-sport-i-zabawa
- Tłumacz: „Jogos e brincadeiras (Fluent Emoji)”
- Recenzent naturalności: brak uwag (recenzent znaczenia: zgubiony „sport”; desporto/esporte różnią się regionalnie)
- Wybór: „Jogos e brincadeiras (Fluent Emoji)” (tłumaczenie zwrotne: „Gry i zabawy (Fluent Emoji)”)
- Powód: kryterium 2 – „desporto”/„esporte” zdradzają kraj; „jogos” obejmuje mecze i zawody („jogo de futebol”, „Jogos Olímpicos”); 35 ≤ max 40, max bez zmian
- Źródło (teksty prawne): –

### 2026-12-15 · pt · catalog:album.Sport i zabawa
- Tłumacz: „Jogos e brincadeiras”
- Recenzent naturalności: brak uwag (recenzent znaczenia: jak wyżej)
- Wybór: „Jogos e brincadeiras” (tłumaczenie zwrotne: „Gry i zabawy”)
- Powód: kryterium 2 – jak paczka; spójne nazwy albumu i paczki; 20 ≤ max 28, max bez zmian
- Źródło (teksty prawne): –

### 2026-12-15 · pt · catalog:item.set-dino-odkrywcy-ptero-kite
- Tłumacz: „Pterossauro nas alturas”
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Pterossauro e papagaio” – zgubiony latawiec)
- Wybór: „Pterossauro nas alturas” (tłumaczenie zwrotne: „Pterozaur w przestworzach”)
- Powód: kryterium 1+2 – samo „papagaio” czyta się jako papuga; „papagaio de papel” się nie mieści, „pipa” to w PT beczka; nota źródła pozwala tłumaczyć nie dosłownie, latawiec jest na obrazku; 23 ≤ max 28, max bez zmian
- Źródło (teksty prawne): –

### 2026-12-15 · pt · routes-other-lib-core:task_icon.bread
- Tłumacz: „Lanche”
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Pão” – „Lanche” to inny posiłek, „Śniadanie” regionalne)
- Wybór: „Lanche” (tłumaczenie zwrotne: „Posiłek / przekąska”)
- Powód: kryterium 1+2 – „pequeno-almoço”/„café da manhã” zdradzają kraj; „Lanche” to posiłek w obu krajach, równoległy do „Almoço” w grupie Kuchnia, i działa jako domyślny tytuł misji, a „Pão” (przedmiot) jako tytuł misji jest niejasny; 6 ≤ max 20, max bez zmian
- Źródło (teksty prawne): –

### 2026-12-15 · pt · routes-other-lib-core:task_icon.icecream
- Tłumacz: „Sobremesa”
- Recenzent naturalności: brak uwag (recenzent znaczenia: „Sorvete” – „Sobremesa” szersze niż ikona lodów)
- Wybór: „Gelato” (tłumaczenie zwrotne: „Lody”) – trzecia wersja
- Powód: kryterium 3 przy równym 1 i 2 – „gelado”/„sorvete” zdradzają kraj; „Gelato” zrozumiałe w PT i BR, zachowuje „lody” i jest spójne z naklejką item.fluent-ice-cream = „Gelato”; 6 ≤ max 20, max bez zmian
- Źródło (teksty prawne): –

## 2026-12-15 · pt (lead)
- Dyskusje: 6, rozstrzygnięte przez arbitra (5× tekst tłumacza, 1× „Gelato” dla task_icon.icecream). Poprawki redaktora (ręczne): 0; merge: 51 use_nat + 38 fix = 89 poprawek.
- Do etapu kodu: Intl.PluralRules('pt') „one” dla 0; ukrycie przełącznika rodzaju Consegui!; słowo rezygnacji „cancelar”; plural dla album.to_go; sprawdzić flow kodu drugiego dorosłego (hint_join_parent).

## 2026-12-15 · wszystkie · poprawki pl (hint_join_parent, page_delete.in_app_p1, busy_label)
- `invite_sheet.hint_join_parent`: we wszystkich 15 językach cytuje teraz dokładny tekst `welcome.second_parent_button` (wcześniej błędnie cytował przycisk dziecka „Mam kod od rodzica”).
- `page_delete.in_app_p1`: przepisane na dwa prawdziwe kroki (przekaż rolę → „Usuń konto”, albo „Usuń rodzinę”; zasada „jedyny dorosły”). Nazwy w `<strong>` = dokładne `parent_settings.section_adults/transfer_admin/delete_account/delete_family`; ścieżka zaczyna się od tej samej nazwy ustawień co w `in_app_p2` danego języka (zwykle zakładka, w it „Impostazioni”). Poprawione stare rozjazdy (np. nl „Ouders en verzorgers” → „Volwassenen”, en „Transfer admin role” → „Hand over admin role”). „Twoje zadania” = misje założone przez Ciebie (zgodnie z ekranem usuwania konta).
- `pending.busy_label`: neutralne „chwileczkę” (wysyłanie i ładowanie); zmienione tylko tam, gdzie było „ładowanie/wykonywanie” (en, uk, es, cs, sk, lt, sv); de/fr/nb/da/fi/it/pt/nl już neutralne – bez zmian.

## 2026-12-15 · sv, nb · nowa nazwa aplikacji (Fixat! / Klarte det!)
- `app.name` = „Fixat!” / „Klarte det!”; `store.title` = „Fixat! Uppdrag & klistermärken” / „Klarte det! Oppdrag og merker” (names.md).
- Konwencja `{app_name}` w zdaniu: „appen {app_name}” bez cudzysłowu; cudzysłów (”…” / «…») tylko dla przycisku dziecka – nazwa i przycisk się nie mylą. {app_name} nigdy na końcu zdania przed kropką ani na początku zdania (przebudowane: reply_footer, tester_email.intro_html, footer_unsubscribe). Wyjątki: temat „[{app_name}]”, tytuł karty, opakowanie.
- „uppdrag”/„oppdrag” wraca do roli samego terminu „misja”; `welcome.tagline` i `tester_email.header_tagline` = „familjeuppdrag” / „familieoppdrag” (zamiast resztek starego tytułu sklepu).
- Sklep: krótki opis łączy nazwę z przyciskiem („Barnet trycker på ”Fixat!”…” / „Barna trykker «Klarte det!»…”); pełny opis – tylko nazwa, wszystkie obietnice bez zmian.
- Lista kluczy: work/rename-sv.json (13), work/rename-nb.json (9); karty lang/sv.md i lang/nb.md zaktualizowane.
