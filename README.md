# Nadia: Rytm Miasta 💃 — v6: PRAWDZIWE 3D + smartfon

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
  hoodie, strój sceniczny…), makijaż zmienia usta/kreskę/rumieniec modelu
- **Animacje proceduralne**: chodzenie/bieganie (cykl nóg i rąk, kołysanie
  bioder), idle, taniec hip-hop, sprzątanie z odkurzaczem, gotowanie,
  prysznic, makijaż, siedzenie, sen, machanie, gesty rozmowy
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
