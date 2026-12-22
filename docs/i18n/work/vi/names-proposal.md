# Nazwa aplikacji po wietnamsku – propozycja (fala 5)

Status: **propozycja działu, do zatwierdzenia przez Pjotera** – NIE wpisana do `names.md`. Na czas fali tłumacze piszą w zdaniach `{app_name}`; `app.name` i `store.title` tłumaczą rekomendowaną kandydaturą z notatką „do zatwierdzenia”.

Ograniczenia: tytuł Google Play ≤ 30 znaków (Play liczy znaki NFC); pod ikoną launcher mieści ok. 10–11 znaków łacińskich (da „Udfordringer”, 12, ucinane na Pixelu do „Udfordrin…”). Wzorce: okrzyk dziecka = nazwa (sv „Fixat!”, nb „Klarte det!”, it „Fatto!”, fr „Ça y est !”) albo „misje” (de/es/pt/nl/uk). Nazwa nie może zawierać słów zakazanych (karta `lang/vi.md`: „việc nhà” itd.).

## Kandydatury

### 1. „Xong rồi!” – REKOMENDACJA
- Pod ikoną: **„Xong rồi!”** – 9 znaków.
- Tytuł w sklepie: **„Xong rồi! Nhiệm vụ & hình dán”** – 29 znaków (≤ 30). Zapas: „Xong rồi! Nhiệm vụ cho bé” (25; „cho bé” to częste słowa wyszukiwania rodziców, ale „bé” brzmi młodziej niż 5–12).
- Tłumaczenie zwrotne: „Gotowe!/Zrobione!” – „Gotowe! Misje i naklejki”.
- Za: dokładnie to, co wietnamskie dziecko woła po skończeniu czegoś („Mẹ ơi, con xong rồi!”); ten sam tekst co duży przycisk dziecka (`done_button` w glosariuszu) – wzorzec sv/nb/it/fr; bez zaimka i bez płci; krótkie pod ikoną; tytuł sklepu niesie oba terminy glosariusza (nhiệm vụ, hình dán).
- Przeciw: zwykła fraza potoczna – słaba odróżnialność i znak towarowy trudny do zarejestrowania (dla nas i dla innych); „Thôi xong rồi!” znaczy potocznie „no to po nas” – samo „Xong rồi!” przy ikonie i w tytule czyta się jednak jako „gotowe”; w zdaniu lepiej „ứng dụng {app_name}”, żeby nazwa nie czytała się jak okrzyk (karta, sekcja Zmienne).

### 2. „Làm được rồi!”
- Pod ikoną: „Làm được rồi!” – 13 znaków (ryzyko ucięcia w launcherze: „Làm được r…”).
- Tytuł: „Làm được rồi! Nhiệm vụ & quà” – 28.
- Tłumaczenie zwrotne: „Udało mi się!” – dokładny odpowiednik en „I did it!”, ja 「できた！」.
- Za: duma z samodzielności, bez płci; ciepłe.
- Przeciw: długie pod ikoną; inny tekst niż przycisk „Xong rồi!” (przycisk musi być krótki – max 14); „quà” w tytule to nie termin glosariusza (pełne „phần thưởng” nie mieści się).

### 3. „Nhiệm vụ nhí”
- Pod ikoną: „Nhiệm vụ nhí” – 12 znaków (ryzyko ucięcia).
- Tytuł: „Nhiệm vụ nhí – Hình dán & quà” – 29.
- Tłumaczenie zwrotne: „Małe misje / misje dla dzieciaków” („nhí” jak w „ca sĩ nhí”, „thám tử nhí” – „mały, dziecięcy”).
- Za: wzorzec de/es/uk („misje”) z odróżniającym słowem; termin glosariusza w nazwie.
- Przeciw: „nhí” brzmi trochę młodziej (przedszkole/podstawówka) – 11–12-latek może się zżymać; nazwa = termin + przymiotnik, w zdaniach `{app_name}` zlewa się ze słowem „nhiệm vụ” (problem jak fi „Tehtävät”).

### 4. „Giỏi quá!”
- Pod ikoną: „Giỏi quá!” – 9. Tytuł: „Giỏi quá! Nhiệm vụ gia đình” – 27.
- Tłumaczenie zwrotne: „Brawo! / Super ci poszło!” – pochwała.
- Za: krótkie, ciepłe, bez płci.
- Przeciw: to głos dorosłego *do* dziecka, nie okrzyk dziecka – zrywa wzorzec nazwa = przycisk (jak odrzucone ja 「やったね！」); „Giỏi …” to popularny przedrostek aplikacji edukacyjnych („Giỏi Tiếng Trung”, „Treebii: Giỏi Tiếng Anh”) – czyta się jak nauka, nie zabawa.

### 5. „Nhiệm vụ” (odrzucona)
- Pod ikoną 8, tytuł „Nhiệm vụ gia đình” 17.
- **Kolizja:** w Google Play VN istnieje „Nhiệm vụ: danh sách công việc” (com.tasks.android, Pocket Brilliance Limited – lista zadań) – ta sama nazwa pod ikoną w kategorii produktywność; poza tym słowo całkowicie generyczne (jak cs „Úkoly” = Google Tasks).

## Sprawdzenie kolizji (22.12.2026)

### Google Play, sklep Wietnam
Metoda: strona wyszukiwania `https://play.google.com/store/search?q=<fraza>&c=apps&gl=VN&hl=vi` pobrana bez logowania (curl), tytuły i id aplikacji z wyników (ok. 30 na frazę). Wyszukiwarka Play jest semantyczna – wyniki dla krótkich fraz to głównie popularne gry, więc „brak” znaczy: brak aplikacji o tej nazwie w pierwszych ~30 wynikach.
| Fraza | Wynik |
|---|---|
| „Xong rồi”, „Xong rồi! nhiệm vụ” | **brak** aplikacji o tej nazwie (wyniki: gry, Zalo, czytniki komiksów) |
| „Làm được rồi” | **brak** (YouTube Kids, Todoist, Zalo…) |
| „Giỏi quá” | brak dokładnej nazwy; aplikacje z „Giỏi” w nazwie: „Giỏi Tiếng Trung”, „Tiếng Trung Giỏi”, „Treebii: Giỏi Tiếng Anh” (edukacja) |
| „Nhiệm vụ nhí” | brak (wyniki: oferty pracy, listy zadań) |
| „nhiệm vụ cho bé” | **„Nhiệm vụ: danh sách công việc”** (com.tasks.android) – kolizja kandydatury 5; obok: „PointUp: Việc nhà cho gia đình”, „NeatKid: Tạo thói quen trẻ”, „LittleWins: Thói quen bé”, „Kids ToDo List” |
| „Nhiệm vụ gia đình” | brak tej nazwy; nisza: „NeatKid”, „Minute Mission: việc nhà bé”, „DoMore: Kids Chores & Rewards”, „ChoreReward: Family Habits”, „FamilyQuest” |
| „app việc nhà cho bé tích điểm”, „hình dán phần thưởng cho bé” | konkurencja (nie kolizje): „Reward Stickers: Chore Chart” (famisma), „Child Reward: Chores & Rewards”, „Chores Tracker and Allowance”; „Heo Đất” – kilka aplikacji finansowych (dlatego „heo đất” nie w nazwie) |
Obserwacja dla sklepu: konkurencja w VN używa w tytułach „việc nhà” (słowo zakazane u nas) i „thói quen” (nawyki) – my nie; ASO opiera się na „nhiệm vụ”, „hình dán”, „phần thưởng”, „cho bé”.

### Znaki towarowe – TMview (obejmuje urząd wietnamski IP Viet Nam)
Metoda: https://www.tmdn.org/tmview/ (wszystkie urzędy, „Zawiera”), w przeglądarce.
- „xong rồi” – 5 wyników, wszystkie Wietnam, znaki słowno-graficzne China Resources Snow Breweries (klasy 32/33, piwo; fraza w opisie elementów graficznych) – **brak w klasach 9/41/42**.
- „làm được rồi” – **0 wyników**.
- „nhiệm vụ nhí” – 28 wyników wyszukiwania przybliżonego (słowa „nhiệm”, „trách nhiệm” w nazwach firm i hasłach, różne klasy) – na pierwszej stronie nic o tej nazwie.
- „giỏi quá” – **nie sprawdzono** (TMview przestał odpowiadać – strona wyników zawisła na ładowaniu).
- WIPO Global Brand Database – nie sprawdzano (TMview zawiera dane IP Viet Nam).

## Rekomendacja
**1. „Xong rồi!” / „Xong rồi! Nhiệm vụ & hình dán”** – trzyma wzorzec okrzyk dziecka = nazwa = przycisk, jest wolna w Google Play VN i bez kolizji w TMview w klasach oprogramowania. Przed publikacją: ręcznie sprawdzić Google Play VN w aplikacji Sklep na telefonie z regionem VN (wyniki w przeglądarce bywają inne) i „giỏi quá” w TMview, jeśli wybrana byłaby kandydatura 4. Zapas: 2. „Làm được rồi!” (dłuższa pod ikoną).
