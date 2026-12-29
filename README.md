# Nadia: Rytm Miasta 💃 — v4: fotorealistyczny symulator życia

**Fotorealistyczny, sceniczny symulator życia** Nadii — instruktorki hip-hopu
z **Artii** w Warszawie. Grafika jak z life-simulatora: fotorealistyczne
lokacje i postacie wyglądające jak osoby ze zdjęć (Nadia domyślnie jak na
zdjęciu: zielony top „09”, mocny makijaż, złote naszyjniki), bez kreskówki.

Gra działa w przeglądarce: **https://piotrwastag092-art.github.io/nadia-rytm-miasta/**

## Mega świat — 28 lokacji

- **Mieszkanie**: salon, sypialnia, kuchnia, łazienka, studio makijażu
- **Artia**: sala z neonem, recepcja, szatnia
- **Centrum**: ulica z tramwajem, Stare Miasto, kawiarnia, restauracja,
  sklep kosmetyczny, galeria handlowa, kino, siłownia, teatr (scena pokazu)
- **Wisła**: bulwary, most, plaża
- **Zieleń**: park, Łazienki Królewskie
- **Inne**: osiedle, biurowiec (dyżury Piotrka), metro (peron + wagon),
  dworzec i **Paryż** jako cel fabularny (2500 zł)

Mapa świata z dzielnicami, znacznikami postaci i podróżą pieszo / metrem /
taksówką / rowerem. Dzień, wieczór i noc przez filtry światła, pogoda
(słońce, chmury, deszcz, śnieg) jako nakładka. Tła ładują się leniwie.

## Symulator życia

- **Potrzeby**: energia, sytość, higiena, nastrój, ludzie, kondycja
- **Rutyna**: pobudka, śniadanie i gotowanie, prysznic, makijaż, metro,
  praca w Artii, zakupy, trening, spotkania, sen; czynsz co 7 dni
- **Praca i kariera**: zajęcia hip-hop (gra rytmiczna), próby, warsztaty,
  6 rang w Artii, wypłaty, umiejętności (taniec, makijaż, charyzma, kondycja)
- **Fabuła**: wielki pokaz Artii dnia 7, potem tryb swobodny
- **Makijaż**: looki na fotorealistycznym portrecie Nadii + klientki
- **Telefon**: wiadomości seriami jak na Instagramie, social media,
  bank i cel Paryż, relacje, statystyki i osiągnięcia
- **Postacie**: Nadia, Piotrek, Julia, Basia, Oliwia i Maja — fotorealistyczne,
  z harmonogramem miejsc i pór; dialogi i komunikaty w stylu Nadii
  (krótko, małymi literami, bezpośrednio, z humorem; kwestie oryginalne)
- Kot Puszek, finanse, oszczędzanie, osiągnięcia, zapis w `localStorage`
  z migracją zapisu z v3

## Sterowanie

Mysz / dotyk / klawiatura. Gra rytmiczna: strzałki, `DFJK` albo dotykanie
torów. Spacja/Enter — dalej w dialogu.

## Technicznie

Czysty HTML/CSS/JS (`index.html`, `style.css`, `game.js`) + grafiki
`assets/*.webp` (generowane, fotorealistyczne; żadnych prawdziwych
fotografii w repozytorium). Bez build stepu — GitHub Pages serwuje
bezpośrednio z gałęzi `main`.

## TODO

- Więcej strojów i looków Nadii, animacje przejść między lokacjami
- Zgoda Nadii i przyjaciółek przed szerszą promocją gry
