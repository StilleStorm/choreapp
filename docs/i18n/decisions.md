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
