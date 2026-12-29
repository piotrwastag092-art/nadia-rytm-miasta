# Nadia: Rytm Miasta 🎧💄

Free-roam gra przeglądarkowa o Nadii — tancerce i instruktorce hip-hopu
z Warszawy. Bez brainrota: spokojny, rozbudowany wolny świat, w którym
robisz makijaż, prowadzisz zajęcia dla dzieci w szkole tańca **Artia**,
zarabiasz, kupujesz kosmetyki i spotykasz przyjaciół — w swoim tempie.

Czysty HTML/CSS/JS, **bez build stepu**. Działa po otwarciu `index.html`
i na GitHub Pages.

## Jak grać

| Klawisz | Akcja |
|---|---|
| `W A S D` / strzałki | chodzenie |
| `Shift` | bieg |
| `E` / `Enter` | interakcja (wejście, rozmowa, akcja) |
| `Esc` | zamknij panel |
| strzałki / `D F J K` | kroki na zajęciach rytmicznych |

Na telefonie pojawiają się przyciski dotykowe (kierunki + `E`,
a na zajęciach cztery strzałki).

## Co jest w grze (v2)

- **Wolny świat 2D (top-down)** inspirowany Warszawą: dom Nadii ze
  studiem makijażu, szkoła tańca **Artia**, sklep kosmetyczny „Blask”,
  kawiarnia „Między zajęciami”, stacja metra (szybkie przejazdy),
  park z ławkami i fontanną, ulice, spacerujący uczniowie i mieszkańcy.
- **Mega personalizacja makijażu i wyglądu** z podglądem na żywo:
  odcień skóry, fryzura i kolor włosów, cienie do powiek (+ intensywność),
  eyeliner, rzęsy, róż, szminka, paznokcie, strój i dodatki.
  Domyślny wygląd odwzorowuje cechy Nadii ze zdjęć (długie proste ciemne
  włosy, jasna karnacja, naturalny makijaż, delikatny naszyjnik,
  bransoletka z zawieszkami, gumka na nadgarstku, jasnoniebieskie
  paznokcie) jako stylizowany rysunek — **bez prawdziwych fotografii**.
  Stroje ze zdjęć są w grze: biały top bez rękawów, sceniczny różowy
  crop top + jasne jeansy, czarny top + spodnie moro, jasna kurtka.
  Część kosmetyków odblokowuje sklep.
- **Praca w Artii**: mini-gra rytmiczna prowadzenia zajęć hip-hopu dla
  dzieci — nuty/strzałki w rytm, punkty, combo, reakcje dzieci,
  wypłata zależna od wyniku.
- **System dnia**: zegar, energia, pieniądze, codzienne zadania
  (makijaż, zajęcia, zakupy, spotkanie, odpoczynek), sen = nowy dzień.
- **Piotrek NPC** pojawia się momentami (rano przy Artii w garniturze
  z czerwonym krawatem, w południe przy kawiarni, po południu w parku).
  Wygląd na podstawie jego Instagrama (ciemne włosy, kolczyk), dialogi
  oryginalne, w duchu ciepłej, żartobliwej przyjaźni.
- **Przyjaciółki Nadii jako NPC (v2)** — stylizowane postacie wg cech
  z ich publicznych zdjęć, imiona nad głowami, rozmowa klawiszem `E`,
  oryginalne dialogi w klimacie tanecznej ekipy:
  - **Julia** (@julia.feliniak) — tancerka, nauczycielka i managerka
    Artii; brązowy top i białe spodenki; przy Artii w godzinach pracy
    (8:30–18:00), ogarnia grafik zajęć. (Kolor/długość włosów nie były
    wiarygodnie ustalone ze zdjęć — w grze neutralnie: średni brąz.)
  - **Basia** (@_basia_jagiello) — instruktorka commercial; długie rude
    włosy, czarny top, szerokie czarne spodnie, białe sneakersy;
    w południe przy kawiarni, wieczorem w parku.
  - **Oliwia** (@oliwiaa_g_) — tancerka/instruktorka Artii; włosy upięte
    do tańca, czarny strój treningowy z koszulą zawiązaną w pasie
    (w parku bluza moro); rano w parku, po południu przy Artii.
  - **Maja** (@maja.sami) — gościnna choreografka przy Artii po
    południu; bujne loki (co drugi dzień wysoki kok), złote kolczyki
    koła i naszyjniki, koszulka moro na białym długim rękawie,
    szerokie jasne jeansy.
  Nowe zadania dzienne: porozmawiaj z Julią przed zajęciami oraz
  spotkaj Basię i Oliwię. Zapis z v1 wczytuje się bez utraty postępu
  (nowe zadania dochodzą jako niewykonane).
- **Zapis** w `localStorage` (automatyczny + przycisk 💾).

## Uruchomienie lokalnie

Wystarczy otworzyć `index.html` w przeglądarce. Jeśli przeglądarka
blokuje pliki lokalne, uruchom prosty serwer w katalogu gry:

```bash
python3 -m http.server 8000
# potem otwórz http://localhost:8000
```

## Publikacja na GitHub Pages

Docelowe konto: **piotrwastag092-art** (nic nie jest jeszcze opublikowane).

1. Utwórz na GitHubie nowe repozytorium, np. `nadia-rytm-miasta`
   (publiczne, bez README — mamy własny).
2. W katalogu gry:

   ```bash
   git init            # jeśli repo jeszcze nie istnieje
   git add .
   git commit -m "Nadia: Rytm Miasta v1"
   git branch -M main
   git remote add origin https://github.com/piotrwastag092-art/nadia-rytm-miasta.git
   git push -u origin main
   ```

3. Na GitHubie: **Settings → Pages → Build and deployment →
   Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save**.
4. Po chwili gra będzie pod adresem
   `https://piotrwastag092-art.github.io/nadia-rytm-miasta/`.

## Struktura plików

- `index.html` — ekrany i panele UI
- `style.css` — oprawa (róż/fiolet, taneczny klimat)
- `game.js` — cała logika gry (świat, makijaż, rytm, zadania, zapis)
- `README.md` — ten plik

## TODO / dalszy rozwój

- [ ] Dostrojenie relacji Nadia–Piotrek wyłącznie za zgodą obojga;
      obecne dialogi są oryginalne i nie zawierają cytatów ani
      prywatnych szczegółów z rozmów.
- [ ] Zgoda przyjaciółek (Julii, Basi, Oliwii i Mai) na publikację gry
      z ich postaciami — przed wrzuceniem na publiczne GitHub Pages
      warto je zapytać; do tego czasu repo trzymać prywatnie.
- [ ] Ewentualne sprite'y / grafiki postaci zamiast rysowania w canvas
      (tylko materiały, na które Nadia i Piotrek wyrażą zgodę).
- [ ] Więcej dzielnic Warszawy, wnętrza budynków, pogoda i pory roku.
- [ ] Rozbudowa zajęć: poziomy trudności, choreografie, występy.
- [ ] Więcej NPC i wątków pobocznych, sklep z ubraniami.
- [ ] Muzyka i efekty dźwiękowe (WebAudio, bez plików zewnętrznych).
