# Tiếng Việt (vi) – karta języka

Status: **pilot (fala 5, fundament 22.12.2026)** – przed tłumaczeniem; sekcje „Forma zwracania się” i „Ustalenia” są wiążące dla wszystkich partii pisanych równolegle. Po przeglądach redaktor dopisuje ustalenia z przeglądu.

Wietnamski różni się od dotychczasowych języków łacińskich w trzech sprawach: (1) **zaimki** – nie ma neutralnego „ty”; każdy zaimek mówi, kim jest mówiący wobec słuchacza (wiek, płeć, pokrewieństwo) – dlatego karta ustala jeden system dla całej aplikacji; (2) **brak odmiany** – ani przypadków, ani rodzaju, ani liczby mnogiej (`Intl.PluralRules('vi')` = tylko `other`); (3) **znaki diakrytyczne tonów** – tekst zawsze w NFC, a czcionki motywów muszą mieć podzbiór `vietnamese`.

## Wariant i rynek
- **Standard ogólnokrajowy** (tiếng Việt phổ thông, pisownia jak w podręcznikach i u Google/Android vi), jeden tekst dla całego Wietnamu i diaspory. Rynek: Wietnam; karta sklepu Google Play **`vi`**. Bez słów i partykuł regionalnych (Południe: „nha”, „nè”, „hen”, „tui”, „má” jako ogólne „mama”; Północ: „tớ”, „ấy” jako zaimek, „nhá”) – w treści użytkownika są oczywiście dozwolone.
- **Pisownia:** pełne znaki diakrytyczne zawsze (nigdy „khong dau” – tekst bez tonów to błąd, nie skrót). Unicode **NFC** (znaki złożone: „ộ” = U+1ED9, nie „o” + U+0302 + U+0323) – długość `max` i wyszukiwanie liczą znaki NFC; tłumacz i recenzent piszą zwykłą klawiaturą (Telex/VNI daje NFC), nie kopiują z PDF.
- **Miejsce znaku tonu – styl tradycyjny, jak Android/Google vi:** „hòa”, „khỏe”, „thủy”, „Hủy” (nie „hoà”, „khoẻ”, „thuỷ”). Słowa chińsko-wietnamskie z **y**: „kỹ”, „lý”, „mỹ”, „quý” (nie „kĩ”, „lí”). Recenzent nie zmienia tego dla gustu; poprawia tylko niespójność.
- Rodzice w tekstach dziecka: **„bố mẹ”** (norma podręczników i telewizji ogólnokrajowej; Południe mówi częściej „ba mẹ”, ale rozumie i czyta „bố mẹ” bez zgrzytu). Nie mieszać: nigdy „ba mẹ”, „cha mẹ” (urzędowe – tylko w tekstach prawnych), „má”. Pojedynczo: „mẹ”, „bố”. Dwa domy: „nhà mẹ / nhà bố”.
- Waluta: kwot unikać; w przykładach 10 zł ≈ **70.000 ₫** (zapis z Intl: `70.000 ₫`). Nigdy skrótu „đ” dla punktów (= đồng).
- **Nazwa aplikacji:** ZATWIERDZONA 22.12.2026 (names.md): „Xong rồi!” / „Xong rồi! Nhiệm vụ & hình dán”. Propozycja działu w `work/vi/names-proposal.md` (rekomendacja: pod ikoną **„Xong rồi!”**, w sklepie **„Xong rồi! Nhiệm vụ & hình dán”**). Na czas fali w zdaniach zawsze `{app_name}`; `app.name` i `store.title` tłumacz wpisuje rekomendowaną kandydaturą z `note`: „do zatwierdzenia (names-proposal.md)”.

## Forma zwracania się (TWARDA REGUŁA – zaimki)
Aplikacja to **głos studia**, nie rodzica, nie nauczyciela i nie starszego rodzeństwa. W wietnamskim każdy zaimek ustawia relację rodzinną („con” = mówi rodzic, „em” = mówi nauczyciel/starsze rodzeństwo, „cháu” = mówi dziadek/obcy dorosły, „bé” = mówi dorosły do malucha). Dlatego:

| who | Do kogo | Zaimek 2. os. | Przykład |
|---|---|---|---|
| `child` | dziecko 5–12 | **„bạn”** (tylko gdy naprawdę potrzebny; najczęściej zdanie bez zaimka) | „Chọn một nhiệm vụ nhé!” / „Bạn có 20 điểm rồi!” |
| `parent` | rodzic | **„bạn”** (gdy potrzebny; częściej bezosobowo); dziecko rodzica = **„con”** („con bạn”, „điện thoại của con”, „Thêm con”) | „Thêm nhiệm vụ cho con” / „Bạn có chắc muốn xóa gia đình?” |
| `both` | oboje | bez zaimka; jeśli trzeba – „bạn” | „Không có kết nối mạng” |
| `public` | sklep, prawo, maile | „bạn” (sklep, maile); prawo: „bạn” + terminy ustawy („người dùng”, „chủ thể dữ liệu cá nhân”) | „Ứng dụng miễn phí, không có quảng cáo.” |

Uzasadnienie wyboru „bạn” (do dziecka i do rodzica):
- **neutralne wobec płci i wieku** – działa tak samo dla 5-latka, 12-latka i dorosłego; to forma, którą Google, Duolingo i gry w Wietnamie zwracają się do każdego użytkownika;
- „**con**” do dziecka odpada: to głos rodzica – aplikacja podszywałaby się pod mamę/tatę, a na ekranie rodzica to samo słowo znaczy „twoje dziecko”;
- „**em**” odpada: to głos nauczyciela z podręcznika („Em hãy…”) – brzmi jak praca domowa ze szkoły (słowo zakazane w sensie tematu) i ustawia aplikację jako starszą;
- „**bé**” odpada w UI: mówi się tak do malucha; 9–12-latek poczuje się traktowany jak przedszkolak („bé” wolno tylko w opisie sklepu dla rodziców: „cho bé”, „các bé”);
- „**cậu**”, „**tớ**”, „**mày**”, „**anh/chị**” – regionalne, poufałe, obraźliwe albo płciowe.

Pozostałe zasady:
- **Aplikacja o sobie:** bez 1. osoby („tôi” brzmi zimno, „chúng tôi” jak bank). Wyjątek: teksty `public` (polityka prywatności, maile testerów) – „chúng tôi” = studio.
- **Dziecko mówi o sobie** (przyciski w 1. osobie: „Zrobiłem!”, „Mam kod od rodzica”, „Wybieram!”): **bez zaimka** – „Xong rồi!”, „Có mã của bố mẹ”, „Chọn cái này!”. Gdy zaimek jest konieczny: „mình” (neutralne, rówieśnicze). Nigdy „tôi”, „con”, „tớ”, „em”.
- **Rodzic w tekstach dziecka:** „bố mẹ” (konkretnie: „mẹ”, „bố”); ogólnie o dorosłych: **„người lớn”** („Nhờ người lớn giúp nhé”) – neutralne, jak おうちの人.
- **Partykuły ciepła** zamiast przysłówków: „nhé” (prośba, zachęta), „nào” (zróbmy to), „rồi” (już się stało: „Xong rồi!”, „Bạn có 20 điểm rồi!”), „thôi” tylko w znaczeniu „chodźmy”. Nie: „nha”, „nè”, „hen”, „nhá” (regionalne), „ạ” (uniżone – aplikacja nie mówi tak do rodzica), „đi” na końcu rozkazu do dziecka („Làm đi!” brzmi jak popędzanie).
- **Rodzic:** uprzejmie, rzeczowo, jak Google/Android vi. „Vui lòng” (proszę) – tylko w komunikatach błędów i prośbach o dane, oszczędnie; nigdy do dziecka. Bez „quý khách”, „quý vị”, „Kính gửi” (bank/urząd). Pytania potwierdzające krótko: „Xóa nhiệm vụ này?”; „Bạn có chắc muốn…?” tylko przy nieodwracalnych (usunięcie konta/rodziny).
- **Do dziecka nie rozkazujemy:** zamiast „Hãy làm…”/„Phải…” – „… nhé!”, „Cùng … nào!”. „Hãy” dopuszczalne u rodzica i w sklepie, nie w każdym zdaniu.

## Zmienne
- Wietnamski nie odmienia imion ani rzeczowników – **zmienne mogą stać w dowolnym miejscu** zdania („Chờ {parent} duyệt”, „{name} đã xong nhiệm vụ”).
- **Żadnych tytułów/zaimków przy imionach**: nie „bé {name}”, „bạn {name}”, „anh/chị {name}”, „con {name}” – płciowe, wiekowe, a rodzice wpisują imiona już z przydomkiem („Bé Na”, „Mẹ”). Powitanie: „Chào {name}!” albo „{name} ơi, …”.
- `{family_name}`: bez dopisywania „gia đình”, jeśli zdanie i tak zawiera to słowo dwa razy; „Gia đình: {family_name}” albo „gia đình {family_name}” (użytkownik może wpisać „Nhà Nguyễn”).
- Listy imion skleja kod (Intl.ListFormat vi: „An, Bình và Chi”, „An hoặc Bình”).
- `{app_name}` – w zdaniu bez cudzysłowu („Chào mừng bạn đến với {app_name}!”); jeśli zatwierdzona nazwa to okrzyk („Xong rồi!”), w zdaniu kod/tekst stawia ją z rzeczownikiem „ứng dụng”: „ứng dụng {app_name}” tam, gdzie bez tego zdanie czyta się jak okrzyk („Cảm ơn bạn đã dùng ứng dụng {app_name}”). Szczegóły po zatwierdzeniu nazwy.

## Typografia
- **Cudzysłowy:** “…” (U+201C/U+201D), wewnętrzne ‘…’. Cytowane przyciski i ekrany w “”: bấm “Xong rồi!”, vào “Cài đặt”. Nigdy "…" proste ani „…” polskie. «» – nie.
- **Wielkie litery:** tylko początek zdania/przycisku/nagłówka i nazwy własne (w nazwach własnych każda sylaba: „Hà Nội”, „Google Play”). Przyciski i zakładki: „Thêm nhiệm vụ”, nigdy „Thêm Nhiệm Vụ” (Title Case to kalka z angielskiego). Dni tygodnia w zdaniu: „thứ Hai”, „Chủ nhật”; miesiące małą: „tháng 12”.
- **Wersaliki (CAPS):** w UI aplikacji nie (litery z dwoma znakami nad sobą – „Ầ”, „Ễ” – są wysokie i bywają ucinane); w opisie sklepu nagłówki sekcji wersalikami dozwolone (czcionka systemowa).
- **Spacje:** bez spacji przed „! ? : ;”; zwykła spacja między liczbą a słowem („20 điểm”, „3 ngày”). Bez twardych spacji (kod nie łamie na NBSP ręcznie).
- **Myślnik:** półpauza ze spacjami „ – ” w zdaniu i w tytułach; zakresy liczb bez spacji „2–4”. Wielokropek jednym znakiem „…”.
- **Liczby i daty wyłącznie przez Intl `vi-VN`:** „1.234.567,5” (kropka tysięcy, przecinek dziesiętny), „70.000 ₫”, data „22/12/2026”, „Thứ Ba, 22 tháng 12”, godzina 24h „18:30”, dni skrótem z Intl „Thứ 2 … Thứ 7, CN” (patrz „Do etapu kodu”). Nigdy daty ręcznie.
- **Kropka na końcu:** jak STYLE §1 – pełne zdania-komunikaty z kropką; przyciski, zakładki, etykiety, nagłówki – bez kropki.

## Liczba mnoga i liczebniki
- `Intl.PluralRules('vi')` → **tylko `other`**. Każdy wpis z `plural` dostaje jedną formę: `{"plural": {"other": "{count} điểm"}}`. Kategorie one/few/many = błąd.
- Rzeczownik się nie zmienia: „1 điểm”, „20 điểm”, „1 nhiệm vụ”, „5 nhiệm vụ”. Licznik stoi **przed** rzeczownikiem, bez dodatkowego słowa.
- **„các” / „những” – nie przy liczbie** („3 các nhiệm vụ” ✗). „các” = wszystkie z określonego zbioru („các nhiệm vụ hôm nay” – wszystkie dzisiejsze), „những” = część, wybrane albo z emocją („những hình dán hiếm nhất”). Najczęstsza kalka z angielskiego: „các” przed każdą liczbą mnogą – tam, gdzie liczba wynika z kontekstu, opuszczamy („Nhiệm vụ hôm nay”, „Phần thưởng của bạn”).
- Klasyfikatory (cái, con, chiếc, tấm) tylko gdy naturalne; w aplikacji zwykle zbędne: „3 hình dán”, „2 gói”, „5 lần”, „2 thiết bị”, „{count} ngày liên tiếp”. Dzieci rodzica: „{count} con” w zdaniu („Bạn có 2 con”), w etykietach „{count} trẻ” – sprawdzić w przeglądzie.
- Gdy pl ma `plural` tylko po to, by odmienić słowo (np. „Brakuje Ci {count} punktu/punktów”), vi pisze jedno zdanie: „Bạn còn thiếu {count} điểm.”
- `{count}` = 0: zdanie musi być prawdziwe także dla zera („0 điểm” OK); gdy źródło ma osobny klucz na pusty stan, używamy go.

## Długość (`max`)
- Liczymy **znaki NFC** jak w innych językach łacińskich (narzędzie: `len`, zmienna = 2). Litera z dwoma znakami diakrytycznymi = 1 znak.
- Wietnamski jest jednosylabowy, ale słowa złożone są dwu-trzysylabowe ze spacjami: tekst w znakach zwykle tej samej długości co polski, czasem dłuższy (zakładka „Nagrody” 7 → „Phần thưởng” 11). Krótkie naturalne synonimy: „Lưu”, „Hủy”, „Xóa”, „Sửa”, „Xong”, „Cài đặt”, „Hôm nay”.
- **Wysokość:** znaki tonów nad daszkiem („ế”, „ỗ”) i pod literą („ạ”, „ộ”) zwiększają wysokość wiersza – przy `max` liczy się szerokość, ale QA wizualne sprawdza ucięte akcenty (patrz „Do etapu kodu”).
- Przekroczenie = przeformułuj (STYLE §5); nie skracaj kropką, nie usuwaj znaków tonów. Gdy naprawdę się nie da – najkrótsza naturalna wersja + `note` z prośbą o `max`.

## Typowe kalki (z polskiego i angielskiego) → lepiej
| Kalka | Lepiej |
|---|---|
| „của bạn” w każdym zdaniu (kalka „your”) | bez zaimka: „Điểm: 20”, „Phần thưởng đã chọn” |
| strona bierna z „bởi” („Nhiệm vụ đã được duyệt bởi {parent}”) | czynnie: „{parent} đã duyệt nhiệm vụ” |
| „được” przy każdym czasowniku („đã được lưu”, „được tạo”) | „Đã lưu”, „Đã tạo” |
| „một” jako przedimek („Thêm một nhiệm vụ mới”) | „Thêm nhiệm vụ” |
| „các” przed każdą liczbą mnogą | patrz „Liczba mnoga” |
| Title Case („Thêm Phần Thưởng”) | „Thêm phần thưởng” |
| „Thành công!” (successfully) | „Đã lưu”, dziecko: „Xong rồi!” |
| „Đã xảy ra lỗi” w tekstach dziecka | „Có gì đó chưa ổn. Thử lại nhé!” |
| „Hãy …” na początku każdej prośby do dziecka | „… nhé!”, „Cùng … nào!” |
| „Click”, „nhấp chuột” na telefonie | rodzic: „Nhấn”; dziecko: „Bấm” |
| „Hoàn thành” na przycisku dziecka | „Xong rồi!” („hoàn thành nhiệm vụ” w zdaniach OK) |
| „thu thập điểm” (zbierać punkty – „thu thập” = zbieranie danych) | „tích điểm”, „nhận điểm”, „được +20 điểm” |
| „sưu tập điểm” | „tích điểm”; „sưu tầm” tylko hình dán (kolekcja) |
| „đánh dấu tích” (odhaczyć) | dziecko: bấm “Xong rồi!”; rodzic: „đánh dấu đã xong” |
| „Hôm nay không có nhiệm vụ. Tự do!” (dosłowne „Wolne!”) | „Hôm nay không có nhiệm vụ. Nghỉ ngơi thôi!” |
| „Brawo” dosłownie / angielskie „Yeah!”, „Wow” | „Giỏi quá!”, „Tuyệt vời!”, „Hoan hô!” |
| polskie zdrobnienia („sklepik”, „naklejeczka”) | „cửa hàng”, „hình dán” – ciepło daje partykuła, nie zdrobnienie |
| „menu” dla listy szablonów | zakładka „Nhiệm vụ”, szablon = „mẫu” |
| „tên gia đình” w znaczeniu „nazwisko” | „tên gia đình” = nazwa rodziny (OK); nazwisko = „họ” |
| pytanie przed kontekstem (szyk pl) | najpierw informacja, potem pytanie |
| rzeczowniki odczasownikowe („việc thực hiện xóa tài khoản”) | czasownik: „xóa tài khoản” |
| „ID”, „OK” po angielsku w zdaniu dziecka | „mã”, „Được rồi!” (przycisk „OK” w systemowych oknach – zostaje) |

### Słowa chińsko-wietnamskie (Hán-Việt) za urzędowe dla dziecka
Rodzic i teksty prawne – dopuszczalne; **w tekstach dziecka** zamieniamy na słowa rodzime:
| Urzędowo | Do dziecka |
|---|---|
| hoàn tất, hoàn thành (na przycisku) | xong, làm xong |
| thực hiện, tiến hành | làm |
| phê duyệt, xác nhận | duyệt („Mẹ duyệt rồi!”), đồng ý |
| khởi tạo, thiết lập | tạo, làm |
| tích lũy | tích, để dành |
| thất bại | chưa được, chưa xong |
| kích hoạt | bật, mở |
| hệ thống, dữ liệu, tài khoản (gdy da się uniknąć) | ứng dụng, thông tin, (pominąć) |
| vui lòng | … nhé |
| sở hữu | có („Bạn đã có rồi ✓”) |
Słowa ze szkoły i gier, które dzieci znają, zostają: „nhiệm vụ”, „điểm”, „huyền thoại”, „sưu tầm”, „bộ sưu tập”, „đăng nhập”.

## Słowa zakazane (STYLE §2)
Nigdy w tekstach aplikacji i sklepu (regexy: `work/vi/glossary-vi.json` → `forbidden`, kopia w `glossary.json` → `_forbidden.vi`):
- **obowiązki/praca:** „việc nhà” (prace domowe – także w sklepie), „việc vặt”, „công việc” jako termin, „nghĩa vụ” (wyjątek prawny niżej), „bổn phận”, „trách nhiệm” jako termin, „lao động”, „làm việc nhà”, „giúp việc” (= pomoc domowa, usługa sprzątania!), „bài tập về nhà” (praca domowa ze szkoły), „tiền công”, „trả công” (wynagrodzenie za pracę);
- **anglicyzmy zamiast terminów:** „task”, „streak”, „gacha”, „booster”, „reward”, „sticker” w UI (patrz glosariusz `sticker`), „nhãn dán” (= etykieta);
- **paczki:** „túi mù”, „hộp mù” (blind box – w Wietnamie kojarzone z płatnym losowaniem), „quay thưởng”, „xổ số” (loteria);
- **zaimki:** „mày” (obraźliwe), „quý khách”; w tekstach dziecka także „em”, „con”, „bé”, „cháu” jako zwrot do dziecka (regex tego nie łapie – zbyt wiele fałszywych alarmów: „anh chị em” = rodzeństwo, „con” = dziecko rodzica; recenzent sprawdza ręcznie).
- **Wyjątek prawny:** „nghĩa vụ pháp lý”, „nghĩa vụ theo quy định/pháp luật” (obowiązek prawny administratora, art. 6 ust. 1 lit. c RODO) w polityce prywatności – regex przepuszcza.
- **„Phụ giúp bố mẹ”** (pomagać rodzicom) – pozytywne, wolno w sklepie i opisach jako sens „to, co dziecko robi w domu” (jak ja おてつだい: opisowo, nie jako termin, nie w tytule).

## Płeć
- Wietnamski nie ma rodzaju gramatycznego – **przełącznik Zrobiłem/Zrobiłam zbędny** (ukryć dla vi); `done_label.m` = `done_label.f` = „Xong rồi!”.
- Płeć niosą zaimki pokrewieństwa (anh/chị, cô/chú, bé trai/bé gái) – stąd „bạn” i zdania bez zaimka. Pochwały bez płci: „Giỏi quá!”, „Tuyệt vời!”, „Làm tốt lắm!”.
- Rodzeństwo: „anh chị em” (neutralne zbiorczo).

## Ustalenia (wiążące dla wszystkich partii fali 5)
Teksty, które cytują przycisk, zakładkę lub ekran, cytują go w “” **dokładnie w tym brzmieniu**. Tłumacz, który cytuje element z innej partii, dodaje `note`: „cytuje <klucz>”.

| Element (klucz) | vi | Uwaga |
|---|---|---|
| przycisk dziecka `done_label.m`, `done_label.f`, `task_card.done_default` | **Xong rồi!** | 9 znaków; okrzyk dziecka „gotowe, zrobione!”, bez zaimka i płci; cytowany: bấm “Xong rồi!” |
| `task_card.done` | Xong ✓ | stan po zgłoszeniu |
| zakładki rodzica `parent_layout.tab_*` | Hôm nay · Tuần này · Nhiệm vụ · Các con · Thưởng · Cài đặt | rozstrzygnięte 22.12 (recenzja znaczenia): zakładka „Thưởng” (max 10); w zdaniach i nagłówkach dalej „phần thưởng” |
| zakładki dziecka `child_layout.tab_*` | Hôm nay · Tuần này · Điểm · Cửa hàng · Cá nhân | „Cá nhân” jak zakładka profilu w aplikacjach VN; w zdaniu: vào “Cá nhân” |
| zatwierdź `parent_today.approve_button` | **Duyệt** | stan „Đã duyệt”, toast „Đã duyệt”; dziecko: „Bố mẹ duyệt rồi!” |
| zalicz po terminie `parent_today.pass_button` | **Chấp nhận** | CELOWO inne słowo niż „Duyệt”; „Chấp nhận, +{points} điểm”; stan „Đã chấp nhận” |
| do poprawki `parent_today.redo_button`, `reject_button` | **Cho làm lại** | nagłówek arkusza `reject_sheet_title` „Cần làm lại”, wysyłka `reject_submit_button` „Cho làm lại”, stan „Cần làm lại”; dziecko: „Thử lại nhé!”; nigdy „Từ chối”, „Không đạt” |
| `welcome.kid_button` | **Có mã của bố mẹ** | 1. osoba dziecka bez zaimka; instrukcje cytują dokładnie to |
| `parent_return.button` (+ `unlock.android_title`) | **Chuyển sang bố mẹ** | „przełącz na rodzica”; cytat w `parent_settings.switch_info` |
| `parent_settings.switch_to_child` | Chuyển sang tài khoản của con | |
| `parent_settings.add_child` / `add_adult_button` / `add_device_button` | Thêm con / Thêm phụ huynh/người giám hộ / Thêm thiết bị khác | `section_children` „Các con”, `section_adults` „Phụ huynh và người giám hộ” |
| `parent_settings.delete_account` / `delete_family` | Xóa tài khoản / Xóa gia đình | |
| skarbonka – cel | Chọn mục tiêu › / Chọn mục tiêu mới › | „đập heo đất” = rozbicie na końcu |
| cena w sklepie `child_shop.price` | {points} điểm | 7 ≤ 8; bez skrótu |
| przycisk dziecka w sklepie `choose_button` / `buy_button` | Chọn cái này! / Đổi ngay! | „đổi” (wymienić punkty), nie „mua” |
| `support.label` | Mời tác giả cà phê | poza pl styl Buy Me a Coffee, BEZ nazwy „Suppi” (decyzja 15.12, nota źródła); bez „ly/cốc cà phê” (słowo regionalne) |
| kod | mã 6 số, mã QR | „Nhập mã” |
| ładowanie | Đang tải… | |
| telefon | điện thoại (dziecko, UI); thiết bị (rodzic, ogólnie) | |

Terminy (szczegóły w glosariuszu, pole `vi`): misja/zadanie = **nhiệm vụ** (oba), naklejka = **hình dán**, punkty = **điểm** (czasownik „tích điểm”, „được +20 điểm”), album = **album**, paczka = **gói hình dán** / „gói” („mở gói”), skarbonka = **heo đất**, nagroda = **phần thưởng**, sklep = **cửa hàng** („đổi điểm lấy phần thưởng”), seria = **chuỗi ngày** („7 ngày liên tiếp”), powtarzanie = **lặp lại** (nigdy „chuỗi”), tarcza = **khiên**, bonus = **thưởng thêm**, motyw = **giao diện**, awatar = **avatar**, ramka = **khung**, rzadkość = **Thường / Hiếm / Huyền thoại**, rodzina = **gia đình**, dom = **nhà**, rodzic = **phụ huynh** (dziecko: **bố mẹ**), dorosły = **người lớn**, dziecko = **con** (rodzic), **trẻ em** (prawo), Dziś = **Hôm nay**, urządzenie = **thiết bị**, profil = **hồ sơ**, kolekcja = **bộ sưu tập**, szablon = **mẫu**.

Ton: dziecko – krótko, radośnie, partykuły „nhé / nào / rồi”, jeden wykrzyknik; rodzic – rzeczowo, bez „ạ”, bez „quý khách”; sklep – jak dobra marka rodzinna w VN (Monkey, VTV7): ciepło, konkretnie, bez superlatywów („số 1”, „tốt nhất”) i bez obietnic spoza pl.

## Przykłady (wzorcowe, nie z przeglądu)
- child: „Hôm nay không có nhiệm vụ. Nghỉ ngơi thôi!”
- child: „Không có mạng. “Xong rồi!” sẽ được lưu trên điện thoại này và gửi sau.”
- child: „Khiên đã giữ được chuỗi ngày!”
- child: „Mở gói nào!” / „+20 điểm!” / plural other: „{count} ngày liên tiếp”
- parent: „{name} đã xong nhiệm vụ” / „Duyệt” / „Cho làm lại” / „Xóa nhiệm vụ này?”
- public (opis sklepu, nie krótki opis – ten ma max 80): „Nhiệm vụ gia đình vui nhộn: trẻ tích điểm, sưu tầm hình dán và chọn phần thưởng. Không quảng cáo.”

## Źródła prawne (dla arbitra)
Wietnam **nie jest w UE – RODO nie jest prawem krajowym**. Polityka prywatności nadal wynika z polskiego oryginału (organ wiodący UODO, decisions.md); po wietnamsku terminy bierzemy z prawa wietnamskiego:
- **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** (uchwalona 26.06.2025, **obowiązuje od 01.01.2026**) – tekst: https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Law-91-2025-QH15-Personal-Data-Protection-665440.aspx (EN: …/tieng-anh.aspx); omówienie: https://english.luatvietnam.vn/legal-updates/the-latest-law-on-personal-data-protection-and-the-guiding-documents-892-106778-article.html
- **Nghị định 356/2025/NĐ-CP** (31.12.2025, od 01.01.2026) – przepisy wykonawcze; **zastąpił Nghị định 13/2023/NĐ-CP** (dekret 13/2023 od 1.01.2026 nie obowiązuje): https://thuvienphapluat.vn/van-ban/Quyen-dan-su/Nghi-dinh-356-2025-ND-CP-huong-dan-Luat-Bao-ve-du-lieu-ca-nhan-687428.aspx
- **Dzieci:** art. 24 ustawy 91/2025 – dane dziecka przetwarza się za zgodą przedstawiciela ustawowego (cha, mẹ hoặc người giám hộ); od **7 lat** w określonych przypadkach (ujawnianie życia prywatnego) wymagana też zgoda dziecka („đồng ý kép”); dziecko od 7 lat lub przedstawiciel może zgodę cofnąć. Dziecko = poniżej 16 lat (Luật Trẻ em 2016). Źródło: omówienia (lsvn.vn, cantho.gov.vn) – **arbiter sprawdza brzmienie art. 24 w tekście ustawy**.
- **Organ:** Bộ Công an (Ministerstwo Bezpieczeństwa Publicznego), **Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (A05)** – organ wyspecjalizowany ds. ochrony danych osobowych.
- **Google Play – Chính sách dành cho gia đình (vi):** https://support.google.com/googleplay/android-developer/answer/9893335?hl=vi ; **Dữ liệu người dùng / xóa tài khoản:** https://support.google.com/googleplay/android-developer/answer/10144311?hl=vi
- **Chính sách quyền riêng tư của Google (vi):** https://policies.google.com/privacy?hl=vi – wzór języka (dữ liệu, xóa, sự đồng ý, trẻ em).
- **Uwaga poza tłumaczeniem (do Pjotera, nie do tekstów):** ustawa 91/2025 i dekret 356/2025 przewidują m.in. ocenę skutków przetwarzania i ocenę przekazywania danych za granicę zgłaszane do A05 (serwery aplikacji są poza Wietnamem), z ulgami czasowymi dla małych firm/start-upów. Tłumaczenie polityki nie dodaje obietnic ani procedur spoza pl – ale przed publikacją w VN warto to sprawdzić.

Terminy (teksty public i parent) – **do potwierdzenia przez arbitra z tekstem ustawy 91/2025** (terminy z dekretu 13/2023, przejęte przez ustawę według omówień):
| pl | vi |
|---|---|
| dane osobowe | dữ liệu cá nhân |
| dane szczególnej kategorii | dữ liệu cá nhân nhạy cảm |
| administrator danych | bên kiểm soát dữ liệu cá nhân |
| podmiot przetwarzający | bên xử lý dữ liệu cá nhân |
| osoba, której dane dotyczą | chủ thể dữ liệu cá nhân (w UI: „bạn”) |
| rodzic/opiekun prawny | cha, mẹ hoặc người giám hộ; prawnie: người đại diện theo pháp luật |
| zgoda | sự đồng ý |
| usunięcie | xóa (UI i prawo) |
| cel przetwarzania | mục đích xử lý |
| przekazanie za granicę | chuyển dữ liệu cá nhân ra nước ngoài / xuyên biên giới |
| okres przechowywania | thời gian lưu trữ |
| obowiązek prawny | nghĩa vụ pháp lý (wyjątek od regexu) |
| organ nadzorczy | cơ quan có thẩm quyền; PL: UODO (Văn phòng Bảo vệ dữ liệu cá nhân Ba Lan) |

## Do etapu kodu
- **Czcionki (TWARDO – bez tego tekst się rozsypie):** `apps/mobile/static/fonts` ma tylko podzbiory `latin` + `latin-ext` z Google Fonts. Litery wietnamskie z tonami (U+1EA0–1EF9: ạ ả ấ ầ ẩ ẫ ậ … ỹ) **nie należą ani do latin, ani do latin-ext** – bez podzbioru `vietnamese` prawie każde słowo miesza czcionkę motywu z systemową. Zakres Google `vietnamese`: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB`.
  - Sprawdzone 22.12.2026 (Google Fonts CSS API, lista podzbiorów każdej rodziny). **Mają `vietnamese`** (wystarczy dołożyć pliki `*-vietnamese.woff2`, jak `cyrillic/`): Alegreya, Alegreya Sans, Anton, Baloo 2, Barlow, Barlow Condensed, Chakra Petch, Comfortaa, Cormorant Garamond, Exo 2, Grandstander, Inter, M PLUS Rounded 1c, Nunito, Nunito Sans, Oswald, Patrick Hand, Quicksand, Saira Condensed, Varela Round (20 rodzin).
  - **NIE mają `vietnamese` (11 rodzin, 10 motywów):** **Cinzel** (guild – nagłówki), **Courier Prime** (detective – treść), **Fredoka** (magical – całość), **Kaushan Script** (ink – nagłówki), **Lilita One** (monsters – nagłówki), **Outfit** (capybara – całość), **Pixelify Sans** (pixel – całość), **Poppins** (idols – całość), **Righteous** (retro90 – nagłówki), **Rubik** (retro90 – treść), **Titan One** (comic – nagłówki).
  - Propozycja: dla vi **cała rodzina zastępcza zamiast łatania pojedynczych liter** (w wietnamskim ok. połowa liter w słowie ma znak tonu – łatanie glifów jak w `fonts-latin-fixes.css` dałoby mieszankę w każdym słowie): `:lang(vi)` nadpisuje `--font`/`--font-display` tych motywów. Zastępcze z podzbiorem `vietnamese`, w większości już dobrane dla ukraińskiego (`cyrillic/fonts-cyrillic.css`): Cinzel → Cormorant SC, Courier Prime → IBM Plex Mono, Fredoka → M PLUS Rounded 1c, Kaushan Script → Pacifico, Outfit → Onest, Pixelify Sans → Tiny5, Poppins → Montserrat (lub Be Vietnam Pro); nowe (zastępcze z uk – Rubik, Russo One – nie mają vietnamese): Rubik → Be Vietnam Pro lub Lexend, Righteous → Rowdies lub Paytone One, Lilita One → Paytone One, Titan One → Coiny lub Paytone One (wszystkie sprawdzone: mają `vietnamese`; wybór wizualny – QA). Zapas zawsze `system-ui` (Roboto/Noto na Androidzie ma pełny wietnamski).
- **`<html lang="vi">`** – obowiązkowo (łamanie wierszy, czytnik ekranu, wybór glifów).
- **Wysokość wiersza:** `line-height` ≥ 1,4 dla tekstu vi (znaki nad daszkiem i pod literą); sprawdzić przyciski i chipy z `overflow: hidden` i stałą wysokością – ucinane „ế”, „ộ”, „Ấ”. Nie stosować `text-transform: uppercase` dla vi.
- **NFC:** teksty z tłumaczeń w NFC (narzędzie `check` może dostać test `unicodedata.is_normalized('NFC', t)`); treść użytkownika (stare klawiatury, kopiowanie z Worda) bywa w NFD – normalizować `normalize('NFC')` przy zapisie tytułów, imion i nagród, inaczej wyszukiwanie i sortowanie (`Intl.Collator('vi')`) się rozjadą.
- **Daty i dni z Intl `vi-VN`:** pełne „Thứ Ba, 22 tháng 12”; krótkie „Thứ 3” (5 znaków) – w ciasnych miejscach (chipy dni tygodnia, `max` 3) zwyczajowy skrót kalendarzy **„T2 … T7, CN”** (kod mapuje sam, bo Intl go nie daje). `RelativeTimeFormat` daje „Hôm qua”/„Ngày mai” wielką literą – w środku zdania małą.
- **Mama/tata:** wykrywanie etykiet „Mẹ”, „Bố” (i regionalnych „Má”, „Ba”, „Cha”) w treści użytkownika.
- **Przełącznik Zrobiłem/Zrobiłam** ukryty dla vi (`done_label.m` = `done_label.f`).
- Imię: brak odmiany – zero logiki parentAccusative; nie doklejać „bé/bạn/anh/chị”.
- Launcher: „Xong rồi!” (9) mieści się; dłuższe kandydatury (≥ 12) mogą być ucinane.
- Słowo wypisu w mailach testerów: akceptować „hủy đăng ký” i „dừng”.
