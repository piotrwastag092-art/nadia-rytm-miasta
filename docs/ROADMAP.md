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

## Etap 2 — architektura i wydajność

- Podział ładowania zasobów (priorytet: mieszkanie/Artia → miasto → reszta),
  wskaźnik ładowania z postępem, leniwe doczytywanie modeli GLB wg odległości.
- LOD dla budynków/drzew, instancing powtarzalnych elementów (latarnie, ławki,
  znaki), frustum culling zweryfikowany pomiarami FPS.
- Walidacja i naprawa zapisu gry (schemat, migracje, obsługa quota),
  zapis pozycji 3D, osobne ustawienia; rozważenie IndexedDB dla galerii.
- Porządki w kodzie: usunięcie martwych duplikatów (`openMap`, stary
  `openPhone`), koniec inline `onclick`, cooldown wypłaty.

## Etap 3 — grafika i środowisko

- Fasady budynków: balkony, witryny, szyldy, klimatyzatory; chodniki,
  krawężniki, przejścia dla pieszych, znaki, przystanki, sygnalizacja.
- Materiały PBR (ambientCG/Poly Haven CC0): mokry asfalt po deszczu,
  szkło witryn z odbiciami, metal, drewno; HDRI jako środowisko.
- Oświetlenie nocne: światła witryn i neonów, reflektory pojazdów,
  lepsza ekspozycja i mgła; cienie kontaktowe postaci.

## Etap 4 — postać i animacje

- Animacje szkieletowe (chodzenie/bieg/skok/idle/taniec/gesty) — ocena
  modeli glTF CC0 i animacji Mixamo (licencja) vs dalszy rozwój modelu
  proceduralnego; płynne przejścia (blending), IK stóp na schodach/mostku.
- Ubrania i włosy z fizyką uproszczoną, mimika w dialogach.

## Etap 5 — żyjące miasto

- Piesi przechodnie (proste harmonogramy, rozmowy, ławki, telefony),
  rowerzyści; gęstość zależna od jakości i pory dnia.
- Ruch uliczny: samochody i autobusy na trasach, sygnalizacja świetlna,
  skrzyżowania, piesi na pasach; tramwaj z przystankami.
- Pogoda dynamiczna: zachmurzenie, wiatr, mokre nawierzchnie, kałuże;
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
