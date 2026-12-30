# Nadia: Rytm Miasta 3D — roadmapa rozwoju

Cel: rozbudowany, realistyczny symulator życia w otwartym świecie 3D
(inspiracja swobodą i jakością nowoczesnych gier open-world, bez kopiowania
cudzych map/postaci), z trybem FREEPLAY, zachowujący historię Nadii,
lokacje warszawskie i wszystkie istniejące mechaniki.

Zasady: rozwijaj, nie zastępuj; każdy etap zostawia działającą grę;
praca na gałęzi `development`, kopia `backup-v8.0-2026-12-29`;
zasoby CC0/preferowane z dokumentacją licencji; GitHub Pages bez backendu;
test przed publikacją.

## Etap 1 — audyt, zabezpieczenie, fundamenty rozgrywki (ukończony 2026-12-29, v8.1, PR #1)

- [x] Audyt repozytorium i dokumentacja stanu (`docs/STATE-OF-GAME.md`).
- [x] Gałęzie `backup-v8.0-2026-12-29` i `development`.
- [x] Testy `tests/smoke.mjs`: fizyka `sim-core`, integralność ścieżek
      zasobów, tryby gry i ustawienia (uruchamiane w Node).
- [x] Tryby na ekranie startowym: **Fabuła / FREEPLAY / Eksploracja** —
      realny wpływ na presję potrzeb, tempo czasu, deadline pokazu, czynsz
      i koszty podróży; zapis w stanie gry, fabuła bez zmian w trybie Fabuła.
- [x] Ustawienia jakości **Auto / Niska / Średnia / Wysoka / Ultra** —
      pixelRatio, cienie, postprocessing (GTAO/bloom/SMAA), zapis ustawień
      niezależny od zapisu gry, auto-detekcja urządzenia.
- [x] Naprawa soft-locka pokazu (przycisk po dniu 7, przerwanie ≠ ukończenie).

## Etap 2 — wydajność, żyjące miasto, fundamenty (ukończony 2026-12-30, v8.2)

Priorytet zmieniony przez Piotra po zgłoszeniu zacięć v8.1: płynność
najpierw, potem nowe funkcje.

- [x] Profilowanie v8.1 (renderer.info, czas klatki, presety, desktop/mobile)
      i naprawa przyczyn: dynamiczna rozdzielczość w Auto z histerezą,
      limity pixelRatio (1 / 1,25 / 1,5 / 2), GTAO tylko Wysoka/Ultra
      w połowie rozdzielczości, widoczność wg odległości (culling stref),
      cienie tylko pobliskich obiektów, limit świateł punktowych latarni,
      cache materiałów/geometrii, anizotropia wg jakości, pauza przy
      ukrytej karcie, diagnostyka `?perf=1`.
- [x] Leniwe ładowanie modeli GLB: kolejka wg odległości od startu
      (mieszkanie/Artia najpierw), maks. 3 naraz, indeks fallbacków
      zamiast przeszukiwania sceny przy każdym modelu.
- [x] Piesi przechodnie (lekka wersja): pętle chodnikowe centrum/bulwary/
      park/Stare Miasto/Łazienki, omijanie gracza, gęstość wg jakości,
      pory dnia i pogody, animacja dalekich co drugą klatkę.
- [x] Cienie słońca podążające za graczem ze snapem do texeli.
- [x] Zapis pozycji 3D + walidacja zapisu, kopia uszkodzonego zapisu,
      obsługa quota; cooldown wypłaty (raz dziennie); usunięty martwy
      duplikat `openMap`.
- [ ] Wskaźnik ładowania z postępem, LOD budynków/drzew, instancing
      latarni/ławek/znaków, IndexedDB dla galerii, koniec inline `onclick`
      (przeniesione do kolejnych etapów).

## Master instruction (2026-12-30) — kolejność priorytetów

Po naprawie wydajności (v8.2) obowiązuje kolejność:

1. **v8.3 — dialogi, osobowość Nadii i żyjący telefon** ✅ UKOŃCZONE
   (priorytet równy grafice): baza ~486 fraz, głosy per postać (13
   kategorii, bez kopiowanych zdań), intencje kłótni/przeprosin/plotek,
   kontekst pogody/pory/miejsca/pokazu/relacji, pamięć wydarzeń, żywy
   podgląd aparatu, snap do znajomego, snapy ze sceny, profile IG +
   obserwowanie + relacje z reakcją, posty znajomych w feedzie,
   powiadomienia kontekstowe, integracja świat→telefon (PHONE.event).
   Smoke 130/130, headless OK. Dalsza rozbudowa bazy rozmów możliwa
   w kolejnych etapach (więcej kategorii i wariantów).
   - Styl rozmów Nadii z Piotrkiem (dialogi/DM-y w `chat-engine.js`,
     `game.js`, `phone.js`) jako wzorzec jej głosu wobec wszystkich:
     słownictwo, humor, emocjonalność, spontaniczność, rytm i długość
     wypowiedzi, charakterystyczne zwroty, sympatia/irytacja/zaskoczenie.
     Bez kopiowania tych samych zdań.
   - Wielokrotna rozbudowa bazy rozmów każdej ważnej postaci: codzienne,
     praca/plany, plotki, żarty/docinki, relacje, kłótnie/przeprosiny,
     spontaniczne, kontekst pogody/pory/miejsca/wydarzeń, pamięć
     wcześniejszych interakcji i decyzji, warianty anty-powtórkowe,
     NPC sami zaczynają rozmowy. Każda postać własnym stylem.
   - Telefon: ogromna, różnorodna baza powiadomień zależnych od sytuacji,
     relacji i fabuły. Aparat z prawdziwym podglądem/kadrem sceny 3D,
     zapis do galerii, przeglądanie/usuwanie, publikacja. Instagram:
     posty z opisem, profile, posty znajomych, lajki/komentarze,
     obserwowanie, DM, relacje. Snapchat odmienny od IG: snapy do
     znajomych, relacje, odbieranie, rozmowy, streaki/reakcje.
     Integracja ze światem: spotkanie → wiadomość, zdjęcie → komentarze,
     kłótnia → późniejsze wiadomości, posty znajomych.
   - Audyt telefonu (v8.2): aparat robi prawdziwe zdjęcie sceny 3D
     (`G3D.snapshot` → dataURL, galeria maks. 14, podgląd/usuwanie/
     publikacja działają), IG publikuje post/story z opisem, lajki,
     komentarze i obserwujący przychodzą falami, DM-y przez ChatEngine,
     Snapchat wysyła story i dostaje odpowiedzi ze streakami.
     Atrapy/braki do naprawy w v8.3: brak żywego podglądu aparatu
     (placeholder do pierwszego zdjęcia), snap tylko na story (nie do
     znajomego), przychodzące snapy to portrety zamiast zdjęć scen,
     mała pula powiadomień (~20 tekstów, słaby kontekst), feed/profil IG
     częściowo statyczne, brak obserwowania i relacji IG.
2. **Postacie 3D z riggingiem** ✅ v8.4 (piesi + kot): prawdziwe modele
   glTF z animacjami szkieletowymi idle/walk/run (Kenney CC0), kot Puszek
   3D z animacjami. Nadia i postacie imienne zachowują fotorealistyczne
   sprite'y 1:1 — żaden dostępny model CC0 nie oddaje ich tożsamości
   lepiej (Quaternius = stroje superhero, Kenney Mini = chibi);
   modele imienne z mimiką pozostają celem, gdy pojawi się odpowiedni
   zasób albo własny model.
3. **Miasto/ruch** ✅ v8.5 — ruch uliczny, sygnalizacja, NPC
   z harmonogramami, tramwaje z przystankami, eksport/import zapisu;
   fasady/witryny i mokry asfalt nadal w etapie 3 niżej.
4. **FREEPLAY** rozwijany etapami (pojazdy, wnętrza, aktywności),
   zapis z wersjonowaniem/migracjami i eksportem/importem bez utraty
   zapisów gracza.

## Etap 3 — grafika i środowisko

- Fasady budynków: balkony, witryny, szyldy, klimatyzatory; chodniki,
  krawężniki, przejścia dla pieszych, znaki, przystanki, sygnalizacja.
- Materiały PBR (ambientCG/Poly Haven CC0): mokry asfalt po deszczu,
  szkło witryn z odbiciami, metal, drewno; HDRI jako środowisko.
- Oświetlenie nocne: światła witryn i neonów, reflektory pojazdów,
  lepsza ekspozycja i mgła; cienie kontaktowe postaci.

## Etap 4 — postać i animacje (ukończony 2026-12-30, v8.4)

- [x] Ocena źródeł CC0: Kenney Animated Characters Protagonists +
  Cube Pets wybrane; Quaternius Universal Base/Animation Library i
  Kenney Mini Characters odrzucone (stroje/proporcje), Poly Haven bez
  rigowanych ludzi. Licencje w `assets/models/LICENCES.md`.
- [x] Piesi: modele 3D z riggingiem, AnimationMixer, crossfade
  idle/walk/run, joggerzy, ruch głowy na przystankach, cienie,
  fallback sprite na jakości Niska i przy błędzie ładowania.
- [x] Kot Puszek: model 3D z animacjami idle/walk/run/sleep/dance/wave,
  fallback proceduralny.
- [ ] Nadia/postacie imienne jako modele 3D z mimiką, taniec szkieletowy,
  ubrania/włosy z fizyką, IK stóp — wymaga modelu oddającego tożsamość
  (własny model lub lepszy zasób CC0) w kolejnym etapie.

## Etap 5 — żyjące miasto (ukończony 2026-12-30, v8.5)

- [x] Ruch uliczny: samochody, taksówki i autobusy (modele proceduralne,
  logika w `sim-core.js`), pasy prawostronne na poszerzonych ulicach,
  skręty na skrzyżowaniu, hamowanie przed światłami/pieszymi/pojazdem
  z przodu, reflektory nocą, gęstość wg jakości/pory/pogody.
- [x] Sygnalizacja świetlna na skrzyżowaniu centralnym (cykl 37 s,
  sygnalizatory piesze, zebry przy skrzyżowaniu i niesygnalizowane);
  piesi czekają na zielone i ustępują autom.
- [x] Tramwaje w obu kierunkach z przystankami (x=-26, x=18), wiatami
  i hamowaniem przed postacią na torach.
- [x] Harmonogramy NPC: pełne plany dnia pięciu postaci
  (`NPC_SCHEDULE`, aktywności taniec/trening/siedzenie/spacer).
- [x] Eksport/import zapisu gry (JSON z wersjonowaniem, walidacja,
  kopia bezpieczeństwa przed importem) w ustawieniach telefonu.
- [ ] Rowerzyści; pogoda dynamiczna (mokre nawierzchnie, kałuże);
  dźwięk miasta (CC0): ruch, tramwaj, deszcz, kroki.

## Etap 6 — FREEPLAY i aktywności

- Pojazdy do prowadzenia (samochód, rower jako pojazd), wsiadanie/wysiadanie,
  fizyka jazdy (Rapier vehicle lub własny model), komunikacja miejska.
- Wnętrza: sklep, kawiarnia, siłownia, kino jako grywalne przestrzenie;
  więcej interakcji z wyposażeniem i przedmiotami (ekwipunek).
- Aktywności: wydarzenia miejskie, imprezy, treningi, spotkania;
  menu pauzy, mapa z celami, kompas, ustawienia w grze.

## Etap 7 — dopracowanie

- Dźwięk i muzyka na licencjach, miks zależny od lokacji/pogody.
- Optymalizacja mobilna (jakość, sterowanie, bateria), testy na różnych
  rozdzielczościach, profilowanie FPS i pamięci.
- Zapis wieloslotowy, eksport/import zapisu, osiągnięcia FREEPLAY.
