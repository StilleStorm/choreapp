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

## 2026-12-18 · ja · ujednolicenie końcowe
Po scaleniu 10 równoległych partii: cytaty elementów UI, nazwy motywów i terminy powtarzalne sprowadzone do jednej formy. 44 wpisy (api 15, routes-other-lib-core 18, routes-parent-child 7, components 3, static 1). `check ja`: 0 problemów. Typografia (D) bez zmian – po merge brak ASCII , . ! ? ( ), spacji przy →, あなた.

**A. Cytaty przycisków**
- Powrót do rodzica: nazwa = `parent_return.button` 「おうちの人にかわる」 (czyta dziecko; jak przy telefonie 「ママにかわるね」). `parent_settings.switch_info` 「おうちの人にもどる」 → 「おうちの人にかわる」; `unlock.android_title` 「保護者の画面に戻る」 → 「おうちの人にかわる」 (pl ten sam tekst „Wróć do rodzica” – okno ma powtarzać naciśnięty przycisk).
- Przekazanie roli: przycisk `parent_settings.transfer_admin` = `transfer_admin_button` = 「管理者の役割を渡す」; opisy tym samym czasownikiem: `err.admin_must_delete_family` 管理者を引き継ぐ → 管理者の役割を渡す; `page_privacy.s7_p1` 譲って → 渡して; `page_delete.in_app_p1` 譲られた／役割を…譲って → 渡された／管理者の役割を…渡して; `page_delete.what_deleted_item1` 役割を譲っていた → 管理者の役割を渡していた. (引き継がれる dla misji przechodzących na administratora zostaje – inne znaczenie.)
- Zakładki cytowane w 「」: `parent_today.no_children`, `parent_week.no_children` 設定で → 「設定」で; `child_shop.bought_item` マイページで → 「マイページ」で; `child_profile.more_avatars_hint`, `child_profile.frames_hint`, `child_album.hint` ショップで → 「ショップ」で (pl „w Sklepie/Profilu” = zakładka).
- `update.ready_hint` (text) 「こうしん」 → 「更新」 (systemowy przycisk Androida; kana bez zmian 「こうしん」).
- `welcome.kid_button`, `second_parent_button`, `switch_to_child`, `add_*`, `delete_*`, `section_adults`, zakładki, `assign_again_button`, `support.label`, 「できた！」 – wszystkie cytaty już zgodne, bez zmian.

**B. Nazwy motywów = nazwy albumów** (wiążący album/paczka; ramki już zgodne lub skrócone, bo kana > max)
- `theme.*.title`: magical まほうしょうじょ → まほう少女; comic ポップなアメコミ → ポップアートまんが; detective 小さなたんてい → 少女たんてい; manga 少年マンガ → 少年まんが; shoujo 少女マンガ → 少女まんが; minimal ティーン向けシンプル → シンプルで大人っぽい; neon ネオン・メカ → ネオンメカ; ink にんじゃと書道 → にんじゃとすみえ (tusz = 墨絵); kawaii パステルかわいい → ゆめかわパステル; monsters モンスター集め → モンスターずかん; forest 森でまったり → ほっこりの森; ghosts こわくてかわいいおばけ → こわかわおばけ.
- waves 波と木版画 → 波と版画 (album zostaje: 「フレーム：なみと もくはんが」 przekracza max 28).
- Ramki `item.frame-*`: brak cytatów starych nazw 「アヒルとカモずかん」/「ちょっと大人のシンプル」; `frame-minimal` 「フレーム：シンプル」 = skrót (pełna nazwa > max).

**C. Terminy**
- Status: `state_badge.reported` 確認待ち → 承認待ち; `state_badge.approved` 完了 → 承認済み (jak `parent_kid.status_*`); `err.not_pending` すでに確認済み → すでに承認済みか、やり直しになっています.
- Zlecić = 出す: `api_err.task_has_history` もう一度割り当てる → もう一度出す.
- Wydanie nagrody: `notify.reward_body` 渡したら完了にしてください → 渡したら「渡し済みにする」をタップしてください.
- Godziny ciszy: `page_privacy.s2_row8_data` 通知をオフにする時間帯 → 通知オフの時間.
- Cel skarbonki: `piggy_tile.goal_gone` ゴール → 目標／もくひょう; ゴール zostaje tylko w `piggy_tile.choose_goal` (max 20) i `piggy_tile.choose_new_goal` (max 24) – wersja z もくひょう ma 23/28 jednostek.
- Błędy dziecka: `api_err.invite_invalid`, `api_err.invite_expired` = dokładnie `err.invite_*` (もらって…ためしてね → 出してもらって…やってみてね); `err.unexpected` 思わぬエラーが起きたよ → なぜか、うまくいかなかったよ (karta: エラー w tekście dziecka = kalka).
- Przycisk ponowienia: `webview.retry` もう一回 → もう一回ためす (= `update.retry`, mieści się: 20/20).
- Telefon: maile testerów (`tester_email.kids_*`, 7 kluczy) スマートフォン → スマホ; polityka prywatności zostaje przy スマートフォン (rejestr prawny).
- Bez zmian (już spójne): 盾/たて, ゴミ, ロード中…/ロードちゅう…, こうかん w tekstach dziecka, お渡し待ち/渡し済み, やり直し.

## 2026-12-18 · ja (fala 4, redaktor)
- Decyzja Pjotera 18.12: japoński obsługuje wszystkie grupy wiekowe – trzy tryby pisma w profilu dziecka (かな / 漢字＋ふりがな / 漢字), rodzic zwykła ortografia. Tłumaczenia mają dwa zapisy (`text` + `kana`) dla who child/both i `task_icon.*`; furigana powstanie w kodzie z pary. Reguły: lang/ja.md.
- Nazwa: 「できた！」 / 「できた！ミッションとシール」 – PROPOZYCJA (names.md, work/ja/names-proposal.md), czeka na zatwierdzenie; przed publikacją sprawdzić ręcznie Google Play JP i J-PlatPat.
- Przebieg: 2268 tekstów w 11 partiach; 34 agentów (1 fundament, 10 tłumaczy, 10 recenzentów naturalności, 10 recenzentów znaczenia, 2 przejścia ujednolicające, 1 poprawka task_icon w ramach tłumacza), ok. 2,7 mln tokenów. Po przeglądzie: 59 użytych propozycji naturalności + 19 fix recenzentów znaczenia + 2 keep_translator; spory: 0 (arbiter nie był potrzebny); ujednolicenie: 50 wpisów katalogu + 44 wpisy między plikami.
- Narzędzia: scripts/i18n_tools.py (split/blind/merge/check). UWAGA: `merge ja` odtwarza translations/ja z plików roboczych i NADPISUJE ujednolicenie końcowe – po 18.12 zmiany w ja tylko bezpośrednio w translations/ja + `check ja`.
- Wyjątki w skrypcie: `task_icon.*` traktowane jak child; 更 w `update.ready_hint` (cytat systemowego przycisku 「更新」); 日/分/人 po liczbie zostają kanji w zapisie kana.
- Do oryginału PL: `parent_settings.add_device_hint` „zostaną zalogowane” → chyba „pozostaną zalogowane”; awatar `avatar-kaczki-kalosze` ma nazwę „w kapturze” (sprawdzić obrazek); dwuznaczne etykiety ikon `task_icon.puzzle` („Układanie”), `task_icon.paper` („Papier”); w `src` brak `app_name` w `vars` 9 kluczy api.
- Do etapu kodu (pełna lista w lang/ja.md): czcionka CJK, wybór trybu pisma w profilu dziecka + generowanie furigany, separatory list 「、」/「・」, ukrycie przełącznika Zrobiłem/Zrobiłam, strona awaryjna WebView w zapisie `text`, skrócone nazwy albumów w 6 ramkach (max 28 → rozważyć 30).
- Otwarte: スマートフォン w polityce prywatności vs スマホ w aplikacji (zostawione: rejestr prawny); wiek zgody dziecka wg PPC i nowelizacja APPI – sprawdzić przed publikacją tekstów prawnych w Japonii; link wsparcia 「開発者にコーヒーをおごる」 (BMC).
- Czcionka ja (Pjoter, 18.12.2026): Zen Maru Gothic 500 + 700, pełne pokrycie, w paczce (+ok. 2,9 MB), bez przycinania i bez pobierania na żądanie; zapas: czcionka systemowa. Badanie: work/ja/fonts-proposal.md.
- Nazwa ja (Pjoter, 18.12.2026): 「できた！」 / 「できた！ミッションとシール」 ZATWIERDZONA (names.md). Zostaje do zrobienia przed publikacją: ręczne sprawdzenie Google Play JP i J-PlatPat.

## 2026-12-19 · mała zmiana: wybór języka, zakres stron albumu, „Ostatnio {date}” (redaktor)
- 7 nowych kluczy w `routes-other-lib-core` × 16 języków: `templates.badge_last`, `album.page_range_one`, `album.page_range`, `lang.title`, `lang.hint`, `lang.report_error`, `lang.script_title`. Pliki robocze: work/small-2026-12-19*.json.
- Przebieg: 1 tłumacz, 4 recenzentów naturalności (po jednym na falę), 1 recenzent znaczenia. Zmiany po przeglądzie: 3 (fr `lang.hint` i pt `lang.report_error` – propozycje naturalności; pt `lang.hint` – fix znaczenia: „um idioma diferente” → „o seu idioma”). Spory: 0, arbiter niepotrzebny.
- `templates.badge_last`: tam, gdzie samo „ostatnio + data” byłoby dwuznaczne, dodany imiesłów = czasownik aplikacji na zlecanie (jak `templates.badge_assigned`): en assigned, de vergeben, uk призначено, cs zadáno, sk zadané, lt paskirta, nb gitt, sv planerat, da givet, fi annettu, nl ingepland, ja 出した日. sv celowo nie samo „Senast {date}” (czyta się jak „najpóźniej”). es/pt/fr/it bez czasownika („Última vez:”, „Dernière fois le”, „Ultima volta il”).
- `album.page_range*`: mała litera celowo, także tam, gdzie karta języka wymaga wielkiej litery w nagłówkach (it, pt, nl…) – to drobny podpis obok pogrubionego tytułu albumu, jak w pl; de „Sticker” wielką (rzeczownik). Zakres półpauzą bez spacji we wszystkich językach (es też; RAE dopuszcza łącznik), ja 〜 (U+301C). ja: `kana` = `text` (brak kanji).
- ja `lang.script_title`: 「どの文字で読む？」 / 「どの もじで よむ？」 (pytanie zamiast rzeczownika – zrozumiałe dla dziecka; odrzucona alternatywa 文字の種類). ja scalone bezpośrednio do translations/ja (bez `merge ja`).
- Kontrola: `pnpm --filter @choreapp/i18n test` bez problemów; `i18n_tools.py check` – 0 nowych problemów (lt: znane fałszywe trafienia „polskie znaki” na ą/ę oraz {bonus}; nb/sv/da: „Wisła” w katalogu – sprzed tej zmiany).

## 2026-12-19 · poprawki po QA (redaktor; decyzja Pjotera: naprawić w tym wydaniu)
Pliki robocze: `work/qa-2026-12-19/`. Zakres: tylko teksty (docs/i18n) + reguła w `scripts/i18n_tools.py`; kod aplikacji robi równolegle programista.

**Duński – nazwa pod ikoną.** `app.name` (da) „Udfordringer” (12 znaków, ucinane w launcherze Pixela) → **„Klaret!”** (7). Tłumacz dał 4 kandydatury (Klaret!, Udfordring, Kom så!, Jeg kan!), recenzent naturalności na ślepo dodał „Kan selv”; tłumacz, naturalność i znaczenie zgodnie: „Klaret!” (okrzyk dziecka = przycisk dziecka, jak sv/nb/it/en/ja). Odrzucone: „Udfordring” (10 znaków – ryzyko ucięcia, wygląda jak urwany tytuł), „Kom så!” (rodzic tak pogania), „Jeg kan!” (brzmi jak tłumaczenie). Sporu nie było; arbiter zrobił tylko szybkie sprawdzenie kolizji w sieci (Google Play, marki, TV – brak trafień dla Klaret / Kan selv / Kom så; rejestrów DKPTO/EUIPO nie dało się przeszukać). Zapas: „Kan selv”.
- Tytuł w sklepie i `store.json` BEZ ZMIAN: „Udfordringer for familien” nie zaczyna się od nazwy spod ikony, a `store.full_description` dwa razy mówi „appen Udfordringer” – niespójność zgłoszona Pjoterowi (propozycja na później: „Klaret! Familiens udfordringer”, 30 znaków).
- Konwencja `{app_name}` jak sv/nb (karta da.md). Przebudowane 7 kluczy `api.json` (da): `email_reset.intro`, `email_reset.reply_footer`, `page_delete.subtitle`, `tester_email.subject` (fix recenzenta znaczenia: „Den nye version {version} af appen {app_name} venter allerede på jer” – bez echa „Klaret! … er klar” i bez dwóch „!”), `tester_email.intro_html`, `tester_email.intro_text`, `tester_email.footer_unsubscribe`.

**Pogrubienie liczby z jednostką (17 języków).** `child_shop.cost_line` i `child_piggy.inside` niosą znacznik same: pl „Koszt: <strong>{cost} pkt</strong> · masz {balance}”, „W środku: <strong>{points} pkt</strong>”; w każdym języku <strong> obejmuje zmienną razem ze słowem jednostki w szyku tego języka (ja: `text` i `kana`). Brzmienie bez zmian. 1 tłumacz + 1 recenzent znaczenia (0 poprawek).

**Znak końca zdania (STYLE §1).** `webview.update_webview` to pełne zdanie – kończy je kropka, jak `webview.open_failed`: dopisana w pl, da, de, es, fi, lt, nb, nl, pt, sv (en, cs, fr, it, sk, uk, ja już miały).

**Dymek „Wstecz” (krótszy).** de: „Zum Beenden noch einmal „Zurück“ drücken” (39) → **„Zum Beenden noch mal zurück”** (27; propozycja recenzenta naturalności, przyjęta przez recenzenta znaczenia – działa dla przycisku i gestu). ja: 「もう一回おすとアプリを閉じるよ」 / 「もう いっかい おすと アプリを とじるよ」 (dwa wiersze w かな, bez samotnego „よ”). W obu pominięta nazwa przycisku – użytkownik właśnie go nacisnął.

**Japoński – odczyty liczników i dat (zastępuje wyjątek „日/分/人 po liczbie zostają kanji w zapisie kana” z 18.12.2026).**
- Nowy plik danych dla kodu: `lang/ja-readings.json` (tłumacz ja + drugi japoński recenzent; pola: `notes`, `month`, `dayOfMonth`, `weekdayLong`, `weekdayShort`, `relative`, `counters`). Recenzent: odczyty poprawne (listy …4 sprawdzone skryptem), dopisane 2 日前/日後 = ふつかまえ/ふつかご, 2 doprecyzowania w `notes`.
- Reguła: po stałej cyfrze `kana` pisze licznik hiraganą (15ふん, 3にんに); po zmiennej kanji zostaje w obu zapisach („{count}日”) i kod podmienia odczyt. Tryb かな: regularne = cyfry + kana („11にち”, „12がつ 19にち(ど)”), nieregularne = całe słowo hiraganą („なのか れんぞく”, „しがつ みっか”); furigana: ruby nad kanji albo jedna grupa nad cyfrą i kanji (7日 → なのか). Karta ja.md zaktualizowana; `COUNTER_KANJI` w `scripts/i18n_tools.py` = tylko 日 po zmiennej.
- Zmienione wpisy ja: `join.too_many_attempts`, `err.too_many_attempts` (kana 15ふん), `item.set-akademia-ninja-clone-trio` (kana 3にんに), `fmt.days` (dodane `kana` „{count}日”), `child_points.streak_days_in_row` 「日連続」 → 「連続」/「れんぞく」 (duży element ma pokazać `fmt.days(count)` – wymaga zmiany w kodzie), `shield_meter.next` 「次のたてまで：{progress}／{every}」 (bez 日 po ułamku: „3／なのか” nie miało sensu; polskie „dni” zastępuje kontekst serii i ikony tarcz – naturalność, recenzent odczytów i znaczenie zgodnie, wbrew wersji tłumacza z 日数).

**Japoński – luki w tekstach dziecka.** Inwentaryzacja: klucze osiągalne z tras `routes/child`, `/about`, `/licenses`, `/update` i ich komponentów (569) porównane z `who`; 53 miały `who: parent`. Rzeczywiście widoczne dla dziecka: 3 → `who: both` w źródle + para `text`/`kana`: `api_label.licenses_builtin_pack` 「ミッションとごほうびのアイコン（はじめから入っているもの）」, `api_label.licenses_builtin_attribution` (bez kanji, bez zmian), `err.parent_only` 「これは、おうちの人しかできないよ。」. Reszta zostaje `parent`: gałęzie tylko dla rodzica na /about (`about.contact`, `about.support_prompt`, `about.privacy_row`, `support.label`), arkusz i okno systemowe powrotu do rodzica (`parent_return.*`, `unlock.*` – adresowane do rodzica), `state_badge.*` (dziecko ich nie widzi), błędy tras rodzica, `fmt.devices`, `piggy.saver*`, `theme.neutral.*`. Ekran /about dziecka: wszystkie jego klucze miały już `kana` – brak odczytów na ekranie to sprawa kodu. `notify.bonus_title` dostał `kana` (spacja U+0020 po ！). Ujednolicenie 自分: `child_today.profile_aria`, `child_profile.your_name_label`, `child_profile.my_avatars` – `text` じぶん → 自分 (jak `theme_avatar_grid.own_theme`).

**Przebieg i kontrola.** 17 uruchomień ról (6 tłumacz, 4 naturalność, 5 znaczenie, 1 arbiter – tylko kolizje, 1 drugi recenzent ja dla danych), ok. 0,53 mln tokenów. Zmiany po przeglądzie: da 1 fix znaczenia, de 1 propozycja naturalności, ja 1 (shield_meter.next). Spory: 0. `pnpm --filter @choreapp/i18n test`: OK (17 języków). `i18n_tools.py check`: ja 0, de 0 i pozostałe bez nowych problemów (znane: lt fałszywe „polskie znaki”, „Wisła” w katalogu da/nb/sv).
- Otwarte: tytuł i opis sklepu da; ręczne sprawdzenie Google Play DK i rejestrów znaków; etykieta historii punktów przy pustej notatce bonusu („…ボーナス：” – kod); atrybucja paczek z bazy po polsku na ekranie licencji (kod/dane).

## 2026-12-19 · krótsze tytuły i etykiety (redaktor; decyzja Pjotera: tekst, który się zawija, dostaje krótsze sformułowanie)
Pliki robocze: `work/short-2026-12-19-*.json` (src, tr, blind-w1…w4, naturalness-w1…w4, meaning-in, meaning, arbiter).

**Tytuły ekranów z przyciskiem języka w nagłówku** (`login.title`, `register.title`, `join.title_reset`, `join.title_welcome`, `join.title_add_home`, `join.title_as_parent`, `join.title_default`): w nagłówku 360 px obok strzałki, przycisku języka i ikony mieści się ok. 190 px – pl „Dołącz jako rodzic” (18) i ja 「家族に参加しよう！」 (9) to granica. `max` w źródle 28 → **18** (dla ja = W ≤ 9); budżet redakcyjny ostrzejszy niż `max`: łacinka ≤ 17, uk ≤ 16 (STYLE §5, karty) – skrypt tego nie rozróżnia, pilnuje redaktor. `forgot.title` nie ma przycisku języka (BackHeader bez akcji) – `max` 22, bez zmian tekstów. Przejrzane wszystkie 16 języków; zmienione 48 tytułów:
- login.title: de „Eltern-Anmeldung”, da „Forældrelogin”, es „Iniciar sesión”, fi „Kirjautuminen”, lt „Prisijungimas”, nb „Logg inn”, nl „Inloggen”, sk „Prihlásenie”, sv „Logga in”. Tam, gdzie rola nie mieściła się naturalnie, tytuł ją pomija – daje ją przycisk powitalny, z którego się przychodzi.
- join.title_as_parent: de „Eltern-Beitritt” (naturalność: wersja tłumacza „Familie beitreten” była identyczna z ekranem dziecka), uk «Ще один дорослий», cs/sk „Druhý rodič”, da „Anden forælder”, nb „Andre forelder”, sv „Andra föräldern”, fr „Autre parent”, it „Altro genitore”, lt „Kitas iš tėvų”, es „Únete como adulto”, pt „Outro adulto” (fix znaczenia: „Entrar na família” = tytuł ekranu dziecka). Wzorzec: tytuł = początek przycisku powitalnego `welcome.second_parent_button`.
- join.title_default: de „Familie beitreten”, uk «Приєднайся», cs/sk „Vstup do rodiny”, da „Med i familien”, es „Entrar con código”, fr „Rejoindre”, it „Entra in famiglia”, lt „Prisijunk su kodu”, nb „Bli med”, nl „Doe mee!”, ja 「家族に参加」/「かぞくに さんか」 (kana poprzedniej wersji miała W 11,5).
- join.title_add_home: de „Noch ein Zuhause”, uk «Ще один дім», cs „Další domov”, sk „Ďalší domov”, da „Tilføj et hjem”, fr „Une autre maison”, it „Un’altra casa”, lt „Dar vieni namai”, nb „Legg til hjem”, sv „Lägg till hem” (naturalność: „Et hjem til / Ett hem till” brzmi jak urwane zdanie), nl „Nog een thuis”, pt „Mais uma casa”, ja 「おうちを追加」/「おうちを ついか」.
- join.title_reset: fr „Réinitialisation” (fix znaczenia: samo „Mot de passe” nie mówi o nowym haśle), lt „Keisti slaptažodį” (naturalność).
- Reguła: dwa różne ekrany w jednym języku nie mogą mieć tego samego tytułu.

**Plakietki stanu** (`state_badge.upcoming/todo/overdue/reported/approved`): `max` 24 → **15**, cel ≤ 12 (plakietka zabiera miejsce tytułowi misji; uk «Треба виконати» zawijało tytuł do 4 wierszy). uk: todo «До виконання», reported «На перевірці» → «До перевірки» (symetria „До + dopełniacz”; znaczy „czeka na sprawdzenie”, nie „w trakcie”); «Пізніше», «Прострочено», «Виконано» bez zmian («Виконано», nie «Підтверджено» – pl „Zrobione”). lt: todo „Neatlikta”, reported „Laukia patikros” (naturalność: bezokoliczniki tłumacza „Atlikti/Patikrinti” wyglądają jak przyciski; znaczenie: „Pateikta” nie mówi rodzicowi, że ma sprawdzić). sk: reported „Na kontrolu”. nl: overdue „Te laat” (zgodnie z kartą). Inne klucze z tymi samymi słowami (nagłówki sekcji, legendy) – bez zmian, poza zakresem.

**Nowy klucz `api_label.licenses_dicebear_remix`** (api.json; pl „remiks DiceBear”, who both, max 28) – słowa w nawiasie atrybucji paczek zrobionych z DiceBear. Brzmienie według opublikowanych tekstów Creative Commons (arbiter pobrał deed i legalcode CC BY 4.0 w 16 językach, 19.12.2026; norweski pod kodem `no`): en „remix of DiceBear”, de „Bearbeitung nach DiceBear”, uk «адаптація DiceBear», es „adaptación de DiceBear”, fr „adaptation de DiceBear”, cs „úprava podle DiceBear”, sk „úprava podľa DiceBear”, lt „DiceBear adaptacija”, nb „bearbeidelse av DiceBear”, sv „bearbetning av DiceBear”, da „bearbejdelse af DiceBear”, fi „DiceBear-muunnelma”, it „elaborazione di DiceBear”, pt „adaptação do DiceBear”, nl „bewerking van DiceBear”, ja 「DiceBearを改変」/「DiceBearを かいへん」. Arbiter zmienił 3 wersje po przeglądzie: de („auf Basis von” to nie termin CC; „von” dwuznaczne → „nach”), it („adattamento” nie występuje w CC → „elaborazione”), ja (「をもとに作成」 to nie słowo CC; 「のリミックス」 dwuznaczne → 改変 z deed). Tekst nie może sugerować, że DiceBear jest autorem paczki.

**Przebieg i kontrola.** 73 teksty; 7 uruchomień ról: 1 tłumacz, 4 recenzentów naturalności (po jednym na falę), 1 recenzent znaczenia, 1 arbiter (weryfikacja terminu CC w sieci, nie spór); ok. 0,30 mln tokenów. Zmiany po przeglądzie: naturalność 9 (przyjęte 8, 1 zastąpiona fixem), znaczenie 3 fixy, arbiter 3. Spory: 0. `pnpm --filter @choreapp/i18n test`: OK (17 języków). `i18n_tools.py check`: 0 nowych problemów (znane: lt fałszywe „polskie znaki”, „Wisła” w katalogu da/nb/sv). ja scalone bezpośrednio.
- Otwarte: (kod) użycie nowego klucza w atrybucji z bazy; nl „achterstallig” w 3 innych kluczach; uwaga recenzenta da: przycisk `join.submit_join` „Bliv med” → może „Vær med” (nieoceniane); tytuły 18-znakowe w łacince przechodzą kontrolę (`max` 18 ze względu na pl i ja) – budżet 17 pilnuje redaktor; wynik sprawdzić na zrzutach po przebudowie słowników.


## 2026-12-19 · źródło własnych paczek, dymek Wstecz (redaktor; mała zmiana po przeglądzie na emulatorze)
Pliki robocze: `work/small2-2026-12-19-*.json` (src, tr, blind-w1…w4, naturalness-w1…w4, meaning, arbiter, final).

**Trzy nowe klucze w `api.json`** (who both, bez `max`; `pl` = dokładnie napis `pack.source` z bazy, serwer podmienia cały napis – użycie w kodzie robi koordynator):
- `api_label.licenses_builtin_source` – „oryginalne grafiki wygenerowane z pomocą AI (OpenAI gpt-image-1.5) na zlecenie Stille Storm Studio” (25 paczek: zestawy naklejek, awatary Kaczki i Kury, Ramki Deluxe);
- `api_label.licenses_builtin_source_illustrations` – „ilustracje wygenerowane na zlecenie Stille Storm Studio (OpenAI gpt-image-1.5)” (paczka „Awatary motywów”);
- `api_label.licenses_builtin_source_own` – „własne (wygenerowane w aplikacji)” (paczka „Ramki awatarów”; ramki rysuje sama aplikacja kodem).
- Forma: fragment po etykiecie „źródło:” albo sam w wierszu – mała litera, bez kropki (de „eigenes Werk” też małą – naturalność); nazwy „OpenAI gpt-image-1.5” i „Stille Storm Studio” bez zmian; lt nazwa studia w cudzysłowie („Stille Storm Studio“ užsakymu – nieodmieniona nazwa w miejscu dopełniacza); fi „…, tilaaja Stille Storm Studio” (nazwa bez końcówki).
- „wygenerowane” = czasownik „generować” w obu kluczach (arbiter ujednolicił po fixie znaczenia): uk згенерована/згенеровані, cs/sk vygenerovaná/vygenerované, lt sugeneruota/sugeneruotos, nb generert, sv genererade, da genereret, nl gegenereerd; fi zostaje „luodut” („tekoälyllä luotu” to utarte określenie).
- Klucz `_illustrations` NIE dostaje słowa „AI” (pl go nie ma): propozycje naturalności dopisania KI/ШІ/IA/tekoäly (de, uk, es, fr, fi) odrzucone; en tłumacza „AI-generated illustrations” → „generated illustrations commissioned by Stille Storm Studio (…)”.
- „na zlecenie”: nb/sv „på bestilling fra / på beställning av” (nie oppdrag/uppdrag – to „misja” w glosariuszu); it „su commissione di” (fix: „per conto di” = w imieniu).
- `_own`: en „own work (drawn by the app itself)”, de „eigenes Werk (von der App selbst gezeichnet)”, nb/sv/da rzeczownik „egen produksjon/produktion (…)” zamiast przymiotnika w l.mn.; it „(disegnate dall’app stessa)” (bez zaimka bez poprzednika); es „(los dibuja la app)”; pt „criação própria (desenhadas pelo próprio programa)” – karta pt: bez rodzaju przy „app”; propozycja „no código” gubiła „w aplikacji”.
- **ja – spór (arbiter):** tłumacz 「…の注文で…」 (注文 = zamawianie towaru – nienaturalne), znaczenie 「…に作ってもらった / たのんで作ってもらった」 (sugeruje wykonawcę-człowieka). Rozstrzygnięcie = wersje naturalności: 「Stille Storm StudioがAI（OpenAI gpt-image-1.5）を使って作ったオリジナルの絵」 / 「Stille Storm Studioが AI（OpenAI gpt-image-1.5）を つかって つくった オリジナルの え」; 「Stille Storm Studioが作ったイラスト（OpenAI gpt-image-1.5）」 / 「Stille Storm Studioが つくった イラスト（OpenAI gpt-image-1.5）」; 「オリジナル（アプリが自分でかいたもの）」 / 「オリジナル（アプリが じぶんで かいた もの）」. Świadome odstępstwo od litery pl: „na zlecenie studia” → „studio zrobiło (z pomocą AI)” – zgodne z faktami (studio samo zleciło generowanie narzędziu), 依頼/制作 spoza 教育漢字. Do karty ja: przy autorstwie nie 注文, tylko 「〜が作った」. ja scalone bezpośrednio (bez `merge ja`).

**Dymek `back_notice.press_again_to_exit`:** `max` **38** w źródle (jeden wiersz dymka na 360 px; pl 38), bez kropki na końcu, nazwę przycisku wolno pominąć. Skrócone 5 języków ponad limit: sk „Ďalším stlačením tlačidla Späť sa aplikácia zavrie.” (51) → **„Znova späť a aplikácia sa zavrie”** (32); lt (49) → **„Dar kartą – ir programėlė užsidarys”** (35; bezosobowo – forma „tu” tłumacza zbyt poufała dla rodzica); cs (40) → „Znovu zpět a aplikace se zavře” (30); nb (40) → „Trykk én gang til for å avslutte” (32); nl (43) → „Ga nog eens terug om af te sluiten” (34). Naturalność odrzuciła wersje tłumacza bez czasownika (cs „Pro ukončení…”, sk „Na ukončenie…”, nb, nl). Pozostałe w limicie: en 24, de 27, es 30, da 33, pt 33, it 34, uk 35, fi 36, fr 38, sv 38, ja W 15 (kana 19 = dwa wiersze, jak ustalono rano).

**Przebieg i kontrola.** 53 teksty; 7 uruchomień ról: 1 tłumacz, 4 recenzentów naturalności, 1 recenzent znaczenia, 1 arbiter; ok. 0,28 mln tokenów. Zmiany po przeglądzie: naturalność 21 propozycji (11 przyjętych, 4 odrzucone, reszta zastąpiona fixem/arbitrem), znaczenie 13 fixów, arbiter: 2 spory ja + ujednolicenie czasownika w 8 językach. `i18n_tools.py check`: 0 problemów w en, de, uk, es, fr, cs, sk, fi, it, pt, nl, ja; znane sprzed zmiany: lt (fałszywe „polskie znaki” – 2 nowe trafienia tego samego rodzaju na ą/ė w nowych tekstach, oraz {bonus}), „Wisła” w katalogu nb/sv/da. Budowy słowników i testów nie uruchamiano (robi koordynator).
- Otwarte: fr 38 i sv 38 są dokładnie na limicie – sprawdzić na zrzucie (WebView 91); fi `_illustrations` „tilaustyönä … tilaaja” (uwaga naturalności o powtórzeniu – zostawione, bo poprawka dopisywała „tekoäly”); (kod) podmiana trzech napisów źródła + para kana dla ja.

## 2026-12-19 · nowe nazwy da/ja/en (kolizje w Google Play)
Pliki robocze: `work/names-2026-12-19/` (`collisions.md`, `shortlist.md`, `BRIEF-titles.md`, `<kod>-titles-tr.json`, `ja-ganbari-blind/-naturalness.json`, `da-name-*`, `en-name-*`, `names-final-meaning-in.json`, `names-final-meaning.json`, `applied.json`).

**Decyzja Pjotera (19.12.2026 wieczór, ostateczna):** nazwy pod ikoną da „Klaret!” → **„Heltedag”**, ja 「できた！」 → **「がんばりシール」** (jego propozycja), en „I Did It!” → **„Missionaut”**; it zostaje „Fatto!”. Powód: kolizje z aplikacjami tej samej kategorii w Google Play danego kraju (`collisions.md`). Oceny samej nazwy japońskiej Pjoter nie chce („podoba mi się znaczenie i nie koliduje”); ucięcie „…” pod ikoną mu nie przeszkadza. Dział oceniał tylko teksty wokół nazw (mała zmiana: tłumacz → naturalność na ślepo → znaczenie; bez sporu, arbiter niepotrzebny).

**Tytuły w sklepie (wybór działu, ≤30 znaków):**
- ja 「がんばりシール｜ミッションとごほうび」 (18) – na ślepo „natural”, nr 1 z 5; nie powtarza シール. Odrzucone: 「…　家族のミッション」 (nie mówi, czym jest aplikacja), 「…　おうちのミッションとごほうび」 (22; propozycja recenzenta, ale おうち skręca w stronę prac domowych).
- da „Heltedag – sjove udfordringer” (29) – „natural”, nr 1; „sjove” zdejmuje odczytanie „udfordringer” = problemy. Odrzucone m.in. „– familieudfordringer” (brzmi jak poradnia rodzinna), „– klistermærker” (odd).
- en „Missionaut: Stickers & Rewards” (30) – „natural”, nr 1 u tłumacza i recenzenta; dwukropek zamiast „–” (z półpauzą 31 znaków) – świadomy wyjątek od karty en. Zapas z półpauzą: „Missionaut – Stickers & Points” (30).

**Zmienione klucze** (stare → nowe: `work/names-2026-12-19/applied.json`):
- wszystkie trzy: `app.name`; `store.title`; `store.full_description` (zdanie otwierające i zamykające; da mówiło jeszcze „appen Udfordringer”; ja dodatkowo 「できた！」をタップ → 「できた！」ボタンをタップ, bo przycisk nie jest już nazwą).
- da `api.json`: powrót do brzmień sprzed „Klaret!” w `email_reset.intro`, `email_reset.reply_footer`, `tester_email.subject`, `tester_email.intro_html`, `tester_email.intro_text`. Zostają w brzmieniu z rana: `page_delete.subtitle` („{controller} – appen {app_name}” – recenzent na ślepo woli je od wersji z przecinkiem), `tester_email.footer_unsubscribe`.
- en `api.json`: `email_reset.intro` („a {app_name} account (the family missions and rewards app)”), `tester_email.subject` („{app_name} {version} is ready!”).
- ja `api.json`: bez zmian – wszystkie 13 zdań z 「{app_name}」アプリ / 【{app_name}】 czyta się dobrze (na ślepo „fine”).

**Rozstrzygnięcia recenzenta znaczenia:** ja `store.short_description` zostaje (naturalność chciała usunąć シール pod tytułem; źródło wymienia naklejki – powtórzenie nie jest błędem); da `email_reset.intro` – wersja z nawiasem sprzed „Klaret!” zamiast propozycji z myślnikiem (karta: „appen {app_name}”); en `page_delete.subtitle` zostaje („by {controller}” przypisywałoby autorstwo administratorowi danych).

**Otwarte:**
- ja – nazwa obok terminu シール w aplikacji (na ślepo „confusing”/„repetitive”, bez poprawki tekstem): napis marki na grafice paczki (`pack_stage.brand_title` = `{app_name}` nad 「新しいシール！」/「シール帳へ」 – czyta się jak zawartość paczki), nagłówek powiadomienia Androida nad 「…：新しいシールをもらったよ！」, zakładka sklepu 「シール」. Do decyzji Pjotera/projektu, nie tekstów.
- `i18n_tools.py check ja`: 2 problemy z reguły szerokości – `app.name` 14 > 12 (7 znaków pełnej szerokości; przyjęte przez Pjotera) i `store.title` 36 > 30 (reguła liczy szerokość, Google Play liczy znaki: 18). Wymaga wyjątku w narzędziu albo `max` w źródle – poza zakresem tekstów.
- da: „DayHero” (App Store DK, ta sama nisza) – recenzent na ślepo: „noticeable, close to confusing”; ryzyko przyjęte z decyzją. Uwagi naturalności niezwiązane z nazwą, do następnej małej zmiany: `tester_email.kids_intro` („på en af to måder” – kalka), `tester_email.kids_after_launch` (sztywna strona bierna). en: `tester_email.kids_intro` („(Google accounts of minors)”, „While testing is on”). ja: 「連続記録を続けると」 w opisie sklepu (tautologia).
- Przed publikacją: J-PlatPat (ja), DKPTO/EUIPO (da), USPTO/UKIPO (en) – ręcznie; (kod) build i18n → `values-*/strings.xml`, `webview.html`, słowniki; komentarz o nazwie w `glossary.json` it/fr poprawiony.
- Pomiar: 7 uruchomień ról (2 tłumaczy, 3 recenzentów naturalności, 1 znaczenia; arbiter 0), ok. 0,24 mln tokenów; 16 zmienionych wpisów w 3 językach.

## 2026-12-19 · japoński: teksty wokół nazwy がんばりシール
Pliki robocze: `work/ja-around-name-2026-12-19/` (`candidates.json`, `blind.json` + `blind-keymap.json`, `naturalness.json`, `meaning-in.json`, `meaning.json`, `arbiter.json`). Nazwa 「がんばりシール」 jest ostateczna (Pjoter); ocenę tekstów wokół niej Pjoter oddał działowi, więc wszystkie cztery miejsca z „Otwarte” (wpis wyżej) rozstrzygnął arbiter – nic nie wraca do Pjotera. Ścieżka: tłumacz (2–3 wersje na miejsce) → naturalność na ślepo (nowy czytelnik) → znaczenie → arbiter.

### 1. Grafika paczki – `pack_stage.brand_title`, `pack_stage.brand_tagline` · BEZ ZMIAN
- Zostaje: 「がんばりシール」 (duży napis, `{app_name}`) / 「家族ミッション」, kana 「かぞくミッション」 – dosłownie: „Naklejka za staranie” / „rodzinne misje”.
- Tłumacz: nazwa + 「ミッションパック」 („paczka misji”). Recenzent naturalności (dzisiejszy): obecna para „natural”, nazwa czyta się jak marka – tak wyglądają prawdziwe japońskie paczki (marka duża, seria mała); 「ミッションパック」 „odd” (= paczka z misjami); własna propozycja 「ボーナスパック」 („paczka bonusowa”). Recenzent znaczenia: obecna para; 「ボーナスパック」 to nieprawda dla paczek kupionych w sklepie.
- Powód (kryterium 2 i 3): dwaj czytelnicy na ślepo różnią się w ocenie (wcześniejszy: „czyta się jak zawartość”), ale to odczytanie nie jest fałszywe – w paczce naprawdę są naklejki za staranie; każda wersja tekstowa jest gorsza: „paczka misji” myli, „bonus” bywa nieprawdą (ta sama grafika owija naklejki z misji, paczki za serię i zakupy), 「シールパック」 („paczka naklejek”) usuwa markę i dokłada kolejne シール przed 「新しいシール！」. Obecna para = polskie źródło słowo w słowo. Wyjątek w `i18n_tools.py` niepotrzebny (tekst nadal drukuje `{app_name}`).
- Uwaga dla projektu (nie teksty, na później): nazwa na opakowaniu jako logo (znak ikony + liternictwo) zamiast zwykłego pisma.

### 2. Powiadomienie Androida – `notify.approved_body_new_sticker` · ZMIANA
- Było: 「{title}：新しいシールをもらったよ！」 / 「{title}：あたらしい シールを もらったよ！」 („{title}: dostałeś nową naklejkę!”).
- Jest: 「{title}：シールが届いたよ！」 / kana 「{title}：シールが とどいたよ！」 – dosłownie: „{title}: przyszły naklejki!” (japoński nie rozróżnia liczby: „naklejka/naklejki dotarły”).
- Zgodnie: tłumacz, naturalność („natural”, nr 1 z 3), znaczenie, arbiter. Powód (kryterium 1 i 2): pod nagłówkiem systemu 「がんばりシール」 zdanie czyta się jak zdarzenie w aplikacji, nie jak kategoria naklejek; jest prawdziwe także wtedy, gdy dziecko dostało tylko nieotwartą paczkę za serię (ten sam tekst idzie w obu przypadkach – `notify.ts:230`; polskie „masz nową naklejkę” jest wtedy nieścisłe – do rozważenia przy okazji w źródle). Odrzucone: 「シール帳に新しいシールが入ったよ！」 („do albumu wpadła nowa naklejka”) – nieprawda przed otwarciem paczki. 届 = kanji 6. klasy (教育漢字).
- Przy okazji (z tego samego przeglądu powiadomień) `notify.rejected_body_default`: było 「おうちの人から：もう一回やってみてね」 („Od kogoś z domu: spróbuj jeszcze raz”) – powtarzało tytuł 「{title}をもう一回やってみよう！」; jest 「おうちの人から：直してほしいところがあるよ」 / kana 「おうちの ひとから：なおして ほしい ところが あるよ」 – dosłownie: „Od kogoś z domu: jest coś, co prosimy poprawić” (bliżej pl „Rodzic prosi, żeby to poprawić.”). Tytuł zostaje. Pozostałe powiadomienia dziecka pod nagłówkiem z nazwą: bez zmian.
- Nie zmienione, odnotowane: recenzent wolałby 「あと2つ」 zamiast 「あと{count}個」 w przypomnieniu – licznik 個/こ dla misji jest ustaleniem karty, zostaje.

### 3. Ekrany dziecka (nazwa obok 「シール」) · BEZ ZMIAN
- Nazwa jest widoczna dla dziecka tylko jako nagłówek powitania (nad 「家族のミッション」 – „rodzinne misje”), nagłówek „O aplikacji”, w przełączniku aplikacji i na paczce; na ekranie sklepu (nagłówek 「ショップ」, zakładki 「シール」「アバター」「フレーム」) nazwy nie ma. Tłumacz, naturalność (wszystkie trzy miejsca „fine”, marka czytelna), znaczenie i arbiter zgodnie: bez zmian; zakładka to termin glosariusza.

### 4. Krótki opis w sklepie – `store.short_description` · ZMIANA
- Było: 「おうちのおてつだいを子どものミッションに。ポイント・シール・ごほうび。広告なし。」 (40) – „Domowe pomaganie staje się misjami dziecka. Punkty, naklejki, nagrody. Bez reklam.”
- Jest: 「おうちのおてつだいを子どものミッションに。シールを集めて、ポイントはごほうびと交換。広告なし。」 (47 z 80 znaków) – dosłownie: „Domowe pomaganie staje się misjami dziecka. Zbieraj naklejki, a punkty wymieniaj na nagrody. Bez reklam.”
- Tłumacz: wersja bez naklejek (「…ポイントをためてごほうびと交換。」). Recenzent naturalności: bez naklejek opis mówi mniej; własna wersja = przyjęta. Recenzent znaczenia: przyjęta wersja zachowuje wszystkie elementy źródła.
- Powód (teksty sklepu: obietnice wyznacza polskie źródło, potem kryterium 2): w tytule シール jest tylko częścią nazwy, więc opis bez naklejek obiecywałby mniej niż źródło. Powtórzenie słów tytułu w krótkim opisie jest w Google Play JP zwyczajne (i pomaga w wyszukiwaniu); w zdaniu z czasownikami czyta się jak wyjaśnienie, nie jak druga lista haseł. Świadomie zostaje: シール i ごほうび po razie w tytule i po razie w opisie.

**Kontrola:** `i18n_tools.py check ja` – wynik w raporcie redaktora (0 problemów po zmianach). Karta `lang/ja.md`: nowa sekcja „Ustalenia 19.12.2026 – teksty wokół nazwy”. Do etapu kodu: build i18n (słowniki serwera i aplikacji), karta sklepu ja-JP – nowy krótki opis.
**Pomiar:** 4 uruchomienia ról (tłumacz, naturalność, znaczenie, arbiter), ok. 0,16 mln tokenów; 3 zmienione wpisy (2 × `api.json`, 1 × `store.json`), 2 miejsca bez zmian.

## 2026-12-19 · grafika sklepu: zdanie pod nazwą
Nowy klucz `store.feature_graphic_line` (`source/store.json`): dwie linie ciemnego tekstu na grafice głównej Google Play, pod nazwą (`app.name`) i hasłem (`welcome.tagline`). Pliki robocze: `work/fg-2026-12-19/` (`tr-a/b.json`, `blind-w1…w5.json`, `naturalness-w1…w5.json`, `meaning-in.json`, `meaning.json`, `arbiter.json`, `final.json`).

- **Zapis:** podział na linie = dokładnie jeden znak nowej linii w tekście (także w pl); każda linia najwyżej 28 znaków (ja: 14 pełnej szerokości). `max` = 57, nie 56: narzędzie liczy znak nowej linii jako 1 (2 × 28 + 1) – przy 56 odpadały da i nl (28/28).
- **„Obowiązki domowe” tylko w pl.** W pozostałych językach słowa typu chores są zakazane (reguła Pjotera, glosariusz `_forbidden`), więc zdanie mówi „pomaganie (w domu) to gra/zabawa: punkty, naklejki i nagrody”. Recenzent znaczenia: samo „pomaganie” wystarcza tam, gdzie „w domu” nie mieści się w 28 znakach (de, fr, fi, pt, da, nb, sv) – dom wynika z hasła nad zdaniem.
- **Powtórzenia z nazwą i hasłem:** żadne zdanie nie używa słowa „misja” (uk, es, pt, nl miały je już dwa razy) ani nazwy/hasła; ja: シール raz, w środku listy 「ポイント・シール・ごほうび」, dwie linie pod nazwą 「がんばりシール」 – recenzent na ślepo: czyta się jak marka + lista funkcji, nie powtórzenie; bez ミッション.
- **Lista dzielona po pierwszym elemencie** (fr, nb, sv, da, pt): trzy terminy nie mieszczą się w jednej linii (29–35 znaków); recenzenci na ślepo: na banerze dopuszczalne. pt: „com” zamiast dwukropka, żeby zdanie czytało się ciągiem.
- **uk:** półpauza → pauza „—” (karta języka).

### 2026-12-19 · nb, sv · store.feature_graphic_line
- Tłumacz: „Hjelpsomhet blir lek: …” / „Hjälpsamhet blir lek: …” („pomocność staje się zabawą”).
- Recenzent naturalności: sztywny rzeczownik abstrakcyjny → „Hverdagen blir lek” / „Vardagen blir en lek” („codzienność staje się zabawą”).
- Recenzent znaczenia: „codzienność” gubi pomaganie/dom → spór. Arbiter: kryterium 1 – baner przestaje mówić, czego dotyczy aplikacja; sv „en lek” znaczy też „łatwizna” (obietnica ponad pl); jego wersje „Hjelp hjemme er lek” / „Hjälp hemma blir lek”.
- Drugi czytelnik na ślepo (wersje arbitra): goły rzeczownik czyta się jak rozkaz albo usługa opieki domowej → wersje czasownikowe.
- Wybór: nb „Å hjelpe til er lek: poeng, / klistremerker og premier” (27/24), sv „Hjälpa till blir lek: poäng, / klistermärken och belöningar” (28/28) – tłumaczenie zwrotne: „Pomaganie to zabawa / Pomaganie staje się zabawą: punkty, naklejki i nagrody”. Ten sam wzór co duńskie „At hjælpe til er leg”, które przeszło oba przeglądy.
- Powód: kryterium 2 przy zachowanym sensie (pomaganie + zabawa + trzy terminy). Do kart nb/sv przy okazji: „en lek” = „łatwizna” – w hasłach tylko gołe „lek”.

**Kontrola:** jeden znak nowej linii, linie ≤ 28 (ja ≤ 14), terminy z glosariusza, zero słów zakazanych – 16/16. `i18n_tools.py check`: nowy klucz bez uwag we wszystkich językach; zastane, niezwiązane: nb/sv/da po 1 („Wisła” w `catalog` – „polskie znaki”), lt 313 (reguła „polskie znaki” łapie litewskie ą/ę; do tego `child_today.greeting` bez `{name}` i „bonus” w zmiennej `{bonus}`) – do narzędzia/następnej małej zmiany.
**Pomiar:** 9 uruchomień ról (2 tłumaczy, 4 recenzentów naturalności, 1 znaczenia, 1 arbiter), ok. 0,31 mln tokenów; 16 nowych wpisów; po przeglądach zmienione 4 (uk, pt, nb, sv).

## 2026-12-19 · etykieta „Czeka na…”
Klucz `task_card.waiting_for` (etykieta na karcie misji dziecka po zgłoszeniu). Powód: zrzuty do sklepu z dwojgiem rodziców. W kodzie `{parent}` to imiona w mianowniku, nieodmieniane, połączone spójnikiem języka (`format.ts` `waitingFor`); nota w źródle o bierniku była nieaktualna – poprawiona, dodane `max` 25 (narzędzie liczy `{parent}` jako 2). Pliki robocze: `work/wf-2026-12-19/`.

- **sk:** „Čaká na {parent}” → „Čaká na kontrolu: {parent}” („Czeka na kontrolę: Mama a Ocko”). Po „na” imiona musiałyby stać w bierniku; po dwukropku zostają w mianowniku. To samo słowo co status u rodzica i wzór czeski.
- **da:** „Venter på at blive tjekket af {parent}” (40 znaków z „Mor og Far”, dwie linie) → „Skal tjekkes af {parent}” („Ma być sprawdzone przez…”, 26). Zgodne z „Skal tjekkes” w innych miejscach.
- **nl:** „Wacht op goedkeuring: {parent}” (34, dwie linie) → „Wacht op {parent}” („Czeka na…”, 21). Bez słowa „sprawdzenie”, jak zatwierdzone de/nb/sv; recenzent znaczenia: dopuszczalne, sens wynika z karty po zgłoszeniu; wersja z „goedkeuring van” ma 37 znaków.
- **lt bez zmian:** „Laukia, kol patikrins: {parent}” (36 znaków z „Mama ir Tėtis”). Tłumacz („Patikrins {parent}”) i recenzent naturalności („Laukia patikros: {parent}”, 30) proponowali skrót z powodu samej liczby znaków; na emulatorze (qa31, 360 px) tekst mieści się w jednej linii (wąskie litery), a forma imion jest poprawna – reguła „zmieniamy tylko to, co faktycznie błędne”. Jeśli kiedyś się zawinie: gotowa wersja „Laukia patikros: {parent}”.
- **Pozostałe 12 języków bez zmian** (tłumacz + recenzenci na ślepo fal 2 i 3): forma imion poprawna, jedna linia; najdłuższe fi (32) i uk (31) mieszczą się na emulatorze.
- **Do kart sk, cs, uk, lt, fi:** `{parent}` zawsze w mianowniku → imiona po dwukropku albo jako podmiot, nigdy po przyimku.
- **Otwarte (poza zakresem):** zapasowy tekst bez imion `fmt.parent_acc_both` jest w sk, cs i uk w bierniku („mamu alebo ocka”, „mámu nebo tátu”, „маму чи тата”) i po dwukropku nie pasuje („Čaká na kontrolu: mamu alebo ocka”); w cs i uk było tak już wcześniej. Do następnej małej zmiany.

**Pomiar:** 4 uruchomienia ról (tłumacz, 2 × naturalność, znaczenie), ok. 0,09 mln tokenów; 3 zmienione wpisy, 0 sporów.

## 2026-12-21 – mała zmiana: 4 klucze do wersji 1.0.29
- Nowe klucze: `auth.show_password`, `auth.hide_password` (etykiety czytnika ekranu na przycisku oka w polu hasła), `parent_task.assigned_once_heading`, `parent_task.change_assigned_button` (sekcja „Zlecone” na stronie szablonu zadania). 16 języków, tryb „mała zmiana”: 1 tłumacz, 3 recenzentów naturalności (fale 1, 2, 3+4), 1 recenzent znaczenia, 1 arbiter.
- Poprawka po recenzji: en nagłówek „Assigned” → „Assigned missions” (samo „Assigned” wygląda jak plakietka).
- Spór nl o nagłówek: tłumacz „Gegeven missies” (kalka, „gegeven” = też „dana/fakt”), recenzent naturalności „Ingeplande missies” (sugeruje tylko przyszłość, a na liście są też zadania na dziś). Arbiter: „Toegewezen missies”. Przycisk `parent_task.assign_button` zostaje „Geven”.
- `parent_task.change_assigned_button` ma w każdym języku ten sam tekst co `parent_task.change_series_button`.
- Pliki robocze: `work/small-2026-12-21/`.

## 2026-12-21 – mała zmiana: notatki wydania 1.0.29 (Google Play i mail do testerów)

- Dwa teksty w 16 językach: `docs/play/release-notes/1.0.29.json` i `1.0.29-email/<kod>.txt`. Pliki robocze: `work/notes-1.0.29/`.
- Tłumacz 1, recenzenci naturalności 4 (fale), recenzent znaczenia 1, arbiter 0 (brak sporów). Zmiany po przeglądzie: 13 z 16 języków (bez zmian de, uk, nl).
- Ustalenia: w notatkach z nowościami nie zaczynać od „poprawek” (it, pt); nb/sv/da – nie „gitt/givet/given oppdrag” jako przydawka, tylko „oppdrag du har gitt”; es – w mailu do testerów „tú”, nie „ustedes”; fr – unikać „suite à”; cs/sk – twarde spacje po jednoliterowych przyimkach także w notatkach; pt – w notatkach „a instalação” zamiast zakazanego „app”.
- Otwarte: duńska etykieta zakładki „Opgaver” kłóci się z glosariuszem (główny termin „udfordring”) – do przejrzenia przy następnej fali.

## 2026-12-22 · vi (fala 5, redaktor)
- Decyzja Pjotera 21.12: wietnamski jako 18. język (+ Wietnam w krajach Play – osobna zgoda przy wydaniu). Nazwa ZATWIERDZONA 22.12: „Xong rồi!” / „Xong rồi! Nhiệm vụ & hình dán” (names.md; kolizje: work/vi/names-proposal.md).
- Przebieg: 2284 teksty w 11 partiach; 31 agentów (1 fundament, 10 tłumaczy, 10 recenzentów naturalności, 10 recenzentów znaczenia; static+store razem), ok. 2,5 mln tokenów. Po przeglądzie: 74 propozycje naturalności przyjęte, 32 fix recenzentów znaczenia, 2 keep_translator; spory: 0 (arbiter niepotrzebny).
- Ustalenia redaktora przy scalaniu: zakładka `parent_layout.tab_rewards` „Thưởng” (max 10); `add_adult_button` „Thêm phụ huynh/người giám hộ” (cytat w `join.intro_as_parent` wyrównany); `support.label` „Mời tác giả cà phê” – bez „Suppi” (jak decyzja 15.12; karta poprawiona); nazwy motywów = nazwy albumów i ramek (Dễ thương màu pastel, Manga shounen, Robot đèn neon, Bang hội dị giới); albumy „Capybara thảnh thơi”, „Axolotl và ếch con” (ramki z max 28 nie mieszczą „Chuột lang nước”); „Słowiańskie Legendy” → „Truyền thuyết Đông Âu” (legendy jak w pl, region zrozumiały dla dziecka; „Slav” dzieci w VN nie znają).
- Narzędzia: `merge` bierze partie z plików roboczych (tr-<plik>[.N].json), nie z bieżącego podziału źródła – klucze dopisane do źródła po `split` (notesik) przesuwały granice partii i gubiły klucze. Regexy słów zakazanych vi pomijają `{task}`/`{reward}`.
- Do etapu kodu: LOCALES vi (vi-VN, play `vi`, script latin), ukryć przełącznik Zrobiłem/Zrobiłam (brak rodzaju), czcionki: 11 rodzin bez podzbioru `vietnamese` (Cinzel, Courier Prime, Fredoka, Kaushan Script, Lilita One, Outfit, Pixelify Sans, Poppins, Righteous, Rubik, Titan One) – zapas z vietnamese w tych motywach, a pozostałym dołożyć pliki vietnamese; relativeDay („Hôm qua”) małą literą w środku zdania; `{app_name}` w page_privacy/page_delete/tester_email; `fmt.parent_acc_mama/tata/generic` nieużywane w kodzie (format.ts bierze tylko `both`).
- Do oryginału PL: `err.move_to_today(_future)` ma who: child, a rzuca go tylko endpoint rodzica; `invite_sheet.hint_reset` mógłby cytować „Drugi rodzic? Mam kod”; pełny opis sklepu pl przestarzały.
- Otwarte przed publikacją w VN: przekazywanie danych za granicę wg ustawy 91/2025 (karta vi.md, Źródła prawne).

## 2026-12-22 · mała zmiana: Notesik i ostrzeżenie przy ponownym zleceniu (1.0.30, redaktor)
- 41 kluczy (40 notesika `child_profile.notebook_*`, `child_notebook.*` + `parent_tasks_assign.already_has_note`) w 17 językach. Tryb: 2 tłumaczy (A: en de uk es fr cs sk lt; B: nb sv da fi it pt nl ja vi), 4 recenzentów naturalności (fale), 1 recenzent znaczenia; arbiter 0. 697 wpisów: 55 zmian po przeglądzie, 0 sporów. Pliki: `work/small-2026-12-22/`.
- Poprawki pl po recenzji na ślepo: `already_has_note` „a jeśli i tak zlecisz” (przycisk „Zleć” – tłumacze pisali „wyślesz/send”); `child_notebook.smaller/bigger` „Zmniejsz/Powiększ” (czasowniki jak reszta paska).
- Nowy termin glosariusza `notebook` (notesik): en sticker book, de Stickerheft, nl plakboek (stickerboek za bliskie „stickeralbum”), ja 自由帳 itd. – zawsze inne słowo niż album; zakazy `_avoid` przy album dotyczą tylko znaczenia „album”.
- Narzędzie: reguła „polskie znaki” dla lt pomija ą/ę (litewskie), „Wisła” to nazwa własna; regex lt „bonus” pomija `{bonus}`. Zastane, ZOSTAJE celowo: lt `child_today.greeting` „Labas!” bez `{name}` – imię wymagałoby wołacza, którego aplikacja nie odmienia.

## 2026-12-22 · mała zmiana runda 2: rysowanie, pieczątki, napisy, udostępnianie, polityka (1.0.30, redaktor)
- 125 kluczy × 17 języków (tryby, 7 narzędzi, 13 kolorów, grubości, 54 nazwy pieczątek, arkusz stron, udostępnianie strony za zgodą rodzica, `page_privacy.s3_item5` nowy, `page_privacy.s2_row6_data` rozszerzony o notesik). 2 tłumaczy, 4 recenzentów naturalności, 1 recenzent znaczenia; 2125 wpisów: 69 zmian po recenzji znaczenia (po naturalności: 56 propozycji), 0 sporów. Pliki: `work/small-2026-12-22b/`.
- Poprawki pl po recenzji: pieczątki „Piłka nożna” (było „Piłka” – myliło się z koszykówką), „Pad do gier” (nie pilot), „Ufo” (czytniki ekranu literują „UFO”). Limity: `tool_*` 14 znaków, `mode_*` 13 (pełne słowa: it Evidenziatore, fr Autocollants) – układ przycisków dopasowany.
- Nowy termin glosariusza `stamp` (pieczątka) – inne słowo niż naklejka; ja スタンプ dozwolone dla pieczątki (zakaz przy naklejce dotyczy znaczenia „naklejka”).
- Do kart języków: nazwy pieczątek nazywają przedmiot; skróty jako nazwy zwykłą pisownią (Ufo/Ovni); cofnij/ponów jako czynność, nie nawigacja (ja); etykiety trybów it jako rzeczowniki; łączenie dopisków w tabeli polityki spójnikiem (samt/sekä/e…).
- Polityka (pl, data 22.12.2026) przetłumaczona przed wdrożeniem produkcji – wymóg z 1.0.30.

## 2026-12-22 – mała zmiana: notatki wydania 1.0.30 (Google Play, mail do testerów) + temat maila vi
- Teksty w 17 językach: `docs/play/release-notes/1.0.30.json` i `1.0.30-email/<kod>.txt` (pl + 17, pierwszy raz z vi). Pliki robocze: `work/notes-1.0.30/`.
- Tłumacze 2 (A: en de uk es fr cs sk lt; B: nb sv da fi it pt nl ja vi), recenzenci naturalności 5 (fale), recenzent znaczenia 1, arbiter 0. Zmiany po przeglądzie naturalności 27; znaczenie: accept 21, keep_translator 8, fix 6, spory 0.
- vi `tester_email.subject`: „Đã có phiên bản mới {version} của ứng dụng {app_name}” – nazwa „Xong rồi!” stoi na końcu, więc bez podwójnego „!”.
- Ustalenia do kart: farby i pędzel = „malować” (cs malovat, sk maľovať, nb/da male, sv måla, fi maalata), nie „rysować”; klawisz nie „sam przeskakuje” – zdanie z rodzicem jako podmiotem albo „przenosi do” (it porta, pt leva, nl „ga je”); uk – czasownik aplikacji „доручити”, nie „призначити”; en „place stickers”, nie „stick in stickers”; ja – ostrzeżenie o ponownym zleceniu tymi samymi słowami co w aplikacji.
- W notes.play (limit 500) fr, sv, da, it, nl skróciły listę narzędzi (bez flamastrów) – zgodnie ze źródłem.

## 2026-12-23 – mała zmiana: teksty 1.0.31 (pauza, zatwierdź wszystkie, podgląd notesika, cofnij/powtórz, gumka)
- 51 kluczy × 17 języków (`work/small-2026-12-23/`). Tłumacze 2 (A/B), recenzenci naturalności 6 (w6 = dogrywka 3 kluczy po zmianie źródła), recenzent znaczenia 1, arbiter 0. Zmiany po naturalności 83 propozycje; znaczenie: accept 73, fix 6, keep_translator 4, spory 0.
- Zmiany źródła/kodu po uwagach tłumaczy: `child_today.paused_body` rozbity na `paused_body_tomorrow` i `paused_body_date` (it/pt/es/fr potrzebują rodzajnika przy dacie); `parent_kid.pause_cancel_hint` pl doprecyzowany; plakietka pauzy dostaje datę ze skróconym miesiącem (`dayMonthShort`) – z pełnym miesiącem nie mieściła się w it/pt/vi/lt; toast „zatwierdzono” nie pokazuje się przy 0 (pt liczy 0 jako „one”).
- Nowy termin glosariusza `pause` (status pilot): en „time off”, lt „pertrauka”, ja お休み, vi „tạm nghỉ”.
- Cofnij/Powtórz (max 12): fi „Kumoa/Toista”, nl „Stap terug/vooruit”, vi „Lùi 1 bước/Tiến 1 bước”, ja 1つもどる/1つすすむ (すすめる w kanach = „polecać”).
- Do kart języków: zmienna z datą sprawdzać z prawdziwą datą (`dayMonth` pisze miesiąc słownie – vi „28 tháng 12”); seria nie „czeka” (kalka) – „nie przerywa się”; nb/sv/da/fi „jedna misja = jedno dziecko” w formie one; nl bez słów tylko z Holandii (uitgummen); cs/sk twarda spacja po jednoliterowych przyimkach.
- Znane drobiazgi: fr „le 1 janvier” zamiast „1er” (Intl); de plakietka „Pause bis 30. Sept.” 19/18 znaków we wrześniu; `parent_notebook.title` sv/da zawija się przy długich imionach (nagłówek, dopuszczalne).
- Po QA na Złomku (pl, bez zmiany sensu tłumaczeń): `child_notebook.eraser_rub_hint` „Pocieraj palcem tam, gdzie chcesz zetrzeć.” (stare „zetrze rysunek” brzmiało jak cały rysunek – tłumaczenia już mówiły to nowe); `parent_kid.pause_cancel_hint` bez rodzaju („oprócz tych usuniętych wcześniej ręcznie”).

## 2026-12-23 – mała zmiana: notatki wydania 1.0.31 (Google Play, mail do testerów)
- `docs/play/release-notes/1.0.31.json` i `1.0.31-email/<kod>.txt` (pl + 17). Pliki robocze: `work/notes-1.0.31/`.
- Tłumacze 2, recenzenci naturalności 2, recenzent znaczenia 1, arbiter 0. Zmiany po naturalności 16; znaczenie: accept 16, keep_translator 14, fix 4, spory 0.
- Ustalenia: fr ekran „Aujourd’hui” (tytuł ekranu), nie etykieta zakładki „Jour”; nb/sv/da „på barnets side”, nie „hos barnet”; seria „nie przerywa się”, nie „czeka” (sv/da); pt neutralnie dla PT i BR; lt nazwy w cudzysłowie bez odmiany – zdanie przebudowane.
