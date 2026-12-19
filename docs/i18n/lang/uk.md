# Ukraiński (uk) – karta języka

Status: **stable** (fala 1, 15.12.2026).

## Wariant i rynek
- Jeden tekst dla wszystkich: Ukraina i diaspora (Polska, Czechy, Niemcy itd.). Norma: **Український правопис 2019** (np. „проєкт”, „Європа” w nowej pisowni tam, gdzie dotyczy).
- Język literacki, bez **rusycyzmów i surżyka** – to tak twarda zasada jak zakaz kalek z polskiego. Gdy słowo „brzmi jak rosyjskie”, szukamy rdzennie ukraińskiego (наліпка, скарбничка, бали, поспіль). Recenzenci traktują rusycyzm jak błąd, nie jak kwestię gustu.
- Rodzice: **мама / тато** (wołacz: мамо / тату), nigdy „папа”, „батя”. Neutralnie: „мама чи тато”, „дорослі”.
- Nazwa aplikacji: pod ikoną **«Місії»**, w sklepie **«Сімейні місії»** (names.md). `{app_name}` = Місії.

## Forma zwracania się
- do dziecka: **ти** (mała litera), krótko, ciepło, tryb rozkazujący OK („Відкрий пакунок!”).
- do rodzica: **ви** (mała litera, liczba mnoga grzecznościowa; czasowniki w 2. os. l.mn.: „Додайте місію”, „Ви можете…”). Uzasadnienie: w ukraińskich interfejsach (Google, Android, Diia, większość sklepów i aplikacji usługowych) standardem jest „ви”; „ти” do dorosłego (styl monobanku) to świadomy wybór marki, w aplikacji rodzinnej dla rodziców 30–45 lat brzmiałby poufale. Wielkie „Ви” tylko w listach osobistych – w UI nie.
- `who: both` i `who: public`: neutralnie (bezosobowo, „Можна…”, rzeczowniki) albo „ви”; jeśli tekst czyta głównie dziecko – „ти”.
- Polskie „Ciebie/Twoja” pisane wielką literą → w uk zawsze mała („твоя серія”).

## Typografia
- Cudzysłowy: **«…»**, wewnętrzne „…”. Nigdy "…" proste.
- Myślnik: **—** ze spacjami po obu stronach („Ні — спробуй ще раз”); w zakresach liczb półpauza bez spacji (2–4).
- Apostrof: **’ (U+2019)** konsekwentnie („м’яч”, „сім’я”, „обов’язково”). Nie mieszać z ' (ASCII) ani ʼ (U+02BC).
- Bez spacji przed „! ? : ;”. Wielokropek „…” jednym znakiem.
- Przyciski, zakładki, tytuły ekranów: **wielka tylko pierwsza litera** („Додати місію”, nigdy „Додати Місію”). Title Case nie istnieje w ukraińskim.
- Przyciski: bezokolicznik dla akcji rodzica i systemu („Зберегти”, „Підтвердити”, „Скасувати”) – standard Android/iOS uk; tryb rozkazujący 2. os. l.poj. w przyciskach dziecka, gdy to zachęta („Відкрий!”).
- Daty, godziny, liczby: wyłącznie przez Intl (uk); separator tysięcy to spacja, ułamek z przecinkiem.

## Liczba mnoga
- Intl.PluralRules('uk'): **one, few, many, other** – wszystkie cztery obowiązkowe.
  - one: 1, 21, 31… → „{count} бал”, „{count} день”
  - few: 2–4, 22–24… → „{count} бали”, „{count} дні”
  - many: 0, 5–20, 25–30… → „{count} балів”, „{count} днів”
  - other: ułamki (1,5) → „{count} бала”, „{count} дня”
- Skrót punktów: najlepiej pełne słowo z odmianą; przy ciasnym `max` – „бал.”.
- Rzeczownik po liczbie zgadza się też w przymiotniku („2 нові наліпки”, „5 нових наліпок”).

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Зробив!” bez zaimka (pl „Zrobiłem!” ma osobę w końcówce) | „Я зробив! / Я зробила!” |
| „затвердити” (zatwierdzić – brzmi urzędowo: plan, budżet) | „підтвердити” |
| „пачка” (paczka – w uk papierosy, masło) | „пакунок” |
| „рідка наліпка” (rzadka – w uk „rідкий” = płynny!) | „рідкісна наліпка” |
| „мотив” (motyw graficzny) | „тема” |
| „фамілія” / „назва фамілії” (rodzina) | „родина”, „назва родини” (фамілія = nazwisko) |
| „зібрати бали” w każdym zdaniu (zebrać punkty) | „заробити бали”, „отримати бали” |
| „відхачити” / dosłowne „odhaczyć” | „позначити як виконане” |
| „підряд” (z rzędu; w uk też „umowa o dzieło”) | „поспіль” („7 днів поспіль”) |
| „розбити” bez dopełnienia | „розбити скарбничку” |
| „батько” jako ogólny „rodzic” (батько = ojciec!) | „дорослий”, „мама чи тато”, „батьки”, prawnie „один із батьків” |
| polskie zdrobnienia („sklepik”, „naklejeczka”) | „крамниця”, „наліпка” (zdrobnienia tylko, gdy po ukraińsku naturalne) |
| szyk polski z czasownikiem na końcu | szyk ukraiński: podmiot – orzeczenie – dopełnienie |
| „Zaliczone!” jako „Зараховане!” | „Зараховано!” (forma nieosobowa na -но/-то) |

## Rusycyzmy i surżyk (unikać – twardo)
| Źle | Dobrze |
|---|---|
| наклейка | наліпка |
| копилка / копілка | скарбничка |
| очки (punkty) | бали |
| магазинчик, лавка (sklep) | крамниця |
| ребьонок, родитель | дитина, батьки |
| приймати участь | брати участь |
| на протязі дня | протягом дня |
| слідуючий | наступний |
| співпадати | збігатися |
| являтися (być) | бути, є |
| вірно (= poprawnie) | правильно |
| получити | отримати |
| заказати | замовити |
| самий кращий | найкращий |
| по закінченню | після закінчення |
| вибачаюсь | вибачте / перепрошую |
| у випадку якщо | якщо |

## Słowa zakazane
обов’язок / обов’язки, домашні справи, хатня робота, хатні справи, домашня робота, допомога по господарству, домашнє завдання (homework). „Завдання” nie jest główną nazwą – główny termin to **місія** (spójne z nazwą aplikacji). Regexy: `work/uk/glossary-uk.json` → `forbidden` (zawierają też najczęstsze rusycyzmy).

## Ustalenia
- „Zatwierdź” = **Підтвердити**; „Zalicz” (po terminie) = **Зарахувати** – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Повернути** (łagodnie, nie „Відхилити”).
- Seria dni (streak) = **серія**; powtarzanie zadania (schedule) = **розклад** – nigdy „серія” dla powtarzania.
- „Zrobiłem/Zrobiłam” = „Я зробив! / Я зробила!” – w uk przełącznik rodzaju POTRZEBNY (inaczej niż en); bez znanego rodzaju: „Готово!”.
- „dorosły” w tekstach do dziecka: „дорослі”, „хтось із дорослих” (uk nie ma rozróżnienia adult/grown-up).
- Przycisk powitalny dziecka „Mam kod od rodzica” – propozycja: „У мене є код від дорослих” albo „Маю код від мами чи тата” (do decyzji przy tłumaczeniu, z `max`); instrukcje cytują dokładnie wybrane brzmienie.
- Przymiotniki rzadkości zgadzają się rodzajem: наліпка звичайна/рідкісна/легендарна (ż.), аватар звичайний/рідкісний (m.), рамка (ż.).
- Przykład kwot: 10 zł ≈ 100 грн (w tekstach sklepu raczej bez waluty).

## Ustalenia z przeglądu (15.12.2026)
- Przycisk powitalny dziecka: «Маю код від дорослих» (≤24); instrukcje cytują dokładnie ten tekst.
- Zakładka ustawień: «Параметри» (max 10); nazwy zakładek w tekstach zawsze w cudzysłowie «…».
- Konto: «акаунт»; aplikacja: «застосунок».
- Bez strony biernej z „ким” («Виконано братом» → «Виконав брат»); imiesłowy na -ючий → -учий/-ючий ukraińskie («летюча», «падуча»).
- „й” nie w znaczeniu „też” – pisać «також».
- Liczba w skrócie: «дн.», «бал.» (gdy brak liczby mnogiej w źródle).
- Nazwy dwuznaczne w katalogu tłumaczyć według albumu (mandarynka: owoc vs kaczka; czubatka: kaczka vs kura); uwaga na fałszywych przyjaciół («Хамса» = sardela → «Рука Фатіми»; «мех» = futro).
- Nazwy kojarzone z Rosją: neutralne («Ляльки-вкладанки» zamiast «матрьошка»); folklor wspólny (Жар-птиця, хатка на курячих ніжках) zostaje.
- Przykład kwot: 10 zł ≈ 100 грн.
- Do etapu kodu: wołacz imienia w «Привіт, {name}!»; regexy Я зробив/Я зробила i Мама/Тато; słowo rezygnacji z maili testerów «відписатися».

## Przykłady z aplikacji (dobre)
- „Сімейні місії: діти заробляють бали, збирають наліпки й обирають нагороди. Без реклами.” (sklep)
- „Немає інтернету. «Я зробив!» збережеться на цьому телефоні й надішлеться пізніше.”
- „Щит урятував твою серію! 🛡️”
- „Із запізненням, але того ж дня. Якщо зарахувати, серія не перерветься.”

## Źródła prawne
- RODO: EUR-Lex nie ma wersji ukraińskiej (uk nie jest językiem UE). Oficjalny przekład rządowy: https://www.kmu.gov.ua/storage/app/media/uploaded-files/es-2016679.pdf (lustro z tekstem równoległym: https://gdpr-text.com/uk). Terminologia: «Загальний регламент про захист даних», «персональні дані», «суб’єкт даних», «контролер», «розпорядник».
- Prawo ukraińskie: Закон України «Про захист персональних даних» – https://zakon.rada.gov.ua/laws/show/2297-17
- Organ ochrony danych (Ukraina): Уповноважений Верховної Ради України з прав людини (Омбудсман) – https://ombudsman.gov.ua
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en.
- Google Play – zasady dla rodzin (uk): https://support.google.com/googleplay/android-developer/answer/9893335?hl=uk
- Język interfejsu: Закон України «Про забезпечення функціонування української мови як державної» (art. 27 – interfejs oprogramowania po ukraińsku) – https://zakon.rada.gov.ua/laws/show/2704-19

## Ustalenia 19.12.2026 – krótsze tytuły i etykiety
- Tytuły ekranów z przyciskiem języka w nagłówku (logowanie, rejestracja, dołączanie): **najwyżej 16 znaków** – cyrylica jest szeroka (`max` 18 w źródle liczy łacinkę). Dziś: «Вхід для батьків», «Ще один дорослий», «Приєднайся», «Ще один дім».
- Plakietki stanu misji: «Пізніше» / «До виконання» / «До перевірки» / «Прострочено» / «Виконано» – stany oczekujące „До + dopełniacz”, zakończone forma na -но; cel ≤ 12 znaków. «Треба виконати» wycofane (za szerokie – zawijało tytuł misji).
- Atrybucja utworu zależnego (Creative Commons): «адаптація …» (termin z ukraińskiego tekstu CC BY 4.0).
