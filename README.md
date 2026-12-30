# Nadia: Rytm Miasta 💃 — v6.3: postacie 1:1 z Instagrama + realistyczne DM-y

**Trójwymiarowy symulator życia** Nadii — instruktorki hip-hopu z **Artii**
w Warszawie. W v6 postacie i świat są **prawdziwie trójwymiarowe**
(Three.js/WebGL), z fizyką ruchu, a Nadia ma **prawdziwy smartfon**
z aplikacjami i powiadomieniami.

Gra działa w przeglądarce: **https://piotrwastag092-art.github.io/nadia-rytm-miasta/**

## Sterowanie

- **WASD / strzałki** — chodzenie (postać obraca się w stronę ruchu)
- **mysz (przeciągnij)** — kamera trzecioosobowa, **kółko** — zoom
- **Shift** — bieg, **Spacja** — skok (grawitacja!)
- **E** — akcja przy obiekcie/osobie (podpowiedź na ekranie)
- **F** — taniec, **C** — machanie, **P** — telefon
- **telefon/tablet**: wirtualny joystick, przyciski skoku/biegu/akcji,
  kamera przeciąganiem palcem

## Postacie 3D i fizyka

- Nadia, Piotrek, Julia, Basia, Oliwia i Maja jako artykułowane modele 3D:
  głowa z rysami (oczy, kreska, brwi, usta), włosy (długie ciemne z rudawym
  odcieniem u Nadii, rude u Basi, kok Oliwii, loki Mai), ubrania warstwami —
  Nadia domyślnie zielony top „09” ze zdjęcia, Piotrek garnitur + czerwony krawat
- **Garderoba**: 13 stylizacji przebiera model 3D naprawdę (sukienki, płaszcz,
  hoodie, strój sceniczny…), makijaż zmienia usta/kreskę modelu
- **Wygląd 1:1 z Instagrama** (v6.3), zero sztucznych dodatków: Nadia bardzo
  jasna karnacja, długie proste ciemne włosy z rudawym odcieniem i przedziałkiem
  na środku, mocna kreska, głęboka czerwona szminka, złote koła, warstwowe
  naszyjniki z owalnym medalionem, cienkie bransoletki, piercing pępka,
  ciemnozielony halter „09” z białym wykończeniem, czarne szerokie spodnie,
  białe sneakersy; Piotrek szczupły, krótkie ciemne włosy, kolczyk, garnitur
  z czerwonym krawatem; Julia długie falowane jasnobrązowe włosy, brązowy top
  i białe spodenki; Basia miedzianorude fale i piegi, czerń z podwiniętymi
  rękawami; Oliwia wysoki kok, czarny strój treningowy i koszula w pasie;
  Maja bardzo długie bujne loki, złote koła, moro na białym długim rękawie
  i szerokie jasne jeansy. Matowa skóra, naturalne oczy i proporcje
- **Ciało o naturalnych proporcjach** (v6.2): biodra, talia, klatka, barki,
  mięśnie ramion i ud, łydki, dłonie z palcami i kciukiem, stopy z kostką,
  twarz z powiekami, rzęsami i mruganiem, objętościowe pasma włosów
  na sprężynach (Nadia: włosy do pasa), ubrania z grubością, ściągaczami,
  mankietami, klapami marynarki i biżuterią 3D
- **Naturalny ruch** (v6.2): cykl chodu/biegu z fazą podporu i wymachu,
  długość kroku dopasowana do prędkości (stopy bez ślizgania), przetaczanie
  stopy pięta→palce, roll/yaw miednicy, barki przeciwnie, bounce, pochylenie
  z bezwładności i skrętu, miękkie lądowanie po skoku, idle z przenoszeniem
  ciężaru i poprawianiem włosów, taniec z izolacjami klatki i bioder,
  cienie kontaktowe
- **Fizyka**: przyspieszenie i tarcie, grawitacja i skok, kolizje AABB
  z meblami/ścianami/budynkami (ślizganie się po ścianach), popychane
  pudełka i piłki, drzwi otwierane przy graczu, łukowy most nad Wisłą
- **Sprzątanie z efektem**: bałagan to obiekty 3D w mieszkaniu; Nadia chodzi
  do każdego i sprząta, rzeczy znikają, pasek czystości rośnie
- NPC chodzą po swoich trasach, reagują na gracza, kot Puszek wędruje po domu

## Świat 3D

- **Mieszkanie** (salon, kuchnia, sypialnia, łazienka, studio makijażu)
  z meblami 3D i plakatami ze zdjęciami
- **Artia**: sala z lustrami, świecący neon ARTIA, parkiet, recepcja, szatnia
- **Miasto**: ulice, budynki z oknami i szyldami, jeżdżący tramwaj, drzewa
  i latarnie (instancing), kawiarnia, restauracja, sklep, galeria, kino,
  siłownia, teatr ze sceną, Stare Miasto, osiedle, dworzec z pociągiem,
  park z fontanną, Łazienki z Pałacem na Wodzie i pawiem
- **Wisła**: bulwary, most, plaża; **metro**: peron z pociągiem i wagon;
  **biurowiec**: recepcja ochrony Piotrka; **Paryż**: wieża Eiffla
- Cykl dzień/noc (słońce, księżyc, gwiazdy, zapalone latarnie i neon),
  pogoda (deszcz/śnieg), mgła, cienie, minimapa, mapa Warszawy z pinami

## Prawdziwy smartfon 📱

- Ekran blokady (tapeta z Nadią, zegar, powiadomienia), ekran główny
  z widgetem pogody i siatką aplikacji o realistycznych ikonach,
  pasek statusu (godzina gry, bateria, zasięg), lista powiadomień
  po kliknięciu paska statusu
- **Instagram**: profil @szwxnder, feed przyjaciółek, stories, lajki
  i komentarze, DM-y w stylu Nadii, publikowanie zdjęć ze sceny 3D
  jako post/story — lajki, komentarze i obserwujący przychodzą z czasem
- **Snapchat**: aparat z podglądem sceny 3D, filtry (serca/neon/vintage/mono),
  napisy, story, snapy od ekipy, streaki 🔥
- **Przeglądarka Google**: wyszukiwarka z wynikami o świecie gry i historią
- **Aparat/Galeria**: zdjęcia sceny 3D, publikowanie na Instagram/Snapchat
- **Wiadomości/Telefon**: rozmowy w stylu Nadii, połączenia głosowe
  (Piotrek dzwoni czasem sam), **Mapy** z nawigacją, **Muzyka** z utworami
  do tańca, **Bank** (saldo, przelewy, cel Paryż), **Kalendarz**,
  **Żappka** (żappsy i nagrody), **TikTok**, zegar, notatki, ustawienia
  (tapeta, dźwięk, bateria — ładowanie ładowarką w salonie)
- **Powiadomienia co jakiś czas**: Instagram, Snapchat, wiadomości,
  Żappka, bank, kalendarz, TikTok — wysuwany baner, dźwięk i wibracja
- **Realistyczne DM-y** (v6.3, `chat-engine.js`): silnik rozmów z bankiem
  222 fraz w 25 tematach (praca w Artii, taniec, makijaż, jedzenie, pogoda,
  Warszawa, plany, żarty, wsparcie, weekend, zakupy, zdrowie, relacje…)
  i generowaniem kombinatorycznym, więc odpowiedzi się nie powtarzają.
  Postacie rozpoznają intencję i temat wiadomości, miejsce i godzinę,
  pamiętają poprzednie tematy i ustalenia, dopytują i nawiązują do rozmowy.
  Style: Nadia krótko, seriami, małymi literami i zaczepnie; Piotrek spokojny
  i żartobliwy, wspiera i przeprasza za ciszę; Julia organizacyjnie o grafiku;
  Basia, Oliwia i Maja każda po swojemu. Wskaźnik pisania, „wyświetlono”,
  reakcje sercem, opóźnienia zależne od długości, czasem literówka z poprawką.
  Umówione spotkanie trafia do kalendarza, wsparcie podnosi nastrój i relację

## Systemy symulatora (z v5)

Potrzeby, rutyna, praca w Artii + gra rytmiczna, kariera 6 rang, finanse
i czynsz, fabuła wielkiego pokazu dnia 7, cel Paryż 2500 zł, relacje,
osiągnięcia, zapis w `localStorage` z migracją zapisu v5/v4.

## Technicznie

- `index.html` + `style.css` — HUD, dialogi z portretami, telefon
- `game.js` — systemy symulatora i dialogi w stylu Nadii
- `game3d.js` — silnik 3D (Three.js 0.160 z CDN przez importmap)
- `sim-core.js` — fizyka ruchu/kolizji i garderoba 3D (czysty JS, testowalny)
- `phone.js` — smartfon z aplikacjami i powiadomieniami
- `assets/*.webp` — fotorealistyczne grafiki (plakaty, portrety, miniatury);
  żadnych prawdziwych fotografii w repozytorium
- `tests/smoke.mjs` — testy fizyki (`node tests/smoke.mjs`)
- Bez build stepu — GitHub Pages serwuje z gałęzi `main`;
  jakość grafiki dopasowuje się automatycznie do wydajności

## TODO

- Zgoda Nadii i przyjaciółek przed szerszą promocją gry

## v6.8 — realistyczny świat
Fotorealistyczne, wygenerowane tekstury w `assets/tex/` (podłogi, parkiet Artii,
płytki, marmur, chodniki, asfalt, trawa, cegła, elewacje z oknami, dachówka,
tkanina kanapy, dywan, woda Wisły, kora i liście), niebo z chmurami i poświatą
słońca, filmowe światło dzień/noc i pogoda, detale miasta (znaki, donice, ławki).
Tekstury proceduralne zostają jako zapasowe, gdyby plik się nie wczytał.

## v6.9
Prawdziwe fotograficzne tekstury PBR CC0 z Poly Haven (assets/tex2/, 14 zestawów diffuse+normal+roughness, licencje w assets/tex2/LICENCES.md) na podłogach, ulicach, trawie, cegle, dachach i roślinności; fasady i woda zostają z v6.8. Niebo shaderowe z chmurami zachowane (cykl dzień/noc).

## v7.3 — szczegółowe modele CC0 i środowisko PBR
Profesjonalna, szczegółowa grafika z darmowych bezpiecznych zasobów spoza GitHuba
(wszystko CC0, źródła w `assets/models/LICENCES.md`): 22 realistyczne modele PBR
z Poly Haven (kanapa, stoły, krzesła, łóżko, telewizor, lampy, rośliny, poduszki,
ławki, latarnie uliczne, regały, szafy, biurka, obrazy, zegary, lustro) oraz
40 modeli Kenney Furniture/Nature Kit (książki, kubki i drobne rekwizyty, sprzęt,
drzewa, kwiaty, krzewy). Modele ładują się asynchronicznie przez lokalny
GLTFLoader (`lib/`, three 0.160) i podmieniają bryłowe meble w mieszkaniu,
Artii i mieście; przy błędzie wczytania zostają bryły zapasowe, kolizje
i interakcje bez zmian. Środowisko PBR (PMREM) z nieba Poly Haven CC0 daje
realistyczne odbicia, natężenie podąża za porą dnia; niebo shaderowe z chmurami
zostaje dla cyklu dzień/noc i pogody.

## v8.0 — fizyka Rapier + postprocessing

Prawdziwy silnik fizyki **Rapier** (Dimforge, Apache-2.0, `lib/rapier.js`,
licencja `lib/RAPIER-LICENSE`): grawitacja, statyczne collidery z listy AABB
świata, dynamiczne rekwizyty (pudła, piłki, kubek — tarcie i restytucja)
oraz kinematic character controller Nadii (kapsuła, autostep, slope,
popychanie dynamicznych ciał). Przy błędzie ładowania gra wraca do fizyki
sim-core. Postprocessing **Three.js examples/jsm** (MIT, `lib/postprocessing/`,
`lib/shaders/`, licencja `lib/THREE-LICENSE`): GTAO, delikatny bloom i SMAA,
z auto-jakością wyłączającą efekty przy niskim FPS i fallbackiem do zwykłego
renderu.

## v8.1 — tryby gry, ustawienia jakości, testy

Pierwszy etap rozbudowy w stronę otwartego świata z FREEPLAY
(dokumentacja: `docs/STATE-OF-GAME.md`, plan: `docs/ROADMAP.md`;
praca na gałęzi `development`, kopia v8.0: `backup-v8.0-2026-12-29`):

- **Tryby na ekranie startowym**: fabuła (pokaz dnia 7, czynsz, potrzeby
  jak dotąd), **FREEPLAY** (słabsza presja potrzeb i czasu, brak czynszu,
  pokaz dobrowolny, tańsze podróże) i **eksploracja** (potrzeby nie
  spadają poniżej 35, czas płynie wolno, podróże za darmo, brak deadline'u).
  Tryb zapisuje się w stanie gry i można go zmienić w ustawieniach telefonu.
- **Jakość grafiki Auto/Niska/Średnia/Wysoka/Ultra** (ekran startowy
  i ustawienia telefonu): rozdzielczość renderu (pixelRatio), cienie
  i ich rozdzielczość, postprocessing GTAO/bloom/SMAA. Auto dopasowuje się
  do urządzenia i obniża jakość przy niskim FPS; wybór ręczny jest zapisywany
  niezależnie od zapisu gry (`nadia-settings-v1`).
- **Testy**: odtworzone `tests/smoke.mjs` (`node tests/smoke.mjs`) — fizyka
  `sim-core`, integralność ścieżek zasobów, konfiguracja trybów i jakości.
- Poprawki: pokaz dostępny także po dniu 7 (koniec soft-locka fabuły),
  przerwanie gry rytmicznej nie zalicza pokazu, walidacja wczytywanego zapisu.

## v8.2 — wydajność, żyjące miasto, twardszy zapis

Etap 2 rozbudowy; priorytetem była płynność (zgłoszone zacięcia v8.1):

- **Wydajność**: Auto dynamicznie skaluje rozdzielczość wg czasu klatki
  (szybko w dół, ostrożnie w górę), a przy dalszym obciążeniu wyłącza GTAO
  i cienie. Limity pixelRatio: Niska 1, Średnia 1,25, Wysoka 1,5, Ultra 2.
  GTAO tylko na Wysoka/Ultra i w połowie rozdzielczości. Widoczność wg
  odległości (dalekie budynki/rekwizyty/modele GLB ukryte, cienie tylko
  pobliskich obiektów), limit świateł punktowych latarni, cache materiałów
  i geometrii, leniwe ładowanie modeli GLB (najpierw okolica startu,
  maks. 3 naraz), anizotropia tekstur wg jakości, pauza przy ukrytej
  karcie. Diagnostyka: dopisz `?perf=1` do adresu gry (licznik FPS).
  Jeśli nadal jest słabo, ustaw jakość **Niska** na ekranie startowym
  albo w ustawieniach telefonu.
- **Żyjące miasto**: piesi przechodnie na chodnikach centrum, bulwarach,
  w parku, na Starym Mieście i w Łazienkach (istniejące sprite'y postaci
  z różnym wyglądem, wzrostem i prędkością). Omijają Nadię, czasem
  przystają; gęstość zależy od jakości, pory dnia i pogody, we wnętrzach
  ich nie ma.
- **Cienie słońca** podążają za graczem ze snapem do siatki texeli
  (koniec dryfu/migotania przy chodzeniu).
- **Zapis gry**: zapisywana i odtwarzana jest pozycja 3D Nadii (strefa +
  współrzędne) przy kontynuacji; walidacja przy wczytywaniu, uszkodzony
  zapis zachowywany jako kopia zapasowa, obsługa braku miejsca
  (postęp zapisywany bez galerii zdjęć).
- Wypłata w Artii raz dziennie (koniec farmienia), usunięty martwy
  duplikat `openMap`, testy smoke rozszerzone (`node tests/smoke.mjs`).

## v8.3 — dialogi, osobowość Nadii i żyjący telefon

Etap wg master instruction Piotra (priorytet równy grafice):

- **Dialogi**: baza rozmów urosła do ~486 fraz. Każda postać (Nadia,
  Piotrek, Julia, Basia, Oliwia, Maja) ma własny głos w 13 kategoriach
  (praca, taniec, jedzenie, pogoda, plany, żarty, wsparcie, zmęczenie,
  relacje, plotki, kłótnie, przeprosiny, spontaniczne) — styl Nadii
  z rozmów z Piotrkiem jako wzorzec rytmu i emocji, bez kopiowania zdań.
  Nowe intencje: kłótnia, przeprosiny, plotki. Kontekst rozmowy: pogoda,
  pora dnia, miejsce, zbliżający się pokaz, poziom relacji. Pamięć
  wydarzeń (kłótnie, przeprosiny, plany, spotkania) i odwołania do nich.
  NPC sami zaczynają rozmowy, także spontanicznie i z plotką.
- **Telefon**: żywy podgląd aparatu ze sceny 3D (klatka co ~1,2 s tylko
  przy otwartym telefonie), snap do konkretnego znajomego albo na story,
  przychodzące snapy to zdjęcia sceny z tekstem w głosie nadawcy.
  Instagram: profile znajomych, obserwowanie/nieobserwowanie, relacje
  z podglądem i reakcją ❤️ (reakcja trafia do DM), nowe posty znajomych
  pojawiają się w feedzie, komentowanie postów z odpowiedziami autorów.
- **Powiadomienia kontekstowe**: pogoda, pora dnia, potrzeby (głód,
  energia, nastrój), relacje, streaki, miejsce, bateria, zbliżający się
  pokaz; anty-powtórka. Integracja ze światem: spotkanie, kłótnia,
  przeprosiny i zdjęcie powodują późniejsze wiadomości (`PHONE.event`).
- Testy: smoke 130/130, headless Chromium (aparat, snap do Piotrka,
  relacja IG, profil/obserwowanie, DM kłótnia→przeprosiny), brak błędów
  konsoli. Cache-busting `?v=83`.

## v8.4 — postacie 3D z animacjami szkieletowymi

- **Piesi przechodnie to prawdziwe modele 3D** (Kenney Animated
  Characters Protagonists, CC0): 4 typy sylwetki × 5 skór × tinty,
  rigging i `AnimationMixer` z płynnymi przejściami (crossfade)
  idle/walk/run, prędkość animacji dopasowana do tempa marszu,
  co piąty pieszy to jogger. Przystanki = idle z ruchem głowy.
  Klonowanie przez SkeletonUtils (Three.js, MIT), współdzielona
  geometria — 1 draw call na pieszego, cienie rzucane na scenę.
- **Kot Puszek 3D** (Kenney Cube Pets, CC0) z animacjami
  idle/walk/run (+ sleep/dance/wave w pliku), zastępuje model
  proceduralny, który zostaje jako fallback.
- **Nadia i postacie imienne bez zmian** — fotorealistyczne sprite'y
  1:1 (garderoba, makijaż, tożsamość); dostępne modele CC0
  (Quaternius, Kenney Mini) nie oddają ich wyglądu lepiej, co
  udokumentowano w `assets/models/LICENCES.md`.
- **Fallback i wydajność**: przy błędzie ładowania modeli i na jakości
  Niska piesi wracają do sprite'ów, kot do modelu proceduralnego;
  mixery aktualizowane tylko dla widocznych pieszych (dalecy co drugą
  klatkę), limity liczby pieszych wg jakości bez zmian.
  Diagnostyka: `G3D.characters()` i `?perf=1`. Cache-busting `?v=84`.

## v8.5 — miasto i ruch

- **Ruch uliczny**: samochody, taksówki i autobusy (modele proceduralne,
  bez zasobów zewnętrznych) na poszerzonych ulicach centrum — pasy
  prawostronne, skręty na skrzyżowaniu, przyspieszanie i hamowanie,
  odstęp za pojazdem z przodu, hamowanie przed pieszymi i Nadią,
  reflektory i tylne światła nocą. Liczba aut wg jakości
  (4/7/11/16), pory dnia i pogody; odległe pojazdy ukryte.
  Logika czysta w `sim-core.js` (`spawnVehicle`/`stepVehicle`),
  testowana w Node.
- **Sygnalizacja świetlna** na skrzyżowaniu centralnym: cykl 37 s
  (zielone/żółte/czerwone dla osi EW i NS, faza „wszystko czerwone"),
  sygnalizatory na czterech narożnikach (lampy jako InstancedMesh),
  przejścia dla pieszych (zebra) przy skrzyżowaniu i zebry
  niesygnalizowane przy x=±29 / z=±30. Auta i tramwaje respektują
  światła, piesi czekają na zielone i ustępują autom na zebrach.
- **Tramwaje w obu kierunkach** z przystankami (znaki, wiaty, ławki):
  zatrzymują się na przystankach x=-26 i x=18, respektują światła
  i hamują przed postacią na torach.
- **Harmonogramy NPC**: pełne plany dnia Julii, Mai, Oliwii, Basi
  i Piotrka (praca w Artii, kawiarnia, park, bulwary, teatr, kino…)
  w jednej tabeli (`NPC_SCHEDULE` w `game.js` i `sim-core.js`,
  zgodność pilnuje test). Aktywności w świecie: taniec/trening
  w Artii i na siłowni, siedzenie w kawiarni, spacery.
- **Eksport/import zapisu gry** w ustawieniach telefonu: pobranie
  pliku JSON (format z wersjonowaniem) i wczytanie zapisu z pliku.
  Import waliduje plik przed podmianą stanu — błędny plik nie rusza
  bieżącego zapisu, a przed udanym importem zachowywana jest kopia
  bezpieczeństwa poprzedniego stanu.
- Testy: smoke 188/188, headless Chromium desktop+mobile (ruch,
  światła, tramwaje na przystankach, eksport/import, harmonogramy),
  brak błędów konsoli. Diagnostyka: `G3D.traffic()` i `?perf=1`.
  Cache-busting `?v=85`.
