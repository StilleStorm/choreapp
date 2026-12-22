# Fala 5 – wietnamski (vi): polecenie dla tłumacza partii

Język: wietnamski (vi), standard ogólnokrajowy, pełne znaki diakrytyczne, Unicode NFC. Przeczytaj w całości i stosuj dosłownie:
- `docs/i18n/STYLE.md` (zasady wspólne),
- `docs/i18n/lang/vi.md` – karta języka, **obowiązkowa w całości**: zaimki (do dziecka i rodzica „bạn” albo bez zaimka; nigdy „con/em/bé” jako zwrot do dziecka; dziecko o sobie bez zaimka), „bố mẹ” w tekstach dziecka, typografia (“ ”, sentence case, bez Title Case), liczba mnoga (tylko `other`, bez „các” przy liczbie), kalki, słowa Hán-Việt za urzędowe dla dziecka, słowa zakazane, sekcja **„Ustalenia”** (przyciski, zakładki, cytaty – co do znaku),
- `docs/i18n/glossary.json` – terminy obowiązkowe: pola `vi`, `vi_avoid`, `note_vi` (status pilot),
- `docs/i18n/work/vi/names-proposal.md` – nazwa aplikacji (propozycja, niezatwierdzona).

Nazwa aplikacji: w zdaniach zawsze `{app_name}` (karta, sekcja „Zmienne”). Tylko klucze `app.name` i `store.title` dostają rekomendowaną kandydaturę: `app.name` = „Xong rồi!”, `store.title` = „Xong rồi! Nhiệm vụ & hình dán”, oba z `"note": "do zatwierdzenia (names-proposal.md)"`.

Wejście: `docs/i18n/work/vi/src-<partia>.json` (polskie źródło z kontekstem: `who`, `where`, `max`, `vars`, `note`; wpisy do pominięcia są już usunięte).
Wyjście: `docs/i18n/work/vi/tr-<partia>.json` – te same klucze, w tej samej kolejności, nic więcej, nic mniej:
```json
{
 "child_today.empty": {"text": "Hôm nay không có nhiệm vụ. Nghỉ ngơi thôi!"},
 "child_shop.missing_points": {"plural": {"other": "Bạn còn thiếu {count} điểm. Làm thêm vài nhiệm vụ nhé!"}},
 "parent_layout.tab_rewards": {"text": "Phần thưởng", "note": "max 11 – prośba; zapas: Thưởng"}
}
```
- wpis zwykły: `{"text": "…"}`; wpis, który w źródle ma `plural`: `{"plural": {"other": "…"}}` – **tylko kategoria `other`** (Intl.PluralRules('vi')); one/few/many = błąd;
- opcjonalnie `"note"` (po polsku, krótko): wątpliwość, prośba o podniesienie `max`, niejasne źródło, „cytuje <klucz>”;
- zmienne `{…}` dokładnie jak w źródle (mogą zmienić miejsce w zdaniu; wietnamski ich nie odmienia); bez „bé/bạn/anh/chị” przed imieniem;
- tekst w NFC, znak tonu w stylu tradycyjnym („hòa”, „Hủy”), „kỹ/lý/quý” przez y.

Pisz od znaczenia: tak, jak napisałby to wietnamski rodzic tworzący tę aplikację od zera; bez kalek z polskiego i angielskiego (szyk, „của bạn”, „bởi”, „được”, „một”, „các”). Możesz podejrzeć `docs/i18n/translations/en/<plik>.json`, żeby zrozumieć intencję, ale nie tłumacz z angielskiego.

Partie katalogu (`catalog.*`): nazwy naklejek, awatarów, ramek, albumów i paczek – krótko, sentence case (wielka litera tylko na początku i w nazwach własnych); zwierzęta i potrawy po wietnamsku („chim cánh cụt”, „bánh mì”), wietnamskie potrawy bez glosy; grę słów zastąp wietnamską; ramki z prefiksem „Khung: …”; słowa nieznane dziecku (Domovoi, Hamsa) – krótko nazwij to, co widać; rzadkość: Thường / Hiếm / Huyền thoại.

Spójność z innymi partiami (pisanymi równolegle): trzymaj się dosłownie „Ustaleń” karty i glosariusza. Gdy tekst cytuje przycisk/zakładkę/ekran z innej partii, użyj brzmienia z karty (w “ ”) i dodaj `note`: „cytuje <klucz>”. Nowy termin, którego brak w glosariuszu, a który powtarza się w partii – zapisz w `note` przy pierwszym wystąpieniu.

Kontrola przed oddaniem (napraw wszystko, co dotyczy Twojej partii; jeśli `max` jest naprawdę nie do spełnienia, zostaw najkrótszą naturalną wersję i dodaj `note`):
```
python3 scripts/i18n_tools.py check vi tr | grep -F '[<partia>]'
python3 -c "import json,sys,unicodedata as u;d=json.load(open(sys.argv[1]));print('nie-NFC:',[k for k,v in d.items() if not u.is_normalized('NFC',json.dumps(v,ensure_ascii=False))])" docs/i18n/work/vi/tr-<partia>.json
```
Skrypt sprawdza: komplet kluczy, zmienne, plural = tylko `other`, długość ≤ `max` (znaki; zmienna = 2; `store.*` – znaki dosłownie), polskie znaki, słowa zakazane (`work/vi/glossary-vi.json`). Nie sprawdza zaimków, „các”, tonu ani terminów – to Twoja odpowiedzialność (recenzenci je wyłapią).

Nie zmieniaj żadnych innych plików. Nie commituj. Raport (≤120 słów, po polsku): liczba wpisów, liczba notatek, wynik kontroli, propozycje do karty/glosariusza.
