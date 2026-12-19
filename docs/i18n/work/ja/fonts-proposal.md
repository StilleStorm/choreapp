# Czcionki dla japońskiego (ja) – propozycja

Stan: 2026-12-18. Dokument badawczy, bez zmian w kodzie. Rozmiary zmierzone lokalnie (fontTools `pyftsubset`, woff2, bez hintingu) na plikach z repozytorium `google/fonts`; wartości „≈” to szacunki.

## Decyzje 18.12.2026 (właściciel)

1. **Wszystko w paczce** – bez pobierania na żądanie (wariant d odrzucony; opis w sekcji 4 zostaje jako tło).
2. **Czcionka podstawowa: Zen Maru Gothic 500 + 700**, cała czcionka, bez przycinania poniżej JIS 1+2.
3. **Czcionki ozdobne motywów i uzupełnienie rzadkich znaków – od razu**, nie „później”.

Gotowy zestaw do wpięcia w etapie kodu leży poza gitem: **`local-assets/i18n/fonts-ja/`** (`README.md` – mapowanie, rozmiary, raport pokrycia, kroki wpięcia; `woff2/`, `fonts-ja.css`, `themes-ja.css`, `LICENSES/`, `preview.html` + `preview.png`). Stan zestawu:

- podstawowa 3,17 MB + uzupełnienie (Noto Sans JP 500/700, 1432 znaki: 4 nowe formy 常用, 87 dawnych form 人名用, JIS X 0213 płaszczyzna 1, warianty nazwisk CP932, 𠮷) 0,44 MB + 7 krojów ozdobnych 7,37 MB = **10,98 MB**, przyrost APK ok. +11 MB (wariant okrojony: 9,9 lub 8,97 MB);
- ozdobne: Mochiy Pop One (kawaii, ducks, monsters, ghosts), Dela Gothic One (manga, sport, comic), RocknRoll One (retro90, idols), Kaisei Decol (shoujo, guild, waves, detective), Reggae One (ink, lanterns), Yusei Magic (notebook), DotGothic16 (pixel – także tekst; neon – nagłówki); pozostałe motywy i rodzic – Zen Maru Gothic;
- cyfry i łacina – z czcionki łacińskiej motywu (zakresy `unicode-range` w README);
- mapowanie z sekcji 6 i rekomendacje z sekcji 7 poniżej są **nieaktualne** tam, gdzie różnią się od zestawu (m.in. systemowa `serif`, Klee One, pobieranie).

## 1. Wnioski w skrócie

1. **Czcionka musi wyświetlić dowolny tekst użytkownika** (tytuły misji, nagrody, imiona, notatki), więc przycinanie do znaków z tłumaczeń odpada. Nasze tłumaczenia używają tylko 810 różnych znaków (553 kanji: 501 z 教育漢字, 52 pozostałe z 常用), ale to nie jest miara potrzeb.
2. **Zapasem zawsze jest czcionka systemowa** (Noto Sans CJK JP, pełne pokrycie) – aplikacja nigdy nie pokaże pustych kwadratów, o ile `<html lang="ja">` jest ustawione.
3. **M PLUS Rounded 1c (wskazana w karcie ja.md) nie ma pełnego pokrycia**: 4954 kanji, brakuje 1447 znaków JIS poziomu 2 i 129 z 人名用漢字. Lepsza zaokrąglona: **Zen Maru Gothic** (komplet JIS poziom 1+2). Kartę ja.md trzeba w tym punkcie poprawić.
4. Pełny japoński to ok. **1,0–1,5 MB na grubość** (woff2), nie „kilka MB”. Wystarczą **2 grubości**.
5. Prawie wszystkie czcionki ozdobne z Google Fonts mają komplet JIS poziom 1+2 (wyjątek: Train One), więc nadają się do nagłówków także z imieniem dziecka.

## 2. Jak dziś działają czcionki

- Pliki: `apps/mobile/static/fonts/` – 158 plików woff2 (31 rodzin, podzbiory **latin + latin-ext**), razem 4,3 MB; `fonts.css` (158 reguł `@font-face` z `unicode-range`, `font-display: swap`) i `LICENSE.txt`. Wszystko generuje `apps/mobile/scripts/gen-themes.mjs` (pobiera z Google Fonts przy budowaniu, filtruje do latin/latin-ext).
- Ładowanie: `<link rel="stylesheet" href="/fonts/fonts.css">` w `apps/mobile/src/app.html`; motywy w `apps/mobile/src/lib/themes/themes.css` ustawiają `--font` (tekst) i `--font-display` (nagłówki); domyślnie `app.css`: `system-ui, …, sans-serif`.
- Żadna czcionka nie ma glifów japońskich (M PLUS Rounded 1c też jest tylko w latin). Dziś japoński tekst wyświetliłaby czcionka systemowa.
- APK 1.0.27: 36,5 MB. `minSdkVersion` 24 (Android 7).

| Motyw | `--font` / `--font-display` | Charakter |
|---|---|---|
| kawaii, ducks | Baloo 2 | zaokrąglona, gruba |
| manga | Barlow Condensed / Anton | wąska, plakatowa |
| pixel | Pixelify Sans | pikselowa |
| neon | Chakra Petch | techniczna, kanciasta |
| forest | Quicksand | zaokrąglona, lekka |
| magical | Fredoka | zaokrąglona |
| shoujo | Nunito Sans / Cormorant Garamond (kursywa) | miękka + ozdobna szeryfowa |
| notebook | Patrick Hand | odręczna |
| guild | Alegreya Sans / Cinzel | szeryfowa, „fantasy” |
| ink | Barlow / Kaushan Script | pędzelkowa w nagłówkach |
| retro90 | Rubik / Righteous | retro, zaokrąglona plakatowa |
| space | Exo 2 | futurystyczna |
| sport | Saira Condensed | wąska, sportowa |
| monsters | Nunito / Lilita One | zaokrąglona + gruba plakatowa |
| ghosts | Grandstander | zabawna, nieregularna |
| idols | Poppins | geometryczna |
| lanterns | M PLUS Rounded 1c | zaokrąglona japońska |
| waves | Alegreya | szeryfowa |
| detective | Courier Prime / Oswald | maszynowa + wąska |
| bento | Comfortaa | zaokrąglona geometryczna |
| capybara | Outfit | geometryczna |
| axolotl | Varela Round | zaokrąglona |
| comic | Nunito / Titan One | komiksowa, gruba |
| minimal | Inter | neutralna |

## 3. Kandydaci (wszystkie: Google Fonts, licencja sprawdzona w pliku licencji w `google/fonts` i w tabeli `name` czcionki)

Kolumny rozmiaru: woff2 na jedną grubość. „常用” = kana + ASCII + interpunkcja + 2136 kanji; „JIS 1+2” = pełny JIS X 0208 (6355 kanji) + 常用. 人名用 = 864 znaki (Unihan `kJinmeiyoKanji`); braki to prawie wyłącznie dawne formy znaków (旧字体, np. 德, 黃, 步).

| Czcionka | Licencja | Grubości | Kanji | Braki JIS 2 | Braki 人名用 | 常用 | JIS 1+2 | Uwagi |
|---|---|---|---|---|---|---|---|---|
| **Zen Maru Gothic** | OFL 1.1 | 5 (300–900) | 6682 | 0 | 87 | 0,46 MB | **1,43 MB** | Zaokrąglona, ciepła, równe kreski – czytelna w furiganie. Najlepiej pasuje do większości motywów. Brak 4 nowych form 常用 (剝塡頰𠮟) – zapas systemowy. |
| **BIZ UDPGothic** | OFL 1.1 | 2 (400, 700) | 9575 | 0 | **0** | 0,33 MB | **1,03 MB** | Morisawa, krój „universal design” (rozróżnialne kształty, projektowany pod czytelność w małych rozmiarach). Najbliższy Noto Sans, więc zapas systemowy najmniej razi. Mniej „dziecięcy”. Ma polskie litery. |
| Klee One | OFL 1.1 | 2 (400, 600) | 7917 | 0 | 3 | 0,62–0,65 MB | 1,84–1,97 MB | Kształt podręcznikowy (教科書体, pismo ołówkiem). Cienkie kreski – w furiganie słabsza; brak grubej odmiany. Dobra do motywu „notebook”. |
| Kiwi Maru | OFL 1.1 | 3 (300–500) | 6746 | 0 | 0 | 0,49 MB | 1,50 MB | Zaokrąglona z szeryfami, urocza; brak odmiany pogrubionej. |
| M PLUS Rounded 1c | OFL 1.1 | 7 | 4954 | **1447** | 129 | 0,41–0,44 MB | (0,87–0,97 MB, niepełna) | Niepełny JIS 2 – nie do treści użytkownika jako jedyna. |
| Kosugi Maru | Apache 2.0 | 1 | 6682 | 0 | 87 | 0,46 MB | 1,40 MB | Jedna grubość – pogrubienie sztuczne. Odpada. |
| DotGothic16 | OFL 1.1 | 1 | 6714 | 0 | 73 | 0,14 MB | **0,37 MB** | Pikselowa 16×16. Furigana 8 px będzie nieostra – w motywie pixel furiganę dać czcionką podstawową. |
| Dela Gothic One | OFL 1.1 | 1 | 7654 | 0 | 0 | 0,32 MB | **0,93 MB** | Bardzo gruba, plakatowa (manga/komiks). Tylko nagłówki. |
| RocknRoll One | OFL 1.1 | 1 | 6714 | 0 | 73 | 0,31 MB | 0,93 MB | Pop, zaokrąglona gruba. Alternatywa dla Dela. |
| Yusei Magic | OFL 1.1 | 1 | 6687 | 0 | 87 | 0,29 MB | 0,87 MB | Flamaster; brak ヷヸヹヺ. Tylko nagłówki. |
| Mochiy Pop One | OFL 1.1 | 1 | 12745 | 0 | 57 | 0,33 MB | 0,97 MB | Pop, pulchna. Tylko nagłówki. |
| Hachi Maru Pop | OFL 1.1 | 1 | 6682 | 0 | 87 | 0,63 MB | 1,91 MB | Dziewczęce pismo lat 80.; słabo czytelna dla uczących się. Odradzam. |
| Yomogi / Zen Kurenaido | OFL 1.1 | 1 | 6684 / 6682 | 0 | 87 | 0,54 / 0,44 MB | 1,55 / 1,32 MB | Odręczne, cienkie. Opcja dla „notebook”. |
| Yuji Syuku | OFL 1.1 | 1 | 6746 | 0 | 0 | 1,1 MB | 3,5 MB | Pędzel; brak znaku 〜 (używamy go). Za ciężka. Odpada. |
| Train One | OFL 1.1 | 1 | 2966 | 3390 | 298 | – | – | Tylko JIS 1. Odpada. |

Wszystkie mają pełną hiraganę i katakanę (poza rzadkimi ゕゖ / ヷ–ヺ w kilku). Litery łacińskie i cyfry nadal bierzemy z czcionek motywów (ich `unicode-range` obejmuje tylko łacinę), więc brak polskich liter w czcionkach japońskich nie szkodzi; do sprawdzenia w QA: wysokość cyfr obok kany w motywach wąskich i pikselowym.

Ile grubości: CSS używa wag 400–900, ale dla japońskiego wystarczą **dwie** – 500 (tekst; średnia waga lepiej trzyma furiganę) i 700 (nagłówki, przyciski), przypisane zakresami `font-weight` (np. 400–599 → Medium, 600–900 → Bold), żeby WebView nie robił sztucznego pogrubienia.

## 4. Warianty dostarczenia

| | (a) systemowa | (b) w paczce, pełna | (c) w paczce, przycięta | (d) pobierana na żądanie |
|---|---|---|---|---|
| Co | Noto Sans CJK JP z Androida | Zen Maru Gothic 500+700, JIS 1+2 | kana + 常用 + 人名用 + JIS 1 (ok. 4 tys. znaków) | jak (b), ale pobierana przy wyborze języka |
| Przyrost APK | **0 MB** | **+2,9 MB** (BIZ UDPGothic: +2,1 MB) | ≈ +1,4 MB (BIZ: ≈ +1,0 MB) | **0 MB** |
| Pobranie przez użytkownika ja | 0 | 0 | 0 | 2,9 MB jednorazowo |
| Pokrycie | pełne | JIS 1+2, reszta z systemu | JIS 1, reszta z systemu | jak (b) |
| Wygląd | neutralny, „systemowy” | dziecięcy, spójny | dziecięcy, czasem obcy znak w słowie | jak (b) po pobraniu, wcześniej jak (a) |
| Złożoność | znikoma | mała (krok builda) | mała (krok builda) | średnia (pobieranie, pamięć, wersje) |
| Koszt serwera | 0 | 0 | 0 | 0 (darmowe zasoby statyczne Workera) |

**(a) Systemowa.** Zalety: zero plików, pełne pokrycie, działa od razu. Wady: (1) Android 7–14 ma w AOSP tylko jedną grubość Noto Sans CJK (Regular) – pogrubienia są sztuczne i w furiganie się zlewają; dopiero nowsze wydania mają czcionkę zmienną 100–900; (2) wygląd neutralny, nie dziecięcy, i niezależny od motywu; (3) producenci (Samsung, Xiaomi) i użytkownik mogą podmienić czcionkę systemową – do sprawdzenia na urządzeniach; (4) bez `lang="ja"` Android wybiera chińskie kształty kanji (w `fonts.xml` rodzina zh-Hans stoi przed ja). Dla motywów szeryfowych rodzina `serif` daje za darmo Noto Serif CJK JP (mincho).

**(b) W paczce, pełna.** Najprostsze rozwiązanie „ładne”: brak serwera i pobierania, działa offline od pierwszego uruchomienia. Koszt: +2,9 MB (+8%) dla każdego użytkownika, także niejapońskiego; rośnie z każdym kolejnym pismem (chiński, koreański to podobne rozmiary).

**(c) W paczce, przycięta.** Zapas zadziała rzadko (znaki JIS 2 to ułamek procenta zwykłego tekstu; głównie rzadkie nazwiska i dawne formy), ale gdy zadziała, w zaokrąglonym słowie pojawi się kanciasty znak Noto – widoczne. Mniej razi z BIZ UDPGothic. Oszczędność wobec (b) to ok. 1,5 MB – przy (d) bez znaczenia.

**(d) Pobierana na żądanie.**
- Skąd: katalog zasobów statycznych Workera API (`apps/api/public`, już używany dla naklejek). Dokumentacja Cloudflare: żądania do zasobów statycznych są darmowe i nielimitowane, limit 25 MiB na plik i 20 000 plików – czcionki mieszczą się z dużym zapasem, R2 nie jest potrzebne. (Gdyby R2: plan darmowy to 10 GB, 10 mln odczytów miesięcznie, transfer bez opłat – też wystarcza.) Żadnych połączeń do stron trzecich.
- Przechowywanie – najprostsza pewna metoda: `fetch` → zapis w Cache API (lub IndexedDB) → `FontFace` z bufora → `document.fonts.add`. Bez nowych wtyczek. Przy starcie: jest w pamięci → załaduj; nie ma i jest sieć → pobierz po cichu. Alternatywa odporniejsza na czyszczenie: wtyczka `@capacitor/filesystem` (katalog danych aplikacji) – dodatkowa zależność, dziś niepotrzebna.
- Pułapki: system może wyczyścić pamięć WebView przy braku miejsca (skutek: wraca czcionka systemowa i pobieramy ponownie – samo się naprawia); przerwane pobieranie (zapisywać dopiero po całym pliku i zgodnej długości/sumie z manifestu); wersje (nazwa pliku ze skrótem treści + mały manifest w paczce, stare pliki usuwać po załadowaniu nowych; reguła z `_headers`: nigdy nie zmieniać treści pod tą samą nazwą); CORS (dopisać ścieżkę czcionek do `_headers`, jak `/builtin/*`).
- Zastępstwo: do czasu pobrania i bez sieci tekst rysuje czcionka systemowa, więc ekran „pobieram język” nie musi blokować aplikacji.
- Google Play: zasada „Device and Network Abuse” zabrania pobierania **kodu wykonywalnego** (dex, JAR, .so) spoza Google Play; czcionki i dane nie są kodem.
- Dzielenie na części (kana + 常用 od razu, reszta w tle): nie warto – 2,9 MB to kilka sekund, a jeden plik na grubość jest prostszy.
- Inne pisma: ten sam mechanizm obsłuży chiński i koreański. Dla cyrylicy (ukraiński) podzbiory mają po kilkanaście–kilkadziesiąt KB, więc prościej dołączyć je do paczki (w `gen-themes.mjs` dopuścić podzbiory cyrillic) – uwaga: dziś ich nie ma, ukraiński rysuje czcionka systemowa.
- Tłumaczenia (JSON, ja = 240 KB przed kompresją): zostawić w paczce – są małe, potrzebne przy pierwszym uruchomieniu bez sieci i muszą zgadzać się z wersją kodu.

## 5. Zasada podziału: czcionka podstawowa a ozdobna

- **Czcionka podstawowa (pełne pokrycie)** – `--font`: wszystko, co pokazuje tekst wpisany przez użytkownika (tytuły misji, nagrody, imiona, notatki, powody bonusów), wszystkie pola edycji, teksty rodzica, teksty prawne, furigana (`rt`).
- **Czcionka ozdobna** – tylko `--font-display`: nagłówki, duże przyciski i etykiety z naszych stałych tekstów.
- Kolejność rodzin zawsze: czcionka łacińska motywu → japońska ozdobna (jeśli jest) → japońska podstawowa → `system-ui, sans-serif`. Brakujący znak spada stopień niżej, więc imię w nagłówku też się wyświetli.
- Żadnych ręcznych list znaków: zakres przycięcia to stała norma (JIS X 0208 poziom 1+2 + 常用 + 人名用), generowana skryptem w buildzie – nowe teksty w kolejnych wydaniach niczego nie zmieniają.

## 6. Mapowanie motyw → czcionka japońska (wariant „ładniejszy”)

| Motywy | Tekst (`--font`) | Nagłówki (`--font-display`) |
|---|---|---|
| kawaii, ducks, forest, magical, ghosts, idols, lanterns, bento, capybara, axolotl, neon, space, minimal, notebook, detective | Zen Maru Gothic 500 | Zen Maru Gothic 700 |
| pixel | DotGothic16 (furigana: Zen Maru Gothic) | DotGothic16 |
| manga, comic, monsters, retro90, sport | Zen Maru Gothic 500 | Dela Gothic One |
| shoujo, guild, waves, ink | Zen Maru Gothic 500 | systemowa `serif` (Noto Serif CJK JP), 0 MB |

Możliwe rozszerzenie później: Klee One dla „notebook” (+1,8 MB pobrania, kształt podręcznikowy).

## 7. Rekomendacje

### Minimalna: wariant (a) – czcionka systemowa, 0 MB
`<html lang="ja">`, na końcu każdej listy rodzin `system-ui, sans-serif`, style ruby (`rt` 50%, `line-height` ≥ 1,8 w trybie furigany), `line-break: strict`. Dla japońskiego ograniczyć wagi do 400/700. To jest też obowiązkowy fundament wariantu (d). Ryzyko: sztuczne pogrubienie na Androidzie 7–14 i neutralny wygląd.

### Ładniejsza: (a) jako zapas + (d) Zen Maru Gothic 500 i 700 pobierana z językiem
- Pobranie z językiem: **2,9 MB** (2 pliki). Akcenty pobierane dopiero przy wyborze motywu: DotGothic16 **0,37 MB**, Dela Gothic One **0,93 MB**. Razem najwyżej **4,2 MB**, przyrost APK **0 MB**.
- Gdyby pobieranie okazało się za dużo pracy: te same 2 pliki w paczce (wariant b) to **+2,9 MB APK** i zero infrastruktury – uczciwa alternatywa na start.
- Jeśli ważniejsze jest pełne pokrycie imion i zgodność z zapasem niż zaokrąglony charakter: BIZ UDPGothic 400+700 (**2,1 MB**).

Zarys wdrożenia: (1) skrypt builda: `pyftsubset` z zakresem-normą → woff2, nazwa ze skrótem treści, manifest; pliki do `apps/api/public/fonts/` + wpis w `_headers`; (2) `@font-face`/`FontFace` z `unicode-range` dla zakresów japońskich (U+3000–30FF, U+4E00–9FFF, U+FF00–FFEF) i zakresami wag; `font-display: swap`; (3) zmienne `--font`/`--font-display` dla `:lang(ja)` według tabeli z sekcji 6; (4) plik licencji OFL i nota autorów każdej czcionki obok plików i w `LICENSE.txt` (czcionki nie zastrzegają nazwy, więc przycinanie nie wymaga jej zmiany); (5) QA wizualne trzech trybów pisma na Androidzie 8–10 i 15+, w tym furigana w rozmiarze ok. 8 px.

## 8. Ryzyka i sprawy otwarte

- Czytelności furigany nie sprawdzałem na urządzeniu – ocena z cech krojów; potrzebne zrzuty z telefonu.
- Zachowanie `system-ui` na telefonach Samsung/Xiaomi z podmienioną czcionką systemową – niezweryfikowane.
- 87 dawnych form 人名用 i 4 nowe formy 常用 (剝塡頰𠮟) w Zen Maru Gothic pójdą z czcionki systemowej – widoczne głównie w rzadkich imionach.
- Nie zweryfikowałem, które rodziny motywów mają cyrylicę w Google Fonts.

## 9. Źródła

- Pliki i licencje czcionek: https://github.com/google/fonts/tree/main/ofl (katalogi `zenmarugothic`, `bizudpgothic`, `kleeone`, `kiwimaru`, `mplusrounded1c`, `dotgothic16`, `delagothicone`, `rocknrollone`, `yuseimagic`, `mochiypopone`, `hachimarupop`, `yomogi`, `zenkurenaido`, `yujisyuku`, `trainone`) oraz https://github.com/google/fonts/tree/main/apache/kosugimaru
- SIL Open Font License 1.1: https://openfontlicense.org
- Czcionki systemowe Androida (`fonts.xml`, gałąź main oraz tagi android-14.0.0_r1 i android-10.0.0_r1): https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/data/fonts/fonts.xml
- Lista 人名用漢字 i 常用漢字: Unicode Unihan (`kJinmeiyoKanji`, `kJoyoKanji`): https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip
- Cloudflare, zasoby statyczne Workera (rozliczanie i limity): https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ , https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare R2, plan darmowy: https://developers.cloudflare.com/r2/pricing/
- Google Play, Device and Network Abuse: https://support.google.com/googleplay/android-developer/answer/9888379
- UD デジタル教科書体 (tło: kroje edukacyjne; płatna, nie do użycia): https://learn.microsoft.com/typography/font-list/ud-digi-kyokasho
