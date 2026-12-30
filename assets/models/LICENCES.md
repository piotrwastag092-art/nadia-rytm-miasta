# Modele 3D — źródła i licencje (v7.3)

Wszystkie modele: **CC0 1.0** (domena publiczna) — darmowe, także komercyjnie,
bez obowiązku atrybucji. Pobrane 2026-12-29 wyłącznie z oficjalnych źródeł,
bez logowań i plików wykonywalnych. Żadnych prawdziwych zdjęć osób.

## Poly Haven — https://polyhaven.com (licencja CC0: https://polyhaven.com/license)
Realistyczne modele PBR (wariant glTF 1K; tekstury przeskalowane do maks. 512/256 px
i osadzone w pojedynczych plikach .glb dla wydajności):
sofa_02, modern_coffee_table_01, dining_table, dining_chair_02,
painted_wooden_chair_01, vintage_day_bed, television_02, modern_ceiling_lamp_01,
potted_plant_02, throw_pillows_01, painted_wooden_bench, street_lamp_01,
wooden_bookshelf_worn, painted_wooden_cabinet, drawer_cabinet, side_table_01,
metal_office_desk, hanging_picture_frame_01, alarm_clock_01, wall_clock,
ornate_mirror_01, planter_pot_clay.
Strona modelu: https://polyhaven.com/a/<nazwa>

Niebo/środowisko PBR: sky-env.webp — kloofendal_48d_partly_cloudy_puresky
(Poly Haven, CC0), tonemapped JPG przeskalowany do 1024×512.

## Kenney — https://kenney.nl (licencja CC0)
Furniture Kit 2.0 (https://kenney.nl/assets/furniture-kit) i
Nature Kit 2.1 (https://kenney.nl/assets/nature-kit); pliki kenney-*.glb
to niezmienione modele z paczek (książki, poduszki, rośliny, sprzęt AGD/RTV,
drzewa, kwiaty, krzewy, skały).

## Kenney — postacie i kot (v8.4, CC0)
Pobrane 2026-12-30 z oficjalnych stron paczek (licencja CC0 1.0,
http://creativecommons.org/publicdomain/zero/1.0/ — także komercyjnie,
bez obowiązku atrybucji; plik License.txt w każdej paczce):

- **Animated Characters Protagonists** (https://kenney.nl/assets/animated-characters-protagonists):
  modele ped-{feminine,medium,large,small} (niezmienione), animacje
  anim-{idle,walk,run} (z plików animacji usunięto siatkę/materiały,
  zostawiono szkielet i klipy — optymalizacja rozmiaru), skóry
  przeskalowane z 1024 do 512 px i przekonwertowane do WebP.
  Wszystkie pliki zakodowano base64 w `assets/characters/char-models.js`
  (publikacja przez konektor GitHub obsługuje tylko UTF-8; dekodowanie
  w `loadGLB` w game3d.js).
- **Cube Pets** (https://kenney.nl/assets/cube-pets): kot (zostawiono
  animacje idle/walk/run/sleep/dance/wave, resztę klipów usunięto;
  paleta colormap.png osadzona w GLB), również base64 w char-models.js.

Sprawdzono też: Quaternius Universal Base Characters + Universal
Animation Library (CC0, ciała w strojach superhero/bazie, ~13k trójkątów —
nie pasują do codziennych przechodniów ani tożsamości postaci),
Kenney Mini Characters (CC0, proporcje chibi — odrzucone wizualnie),
Poly Haven (brak rigowanych ludzi). Nadia i postacie imienne zachowują
fotorealistyczne sprite'y, bo żaden dostępny model CC0 nie oddaje ich
wyglądu 1:1.

## v8.5 — pojazdy i sygnalizacja

Samochody, taksówki, autobusy, sygnalizatory i przystanki tramwajowe
są modelami proceduralnymi budowanymi w kodzie (`game3d.js`) — bez
zasobów zewnętrznych, więc bez dodatkowych licencji. Wybrano to
zamiast paczek modeli aut (np. Kenney Car Kit CC0), żeby zachować
budżet wydajności z v8.2 (kilka meshów na pojazd, wspólne geometrie
i materiały, lampy sygnalizatorów jako InstancedMesh).
