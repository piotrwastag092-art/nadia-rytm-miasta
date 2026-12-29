# Nadia: Rytm Miasta 💃 — v5: interaktywna Nadia

**Fotorealistyczny symulator życia** Nadii — instruktorki hip-hopu z **Artii**
w Warszawie. W v5 Nadia jest **interaktywna**: chodzi po scenie, wykonuje
akcje z animacją i widocznym efektem, a świat i postacie wyglądają jak
ze zdjęć.

Gra działa w przeglądarce: **https://piotrwastag092-art.github.io/nadia-rytm-miasta/**

## Interaktywna Nadia

- **Ruch**: kliknij miejsce na scenie albo strzałki ← → — Nadia idzie tam
  z animacją chodzenia, cieniem i odwracaniem się w stronę ruchu; NPC też
  wędrują po scenie
- **Hotspoty**: podświetlone obiekty (kanapa, łóżko, lodówka, prysznic,
  toaletka, szafa, lustro w Artii, ekspres w kawiarni…) — kliknięcie =
  Nadia podchodzi i działa
- **Sprzątanie z efektem**: bałagan (ubrania, talerze, pudełka) widać
  w mieszkaniu i narasta z czasem; przy sprzątaniu Nadia chodzi po pokoju,
  rzeczy znikają stopniowo, pasek czystości rośnie, na koniec błysk
- **Akcje z animacją**: gotowanie (para), prysznic/kąpiel (krople),
  makijaż, taniec, sen (Zzz), kot (serca), kawa, rozmowy z gestami
  i dymkami w stylu Nadii

## Garderoba — 13 stylizacji

Jak z Instagrama Nadii i w jej stylu: zielony top „09” (domyślny, jak
ze zdjęcia), różowy crop + jasne jeansy, biały top + czarne spodnie,
czarny top + moro, jasna kurtka podróżna, oversize hoodie + cargo,
jeansowa kurtka, komplet treningowy, domowy look, beżowy płaszcz,
czerwona sukienka, czarna sukienka ze złotem i strój sceniczny
z cekinami. Część do kupienia, wybór zapisuje się i zmienia postać
w scenie.

## Mapa Warszawy

Fotorealistyczna Warszawa z lotu ptaka (Wisła, mosty, dzielnice),
piny 28 lokacji z ikonami i znacznikami postaci, animowana trasa,
filtry (praca / jedzenie / zakupy / relaks / dom), zoom i przeciąganie,
podróż pieszo / metrem / taxi / rowerem z czasem i kosztem.

## Świat i symulator

- **28 lokacji**: mieszkanie (5 pomieszczeń), Artia (sala, recepcja,
  szatnia), centrum, Stare Miasto, bulwary, most, plaża, park, Łazienki,
  kawiarnia, restauracja, sklep, galeria, kino, siłownia, teatr, osiedle,
  biurowiec (dyżury Piotrka), metro, dworzec i Paryż (cel: 2500 zł)
- **Potrzeby, rutyna, czystość mieszkania, kot Puszek, czynsz**
- **Praca**: zajęcia hip-hop (gra rytmiczna), próby, warsztaty, 6 rang,
  wypłaty, umiejętności, fabuła wielkiego pokazu dnia 7
- **Makijaż** na fotorealistycznym portrecie + klientki
- **Telefon**: wiadomości w stylu Nadii, social media, bank, relacje,
  statystyki i osiągnięcia
- **Postacie**: Nadia, Piotrek, Julia, Basia, Oliwia i Maja —
  fotorealistyczne, z harmonogramem; dialogi krótkie, małymi literami,
  bezpośrednio i z humorem (kwestie oryginalne)
- Zapis w `localStorage` z migracją zapisu v4; mysz / dotyk / klawiatura

## Technicznie

Czysty HTML/CSS/JS (`index.html`, `style.css`, `game.js`) + grafiki
`assets/*.webp` (generowane, fotorealistyczne; żadnych prawdziwych
fotografii w repozytorium). Bez build stepu — GitHub Pages serwuje
bezpośrednio z gałęzi `main`.

## TODO

- Więcej animacji postaci i scen z przyjaciółkami
- Zgoda Nadii i przyjaciółek przed szerszą promocją gry
