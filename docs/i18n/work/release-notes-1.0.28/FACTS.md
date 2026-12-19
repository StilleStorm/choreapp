# Nowości wydania 1.0.28 – fakty (jedyne, o których wolno pisać)

Wydanie 1.0.28 to pierwsze wydanie wielojęzyczne aplikacji. Teksty „co nowego” są jednorazowe (nie są kluczami aplikacji).

Fakty potwierdzone w tekstach aplikacji (`docs/i18n/source/routes-other-lib-core.json`: `lang.title`, `lang.hint`, `lang.script_title`):
1. Aplikacja mówi teraz w 17 językach (polski, angielski, niemiecki, ukraiński, hiszpański, francuski, czeski, słowacki, litewski, norweski, szwedzki, duński, fiński, włoski, portugalski, niderlandzki, japoński).
2. Język wybiera się na ekranie powitalnym i można go później zmienić: rodzic w Ustawieniach, dziecko w Profilu (wiersz o nazwie z klucza `lang.title`, pl „Język”). Każda osoba w rodzinie może mieć swój język (rodzic jeden, dziecko inny).
3. TYLKO w tekstach japońskich: na koncie dziecka tekst może być pokazany na trzy sposoby: かな, 漢字＋ふりがな, 漢字 (wybór w profilu dziecka, nagłówek 「どの文字で読む？」).
4. Dla polskich rodzin poza tym nic się nie zmienia. W polskich tekstach powiedzieć to wprost i skromnie: nowe języki; przydatne rodzinom, które w domu mówią więcej niż jednym językiem.

Zakazane: obiecywanie czegokolwiek innego (żadnych „poprawek”, „ulepszeń”, „szybciej”, nowych funkcji); NIE wspominać o powiadomieniach. Bez przesady i reklamowego tonu.

## Dwa teksty na język
- `play` – notatka wydania w Google Play. Czyta rodzic, który ogląda aktualizację w sklepie. Jeden krótki tekst, zwykły tekst bez markdownu, może mieć znaki nowej linii; twardy limit 500 znaków, cel: poniżej 300. Nie wyliczać wszystkich 17 języków – wystarczy liczba.
- `email_1`, `email_2`, `email_3` – pozycje listy „Co nowego” w e-mailu do rodzin testujących (rodzice; ton jak klucze `tester_email.*` w `source/api.json`: bezpośrednio, ciepło, w liczbie mnogiej do rodzin). Każda pozycja to jedna krótka linia wyświetlana jako punkt listy; bez znaku wypunktowania; kropka na końcu według zwyczaju języka dla punktów listy (karta języka).
- tylko ja: dodatkowo `email_ja_script` (osobna pozycja o trzech sposobach zapisu) i to samo jednym zdaniem w `play`.

Etykiety aplikacji cytować dokładnie tak, jak pokazuje je aplikacja w danym języku (`lang.title`, „Ustawienia”, „Profil” – z `docs/i18n/translations/<kod>/`). Nazwa aplikacji: tylko z `names.md` i według reguł karty języka dla nazwy w zdaniu – albo jej nie wymieniać („aplikacja”).
Czytelnik: rodzic → japoński w zapisie standardowym (kanji), bez pola `kana`.
