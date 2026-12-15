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
