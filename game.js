"use strict";
/* ============================================================
   Nadia: Rytm Miasta — free-roam gra przeglądarkowa (v2)
   Czysty HTML/CSS/JS, bez build stepu. Gotowa na GitHub Pages.

   Relacja Nadia–Piotrek: dialogi są ORYGINALNE i jedynie
   inspirowane charakterem ich przyjaźni (ciepła, żartobliwa,
   codzienna). Nie zawierają cytatów ani prywatnych szczegółów
   z rozmów. TODO: dalsze dostrajanie tonu tylko za zgodą obojga.
   Postacie są stylizowanymi rysunkami canvas — bez zdjęć z IG.
   v2: przyjaciółki Nadii jako NPC (Julia, Basia, Oliwia, Maja),
   wygląd stylizowany wg ich publicznych zdjęć, dialogi oryginalne.
   ============================================================ */

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------------- wygląd / makijaż ---------------- */
const LOOK_OPTIONS = [
  { key: "skin", label: "Odcień skóry", type: "swatch", values: [
    ["#ffe3d3","Porcelana"],["#ffd3b6","Jasny"],["#f2b98a","Śniady"],["#c68642","Karmel"],["#8d5524","Brąz"],["#5c3a21","Głęboki brąz"]] },
  { key: "hairStyle", label: "Fryzura", type: "chip", values: [
    ["straight","Długie proste (jak na co dzień)"],["ponytail","Wysoki kucyk"],["bun","Kok tancerki"],
    ["long","Długie fale"],["bob","Bob"],["braids","Warkocze"],["curly","Lokówki"]] },
  { key: "hairColor", label: "Kolor włosów", type: "swatch", values: [
    ["#1d130d","Bardzo ciemny brąz"],["#2b1a12","Ciemny brąz"],["#000000","Czerń"],["#6b3a1f","Kasztan"],["#b5651d","Miedź"],
    ["#e8c476","Blond"],["#ff4fa3","Róż"],["#7b2ff7","Fiolet"],["#3aa7ff","Błękit","paleta-neon"]] },
  { key: "eyeshadow", label: "Cienie do powiek", type: "swatch", values: [
    ["none","Brak"],["#f7d9c4","Naturalny beż"],["#f7a8c4","Pudrowy róż"],["#b388ff","Lawenda"],["#8e44ad","Śliwka"],
    ["#f39c6b","Brzoskwinia"],["#5dade2","Błękit"],["#58d68d","Mięta","paleta-neon"],
    ["#ffd166","Złoty brokat","brokat-zloty"],["#2ecc71","Neonowa zieleń","paleta-neon"]] },
  { key: "eyeshadowIntensity", label: "Intensywność cieni", type: "range" },
  { key: "eyeliner", label: "Eyeliner", type: "chip", values: [
    ["none","Brak"],["thin","Cienka kreska"],["wing","Jaskółka"],["bold","Mocny"],["color","Kolorowy"]] },
  { key: "lashes", label: "Rzęsy", type: "chip", values: [
    ["natural","Naturalne"],["mascara","Tusz"],["volume","Objętość"],["drama","Sceniczne"]] },
  { key: "blush", label: "Róż na policzki", type: "swatch", values: [
    ["none","Brak"],["#ffb3c6","Delikatny"],["#ff7aa2","Różowy"],["#ff8c69","Koral"],["#e75480","Malinowy"]] },
  { key: "lipstick", label: "Szminka", type: "swatch", values: [
    ["#e8a0a8","Naturalna"],["#ff7aa2","Róż"],["#e91e63","Fuksja"],["#c0392b","Klasyczna czerwień"],
    ["#ff8c69","Koral"],["#8e44ad","Fiolet"],["#6c3483","Śliwka","szminki-premium"],["#222222","Czarna","szminki-premium"]] },
  { key: "nails", label: "Paznokcie", type: "swatch", values: [
    ["#a8d8f0","Jasnoniebieski"],["#f5c6d6","French"],["#ff4fa3","Róż"],["#e91e63","Fuksja"],["#c0392b","Czerwień"],
    ["#7b2ff7","Fiolet"],["#222222","Czerń"],["#ffd166","Złoto","brokat-zloty"],["#5eead4","Mięta","paleta-neon"]] },
  { key: "outfit", label: "Strój", type: "chip", values: [
    ["whiteTop","Biały top bez rękawów + ciemny dół"],
    ["stagePink","Sceniczny: różowy crop top + jasne jeansy"],
    ["camo","Czarny top + spodnie moro"],
    ["travel","Jasna kurtka + ciemne spodnie"],
    ["hiphop","Hip-hop: bluza i cargo"],["pink","Różowy dres"],["violet","Fioletowy komplet"],
    ["street","Streetwear"],["stage","Sceniczny błysk","stroj-sceniczny"],["comfy","Wygodny na co dzień"]] },
  { key: "accessory", label: "Dodatek", type: "chip", values: [
    ["none","Brak"],["headband","Opaska"],["cap","Czapka z daszkiem"],["earrings","Kolczyki koła"],
    ["necklace","Naszyjnik"],["crown","Korona sceniczna","stroj-sceniczny"]] },
];
/* Domyślny wygląd Nadii odwzorowuje cechy widoczne na jej publicznych
   zdjęciach (jasna karnacja, długie proste ciemne włosy, naturalny
   makijaż, delikatny naszyjnik, jasnoniebieskie paznokcie) jako
   stylizowany rysunek — bez wstawiania prawdziwych fotografii. */
const DEFAULT_LOOK = { skin:"#ffe3d3", hairStyle:"straight", hairColor:"#1d130d",
  eyeshadow:"#f7d9c4", eyeshadowIntensity:30, eyeliner:"thin", lashes:"mascara",
  blush:"#ffb3c6", lipstick:"#e8a0a8", nails:"#a8d8f0", outfit:"whiteTop", accessory:"necklace" };
const OUTFIT_COLORS = { whiteTop:["#ffffff","#26262e","#ffffff"],
  stagePink:["#ff7aa2","#bcd9ea","#1a1a1a"], camo:["#1a1a1a","#5a6b4a","#ffffff"],
  travel:["#e8e2d4","#2d2d44","#ffffff"],
  hiphop:["#7b2ff7","#2d2d44","#ffffff"], pink:["#ff7aa2","#ff4fa3","#ffffff"],
  violet:["#4a148c","#7b2ff7","#ffd166"], street:["#222222","#555f6e","#ff4fa3"],
  stage:["#ffd166","#d81b74","#ffffff"], comfy:["#f7a8c4","#8ecae6","#ffffff"] };

const SHOP_ITEMS = [
  { id:"paleta-neon", name:"Paleta neonowa", desc:"Neonowe cienie, błękitne włosy i miętowe paznokcie.", price:90 },
  { id:"brokat-zloty", name:"Złoty brokat", desc:"Złote cienie i paznokcie — idealne na scenę.", price:70 },
  { id:"szminki-premium", name:"Szminki premium", desc:"Śliwkowa i czarna szminka.", price:55 },
  { id:"stroj-sceniczny", name:"Strój sceniczny", desc:"Błyszczący komplet i korona sceniczna.", price:140 },
  { id:"kawa-na-wynos", name:"Karta kawiarni", desc:"Kawa w kawiarni tańsza o połowę, na zawsze.", price:60 },
];

/* ---------------- świat ---------------- */
const WORLD = { w: 2400, h: 1600 };
const BUILDINGS = [
  { id:"home",  x:170,  y:170, w:330, h:240, color:"#f7a8c4", roof:"#d81b74", label:"🏠 Dom Nadii", sub:"studio makijażu", door:[335,430] },
  { id:"artia", x:900,  y:140, w:520, h:320, color:"#b388ff", roof:"#4a148c", label:"💃 ARTIA", sub:"szkoła tańca", door:[1160,480] },
  { id:"shop",  x:1700, y:190, w:360, h:250, color:"#ffd166", roof:"#e67e22", label:"🛍️ Blask", sub:"sklep kosmetyczny", door:[1880,460] },
  { id:"cafe",  x:420,  y:950, w:380, h:260, color:"#ffb38a", roof:"#a0522d", label:"☕ Kawiarnia", sub:"„Między zajęciami”", door:[610,1230] },
  { id:"metro", x:1850, y:980, w:340, h:220, color:"#8ecae6", roof:"#1d3557", label:"🚇 Metro", sub:"szybkie przejazdy", door:[2020,1220] },
];
const TREES = [];
for (let i = 0; i < 46; i++) {
  const x = rand(80, WORLD.w - 80), y = rand(80, WORLD.h - 80);
  if (BUILDINGS.some(b => x > b.x - 70 && x < b.x + b.w + 70 && y > b.y - 70 && y < b.y + b.h + 70)) continue;
  if (y > 620 && y < 780) continue;               // główna ulica
  if (x > 620 && x < 760) continue;               // ulica pionowa
  TREES.push({ x, y, r: rand(26, 44) });
}
const BENCHES = [[1250,980],[1450,1080],[1100,1150],[1550,920]];
const PARK = { x:1000, y:830, w:700, h:470 };

/* ---------------- stan gry ---------------- */
const SAVE_KEY = "nadia-rytm-miasta-v1";
function freshState() {
  return {
    day:1, minutes:9*60, money:120, energy:100,
    look:{...DEFAULT_LOOK}, unlocked:[],
    quests:{ makeup:false, class:false, buy:false, piotrek:false, relax:false,
             julia:false, friends:false },
    met:{ basia:false, oliwia:false },   // v2: kogo już dziś spotkałaś
    stats:{ classes:0, earned:0, bestCombo:0, talks:0 },
    player:{ x:335, y:500 },
  };
}
let S = freshState();
let started = false, paused = false;
const keys = {};
const touchDir = { up:false, down:false, left:false, right:false };
let facing = 1, walkPhase = 0, moving = false;
let toastTimer = null;

const QUESTS = [
  { id:"makeup",  text:"Zrób makijaż przed zajęciami (studio w domu albo przycisk 💄)", reward:" +10 ⚡ pewności siebie", money:0 },
  { id:"class",   text:"Poprowadź zajęcia hip-hopu dla dzieci w Artii", reward:" wypłata za zajęcia", money:0 },
  { id:"buy",     text:"Kup coś w sklepie kosmetycznym „Blask”", reward:" +15 zł zwrotu z promocji", money:15 },
  { id:"piotrek", text:"Spotkaj się z Piotrkiem (kawiarnia w południe, park po południu)", reward:" +20 ⚡", money:0 },
  { id:"relax",   text:"Odpocznij chwilę: ławka w parku albo kawa w kawiarni", reward:" +10 zł napiwku od losu", money:10 },
  { id:"julia",   text:"Porozmawiaj z Julią przy Artii przed zajęciami (managerka ogarnia grafik)", reward:" +10 ⚡ spokoju przed zajęciami", money:0 },
  { id:"friends", text:"Spotkaj Basię (kawiarnia w południe) i Oliwię (park rano / przy Artii po południu)", reward:" +15 ⚡ od tanecznej ekipy", money:0 },
];

function saveGame(silent) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); if (!silent) toast("💾 Zapisano grę."); }
  catch (e) { if (!silent) toast("Nie udało się zapisać (localStorage niedostępny)."); }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    S = Object.assign(freshState(), data);
    S.look = Object.assign({...DEFAULT_LOOK}, data.look || {});
    S.quests = Object.assign(freshState().quests, data.quests || {});
    S.met = Object.assign(freshState().met, data.met || {});   // migracja zapisu v1 → v2
    S.stats = Object.assign(freshState().stats, data.stats || {});
    return true;
  } catch (e) { return false; }
}
function fmtTime(mins) {
  const h = Math.floor(mins / 60) % 24, m = Math.floor(mins % 60);
  return String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0");
}
function toast(msg, ms = 3400) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, ms);
}
function completeQuest(id) {
  if (S.quests[id]) return;
  S.quests[id] = true;
  const q = QUESTS.find(q => q.id === id);
  if (q && q.money) S.money += q.money;
  if (id === "makeup") S.energy = clamp(S.energy + 10, 0, 100);
  if (id === "piotrek") S.energy = clamp(S.energy + 20, 0, 100);
  if (id === "julia") S.energy = clamp(S.energy + 10, 0, 100);
  if (id === "friends") S.energy = clamp(S.energy + 15, 0, 100);
  toast("✅ Zadanie wykonane: " + (q ? q.text.split("(")[0].trim() : id));
  renderQuestTracker(); updateHUD(); saveGame(true);
}
function updateHUD() {
  $("hudClock").textContent = "🕐 " + fmtTime(S.minutes) + " · Dzień " + S.day;
  $("hudMoney").textContent = "💰 " + S.money + " zł";
  $("energyFill").style.width = clamp(S.energy, 0, 100) + "%";
}
function renderQuestTracker() {
  const left = QUESTS.filter(q => !S.quests[q.id]);
  $("questTracker").innerHTML = "<b>Zadania na dziś</b><br>" +
    QUESTS.map(q => `<span class="${S.quests[q.id] ? "done" : ""}">${S.quests[q.id] ? "✔" : "○"} ${q.text.split("(")[0].trim()}</span>`).join("<br>") +
    (left.length === 0 ? "<br>🌟 Wszystko zrobione — wolny wieczór!" : "");
}
function renderQuestPanel() {
  $("questList").innerHTML = QUESTS.map(q =>
    `<div class="quest-row ${S.quests[q.id] ? "done" : ""}">
       <div class="q-state">${S.quests[q.id] ? "✅" : "⬜"}</div>
       <div>${q.text}<div class="q-reward">Nagroda:${q.reward}</div></div>
     </div>`).join("") +
    `<p class="tiny">Statystyki: poprowadzone zajęcia: ${S.stats.classes} · zarobione łącznie: ${S.stats.earned} zł · najlepsze combo: ${S.stats.bestCombo}</p>`;
}

/* ---------------- NPC ---------------- */
const KID_COLORS = ["#ff7aa2","#ffd166","#5eead4","#8ecae6","#b388ff","#ffb38a"];
const npcs = [];
for (let i = 0; i < 9; i++) {
  const nearArtia = i < 5;
  npcs.push({ kind:"kid", name:pick(["Zosia","Kuba","Maja","Tymon","Lena","Oliwier","Nela","Franek","Iga"]),
    x: nearArtia ? rand(950,1400) : rand(PARK.x+60, PARK.x+PARK.w-60),
    y: nearArtia ? rand(500,600) : rand(PARK.y+60, PARK.y+PARK.h-60),
    tx:0, ty:0, wait:rand(0,3), color:pick(KID_COLORS), phase:rand(0,6),
    hair:pick(["#2b1a12","#6b3a1f","#e8c476","#1d130d"]) });
}
npcs.forEach(n => { n.tx = n.x; n.ty = n.y; });
const adults = [
  { kind:"adult", name:"Pani z kawiarni", x:700, y:1250, color:"#a0522d", phase:1 },
  { kind:"adult", name:"Sprzedawczyni z „Blasku”", x:1980, y:500, color:"#e67e22", phase:2 },
  { kind:"adult", name:"Przechodzień", x:800, y:700, color:"#555f6e", phase:3, tx:1600, ty:700, wait:0 },
];

/* Piotrek NPC — pojawia się momentami, zależnie od pory dnia.
   Charakter: ciepły, żartobliwy przyjaciel; wpada między zajęciami,
   pyta czy wszystko okej, proponuje kawę/spacer, czasem znika
   (sen/praca) i przeprasza, wspiera Nadię przed zajęciami. */
function piotrekSpot() {
  const h = S.minutes / 60;
  if (h >= 11.5 && h < 14.5) return { x:760, y:1260, where:"cafe" };
  if (h >= 16.5 && h < 20.5) return { x:1330, y:1030, where:"park" };
  if (h >= 8.5 && h < 10)    return { x:1030, y:540, where:"artia" };
  return null;
}
const PIOTREK_DIALOGS = {
  cafe: [
    [["Piotrek","Cześć! Dobrze, że jesteś. Wszystko u Ciebie okej?"],
     ["Nadia","Okej, okej. A Ty znowu po nocce wyglądasz jak zombie."],
     ["Piotrek","Zombie, ale punktualny. Kawa? Ja stawiam, Ty wybierasz stolik."],
     ["Nadia","Dobra, ale następnym razem ja stawiam. I nie znikaj mi bez słowa, bo się martwię."],
     ["Piotrek","Obiecuję. Jak zasnę, to chociaż napiszę „żyję”."]],
    [["Piotrek","Rezerwuję Cię dziś po zajęciach, zgoda? Spacer i coś dobrego."],
     ["Nadia","Zgoda, ale najpierw muszę przeżyć grupę ośmiolatków z energią na 200%."],
     ["Piotrek","Dasz radę. Oni Cię uwielbiają, widziałem, jak biegną do sali."],
     ["Nadia","Bo przynoszę naklejki. To czysta strategia."],
     ["Piotrek","Strategia działa. Ja też bym przybiegł za naklejkę."]],
  ],
  park: [
    [["Piotrek","Hej! Złapałem Cię po pracy. Jak poszły zajęcia?"],
     ["Nadia","Dzieci ogarnęły układ, ja prawie też. Prawie."],
     ["Piotrek","„Prawie” u Ciebie znaczy lepiej niż u większości ludzi „idealnie”."],
     ["Nadia","Nie podlizuj się. Chodź, przejdziemy się, opowiesz mi, co u Ciebie."],
     ["Piotrek","U mnie spokojnie. Najlepsza część dnia to właśnie teraz."]],
    [["Nadia","No wreszcie! Pisałam, dzwoniłam, a Ty cisza. Już się martwiłam."],
     ["Piotrek","Przepraszam, naprawdę. Zasnąłem po pracy jak kamień, telefon mi padł."],
     ["Nadia","Kamień by chociaż oddzwonił. Dobra, wybaczam. Ale następnym razem daj znak życia."],
     ["Piotrek","Będę dawał. A na zgodę: gorąca czekolada i spacer, ile chcesz."],
     ["Nadia","Umowa stoi. I nie marudź, jak będę Ci opowiadać o makijażu przez pół godziny."],
     ["Piotrek","Nigdy nie marudzę. Słucham jak podcastu."]],
  ],
  artia: [
    [["Piotrek","Wpadłem tylko na chwilę, przed Twoimi zajęciami. Powodzenia!"],
     ["Nadia","Dzięki. Trochę się stresuję, dziś nowa grupa."],
     ["Piotrek","Spokojnie. Włącz muzykę, uśmiechnij się i rób swoje. Reszta sama się ułoży."],
     ["Nadia","Dobra, dobra. Jak coś pójdzie nie tak, dzwonię do Ciebie po wsparcie moralne."],
     ["Piotrek","Dzwonisz o każdej porze. Ja odbieram. Prawie zawsze. Jak nie śpię."],
     ["Nadia","Właśnie. „Jak nie śpię” to u Ciebie połowa doby."]],
  ],
};
/* Przyjaciółki Nadii (v2) — stylizowane postacie wg cech widocznych na
   ich publicznych zdjęciach z Instagrama, bez prawdziwych fotografii.
   Dialogi oryginalne, w klimacie tanecznej ekipy z Artii.
   Uwaga: kolor/długość włosów Julii nie były wiarygodnie ustalone ze
   zdjęć — wybrano neutralnie (średni brąz, do ramion). */
const FRIENDS = [
  { id:"julia", name:"Julia", role:"managerka Artii",
    look:{ color:"#8a5a3b", pants:"#ffffff", shorts:true, shoes:"#ffffff",
           hair:"#5a3a26", hairStyle:"long", skin:"#ffd3b6" },
    spot(h) { return (h >= 8.5 && h < 18) ? { x:1310, y:545, where:"artia" } : null; },
    dialogs:[
      [["Julia","Nadiu, dobrze, że jesteś! Grafik na dziś ogarnięty, Twoja grupa o pełnej godzinie."],
       ["Nadia","Julia, Ty ogarniasz to studio lepiej niż ja własną torebkę."],
       ["Julia","Bo ja mam listę. Ty masz talent. Razem jesteśmy nie do zatrzymania."],
       ["Nadia","To ja idę rozgrzać dzieciaki, zanim zaczną biegać po ścianach."],
       ["Julia","Powodzenia! A po zajęciach kawa, moja kolej."]],
      [["Julia","Mam dla Ciebie dobrą wiadomość: rodzice pytają o dodatkową grupę hip-hopu."],
       ["Nadia","Serio? Czyli dzieciaki jednak nie uciekają ode mnie z płaczem."],
       ["Julia","Wręcz przeciwnie. Podobno w domu uczą rodzeństwo Twoich układów."],
       ["Nadia","To najmilsze, co dziś usłyszałam. Dobra, biorę tę grupę."],
       ["Julia","Wiedziałam. Zapisuję Cię w grafiku, gwiazdo."]],
    ] },
  { id:"basia", name:"Basia", role:"instruktorka commercial",
    look:{ color:"#1a1a1a", pants:"#1a1a1a", shoes:"#ffffff",
           hair:"#b03a1e", hairStyle:"long", skin:"#ffe3d3" },
    spot(h) { return (h >= 11 && h < 15) ? { x:500, y:1255, where:"cafe" }
             : (h >= 18 && h < 20.5) ? { x:1180, y:1120, where:"park" } : null; },
    dialogs:[
      [["Basia","Nadia! Siadaj, zamówiłam Ci już kawę. Opowiadaj, jak dzieciaki."],
       ["Nadia","Basia, Ty zawsze wiesz, czego mi trzeba. Dzieciaki szaleją, ale w dobrym sensie."],
       ["Basia","U mnie commercial też dziś ogień. Musimy kiedyś zrobić wspólne zajęcia."],
       ["Nadia","Hip-hop plus commercial? Dzieciaki by oszalały ze szczęścia."],
       ["Basia","To ustalone. Ja robię choreo, Ty rozgrzewkę i naklejki."]],
      [["Basia","Widziałam Twój makijaż z daleka. Te cienie to jest poziom."],
       ["Nadia","Uczę się od najlepszej. Twoje rude włosy robią połowę roboty za Ciebie."],
       ["Basia","Połowę. Druga połowa to pewność siebie, a tego Ci nie brakuje."],
       ["Nadia","Dobra, koniec słodzenia, bo się zarumienię mocniej niż różem."],
       ["Basia","To idziemy na salę pokazać im, jak się tańczy."]],
    ] },
  { id:"oliwia", name:"Oliwia", role:"tancerka i instruktorka Artii",
    look:{ color:"#1a1a1a", pants:"#26262e", shoes:"#ffffff",
           hair:"#2b1a12", hairStyle:"bun", skin:"#ffd3b6", waistShirt:"#c0392b" },
    spot(h) { return (h >= 9.5 && h < 13) ? { x:1500, y:1010, where:"park" }
             : (h >= 15 && h < 19.5) ? { x:930, y:545, where:"artia" } : null; },
    dialogs:[
      [["Oliwia","Hej! Właśnie ćwiczę układ na ławce w głowie. Ludzie patrzą dziwnie."],
       ["Nadia","Oliwia, Ty tańczysz nawet, jak stoisz w kolejce po bułki."],
       ["Oliwia","Bo rytm nie czeka. Pokażę Ci nowy krok, dzieciaki go pokochają."],
       ["Nadia","Dawaj. Tylko powoli, ja jeszcze nie piłam kawy."],
       ["Oliwia","Powoli to u mnie i tak szybko. Patrz: raz, dwa, obrót!"]],
      [["Oliwia","Masz koszulę w pasie jak ja? To już oficjalnie styl ekipy."],
       ["Nadia","Kopiuję najlepsze. A Twoja bluza moro dalej jest moją ulubioną."],
       ["Oliwia","Pożyczę Ci ją na występ. Tylko oddaj, bo to mój talizman."],
       ["Nadia","Umowa. A Ty wpadasz na moje zajęcia i robisz dzieciakom niespodziankę."],
       ["Oliwia","Zgoda. Przygotuj naklejki, bo będę gwiazdą gościnną."]],
    ] },
  { id:"maja", name:"Maja", role:"gościnna choreografka",
    look:{ color:"#5a6b4a", pants:"#bcd9ea", shoes:"#ffffff", sleeveColor:"#ffffff",
           hair:"#1d130d", hairStyle:"curly", skin:"#f2b98a", hoops:true, necklaces:true },
    spot(h) { return (h >= 14.5 && h < 20) ? { x:1460, y:545, where:"artia" } : null; },
    dialogs:[
      [["Maja","Nadia! Słyszałam, że Twoja grupa robi furorę. Muszę to zobaczyć."],
       ["Nadia","Maja, od Ciebie to komplement jak medal. Wpadnij na zajęcia!"],
       ["Maja","Wpadnę i pokażę im jeden układ. Tylko uprzedź dzieciaki, żeby nie zemdlały."],
       ["Nadia","One nie mdleją, one od razu kopiują kroki. Uważaj, bo Cię zatrudnią."],
       ["Maja","Jak płacą naklejkami, to biorę etat."]],
      [["Maja","Te złote koła i naszyjniki to mój znak rozpoznawczy. Bez nich nie tańczę."],
       ["Nadia","A ja bez jasnoniebieskich paznokci czuję się jak nie ja."],
       ["Maja","Każda ma swój talizman. Twój działa, bo dzieciaki Cię uwielbiają."],
       ["Nadia","Dobra, choreografko, pokaż mi ten nowy układ, zanim zacznę płakać ze wzruszenia."],
       ["Maja","Raz, dwa, trzy, cztery — i uśmiech, jakby sala była pełna!"]],
    ] },
];
function friendSpot(f) { return f.spot(S.minutes / 60); }
function activeFriends() {
  return FRIENDS.map(f => ({ f, spot: friendSpot(f) })).filter(o => o.spot);
}

const KID_LINES = [
  "Pani Nadiu, dziś robimy ten układ z obrotami?",
  "Ćwiczyłam w domu! Mama mówi, że już prawie umiem!",
  "Hip-hop jest najlepszy. Kropka.",
  "Pani Nadiu, a będzie dziś bitwa taneczna?",
  "Ja chcę stać z przodu, proszę!",
];
const ADULT_LINES = {
  "Pani z kawiarni":"Dzień dobry, Pani Nadiu! Jak zwykle po zajęciach?",
  "Sprzedawczyni z „Blasku”":"Mamy nowe palety cieni, akurat dla tancerek!",
  "Przechodzień":"Ładny dzień na spacer po Warszawie, prawda?",
};

/* ---------------- rysowanie postaci ---------------- */
function drawNadia(ctx, x, y, scale, look, phase, isMoving) {
  const [top, bottom, shoe] = OUTFIT_COLORS[look.outfit] || OUTFIT_COLORS.hiphop;
  const bob = isMoving ? Math.abs(Math.sin(phase)) * 3 : Math.sin(phase * 0.4) * 1;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(scale * facing, scale);
  // cień
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(0, 34 + bob, 17, 6, 0, 0, 7); ctx.fill();
  // nogi / buty
  const step = isMoving ? Math.sin(phase) * 8 : 0;
  ctx.fillStyle = bottom;
  ctx.fillRect(-11 + step * 0.4, 12, 9, 18); ctx.fillRect(3 - step * 0.4, 12, 9, 18);
  ctx.fillStyle = shoe;
  ctx.fillRect(-13 + step * 0.4, 28, 13, 6); ctx.fillRect(1 - step * 0.4, 28, 13, 6);
  // tułów (strój) — warianty inspirowane stylizacjami ze zdjęć
  ctx.fillStyle = top; roundRect(ctx, -15, -14, 30, 30, 9); ctx.fill();
  if (look.outfit === "stagePink") {           // crop top: odsłonięty brzuch
    ctx.fillStyle = look.skin; ctx.fillRect(-13, 4, 26, 9);
  } else if (look.outfit === "whiteTop") {     // dopasowany top bez rękawów
    ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-15, -6); ctx.lineTo(15, -6); ctx.stroke();
  } else if (look.outfit === "travel") {       // jasna kurtka: zamek i kieszenie
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 16); ctx.stroke();
    ctx.strokeRect(-12, 4, 8, 7); ctx.strokeRect(4, 4, 8, 7);
  } else {
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(-15, 8, 30, 4);
  }
  if (look.outfit === "camo") {                // plamy moro na spodniach
    ctx.fillStyle = "#44513a";
    [[-8,16],[6,20],[-4,25],[8,14]].forEach(([cx,cy]) => {
      ctx.beginPath(); ctx.ellipse(cx, cy, 4.5, 3, 0.4, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#77875f";
    [[-6,21],[5,16]].forEach(([cx,cy]) => {
      ctx.beginPath(); ctx.ellipse(cx, cy, 3.4, 2.2, -0.3, 0, 7); ctx.fill(); });
  }
  // ręce + paznokcie (top bez rękawów / crop = gołe ramiona)
  const swing = isMoving ? Math.sin(phase) * 6 : 2;
  const bareArms = ["whiteTop","stagePink"].includes(look.outfit);
  ctx.strokeStyle = bareArms ? look.skin : top; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-20, 8 + swing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(20, 8 - swing); ctx.stroke();
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(-20, 10 + swing, 5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(20, 10 - swing, 5, 0, 7); ctx.fill();
  ctx.fillStyle = look.nails;
  ctx.beginPath(); ctx.arc(-20, 13 + swing, 2.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(20, 13 - swing, 2.4, 0, 7); ctx.fill();
  // bransoletka z zawieszkami + gumka do włosów na nadgarstku (jak na zdjęciach)
  ctx.strokeStyle = "#c0c8d4"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(-19, 5 + swing, 4.6, 0, 7); ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(-19, 10 + swing, 1.7, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(19, 5 - swing, 4.6, 0, 7); ctx.stroke();
  // włosy z tyłu (długie style)
  ctx.fillStyle = look.hairColor;
  if (["long","braids","curly","straight"].includes(look.hairStyle)) {
    // długie proste włosy opadają na ramiona i plecy
    const len = look.hairStyle === "straight" ? 58 : look.hairStyle === "long" ? 52 : 42;
    roundRect(ctx, -17, -46, 34, len, look.hairStyle === "straight" ? 9 : 14); ctx.fill();
  }
  if (look.hairStyle === "ponytail") {
    ctx.beginPath(); ctx.ellipse(14, -34, 7, 20, 0.35, 0, 7); ctx.fill();
  }
  // głowa
  ctx.fillStyle = look.skin; ctx.beginPath(); ctx.arc(0, -30, 16, 0, 7); ctx.fill();
  // makijaż: cienie, róż, usta (widoczne też w małym sprite)
  if (look.eyeshadow !== "none") {
    ctx.globalAlpha = 0.25 + (look.eyeshadowIntensity / 100) * 0.65;
    ctx.fillStyle = look.eyeshadow;
    ctx.beginPath(); ctx.ellipse(-6, -34, 5, 3.4, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -34, 5, 3.4, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (look.blush !== "none") {
    ctx.globalAlpha = 0.55; ctx.fillStyle = look.blush;
    ctx.beginPath(); ctx.ellipse(-10, -25, 4.4, 2.8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -25, 4.4, 2.8, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = "#26202e";
  ctx.beginPath(); ctx.arc(-6, -31, 1.9, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -31, 1.9, 0, 7); ctx.fill();
  if (look.eyeliner !== "none") {
    ctx.strokeStyle = look.eyeliner === "color" ? "#7b2ff7" : "#14101c";
    ctx.lineWidth = look.eyeliner === "bold" ? 2.2 : 1.4;
    ctx.beginPath(); ctx.moveTo(-10, -33); ctx.lineTo(-2, -33.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -33.6); ctx.lineTo(10, -33); ctx.stroke();
    if (look.eyeliner === "wing" || look.eyeliner === "bold") {
      ctx.beginPath(); ctx.moveTo(10, -33); ctx.lineTo(14, -36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -33); ctx.lineTo(-14, -36); ctx.stroke();
    }
  }
  if (look.lashes === "volume" || look.lashes === "drama") {
    ctx.strokeStyle = "#14101c"; ctx.lineWidth = 1.1;
    [-9,-6,-3,3,6,9].forEach(dx => {
      ctx.beginPath(); ctx.moveTo(dx, -34); ctx.lineTo(dx + Math.sign(dx), -37.5); ctx.stroke();
    });
  }
  ctx.fillStyle = look.lipstick;
  ctx.beginPath(); ctx.ellipse(0, -20.5, 4.6, 2.4, 0, 0, 7); ctx.fill();
  // włosy z przodu wg fryzury
  ctx.fillStyle = look.hairColor;
  if (look.hairStyle === "bun") { ctx.beginPath(); ctx.arc(0, -49, 8, 0, 7); ctx.fill(); }
  if (look.hairStyle === "ponytail") { ctx.beginPath(); ctx.arc(3, -46, 6, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, -33, 16.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  if (look.hairStyle === "bob") { roundRect(ctx, -17, -46, 7, 26, 4); ctx.fill(); roundRect(ctx, 10, -46, 7, 26, 4); ctx.fill(); }
  if (look.hairStyle === "curly") {
    [-13,-6,1,8,14].forEach(dx => { ctx.beginPath(); ctx.arc(dx, -44 + Math.abs(dx) * 0.25, 6.5, 0, 7); ctx.fill(); });
  }
  if (look.hairStyle === "braids") {
    ctx.fillRect(-18, -40, 6, 34); ctx.fillRect(12, -40, 6, 34);
  }
  if (look.hairStyle === "straight") {   // proste pasma po bokach twarzy
    roundRect(ctx, -18, -42, 6, 40, 3); ctx.fill();
    roundRect(ctx, 12, -42, 6, 40, 3); ctx.fill();
  }
  // dodatki
  if (look.accessory === "headband") { ctx.strokeStyle = "#ff4fa3"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -32, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
  if (look.accessory === "cap") { ctx.fillStyle = "#222222";
    ctx.beginPath(); ctx.arc(0, -38, 16, Math.PI, 0); ctx.fill(); ctx.fillRect(2, -40, 22, 5); }
  if (look.accessory === "earrings") { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-16, -24, 4, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -24, 4, 0, 7); ctx.stroke(); }
  if (look.accessory === "necklace") { ctx.strokeStyle = "#d7dde8"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -17, 7.5, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = "#d7dde8"; ctx.beginPath(); ctx.arc(0, -9.5, 1.8, 0, 7); ctx.fill(); }
  if (look.accessory === "crown") { ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(-10,-46); ctx.lineTo(-10,-56); ctx.lineTo(-4,-49); ctx.lineTo(0,-58);
    ctx.lineTo(4,-49); ctx.lineTo(10,-56); ctx.lineTo(10,-46); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawPerson(ctx, x, y, scale, opts) {
  const bob = Math.sin(opts.phase) * 1.6;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 32 + bob, 15, 5, 0, 0, 7); ctx.fill();
  if (opts.shorts) {   // krótkie spodenki + gołe nogi (Julia)
    ctx.fillStyle = opts.skin || "#ffd3b6"; ctx.fillRect(-10, 16, 8, 12); ctx.fillRect(3, 16, 8, 12);
    ctx.fillStyle = opts.pants || "#ffffff"; ctx.fillRect(-11, 8, 10, 10); ctx.fillRect(2, 8, 10, 10);
  } else {
    ctx.fillStyle = opts.pants || "#3a3a52"; ctx.fillRect(-10, 10, 8, 18); ctx.fillRect(3, 10, 8, 18);
  }
  ctx.fillStyle = opts.shoes || "#ffffff"; ctx.fillRect(-12, 26, 12, 5); ctx.fillRect(1, 26, 12, 5);
  // długie włosy z tyłu (Basia, Julia)
  if (opts.hairStyle === "long") {
    ctx.fillStyle = opts.hair || "#3a2618";
    roundRect(ctx, -16, -44, 32, 52, 12); ctx.fill();
  }
  ctx.fillStyle = opts.color; roundRect(ctx, -14, -14, 28, 28, 8); ctx.fill();
  if (opts.color === "#5a6b4a") {   // plamy moro (koszulka Mai)
    ctx.fillStyle = "#44513a";
    [[-8,-8],[5,-2],[-3,6],[8,-11]].forEach(([cx,cy]) => {
      ctx.beginPath(); ctx.ellipse(cx, cy, 4.2, 2.8, 0.4, 0, 7); ctx.fill(); });
  }
  if (opts.waistShirt) {   // koszula zawiązana w pasie (Oliwia)
    ctx.fillStyle = opts.waistShirt; ctx.fillRect(-15, 8, 30, 7);
    ctx.beginPath(); ctx.arc(0, 12, 3.4, 0, 7); ctx.fill();
    ctx.fillRect(-3, 13, 5, 9);
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-15, 11.5); ctx.lineTo(15, 11.5); ctx.stroke();
  }
  ctx.strokeStyle = opts.sleeveColor || opts.color; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(-18, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, -8); ctx.lineTo(18, 8); ctx.stroke();
  ctx.fillStyle = opts.skin || "#ffd3b6"; ctx.beginPath(); ctx.arc(0, -29, 15, 0, 7); ctx.fill();
  ctx.fillStyle = opts.hair || "#3a2618";
  if (opts.hairStyle === "bun") { ctx.beginPath(); ctx.arc(0, -47, 7.5, 0, 7); ctx.fill(); }
  if (opts.hairStyle === "curly") {
    [-12,-6,0,6,12].forEach(dx => { ctx.beginPath(); ctx.arc(dx, -42 + Math.abs(dx) * 0.3, 6.2, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.arc(-15, -32, 5.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -32, 5.5, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, -32, 15.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  if (opts.hairStyle === "long") {   // pasma po bokach twarzy
    roundRect(ctx, -17, -40, 6, 34, 3); ctx.fill();
    roundRect(ctx, 11, -40, 6, 34, 3); ctx.fill();
  }
  if (opts.tie) { ctx.fillStyle = "#ffffff"; ctx.fillRect(-6, -14, 12, 16);
    ctx.fillStyle = "#d81b74"; ctx.beginPath(); ctx.moveTo(0,-13); ctx.lineTo(3.4,-8); ctx.lineTo(0,4); ctx.lineTo(-3.4,-8); ctx.closePath(); ctx.fill(); }
  if (opts.earring) { ctx.strokeStyle = "#d7dde8"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-15, -23, 3.2, 0, 7); ctx.stroke(); }
  if (opts.hoops) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.2;   // złote koła (Maja)
    ctx.beginPath(); ctx.arc(-15, -22, 4.4, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(15, -22, 4.4, 0, 7); ctx.stroke(); }
  if (opts.necklaces) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.5;   // naszyjniki (Maja)
    ctx.beginPath(); ctx.arc(0, -16, 7, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -15, 9.5, 0.35, Math.PI - 0.35); ctx.stroke(); }
  ctx.fillStyle = "#26202e";
  ctx.beginPath(); ctx.arc(-5, -30, 1.7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -30, 1.7, 0, 7); ctx.fill();
  ctx.strokeStyle = "#26202e"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, -24, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}
function nameTag(ctx, x, y, text, color) {
  ctx.font = "bold 13px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = "rgba(27,16,48,.82)"; roundRect(ctx, x - w/2, y - 14, w, 20, 10); ctx.fill();
  ctx.fillStyle = color || "#fff"; ctx.fillText(text, x, y);
}

/* ---------------- rysowanie świata ---------------- */
const canvas = $("game"), ctx = canvas.getContext("2d");
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

function drawWorld(camX, camY) {
  // trawa
  ctx.fillStyle = "#7fbf6a"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.translate(-camX, -camY);
  // park
  ctx.fillStyle = "#69a856"; roundRect(ctx, PARK.x, PARK.y, PARK.w, PARK.h, 40); ctx.fill();
  ctx.fillStyle = "#e8d8ae";
  ctx.beginPath(); ctx.ellipse(PARK.x + PARK.w/2, PARK.y + PARK.h/2, 190, 90, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#7ec8e3";
  ctx.beginPath(); ctx.ellipse(PARK.x + PARK.w/2, PARK.y + PARK.h/2, 90, 42, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#4a7c3a"; ctx.font = "bold 22px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  ctx.fillText("🌳 Park", PARK.x + PARK.w/2, PARK.y + 42);
  // ulice
  ctx.fillStyle = "#4b4b5e";
  ctx.fillRect(0, 640, WORLD.w, 110); ctx.fillRect(640, 0, 100, WORLD.h);
  ctx.fillRect(0, 1300, WORLD.w, 90);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.setLineDash([26, 22]);
  ctx.beginPath(); ctx.moveTo(0, 695); ctx.lineTo(WORLD.w, 695); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(690, 0); ctx.lineTo(690, WORLD.h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 1345); ctx.lineTo(WORLD.w, 1345); ctx.stroke();
  ctx.setLineDash([]);
  // chodniki przy budynkach
  ctx.fillStyle = "#cfc4b8";
  BUILDINGS.forEach(b => ctx.fillRect(b.x - 16, b.y + b.h, b.w + 32, 42));
  // budynki
  BUILDINGS.forEach(b => {
    ctx.fillStyle = "rgba(0,0,0,.18)"; roundRect(ctx, b.x + 8, b.y + 12, b.w, b.h, 18); ctx.fill();
    ctx.fillStyle = b.color; roundRect(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.fillStyle = b.roof; roundRect(ctx, b.x, b.y, b.w, 58, 18); ctx.fill();
    ctx.fillRect(b.x, b.y + 34, b.w, 24);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 30px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText(b.label, b.x + b.w/2, b.y + 40);
    ctx.font = "600 16px 'Segoe UI',sans-serif"; ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.fillText(b.sub, b.x + b.w/2, b.y + 82);
    // okna
    ctx.fillStyle = "rgba(190,230,255,.9)";
    const cols = Math.floor(b.w / 78);
    for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++)
      { roundRect(ctx, b.x + 34 + i * 78, b.y + 104 + j * 62, 46, 40, 6); ctx.fill(); }
    // drzwi
    ctx.fillStyle = "#3a2a4a"; roundRect(ctx, b.door[0] - 26, b.y + b.h - 72, 52, 72, 8); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(b.door[0] + 15, b.y + b.h - 36, 4, 0, 7); ctx.fill();
  });
  // ławki
  BENCHES.forEach(([x, y]) => {
    ctx.fillStyle = "#8a5a33"; roundRect(ctx, x - 34, y - 10, 68, 14, 5); ctx.fill();
    ctx.fillRect(x - 30, y + 4, 8, 14); ctx.fillRect(x + 22, y + 4, 8, 14);
  });
  // drzewa
  TREES.forEach(t => {
    ctx.fillStyle = "#7a4a26"; ctx.fillRect(t.x - 5, t.y, 10, 26);
    ctx.fillStyle = "#3e7d32"; ctx.beginPath(); ctx.arc(t.x, t.y - 12, t.r, 0, 7); ctx.fill();
    ctx.fillStyle = "#4c9440"; ctx.beginPath(); ctx.arc(t.x - t.r * 0.35, t.y - t.r * 0.6, t.r * 0.55, 0, 7); ctx.fill();
  });
  // NPC dorośli
  adults.forEach(a => {
    drawPerson(ctx, a.x, a.y, 1, { color:a.color, phase:a.phase });
    nameTag(ctx, a.x, a.y - 58, a.name, "#ffe9f4");
  });
  // dzieci / uczniowie
  npcs.forEach(n => {
    drawPerson(ctx, n.x, n.y, 0.72, { color:n.color, phase:n.phase, hair:n.hair });
  });
  // przyjaciółki Nadii (v2) — stylizacje wg zdjęć, pory dnia wg grafiku
  activeFriends().forEach(({ f, spot }) => {
    const look = { ...f.look };
    // Oliwia: w parku bluza moro, przy Artii czarny strój + koszula w pasie
    if (f.id === "oliwia" && spot.where === "park") { look.color = "#5a6b4a"; delete look.waistShirt; }
    // Maja: co drugi dzień wysoki kok zamiast bujnych loków
    if (f.id === "maja" && S.day % 2 === 0) look.hairStyle = "bun";
    drawPerson(ctx, spot.x, spot.y, 1.02,
      { ...look, phase: performance.now() / 520 + spot.x });
    nameTag(ctx, spot.x, spot.y - 64, f.name + " 💃", "#ffc7e3");
  });
  // Piotrek NPC — ciemne włosy, kolczyk; rano w garniturze z czerwonym
  // krawatem (po pracy), później casualowy, dopasowany strój.
  const spot = piotrekSpot();
  if (spot) {
    const inSuit = spot.where === "artia";
    drawPerson(ctx, spot.x, spot.y, 1.05, {
      color: inSuit ? "#23232e" : "#2e3a4a", pants: inSuit ? "#23232e" : "#3a3a52",
      hair:"#191007", skin:"#f2c9a4", phase:performance.now() / 500, tie:inSuit, earring:true });
    nameTag(ctx, spot.x, spot.y - 66, "Piotrek 💛", "#ffd166");
  }
  // Nadia (gracz)
  drawNadia(ctx, S.player.x, S.player.y, 1.05, S.look, walkPhase, moving);
  nameTag(ctx, S.player.x, S.player.y - 72, "Nadia ✨", "#ffb3d9");
  ctx.restore();
  // wieczorny filtr
  const h = S.minutes / 60;
  if (h > 18.5) {
    ctx.fillStyle = `rgba(30,16,70,${clamp((h - 18.5) / 6, 0, 0.42)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

/* ---------------- ruch i kolizje ---------------- */
function collides(x, y) {
  if (x < 40 || y < 60 || x > WORLD.w - 40 || y > WORLD.h - 30) return true;
  return BUILDINGS.some(b => x > b.x - 14 && x < b.x + b.w + 14 && y > b.y + 26 && y < b.y + b.h + 16);
}
function updatePlayer(dt) {
  let dx = 0, dy = 0;
  if (keys["a"] || keys["arrowleft"] || touchDir.left) dx -= 1;
  if (keys["d"] || keys["arrowright"] || touchDir.right) dx += 1;
  if (keys["w"] || keys["arrowup"] || touchDir.up) dy -= 1;
  if (keys["s"] || keys["arrowdown"] || touchDir.down) dy += 1;
  moving = !!(dx || dy);
  if (!moving) return;
  const len = Math.hypot(dx, dy); dx /= len; dy /= len;
  if (dx) facing = dx > 0 ? 1 : -1;
  const speed = (keys["shift"] ? 330 : 215) * (S.energy <= 0 ? 0.55 : 1);
  const nx = S.player.x + dx * speed * dt, ny = S.player.y + dy * speed * dt;
  if (!collides(nx, S.player.y)) S.player.x = nx;
  if (!collides(S.player.x, ny)) S.player.y = ny;
  walkPhase += dt * (keys["shift"] ? 13 : 9);
  S.energy = clamp(S.energy - dt * 0.35, 0, 100);
}
function updateNPCs(dt, t) {
  npcs.forEach(n => {
    n.phase += dt * 6;
    n.wait -= dt;
    const d = Math.hypot(n.tx - n.x, n.ty - n.y);
    if (d < 8) {
      if (n.wait <= 0) {
        const nearArtia = n.y < 700;
        n.tx = nearArtia ? rand(930, 1420) : rand(PARK.x + 50, PARK.x + PARK.w - 50);
        n.ty = nearArtia ? rand(495, 615) : rand(PARK.y + 50, PARK.y + PARK.h - 50);
        n.wait = rand(1, 4);
      }
    } else {
      n.x += (n.tx - n.x) / d * 62 * dt;
      n.y += (n.ty - n.y) / d * 62 * dt;
    }
  });
  const walker = adults[2];
  const d = Math.hypot(walker.tx - walker.x, walker.ty - walker.y);
  if (d < 10) { walker.tx = walker.tx > 1000 ? 300 : 1700; }
  else { walker.x += (walker.tx - walker.x) / d * 55 * dt; walker.phase += dt * 6; }
}

/* ---------------- interakcje ---------------- */
function nearestInteraction() {
  const p = S.player, spot = piotrekSpot();
  const cands = [];
  BUILDINGS.forEach(b => cands.push({ x:b.door[0], y:b.door[1] + 26, id:b.id,
    label:{ home:"Wejdź do domu / studio makijażu", artia:"Poprowadź zajęcia w Artii",
      shop:"Wejdź do sklepu „Blask”", cafe:"Wejdź do kawiarni", metro:"Metro — szybki przejazd" }[b.id] }));
  BENCHES.forEach(([x, y]) => cands.push({ x, y, id:"bench", label:"Usiądź na ławce i odpocznij" }));
  if (spot) cands.push({ x:spot.x, y:spot.y, id:"piotrek", label:"Porozmawiaj z Piotrkiem" });
  activeFriends().forEach(({ f, spot }) => cands.push({ x:spot.x, y:spot.y,
    id:"friend", friend:f, label:"Porozmawiaj z " + f.name + " (" + f.role + ")" }));
  npcs.forEach(n => cands.push({ x:n.x, y:n.y, id:"kid", npc:n, label:"Porozmawiaj z " + n.name }));
  adults.forEach(a => cands.push({ x:a.x, y:a.y, id:"adult", npc:a, label:"Porozmawiaj: " + a.name }));
  let best = null, bestD = 105;
  cands.forEach(c => {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < bestD) { bestD = d; best = c; }
  });
  return best;
}
let currentInteraction = null;

function anyPanelOpen() {
  return ["questPanel","makeupPanel","shopPanel","actionPanel","dialogBox","rhythmPanel"]
    .some(id => !$(id).hidden);
}
function openPanel(id) { $(id).hidden = false; paused = true; }
function closePanel(id) { $(id).hidden = true; paused = anyPanelOpen(); saveGame(true); }
document.querySelectorAll("[data-close]").forEach(btn =>
  btn.addEventListener("click", () => closePanel(btn.dataset.close)));

/* dialogi */
let dialogQueue = [], dialogDone = null;
function startDialog(lines, onDone) {
  dialogQueue = lines.slice(); dialogDone = onDone || null;
  openPanel("dialogBox"); nextDialogLine();
}
function nextDialogLine() {
  if (!dialogQueue.length) {
    closePanel("dialogBox");
    if (dialogDone) { const f = dialogDone; dialogDone = null; f(); }
    return;
  }
  const [name, text] = dialogQueue.shift();
  $("dialogName").textContent = name;
  $("dialogName").style.color = name === "Piotrek" ? "#ffd166" : name === "Nadia" ? "#ffb3d9"
    : ["Julia","Basia","Oliwia","Maja"].includes(name) ? "#ffc7e3" : "#cdb8e8";
  $("dialogText").textContent = text;
  $("dialogNext").textContent = dialogQueue.length ? "Dalej ▸" : "Koniec ✓";
}
$("dialogNext").addEventListener("click", nextDialogLine);

function talkToPiotrek() {
  const spot = piotrekSpot(); if (!spot) return;
  S.stats.talks++;
  const lines = pick(PIOTREK_DIALOGS[spot.where]);
  startDialog(lines, () => completeQuest("piotrek"));
}
function talkToFriend(f) {
  S.stats.talks++;
  startDialog(pick(f.dialogs), () => {
    if (f.id === "julia") completeQuest("julia");
    if (f.id === "basia" || f.id === "oliwia") {
      S.met[f.id] = true;
      if (S.met.basia && S.met.oliwia) completeQuest("friends");
      else toast("💃 " + (f.id === "basia" ? "Basia" : "Oliwia") + " zaliczona! Została jeszcze " +
        (f.id === "basia" ? "Oliwia (park rano / Artia po południu)." : "Basia (kawiarnia w południe)."));
      saveGame(true);
    }
  });
}
function interact() {
  if (!currentInteraction || anyPanelOpen()) return;
  const id = currentInteraction.id;
  if (id === "home") openAction("home");
  else if (id === "artia") openAction("artia");
  else if (id === "shop") { renderShop(); openPanel("shopPanel"); }
  else if (id === "cafe") openAction("cafe");
  else if (id === "metro") openAction("metro");
  else if (id === "bench") {
    S.energy = clamp(S.energy + 18, 0, 100); S.minutes += 30;
    toast("🌳 Chwila oddechu w parku. +18 ⚡"); completeQuest("relax"); updateHUD();
  }
  else if (id === "piotrek") talkToPiotrek();
  else if (id === "friend") talkToFriend(currentInteraction.friend);
  else if (id === "kid") startDialog([[currentInteraction.npc.name, pick(KID_LINES)],
    ["Nadia", pick(["Jasne! Pokażę Ci jeszcze raz, powoli.","Brawo! Tak trzymaj!","Na zajęciach damy czadu, zobaczysz."])]]);
  else if (id === "adult") startDialog([[currentInteraction.npc.name,
    ADULT_LINES[currentInteraction.npc.name] || "Dzień dobry!"]]);
}

/* panele akcji: dom, Artia, kawiarnia, metro */
function openAction(kind) {
  const title = $("actionTitle"), text = $("actionText"), box = $("actionButtons");
  box.innerHTML = "";
  const addBtn = (label, fn, secondary) => {
    const b = document.createElement("button");
    b.className = "big-btn" + (secondary ? " secondary" : "");
    b.textContent = label; b.addEventListener("click", fn); box.appendChild(b);
  };
  if (kind === "home") {
    title.textContent = "🏠 Dom Nadii";
    text.textContent = "Twoje studio makijażu, lustro z lampkami i kanapa. Co robimy?";
    addBtn("💄 Studio makijażu", () => { closePanel("actionPanel"); openMakeup(); });
    addBtn("🛏️ Idź spać (nowy dzień)", () => { closePanel("actionPanel"); sleep(); });
    addBtn("🍵 Herbata i chwila dla siebie (+15 ⚡)", () => {
      S.energy = clamp(S.energy + 15, 0, 100); S.minutes += 20; updateHUD();
      toast("🍵 Ciepła herbata. +15 ⚡"); closePanel("actionPanel");
    }, true);
  } else if (kind === "artia") {
    title.textContent = "💃 Szkoła tańca Artia";
    text.textContent = "Sala jest wolna, dzieci już się rozgrzewają. Zajęcia hip-hopu kosztują 20 ⚡ i trwają ok. 1 godziny czasu gry. Wypłata zależy od punktów i combo.";
    addBtn("🎧 Poprowadź zajęcia hip-hopu", () => { closePanel("actionPanel"); startRhythm(); });
    addBtn("👀 Zajrzyj tylko na salę", () => {
      closePanel("actionPanel");
      startDialog([["Dzieci","Pani Nadiu! Pani Nadiu! Będzie dziś nowy układ?"],
                   ["Nadia","Będzie, będzie. Najpierw rozgrzewka, potem ogień! 🔥"]]);
    }, true);
  } else if (kind === "cafe") {
    const coffeePrice = S.unlocked.includes("kawa-na-wynos") ? 8 : 15;
    title.textContent = "☕ Kawiarnia „Między zajęciami”";
    text.textContent = "Pachnie kawą i cynamonem. Idealne miejsce na przerwę między zajęciami.";
    addBtn(`☕ Kawa (${coffeePrice} zł, +25 ⚡)`, () => buyEnergy(coffeePrice, 25, "☕ Kawa wypita. +25 ⚡"));
    addBtn("🍰 Ciasto dnia (20 zł, +40 ⚡)", () => buyEnergy(20, 40, "🍰 Pyszne! +40 ⚡"), true);
  } else if (kind === "metro") {
    title.textContent = "🚇 Metro";
    text.textContent = "Bilet kosztuje 5 zł. Dokąd jedziemy?";
    addBtn("💃 Pod Artię (5 zł)", () => metroRide(1160, 540));
    addBtn("🏠 Do domu (5 zł)", () => metroRide(335, 500), true);
    addBtn("🛍️ Pod sklep „Blask” (5 zł)", () => metroRide(1880, 520), true);
  }
  openPanel("actionPanel");
}
function buyEnergy(price, energy, msg) {
  if (S.money < price) { toast("Za mało pieniędzy. Poprowadź zajęcia w Artii!"); return; }
  S.money -= price; S.energy = clamp(S.energy + energy, 0, 100); S.minutes += 20;
  toast(msg); completeQuest("relax"); updateHUD(); closePanel("actionPanel"); saveGame(true);
}
function metroRide(x, y) {
  if (S.money < 5) { toast("Za mało pieniędzy na bilet."); return; }
  S.money -= 5; S.minutes += 15; S.player.x = x; S.player.y = y;
  toast("🚇 Dojechałaś!"); updateHUD(); closePanel("actionPanel"); saveGame(true);
}
function sleep() {
  S.day++; S.minutes = 8 * 60; S.energy = 100;
  S.quests = { makeup:false, class:false, buy:false, piotrek:false, relax:false,
               julia:false, friends:false };
  S.met = { basia:false, oliwia:false };
  S.player.x = 335; S.player.y = 500;
  toast(`🌅 Dzień ${S.day}. Nowy dzień, nowe zadania!`, 4200);
  renderQuestTracker(); updateHUD(); saveGame(true);
}

/* ---------------- studio makijażu ---------------- */
function isLocked(lockId) { return lockId && !S.unlocked.includes(lockId); }
function renderMakeupOptions() {
  const box = $("makeupOptions"); box.innerHTML = "";
  LOOK_OPTIONS.forEach(opt => {
    const group = document.createElement("div"); group.className = "opt-group";
    group.innerHTML = `<h3>${opt.label}</h3>`;
    if (opt.type === "range") {
      const input = document.createElement("input");
      input.type = "range"; input.min = 0; input.max = 100; input.value = S.look[opt.key];
      input.addEventListener("input", () => { S.look[opt.key] = +input.value; drawPreview(); });
      group.appendChild(input);
    } else {
      const wrap = document.createElement("div");
      wrap.className = opt.type === "swatch" ? "swatches" : "chips";
      opt.values.forEach(([value, label, lockId]) => {
        const b = document.createElement("button");
        const locked = isLocked(lockId);
        if (opt.type === "swatch") {
          b.className = "swatch" + (locked ? " locked" : "") + (S.look[opt.key] === value ? " selected" : "");
          b.style.background = value === "none"
            ? "repeating-linear-gradient(45deg,#fff 0 6px,#e5e5e5 6px 12px)" : value;
          b.title = label + (locked ? " (kup w sklepie „Blask”)" : "");
        } else {
          b.className = "chip" + (locked ? " locked" : "") + (S.look[opt.key] === value ? " selected" : "");
          b.textContent = (locked ? "🔒 " : "") + label;
        }
        b.addEventListener("click", () => {
          if (locked) { toast("🔒 To odblokujesz w sklepie kosmetycznym „Blask”."); return; }
          S.look[opt.key] = value; renderMakeupOptions(); drawPreview();
        });
        wrap.appendChild(b);
      });
      group.appendChild(wrap);
    }
    box.appendChild(group);
  });
  updateLookScore();
}
function lookScore() {
  let score = 40;
  if (S.look.eyeshadow !== "none") score += 12;
  if (S.look.eyeliner === "wing" || S.look.eyeliner === "bold") score += 12;
  if (S.look.lashes === "volume" || S.look.lashes === "drama") score += 10;
  if (S.look.blush !== "none") score += 8;
  if (S.look.accessory !== "none") score += 8;
  if (S.look.outfit === "stage" || S.look.outfit === "stagePink") score += 10;
  return clamp(score, 0, 100);
}
function updateLookScore() {
  const s = lookScore();
  $("lookScore").textContent = "✨ Efekt sceniczny: " + s + "/100 — " +
    (s >= 85 ? "gotowa na wielką scenę!" : s >= 65 ? "świetny look na zajęcia!" : "naturalnie i świeżo.");
}
function drawPreview() {
  const c = $("previewCanvas"), pctx = c.getContext("2d");
  pctx.clearRect(0, 0, c.width, c.height);
  // reflektory
  pctx.fillStyle = "rgba(255,209,102,.14)";
  pctx.beginPath(); pctx.moveTo(40, 0); pctx.lineTo(150, 400); pctx.lineTo(230, 400); pctx.closePath(); pctx.fill();
  pctx.beginPath(); pctx.moveTo(260, 0); pctx.lineTo(70, 400); pctx.lineTo(150, 400); pctx.closePath(); pctx.fill();
  const oldFacing = facing; facing = 1;
  drawNadia(pctx, 150, 235, 3.1, S.look, performance.now() / 600, false);
  facing = oldFacing;
  pctx.font = "bold 20px 'Segoe UI',sans-serif"; pctx.textAlign = "center"; pctx.fillStyle = "#ffb3d9";
  pctx.fillText("Nadia ✨", 150, 398);
  updateLookScore();
}
function openMakeup() { renderMakeupOptions(); openPanel("makeupPanel"); drawPreview(); }
$("applyLookBtn").addEventListener("click", () => {
  closePanel("makeupPanel"); completeQuest("makeup"); saveGame(true);
  toast("💄 Look gotowy. Miasto czeka!");
});
$("randomLookBtn").addEventListener("click", () => {
  LOOK_OPTIONS.forEach(opt => {
    if (opt.type === "range") { S.look[opt.key] = Math.round(rand(25, 100)); return; }
    const available = opt.values.filter(v => !isLocked(v[2]));
    S.look[opt.key] = pick(available)[0];
  });
  renderMakeupOptions(); drawPreview();
});
$("resetLookBtn").addEventListener("click", () => {
  S.look = { ...DEFAULT_LOOK }; renderMakeupOptions(); drawPreview();
});

/* ---------------- sklep ---------------- */
function renderShop() {
  $("shopMoney").textContent = "Twoje pieniądze: " + S.money + " zł";
  const box = $("shopList"); box.innerHTML = "";
  SHOP_ITEMS.forEach(item => {
    const owned = S.unlocked.includes(item.id);
    const row = document.createElement("div"); row.className = "shop-row";
    row.innerHTML = `<div><b>${item.name}</b><div class="tiny">${item.desc}</div></div>`;
    const b = document.createElement("button");
    b.textContent = owned ? "Kupione ✓" : item.price + " zł";
    b.disabled = owned || S.money < item.price;
    b.addEventListener("click", () => {
      if (S.money < item.price || owned) return;
      S.money -= item.price; S.unlocked.push(item.id);
      toast("🛍️ Kupiono: " + item.name + ". Nowe opcje w studiu makijażu!");
      completeQuest("buy"); renderShop(); updateHUD(); saveGame(true);
    });
    row.appendChild(b); box.appendChild(row);
  });
}

/* ---------------- mini-gra rytmiczna: zajęcia w Artii ---------------- */
const rhythm = { active:false, notes:[], startAt:0, score:0, combo:0, bestCombo:0,
  hits:0, misses:0, raf:0, laneFlash:[0,0,0,0] };
const LANE_KEYS = ["arrowleft","arrowdown","arrowup","arrowright"];
const LANE_ALT = ["d","f","j","k"];
const LANE_COLORS = ["#ff4fa3","#ffd166","#5eead4","#b388ff"];
const LANE_ARROWS = ["←","↓","↑","→"];

function startRhythm() {
  if (S.energy < 20) { toast("Za mało energii na zajęcia. Kawa, ławka albo sen!"); return; }
  S.energy -= 20; updateHUD();
  rhythm.active = true; rhythm.score = 0; rhythm.combo = 0; rhythm.bestCombo = 0;
  rhythm.hits = 0; rhythm.misses = 0; rhythm.notes = [];
  const bpm = 112, beat = 60 / bpm;
  let lastLane = -1;
  for (let i = 0; i < 36; i++) {
    let lane; do { lane = Math.floor(rand(0, 4)); } while (lane === lastLane);
    lastLane = lane;
    rhythm.notes.push({ lane, time: 1.2 + i * beat * (i % 8 === 7 ? 1.5 : 1) + (i > 18 ? beat * 2 : 0),
      hit:false, missed:false });
  }
  rhythm.duration = rhythm.notes[rhythm.notes.length - 1].time + 1.4;
  rhythm.startAt = performance.now();
  $("rhythmPanel").hidden = false; paused = true;
  $("rhythmKids").textContent = "🎵 Muzyka gra! Dzieci patrzą na Ciebie — pokaż im kroki strzałkami w rytm!";
  $("rhythmJudge").textContent = "";
  updateRhythmStats();
  cancelAnimationFrame(rhythm.raf);
  rhythmLoop();
}
function updateRhythmStats() {
  $("rhythmStats").textContent = `Punkty: ${rhythm.score} · Combo: ${rhythm.combo} · Trafione: ${rhythm.hits}/${rhythm.notes.length}`;
}
function judgeLane(lane) {
  if (!rhythm.active) return;
  rhythm.laneFlash[lane] = performance.now();
  const now = (performance.now() - rhythm.startAt) / 1000;
  let best = null, bestErr = 1e9;
  rhythm.notes.forEach(n => {
    if (n.lane === lane && !n.hit && !n.missed) {
      const err = Math.abs(n.time - now);
      if (err < bestErr) { bestErr = err; best = n; }
    }
  });
  const judge = $("rhythmJudge");
  if (best && bestErr <= 0.22) {
    best.hit = true; rhythm.hits++; rhythm.combo++;
    rhythm.bestCombo = Math.max(rhythm.bestCombo, rhythm.combo);
    const perfect = bestErr <= 0.09;
    rhythm.score += perfect ? 100 : 60;
    judge.textContent = perfect ? "🌟 PERFECT!" : "👍 Dobrze!";
    judge.style.color = perfect ? "#ffd166" : "#5eead4";
    if (rhythm.combo > 0 && rhythm.combo % 8 === 0)
      $("rhythmKids").textContent = pick([
        "🧒 Dzieci: „Pani Nadiu, ale czad!”",
        "👧 „Ja też tak umiem! Prawie!”",
        "🕺 Cała grupa tańczy razem z Tobą!",
        "🎉 Combo x" + rhythm.combo + " — sala szaleje!"]);
  } else {
    rhythm.combo = 0;
    judge.textContent = "💨 Za wcześnie / za późno";
    judge.style.color = "#cdb8e8";
  }
  updateRhythmStats();
}
function rhythmLoop() {
  if (!rhythm.active) return;
  const c = $("rhythmCanvas"), rctx = c.getContext("2d");
  const now = (performance.now() - rhythm.startAt) / 1000;
  const laneW = c.width / 4, hitY = c.height - 92, speed = 330;
  rctx.clearRect(0, 0, c.width, c.height);
  // tory
  for (let i = 0; i < 4; i++) {
    const flash = performance.now() - rhythm.laneFlash[i] < 140;
    rctx.fillStyle = flash ? "rgba(255,79,163,.28)" : (i % 2 ? "rgba(255,255,255,.045)" : "rgba(255,255,255,.015)");
    rctx.fillRect(i * laneW, 0, laneW, c.height);
    rctx.strokeStyle = "rgba(205,184,232,.25)";
    rctx.strokeRect(i * laneW + 0.5, 0.5, laneW - 1, c.height - 1);
    // cel
    rctx.strokeStyle = LANE_COLORS[i]; rctx.lineWidth = 3;
    rctx.beginPath(); rctx.arc(i * laneW + laneW/2, hitY, 30, 0, 7); rctx.stroke();
    rctx.fillStyle = LANE_COLORS[i]; rctx.font = "bold 26px 'Segoe UI',sans-serif"; rctx.textAlign = "center";
    rctx.fillText(LANE_ARROWS[i], i * laneW + laneW/2, hitY + 9);
  }
  // linia trafienia
  rctx.strokeStyle = "rgba(255,209,102,.6)"; rctx.lineWidth = 2;
  rctx.beginPath(); rctx.moveTo(0, hitY); rctx.lineTo(c.width, hitY); rctx.stroke();
  // nuty
  rhythm.notes.forEach(n => {
    if (n.hit) return;
    const y = hitY - (n.time - now) * speed;
    if (!n.missed && now - n.time > 0.22) {
      n.missed = true; rhythm.misses++; rhythm.combo = 0;
      $("rhythmJudge").textContent = "😅 Pudło — dzieci się śmieją, lecimy dalej!";
      $("rhythmJudge").style.color = "#ff9db1";
      $("rhythmKids").textContent = pick([
        "🧒 „Pani Nadiu, jeszcze raz ten krok!”",
        "👦 „Ja bym trafił!” — śmieje się Kuba.",
        "💪 Nic straconego, następna nuta Twoja!"]);
      updateRhythmStats();
    }
    if (y < -40 || y > c.height + 40) return;
    const x = n.lane * laneW + laneW/2;
    rctx.fillStyle = n.missed ? "rgba(160,160,180,.5)" : LANE_COLORS[n.lane];
    rctx.beginPath(); rctx.arc(x, y, 27, 0, 7); rctx.fill();
    rctx.fillStyle = "#1b1030"; rctx.font = "bold 24px 'Segoe UI',sans-serif"; rctx.textAlign = "center";
    rctx.fillText(LANE_ARROWS[n.lane], x, y + 8);
  });
  // dzieci na dole
  for (let i = 0; i < 6; i++) {
    const x = 48 + i * 70, bounce = Math.abs(Math.sin(now * 6 + i)) * (rhythm.combo >= 4 ? 12 : 5);
    drawPerson(rctx, x, c.height - 6 - bounce, 0.62,
      { color:KID_COLORS[i % KID_COLORS.length], phase:now * 6 + i, hair:["#2b1a12","#6b3a1f","#e8c476"][i % 3] });
  }
  if (now >= rhythm.duration) { finishRhythm(false); return; }
  rhythm.raf = requestAnimationFrame(rhythmLoop);
}
function finishRhythm(early) {
  if (!rhythm.active) return;
  rhythm.active = false; cancelAnimationFrame(rhythm.raf);
  $("rhythmPanel").hidden = true; paused = anyPanelOpen();
  const total = rhythm.notes.length;
  const ratio = total ? rhythm.hits / total : 0;
  const pay = Math.round((early ? 25 : 55) + ratio * 85 + rhythm.bestCombo * 2);
  S.money += pay; S.stats.classes++; S.stats.earned += pay;
  S.stats.bestCombo = Math.max(S.stats.bestCombo, rhythm.bestCombo);
  S.minutes += 60;
  updateHUD(); saveGame(true);
  const grade = ratio >= 0.9 ? "🌟 Zajęcia jak z teledysku!" :
                ratio >= 0.65 ? "🔥 Świetna energia, dzieci zachwycone!" :
                ratio >= 0.4 ? "👍 Dobra robota, grupa ogarnęła układ." :
                               "💪 Trudny dzień, ale dzieci i tak Cię uwielbiają.";
  toast(`${grade} Wypłata: +${pay} zł · trafione ${rhythm.hits}/${total} · combo x${rhythm.bestCombo}`, 5200);
  completeQuest("class");
}
$("rhythmQuit").addEventListener("click", () => finishRhythm(true));
document.querySelectorAll(".rhythm-touch button").forEach(b =>
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); judgeLane(+b.dataset.lane); }));

/* ---------------- wejście: klawiatura i dotyk ---------------- */
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (rhythm.active) {
    const li = LANE_KEYS.indexOf(k), ai = LANE_ALT.indexOf(k);
    if (li >= 0 || ai >= 0) { e.preventDefault(); judgeLane(li >= 0 ? li : ai); }
    return;
  }
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)) e.preventDefault();
  keys[k] = true;
  if (k === "e" || k === "enter") {
    if (!$("dialogBox").hidden) nextDialogLine();
    else interact();
  }
  if (k === "escape") {
    ["questPanel","makeupPanel","shopPanel","actionPanel"].forEach(id => { if (!$(id).hidden) closePanel(id); });
  }
});
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

document.querySelectorAll(".dpad button").forEach(b => {
  const dir = b.dataset.dir;
  const on = (e) => { e.preventDefault(); touchDir[dir] = true; };
  const off = (e) => { e.preventDefault(); touchDir[dir] = false; };
  b.addEventListener("pointerdown", on);
  b.addEventListener("pointerup", off);
  b.addEventListener("pointerleave", off);
  b.addEventListener("pointercancel", off);
});
$("touchInteract").addEventListener("click", () => {
  if (!$("dialogBox").hidden) nextDialogLine(); else interact();
});
$("questsBtn").addEventListener("click", () => { renderQuestPanel(); openPanel("questPanel"); });
$("lookBtn").addEventListener("click", openMakeup);
$("saveBtn").addEventListener("click", () => saveGame(false));

/* ---------------- pętla główna i czas ---------------- */
let lastT = performance.now(), minuteAcc = 0, saveAcc = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
  if (!started) return;
  if (!paused) {
    updatePlayer(dt);
    updateNPCs(dt, t);
    // 1 minuta gry ≈ 0,8 s prawdziwego czasu
    minuteAcc += dt;
    if (minuteAcc >= 0.8) {
      minuteAcc = 0; S.minutes += 1;
      if (S.minutes === 22 * 60) toast("🌙 Robi się późno. Wróć do domu i odpocznij.", 4200);
      if (S.minutes >= 24 * 60) { sleep(); toast("😴 Zasypiasz ze zmęczenia… Nowy dzień!", 4200); }
      updateHUD();
    }
    saveAcc += dt;
    if (saveAcc > 12) { saveAcc = 0; saveGame(true); }
  }
  currentInteraction = paused ? null : nearestInteraction();
  const prompt = $("prompt");
  if (currentInteraction) {
    prompt.hidden = false;
    prompt.textContent = "E — " + currentInteraction.label;
  } else prompt.hidden = true;
  const camX = clamp(S.player.x - canvas.width / 2, 0, Math.max(0, WORLD.w - canvas.width));
  const camY = clamp(S.player.y - canvas.height / 2, 0, Math.max(0, WORLD.h - canvas.height));
  drawWorld(camX, camY);
  if (!$("makeupPanel").hidden) drawPreview();
}
requestAnimationFrame(loop);

/* ---------------- start ---------------- */
function beginGame(continueSave) {
  if (continueSave) loadGame();
  else { S = freshState(); saveGame(true); }
  $("startScreen").hidden = true;
  $("gameWrap").hidden = false;
  started = true; paused = false;
  updateHUD(); renderQuestTracker();
  toast(continueSave ? "👋 Witaj z powrotem, Nadiu!" :
    "✨ Witaj w Warszawie, Nadiu! Zrób makijaż, poprowadź zajęcia w Artii i spotkaj Piotrka.", 5200);
}
if (localStorage.getItem(SAVE_KEY)) $("continueBtn").hidden = false;
$("startBtn").addEventListener("click", () => {
  if (localStorage.getItem(SAVE_KEY) &&
      !confirm("Rozpoczęcie nowej gry nadpisze zapis. Kontynuować?")) return;
  beginGame(false);
});
$("continueBtn").addEventListener("click", () => beginGame(true));
