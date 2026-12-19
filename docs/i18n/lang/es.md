# Hiszpański (es) – karta języka

Status: **stable** (fala 1, 2026-12-15)

## Wariant i rynek
- **Jeden neutralny hiszpański dla Hiszpanii i Ameryki Łacińskiej** (es; karty sklepu es-ES, es-419, es-US dostają ten sam tekst). Pisownia według RAE/ASALE (bez akcentu na „solo”, „este”; „guion”).
- Zasada: gdy słowo różni się między krajami, bierzemy słowo zrozumiałe wszędzie albo przebudowujemy zdanie. Nigdy formy tylko hiszpańskiej (vosotros, „vale”, „móvil”, „ordenador”) ani tylko latynoskiej (voseo, „celular”, „computadora”, „plata”).
  | Regionalne | Neutralnie |
  |---|---|
  | móvil (ES) / celular (LA) | **teléfono** |
  | ordenador (ES) / computadora (LA) | **dispositivo**, „tableta” – lub przebudować |
  | pegatina (ES) / calcomanía, estampa, figurita, lámina (LA) | **sticker** (jak WhatsApp ES/LA) |
  | cromos (ES) / figuritas (AR) | **stickers** (kolekcja), **álbum** |
  | hucha (ES) / chanchito, cochinito, marranito (LA) | **alcancía** |
  | pasta (ES) / plata, lana, guita (LA) | **dinero** („dinero real”) |
  | vale (ES) / dale, órale, sale (LA) | „de acuerdo”, „listo”, „¡genial!” |
  | guay (ES) / chévere, padre, bacán, copado (LA) | **¡genial!**, „¡increíble!” |
  | crío, chaval, peque (ES) / chamaco, pibe, guagua (LA) | **niño/niña**, „hijo/hija” |
  | piso (ES) / departamento (LA) | **casa** |
  | coger (ES = wziąć; LA = wulgarne!) | **tomar**, „sacar”, „elegir” |
  | deberes (ES) / tarea (LA) – praca domowa ze szkoły | nie używać w ogóle (myli z misjami) |
  | tus padres (ES) / tus papás (LA) | „tus padres”, „mamá o papá” |
- Czasy przeszłe: Hiszpania mówi „Se ha guardado”, Ameryka Łacińska „Se guardó”. Gdzie się da, **unikać czasu przeszłego**: forma bezosobowa/imiesłów („Guardado”, „Misión enviada”), czas teraźniejszy („No se puede guardar”), rzeczownik („Error al guardar”). Wyjątek: `done_button` („¡Lo hice!” – patrz Ustalenia).
- Daty, liczby, waluty wyłącznie przez Intl (es-ES i es-419 różnią się separatorami – nie wpisywać ręcznie).
- Nazwa aplikacji: **„Misiones”** (pod ikoną, `{app_name}`), w sklepie **„Misiones en familia”** (names.md). Nie tłumaczyć, nie odmieniać. „Misiones” to l.mn. i nazwa prowincji w Argentynie – zdania typu „Misiones es gratis” brzmią źle; pisać „la app Misiones” albo przebudować („Con Misiones, …” jest OK; „En la app…”).

## Forma zwracania się
- do dziecka: **tú** (bez voseo: „tienes”, nie „tenés”; tryb rozkazujący „abre”, nie „abrí”), krótko, ciepło, z ¡radością!
- do rodzica: **tú**, rzeczowo i przyjaźnie („Añade una misión”, „Puedes cambiarlo en Ajustes”).
- Uzasadnienie: aplikacje konsumenckie i rodzinne po hiszpańsku po obu stronach Atlantyku mówią „tú” (Duolingo, Spotify, WhatsApp, Google Family Link, aplikacje do kieszonkowego). „Usted” brzmi jak bank lub urząd, a w części Ameryki Łacińskiej (Kolumbia, Ameryka Środkowa) jest też zwykłą formą – ale w aplikacji rodzinnej, gdzie dziecko i rodzic widzą te same komunikaty, jeden głos „tú” jest spójny. „Tú” jest rozumiane i akceptowane wszędzie, „vos” nie.
- **Nigdy vosotros** (tylko Hiszpania) i unikać „ustedes” w zwracaniu się do grupy (w Hiszpanii formalne). Do całej rodziny: bezosobowo albo 3. os. („Toda la familia puede…”, „Cada uno elige…”), albo do jednej osoby „tú”.
- `who: public` (sklep, teksty prawne, maile): też **tú** – spójnie z aplikacją; precyzja prawna z terminów RODO w wersji ES, nie z „usted”.
- Rodzaj gramatyczny: unikać ukośników i form „inkluzywnych” (niñ@, niñxs, niñes, bienvenido/a). Przebudować: „¡Te damos la bienvenida!”, „¡Hola, {name}!”, „Cada niño o niña…”, „tu familia”. Męski generyczny l.mn. („los niños”, „los padres”) jest dopuszczalny tam, gdzie przebudowa brzmi sztucznie.

## Typografia
- **¡…! i ¿…?** zawsze z odwróconym znakiem na początku, także w krótkich etykietach („¡Nuevo!”, „¿Eliminar misión?”). Znak otwierający stoi tam, gdzie zaczyna się okrzyk/pytanie, nie zawsze na początku zdania („Hoy, ¿qué misión eliges?”).
- Cudzysłowy: **“…”**, wewnętrzne **‘…’** (RAE dopuszcza; «…» kojarzy się z Hiszpanią i wydawnictwami, w UI LA mniej naturalne). Kropka/przecinek **po** cudzysłowie zamykającym („…en “Ajustes”.”). W krótkich etykietach bez cudzysłowów.
- Myślnik: **raya (—)** przyklejona do wtrącenia („Tu racha —7 días— sigue viva”); w UI lepiej przecinek, dwukropek lub nawias. Nie używać półpauzy ze spacjami („ – ”) jak w pl/de. W tytule sklepu nie ma myślnika (names.md).
- Brak spacji przed ! ? : ; i po ¡ ¿.
- Wielokropek „…” jednym znakiem, bez spacji przed.
- **Wielka litera tylko na początku** w przyciskach, zakładkach, tytułach ekranów i w nagłówkach („Añadir misión”, nie „Añadir Misión”). Dni tygodnia i miesiące małą literą (z Intl). „tú/tu/te” zawsze małą (pl „Ciebie/Twoja” → „tu”).
- Przyciski: **bezokolicznik** dla akcji rodzica i systemu („Guardar”, „Añadir misión”, „Cancelar”, „Aprobar”) – standard Android/iOS es; tryb rozkazujący z „tú” w zachętach dla dziecka i instrukcjach („¡Abre tu sobre!”, „Elige un tema”).
- Skrót punktów: **„pts”** bez kropki, ze spacją („50 pts”; „1 pt” tylko jeśli źródło ma liczbę mnogą – inaczej „pts”). Gdzie jest miejsce, pełne „puntos”.
- Akcenty także na wielkich literach („ÁLBUM”, „Él”) – nie gubić.
- Liczby i daty: Intl (es-ES: 1000 bez separatora, 10.000; es-419 różnie) – nigdy ręcznie.

## Długość
- Hiszpański jest ok. 20–30% dłuższy niż polski. Zakładki `max: 10`: „Configuración” (13) i „Recompensas” (11) się nie mieszczą → **„Ajustes”**, **„Premios”** (patrz Ustalenia).
- Nie skracać kropką („Config.”); przeformułować.

## Liczba mnoga
- Intl.PluralRules('es'): **one, many, other** – wszystkie trzy obowiązkowe.
  - one: 1 → „{count} punto”, „{count} día”
  - many: wielkie okrągłe liczby (1 000 000 itd., zapis kompaktowy) → w praktyce **ta sama forma co other** („{count} puntos”); wpisywać zawsze, kopiując other.
  - other: 0, 2–999…, ułamki (1,5) → „{count} puntos”, „{count} días”.
- Zero → other („0 puntos”), choć często lepiej „Aún no tienes puntos”.
- Przymiotnik i rodzajnik zgadzają się z liczbą („1 sticker nuevo”, „3 stickers nuevos”) – formy piszemy dla całego zdania.
- Polskie „{count} dni” bez odmiany → po hiszpańsku „1 día / 2 días”; prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Recoge/Colecciona puntos” (zbieraj punkty) | „Gana puntos”; „colecciona stickers” (to OK – kolekcja) |
| „Marca/Tacha la tarea” (odhaczyć zadanie) | „Marca la misión como hecha” / „¡Lo hice!” |
| „Paquete” (paczka) | „sobre” („sobre de stickers”) – jak sobres de cromos/figuritas |
| „Motivo” (motyw) | „tema” („Tema oscuro” – jak Android) |
| „Serie” dla dni z rzędu | „racha” (jak Duolingo); „serie” nigdy |
| „Serie” dla powtarzania zadania | „repetición” („Dejar de repetir”) |
| „Confirmar” dla „Zatwierdź” w obu znaczeniach | „Aprobar” (zatwierdź) vs „Aceptar” (zalicz po terminie) |
| „Apellido” / „nombre familiar” (nazwa rodziny) | „nombre de la familia” (apellido = nazwisko!) |
| „No tienes tareas.” (Brak zadań) | „Hoy no hay misiones. ¡Disfruta el día!” |
| „¿Estás seguro de que quieres…?” w każdym oknie (+ problem rodzaju) | „¿Eliminar esta misión?” |
| „Ups, algo ha ido/salió mal” (czas przeszły regionalny) | „Algo no funcionó” → lepiej „No se puede … ahora. Inténtalo de nuevo.” |
| rzeczowniki odczasownikowe („la eliminación de la cuenta”, „la realización”) | czasownik („Eliminar cuenta”, „cuando eliminas tu cuenta”) |
| „Romper la alcancía” dosłownie wszędzie | OK w zabawie; neutralnie „abrir la alcancía” |
| zdrobnienia („tiendita”, „stickercito”, „puntitos”) | „tienda”, „sticker”, „puntos” (zdrobnienia brzmią protekcjonalnie lub regionalnie) |
| „Booster” | „sobre” |
| „Persona mayor” jako „dorosły” | „adulto” – „persona mayor” = senior! |
| „Padre” jako ogólny „rodzic” w l.poj. | „mamá o papá” (dziecko), „madre o padre”, „adulto” (rodzic/ustawienia) |
| „Logarse”, „loguearse” | „Iniciar sesión” / „Cerrar sesión” |
| szyk polski i dużo „własnego” („swoje zadania”) | hiszpański bez nadmiaru zaimków dzierżawczych („tus misiones” raz, potem bez) |
| „Hacer la misión” (zrobić zadanie) | „Completar la misión”, „cumplir la misión” |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **tareas del hogar / domésticas / de la casa**, **quehaceres**, **labores (domésticas)**, **oficios** (Kolumbia/Wenezuela = obowiązki domowe), **faenas**, **obligaciones** (domowe), **deberes** (ES = praca domowa / obowiązki), **trabajo(s) doméstico(s)**, **mandados** (MX = sprawunki), **responsabilidades** jako nazwa misji. **„Tarea”** nie jest głównym terminem (LA = praca domowa ze szkoły; „tareas” kojarzy się z obowiązkami) – zawsze **misión**.
- Wyjątek prawny: „obligación legal” (art. 6 ust. 1 lit. c RODO, brzmienie EUR-Lex ES) – regex łapie tylko „obligaciones domésticas/del hogar”.
- Regexy w `work/es/glossary-es.json` → `forbidden` (zawierają też słowa regionalne: vosotros, pegatina, hucha, coger…).

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Aprobar** („Aprobada”); „Zalicz” (po terminie) = **Aceptar** („Aceptar por {points} pts”, „¡Aceptada!”) – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Devolver** (łagodnie; dziecko widzi „Inténtalo otra vez”), nie „Rechazar”.
- „Zrobiłem/Zrobiłam” = **„¡Lo hice!”** – jedna forma bez rodzaju (max 12; „¡Lo he hecho!” 13 się nie mieści i jest tylko hiszpańskie). Rozumiane i używane wszędzie (dubbing, gry). Przełącznik rodzaju zbędny.
- Seria (dni z rzędu) = **racha**; tarcza = **escudo**; powtarzanie zadania = **repetición**.
- Do dziecka „un adulto”, „alguien mayor de tu familia”, „mamá o papá”; „persona mayor” nie (senior), „los grandes” nie (regionalne).
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Código de mamá o papá”** (21). Instrukcje cytują dokładnie to brzmienie w cudzysłowie “…”.
- **Zakładka ustawień** (max 10): **„Ajustes”** (7); nagłówek ekranu też „Ajustes”. „Configuración” (13) się nie mieści.
- **Zakładka nagród** (max 10): **„Premios”** (7); główny termin `reward` = **premio** wszędzie (spójnie z zakładką; dzieci mówią „premio”).
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu): **„Invítame un café”** (16) – jak hiszpańska wersja BMC; URL tylko w kodzie.
- **Przykład kwot**: 10 zł ≈ **2 €** (Hiszpania); w Ameryce Łacińskiej różne waluty, więc w tekstach i sklepie **bez waluty** („dinero real”, nie „2 €”/„$”). Symbol „$” myli (USD/MXN/ARS…).
- Dom: „en casa de mamá”, „en casa de papá”, „dos casas”; w sklepie neutralnie „para familias con dos casas”. Nie „hogar” jako termin (kojarzy się z „tareas del hogar”).
- Karta sklepu: jak en/de – tienda i sobres zawsze „con puntos, nunca con dinero real”; sobres to nagroda za rachę, nie zakup.
- „Dispositivo” w tekstach rodzica; do dziecka „teléfono” lub „tableta”.
- Konto: „cuenta”; aplikacja: „app” (RAE akceptuje; krócej niż „aplicación”, oba OK).
- Katalog: nazwy stickerów – zwykła pisownia; gry słów zastępować hiszpańskimi; jedzenie i zwierzęta z różnymi nazwami regionalnymi (melocotón/durazno, patata/papa, zumo/jugo, judías/frijoles/porotos, cacahuete/maní, aguacate/palta, fresa/frutilla, autobús/camión/guagua/colectivo) – wybierać słowo rozumiane wszędzie albo inny obiekt (np. zamiast brzoskwini/fasoli – „manzana”, „plátano”, „uva”, „sandía”).
- Uwaga na słowa neutralne w ES, wulgarne/dwuznaczne w LA: coger, concha, pico, polla (ES = kurczątko!), bicho, cajeta, paja, chucha, pisar, verga – nie używać w nazwach naklejek.

## Przykłady z aplikacji (dobre)
- „¡Lo hice!” (duży przycisk dziecka)
- „Misiones divertidas en familia: los niños ganan puntos, coleccionan stickers y eligen premios. Sin anuncios.” (sklep)
- „Sin internet. “¡Lo hice!” se guardará en este teléfono y se enviará después.”
- „Hoy no hay misiones. ¡Disfruta el día!”
- „¡El escudo salvó tu racha!” (wyjątek czasu przeszłego – krótki okrzyk, rozumiany wszędzie)
- „Aceptar por 20 pts” / „Aprobar” / „Devolver”
- „¡Abre tu sobre!”

## Źródła prawne
- RODO (Reglamento General de Protección de Datos) na EUR-Lex, ES: https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679. Terminy: „responsable del tratamiento”, „encargado del tratamiento”, „interesado”, „datos personales”, „consentimiento”, „obligación legal”, „interés legítimo”, „autoridad de control”.
- Organ ochrony danych (Hiszpania): Agencia Española de Protección de Datos (AEPD) – https://www.aepd.es ; prawo krajowe: Ley Orgánica 3/2018 (LOPDGDD; zgoda dziecka od 14 lat) – https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en/de/uk.
- Ameryka Łacińska: poza RODO (własne ustawy, np. MX LFPDPPP, AR Ley 25.326, CO Ley 1581) – nie dopisywać treści prawnej, której nie ma w pl (decisions.md, en).
- Google Play – zasady programu dla rodzin (ES): https://support.google.com/googleplay/android-developer/answer/9893335?hl=es (es-419: `?hl=es-419`).

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Código de mamá o papá”; powrót do rodzica: „Volver con mamá o papá”; „Cambiar a cuenta infantil”.
- Zakładki: Ajustes, Premios, Tienda, Perfil, Hoy, Misiones. Rola admina: „Ceder el rol de admin”; sekcja „Adultos de la familia”.
- Powtarzające się problemy: „teléfono” zamiast „dispositivo”, kalki („se quedan”, „a nivel técnico”), niejasny podmiot („Verá…”), „Reembolsar” sugeruje prawdziwe pieniądze → „Devolver puntos”; w sklepie „elegir”, nie „comprar”.
- Katalog: unikać mariquita, paja, noria; latawiec „cometa (de papel)”; Mandarynka-kaczka = „Pato mandarín”, Czubatka-kura = „Polaca moñuda”; ramki „Marco: …”, okrągłe „Aro de…”; słowa regionalne bez neutralnego odpowiednika (zorrillo, patinete, papas fritas, aguacate) zostawione.
- Kod: odpowiedź rezygnacji z listy testerów = „baja”; mailto „Eliminar cuenta”; album.to_go potrzebuje `plural` w źródle; parent_kid.fallback_title daje „Niño o niña lo verá…” (zły szyk); parent_today.task_from_day może wymagać „del {day}”; przełącznik rodzaju „zrobiłem/am” zbędny (obie „¡Lo hice!”).
- Do poprawy w polskim oryginale: page_delete.in_app_p1 opisuje przycisk „Przekaż rolę administratora i usuń tylko moje konto”, którego w aplikacji nie ma (jest „Przekaż rolę administratora”, potem „Usuń konto”).
