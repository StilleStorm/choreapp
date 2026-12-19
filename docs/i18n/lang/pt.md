# Portugalski (pt) – karta języka

Status: **stable** (fala 3, 2026-12-15)

## Wariant i rynek
- **Jeden tekst `pt` dla Portugalii i Brazylii** (karty sklepu pt-PT i pt-BR dostają ten sam tekst; Android bierze zasób `pt` dla obu). Nie piszemy ani „czystego” pt-PT, ani „czystego” pt-BR, tylko **część wspólną**: gramatykę i słowa, które w obu krajach są naturalne albo przynajmniej zwyczajne.
- Uzasadnienie: nazwa z names.md – **„Missões em família” / „Missões”** – jest identyczna w obu wariantach i brzmi naturalnie w obu, więc nazwa niczego nie przesądza. Brazylia to rynek ok. 20× większy, Portugalia jest w UE (RODO, nasz główny obszar prawny). Osobne wersje to podwójny koszt przeglądu i dwa źródła błędów; zgodnie z zasadą „najprostsze poprawne” robimy jeden tekst neutralny. Gdy testerzy z jednego kraju zgłoszą, że tekst brzmi obco – dopiero wtedy wariant `pt-PT` lub `pt-BR` jako nakładka na różniące się klucze.
- Pisownia: **Acordo Ortográfico 1990** (obowiązuje w obu krajach): „coleção”, „ação”, „ótimo”, „direção”; nigdy „colecção”, „acção”, „óptimo”.
- **Słowa z różnym akcentem (é/ê, ó/ô)** w obu wariantach – omijać, bo każda forma wygląda jak „pisownia drugiego kraju”: prémio/prêmio, bónus/bônus, bebé/bebê, ténis/tênis, génio/gênio, económico/econômico, fenómeno/fenômeno, António/Antônio, Amazónia/Amazônia. (Wspólne, OK: „sequência”, „família”, „você” – ale patrz forma zwracania się.)
- **Słowa różne w obu krajach → wybór neutralny:**

  | pt-PT | pt-BR | Piszemy |
  |---|---|---|
  | telemóvel | celular | **telefone**; technicznie **dispositivo** |
  | ecrã | tela | przebudować („aqui”, „nesta página”, „no ecrã/tela” unikać) |
  | Definições | Configurações | **Ajustes** (iOS pt-BR; w PT zrozumiałe) |
  | guardar | salvar | **Guardar** (w BR zrozumiałe; „salvar” w PT = ratować) |
  | eliminar | excluir | **Apagar** (oba kraje, jak WhatsApp) |
  | transferir | baixar | **instalar** / „abrir” |
  | partilhar | compartilhar | **enviar**, „mostrar” |
  | registar | cadastrar / registrar | **criar conta** |
  | utilizador | usuário | „pessoa”, „conta”, „membro da família” – albo przebudować |
  | palavra-passe | senha | **senha** (w PT rozumiane: PIN, kod) |
  | aplicação (a app) | aplicativo (o app) | unikać rzeczownika (różny rodzaj!): „aqui”, „{app_name}” bez rodzajnika |
  | mealheiro | cofrinho | **cofrinho** (w PT rozumiane: „cofre” + zdrobnienie) |
  | cromo / autocolante | figurinha / adesivo | **sticker** (patrz glosariusz) |
  | caderneta | álbum de figurinhas | **álbum** |
  | mamã / papá | mamãe / papai | **mãe / pai** (dziecko mówi tak w obu krajach) |
  | miúdo | garoto, guri, moleque | **criança**, „filho/filha” |
  | equipa | equipe | unikać („família”, „todos”) |
  | apelido (= nazwisko) | apelido (= przezwisko), sobrenome | **nigdy „apelido”**; „nome da família” |
  | pequeno-almoço, sumo, gelado, autocarro, casa de banho, comboio | café da manhã, suco, sorvete, ônibus, banheiro, trem | w katalogu i przykładach wybierać inny obiekt („maçã”, „bolo”, „bicicleta”) |
  | dinheiro a sério | dinheiro de verdade | **dinheiro de verdade** (nigdy „dinheiro real” – w BR „real” to waluta) |

- **Gramatyka różniąca warianty – omijać:**
  - forma ciągła: „está a carregar” (PT) / „está carregando” (BR) → czas prosty, rzeczownik albo „Aguarde…”; nigdy gerundium ani „a + bezokolicznik” w etykietach („Carregando…”/„A carregar…” → **„Um momento…”**),
  - zaimki nieakcentowane: „Ajuda-me” (PT) / „Me ajuda” (BR) → zdania bez klityk, gdzie się da („Peça ajuda a um adulto”, „Isto fica guardado”); jeśli trzeba – enklityka po czasowniku w trybie rozkazującym 3. os. („Avise-nos”) jest poprawna w obu,
  - rodzajnik przed zaimkiem dzierżawczym („o seu perfil” PT / „seu perfil” BR) → z rodzajnikiem (poprawne i naturalne także w BR) albo bez dzierżawczego („o perfil”, „os pontos”) – portugalski i tak rzadko go potrzebuje,
  - „a gente” (BR) – nie; „nós”/1. os. l.mn. („Vamos…”, „Guardamos…”),
  - „para” vs „a” po czasownikach ruchu i dawania („ir para casa”, „dar a alguém”) – „dar ao pai” poprawne w obu; „ir à loja” / „ir para a loja” – oba OK.
- Daty, liczby, waluty, dni tygodnia i miesiące wyłącznie przez Intl (pt-BR „1.000”, pt-PT „1000”/„1 000” – nie wpisywać ręcznie). Dni tygodnia i miesiące małą literą (AO90 w obu).
- Nazwa aplikacji: **„Missões”** (pod ikoną, `{app_name}`), w sklepie **„Missões em família”** (names.md). Nie tłumaczyć, nie odmieniać. To l.mn. rodzaju żeńskiego i zwykłe słowo – nie pisać „a Missões é…”/„o Missões”: bez rodzajnika i nie jako podmiot zdania z orzeczeniem w l.poj.; przebudować („Com {app_name}, …”, „Em {app_name} …”, „Boas-vindas!”).

## Forma zwracania się
- **do rodzica: 3. osoba l.poj. bez zaimka** – formy czasownika jak dla „você”, ale **słowa „você” nie piszemy**, ani „o senhor / a senhora”: „Adicione uma missão”, „Pode alterar isto em Ajustes”, „A sua conta”, „Tem 3 missões para aprovar”.
  - Uzasadnienie: to jedyna forma natywna w obu krajach. W BR to zwykłe „você” (Google, Nubank, Family Link pt-BR: „Adicione”, „Você pode…”). W PT 3. osoba bez zaimka to standard uprzejmy w oprogramowaniu (Android, Apple, Family Link pt-PT: „Pode alterar…”, „a sua conta”), natomiast wypisane „você” bywa odbierane jako zdystansowane lub nieuprzejme, a „o senhor” brzmi jak urząd. „Tu” do dorosłego w BR jest regionalne, w PT do obcego dorosłego zbyt poufałe.
  - Przyciski i akcje rodzica/systemu: **bezokolicznik** („Guardar”, „Adicionar missão”, „Aprovar”, „Cancelar”) – standard Android/iOS w obu wariantach. Tryb rozkazujący 3. os. („Adicione…”) w podpowiedziach i instrukcjach.
- **do dziecka: bez bezpośredniej formy, gdzie się da; jeśli się nie da – 3. osoba (jak u rodzica).**
  - Problem: dziecku w PT mówi się „tu” („Abre o teu pacote!”), w BR „você” („Abra seu pacote!”). „Tu/teu” jest w BR regionalne (Południe, Północ) i w piśmie brzmi obco; 3. osoba w PT brzmi do dziecka odrobinę „szkolnie”. Jedna forma musi więc być rzadka.
  - Kolejność środków (od najlepszego):
    1. **1. os. l.mn. „Vamos…”** – identyczna w obu krajach i ciepła: „Vamos abrir o pacote!”, „Vamos começar?”;
    2. **głos dziecka (1. os. l.poj.)** w przyciskach: „Consegui!”, „Quero esta!”, „Já tenho o código”;
    3. **zdania bezosobowe, rzeczowniki, wykrzyknienia**: „+20 pontos!”, „Sequência de 7 dias!”, „Hoje não há missões. Dia livre!”, „Pacote novo!”;
    4. **bezokolicznik** w przyciskach: „Abrir pacote”, „Escolher tema”;
    5. dopiero na końcu **3. osoba bez zaimka**: „Ganhou 20 pontos!”, „Escolha um tema” – nigdy „tu/teu/tua/ganhaste/abre” i nigdy wypisane „você”.
  - Zaimki dzierżawcze do dziecka: raczej rodzajnik bez dzierżawczego („a coleção”, „os pontos”, „o álbum”); jeśli trzeba – „o seu/a sua” (nie „teu/tua”).
- `who: both`: bezosobowo (bezokolicznik, rzeczownik) – „Sem internet”, „Tentar de novo”.
- `who: public` (sklep, strony prawne, maile): jak do rodzica – 3. os. bez zaimka; do całej rodziny w mailach testerów **„vocês”** (l.mn. jest wspólne dla PT i BR – w PT „vós” jest archaiczne).
- Rodzaj: unikać form z ukośnikiem i „inkluzywnych” (bem-vindo/a, menin@, menines, todxs). „Bem-vindo!” → **„Olá, {name}!”** albo „Boas-vindas!”. Męski generyczny l.mn. („os pais”, „as crianças” – to i tak ż.) dopuszczalny.
- Imię: „Olá, {name}!” – portugalski nie ma wołacza, imię się nie odmienia.

## Typografia
- Cudzysłowy: **“…”**, wewnętrzne **‘…’** (BR standard; w PT obok «…» równie powszechne w tekstach cyfrowych). Kropka/przecinek po cudzysłowie zamykającym, chyba że należy do cytatu. W krótkich etykietach bez cudzysłowów.
- Myślnik: **travessão (—) ze spacjami** we wtrąceniach („A sequência — 7 dias — continua”); w UI lepiej przecinek, dwukropek lub nawias. W tytule sklepu nie ma myślnika (names.md).
- Brak spacji przed ! ? : ;. Wielokropek „…” jednym znakiem.
- **Wielka litera tylko na początku** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Adicionar missão”, nie „Adicionar Missão”) – standard Google w obu wariantach. Wyjątek: tytuł sklepu i `{app_name}` z names.md. Nazwy zakładek cytowane w zdaniu: wielką literą bez cudzysłowu („em Ajustes”) albo w “…”.
- Polskie „Ty/Twój” wielką literą → nigdy; i tak pomijamy zaimki.
- Skrót punktów: **„pts”** bez kropki, ze spacją („50 pts”); gdzie jest miejsce – „pontos”.
- Liczby, daty, godziny: Intl (pt-BR i pt-PT różnią się separatorami tysięcy i formatem godziny „14h”/„14:00” – nie wpisywać ręcznie). „{time}” wstawia kod.
- Apostrof prawie nie występuje (tylko w nazwach obcych) – ’ (U+2019).

## Długość
- Portugalski jest ok. 20–30% dłuższy niż polski (jak es). Zakładki `max: 10`: „Configurações” (13), „Definições” (10, tylko PT), „Recompensas” (11), „Prémios/Prêmios” (różny akcent) → patrz Ustalenia.
- Nie skracać kropką („Config.”, „Recomp.”); przeformułować.

## Liczba mnoga
- Intl.PluralRules('pt'): **one, many, other** – wszystkie trzy obowiązkowe.
  - one: 1 → „{count} ponto”, „{count} dia”, „{count} missão nova”;
  - many: wielkie okrągłe liczby (1 000 000, zapis kompaktowy „1 mi”) → w praktyce **ta sama forma co other**; wpisywać zawsze, kopiując other (formalnie „1 milhão **de** pontos” – w aplikacji takie liczby nie występują);
  - other: 2+, ułamki → „{count} pontos”, „{count} dias”, „{count} missões novas”.
- **Pułapka zera (do etapu kodu):** CLDR dla `pt` (= pt-BR) daje **„one” dla 0 i dla 0–1,99** (i = 0 lub 1), czyli Intl wybierze „0 ponto”, „1,5 ponto”. W obu wariantach poprawnie jest **„0 pontos”**. `pt-PT` ma regułę jak en (tylko 1 = one). Kod musi: albo używać reguł `pt-PT` dla wyboru formy, albo obsługiwać 0 osobno (lepiej i tak: „Ainda sem pontos”). Tłumacz pisze formy normalnie (one = 1), notatka dla kodu w `note`.
- Przymiotnik i imiesłów zgadzają się z liczbą i rodzajem („1 missão aprovada”, „3 missões aprovadas”; „1 sticker novo”, „3 stickers novos”) – formy piszemy dla całego zdania.
- Polskie „{count} dni” bez odmiany → po portugalsku „1 dia / 2 dias”; prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Recolha/Junte pontos” (zbieraj punkty) | „Ganhar pontos”; „colecionar stickers” (to OK – kolekcja) |
| „Faça a tarefa” / „Realize a missão” (zrób/zrealizuj zadanie) | „completar/cumprir a missão”; do dziecka „Consegui!” |
| „Marque/risque a tarefa” (odhaczyć) | „marcar como feita” |
| „Confirmar” dla „Zatwierdź” | **„Aprovar”** (zatwierdź) vs **„Aceitar”** (zalicz po terminie) |
| „Série” dla dni z rzędu | **„sequência”** („7 dias seguidos”) |
| „Série” dla powtarzania zadania | **„repetição”** („Parar de repetir”) |
| „Motivo” (motyw) | **„tema”** |
| „Embalagem / pacotinho / booster” (paczka) | **„pacote”** („pacote de stickers”) |
| „Apelido da família” / „nome de família” (nazwa rodziny) | **„nome da família”** (apelido = nazwisko w PT, przezwisko w BR) |
| „Não tem tarefas.” (Brak zadań) | „Hoje não há missões. Dia livre!” |
| „Tem a certeza de que quer…?” / „Tem certeza…?” (PT vs BR!) w każdym oknie | „Apagar esta missão?” |
| rzeczowniki odczasownikowe („a eliminação da conta”, „a realização”) | czasownik („Apagar conta”, „quando apagar a conta”) |
| „Ups, algo correu mal” (PT) / „deu errado” (BR) | „Não foi possível guardar. Tente de novo.” |
| zdrobnienia z polskiego („lojinha”, „pontinhos”, „stickerzinho”) | „loja”, „pontos”, „sticker” („cofrinho” to wyjątek – to słowo, nie zdrobnienie) |
| polski szyk i nadmiar „swój” („as suas missões, o seu cofrinho”) | dzierżawczy raz albo wcale („as missões”, „o cofrinho”) |
| „Pessoa adulta” / „os mais velhos” | „um adulto”, „um adulto da família” |
| „Logar”, „logar-se”, „fazer login” | „Entrar” / „Sair” (oba kraje) |
| „Família” w każdym zdaniu jak pl „rodzina” | tylko tam, gdzie niesie sens |
| „Reembolsar” (zwrot punktów) – sugeruje pieniądze | „Devolver pontos” |
| „Comprar” w sklepie dziecka | „trocar por pontos”, „escolher” |
| „Fica/Ficam” jako kalka „zostają” („Os pontos ficam”) | „Os pontos não se perdem”, „continuam guardados” |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **tarefa(s)** (też jako główny termin – w BR „tarefa” = praca domowa ze szkoły, „tarefas” = obowiązki), **tarefas domésticas / de casa**, **afazeres (domésticos)**, **lida (da casa)**, **trabalhos de casa** / **TPC** (PT = praca domowa), **lição de casa**, **dever(es) de casa**, **obrigações (domésticas)**, **serviço(s) de casa / domésticos**, **faxina**, **responsabilidades** jako nazwa misji. Zawsze **missão**.
- Także zakazane (regionalne lub pułapki): telemóvel, celular, mealheiro, figurinha, cromo, autocolante, mamãe/papai, mamã/papá, apelido, utilizador/usuário, aplicativo, prémio/prêmio, bónus/bônus, wypisane „você” i „o senhor/a senhora”, „tu/teu/tua” do dziecka.
- Wyjątek prawny: „obrigação jurídica” (art. 6 ust. 1 lit. c RODO, brzmienie EUR-Lex PT) – regex łapie tylko „obrigações domésticas/de casa”; „deveres” tylko w połączeniu „de casa”.
- Regexy w `work/pt/glossary-pt.json` → `forbidden`.

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- **Wariant:** jeden tekst neutralny PT+BR (patrz wyżej); rodzic = 3. os. bez zaimka, dziecko = „Vamos…”/głos dziecka/bezosobowo, w ostateczności 3. os.
- „Zatwierdź” = **Aprovar** (stan „Aprovada”); „Zalicz” (po terminie) = **Aceitar** („Aceitar”, „Aceitar por {points} pts”). Rozróżnienie approve/pass_late celowe.
  - UWAGA: imiesłów od „aceitar” różni się (PT „aceite”, BR „aceita/aceito”) → w statusach i toastach **bez imiesłowu**: „Conta, mesmo com atraso”, „+{points} pts (com atraso)” („valeu” nie – w BR potocznie „dzięki”); tłumacz buduje zdanie z „contar” albo z rzeczownikiem („Missão com atraso: +20 pts”).
- „Odrzuć / do poprawki” = **Devolver** (łagodnie; stan „Devolvida”; dziecko widzi „Tentar outra vez” / „Vamos tentar outra vez?”), nie „Rejeitar/Recusar”.
- „Zrobiłem/Zrobiłam” = **„Consegui!”** (9) – jedna forma bez rodzaju, okrzyk dumy, identyczny w PT i BR. Przełącznik rodzaju zbędny (ukryć w kodzie dla pt).
- Seria (dni z rzędu) = **sequência**; tarcza = **escudo**; powtarzanie zadania = **repetição**.
- Do dziecka „adult” vs „grown-up”: w tekstach dziecka **„a mãe ou o pai”**, **„um adulto da família”**; w tekstach rodzica „adulto” (członek rodziny), „pais” (l.mn.). Nie „responsável” (urzędowe, BR szkolne), nie „encarregado de educação” (PT szkolne).
- **Przycisk powitalny dziecka** („Mam kod od rodzica”, max 24): **„Código da mãe ou do pai”** (23). Wzór de/es/fr (kod od mamy lub taty); „mãe/pai” wspólne dla PT i BR. Instrukcje i `login.reset_hint` cytują dokładnie to brzmienie w “…”. (Odrzucone: „Tenho um código dos pais” – 24, ale „pais” myli się z „país”; „Tenho código de adulto” – nienaturalne.)
- **Zakładka ustawień** (max 10): **„Ajustes”** (7) – nazwa ustawień w iOS pt-BR, w PT zrozumiała i neutralna. Nagłówek ekranu też **„Ajustes”** (spójnie; „Configurações” brzmi brazylijsko, „Definições” portugalsko).
- **Zakładka nagród** (max 10): **„Mimos”** (5) – „mimo” = mała nagroda/przyjemność, potoczne i ciepłe w obu krajach („ganhar um mimo”). „Recompensas” (11) się nie mieści, „Prémios/Prêmios” ma różny akcent (każda forma = „pisownia drugiego kraju”). Nagłówek ekranu i termin w zdaniach: **„Recompensas” / „recompensa”** (identyczne w obu). Do sprawdzenia w przeglądzie naturalności (czy „Mimos” jako zakładka rodzica nie brzmi zbyt infantylnie; plan B: „Recompensa” l.poj. – 10 znaków).
- **Link wsparcia** (styl Buy Me a Coffee, bez nazwy serwisu): **„Apoie com um café”** (17) – 3. os. bez zaimka i bez klityki, więc wspólne dla PT i BR („Pague-me um café” PT-szyk, „Me pague um café” BR-szyk). URL tylko w kodzie.
- **Przykład kwot:** 10 zł ≈ **2 €** (Portugalia) ≈ **R$ 15** (Brazylia). W tekstach i sklepie **bez waluty** („dinheiro de verdade”, nie „2 €”/„R$”).
- Dom: „na casa da mãe”, „na casa do pai”, „duas casas”; w sklepie „para famílias que vivem em duas casas”. Nie „lar” jako termin.
- Karta sklepu: jak en/de/es – loja i pacotes zawsze „com pontos, nunca com dinheiro de verdade”; pacotes to nagroda za sequência, nie zakup.
- „Dispositivo” w tekstach rodzica; do dziecka „telefone” lub „tablet” (oba kraje: „o tablet”).
- Kod: „código de 6 dígitos”, „código QR” (oba kraje).
- Konto: „conta”; logowanie: „Entrar”/„Sair”; e-mail: „e-mail”; hasło: „senha”.
- Dzieci: „criança(s)”; zakładka „Crianças” (8); „filho/filha” tylko przy relacji.
- Katalog: nazwy naklejek bez słów regionalnych (lista w tabeli wyżej) i bez słów niewinnych w jednym kraju, a wulgarnych/dwuznacznych w drugim: **rapariga** (PT dziewczyna, BR wulgarne), **puto** (PT chłopak, BR wulgarne), **bicha** (PT kolejka, BR obraźliwe), **cueca** (PT majtki damskie / BR męskie), **pica** (PT zastrzyk), **cacete**, **bunda**, **propina** (PT czesne, BR łapówka), **camisola** (PT sweter, BR koszula nocna), **durex**, **fixe** (PT slang), **legal** (BR slang). Mandarynka-kaczka = „pato-mandarim”; kaczka/kura czubatka według albumu.
- Do etapu kodu: pułapka zera w Intl.PluralRules('pt'); ukrycie przełącznika rodzaju (Consegui!); słowo rezygnacji z maili testerów: „cancelar” (do ustalenia przy tłumaczeniu api); format godziny przez Intl.

## Przykłady z aplikacji (dobre – wzorcowe, nie z przeglądu)
- „Consegui!” (duży przycisk dziecka)
- „Missões divertidas em família: as crianças ganham pontos, colecionam stickers e escolhem recompensas. Sem anúncios.” (sklep)
- „Sem internet. O “Consegui!” fica guardado neste telefone e é enviado depois.”
- „Hoje não há missões. Dia livre!”
- „O escudo salvou a sequência!”
- „Aceitar por 20 pts” / „Aprovar” / „Devolver”
- „Vamos abrir o pacote!”
- „Pode alterar isto em Ajustes.” (rodzic)

## Źródła prawne
- RODO (Regulamento Geral sobre a Proteção de Dados, RGPD) na EUR-Lex, PT: https://eur-lex.europa.eu/legal-content/PT/TXT/?uri=CELEX:32016R0679 (wersja UE = portugalski europejski; terminy RGPD obowiązują także w neutralnym tekście). Terminy: „responsável pelo tratamento”, „subcontratante”, „titular dos dados”, „dados pessoais”, „consentimento”, „obrigação jurídica”, „interesses legítimos”, „autoridade de controlo”. W BR „autoridade de controle” – w tekstach prawnych zostaje brzmienie EUR-Lex.
- Organ ochrony danych (Portugalia): Comissão Nacional de Proteção de Dados (CNPD) – https://www.cnpd.pt ; prawo krajowe: Lei n.º 58/2019 (zgoda dziecka od 13 lat) – https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982
- Organ wiodący dla aplikacji: UODO (Polska) – w tekstach prawnych z oryginalną nazwą, jak w en/de/uk/es.
- Brazylia: poza RODO – LGPD (Lei n.º 13.709/2018, https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm), organ ANPD (https://www.gov.br/anpd). Nie dopisywać treści prawnej, której nie ma w pl (decisions.md, en); źródło tylko terminologiczne.
- Google Play – zasady programu dla rodzin: pt-BR https://support.google.com/googleplay/android-developer/answer/9893335?hl=pt-BR ; pt-PT https://support.google.com/googleplay/android-developer/answer/9893335?hl=pt-PT

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: „Código da mãe ou do pai” (23) – potwierdzony, cytowany identycznie w hint_* i login.reset_hint; „Mimos” (zakładka nagród) zostaje, plan B „Recompensa”.
- Zakładki: rodzic Hoje/Semana/Missões/Crianças/Mimos/Ajustes; dziecko Pontos/Loja/Perfil; powrót do rodzica „Passar à mãe ou ao pai”, przełącznik „Passar para a conta da criança”.
- Kalki: „o seu telefone” po „a criança” czyta się jako telefon dziecka → „este telefone”; klityki („quando a mostrar”) i „encontramos/encontrámos” – przeformułować; urywane rzeczowniki („Em envio…”) → „Envio pendente”.
- „Aceitar” zarezerwowane dla zadań po terminie (nie dla przyszłego dnia); „Agendada para” zamiast „Marcada para” (kolizja z „marcar como feita”).
- Różnice PT/BR wykryte w katalogu: autocarro/ônibus, bonde/eléctrico, sorvete/gelado, brócolo/brócolis, desporto/esporte, pequeno-almoço/café da manhã – rozwiązane neutralnie („Gelato”, „Jogos e brincadeiras”, „Lanche”, „Brócolo”); „veado” (obraźliwe w BR) → „Cervinho”; „coroa de flores” = wieniec pogrzebowy → „Grinalda”.
- Katalog: Mandarynka (kaczka mandarynka ≠ owoc), Czubatka (kura vs kaczka) per album; „Piu-piu” to Tweety → „Pintinho”; łączyć rzeczowniki przez „de” („Avatares de patos”); ramki zaczynać od „Moldura: ” (kod obcina prefiks).
- Do etapu kodu: Intl.PluralRules('pt') daje „one” dla 0 → „0 ponto”; użyć reguł pt-PT lub obsłużyć 0 osobno; ukryć przełącznik rodzaju „Consegui!”.
- Do etapu kodu: słowo rezygnacji z maili testerów „cancelar”; nazwa przełącznika Androida „Permitir desta fonte” (BR) vs „Permitir a partir desta fonte” (PT) – tekst użyty BR.
- Do etapu kodu: dodać formę liczby mnogiej do album.to_go (oryginał PL); sprawdzić, czy drugi dorosły używa „Código da mãe ou do pai” czy osobnego przycisku „Outro adulto? Tenho código” (invite_sheet.hint_join_parent).
- „Espaço Económico Europeu” zostaje w stronie prywatności (oficjalny tekst EUR-Lex), mimo reguły unikania różnic pisowni; „Arrasei!” (theme.idols.done_label) to brazylijski slang – do rozważenia.
