# Français (fr) – karta języka

Status: **stable** (fala 1, 2026-12-15)

Konwencja tej karty: wąska twarda spacja U+202F jest w przykładach wpisana jako prawdziwy znak (niewidoczny – sprawdzać edytorem/skryptem, nie okiem).

## Wariant i rynek
- **Jeden tekst dla Francji, Belgii, Szwajcarii, Luksemburga i Kanady** (karty sklepu fr-FR i fr-CA dostają ten sam tekst). Norma: francuski standardowy (Francja), pisownia tradycyjna lub zreformowana 1990 – obie poprawne; nie mieszać w jednym tekście (domyślnie tradycyjna: „connaître”, „s’il te plaît”).
- Unikamy słów, które różnią się między krajami albo znaczą co innego:
  - posiłki: „déjeuner / dîner / souper” = w FR obiad/kolacja, w BE, CH i QC śniadanie/obiad/kolacja → **„petit-déjeuner”, „repas du midi”, „repas du soir”** (albo pora: „le matin”, „le soir”),
  - liczebniki „septante / huitante / nonante” (BE, CH) vs „soixante-dix…” (FR, QC) → zawsze **cyfry**,
  - telefon: „portable” (FR) / „cellulaire” (QC) / „natel” (CH) → **„téléphone”**,
  - „courriel” (QC, oficjalne) / „mail”, „mél” (FR) → **„e-mail”, „adresse e-mail”** (rozumiane wszędzie, standard Google/Android FR); nigdy „mail” ani „mél”,
  - naklejka: „sticker” (FR, potocznie), „collant” (QC), „gommette” (FR, przedszkolne kształty) → **„autocollant”** (rozumiane wszędzie),
  - „fin de semaine” (QC) / „week-end” → „week-end” (rozumiane w QC); lepiej „samedi et dimanche”, gdy pasuje,
  - „magasin” / „dépanneur” (QC) → w aplikacji **„boutique”** (jak w grach),
  - „Père Noël” jest wspólny dla wszystkich krajów – w katalogu OK; „Saint-Nicolas” (BE, północ FR) tylko opisowo.
- Waluty: euro (FR, BE, LU), frank szwajcarski (CH), dolar kanadyjski (QC) → w tekstach unikać kwot, gdzie się da.
- Daty, liczby, dni tygodnia i miesiące wyłącznie przez Intl (fr).
- Nazwa aplikacji: **„Ça y est !”** (pod ikoną, `{app_name}`), w sklepie **„Ça y est ! – Mes missions”** (names.md). Przed „!” wąska twarda spacja U+202F. Nie tłumaczyć, nie odmieniać.
- Uwaga: „Ça y est !” to okrzyk, nie rzeczownik. Zdania typu „Ça y est ! est gratuite” są niemożliwe – zawsze „l’appli « Ça y est ! »” albo przebudować zdanie („Bienvenue !”, „Dans l’appli, …”). Ten sam okrzyk jest przyciskiem dziecka (patrz Ustalenia) – jak w en („I Did It!”).

## Forma zwracania się
- do dziecka: **tu**, krótko, ciepło, z radością; tryb rozkazujący w zachętach i instrukcjach jest OK („Ouvre ta pochette !”). „Vous” do dziecka brzmiałoby jak szkoła albo urząd.
- do rodzica: **vous** (małą literą w UI), uprzejmie i rzeczowo, bez korporacyjnej sztywności („Ajoutez une mission”, „Vous pouvez…”).
- Uzasadnienie: we francuskich interfejsach standardem wobec dorosłych jest „vous” – Android/Google (w tym Family Link), Apple, aplikacje rodzinne i szkolne (Pronote, Doctolib, Famileo), większość sklepów i usług. „Tu” do nieznanego dorosłego (styl Duolingo, niektórych start-upów) w Belgii i Szwajcarii brzmi poufale, a w aplikacji dla rodziców 30–45 lat byłoby ryzykiem. W Kanadzie „vous” w aplikacjach też jest normą. Mieszanie form nie razi, bo ekrany rodzica i dziecka są osobne (`who`).
- `who: both`: jeśli czyta głównie dziecko – „tu”; inaczej bezosobowo (bezokolicznik, rzeczownik: „Recommencer plus tard”, „Pas de connexion”).
- `who: public` (sklep, strony prawne, maile): **vous**. Maile testerów do całej rodziny: „vous” (naturalnie obejmuje wszystkich).
- Polskie „Ty/Twój” wielką literą → zawsze mała („ton album”, „votre famille”).

## Typografia
- **Wąska twarda spacja U+202F przed „! ? ; :”** („Bravo !”, „Prêt ? On y va.”, „Code : 123456”) oraz wewnątrz cudzysłowów francuskich. Nigdy zwykła spacja (łamanie linii przed „!”) i nigdy brak spacji. Kanada (OQLF) dopuszcza brak spacji przed ! ? ; – mamy jeden tekst, więc stosujemy normę francuską.
- Cudzysłowy: **« … »** z U+202F w środku („« Ça y est ! »”); wewnętrzne “ … ”. Nigdy "…" proste. W krótkich etykietach bez cudzysłowów.
- Apostrof: **’ (U+2019)** konsekwentnie („J’ai”, „l’album”, „aujourd’hui”); nie mieszać z '.
- Myślnik: półpauza **ze spacjami** („ – ”) we wtrąceniach; w zakresach bez spacji (2–4).
- Wielokropek: znak „…”.
- Wielkie litery: **tylko pierwsza litera** w przyciskach, zakładkach, tytułach ekranów i nagłówkach („Ajouter une mission”, nigdy „Ajouter Une Mission”). Wielka litera z akcentem zachowuje akcent („À refaire”, „États”). Tytuł w sklepie dokładnie jak w names.md.
- Przyciski i akcje rodzica/systemu: **bezokolicznik** („Enregistrer”, „Annuler”, „Valider”, „Ajouter une mission”) – standard Android/iOS FR. Zachęty dla dziecka: tryb rozkazujący z „tu” („Ouvre !”, „Choisis un thème”). Instrukcje dla rodzica: tryb rozkazujący z „vous” („Choisissez…”).
- Liczby (Intl fr): separator tysięcy U+202F („1 000”), przecinek dziesiętny („2,5”), „50 %” ze spacją, waluta po kwocie („2 €”). Ręcznie nie wpisywać.
- Skrót punktów: **„pts”** bez kropki (skrót kończy się ostatnią literą słowa), z twardą spacją przed: „50 pts”. W liczbie pojedynczej („1 pt”) raczej pełne słowo: „1 point”.
- Liczebniki porządkowe: „1er”, „2e” (nie „2ème”); daty dnia przez Intl.
- Język neutralny płciowo **bez** écriture inclusive (punkt środkowy „parent·e·s”, nawiasy „prêt(e)”) – w szkołach we Francji niezalecane, w aplikacji dla dzieci nieczytelne. Zamiast tego słowa epicene: „enfant”, „adulte”, „parent”, „membre de la famille”, „personne”.
- **Zgoda rodzaju z dzieckiem:** w tekstach do dziecka unikać przymiotników i imiesłowów z „être”, które zależą od płci („Tu es prêt ?”, „Tu es arrivé”). Passé composé z „avoir” nie ma zgody („Tu as réussi !”, „Tu as gagné 20 points”) – to bezpieczna konstrukcja. Przełącznik Zrobiłem/Zrobiłam w fr zbędny.

## Liczba mnoga
- Intl.PluralRules('fr'): **one, many, other** – wszystkie trzy obowiązkowe.
  - one: **0 i 1** (także ułamki < 2: 1,5) → „{count} point”, „{count} jour” („0 point”, „1,5 point” – poprawnie po francusku),
  - many: wielkie okrągłe liczby (1 000 000, 2 000 000…) → „{count} de points” (z „de”),
  - other: 2, 3… 999 999 → „{count} points”, „{count} jours”.
- W praktyce many = other + „de”; pisać pełne zdania dla każdej kategorii, nie sam rzeczownik.
- Uzgodnienie dotyczy też przymiotników i imiesłowów („1 nouvel autocollant” / „3 nouveaux autocollants”; „2 missions validées”).
- Polskie „{count} dni” bez odmiany → po francusku zawsze odmiana („1 jour / 7 jours”) – prosić redaktora o `plural`, gdy go brak.

## Typowe kalki z polskiego (unikać)
| Kalka | Lepiej |
|---|---|
| „Collecter / ramasser des points” (zbierać punkty) | „gagner des points” |
| „Faire la mission” (zrobić zadanie) | „réussir / terminer une mission” |
| „Cocher” (odhaczyć) w tekście dziecka | „Ça y est !”; u rodzica „marquer comme fait” |
| „J’ai fait !” (Zrobiłem!) | „Ça y est !” |
| „Motif” (motyw) | „thème” (jak Android: „Thème sombre”) |
| „Paquet” / „colis” / „booster” (paczka) | „pochette” (jak Panini) |
| „Nom de famille” dla „nazwa rodziny” (= nazwisko!) | „nom de la famille”, „nom de votre famille” |
| „Menu” (lista szablonów) | „Missions” (zakładka) |
| „Série” dla powtarzania zadania (seria = harmonogram) | „répétition” („Arrêter la répétition”); „série” tylko dla dni z rzędu |
| „Compter” / „Passer” / „Valider” dla „Zalicz” | „Accepter” („Accepter pour 20 pts”) – celowo inne niż „Valider” |
| „Petite boutique”, „petit autocollant” (zdrobnienia) | „boutique”, „autocollant” |
| „Aucune tâche disponible.” (Brak zadań) | „Rien pour aujourd’hui – profite !” / „Pas de mission aujourd’hui.” |
| „Êtes-vous sûr de vouloir… ?” w każdym oknie (i problem sûr/sûre) | „Supprimer cette mission ?” |
| rzeczowniki odczasownikowe („Suppression du compte”, „Réalisation”) | czasownik („Supprimer le compte”, „quand vous supprimez votre compte”) |
| „Tu es prêt(e) ?”, „Tu es fier/fière” (zgoda rodzaju) | „C’est parti ?”, „Bravo, tu as réussi !” |
| „Le code du parent” (urzędowe, l.poj.) w tekście dziecka | „le code de papa ou maman”, „un adulte de la famille” |
| „Loguer / se loguer” obok „se connecter” | konsekwentnie „Se connecter” / „Se déconnecter” |
| „Zapisano” jako „Sauvé” | „Enregistré” |
| „Szablon” jako „gabarit” / „patron” | „modèle” |
| „Tuer / casser le cochon” (dosłowne „rozbić” skarbonkę) | „casser la tirelire” / „ouvrir la tirelire” |
| polski szyk przymiotnika przed rzeczownikiem („rare autocollant” = „rzadki” w innym sensie!) | „autocollant rare” (przymiotnik po rzeczowniku; „rare” przed = „nieliczny”) |
| „Bonne chance” jako pocieszenie po odesłaniu | „Encore un petit effort !” / „On réessaie ?” |

## Słowa zakazane
Nigdy w tekstach aplikacji i sklepu: **corvée(s)**, **tâche(s) ménagère(s)**, **travaux ménagers**, **tâches domestiques / travaux domestiques**, **le ménage** („faire le ménage”), **devoirs** (praca domowa ze szkoły – myli), **obligation(s)** w znaczeniu obowiązków dziecka, **tâche** jako główny termin (glosariusz: mission; „tâche” to pierwsze skojarzenie z „tâches ménagères”). Ostrożnie z „boulot”, „travail” (brzmią jak praca/obowiązek) – dla dziecka „mission”, „défi”, „réussir”.
- Wyjątek prawny: w polityce prywatności „obligation légale” (art. 6 ust. 1 lit. c RODO) – brzmienie z EUR-Lex FR; regex jej nie łapie.
- „tâche” dopuszczalne wyłącznie technicznie w tekstach prawnych/rodzica, gdy „mission” brzmi sztucznie – nie w regexie, pilnuje recenzent.
- Regexy: `work/fr/glossary-fr.json` → `forbidden` (zawierają też anglicyzmy „sticker”, „streak”, „booster” – w QC szczególnie rażą).

## Ustalenia (wstępne, do potwierdzenia przeglądem)
- „Zatwierdź” = **Valider**; „Zalicz” (po terminie) = **Accepter** – rozróżnienie celowe.
- „Odrzuć / do poprawki” = **Renvoyer** (łagodnie, nie „Refuser”/„Rejeter”); dziecko widzi np. „À refaire” / „Encore un petit effort !”.
- „Zrobiłem/Zrobiłam” = **„Ça y est !”** – jedna forma bez rodzaju (tak jak nazwa aplikacji; patrz en). Przełącznik form zbędny.
- Seria (dni z rzędu) = **série** („7 jours d’affilée”, jak Duolingo FR); tarcza = **bouclier**; powtarzanie zadania = **répétition**.
- Do dziecka: **„un adulte”** (słowo epicene i naturalne w mediach dla dzieci: „Demande à un adulte”), „papa ou maman”, „tes parents”. Rozróżnienie adult/grown-up w fr nie istnieje; „une grande personne” brzmi staroświecko.
- Przycisk powitalny dziecka „Mam kod od rodzica” (max 24): **„Code de papa ou maman”** (21) – instrukcje cytują dokładnie to brzmienie: « Code de papa ou maman ». (Jak de: przycisk wybiera też drugi rodzic i dorosły po resecie hasła – akceptowalne, bo to przycisk dziecka.)
- Zakładki (max 10): ustawienia **„Paramètres”** (10 – jak Android FR); nagrody **„Cadeaux”** (7), bo „Récompenses” ma 11. Nagłówki ekranów: „Paramètres”, „Récompenses”.
- **Decyzja leada (max nie rusza się):** zakładka „Dziś” = **„Jour”**. Odrzucone alternatywy poniżej. Oryginalna uwaga: zakładka „Dziś” – „Aujourd’hui” ma 11 znaków (> max 10). Propozycja: podnieść `max` do 11 dla fr; jeśli nie – „Jour” (para z „Semaine”, jak widoki w kalendarzach). Nie skracać kropką („Auj.”).
- Zakładka sklepu: „Boutique” (8); zakładka szablonów rodzica: „Missions” (8).
- Link wsparcia (Buy Me a Coffee, bez nazwy serwisu): **„Offrez-moi un café”** (forma vous, jak fr wersja BMC; nie „Payez-moi un café” – potoczne).
- Przykład kwot: 10 zł ≈ **2 €** (w CH ok. 2 CHF, w QC ok. 3,50 $ – w tekstach unikać walut).
- Karta sklepu: jak en/de – boutique i pochettes zawsze „avec des points, jamais avec de l’argent” („contre des points”); pochettes to nagroda za serię, nie zakup.
- Dwa domy: w aplikacji „chez maman” / „chez papa” OK (wspólne dla wszystkich krajów); w sklepie neutralnie: „pour les familles qui vivent dans deux maisons”.
- Kod QR: „code QR” (oficjalne w FR i QC); „code à 6 chiffres”.
- Katalog: nazwy naklejek – zwykła pisownia (wielka tylko pierwsza litera i nazwy własne); gry słów zastępować francuskimi; słowa nieznane dziecku z krótką glosą; uwaga na posiłki (patrz Wariant) i na „rare” przed rzeczownikiem.
- Do etapu kodu: U+202F w `{app_name}` i przed „!” w launcherze (names.md); słowo rezygnacji z maili testerów „désabonner” / „désinscrire” (obsługa odpowiedzi musi je akceptować); wykrywanie Mama/Tata → „maman”/„papa”.

## Przykłady z aplikacji (dobre)
- „Ça y est !” (duży przycisk dziecka)
- „Des missions en famille : les enfants gagnent des points, collectionnent des autocollants et choisissent leurs récompenses. Sans publicité.” (sklep)
- „Pas d’Internet. « Ça y est ! » est enregistré sur ce téléphone et sera envoyé plus tard.”
- „Rien pour aujourd’hui – profite de ta journée !”
- „Le bouclier a sauvé ta série !”
- „Accepter pour 20 pts” / „Valider” / „Renvoyer”
- „Bravo, tu as réussi ! +20 points”

## Źródła prawne
- RODO (RGPD) na EUR-Lex, FR: https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32016R0679 – terminologia: « règlement général sur la protection des données », « responsable du traitement », « sous-traitant », « personne concernée », « consentement », « obligation légale », « intérêt légitime ».
- Organy ochrony danych: Francja – CNIL: https://www.cnil.fr (zalecenia dot. małoletnich: https://www.cnil.fr/fr/la-cnil-publie-8-recommandations-pour-renforcer-la-protection-des-mineurs-en-ligne); Belgia – Autorité de protection des données: https://www.autoriteprotectiondonnees.be; Luksemburg – CNPD: https://cnpd.public.lu; Szwajcaria (nie UE, nLPD) – PFPDT: https://www.edoeb.admin.ch/fr; Kanada – Commissariat à la protection de la vie privée: https://www.priv.gc.ca/fr/ i Québec – Commission d’accès à l’information (Loi 25): https://www.cai.gouv.qc.ca. Organ wiodący dla aplikacji pozostaje UODO (decisions.md, en) – w tekstach prawnych z oryginalną nazwą.
- Google Play – zasady programu dla rodzin (FR): https://support.google.com/googleplay/android-developer/answer/9893335?hl=fr

## Ustalenia z przeglądu (2026-12-15)
- Przycisk powitalny dziecka: « Code de papa ou maman » (21 znaków), cytowany tak samo w instrukcjach i `login.reset_hint`.
- Zakładki: Paramètres, Cadeaux, Boutique, Missions; „Dziś” = „Jour” (max 10 nie ruszony; nagłówki ekranów „Aujourd’hui”).
- Przycisk „zrobione” = „Ça y est !” w obu rodzajach – przełącznik Masc./Fem. należy ukryć dla fr w kodzie.
- Teksty `who: both` bezosobowo (bez „vous”, bez „ton parent”); do dziecka „papa ou maman” albo „un adulte de la famille”, nie „ton parent”.
- „Accepter” wyłącznie dla zadań po terminie; przy przyszłych „marquer comme faite”. „Céder le rôle” – jedno sformułowanie wszędzie.
- Rodzaj żeński przy „mission” w statusach i zdaniach („Faite”, „l’a faite”); unikać „restent”, „revient chez toi” (kalki).
- Katalog: kalki w nazwach naklejek, pułapki zwierzęce: Czubatka = « Canard huppé » (kaczki) vs « Poule huppée » (kury), Mandarynka = « Canard mandarin » vs « Mandarine » (owoc); ramki mają prefiks « Cadre : » i limit 28 znaków.
- Do kodu: odpowiedź na wypisanie z maila = « désabonner »; stopka maila « Nos amitiés à toute la famille ! »; liczby w `fmt.*` bez „de un”; „Jour” jako zakładka; fałszywe alarmy MAX przy {done} sur {total}.
- Sklep: zawsze za punkty, nigdy za pieniądze; pochettes jako nagroda za serię; „deux maisons” zastąpione „deux toits”.
