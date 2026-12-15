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
