# 日本語 (ja) – karta języka

Status: **pilot (fala 4, po przeglądzie 18.12.2026)** – tłumaczenie, dwa przeglądy (naturalność, znaczenie) i końcowe ujednolicenie między plikami zakończone 2026-12-18. Sekcja „Ustalenia” jest wiążąca.

Japoński różni się od 15 dotychczasowych języków w trzech miejscach, które zmieniają **format pracy**: (1) pismo zależy od wieku czytelnika – teksty dziecka mają dwa zapisy (`text` i `kana`), (2) długość liczymy w szerokości, nie w znakach, (3) brak liczby mnogiej i odmiany – za to liczniki (助数詞). Najpierw przeczytaj sekcje „Pismo” i „Format dla tłumaczy”.

## Wariant i rynek
- **Jeden tekst dla Japonii** (karta sklepu ja-JP). Standardowy japoński (共通語), bez dialektu (関西弁 itp.) i bez slangu internetowego.
- Waluta jen – kwot unikać; w przykładach 10 zł ≈ **300円** (w tekście „300円”, kwota z Intl). Daty, liczby, dni tygodnia wyłącznie przez Intl (`ja-JP`).
- Mama/tata: do dziecka **ママ / パパ** (najczęstsze w rodzinach z dziećmi 5–12; お母さん/お父さん też naturalne, ale dłuższe). W tekstach o „rodzicu” ogólnie: patrz glosariusz `parent` (dziecko: **おうちの人**, rodzic/prawo: **保護者**).
- **Nazwa aplikacji (decyzja Pjotera 19.12.2026):** pod ikoną **「がんばりシール」** (7 znaków; „naklejka za staranie”), w sklepie **「がんばりシール｜ミッションとごほうび」** (18) (`names.md`; kolizje i kandydatury: `work/names-2026-12-19/`). Poprzednia nazwa 「できた！」 (18.12) kolidowała w Google Play JP; 「できた！」 zostaje tekstem dużego przycisku dziecka. Konwencja `{app_name}` – sekcja „Nazwa aplikacji w zdaniu”.

## Forma zwracania się (rejestr)
| who | Rejestr | Przykład |
|---|---|---|
| `child` | **ciepła forma zwykła (普通体)**, jak dobra gra/książka dla dzieci: 〜したよ！ 〜しよう！ 〜してね。 Bez keigo, bez です・ます, bez rozkaźnika 〜しろ/〜しなさい (brzmi jak beszt). Prośba = 〜してね / 〜しよう. | 「ミッションを えらぼう！」 / 「20ポイント ゲット！」 |
| `parent` | **です・ます**, uprzejmie i rzeczowo, bez przesadnego keigo (bez いただけますでしょうか, 〜させていただきます). Jak Google/Android JP. | 「ミッションを承認しました」 / 「このミッションを削除しますか？」 |
| `both` | jak `child` (czyta dziecko), albo bezosobowa etykieta rzeczownikowa. Nigdy です・ます w jednym zdaniu z formą zwykłą. | 「ネットに つながって いないよ」 / 「読み込み中…」 |
| `public` | **です・ます** (sklep, strony prawne, maile; Google JP pisze politykę prywatności w です・ます). W sklepie dozwolone 体言止め w hasłach („家族でミッション”). Prawo: precyzyjnie, terminy z APPI (Źródła). | 「広告はありません。」 |

- **Przyciski i akcje (rodzic):** forma rzeczownikowa lub słownikowa, bez ます: 「保存」「キャンセル」「削除」「追加」「承認する」 – standard Android/iOS JP. **Przyciski dziecka:** czasownik w formie słownikowej lub okrzyk: 「あける」「えらぶ」「できた！」.
- **Pytania potwierdzające (rodzic):** 「〜しますか？」 – bez kalki „Czy na pewno chcesz…” (本当に〜してもよろしいですか – tylko przy nieodwracalnych: usunięcie konta/rodziny).
- **Maile testerów do całej rodziny:** です・ます, ciepło (「ご家族みなさんで試していただき、ありがとうございます」 – tu jedyne miejsce na lekkie keigo).
- **Jak nie brzmieć jak tłumaczenie:** zaczynaj od tego, co japońska aplikacja by powiedziała w tej sytuacji, nie od zdania polskiego. Japoński skraca: pomija podmiot, zaimki i oczywiste dopełnienia; kończy zdanie partykułą emocji (よ／ね／な) zamiast przysłówków („naprawdę”, „bardzo”). Jedno krótkie zdanie > dwa przetłumaczone.

## Pismo (TWARDA REGUŁA)
Japońskie dzieci uczą się kanji stopniowo (80 znaków w 1. klasie … 1026 do końca 6. klasy – 学年別漢字配当表/教育漢字, MEXT 2020). Dlatego gry i aplikacje dla dzieci dają wybór pisma (np. seria Pokémon: 「ひらがな／漢字」 przy starcie; książki dla dzieci: kana z wakachigaki lub kanji z furiganą). Aplikacja obsługuje **trzy tryby pisma w profilu dziecka**; tłumacz pisze dwa zapisy, trzeci powstaje w kodzie.

| Tryb (profil dziecka) | Wiek orientacyjny | Skąd tekst |
|---|---|---|
| **かな** | ok. 5–8 lat | pole `kana` |
| **漢字＋ふりがな** | ok. 8–10 lat | pole `text` + furigana generowana w kodzie z pary `text`/`kana` |
| **漢字** | ok. 10+ i nastolatki | pole `text` |
| rodzic (`parent`, `public`) | dorośli | jedno pole `text`, zwykła ortografia |

### Wariant 漢字 (`text`) w wpisach `child` i `both`
- Zwykła ortografia, **ale wolno używać wyłącznie kanji z 教育漢字** (1026 znaków, klasy 1–6; lista: Wikisłownik „付録:教育漢字の一覧” – https://ja.wiktionary.org/wiki/付録:教育漢字の一覧, zgodna z 学年別漢字配当表 MEXT 2020). Skrypt sprawdza każdy kanji.
- Słowo z kanji spoza listy: **najpierw dobierz prostsze słowo** (削除 → けす; 選択 → えらぶ; 獲得 → ゲット／もらう). Jeśli nie ma prostszego – zapisz **całe słowo kaną** (盾 → たて, 褒美 → ほうび). Zapis mieszany (交ぜ書き, np. 「さく除」) zakazany, z wyjątkiem utrwalonych form: 「くり返し」, 「ごほうび」 (zawsze kaną), 「お知らせ」 oraz utrwalonych złożeń rodzimych (和語), w których część spoza 教育漢字 piszemy kaną także w zwykłej ortografii: 「かき氷」, 「雪だるま」, 「ほうき星」, 「歯みがき」, 「紙ふぶき」, 「花かんむり」 – zawsze w tej formie, nigdy całe kaną w `text`. Złożeń 漢語 (熟語) to nie dotyczy (「さく除」 ✗).
- **Bez spacji między frazami.** Ton nadal ciepły, ale nie dziecinny (bez ～でちゅ, bez nadmiaru ！！ i emotek; nastolatek musi to przeczytać bez wstydu).
- Katakana jak w zwykłym japońskim: wyrazy obce i utrwalone nazwy gier (ミッション, ポイント, シール, アバター). Nie zapisujemy katakaną słów rodzimych dla efektu.
- Liczby: cyfry arabskie półszerokie („3まい”, „20ポイント”), nigdy 三, 二十 (wyjątek: utarte słowa jak 一つ – i tak lepiej 1こ).

### Wariant かな (`kana`) w wpisach `child` i `both`
- **Hiragana + katakana, zero kanji.** Katakana tam, gdzie w zwykłym zapisie (ミッション, シール, ポイント); hiragana dla wszystkiego, co w `text` jest kanji.
- **Wakachigaki (分かち書き) – tak, zawsze** w tym wariancie: jedna zwykła spacja (U+0020) po każdej frazie (文節 = wyraz znaczący + przyklejone partykuły/końcówki): 「きょうの ミッションが おわったよ！」, 「シールを 3まい もらったよ」. Zasady:
  - bez spacji: przed znakami interpunkcyjnymi, na początku i końcu tekstu, wewnątrz wyrazu, między liczbą/zmienną a licznikiem („3まい”, „{count}こ”), między zmienną a partykułą („{name}の”), wewnątrz 「」 tuż po 「 i przed 」;
  - partykuły (は が を に で の と も へ から まで よ ね) zawsze przyklejone do poprzedniego wyrazu;
  - końcówki i czasowniki pomocnicze przyklejone do czasownika: „おわった”, „している”, „してね”, „もらったよ”, „あけよう” (bez rozdzielania „して いる”);
  - spacja U+0020, nigdy pełnej szerokości U+3000 (kod łamie wiersz na spacjach).
- **Liczniki kanji po liczbie (reguła od 19.12.2026; zastępuje wyjątek „日/分/人 zostają kanji” z 18.12):** dane odczytów są w `lang/ja-readings.json` (pole `notes` = instrukcja dla kodu). (1) Po **stałej cyfrze** `kana` pisze licznik wprost hiraganą: „15ふん”, „3にんに”, „1かい” – odczyt jest znany. (2) Po **zmiennej liczbowej** kanji licznika zostaje w OBU zapisach słowo w słowo („{count}日”, „{days}日”) – to jedyny dozwolony kanji w `kana`; kod przy wstawianiu liczby podmienia go według `ja-readings.json`. Dziś dotyczy to tylko 日 (czas trwania); 個/枚/件 mają w `kana` zwykłe こ/まい/けん. (3) Co widzi dziecko: tryb かな – odczyt regularny = cyfry + kana („11にち れんぞく”, „12がつ 19にち(ど)”), odczyt nieregularny (`special`: 1–10, 14, 20, 24 i każde …4 dla dni; ひとり/ふたり/よにん; しがつ/しちがつ/くがつ) = całe słowo hiraganą bez cyfry („なのか れんぞく”, „しがつ みっか”); nigdy „7にち” ani „7か”. Tryb 漢字＋ふりがな – regularny: ruby tylko nad kanji; nieregularny: jedna grupa ruby nad cyfrą i kanji (7日 → なのか). Daty, dni tygodnia i „今日/明日/昨日” z Intl dostają odczyty z tego samego pliku. (4) Nie pisać licznika kanji po ułamku „X／Y” (karta: postęp bez licznika) – `shield_meter.next`.

### Para `text` ↔ `kana` (TWARDA REGUŁA – z niej powstaje furigana)
- `kana` to **dokładnie to samo zdanie co `text`, słowo w słowo, z tymi samymi odczytami** – różni się tylko zapisem (kanji → kana) i spacjami wakachigaki. **Żadnych innych słów, innej kolejności, innej interpunkcji, innych partykuł.** Usuń spacje z `kana`, zamień kanji w `text` na ich odczyt – oba ciągi muszą być identyczne (skrypt to sprawdza).
- Jeśli słowo zapisane kaną byłoby niezrozumiałe (homofony: こうえん = park/wykład, きかい = maszyna/okazja), **zmień słowo w obu polach** na prostsze, a nie tylko w `kana`.
- Okurigana zgodnie z normą (送り仮名の付け方): 「送る」 → 「おくる」, nie 「送くる」.
- Wybieraj kanji, których odczyt jest jednoznaczny w kontekście (今日 = きょう, nie こんにち; 一日 – unikać, pisać 1日 z kontekstem).
- Tekst bez żadnego kanji – **pole `kana` pomijamy, gdy nie różniłoby się niczym** (jedna fraza: 「できた！」, 「ドラゴン」, 「ショップ」). Gdy tekst bez kanji ma kilka fraz, `kana` podajemy, bo różni się spacjami wakachigaki (「パックをあけよう！」 → kana 「パックを あけよう！」).

### Wpisy `parent` i `public`
- **Wyjątek: `task_icon.*`** (etykiety ikon w wybieraku rodzica) – mogą stać się domyślnym tytułem misji, który zobaczy dziecko, więc piszemy je jak wpisy dziecka: `text` tylko z 教育漢字 + `kana`. Skrypt traktuje te klucze jak `child`. Do etapu kodu: domyślny tytuł z ikony pokazywać dziecku w jego trybie pisma, dopóki rodzic nie wpisze własnego (własny tytuł to treść użytkownika – bez wariantów).
- Jeden zapis `text`, normalna ortografia dorosłych: **常用漢字** (2136 znaków). Spoza 常用 – kaną (例: 「ごほうび」 też u rodzica, bo 褒美 wygląda sztywno; 「おもちゃ」). Bez spacji między frazami. Bez furigany.

## Format dla tłumaczy
```json
// who: child / both
"child_today.empty_title": {"text": "今日のミッションはないよ", "kana": "きょうの ミッションは ないよ"}
"child_points.streak": {"plural": {"other": "{count}日連続"}, "kana": {"other": "{count}日 れんぞく"}}
"item.fluent-dragon": {"text": "ドラゴン"}                      // brak kanji → bez kana
// who: parent / public
"parent_today.approve_button": {"text": "承認する"}
"fmt.devices": {"plural": {"other": "{count}台のデバイス"}}
```
- Liczba mnoga: `Intl.PluralRules('ja')` zwraca tylko **`other`** – każdy wpis z `plural` dostaje jedną formę `other` (w `plural` i, jeśli trzeba, w `kana`). Kategorie one/few/many = błąd.
- `note` jak w innych językach (pytania do redaktora, prośba o podniesienie `max`).

## Typografia
- **Cudzysłowy:** 「…」; wewnątrz 『…』. Cytowane przyciski i nazwy ekranów zawsze w 「」: 「できた！」をおしてね / 「設定」で変更できます. Tytuły dzieł/albumów w zdaniu: 『…』. Nigdy "…" ani „…”.
- **Interpunkcja pełnej szerokości:** 、 。 ！ ？ ： （ ） 〜 ・ – nigdy , . ! ? ( ) w tekście japońskim. Po ！ lub ？ w środku tekstu (gdy dalej jest zdanie) – w zapisie `text` spacja pełnej szerokości U+3000 (「やったね！　20ポイントゲット！」), w zapisie `kana` zwykła spacja U+0020 jak przy wakachigaki (「やったね！ 20ポイント ゲット！」). Skrypt ujednolica to przy scalaniu (`i18n_tools.py merge`), tłumacz nie musi pilnować. Na końcu tekstu – nic. 。 nie stawiamy po ！？, w przyciskach, zakładkach, etykietach, nagłówkach i krótkich toastach.
- **Cyfry i litery łacińskie półszerokie** (`3`, `QR`, `Google`), nigdy pełnej szerokości （３, ＱＲ）. Skrót punktów **「pt」** półszeroki, bez kropki i bez spacji: 「50pt」 (jak 楽天ポイント, dポイント).
- **Spacje:** brak spacji między japońskim a cyframi, zmiennymi i łaciną: 「{name}が{points}ポイントゲット」, 「QRコード」, 「6けたのコード」. Wyjątki: oficjalna pisownia marek („Google Play”, „Google アカウント” – tak pisze Google JP) oraz wakachigaki w `kana`.
- **〜** (U+301C) dla zakresów i „od”: 「2〜4日」, 「月曜〜金曜」. Nie ~ (U+007E), nie ～ (U+FF5E). Długa samogłoska ー (U+30FC) to nie myślnik.
- **・** (U+30FB) rozdziela pozycje list i złożenia katakanowe: 「シール・アバター・フレーム」. Myślnik (półpauza) w zdaniu nie jest japoński – używaj 、 ： albo （ ）. W tytule sklepu bez myślnika.
- **Wielokropek:** 「…」 (U+2026) w UI („読み込み中…”); w prozie public 「……」. Nigdy 「・・・」 ani „...”.
- **Bez kursywy, bez wersalików, bez pogrubień w tekście.** Nacisk – słowem lub 「」. Łacińskie skróty małymi lub zgodnie z marką.
- **Nawiasy:** （ ）pełnej szerokości także wokół cyfr: 「すべて表示（12）」.
- Dwukropek po etykiecie pełnej szerokości: 「フレーム：ドラゴン」, 「送信者：{parent}」.
- Mail: temat z 【】 zamiast []: 「【{app_name}】パスワード再設定のコード」.

## Zmienne
- **Partykuły po zmiennych są bezpieczne** – japoński nie odmienia imion ani rzeczowników, a partykuła nie zależy od brzmienia imienia: 「{name}が」「{name}の」「{name}に」「{reward}をもらったよ」.
- **Żadnych sufiksów grzecznościowych przy zmiennych** (ani さん, ani ちゃん/くん) – ani dla dziecka, ani dla dorosłego. Powody: (1) くん/ちゃん są płciowe; (2) rodzice wpisują imiona już z sufiksem lub jako rolę („ゆうちゃん”, „ママ”, „おばあちゃん”) – kod dałby 「ママさん」, 「ゆうちゃんちゃん」; (3) w obrębie rodziny o własnym dziecku mówi się bez grzeczności. Do dziecka: 「おかえり、{name}！」; do rodzica o dziecku: 「{name}がミッションをクリアしました」; o dorosłym: 「送信者：{parent}」, 「{parent}が承認したよ」.
- Imię japońskie: zwykle tylko imię lub przezwisko; kolejność nazwisko–imię to sprawa użytkownika – nie składamy imienia z nazwiskiem w tekście.
- `{family_name}`: nie dopisywać 家 (użytkownik może wpisać „田中家”) – 「家族：{family_name}」.
- `{app_name}`: sekcja niżej. Listy imion – Intl.ListFormat (ja: 「A、B、C」).
- Ten sam rodzaj zmiennej, ta sama pozycja w obu wariantach (`text` i `kana`).

### Liczniki (助数詞) przy liczbach i `{count}`
Licznik stoi zaraz po liczbie, bez spacji. W `kana` licznik hiraganą; wyjątek: 日 po ZMIENNEJ zostaje kanji w obu zapisach (kod podmienia odczyt według `ja-readings.json` – sekcja Pismo).

| Rzecz w aplikacji | `text` (漢字, dziecko i rodzic) | `kana` | Uwaga |
|---|---|---|---|
| punkty | {count}ポイント / ciasno: {count}pt | {count}ポイント | pt tylko gdy `max` wymusza |
| naklejki | {count}枚 | {count}まい | 枚 = 6. klasa |
| misje | {count}個 (rodzic), dziecko też 個 | {count}こ | nie 件 (biurowe) w tekstach dziecka; rodzic: 「{count}件の承認待ち」 OK |
| nagrody, awatary, ramki, paczki | {count}個 | {count}こ | 「パック 2こ」 |
| dni (seria, okres) | {count}日 | {count}日 | po zmiennej kanji zostaje – odczyt z `ja-readings.json` (なのか / 11にち) |
| tygodnie | {count}週間 | {count}しゅうかん | |
| razy/powtórzenia | {count}回 | {count}かい | |
| minuty | {count}分 | po stałej cyfrze: 15ふん / 1ぷん | po zmiennej (dziś brak): jak 日, dane w `ja-readings.json` (`byLastDigit`) |
| osoby, dzieci | {count}人 | po stałej cyfrze: 3にん, ひとり, ふたり | po zmiennej (dziś brak): jak 日 |
| urządzenia | {count}台 | {count}だい | zwykle tylko rodzic |
| strony albumu | {page}ページ | {page}ページ | 「{total}ページ中{page}ページ」 / dziecko: 「{page}／{total}」 |
| postęp „X z Y” | {done}／{total} | {done}／{total} | ／ pełnej szerokości; krótko i bez licznika |
| wiek | {count}歳 (rodzic) | {count}さい | 歳 poza 教育漢字 → dziecko kaną |

Szyk: „シールを3枚もらった” / „3枚のシール” – oba naturalne; w etykietach „シール 3枚” nie (spacja) → „シール×3” tylko w ciasnych chipach.

## Płeć
- Japoński nie ma rodzaju gramatycznego – **przełącznik Zrobiłem/Zrobiłam zbędny** (ukryć dla ja). Oba klucze → 「できた！」.
- Unikać zaimków 1. osoby ぼく/わたし/おれ (płciowe) w tekstach dziecka – zdanie bez podmiotu.
- Pochwały bez płci: 「すごい！」「やったね！」「がんばったね！」.

## Długość (`max`) – reguła dla skryptu
`max` w źródle liczy znaki łacińskie, a znak pełnej szerokości zajmuje ok. 2× tyle miejsca. Dlatego liczymy **szerokość W** i wymagamy **W ≤ max / 2**:
- znak pełnej szerokości (Unicode East Asian Width = F lub W: kana, kanji, 、。！？「」（）：・〜ー, U+3000) = **1,0**;
- każdy inny znak (cyfry, łacina, spacja U+0020, „pt”, „…”) = **0,5** (uwaga: ／ U+FF0F jest pełnej szerokości = 1,0);
- **zmienna `{…}`** liczona jako typowa wartość: liczbowe (`count, points, total, done, owned, page, cost, days, bonus, balance`…) = **1,5** (3 cyfry); `{time}` = 2,5 („18:30”); `{version}` = 3,0 („1.0.27”); inne (imiona, tytuły) = **4,0** (8 znaków łacińskich – w źródle nie występują w wpisach z `max`);
- reguła dotyczy **obu wariantów** – `kana` (dłuższy, ze spacjami) zwykle decyduje;
- furigana nie zmienia szerokości (dodaje wysokość – patrz „Do etapu kodu”).

Przykłady: zakładka (max 10 → W ≤ 5): 「ミッション」 5,0 ✓, 「プロフィール」 6,0 ✗ → 「マイページ」 5,0; cena (max 8 → W ≤ 4): 「{points}pt」 = 1,5 + 1,0 = 2,5 ✓, 「{points}ポイント」 = 5,5 ✗; przycisk dziecka (max 12 → W ≤ 6): 「できた！」 4,0 ✓; dzień tygodnia (max 3 → W ≤ 1,5): 「月」 ✓.
Uzasadnienie: proste, jednoznaczne, zgodne z rzeczywistą szerokością renderowania (glif CJK ≈ 1 em, średni glif łaciński ≈ 0,5–0,6 em); proponowana reguła max/2 nie wymagała zmiany – dookreśliłem tylko zmienne i spacje. Przekroczenie = przeformułuj (krótsze słowo, 体言止め, pt), nie skracaj sztucznie.

## Nazwa aplikacji w zdaniu (`{app_name}`) – nazwa 「がんばりシール」 od 19.12.2026
Nazwa **「がんばりシール」** jest też zwykłym japońskim słowem (naklejka-nagroda z がんばり表), a シール to termin aplikacji (naklejki, シール帳, シールパック):
- W zdaniu **zawsze z rzeczownikiem アプリ i w 「」**: 「{app_name}」アプリ – „「がんばりシール」アプリへようこそ！”, „「{app_name}」アプリは無料です”. Bez アプリ nazwa czyta się jak zwykła naklejka, nie jak aplikacja.
- Nie stawiaj nazwy obok シール ani がんばる w tym samym zdaniu składowym (nie: 「がんばりシール」アプリでシールを…); o naklejkach pisz w osobnym zdaniu lub punkcie.
- Przycisk dziecka zostaje 「できた！」 i nie jest już nazwą aplikacji; w pobliżu nazwy cytujemy go z rzeczownikiem: 「できた！」ボタン / 「できた！」をおしてね.
- Nazwa jest w całości kaną – w trybie かな, 漢字＋ふりがな i 漢字 wygląda tak samo; to jeden wyraz złożony, **bez spacji wakachigaki w środku** (nigdy 「がんばり シール」): kana 「「がんばりシール」アプリへ ようこそ！」. Klucz `app.name` nie ma pola `kana`.
- Temat maila: 「【{app_name}】…」 (nawias 【】 zamiast 「」). Tytuł strony: 「{title}｜{app_name}」.
- Tytuł w sklepie: nazwa + 「｜」 (lub spacja pełnej szerokości) + fraza **bez シール i bez がんば…** (nazwa już je zawiera).

## Typowe kalki (z polskiego/angielskiego) → lepiej
| Kalka | Lepiej |
|---|---|
| あなたは〜 / あなたの〜 (ty/twój przy każdym zdaniu) | bez zaimka: 「ポイントが たまったよ」; jeśli trzeba: 「じぶんの」, u rodzica nic lub 「お子さまの」 |
| 彼/彼女 (on/ona o dziecku) | imię lub nic: 「{name}が〜」 |
| zbędny podmiot („私はミッションを完了しました”) | 「できた！」 / 「クリア！」 |
| 「タスク」「リワード」「ストリーク」「ステッカー」「ブースター」 | 「ミッション」「ごほうび」「れんぞく（記録）」「シール」「パック」 |
| 「成功しました」 (successfully) | 「保存しました」 / dziecko: 「できたね！」 |
| 「エラーが発生しました」 w tekście dziecka | 「うまく いかなかったよ。もう一回 やってみてね」 |
| 「本当に削除してもよろしいですか？」 dla zwykłych akcji | 「このミッションを削除しますか？」 |
| 「〜してください」 do dziecka | 「〜してね」「〜しよう！」 |
| 「完了」「タスク完了」 na przycisku dziecka | 「できた！」 |
| 「ポイントを集める」 (zbierać punkty – kalka „zbierać”) | 「ポイントをためる」 („odkładać, zbierać na koncie”); シール – 「集める」 OK (kolekcja) |
| 「チェックする」 (odhaczyć) | dziecko: 「できた！をおす」; rodzic: 「完了にする」 |
| strona bierna („〜によって承認されました”) | czynnie: 「{parent}が承認しました」 / 「承認済み」 |
| rzeczowniki odczasownikowe w zdaniach („アカウントの削除の実行”) | 「アカウントを削除する」 |
| 「ようこそ、{name}さん」 (sufiks) | 「{name}、ようこそ！」 / 「おかえり、{name}！」 |
| 「クリックする」 na telefonie | 「タップする」 (rodzic), 「おす」 (dziecko) |
| 「家族名」 / 「名字」 dla „nazwa rodziny” | 「家族の名前」 |
| 「メニュー」 dla listy szablonów | 「ミッション」 (zakładka), szablon = 「テンプレート」 |
| zdrobnienia z pl („sklepik”, „ikonka”) | 「ショップ」「アイコン」 – ciepło daje よ/ね, nie zdrobnienie |
| nadmiar katakany z angielskiego („セッティング”, „デリート”, „コンプリート”) | słowa rodzime/utrwalone: 「設定」「削除」「クリア」 |
| 「ブタの貯金箱を壊す」 | 「貯金箱を わる」 |
| pytanie przed kontekstem (kalka z pl: „Ile punktów? To zadanie ma {points}.”) | najpierw informacja, potem pytanie: 「このミッションは{points}ポイントです。何ポイントにしますか？」 |
| 〜することで (kalka „robiąc X”) | 〜すると; w regulaminach 「〜すると、…とみなされます」 |
| 〜を行うようになります (sztywne, tłumaczeniowe) | zwykła forma 〜します／〜を行います, wyliczenie przez ・: 「今後は{name}が、家族の設定の変更・大人の管理・メンバーの削除を行います」 |
| 実行中 (brzmi jak proces programu) | 進行中 (seria/powtarzanie misji) |
| 入力してください：{x} | 「{x}」を入力してください (treść do wpisania w 「」) |
| przyciski rodzica w czasie przeszłym (渡した) | forma akcji: 渡し済みにする; stan: 渡し済み |
| 担当 (brzmi jak 係・当番 – przydział pracy) | 対象の子ども |
| 本当に w znaczeniu „prawdziwy” („本当にページがめくれる” – kalka real page-turning) | opisz efekt: 「ページをめくって楽しめる」; 本当に tylko „naprawdę?” przy nieodwracalnych potwierdzeniach |
| 連続記録が続く (tautologia) | 「毎日続けると…」 / 連続記録がのびる |
| できちゃった (dorośli: できちゃった婚) | できたよ / できたよっ！ |
| idiomy i obce odniesienia kulturowe w nazwach naklejek (ハムサ, 緑の指 = green fingers) | nazwij to, co znaczy/widać: 「まよけの手」, 「花をさかせる力」 |
| homofony w zapisie kana (気の玉 → きのたま = 木の玉) | zmień słowo w obu polach: 「エネルギー玉」 / 「エネルギーだま」 |
| wakachigaki przy の: „あめのひの まど” | の przykleja się do poprzedniego wyrazu, spacja po każdej frazie: 「あめの ひの まど」 (あめのひ to nie jeden wyraz) |

## Słowa zakazane (STYLE §2)
Nigdy w tekstach aplikacji i sklepu: **家事** (prace domowe), **雑用**, **義務** (wyjątek prawny niżej), **仕事 / おしごと** (praca), **宿題 / しゅくだい** (praca domowa ze szkoły), **用事**, **当番** (dyżur, np. お風呂当番), **ノルマ**, **任務**, **課題**, **タスク**, **手伝わせる**, **〜しなさい**. Anglicyzmy: **ステッカー, ストリーク, ブースター, リワード**. Zaimek **あなた/貴方/君** (zbędny i chłodny). **ガチャ** (paczki naklejek – skojarzenie z płatnym losowaniem/loot box; zawsze パック).
- Kana warianty (かじ, ざつよう, ぎむ, しゅくだい, しごと, ようじ, とうばん) – regex łapie te istotne; 「かじ」 nie jest w regexie (火事/舵 – fałszywe alarmy), recenzent sprawdza ręcznie.
- **Wyjątek prawny:** 「法的義務」 / 「法令上の義務」 (art. 6 ust. 1 lit. c RODO; APPI) w polityce prywatności – regex przepuszcza.
- Regexy: `work/ja/glossary-ja.json` → `forbidden`.

### おてつだい (お手伝い) – rozstrzygnięcie
**Wolno, ale nie jako termin.** お手伝い w Japonii jest pozytywne (dziecko „pomaga”, z własnej woli – nie „obowiązek”) i jest głównym słowem, którym rodzice szukają takich aplikacji (konkurencja ma je w tytułach, razem z 家事 – my nie). Role:
- **Sklep/strona/ASO (public): tak**, opisowo i obok ミッション: 「おてつだいや朝のしたくを、楽しいミッションに。」 – nie w tytule sklepu.
- **Nazwy szablonów misji (task_icon itp.): niepotrzebne** – nazywamy czynność („テーブルのじゅんび”, „おもちゃの かたづけ”), nie kategorię.
- **UI aplikacji: nie** jako nazwa misji, zakładki ani w komunikatach („おてつだいを完了” ✗ → „ミッション クリア” ✓). Wyjątek: podziękowanie rodzica wpisane przez użytkownika – treść użytkownika, nie tłumaczymy.
- Nigdy w formie nakazu („お手伝いしなさい”, „手伝わせる”).

## Ustalenia
- **task / mission = 「ミッション」** (oba; jak it „missione”). Dzieci znają z gier, brzmi jak zabawa, nie praca; bez kanji – identyczne we wszystkich trybach. Wykonanie = 「クリア」 („ミッション クリア！”), dla rodzica 「完了」 dopuszczalne w statusach.
- **done_button = 「できた！」** (4,0 / max 12): najbardziej naturalny okrzyk japońskiego dziecka po zrobieniu czegoś samemu; bez płci, bez kanji. W motywach z max 14 dopuszczalne 「できたよ！」 (5,0). Instrukcje cytują 「できた！」.
- Zatwierdź = **承認** (przycisk 「承認する」, stan 「承認済み」); zalicz po terminie = **受け付ける** (przycisk 「受け付ける」, „{points}ptで受け付ける”) – celowo inne słowo. Dziecko widzi po prostu 「OK！」/「OKが出たよ！」 (承認 = 6. klasa i brzmi urzędowo).
- Odrzuć/do poprawki = **やり直し** (przycisk rodzica 「やり直し」, stan 「やり直し」); dziecko: 「もう一回 やってみよう！」. Nigdy 却下, 拒否, ダメ, 不合格, 差し戻し.
- Seria dni = **連続記録** / krótko 「{count}日連続」 (jak Duolingo JP); tarcza = **たて** (kaną we wszystkich trybach dziecka; u rodzica 盾) – **nie シールド** (myli się z シール); powtarzanie misji = **繰り返し** (rodzic), dziecko 「くり返し」/「くりかえし」 – nigdy 連続.
- Do dziecka o dorosłych: **おうちの人** (standard japońskich materiałów szkolnych, bez płci i roli), 「ママかパパ」 gdy chodzi o rodzica; rodzic/prawo: 保護者, 大人.
- Przycisk powitalny dziecka („Mam kod od rodzica”, max 24 → W ≤ 12): **「おうちの人のコード」** (text: 「おうちの人のコード」 9,0; kana: 「おうちの ひとの コード」 11,0 ✓) – do potwierdzenia w przeglądzie.
- Zakładki dziecka (W ≤ 5): 今日/きょう, 今週/こんしゅう, ポイント, ショップ, マイページ. Rodzica: 今日, 今週, ミッション, 子ども, ごほうび, 設定.
- Link wsparcia (Buy Me a Coffee): **「開発者にコーヒーをおごる」** – do potwierdzenia (idiom おごる = postawić komuś).
- Kod: 「6けたのコード」 (dziecko; 桁 poza 教育漢字), 「6桁のコード」 (rodzic), 「QRコード」.
- Dwa domy: 「ママのおうち／パパのおうち」 w aplikacji; w sklepie 「2つの家で暮らす家族にも」.
- Katalog: nazwy naklejek – japońskie nazwy zwierząt/potraw katakaną zgodnie z normą (ペンギン, アヒル); nazwy japońskich potraw (おでん, おにぎり) **bez glosy** – to rodzime słowa; gry słów zastępować japońskimi (dajare). Ramki: 「フレーム：…」. Rzadkość: ノーマル／レア／レジェンド.
- Duplikaty naklejek: 「ダブり」 (język dzieci zbierających karty) – jeśli tekst o tym mówi.

### Ostateczne formy (ujednolicenie 18.12.2026) – cytaty muszą się zgadzać co do znaku
Teksty, które wymieniają przycisk, zakładkę, sekcję lub ekran, cytują go w 「」 dokładnie w tym brzmieniu (w `kana` – zapis z kolumny kana; przyciski rodzica cytowane w tekście dziecka – kaną, np. 「せってい」→「こどもを ついか」).

| Element (klucz) | `text` | `kana` / uwaga |
|---|---|---|
| przycisk dziecka `done_button`, `done_label.*`, `task_card.done_default` | できた！ | (bez kana) |
| powrót do rodzica `parent_return.button` (+ cytat w `parent_settings.switch_info`, tytuł okna `unlock.android_title` – ten sam tekst pl) | おうちの人にかわる | おうちの ひとに かわる (jak przy telefonie: 「ママにかわるね」) |
| `welcome.kid_button` | おうちの人のコード | おうちの ひとの コード |
| `welcome.second_parent_button` | 2人目の保護者：コードで参加 | rodzic |
| `parent_settings.transfer_admin`, `transfer_admin_button` | 管理者の役割を渡す | czasownik w opisach: 管理者の役割を渡す／渡された (nie 譲る, 引き継ぐ) |
| `parent_settings.switch_to_child` | 子どものアカウントに切り替え | |
| `parent_settings.add_child` / `add_adult_button` / `add_device_button` | 子どもを追加 / 保護者を追加 / デバイスをもう1台追加 | w tekście dziecka: こどもを ついか / デバイスを もう 1だい ついか |
| `parent_settings.section_adults` / `section_account` | 保護者 / アカウント | |
| `parent_settings.delete_account` / `delete_family` | アカウントを削除 / 家族を削除 | |
| `parent_task_edit.assign_again_button` | もう一度出す | |
| zakładki rodzica `parent_layout.tab_*` | 今日・今週・ミッション・子ども・ごほうび・設定 | w zdaniu zawsze 「設定」 |
| zakładki dziecka `child_layout.tab_*` | 今日・今週・ポイント・ショップ・マイページ | きょう・こんしゅう; w zdaniu 「ショップ」で / 「マイページ」で |
| `support.label` | 開発者にコーヒーをおごる | |
| `update.ready_hint` (systemowe przyciski Androida) | 「インストール」（または「更新」） | 「こうしん」; 更 = wyjątek w skrypcie |

| Termin | Rodzic (`text`) | Dziecko (`text` / `kana`) |
|---|---|---|
| zlecić misję | 出す (ミッションを出す, もう一度出す, 出していません) | – |
| do sprawdzenia / zatwierdzone / do poprawki | 承認待ち / 承認済み / やり直し (też `state_badge.*`) | OKまち / OKが出たよ / もう一回やってみよう |
| wydanie nagrody | 渡す; sekcja お渡し待ち; przycisk 渡し済みにする; stan 渡し済み | もらうのを待っている |
| godziny ciszy | 通知オフの時間 (także polityka prywatności) | – |
| cel skarbonki | 目標 | 目標 / もくひょう; **ゴール tylko w `piggy_tile.choose_goal` (max 20) i `piggy_tile.choose_new_goal` (max 24)** – もくひょう z › się nie mieści |
| tarcza | 盾 | たて (wszystkie tryby) |
| śmieci | ゴミ (katakana) | ゴミ |
| ładowanie (`both`) | – | ロード中… / ロードちゅう… (読み込み: 込 spoza 教育漢字) |
| telefon | スマホ (UI, sklep, maile testerów); スマートフォン tylko w polityce prywatności | スマホ |
| wymiana na nagrodę | 交換 | こうかん (też w `text` – 換 spoza 教育漢字) |
| błędy dziecka | – | 「〜たしかめてね」, 「うまくいかなかったよ」, ponów: 「もう一回やってみてね」; przycisk ponowienia 「もう一回ためす」 (`update.retry`, `webview.retry`) |
| nazwy motywów | `theme.*.title` = nazwa albumu `album.*` / paczki `pack.*` dla tego samego słowa pl; ramki `item.frame-*` = 「フレーム：」 + nazwa albumu albo jej skrót, gdy kana się nie mieści (宇宙ぼうけん, ステージアイドル, お弁当カフェ, ウーパールーパー, シンプル, 90年代レトロ) | |

## Przykłady z aplikacji (dobre)
- 「できた！」 (duży przycisk dziecka)
- child – text: 「今日のミッションはないよ。ゆっくりしてね！」 / kana: 「きょうの ミッションは ないよ。ゆっくり してね！」
- child – text: 「ネットにつながっていないよ。「できた！」はこのスマホに残して、あとで送るね。」 / kana: 「ネットに つながっていないよ。「できた！」は この スマホに のこして、あとで おくるね。」
- child – text: 「たてが連続記録を守ったよ！」 / kana: 「たてが れんぞく きろくを まもったよ！」
- child – text: 「パックをあけよう！」 (brak kanji → bez `kana`, ale wakachigaki: kana 「パックを あけよう！」 – podać)
- child – plural other: 「{count}日連続」 / kana 「{count}日 れんぞく」
- parent: 「{name}がミッションをクリアしました」 / 「承認する」 / 「やり直し」 / 「{points}ptで受け付ける」 / 「このミッションを削除しますか？」
- public (sklep): 「家族のミッションをクリアして、子どもがポイントとシールを集め、ごほうびを選べるアプリです。広告はありません。」

## Źródła prawne (dla arbitra)
Japonia **nie jest w UE – RODO nie jest tu prawem krajowym**. Polityka prywatności aplikacji nadal wynika z polskiego oryginału (organ wiodący UODO, decisions.md); po japońsku terminy bierzemy z:
- **個人情報の保護に関する法律 (APPI, ustawa nr 57 z 2003 r.)** – oficjalny tekst e-Gov 法令検索: https://laws.e-gov.go.jp/law/415AC0000000057 (identyfikator 415AC0000000057 potwierdzony na stronie PPC).
- **個人情報保護委員会 (PPC)** – organ ochrony danych: https://www.ppc.go.jp/ ; ustawy i wytyczne: https://www.ppc.go.jp/personalinfo/legal/ (ガイドライン（通則編）, Q&A: https://www.ppc.go.jp/personalinfo/faq/APPI_QA/ – m.in. kiedy potrzebna zgoda 法定代理人 dla dziecka: wg Q&A zwykle dzieci poniżej ok. 12–15 lat; sprawdzić aktualny numer pytania i trwającą nowelizację dot. danych dzieci przed publikacją).
- **Japońskie tłumaczenie RODO (仮日本語訳) publikowane przez PPC:** strona https://www.ppc.go.jp/enforcement/infoprovision/EU/ → 条文: https://www.ppc.go.jp/files/pdf/gdpr-provisions-ja.pdf , 前文: https://www.ppc.go.jp/files/pdf/gdpr-preface-ja.pdf – do terminów RODO (管理者, 処理者, データ主体, 同意, 法的義務, 正当な利益, 監督機関).
- **Google Play – ファミリー ポリシー (JA):** https://support.google.com/googleplay/android-developer/answer/9893335?hl=ja ; **ユーザーデータ** (アカウント削除要件): https://support.google.com/googleplay/android-developer/answer/10144311?hl=ja
- **Google プライバシー ポリシー (JA):** https://policies.google.com/privacy?hl=ja (個人情報, 削除, 同意, データ管理者, 保持; dzieci: お子様).

Terminy (w tekstach public i parent):
| pl | ja | Uwaga |
|---|---|---|
| dane osobowe | 個人情報 (APPI) / 個人データ (gdy baza danych) | w zwykłym tekście 個人情報 |
| administrator danych | 個人情報取扱事業者 (APPI) / 管理者 (RODO-PPC) | w polityce: „個人情報の管理者” + nazwa |
| podmiot procesujący | 処理者 / 委託先 | 委託先 = podwykonawca w APPI |
| osoba, której dane dotyczą | 本人 (APPI) / データ主体 (RODO) | |
| rodzic/opiekun prawny | 保護者; prawnie 法定代理人 | |
| zgoda | 同意 | 「保護者の同意」 |
| usunięcie | 削除 (UI, Google); APPI: 消去／利用停止 | w UI zawsze 削除 |
| cel przetwarzania | 利用目的 | |
| przekazanie osobom trzecim | 第三者提供 | |
| przekazanie za granicę | 外国にある第三者への提供 (APPI art. 28) | serwery poza Japonią – polityka musi to wymienić, jeśli pl to obiecuje |
| okres przechowywania | 保存期間 / 保持 | |
| dostęp, sprostowanie | 開示, 訂正 | |
| obowiązek prawny | 法的義務 | wyjątek od regexu |
| organ nadzorczy | 監督機関; JP: 個人情報保護委員会 | |

## Do etapu kodu
- **Tryb pisma w profilu dziecka** (かな / 漢字＋ふりがな / 漢字), wybierany na ekranie startowym profilu dziecka (wzorem gier: trzy duże przykłady 「きょうの ミッション」 / 今日(きょう)のミッション z ruby / 「今日のミッション」); domyślnie zaznaczony **漢字＋ふりがな** (czytelny dla każdego, kto zna kanę; starszy wybierze 漢字, młodszy かな). Zmiana w ustawieniach dziecka i rodzica. Teksty `parent`/`public` zawsze standardowe. Wpisy `both` widziane na ekranie rodzica – wariant `text` bez furigany.
- **Furigana generowana automatycznie, nie przez tłumaczy:** z pary `text` + `kana` (kana bez spacji) – algorytm dopasowania: odcinki kana w `text` są kotwicami w `kana`, odcinki kanji dostają odczyt pomiędzy kotwicami (ruby na cały złożony wyraz, 熟語ルビ, gdy nie da się rozdzielić). Kontrola: odczyt z analizatora morfologicznego (kuromoji / kuroshiro, odpowiednik MeCab w JS) porównany z `kana`; rozbieżności → lista do ręcznego przejrzenia przez redaktora. Wygenerowane ruby zapisywać w buildzie (statycznie), nie w runtime – zero kosztu i działa offline. (19.12.2026) Ruby dla liczników po liczbach i dla dat/dni tygodnia/dni względnych z Intl – według `lang/ja-readings.json` (pole `notes`).
- Render: `<ruby>今日<rt>きょう</rt></ruby>`, `rt { font-size: 50% }`, `ruby-position: over`; w trybie furigany **line-height ≥ 1,8** i sprawdzić wysokość przycisków/chipów (ruby dodaje wysokość, szerokość tylko gdy odczyt jest > 2× dłuższy niż kanji – rzadkie). QA wizualne osobno dla trzech trybów.
- Skrypt kontroli: szerokość W (sekcja Długość) dla `text` i `kana`; kanji `child`/`both` ⊂ 教育漢字; kanji w `kana`: tylko licznik z `ja-readings.json` bezpośrednio po zmiennej (dziś 日); po stałej cyfrze – kana (`COUNTER_KANJI` w `scripts/i18n_tools.py` zmienione 19.12.2026); `kana` bez spacji == `text` po zamianie kanji na odczyt (przez kuroshiro, z listą wyjątków); `parent`/`public` ⊂ 常用漢字; brak znaków ASCII ! ? , . ( ) w tekście japońskim; plural tylko `other`.
- **Czcionka CJK:** obecne pliki w `apps/mobile/static/fonts` mają tylko podzbiory latin/latin-ext – brak glifów japońskich. Badanie czcionek (18.12.2026): `work/ja/fonts-proposal.md`. Wnioski: użytkownicy sami wpisują tytuły misji, nagrody i imiona, więc czcionka musi mieć pełne japońskie pokrycie – **nie przycinamy do znaków z tłumaczeń**. M PLUS Rounded 1c NIE ma pełnego pokrycia (brak ok. 1450 kanji JIS poziomu 2 i 129 znaków imiennych) – odpada jako czcionka treści. Zapas zawsze: czcionka systemowa (`system-ui`, pełne pokrycie, 0 MB). Wariant ładniejszy: **Zen Maru Gothic** 500 + 700 (OFL, komplet JIS 1+2, ok. 2,9 MB) (rozważane pobieranie na żądanie przy wyborze języka – odrzucone jako zbędna komplikacja przy tym rozmiarze). Czcionki ozdobne motywów (DotGothic16, Dela Gothic One) tylko dla naszych stałych tekstów i nagłówków, nigdy dla treści użytkownika. **Decyzja Pjotera 18.12.2026: bez pobierania – Zen Maru Gothic 500 + 700 z pełnym pokryciem dołączamy do paczki (+ok. 2,9 MB APK), czcionka systemowa jako zapas.** Czcionki ozdobne motywów – później. **`<html lang="ja">`** obowiązkowo – inaczej Android może pokazać kanji w kształtach chińskich (Han unification).
- **Łamanie wierszy:** `line-break: strict` (kinsoku: bez ゃ ッ ー 。 、 na początku wiersza); tryb かな: `word-break: keep-all` – łamanie tylko na spacjach wakachigaki; tryby z kanji: `word-break: auto-phrase` (Chromium 119+, WebView Android) z fallbackiem BudouX (Google, Apache-2.0) wstawiającym `<wbr>`. `overflow-wrap: anywhere` tylko dla łaciny (e-maile, URL).
- **Daty i liczby przez Intl** `ja-JP`: „12月18日（金）” (`month: 'long', day: 'numeric', weekday: 'short'`), godziny 24h „18:30”; separator tysięcy przecinek „1,000”. Dni tygodnia skrótem: 月火水木金土日 (z Intl).
- Imię i nazwisko: nie składać w kodzie; brak odmiany – zero logiki parentAccusative dla ja; sufiksów nie doklejać (sekcja Zmienne).
- Przełącznik Zrobiłem/Zrobiłam ukryć dla ja. Wykrywanie Mama/Tata → 「ママ」「パパ」.
- Słowo wypisu w mailach testerów: akceptować 「配信停止」 i 「停止」.
- Launcher: 「がんばりシール」 = 7 znaków pełnej szerokości – ponad limit ok. 6, launcher może uciąć „…” albo złamać na 2 wiersze (Pjoter 19.12.2026: nie przeszkadza). Poprzednio 「できた！」 (4).
- **Separatory list i dni:** w ja 「、」 (zdania, listy imion przez Intl.ListFormat) i 「・」 (etykiety, chipy) zamiast „, ” i „ · ” – dotyczy `core.recurrence_*` (lista dni tygodnia), `{extras}` i wszystkich podpisów sklejanych w kodzie (meta wierszy, `parent_rewards.request_meta`, `pack_meta`, `built_in_suffix`).
- **Strona awaryjna WebView** (static) – wyświetlana zanim jest profil dziecka: używać zapisu `text` (bez furigany i bez kana).
- **relativeDay, daty i dni tygodnia z Intl (19.12.2026):** w trybach かな i 漢字＋ふりがな kod stosuje `lang/ja-readings.json` (tabele `month`, `dayOfMonth`, `weekdayLong`, `weekdayShort`, `relative`, `counters`; instrukcja w `notes`): きょう／あした／きのう／おととい／あさって, „12がつ 19にち(ど)”, „しがつ みっか”. Wcześniejsze „daty Intl zostają” – nieaktualne.
- **Domyślny tytuł misji z `task_icon.*`** pokazywać dziecku w jego trybie pisma (para `text`/`kana`), dopóki rodzic nie wpisze własnego.
- **Przełącznik Zrobiłem/Zrobiłam** ukryty dla ja (`done_label.m` = `done_label.f` = 「できた！」).
- **`child_points.streak_days_in_row` (19.12.2026):** w ja etykieta pod liczbą to teraz 「連続」/「れんぞく」 (bez 日), a DUŻY element ma pokazywać wynik `fmt.days(count)` w trybie pisma dziecka: 「7日」 / 「なのか」 / ruby nad „7日”; „11日” → „11にち”. Bez tej zmiany w kodzie tryb 漢字 pokaże „7 / 連続” (zrozumiałe, ale bez 日). Inne języki bez zmian.
- **Opis sklepu (ja):** nagłówki sekcji w 【】 (【子ども向け】), punkty listy 「・」, bez emoji i bez wersalików – konwencja Google Play JP; nie zamieniać na „• ”.

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Tytuły ekranów z przyciskiem języka w nagłówku: W ≤ 9 w `text` i w `kana` (max 18 w źródle). 体言止め zamiast zachęty: 「家族に参加」/「かぞくに さんか」, 「おうちを追加」/「おうちを ついか」.
- Atrybucja utworu zależnego (Creative Commons): 「…を改変」/「…を かいへん」 – słowo z japońskiego deed CC (リミックスしたり、改変したり); oficjalne 翻案 odpada (翻 spoza 教育漢字), 「…のリミックス」 czyta się jak remiks zrobiony przez pierwowzór (arbiter).

## Ustalenia 19.12.2026 – teksty wokół nazwy 「がんばりシール」 (arbiter)
- **Grafika paczki** (`pack_stage.brand_title` / `brand_tagline`): nazwa dużym pismem, pod nią 「家族ミッション」/「かぞくミッション」 – układ „marka duża, seria mała” jak na japońskich paczkach naklejek i kart. Na opakowaniu nie piszemy „bonus” ani „nagroda za misję” (ボーナスパック, ミッションパック): ta sama grafika owija naklejki z misji, paczki za serię i zakupy w sklepie; 「ミッションパック」 czyta się jak „paczka misji”.
- **Powiadomienie o naklejkach** (`notify.approved_body_new_sticker`): 「シールが届いたよ！」 („przyszły naklejki”) – prawdziwe także wtedy, gdy dziecko dostało tylko nieotwartą paczkę za serię; nigdy 「シール帳に入った」 (nieprawda przed otwarciem paczki). Pod nagłówkiem systemowym z nazwą nie piszemy 「新しいシールをもらった」 (czyta się jak kategoria naklejek).
- **Tytuł i treść jednego powiadomienia nie powtarzają tej samej frazy** (było: もう一回やって… dwa razy); treść różnicujemy w stronę polskiego źródła.
- **Krótki opis w sklepie:** powtórzenie słów tytułu (シール, ごほうび) w zdaniu z czasownikiem jest w Google Play JP zwyczajne i zostaje; opis sam wymienia wszystko, co obiecuje źródło (misje, punkty, naklejki, nagrody, brak reklam) – シール w tytule jest tylko częścią nazwy.
- Ekrany dziecka (powitanie, sklep z zakładką 「シール」, „O aplikacji”): nazwa czyta się jako marka, bez zmian.
