# Nadia: Rytm Miasta 3D — stan gry (audyt v8.0, 2026-12-29)

Dokumentacja wewnętrzna sporządzona przed pierwszym etapem rozbudowy.
Zasada nadrzędna: **rozwijaj, nie zastępuj** — postacie, lokacje warszawskie,
fabuła wielkiego pokazu, mechaniki i telefon zostają.

## Zabezpieczenie

- `main` = v8.0 (commit `c8bf182`, fizyka Rapier + postprocessing), publikowana
  przez GitHub Pages: https://piotrwastag092-art.github.io/nadia-rytm-miasta/
- Gałąź kopii bezpieczeństwa: `backup-v8.0-2026-12-29` (ten sam commit).
- Gałąź robocza: `development`. Zmiany trafiają na `main` przez pull request.

## Architektura

Gra statyczna, bez backendu i bez build stepu (GitHub Pages serwuje `main`).
Ładowanie w `index.html` (cache-busting `?v=80`):

1. `chat-engine.js` — silnik DM-ów/dialogów, wystawia `window.ChatEngine`
   (`reply`, `analyze`, `initiative`; bank fraz, persony, pamięć rozmów).
2. `game.js` — rdzeń symulatora życia (stan `S`, czas, potrzeby, fabuła,
   akcje, gra rytmiczna, mapa, garderoba, makijaż, sklep). Wystawia most
   `window.NADIA` dla pozostałych modułów.
3. `phone.js` — smartfon (Instagram, Snapchat, wiadomości/DM, aparat/galeria,
   mapy, muzyka, bank, Żappka, kalendarz, notatki, ustawienia, powiadomienia).
   Stan telefonu siedzi w `S.phone`, nie ma osobnego klucza zapisu.
4. `game3d.js` (`type="module"`) — świat 3D: Three.js 0.160 z `lib/`
   (importmap), fizyka Rapier (`lib/rapier.js`) z fallbackiem na `sim-core.js`,
   postprocessing GTAO + bloom + SMAA (`lib/postprocessing/`) z fallbackiem
   do zwykłego renderu i auto-jakością przy niskim FPS. Wystawia `window.G3D`.
5. `sim-core.js` — czysty JS bez zależności: ruch/kolizje AABB, rekwizyty,
   wysokość podłoża (most, scena), bałagan, `OUTFIT3D` (13 stylizacji).
   Testowalny w Node.
6. `style.css` — HUD, dialogi, modal, gra rytmiczna, ekran startowy,
   warstwa 2D (fallback), sterowanie dotykowe, smartfon.

Zapis: `localStorage["nadia-rytm-miasta-v6"]` (cały stan `S` jako JSON),
migracje odczytu z v5/v4/v1. Pozycja 3D nie jest zapisywana (tylko lokacja).

Zasoby: `assets/` ~27 MB (154× WebP: portrety, tła lokacji, sprite'y,
tekstury `tex/` i PBR `tex2/`; 62× GLB w `assets/models/`), `lib/` ~3,6 MB.
Modele i tekstury CC0 (Poly Haven, Kenney) — źródła w
`assets/models/LICENCES.md` i `assets/tex2/LICENCES.md`. Żadnych prawdziwych
fotografii osób w repozytorium.

## Postacie

- **Nadia** — bohaterka, instruktorka hip-hopu w Artii, mieszka w Warszawie
  z kotem Puszkiem; za 7 dni wielki pokaz. Postać to sprite billboardowy
  (5 póz: idle/krok L/krok R/bok/tył, zestawy strojów + tinty), garderoba
  13 stylizacji, makijaż/looki, animacje chodzenia/biegu/skoku/tańca/idle
  realizowane wyborem pozy, bobbingiem i przechyłem.
- **Piotrek** — partner, dyżury ochrony w biurowcu; akcje: kawa, spacer,
  kolacja, odwiedziny w pracy.
- **Julia** — recepcja/managerka Artii; **Basia**, **Oliwia**, **Maja** —
  ekipa Artii. Relacje 0–100, harmonogramy NPC (`npcAt`), dialogi skryptowe
  raz dziennie + ChatEngine, DM-y w telefonie.
- **Kot Puszek** — wędruje po mieszkaniu, karmienie/zabawa, osiągnięcie.

## Lokacje (28, `LOCS` w game.js, pozycje 3D `LOC_POS` w game3d.js)

- Mieszkanie: salon, sypialnia, kuchnia, łazienka, studio makijażu
  (meble 3D, bałagan/sprzątanie, ładowarka telefonu).
- Artia: sala z lustrami i neonem, recepcja, szatnia.
- Centrum: ulice z tramwajem, Stare Miasto, kawiarnia, restauracja, sklep
  kosmetyczny, galeria handlowa, kino, siłownia, teatr (scena pokazu).
- Wisła: bulwary, łukowy most, plaża; zieleń: park, Łazienki Królewskie
  (Pałac na Wodzie, paw); osiedle.
- Biurowiec Piotrka, metro (peron + wagon), dworzec, Paryż (cel 2500 zł,
  wieża Eiffla).
- Świat ciągły: chodzenie pieszo między strefami, drzwi otwierane przy
  graczu, minimapa, mapa Warszawy z pinami i podróżami (pieszo/metro/taxi).

## Mechaniki

- **Czas i potrzeby**: `advance(min)` — jedyny silnik upływu czasu; akcje
  kosztują minuty, ambientowo 1 min gry / 6 s (pauza przy dialogu/modalu).
  Potrzeby: energia, sytość, higiena, nastrój, społeczne, kondycja.
  Dzień zmienia `sleep()` (08:00, pogoda, czynsz 220 zł co 7 dni).
- **Fabuła**: wielki pokaz dnia 7 (`startShow` → gra rytmiczna „show”),
  po pokazie tryb swobodny; cel Paryż 2500 zł; 6 rang kariery w Artii.
- **Praca**: gra rytmiczna (zajęcia/próba/warsztaty/pokaz, 4 tory DFJK),
  wypłata, klientki makijażu, posty social media (obserwujący).
- **Finanse**: pieniądze, sklep, zakupy spożywcze/lodówka, garderoba,
  podróże, bank i Żappka w telefonie.
- **Relacje i dialogi**: spotkania, rozmowy, DM-y z pamięcią i planami
  w kalendarzu, powiadomienia.
- **Świat 3D**: cykl dzień/noc (słońce, księżyc, gwiazdy, latarnie, neon),
  pogoda (deszcz/śnieg), mgła, cienie, tramwaj, pociągi, NPC na trasach,
  popychane rekwizyty (pudła, piłki, kubek), kolizje, skok/grawitacja.
- **Sterowanie**: WASD/strzałki + mysz, Shift bieg, Spacja skok, E akcja,
  F taniec, C machanie, P telefon; na telefonie joystick i przyciski.
- **Osiągnięcia**: 10 (`ACH`), XP i poziomy.

## Największe ograniczenia (audyt 2026-12-29)

1. **Brak testów** — README wspomina `tests/smoke.mjs`, folderu `tests` nie ma.
2. **Presja fabuły jest sztywna** — deadline pokazu zahardkodowany jako
   dzień 7 w wielu miejscach; przegapienie pokazu (sen na dzień 8) blokuje
   fabułę (przycisk tylko `day===7`); przerwanie gry rytmicznej pokazu
   zalicza pokaz jak ukończony. Brak trybów FREEPLAY/eksploracji przed pokazem
   (`freeMode` zmienia tylko tekst HUD).
3. **Brak ustawień jakości** — tylko auto-obniżanie przy FPS<27 (pixelRatio,
   cienie, GTAO/postprocessing), nigdy nie podnosi jakości; gracz nie ma wyboru.
4. **Miasto jest dekoracją bardziej niż symulacją** — brak samochodów i ruchu
   ulicznego, sygnalizacji, pieszych przechodniów (tylko 5 imiennych NPC
   i kot), pojazdów do prowadzenia, wnętrz poza mieszkaniem/Artią.
5. **Wydajność/ładowanie** — ~31 MB zasobów ładowanych bez podziału na sektory
   i bez LOD; modele GLB podmieniają meble asynchronicznie, ale cały świat
   buduje się naraz; zapis `S` serializowany przy każdej minucie ambientowej.
6. **Kruchy zapis** — płytkie `Object.assign` przy wczytywaniu (stary/uszkodzony
   zapis może dać `undefined/NaN`), ciche połykanie błędów zapisu (quota
   localStorage przy galerii dataURL), brak zapisu pozycji 3D i ustawień.
7. **Ekonomia bez hamulców** — `collectPay()` bez cooldownu (nieskończone
   pieniądze), brak konsekwencji braku kasy na czynsz.
8. **Martwy/zduplikowany kod** — podwójne `openMap`, stary `openPhone`
   nadpisany przez `phone.js`, inline `onclick` w generowanym HTML.
9. **Postacie sprite'owe** — billboardy z 5 pozami, bez cienia rzucanego
   (tylko contact shadow), bez animacji szkieletowych (Mixamo/glTF)
   i bez mimiki; to główna bariera realizmu. Do tego: dryf frustum cieni
   słońca przy chodzeniu, tramwaj bez kolizji i przystanków, ok. 17 świateł
   punktowych stale w scenie, setki draw calli bez łączenia geometrii,
   modele GLB ładowane zachłannie przy starcie.

## Decyzje techniczne

- Zostajemy przy **Three.js (WebGL) + Rapier**, bez migracji na React/WebGPU:
  obecny silnik działa, ma fallbacki i jest dopasowany do GitHub Pages.
- Nowe zasoby tylko z legalnych źródeł, preferowane **CC0** (Poly Haven,
  ambientCG, Kenney), z dokumentacją licencji w repozytorium i optymalizacją
  przed wgraniem. Bez zewnętrznych hotlinków do modeli.
- Rozwój etapami na gałęzi `development`, każdy etap zostawia działającą grę.
