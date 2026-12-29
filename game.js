"use strict";
/* ============================================================
   Nadia: Rytm Miasta v3 — symulator życia (life-sim) + free-roam
   Czysty HTML/CSS/JS, bez build stepu. Gotowa na GitHub Pages.

   Postacie są maksymalnie wiernymi STYLIZOWANYMI rysunkami canvas
   odwzorowującymi cechy ze zdjęć z Instagrama (kształt twarzy, brwi,
   oczy, usta, włosy, makijaż, dodatki, stroje) — ZERO prawdziwych
   fotografii w repo. Dialogi i wiadomości są ORYGINALNE, jedynie
   inspirowane charakterem przyjaźni; bez cytatów i prywatnych
   szczegółów z rozmów.
   ============================================================ */

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
/* deterministyczny pseudo-losowy generator do dekoracji świata */
let _seed = 1234567;
function srand() { _seed = (_seed * 1103515245 + 12345) % 2147483648; return _seed / 2147483648; }
const srandRange = (a, b) => a + srand() * (b - a);

/* ================= wygląd / makijaż ================= */
const LOOK_OPTIONS = [
  { key:"skin", label:"Odcień skóry", type:"swatch", values:[
    ["#ffe3d3","Porcelana"],["#ffd3b6","Jasny"],["#f2b98a","Śniady"],["#c68642","Karmel"],["#8d5524","Brąz"],["#5c3a21","Głęboki brąz"]] },
  { key:"hairStyle", label:"Fryzura", type:"chip", values:[
    ["straight","Długie proste (jak na co dzień)"],["ponytail","Wysoki kucyk"],["bun","Kok tancerki"],
    ["long","Długie fale"],["bob","Bob"],["braids","Warkocze"],["curly","Lokówki"],
    ["halfup","Pół-upięte"],["sidepart","Przedziałek z boku"]] },
  { key:"hairColor", label:"Kolor włosów", type:"swatch", values:[
    ["#1d130d","Bardzo ciemny brąz"],["#2b1a12","Ciemny brąz"],["#000000","Czerń"],["#6b3a1f","Kasztan"],["#b5651d","Miedź"],
    ["#e8c476","Blond"],["#ff4fa3","Róż"],["#7b2ff7","Fiolet"],["#3aa7ff","Błękit","paleta-neon"],["#c0c8d4","Srebrny","paleta-neon"]] },
  { key:"eyeshadow", label:"Cienie do powiek", type:"swatch", values:[
    ["none","Brak"],["#f7d9c4","Naturalny beż"],["#f7a8c4","Pudrowy róż"],["#b388ff","Lawenda"],["#8e44ad","Śliwka"],
    ["#f39c6b","Brzoskwinia"],["#5dade2","Błękit"],["#58d68d","Mięta","paleta-neon"],
    ["#ffd166","Złoty brokat","brokat-zloty"],["#2ecc71","Neonowa zieleń","paleta-neon"],["#3a2a4a","Smoky","paleta-neon"]] },
  { key:"eyeshadowIntensity", label:"Intensywność cieni", type:"range" },
  { key:"eyeliner", label:"Eyeliner", type:"chip", values:[
    ["none","Brak"],["thin","Cienka kreska"],["wing","Jaskółka"],["bold","Mocny"],["color","Kolorowy"],["double","Podwójna jaskółka","paleta-neon"]] },
  { key:"lashes", label:"Rzęsy", type:"chip", values:[
    ["natural","Naturalne"],["mascara","Tusz"],["volume","Objętość"],["drama","Sceniczne"]] },
  { key:"brows", label:"Brwi", type:"chip", values:[
    ["natural","Naturalne"],["defined","Podkreślone"],["bold","Mocne"],["soft","Miękkie łuki"]] },
  { key:"lenses", label:"Kolor oczu / soczewki", type:"swatch", values:[
    ["#4a2c17","Brązowe"],["#2e1a0e","Ciemnobrązowe"],["#3a6b4f","Zielone"],["#3a6ea5","Niebieskie"],
    ["#7a8a99","Szare"],["#b5651d","Bursztynowe"],["#7b2ff7","Fioletowe","paleta-neon"]] },
  { key:"blush", label:"Róż na policzki", type:"swatch", values:[
    ["none","Brak"],["#ffb3c6","Delikatny"],["#ff7aa2","Różowy"],["#ff8c69","Koral"],["#e75480","Malinowy"]] },
  { key:"contour", label:"Konturowanie", type:"chip", values:[
    ["none","Brak"],["soft","Delikatne"],["defined","Wyraziste"]] },
  { key:"highlighter", label:"Rozświetlacz", type:"chip", values:[
    ["none","Brak"],["pearl","Perłowy"],["gold","Złoty","brokat-zloty"],["pink","Różowy glow"]] },
  { key:"freckles", label:"Piegi", type:"chip", values:[
    ["none","Brak"],["light","Delikatne"],["lots","Dużo piegów"]] },
  { key:"lipstick", label:"Szminka", type:"swatch", values:[
    ["#e8a0a8","Naturalna"],["#ff7aa2","Róż"],["#e91e63","Fuksja"],["#c0392b","Klasyczna czerwień"],
    ["#ff8c69","Koral"],["#8e44ad","Fiolet"],["#6c3483","Śliwka","szminki-premium"],["#222222","Czarna","szminki-premium"],
    ["#b03a5b","Jagodowa","szminki-premium"]] },
  { key:"nails", label:"Paznokcie", type:"swatch", values:[
    ["#a8d8f0","Jasnoniebieski"],["#f5c6d6","French"],["#ff4fa3","Róż"],["#e91e63","Fuksja"],["#c0392b","Czerwień"],
    ["#7b2ff7","Fiolet"],["#222222","Czerń"],["#ffd166","Złoto","brokat-zloty"],["#5eead4","Mięta","paleta-neon"]] },
  { key:"outfit", label:"Strój", type:"chip", values:[
    ["whiteTop","Biały top bez rękawów + ciemny dół"],
    ["stagePink","Sceniczny: różowy crop top + jasne jeansy"],
    ["camo","Czarny top + spodnie moro"],
    ["travel","Jasna kurtka + ciemne spodnie"],
    ["hiphop","Hip-hop: bluza i cargo"],["pink","Różowy dres"],["violet","Fioletowy komplet"],
    ["street","Streetwear"],["stage","Sceniczny błysk","stroj-sceniczny"],["comfy","Wygodny na co dzień"],
    ["paris","Paryski szyk","stroj-paryski"],["dress","Sukienka na pokaz","stroj-sceniczny"]] },
  { key:"accessory", label:"Dodatek", type:"chip", values:[
    ["none","Brak"],["headband","Opaska"],["cap","Czapka z daszkiem"],["earrings","Kolczyki koła"],
    ["necklace","Naszyjnik"],["crown","Korona sceniczna","stroj-sceniczny"],["beret","Beret","stroj-paryski"]] },
];
/* Domyślny wygląd Nadii odwzorowuje cechy ze zdjęć @szwxnder: jasna
   karnacja, długie proste ciemne włosy na ramiona/plecy, spokojny pewny
   wyraz, naturalny makijaż, delikatny naszyjnik, bransoletka
   z zawieszkami, gumka na nadgarstku, jasnoniebieskie paznokcie. */
const DEFAULT_LOOK = { skin:"#ffe3d3", hairStyle:"straight", hairColor:"#1d130d",
  eyeshadow:"#f7d9c4", eyeshadowIntensity:30, eyeliner:"thin", lashes:"mascara",
  brows:"natural", lenses:"#4a2c17", blush:"#ffb3c6", contour:"none",
  highlighter:"none", freckles:"none", lipstick:"#e8a0a8", nails:"#a8d8f0",
  outfit:"whiteTop", accessory:"necklace" };
const OUTFIT_COLORS = { whiteTop:["#ffffff","#26262e","#ffffff"],
  stagePink:["#ff7aa2","#bcd9ea","#1a1a1a"], camo:["#1a1a1a","#5a6b4a","#ffffff"],
  travel:["#e8e2d4","#2d2d44","#ffffff"],
  hiphop:["#7b2ff7","#2d2d44","#ffffff"], pink:["#ff7aa2","#ff4fa3","#ffffff"],
  violet:["#4a148c","#7b2ff7","#ffd166"], street:["#222222","#555f6e","#ff4fa3"],
  stage:["#ffd166","#d81b74","#ffffff"], comfy:["#f7a8c4","#8ecae6","#ffffff"],
  paris:["#2b2b3a","#2b2b3a","#c0392b"], dress:["#d81b74","#d81b74","#ffd166"] };
/* Looki inspirowane zdjęciami Nadii z Instagrama */
const LOOK_PRESETS = [
  { name:"📸 Codzienna Nadia (biały top)", look:{...DEFAULT_LOOK} },
  { name:"📸 Sceniczna (różowy crop + jeansy)", look:{...DEFAULT_LOOK, outfit:"stagePink",
    eyeshadow:"#f7a8c4", eyeshadowIntensity:55, eyeliner:"wing", lashes:"volume",
    lipstick:"#ff7aa2", hairStyle:"ponytail", highlighter:"pink"} },
  { name:"📸 Czerń i moro", look:{...DEFAULT_LOOK, outfit:"camo",
    eyeshadow:"none", eyeliner:"bold", lipstick:"#e8a0a8", hairStyle:"bun"} },
  { name:"📸 Paryż (jasna kurtka)", look:{...DEFAULT_LOOK, outfit:"travel",
    eyeshadow:"#f7d9c4", lipstick:"#c0392b", hairStyle:"long", blush:"#ff8c69"} },
  { name:"📸 Czarno-biała sesja", look:{...DEFAULT_LOOK, outfit:"whiteTop",
    eyeshadow:"#3a2a4a", eyeshadowIntensity:60, eyeliner:"wing", lashes:"drama",
    lipstick:"#b03a5b", contour:"defined", highlighter:"pearl"} },
];

/* ================= postacie (cechy ze zdjęć) =================
   Każdy opis to stylizowany rysunek: twarz, brwi, oczy, usta, włosy,
   makijaż, dodatki i strój odwzorowane z publicznych zdjęć. */
const CHARACTERS = {
  nadia: { name:"Nadia", skin:"#ffe3d3", hair:"#1d130d", hairStyle:"straight",
    eyes:"#4a2c17", brows:"natural", lipstick:"#e8a0a8", blush:"#ffb3c6",
    eyeshadow:"#f7d9c4", eyeliner:"thin", lashes:"mascara", nails:"#a8d8f0",
    face:"oval", smile:0.55, necklace:true, bracelet:true, hairTie:true },
  piotrek: { name:"Piotrek", skin:"#f2c9a4", hair:"#191007", hairStyle:"short",
    eyes:"#3a2415", brows:"bold", lipstick:"#c98a7a", face:"square", smile:0.7,
    earring:true, jaw:true },
  julia: { name:"Julia", skin:"#ffd3b6", hair:"#5a3a26", hairStyle:"long",
    eyes:"#4a2c17", brows:"defined", lipstick:"#e88aa0", blush:"#ffb3c6",
    eyeshadow:"#f7a8c4", eyeliner:"thin", lashes:"mascara", face:"oval", smile:0.75 },
  basia: { name:"Basia", skin:"#ffe3d3", hair:"#b03a1e", hairStyle:"long",
    eyes:"#3a6b4f", brows:"natural", lipstick:"#d81b74", blush:"#ff8c69",
    eyeshadow:"#f39c6b", eyeliner:"wing", lashes:"volume", face:"heart", smile:0.8, freckles:"light" },
  oliwia: { name:"Oliwia", skin:"#ffd3b6", hair:"#2b1a12", hairStyle:"bun",
    eyes:"#4a2c17", brows:"defined", lipstick:"#e8a0a8", blush:"#ffb3c6",
    eyeshadow:"#f7d9c4", eyeliner:"thin", lashes:"mascara", face:"oval", smile:0.65 },
  maja: { name:"Maja", skin:"#f2b98a", hair:"#1d130d", hairStyle:"curly",
    eyes:"#2e1a0e", brows:"bold", lipstick:"#b03a5b", blush:"#ff8c69",
    eyeshadow:"#b388ff", eyeliner:"wing", lashes:"volume", face:"round", smile:0.85,
    hoops:true, necklaces:true },
};

/* ================= sklep ================= */
const SHOP_ITEMS = [
  { id:"paleta-neon", name:"Paleta neonowa", desc:"Neonowe cienie, soczewki, błękitne i srebrne włosy.", price:90, cat:"kosmetyki" },
  { id:"brokat-zloty", name:"Złoty brokat", desc:"Złote cienie, paznokcie i rozświetlacz — idealne na scenę.", price:70, cat:"kosmetyki" },
  { id:"szminki-premium", name:"Szminki premium", desc:"Śliwkowa, czarna i jagodowa szminka.", price:55, cat:"kosmetyki" },
  { id:"stroj-sceniczny", name:"Strój sceniczny", desc:"Błyszczący komplet, sukienka na pokaz i korona.", price:140, cat:"stroje" },
  { id:"stroj-paryski", name:"Paryski szyk", desc:"Elegancki komplet i beret — jak na zdjęciach z Paryża.", price:120, cat:"stroje" },
  { id:"kawa-na-wynos", name:"Karta kawiarni", desc:"Kawa w kawiarni tańsza o połowę, na zawsze.", price:60, cat:"inne" },
  { id:"rower", name:"Rower miejski 🚲", desc:"Szybsze poruszanie się po mieście (Shift = sprint rowerem).", price:350, cat:"inne" },
  { id:"mata", name:"Mata do treningu", desc:"Trening w domu daje więcej kondycji.", price:80, cat:"dom" },
  { id:"lampa", name:"Lampa z ciepłym światłem", desc:"Przytulniejsze mieszkanie (+nastrój w domu).", price:110, cat:"dom" },
  { id:"sofa", name:"Różowa sofa", desc:"Relaks w domu regeneruje nastrój dwa razy szybciej.", price:260, cat:"dom" },
  { id:"roslina", name:"Duża monstera", desc:"Zielony akcent; podlewaj ją, a odwdzięczy się nastrojem.", price:70, cat:"dom" },
  { id:"plakat", name:"Plakat z pokazu Artii", desc:"Motywacja na ścianie (+XP za zajęcia).", price:45, cat:"dom" },
  { id:"drapak", name:"Drapak dla kota", desc:"Kot będzie szczęśliwszy.", price:90, cat:"dom" },
  { id:"zabawka-kota", name:"Wędka z piórkiem", desc:"Lepsza zabawa z kotem.", price:35, cat:"dom" },
  { id:"prezent", name:"Prezent dla przyjaciółki 🎁", desc:"Podaruj komuś z ekipy (+przyjaźń).", price:50, cat:"inne" },
  { id:"zakupy", name:"Zakupy spożywcze 🛒", desc:"Lodówka pełna na 3 dni gotowania w domu.", price:60, cat:"inne" },
];

/* ================= świat ================= */
const WORLD = { w: 4800, h: 3200 };
const DISTRICTS = [
  { id:"centrum", name:"🏙️ Centrum", x:0, y:0, w:2400, h:1600 },
  { id:"stare", name:"🏰 Stare Miasto", x:2400, y:0, w:1400, h:1200 },
  { id:"bulwary", name:"🌊 Bulwary nad Wisłą", x:3800, y:0, w:1000, h:3200 },
  { id:"osiedle", name:"🏡 Osiedle", x:0, y:1600, w:1800, h:1600 },
  { id:"dworzec", name:"🚉 Dworzec i metro", x:1800, y:1600, w:1200, h:1600 },
  { id:"galeria", name:"🛍️ Galeria handlowa", x:3000, y:1200, w:800, h:2000 },
];
const BUILDINGS = [
  { id:"home",  x:170,  y:170, w:330, h:240, color:"#f7a8c4", roof:"#d81b74", label:"🏠 Dom Nadii", sub:"studio makijażu", door:[335,430], interior:"home" },
  { id:"artia", x:900,  y:140, w:520, h:320, color:"#b388ff", roof:"#4a148c", label:"💃 ARTIA", sub:"szkoła tańca", door:[1160,480], interior:"artia" },
  { id:"shop",  x:1700, y:190, w:360, h:250, color:"#ffd166", roof:"#e67e22", label:"🛍️ Blask", sub:"sklep kosmetyczny", door:[1880,460], interior:"shop" },
  { id:"cafe",  x:420,  y:950, w:380, h:260, color:"#ffb38a", roof:"#a0522d", label:"☕ Kawiarnia", sub:"„Między zajęciami”", door:[610,1230], interior:"cafe" },
  { id:"metro", x:1850, y:980, w:340, h:220, color:"#8ecae6", roof:"#1d3557", label:"🚇 Metro", sub:"szybkie przejazdy", door:[2020,1220] },
  { id:"stare1", x:2650, y:220, w:300, h:380, color:"#e8b4a0", roof:"#8a3b2e", label:"🏰 Kamienica", sub:"Stare Miasto", door:[2800,620] },
  { id:"stare2", x:3050, y:180, w:280, h:420, color:"#f2d5a0", roof:"#a0522d", label:"⛪ Kościół", sub:"zabytek", door:[3190,620] },
  { id:"stare3", x:3450, y:260, w:260, h:340, color:"#d9a0b8", roof:"#7a2e4a", label:"🎨 Galeria sztuki", sub:"wystawy", door:[3580,620], interior:"gallery" },
  { id:"osiedle1", x:250, y:1950, w:420, h:300, color:"#a8c8e8", roof:"#2e5a8a", label:"🏢 Blok mieszkalny", sub:"osiedle", door:[460,2270] },
  { id:"osiedle2", x:850, y:2050, w:380, h:280, color:"#b8e0b8", roof:"#2e7a3a", label:"🥐 Piekarnia", sub:"świeże bułki", door:[1040,2350], interior:"bakery" },
  { id:"osiedle3", x:350, y:2650, w:460, h:300, color:"#e8d8a8", roof:"#8a6b2e", label:"🏋️ Siłownia", sub:"trening", door:[580,2970], interior:"gym" },
  { id:"dworzec", x:2050, y:1900, w:700, h:380, color:"#c8c8d8", roof:"#3a3a5e", label:"🚉 Dworzec Centralny", sub:"pociągi i metro", door:[2400,2300] },
  { id:"galeria", x:3150, y:1550, w:560, h:420, color:"#f7a8c4", roof:"#7b2ff7", label:"🛍️ Galeria", sub:"sklepy i kino", door:[3430,1990], interior:"mall" },
  { id:"kino", x:3150, y:2250, w:480, h:340, color:"#3a3a6e", roof:"#1b1030", label:"🎬 Kino", sub:"filmy co wieczór", door:[3390,2610], interior:"cinema" },
  { id:"bulwary1", x:3950, y:500, w:320, h:240, color:"#8ecae6", roof:"#1d6b8a", label:"🍦 Budka nad Wisłą", sub:"lody i kawa", door:[4110,760], interior:"cafe2" },
];
const PARK = { x:1000, y:830, w:700, h:470 };
const PARK2 = { x:1200, y:2400, w:900, h:600 };
const RIVER = { x:4380, w:420 };
const ROADS = [
  { x:0, y:640, w:WORLD.w, h:110 }, { x:640, y:0, w:100, h:WORLD.h },
  { x:0, y:1300, w:WORLD.w, h:90 }, { x:2300, y:0, w:100, h:WORLD.h },
  { x:0, y:2450, w:4380, h:100 }, { x:3000, y:1100, w:90, h:2100 },
];
const TREES = [], LAMPS = [], FLOWERS = [], DECOR_BUILDINGS = [];
for (let i = 0; i < 260; i++) {
  const x = srandRange(70, WORLD.w - 500), y = srandRange(70, WORLD.h - 70);
  if (BUILDINGS.some(b => x > b.x - 80 && x < b.x + b.w + 80 && y > b.y - 80 && y < b.y + b.h + 80)) continue;
  if (ROADS.some(r => x > r.x - 30 && x < r.x + r.w + 30 && y > r.y - 30 && y < r.y + r.h + 30)) continue;
  TREES.push({ x, y, r: srandRange(24, 48), hue: srand() });
}
ROADS.forEach(r => {
  const horizontal = r.w > r.h, len = horizontal ? r.w : r.h;
  for (let d = 160; d < len - 80; d += 320)
    LAMPS.push({ x: horizontal ? r.x + d : r.x - 26, y: horizontal ? r.y - 22 : r.y + d });
});
for (let i = 0; i < 130; i++)
  FLOWERS.push({ x: srandRange(60, WORLD.w - 480), y: srandRange(60, WORLD.h - 60),
    c: pick(["#ff7aa2","#ffd166","#ffffff","#b388ff","#ff8c69"]) });
/* tło: kamienice/bloki dekoracyjne w dzielnicach */
for (let i = 0; i < 46; i++) {
  const x = srandRange(80, WORLD.w - 760), y = srandRange(60, WORLD.h - 420);
  const w = srandRange(150, 260), h = srandRange(180, 340);
  if (BUILDINGS.some(b => x < b.x + b.w + 90 && x + w > b.x - 90 && y < b.y + b.h + 90 && y + h > b.y - 90)) continue;
  if (ROADS.some(r => x < r.x + r.w + 40 && x + w > r.x - 40 && y < r.y + r.h + 40 && y + h > r.y - 40)) continue;
  if (x > PARK.x - 60 && x < PARK.x + PARK.w + 60 && y > PARK.y - 60 && y < PARK.y + PARK.h + 60) continue;
  if (x > PARK2.x - 60 && x < PARK2.x + PARK2.w + 60 && y > PARK2.y - 60 && y < PARK2.y + PARK2.h + 60) continue;
  DECOR_BUILDINGS.push({ x, y, w, h, c: pick(["#e8c8b8","#d8d8e8","#f2e2c4","#c8dcc8","#e8b8cc","#b8cce0"]),
    roof: pick(["#8a5a4a","#5a5a7a","#7a4a5e","#4a6b5a"]) });
}
const BENCHES = [[1250,980],[1450,1080],[1100,1150],[1550,920],[4050,1000],[4050,1500],
  [4050,2100],[1500,2650],[1800,2800],[2750,800],[3300,800],[700,2600]];
const METRO_STATIONS = [
  { name:"Centrum (przy Artii)", x:1160, y:560 }, { name:"Dom Nadii", x:335, y:500 },
  { name:"Sklep „Blask”", x:1880, y:520 }, { name:"Stare Miasto", x:3050, y:700 },
  { name:"Bulwary nad Wisłą", x:4080, y:1200 }, { name:"Osiedle", x:700, y:2400 },
  { name:"Dworzec Centralny", x:2400, y:2380 }, { name:"Galeria handlowa", x:3430, y:2070 },
];

/* ================= stan gry / symulator =================
   Komunikaty gry pisane są w stylu Nadii: krótko, bezpośrednio,
   małymi literami, z humorem — jakby komentowała własne życie.
   To oryginalne kwestie w tym stylu, bez cytatów z prywatnych rozmów. */
const SAVE_KEY = "nadia-rytm-miasta-v1";   // ten sam klucz = migracja z v1/v2
const NEED_DEFS = [
  ["energy","⚡ energia"],["hunger","🍽️ sytość"],["hygiene","🚿 higiena"],
  ["mood","😊 nastrój"],["social","💬 ludzie"],["fitness","💪 kondycja"],
];
const SKILL_DEFS = [["dance","💃 taniec"],["makeup","💄 makijaż"],
  ["charisma","✨ charyzma"],["fitness","💪 kondycja"]];
const CAREER_RANKS = ["instruktorka na próbę","instruktorka","starsza instruktorka",
  "prowadząca warsztaty","gwiazda Artii","legenda szkoły tańca"];
const SEASONS = ["🌸 wiosna","☀️ lato","🍂 jesień","❄️ zima"];
const WEATHERS = ["☀️ słonecznie","⛅ pochmurno","🌧️ deszcz","❄️ śnieg","🌤️ ładnie"];
const WEEKDAYS = ["poniedziałek","wtorek","środa","czwartek","piątek","sobota","niedziela"];
const HOLIDAYS = { 14:"💘 walentynki", 60:"🌷 dzień kobiet (prawie)", 172:"🎂 urodziny Mai",
  210:"🎂 urodziny Basi", 260:"🎂 urodziny Oliwii", 300:"🎂 urodziny Julii",
  358:"🎄 święta tuż tuż", 365:"🎉 sylwester" };

function freshState() {
  return {
    day:1, minutes:8*60, money:160,
    energy:100,   // zgodność z v1/v2 (lustro needs.energy)
    needs:{ energy:100, hunger:80, hygiene:90, mood:75, social:60, fitness:70 },
    skills:{ dance:12, makeup:18, charisma:10, fitness:8 },
    friends:{ piotrek:45, julia:35, basia:40, oliwia:38, maja:25 },
    level:1, xp:0, reputation:20, followers:737, savings:0, goalParis:2500,
    look:{...DEFAULT_LOOK}, unlocked:[], savedLooks:[],
    quests:{}, met:{ basia:false, oliwia:false },
    story:{ showIn:7, stage:0, showsDone:0, freeMode:false },
    weather:0, fridgeDays:0, homeClean:80, plantHealth:80,
    cat:{ name:"Puszek", hunger:70, happy:75 },
    phoneMsgs:[], achievements:[], gifts:0,
    rentDueDay:7, billsDueDay:14, sponsor:false, workshops:0,
    interior:null, player:{ x:335, y:500 },
    stats:{ classes:0, earned:0, bestCombo:0, talks:0, battles:0, battlesWon:0,
      clients:0, notes:0, hearts:0, posts:0, coffees:0, walks:0, daysPlayed:1,
      spent:0, giftsGiven:0, catPlays:0, trainings:0, contests:0 },
    muted:false, lastBirthdayDay:0,
  };
}
let S = freshState();
let started = false, paused = false;
const keys = {};
const touchDir = { up:false, down:false, left:false, right:false };
let facing = 1, walkPhase = 0, moving = false, dancing = 0;
let toastTimer = null;
let collectibles = [];
let particles = [];
let cars = [];
for (let i = 0; i < 14; i++) {
  const horiz = i % 2 === 0;
  cars.push({ horiz, lane: horiz ? pick([668, 722, 1328, 1372, 2478, 2532]) : pick([668, 712, 2328, 2372, 3028, 3072]),
    pos: rand(0, horiz ? WORLD.w : WORLD.h), speed: rand(120, 230) * pick([1, -1]),
    color: pick(["#e74c3c","#3498db","#f1c40f","#ecf0f1","#2c3e50","#e91e63","#1abc9c"]) });
}

function deepMerge(base, data) {
  if (!data || typeof data !== "object") return base;
  Object.keys(base).forEach(k => {
    if (data[k] === undefined) return;
    if (base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) &&
        data[k] && typeof data[k] === "object" && !Array.isArray(data[k]))
      deepMerge(base[k], data[k]);
    else base[k] = data[k];
  });
  Object.keys(data).forEach(k => { if (!(k in base)) base[k] = data[k]; });
  return base;
}
function saveGame(silent) {
  S.energy = S.needs.energy;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S));
    if (!silent) toast("zapisane. spokojnie, nic nie zginie 💾"); }
  catch (e) { if (!silent) toast("ej, nie udało się zapisać. przeglądarka coś blokuje"); }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    S = deepMerge(freshState(), data);          // migracja v1/v2 → v3
    if (data.energy !== undefined && !data.needs) S.needs.energy = data.energy;
    if (S.player.x > WORLD.w - 60) S.player.x = 335;
    if (S.player.y > WORLD.h - 60) S.player.y = 500;
    S.interior = null;
    return true;
  } catch (e) { return false; }
}
function fmtTime(mins) {
  const h = Math.floor(mins / 60) % 24, m = Math.floor(mins % 60);
  return String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0");
}
function season() { return SEASONS[Math.floor(((S.day - 1) % 28) / 7)]; }
function weekday() { return WEEKDAYS[(S.day - 1) % 7]; }
function toast(msg, ms = 3600) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, ms);
}
function need(key, delta) {
  S.needs[key] = clamp(S.needs[key] + delta, 0, 100);
  if (key === "energy") S.energy = S.needs.energy;
}
function moodFactor() {
  const n = S.needs;
  return (n.energy + n.hunger + n.hygiene + n.mood + n.social) / 500;  // 0..1
}
function gainXP(amount, why) {
  if (S.unlocked.includes("plakat")) amount = Math.round(amount * 1.15);
  S.xp += amount;
  const needXp = S.level * 100;
  if (S.xp >= needXp) {
    S.xp -= needXp; S.level++;
    toast(`ej!! poziom ${S.level} 🎉 serio, rosnę w siłę. tak trzymać`, 4800);
    sfx("levelup"); unlockAch("level" + Math.min(S.level, 10));
  }
  updateHUD();
}
function gainSkill(key, amount) {
  const before = Math.floor(S.skills[key] / 10);
  S.skills[key] = clamp(S.skills[key] + amount, 0, 100);
  if (Math.floor(S.skills[key] / 10) > before)
    toast(`o, ${SKILL_DEFS.find(d => d[0] === key)[1]} rośnie. widać efekty 💪`);
}
function friendUp(id, amount) {
  S.friends[id] = clamp((S.friends[id] || 0) + amount, 0, 100);
  need("social", amount * 0.8);
  if (S.friends[id] >= 80) unlockAch("friend80");
  if (id === "piotrek" && S.friends[id] >= 90) unlockAch("piotrek90");
}
const ACHIEVEMENTS = [
  ["firstClass","pierwsze zajęcia","poprowadź zajęcia w Artii"],
  ["classes10","10 zajęć","poprowadź 10 zajęć"],
  ["combo20","combo x20","osiągnij combo 20 w mini-grze rytmicznej"],
  ["battleWin","wygrana bitwa","wygraj bitwę taneczną z przyjaciółką"],
  ["clients5","5 klientek","zrób makijaż 5 klientkom"],
  ["notes50","zbieraczka nut","zbierz 50 nut i serc po mieście"],
  ["followers1000","1000 obserwujących","zdobądź 1000 obserwujących"],
  ["followers5000","5000 obserwujących","zdobądź 5000 obserwujących"],
  ["paris","cel: Paryż","odłóż 2500 zł na wyjazd do Paryża"],
  ["show","wielki pokaz","wystąp na wielkim pokazie Artii"],
  ["friend80","najlepsza ekipa","przyjaźń 80+ z kimkolwiek"],
  ["piotrek90","najbliższa osoba","przyjaźń 90+ z Piotrkiem"],
  ["catHappy","szczęśliwy kot","kot ma 95+ szczęścia"],
  ["level5","poziom 5","osiągnij poziom 5"],
  ["level10","poziom 10","osiągnij poziom 10"],
  ["rich","1000 zł w portfelu","miej 1000 zł naraz"],
  ["sponsor","sponsor","zdobądź sponsora"],
  ["workshop","własne warsztaty","poprowadź własne warsztaty"],
];
function unlockAch(id) {
  if (S.achievements.includes(id)) return;
  const a = ACHIEVEMENTS.find(x => x[0] === id);
  if (!a) return;
  S.achievements.push(id);
  toast(`🏆 osiągnięcie: ${a[1]}. no, ładnie mi idzie`, 4600);
  sfx("ach");
}
function careerRank() {
  const idx = clamp(Math.floor(S.reputation / 25) + (S.stats.classes >= 20 ? 1 : 0), 0, CAREER_RANKS.length - 1);
  return CAREER_RANKS[idx];
}

/* ================= zadania ================= */
const QUEST_POOL = [
  { id:"makeup", text:"zrób makijaż przed zajęciami, nie wychodź jak zombie", reward:"+10 ⚡ i pewność siebie" },
  { id:"class", text:"poprowadź zajęcia hip-hopu dla dzieci w Artii", reward:"wypłata za zajęcia" },
  { id:"buy", text:"kup coś w „Blasku”, zasługujesz", reward:"+15 zł zwrotu z promocji", money:15 },
  { id:"piotrek", text:"spotkaj się z Piotrkiem, bo znowu zniknie bez wieści", reward:"+20 ⚡ i spokój" },
  { id:"relax", text:"odpocznij chwilę. ławka, kawa, cokolwiek, serio", reward:"+10 zł napiwku od losu", money:10 },
  { id:"julia", text:"pogadaj z Julią przy Artii, ona ogarnia grafik", reward:"+10 ⚡ spokoju" },
  { id:"friends", text:"spotkaj Basię i Oliwię, ekipa czeka", reward:"+15 ⚡ od ekipy" },
  { id:"breakfast", text:"zjedz porządne śniadanie w domu", reward:"+nastrój" },
  { id:"shower", text:"prysznic. tak, serio, higiena też jest ważna", reward:"+nastrój" },
  { id:"cat", text:"nakarm i pobaw się z kotem, on też ma uczucia", reward:"+nastrój" },
  { id:"train", text:"potrenuj chwilę, kondycja sama się nie zrobi", reward:"+umiejętności" },
  { id:"post", text:"wrzuć post z lookiem na social media (telefon)", reward:"+obserwujący" },
  { id:"notes", text:"zbierz 5 nut/serc po mieście", reward:"+25 zł", money:25 },
  { id:"client", text:"zrób makijaż klientce w „Blasku”", reward:"zapłata od klientki" },
  { id:"walk", text:"spacer bulwarami nad Wisłą, głowa ci podziękuje", reward:"+nastrój" },
  { id:"clean", text:"posprzątaj mieszkanie, bo już wstyd", reward:"+nastrój" },
  { id:"save", text:"odłóż coś na Paryż (telefon → bank)", reward:"bliżej celu 🇫🇷" },
];
let dailyNotesStart = 0;
function todaysQuests() {
  /* stały zestaw podstawowy + rotacja wg dnia (deterministycznie) */
  const base = ["makeup","class","piotrek","julia","friends"];
  const extra = QUEST_POOL.filter(q => !base.includes(q.id));
  const rot = [extra[(S.day * 2) % extra.length], extra[(S.day * 2 + 5) % extra.length],
               extra[(S.day * 3 + 1) % extra.length]];
  const ids = [...base, ...rot.map(q => q.id)];
  if (S.story.showIn <= 2 && !S.story.freeMode) ids.unshift("showprep");
  return ids.map(id => id === "showprep"
    ? { id, text:`przygotuj się do wielkiego pokazu Artii (za ${S.story.showIn} dni!!) — potrenuj albo poprowadź zajęcia`, reward:"pewność siebie na scenie" }
    : QUEST_POOL.find(q => q.id === id)).filter(Boolean);
}
function completeQuest(id) {
  if (S.quests[id]) return;
  const q = todaysQuests().find(q => q.id === id) || QUEST_POOL.find(q => q.id === id);
  S.quests[id] = true;
  if (q && q.money) S.money += q.money;
  if (id === "makeup") need("energy", 10);
  if (id === "piotrek") { need("energy", 20); need("mood", 12); }
  if (id === "julia") need("energy", 10);
  if (id === "friends") { need("energy", 15); need("mood", 10); }
  if (["breakfast","shower","cat","walk","clean"].includes(id)) need("mood", 8);
  gainXP(12);
  toast("✅ zrobione: " + (q ? q.text.split(",")[0] : id) + ". no i pięknie");
  sfx("quest");
  renderQuestTracker(); updateHUD(); saveGame(true);
}
function districtAt(x, y) {
  const d = DISTRICTS.find(d => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h);
  return d ? d.name : "Warszawa";
}
function updateHUD() {
  $("hudClock").textContent = `🕐 ${fmtTime(S.minutes)} · dzień ${S.day} (${weekday()})`;
  $("hudMoney").textContent = "💰 " + S.money + " zł";
  $("hudLevel").textContent = `⭐ poz. ${S.level} · ${careerRank()}`;
  $("hudWeather").textContent = `${WEATHERS[S.weather]} · ${season()}` +
    (S.story.freeMode ? "" : ` · 🎭 pokaz za ${S.story.showIn} dni`);
  $("energyFill").style.width = clamp(S.needs.energy, 0, 100) + "%";
  $("needsBox").innerHTML = "<b>jak się czuję</b>" + NEED_DEFS.map(([k, label]) =>
    `<div class="need-row"><span>${label}</span><div class="need-bar">
     <div class="need-fill ${S.needs[k] < 30 ? "low" : ""}" style="width:${clamp(S.needs[k],0,100)}%"></div></div></div>`).join("") +
    `<div class="tiny">📸 ${S.followers} obserwujących · 🇫🇷 Paryż: ${S.savings}/${S.goalParis} zł</div>`;
  $("districtLabel").textContent = S.interior ? INTERIORS[S.interior].name : districtAt(S.player.x, S.player.y);
}
function renderQuestTracker() {
  const qs = todaysQuests();
  const left = qs.filter(q => !S.quests[q.id]);
  $("questTracker").innerHTML = "<b>plan na dziś, dawaj</b><br>" +
    qs.map(q => `<span class="${S.quests[q.id] ? "done" : ""}">${S.quests[q.id] ? "✔" : "○"} ${q.text}</span>`).join("<br>") +
    (left.length === 0 ? "<br>🌟 wszystko zrobione. wolny wieczór, zasłużyłaś" : "");
}
function renderQuestPanel() {
  const qs = todaysQuests();
  $("questList").innerHTML =
    (S.story.freeMode ? `<p>🎭 pokaz zaliczony, teraz tryb swobodny. żyj jak chcesz</p>`
      : `<p>🎭 <b>wielki pokaz Artii za ${S.story.showIn} dni.</b> trenuj, prowadź zajęcia, zbieraj ekipę. dasz radę, serio</p>`) +
    qs.map(q => `<div class="quest-row ${S.quests[q.id] ? "done" : ""}">
       <div class="q-state">${S.quests[q.id] ? "✅" : "⬜"}</div>
       <div>${q.text}<div class="q-reward">nagroda: ${q.reward}</div></div></div>`).join("") +
    `<p class="tiny">kariera: ${careerRank()} · reputacja ${Math.round(S.reputation)}/100 ·
     zajęcia: ${S.stats.classes} · zarobione: ${S.stats.earned} zł · combo max: ${S.stats.bestCombo}</p>`;
}

/* ================= dźwięk WebAudio ================= */
let audioCtx = null, bgTimer = null, bgStep = 0;
function ensureAudio() {
  if (audioCtx || S.muted) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
}
function tone(freq, dur = 0.18, type = "sine", vol = 0.12, when = 0) {
  if (!audioCtx || S.muted) return;
  const t = audioCtx.currentTime + when;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function sfx(kind) {
  ensureAudio(); if (!audioCtx || S.muted) return;
  if (kind === "quest") { tone(659, .15, "triangle", .14); tone(880, .2, "triangle", .14, .1); }
  else if (kind === "coin") { tone(988, .1, "square", .06); tone(1319, .18, "square", .06, .07); }
  else if (kind === "ach" || kind === "levelup") [523,659,784,1047].forEach((f,i) => tone(f, .22, "triangle", .13, i*.11));
  else if (kind === "hit") tone(880, .08, "triangle", .1);
  else if (kind === "perfect") { tone(1175, .12, "triangle", .12); tone(1568, .16, "triangle", .1, .05); }
  else if (kind === "miss") tone(196, .2, "sawtooth", .05);
  else if (kind === "meow") { tone(720, .12, "sine", .1); tone(540, .18, "sine", .1, .1); }
  else if (kind === "msg") { tone(1047, .09, "sine", .08); tone(1319, .12, "sine", .08, .08); }
  else if (kind === "click") tone(660, .06, "triangle", .07);
}
const BG_CHORDS = [[262,330,392],[220,262,330],[175,220,262],[196,247,294]];
function startBgMusic() {
  ensureAudio();
  if (!audioCtx || bgTimer) return;
  bgTimer = setInterval(() => {
    if (S.muted || !started || rhythm.active) return;
    const chord = BG_CHORDS[Math.floor(bgStep / 4) % 4];
    if (bgStep % 4 === 0) chord.forEach(f => tone(f, 1.6, "triangle", 0.028));
    if (bgStep % 2 === 0) tone(chord[bgStep % 3] * 2, 0.35, "sine", 0.035);
    if (bgStep % 4 === 2) tone(98, 0.22, "sine", 0.09);       // bas
    bgStep++;
  }, 430);
}

/* ================= NPC ================= */
const KID_COLORS = ["#ff7aa2","#ffd166","#5eead4","#8ecae6","#b388ff","#ffb38a"];
const npcs = [];
for (let i = 0; i < 16; i++) {
  const zone = i % 4;
  const base = zone === 0 ? [950,1400,500,610] : zone === 1 ? [PARK.x+60,PARK.x+PARK.w-60,PARK.y+60,PARK.y+PARK.h-60]
    : zone === 2 ? [3950,4250,800,2400] : [2600,3600,650,900];
  npcs.push({ kind:"kid", name:pick(["Zosia","Kuba","Maja","Tymon","Lena","Oliwier","Nela","Franek","Iga","Antek"]),
    x:rand(base[0],base[1]), y:rand(base[2],base[3]), tx:0, ty:0, wait:rand(0,3),
    color:pick(KID_COLORS), phase:rand(0,6), hair:pick(["#2b1a12","#6b3a1f","#e8c476","#1d130d"]),
    home:base });
}
npcs.forEach(n => { n.tx = n.x; n.ty = n.y; });
const adults = [
  { kind:"adult", name:"pani z kawiarni", x:700, y:1250, color:"#a0522d", phase:1, skin:"#f2b98a", hair:"#4a2c17" },
  { kind:"adult", name:"sprzedawczyni z „Blasku”", x:1980, y:500, color:"#e67e22", phase:2, skin:"#ffd3b6", hair:"#6b3a1f" },
  { kind:"adult", name:"przechodzień", x:800, y:700, color:"#555f6e", phase:3, tx:2000, ty:700, skin:"#f2c9a4", hair:"#2b1a12" },
  { kind:"adult", name:"babcia z bulwarów", x:4080, y:1650, color:"#7a4a6e", phase:4, skin:"#ffe3d3", hair:"#c0c8d4" },
  { kind:"adult", name:"uliczny muzyk", x:3000, y:760, color:"#2e7a6e", phase:5, skin:"#c68642", hair:"#1d130d" },
  { kind:"adult", name:"sąsiadka z osiedla", x:900, y:2400, color:"#4a6b9e", phase:6, skin:"#ffd3b6", hair:"#8a5a3b" },
];

/* Piotrek — najbliższa osoba. spokojny, żartobliwy, wspierający.
   Nadia przy nim: krótko, bezpośrednio, czasem się martwi, jak znika. */
function piotrekSpot() {
  const h = S.minutes / 60;
  if (h >= 11.5 && h < 14.5) return { x:760, y:1260, where:"cafe" };
  if (h >= 16.5 && h < 20.5) return { x:4060, y:1350, where:"bulwary" };
  if (h >= 8.5 && h < 10)    return { x:1030, y:540, where:"artia" };
  if (h >= 20.5 && h < 22)   return { x:1500, y:1150, where:"park" };
  return null;
}
const PIOTREK_DIALOGS = {
  cafe: [
    [["Piotrek","cześć. dobrze że jesteś. wszystko okej?"],
     ["Nadia","okej okej. a ty znowu po nocce wyglądasz jak zombie"],
     ["Piotrek","zombie, ale punktualny. kawa? ja stawiam"],
     ["Nadia","dobra. ale następnym razem ja stawiam. i nie znikaj mi bez słowa bo się martwię"],
     ["Piotrek","obiecuję. jak zasnę to chociaż napiszę „żyję”"]],
    [["Piotrek","rezerwuję cię dziś po zajęciach, zgoda? spacer i coś dobrego"],
     ["Nadia","zgoda. ale najpierw muszę przeżyć grupę ośmiolatków z energią na 200%"],
     ["Piotrek","dasz radę. oni cię uwielbiają, widziałem jak biegną do sali"],
     ["Nadia","bo przynoszę naklejki. to czysta strategia"],
     ["Piotrek","strategia działa. ja też bym przybiegł za naklejkę"]],
  ],
  bulwary: [
    [["Piotrek","hej. złapałem cię po pracy. jak poszły zajęcia?"],
     ["Nadia","dzieci ogarnęły układ. ja prawie też. prawie"],
     ["Piotrek","„prawie” u ciebie to lepiej niż u większości „idealnie”"],
     ["Nadia","nie podlizuj się. chodź, przejdziemy się bulwarami"],
     ["Piotrek","jasne. najlepsza część dnia to właśnie teraz"]],
    [["Nadia","no wreszcie. pisałam, dzwoniłam, a ty cisza. już się martwiłam"],
     ["Piotrek","przepraszam, serio. zasnąłem po pracy jak kamień, telefon mi padł"],
     ["Nadia","kamień by chociaż oddzwonił. dobra, wybaczam. ale daj znak życia następnym razem"],
     ["Piotrek","będę dawał. a na zgodę gorąca czekolada i spacer ile chcesz"],
     ["Nadia","umowa stoi. i nie marudź jak będę gadać o makijażu pół godziny"],
     ["Piotrek","nigdy nie marudzę. słucham jak podcastu"]],
  ],
  artia: [
    [["Piotrek","wpadłem tylko na chwilę, przed twoimi zajęciami. powodzenia"],
     ["Nadia","dzięki. trochę się stresuję, dziś nowa grupa"],
     ["Piotrek","spokojnie. włącz muzykę, uśmiechnij się i rób swoje. reszta sama się ułoży"],
     ["Nadia","dobra dobra. jak coś pójdzie nie tak, dzwonię po wsparcie moralne"],
     ["Piotrek","dzwonisz o każdej porze. odbieram. prawie zawsze. jak nie śpię"],
     ["Nadia","właśnie. „jak nie śpię” to u ciebie połowa doby"]],
  ],
  park: [
    [["Nadia","ej. nie śpisz jeszcze?"],
     ["Piotrek","nie. czekałem aż napiszesz, że wróciłaś do domu"],
     ["Nadia","wróciłam. zmęczona ale szczęśliwa"],
     ["Piotrek","to najważniejsze. jutro też dasz radę, zobaczysz"],
     ["Nadia","dobra. idę spać. dobranoc i nie znikaj"]],
  ],
};
const FRIENDS = [
  { id:"julia", name:"Julia", role:"managerka Artii",
    look:{ color:"#8a5a3b", pants:"#ffffff", shorts:true, shoes:"#ffffff",
           hair:"#5a3a26", hairStyle:"long", skin:"#ffd3b6" },
    spot(h) { return (h >= 8.5 && h < 18) ? { x:1310, y:545, where:"artia" } : null; },
    dialogs:[
      [["Julia","Nadiu, dobrze że jesteś. grafik na dziś ogarnięty, twoja grupa o pełnej godzinie"],
       ["Nadia","julia ty ogarniasz to studio lepiej niż ja własną torebkę"],
       ["Julia","bo ja mam listę. ty masz talent. razem nie do zatrzymania"],
       ["Nadia","to idę rozgrzać dzieciaki zanim zaczną biegać po ścianach"],
       ["Julia","powodzenia. a po zajęciach kawa, moja kolej"]],
      [["Julia","mam dobrą wiadomość. rodzice pytają o dodatkową grupę hip-hopu"],
       ["Nadia","serio? czyli dzieciaki jednak nie uciekają ode mnie z płaczem"],
       ["Julia","wręcz przeciwnie. w domu uczą rodzeństwo twoich układów"],
       ["Nadia","to najmilsze co dziś usłyszałam. dobra, biorę tę grupę"],
       ["Julia","wiedziałam. zapisuję cię w grafiku, gwiazdo"]],
    ] },
  { id:"basia", name:"Basia", role:"instruktorka commercial",
    look:{ color:"#1a1a1a", pants:"#1a1a1a", shoes:"#ffffff",
           hair:"#b03a1e", hairStyle:"long", skin:"#ffe3d3" },
    spot(h) { return (h >= 11 && h < 15) ? { x:500, y:1255, where:"cafe" }
             : (h >= 18 && h < 20.5) ? { x:1180, y:1120, where:"park" } : null; },
    dialogs:[
      [["Basia","nadia. siadaj, zamówiłam ci już kawę. opowiadaj jak dzieciaki"],
       ["Nadia","basia ty zawsze wiesz czego mi trzeba. dzieciaki szaleją ale w dobrym sensie"],
       ["Basia","u mnie commercial też dziś ogień. musimy zrobić wspólne zajęcia"],
       ["Nadia","hip-hop plus commercial? dzieciaki by oszalały ze szczęścia"],
       ["Basia","ustalone. ja choreo, ty rozgrzewka i naklejki"]],
      [["Basia","widziałam twój makijaż z daleka. te cienie to jest poziom"],
       ["Nadia","uczę się od najlepszej. twoje rude włosy robią połowę roboty"],
       ["Basia","połowę. druga to pewność siebie, a tego ci nie brakuje"],
       ["Nadia","dobra koniec słodzenia bo się zarumienię mocniej niż różem"],
       ["Basia","to idziemy na salę pokazać im jak się tańczy"]],
    ] },
  { id:"oliwia", name:"Oliwia", role:"tancerka i instruktorka Artii",
    look:{ color:"#1a1a1a", pants:"#26262e", shoes:"#ffffff",
           hair:"#2b1a12", hairStyle:"bun", skin:"#ffd3b6", waistShirt:"#c0392b" },
    spot(h) { return (h >= 9.5 && h < 13) ? { x:1500, y:1010, where:"park" }
             : (h >= 15 && h < 19.5) ? { x:930, y:545, where:"artia" } : null; },
    dialogs:[
      [["Oliwia","hej. właśnie ćwiczę układ w głowie. ludzie patrzą dziwnie"],
       ["Nadia","oliwia ty tańczysz nawet jak stoisz w kolejce po bułki"],
       ["Oliwia","bo rytm nie czeka. pokażę ci nowy krok, dzieciaki go pokochają"],
       ["Nadia","dawaj. tylko powoli, jeszcze nie piłam kawy"],
       ["Oliwia","powoli to u mnie i tak szybko. patrz: raz, dwa, obrót"]],
      [["Oliwia","masz koszulę w pasie jak ja? to już oficjalnie styl ekipy"],
       ["Nadia","kopiuję najlepsze. a twoja bluza moro dalej moja ulubiona"],
       ["Oliwia","pożyczę ci ją na występ. tylko oddaj, to mój talizman"],
       ["Nadia","umowa. a ty wpadasz na moje zajęcia jako niespodzianka"],
       ["Oliwia","zgoda. przygotuj naklejki, będę gwiazdą gościnną"]],
    ] },
  { id:"maja", name:"Maja", role:"gościnna choreografka",
    look:{ color:"#5a6b4a", pants:"#bcd9ea", shoes:"#ffffff", sleeveColor:"#ffffff",
           hair:"#1d130d", hairStyle:"curly", skin:"#f2b98a", hoops:true, necklaces:true },
    spot(h) { return (h >= 14.5 && h < 20) ? { x:1460, y:545, where:"artia" } : null; },
    dialogs:[
      [["Maja","nadia. słyszałam że twoja grupa robi furorę. muszę to zobaczyć"],
       ["Nadia","maja od ciebie to komplement jak medal. wpadnij na zajęcia"],
       ["Maja","wpadnę i pokażę im jeden układ. uprzedź dzieciaki żeby nie zemdlały"],
       ["Nadia","one nie mdleją, one od razu kopiują kroki. uważaj bo cię zatrudnią"],
       ["Maja","jak płacą naklejkami to biorę etat"]],
      [["Maja","te złote koła i naszyjniki to mój znak rozpoznawczy. bez nich nie tańczę"],
       ["Nadia","a ja bez jasnoniebieskich paznokci czuję się jak nie ja"],
       ["Maja","każda ma swój talizman. twój działa, dzieciaki cię uwielbiają"],
       ["Nadia","dobra choreografko, pokaż ten nowy układ zanim zacznę płakać ze wzruszenia"],
       ["Maja","raz, dwa, trzy, cztery. i uśmiech jakby sala była pełna"]],
    ] },
];
function friendSpot(f) { return f.spot(S.minutes / 60); }
function activeFriends() {
  return FRIENDS.map(f => ({ f, spot: friendSpot(f) })).filter(o => o.spot);
}
const KID_LINES = [
  "pani nadiu, dziś robimy ten układ z obrotami?",
  "ćwiczyłam w domu. mama mówi że już prawie umiem",
  "hip-hop jest najlepszy. kropka",
  "pani nadiu, a będzie dziś bitwa taneczna?",
  "ja chcę stać z przodu, proszę",
];
const NADIA_KID_REPLIES = ["jasne. pokażę ci jeszcze raz, powoli",
  "brawo. tak trzymaj", "na zajęciach damy czadu, zobaczysz"];
const ADULT_LINES = {
  "pani z kawiarni":"dzień dobry pani nadiu. jak zwykle po zajęciach?",
  "sprzedawczyni z „Blasku”":"mamy nowe palety cieni, akurat dla tancerek",
  "przechodzień":"ładny dzień na spacer po Warszawie, prawda?",
  "babcia z bulwarów":"dziecko, ty to zawsze taka uśmiechnięta. miło popatrzeć",
  "uliczny muzyk":"hej, tancerko. zagrać ci coś do układu?",
  "sąsiadka z osiedla":"o, nadia. znowu biegniesz na zajęcia? powodzenia",
};

/* telefon: wiadomości krótkimi seriami, jak na instagramie (oryginalne) */
const PHONE_THREADS = [
  { from:"Piotrek", id:"piotrek", msgs:["ej","żyjesz?","jak tam po zajęciach"] },
  { from:"Piotrek", id:"piotrek", msgs:["wróciłaś już do domu?","daj znać","martwię się trochę"] },
  { from:"Piotrek", id:"piotrek", msgs:["jutro kawa po twojej pracy?","ja stawiam","nie dyskutuj"] },
  { from:"Julia", id:"julia", msgs:["nadia","grafik na jutro gotowy","twoja grupa bez zmian","daj znać jak coś"] },
  { from:"Basia", id:"basia", msgs:["ej","widziałaś nowy układ?","musimy go zrobić razem","serio"] },
  { from:"Oliwia", id:"oliwia", msgs:["nadiaaa","ćwiczę krok z wczoraj","dzieciaki padną","w dobrym sensie"] },
  { from:"Maja", id:"maja", msgs:["hej gwiazdo","pokaz coraz bliżej","stresik jest?","dasz radę, wiem to"] },
  { from:"Julia", id:"julia", msgs:["rodzice znowu pytają o twoją grupę","chyba robisz furorę","tak trzymaj"] },
];
function pushPhoneMsg() {
  const t = pick(PHONE_THREADS);
  S.phoneMsgs.unshift({ from:t.from, id:t.id, msgs:t.msgs.slice(), day:S.day, replied:false });
  S.phoneMsgs = S.phoneMsgs.slice(0, 12);
  toast(`📱 wiadomość od: ${t.from}. sprawdź telefon, no`);
  sfx("msg");
}

/* ================= rysowanie postaci =================
   Szczegółowe portrety i sprite'y: kształt twarzy, brwi, oczy z tęczówką,
   rzęsy, nos, usta, włosy, makijaż, dodatki, stroje — cechy ze zdjęć. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * f, 0, 255), g = clamp(((n >> 8) & 255) * f, 0, 255),
        b = clamp((n & 255) * f, 0, 255);
  return `rgb(${r|0},${g|0},${b|0})`;
}
/* twarz: c = opis postaci/looku, r = promień, opts: blink, smile */
function drawFace(ctx, c, r, opts = {}) {
  const skin = c.skin || "#ffd3b6";
  /* kształt twarzy */
  ctx.fillStyle = skin;
  ctx.beginPath();
  if (c.face === "square") { ctx.ellipse(0, 0, r * 0.92, r * 1.02, 0, 0, 7); }
  else if (c.face === "heart") { ctx.ellipse(0, -r * 0.08, r * 0.95, r * 1.0, 0, 0, 7); }
  else if (c.face === "round") { ctx.ellipse(0, 0, r * 1.0, r * 0.95, 0, 0, 7); }
  else { ctx.ellipse(0, 0, r * 0.88, r * 1.05, 0, 0, 7); }   // oval (Nadia)
  ctx.fill();
  /* uszy */
  ctx.beginPath(); ctx.ellipse(-r * 0.9, r * 0.05, r * 0.16, r * 0.24, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.9, r * 0.05, r * 0.16, r * 0.24, 0, 0, 7); ctx.fill();
  /* kontur / rozświetlacz */
  if (c.contour && c.contour !== "none") {
    ctx.globalAlpha = c.contour === "defined" ? 0.32 : 0.18;
    ctx.fillStyle = "#b07a52";
    ctx.beginPath(); ctx.ellipse(-r * 0.72, r * 0.35, r * 0.2, r * 0.42, 0.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.72, r * 0.35, r * 0.2, r * 0.42, -0.3, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (c.highlighter && c.highlighter !== "none") {
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = c.highlighter === "gold" ? "#ffd166" : c.highlighter === "pink" ? "#ffb3d9" : "#fff5fa";
    ctx.beginPath(); ctx.ellipse(-r * 0.52, r * 0.18, r * 0.22, r * 0.12, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.52, r * 0.18, r * 0.22, r * 0.12, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, r * 0.32, r * 0.09, r * 0.3, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  /* róż */
  if (c.blush && c.blush !== "none") {
    ctx.globalAlpha = 0.5; ctx.fillStyle = c.blush;
    ctx.beginPath(); ctx.ellipse(-r * 0.58, r * 0.32, r * 0.26, r * 0.16, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.58, r * 0.32, r * 0.26, r * 0.16, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  /* piegi */
  if (c.freckles && c.freckles !== "none") {
    ctx.fillStyle = "rgba(160,90,50,.65)";
    const pts = [[-.45,.22],[-.3,.3],[-.15,.24],[0,.3],[.15,.24],[.3,.3],[.45,.22],[-.22,.38],[.22,.38]];
    (c.freckles === "lots" ? pts : pts.slice(0, 5)).forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.035, 0, 7); ctx.fill(); });
  }
  /* cienie do powiek */
  const eyeY = -r * 0.08, eyeDX = r * 0.36;
  if (c.eyeshadow && c.eyeshadow !== "none") {
    ctx.globalAlpha = 0.25 + ((c.eyeshadowIntensity ?? 40) / 100) * 0.65;
    ctx.fillStyle = c.eyeshadow;
    [-eyeDX, eyeDX].forEach(dx => {
      ctx.beginPath(); ctx.ellipse(dx, eyeY - r * 0.1, r * 0.24, r * 0.17, 0, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
  }
  /* oczy: białko, tęczówka, źrenica, błysk; mruganie */
  const blink = opts.blink ? 0.12 : 1;
  [-eyeDX, eyeDX].forEach(dx => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(dx, eyeY, r * 0.17, r * 0.13 * blink, 0, 0, 7); ctx.fill();
    if (!opts.blink) {
      ctx.fillStyle = c.eyes || c.lenses || "#4a2c17";
      ctx.beginPath(); ctx.arc(dx, eyeY, r * 0.095, 0, 7); ctx.fill();
      ctx.fillStyle = "#14101c";
      ctx.beginPath(); ctx.arc(dx, eyeY, r * 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(dx + r * 0.035, eyeY - r * 0.04, r * 0.028, 0, 7); ctx.fill();
    }
    /* eyeliner */
    if (c.eyeliner && c.eyeliner !== "none") {
      ctx.strokeStyle = c.eyeliner === "color" ? "#7b2ff7" : "#14101c";
      ctx.lineWidth = r * (c.eyeliner === "bold" ? 0.07 : 0.045);
      ctx.lineCap = "round";
      const s = Math.sign(dx);
      ctx.beginPath();
      ctx.moveTo(dx - s * r * 0.16, eyeY - r * 0.1);
      ctx.quadraticCurveTo(dx, eyeY - r * 0.19, dx + s * r * 0.17, eyeY - r * 0.1);
      ctx.stroke();
      if (["wing","bold","double"].includes(c.eyeliner)) {
        ctx.beginPath();
        ctx.moveTo(dx + s * r * 0.17, eyeY - r * 0.1);
        ctx.lineTo(dx + s * r * 0.3, eyeY - r * 0.24);
        ctx.stroke();
      }
      if (c.eyeliner === "double") {
        ctx.beginPath();
        ctx.moveTo(dx + s * r * 0.15, eyeY + r * 0.02);
        ctx.lineTo(dx + s * r * 0.28, eyeY - r * 0.06);
        ctx.stroke();
      }
    }
    /* rzęsy */
    if (c.lashes && c.lashes !== "natural") {
      ctx.strokeStyle = "#14101c";
      ctx.lineWidth = r * 0.03;
      const n = c.lashes === "drama" ? 5 : c.lashes === "volume" ? 4 : 3;
      const len = c.lashes === "drama" ? 0.16 : 0.11;
      for (let i = 0; i < n; i++) {
        const a = -0.7 + i * (1.4 / (n - 1));
        const x0 = dx + Math.sin(a) * r * 0.15, y0 = eyeY - Math.cos(a) * r * 0.12;
        ctx.beginPath(); ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + Math.sin(a) * r * len, y0 - Math.cos(a) * r * len);
        ctx.stroke();
      }
    }
  });
  /* brwi */
  ctx.strokeStyle = shade(c.hair || c.hairColor || "#2b1a12", 1.15);
  ctx.lineWidth = r * (c.brows === "bold" ? 0.09 : c.brows === "defined" ? 0.07 : 0.055);
  ctx.lineCap = "round";
  [-eyeDX, eyeDX].forEach(dx => {
    const s = Math.sign(dx);
    ctx.beginPath();
    ctx.moveTo(dx - s * r * 0.2, eyeY - r * 0.34);
    ctx.quadraticCurveTo(dx, eyeY - r * (c.brows === "soft" ? 0.42 : 0.46),
      dx + s * r * 0.22, eyeY - r * 0.36);
    ctx.stroke();
  });
  /* nos */
  ctx.strokeStyle = shade(skin, 0.82);
  ctx.lineWidth = r * 0.04;
  ctx.beginPath();
  ctx.moveTo(r * 0.03, eyeY + r * 0.18);
  ctx.quadraticCurveTo(r * 0.1, eyeY + r * 0.42, 0, eyeY + r * 0.5);
  ctx.stroke();
  /* usta */
  const smile = opts.smile ?? c.smile ?? 0.55;
  const lipY = r * 0.66;
  ctx.fillStyle = c.lipstick || "#e8a0a8";
  ctx.beginPath();
  ctx.ellipse(0, lipY, r * (0.2 + smile * 0.08), r * 0.1, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = shade(c.lipstick || "#e8a0a8", 0.75);
  ctx.lineWidth = r * 0.035;
  ctx.beginPath();
  ctx.moveTo(-r * (0.2 + smile * 0.08), lipY);
  ctx.quadraticCurveTo(0, lipY + r * smile * 0.16, r * (0.2 + smile * 0.08), lipY);
  ctx.stroke();
  if (smile > 0.72) {   // zęby przy szerokim uśmiechu
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(0, lipY + r * 0.05, r * 0.14, r * 0.055, 0, 0, Math.PI); ctx.fill();
  }
  /* zarost / linia szczęki Piotrka */
  if (c.jaw) {
    ctx.strokeStyle = "rgba(40,26,18,.35)"; ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.ellipse(0, r * 0.32, r * 0.78, r * 0.72, 0, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  }
}
/* włosy z przodu/tyłu wg fryzury; r = promień głowy, len = długość w dół */
function drawHairBack(ctx, c, r, len) {
  ctx.fillStyle = c.hair || c.hairColor || "#2b1a12";
  const style = c.hairStyle || "straight";
  if (["straight","long","braids","curly","halfup","sidepart"].includes(style)) {
    const w = r * (style === "curly" ? 2.35 : 2.1);
    roundRect(ctx, -w/2, -r * 1.15, w, len, r * 0.55); ctx.fill();
    /* pasma / połysk */
    ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.lineWidth = r * 0.09;
    [-0.6,-0.25,0.25,0.6].forEach(f => {
      ctx.beginPath();
      ctx.moveTo(f * r, -r * 0.9);
      ctx.quadraticCurveTo(f * r * 1.25, len * 0.35, f * r * 1.1, len * 0.92 - r);
      ctx.stroke();
    });
    if (style === "curly") {
      for (let i = 0; i < 9; i++) {
        const a = (i / 8) * Math.PI;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 1.05, -r * 0.55 + Math.sin(a) * len * 0.32, r * 0.42, 0, 7);
        ctx.fill();
      }
    }
  }
  if (style === "ponytail") {
    ctx.beginPath(); ctx.ellipse(r * 0.95, -r * 0.2, r * 0.42, len * 0.55, 0.3, 0, 7); ctx.fill();
  }
  if (style === "bob") {
    roundRect(ctx, -r * 1.12, -r * 1.15, r * 2.24, len * 0.62, r * 0.5); ctx.fill();
  }
}
function drawHairFront(ctx, c, r) {
  ctx.fillStyle = c.hair || c.hairColor || "#2b1a12";
  const style = c.hairStyle || "straight";
  if (style === "bun") { ctx.beginPath(); ctx.arc(0, -r * 1.28, r * 0.52, 0, 7); ctx.fill(); }
  if (style === "ponytail" || style === "halfup") {
    ctx.beginPath(); ctx.arc(r * 0.15, -r * 1.18, r * 0.4, 0, 7); ctx.fill();
  }
  if (style === "short") {   // Piotrek: krótkie ciemne włosy, lekka grzywka
    ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.95, r * 0.62, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.25, -r * 0.78, r * 0.55, r * 0.34, -0.25, Math.PI, 0); ctx.fill();
    return;
  }
  /* przedziałek i pasma po bokach twarzy */
  const part = style === "sidepart" ? r * 0.35 : 0;
  ctx.beginPath();
  ctx.ellipse(-r * 0.42 + part * 0.4, -r * 0.78, r * 0.62, r * 0.48, -0.35, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.42 + part * 0.4, -r * 0.78, r * 0.62, r * 0.48, 0.35, 0, 7); ctx.fill();
  if (["straight","long","sidepart","halfup"].includes(style)) {
    roundRect(ctx, -r * 1.08, -r * 0.75, r * 0.34, r * 2.5, r * 0.16); ctx.fill();
    roundRect(ctx, r * 0.74, -r * 0.75, r * 0.34, r * 2.5, r * 0.16); ctx.fill();
  }
  if (style === "braids") {
    [-1, 1].forEach(s => {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(s * r * 0.95, -r * 0.3 + i * r * 0.42, r * 0.24, r * 0.28, s * 0.3, 0, 7);
        ctx.fill();
      }
    });
  }
  if (style === "curly") {
    [-0.85,-0.45,0,0.45,0.85].forEach(f => {
      ctx.beginPath(); ctx.arc(f * r, -r * (1.02 - Math.abs(f) * 0.22), r * 0.44, 0, 7); ctx.fill();
    });
  }
}
/* duży portret do dialogów i podglądu */
function drawPortrait(ctx, who, w, h, lookOverride) {
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createRadialGradient(w/2, h*0.32, 10, w/2, h*0.4, w*0.85);
  grad.addColorStop(0, "#5a3585"); grad.addColorStop(1, "#241243");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,209,102,.13)";
  ctx.beginPath(); ctx.moveTo(w*0.08, 0); ctx.lineTo(w*0.42, h); ctx.lineTo(w*0.72, h); ctx.closePath(); ctx.fill();
  const base = CHARACTERS[who] || CHARACTERS.nadia;
  const c = who === "nadia" && lookOverride
    ? { ...base, skin:lookOverride.skin, hair:lookOverride.hairColor, hairStyle:lookOverride.hairStyle,
        eyes:lookOverride.lenses, brows:lookOverride.brows, lipstick:lookOverride.lipstick,
        blush:lookOverride.blush, eyeshadow:lookOverride.eyeshadow,
        eyeshadowIntensity:lookOverride.eyeshadowIntensity, eyeliner:lookOverride.eyeliner,
        lashes:lookOverride.lashes, contour:lookOverride.contour,
        highlighter:lookOverride.highlighter, freckles:lookOverride.freckles, nails:lookOverride.nails }
    : base;
  const cx = w/2, headY = h * 0.42, r = w * 0.27;
  const outfit = who === "nadia" && lookOverride ? lookOverride.outfit
    : who === "piotrek" ? "suit" : who === "julia" ? "juliaTop" : who === "basia" ? "basiaTop"
    : who === "oliwia" ? "oliwiaTop" : "majaTop";
  const colors = { suit:["#23232e","#23232e"], juliaTop:["#8a5a3b","#ffffff"],
    basiaTop:["#1a1a1a","#1a1a1a"], oliwiaTop:["#1a1a1a","#26262e"], majaTop:["#5a6b4a","#bcd9ea"] };
  const [top] = OUTFIT_COLORS[outfit] || colors[outfit] || ["#7b2ff7"];
  ctx.save(); ctx.translate(cx, headY);
  drawHairBack(ctx, c, r, h * 0.62);
  /* szyja i tułów */
  ctx.fillStyle = shade(c.skin, 0.92);
  ctx.fillRect(-r * 0.32, r * 0.75, r * 0.64, r * 0.75);
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(-r * 1.55, h * 0.62);
  ctx.quadraticCurveTo(-r * 1.5, r * 1.35, -r * 0.55, r * 1.18);
  ctx.lineTo(r * 0.55, r * 1.18);
  ctx.quadraticCurveTo(r * 1.5, r * 1.35, r * 1.55, h * 0.62);
  ctx.closePath(); ctx.fill();
  if (outfit === "suit") {   // garnitur, biała koszula, czerwony krawat
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(-r*0.5, r*1.18); ctx.lineTo(r*0.5, r*1.18); ctx.lineTo(0, r*2.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.moveTo(0, r*1.25); ctx.lineTo(r*0.17, r*1.55); ctx.lineTo(0, r*2.35); ctx.lineTo(-r*0.17, r*1.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#17171f";
    ctx.beginPath(); ctx.moveTo(-r*0.55, r*1.18); ctx.lineTo(-r*0.08, r*1.3); ctx.lineTo(-r*0.42, r*2.1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r*0.55, r*1.18); ctx.lineTo(r*0.08, r*1.3); ctx.lineTo(r*0.42, r*2.1); ctx.closePath(); ctx.fill();
  }
  if (outfit === "majaTop") {   // moro na białym długim rękawie
    ctx.fillStyle = "#44513a";
    [[-0.8,1.7],[0.4,1.9],[-0.2,2.3],[0.9,1.55]].forEach(([fx,fy]) => {
      ctx.beginPath(); ctx.ellipse(fx*r, fy*r, r*0.3, r*0.2, 0.4, 0, 7); ctx.fill(); });
  }
  if (outfit === "stagePink") { ctx.fillStyle = c.skin; ctx.fillRect(-r*1.2, r*2.15, r*2.4, r*0.5); }
  /* naszyjniki */
  if (c.necklace || c.necklaces) {
    ctx.strokeStyle = c.necklaces ? "#ffd166" : "#d7dde8"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, r * 0.95, r * 0.55, 0.3, Math.PI - 0.3); ctx.stroke();
    if (c.necklaces) { ctx.beginPath(); ctx.arc(0, r * 0.92, r * 0.75, 0.35, Math.PI - 0.35); ctx.stroke(); }
    else { ctx.fillStyle = "#d7dde8"; ctx.beginPath(); ctx.arc(0, r * 1.5, 3.4, 0, 7); ctx.fill(); }
  }
  drawFace(ctx, c, r, { blink: (performance.now() % 4200) < 130 });
  drawHairFront(ctx, c, r);
  /* dodatki na uszach */
  if (c.earring) { ctx.strokeStyle = "#d7dde8"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-r * 0.92, r * 0.34, r * 0.13, 0, 7); ctx.stroke(); }
  if (c.hoops) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3;
    [-1,1].forEach(s => { ctx.beginPath(); ctx.arc(s * r * 0.95, r * 0.38, r * 0.2, 0, 7); ctx.stroke(); }); }
  if (who === "nadia" && lookOverride) {
    if (lookOverride.accessory === "earrings") { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3;
      [-1,1].forEach(s => { ctx.beginPath(); ctx.arc(s * r * 0.95, r * 0.38, r * 0.2, 0, 7); ctx.stroke(); }); }
    if (lookOverride.accessory === "headband") { ctx.strokeStyle = "#ff4fa3"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.98, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
    if (lookOverride.accessory === "cap") { ctx.fillStyle = "#222222";
      ctx.beginPath(); ctx.ellipse(0, -r * 0.72, r * 1.0, r * 0.55, 0, Math.PI, 0); ctx.fill();
      ctx.fillRect(r * 0.1, -r * 0.82, r * 1.35, r * 0.18); }
    if (lookOverride.accessory === "beret") { ctx.fillStyle = "#c0392b";
      ctx.beginPath(); ctx.ellipse(r * 0.18, -r * 0.98, r * 0.85, r * 0.34, -0.18, 0, 7); ctx.fill(); }
    if (lookOverride.accessory === "crown") { ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(-r*.55,-r*1.05); ctx.lineTo(-r*.55,-r*1.5); ctx.lineTo(-r*.22,-r*1.18);
      ctx.lineTo(0,-r*1.62); ctx.lineTo(r*.22,-r*1.18); ctx.lineTo(r*.55,-r*1.5); ctx.lineTo(r*.55,-r*1.05);
      ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}

/* sprite w świecie: szczegółowy, z animacją chodzenia/biegu/tańca */
function drawSprite(ctx, x, y, scale, c, outfit, phase, isMoving, opts = {}) {
  const colors = OUTFIT_COLORS[outfit] || opts.colors || ["#7b2ff7","#2d2d44","#ffffff"];
  const [top, bottom, shoe] = colors;
  const dance = opts.dance || 0;
  const bob = dance ? Math.abs(Math.sin(phase * 1.6)) * 7
    : isMoving ? Math.abs(Math.sin(phase)) * 3.4 : Math.sin(phase * 0.4) * 1.1;
  const dir = opts.facing || 1;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(scale * dir, scale);
  ctx.fillStyle = "rgba(0,0,0,.24)";
  ctx.beginPath(); ctx.ellipse(0, 36 + bob, 18, 6, 0, 0, 7); ctx.fill();
  const step = dance ? Math.sin(phase * 1.6) * 10 : isMoving ? Math.sin(phase) * 8.5 : 0;
  /* nogi */
  if (opts.shorts) {
    ctx.fillStyle = c.skin;
    ctx.fillRect(-11 + step * 0.4, 17, 8.5, 13); ctx.fillRect(3 - step * 0.4, 17, 8.5, 13);
    ctx.fillStyle = bottom;
    ctx.fillRect(-12 + step * 0.4, 8, 11, 11); ctx.fillRect(2 - step * 0.4, 8, 11, 11);
  } else if (outfit === "dress") {
    ctx.fillStyle = c.skin;
    ctx.fillRect(-10 + step * 0.4, 18, 8, 12); ctx.fillRect(3 - step * 0.4, 18, 8, 12);
  } else {
    ctx.fillStyle = bottom;
    const wide = opts.widePants ? 12.5 : 9.5;
    ctx.fillRect(-12 + step * 0.4, 11, wide, 19); ctx.fillRect(2.5 - step * 0.4, 11, wide, 19);
    if (outfit === "camo" || opts.camoPants) {
      ctx.fillStyle = "#44513a";
      [[-8,16],[6,21],[-4,26],[8,14]].forEach(([cx,cy]) => {
        ctx.beginPath(); ctx.ellipse(cx, cy, 4.6, 3, 0.4, 0, 7); ctx.fill(); });
      ctx.fillStyle = "#77875f";
      [[-6,22],[5,17]].forEach(([cx,cy]) => {
        ctx.beginPath(); ctx.ellipse(cx, cy, 3.4, 2.2, -0.3, 0, 7); ctx.fill(); });
    }
  }
  ctx.fillStyle = shoe;
  ctx.fillRect(-14 + step * 0.4, 29, 14, 6); ctx.fillRect(1 - step * 0.4, 29, 14, 6);
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.fillRect(-14 + step * 0.4, 33.5, 14, 1.8); ctx.fillRect(1 - step * 0.4, 33.5, 14, 1.8);
  /* włosy z tyłu */
  drawHairBack(ctx, { ...c, hairStyle: c.hairStyle }, 16.5,
    ["straight"].includes(c.hairStyle) ? 62 : ["long","curly","braids","halfup","sidepart"].includes(c.hairStyle) ? 54 : 30);
  /* tułów */
  ctx.fillStyle = top;
  if (outfit === "dress") {
    ctx.beginPath();
    ctx.moveTo(-13, -15); ctx.lineTo(13, -15); ctx.lineTo(19, 20); ctx.lineTo(-19, 20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,209,102,.85)"; ctx.fillRect(-14, 2, 28, 4);
  } else {
    roundRect(ctx, -15.5, -15, 31, 31, 9); ctx.fill();
    if (outfit === "stagePink") { ctx.fillStyle = c.skin; ctx.fillRect(-13.5, 4, 27, 9); }
    else if (outfit === "whiteTop") {
      ctx.strokeStyle = "rgba(0,0,0,.13)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-15.5, -6); ctx.lineTo(15.5, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15.5, 6); ctx.lineTo(15.5, 6); ctx.stroke();
    } else if (outfit === "travel") {
      ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 16); ctx.stroke();
      ctx.strokeRect(-12.5, 4, 8.5, 7.5); ctx.strokeRect(4, 4, 8.5, 7.5);
    } else if (opts.suit) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-6.5,-15); ctx.lineTo(6.5,-15); ctx.lineTo(0,8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c0392b";
      ctx.beginPath(); ctx.moveTo(0,-14); ctx.lineTo(3.6,-8.5); ctx.lineTo(0,7); ctx.lineTo(-3.6,-8.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#17171f";
      ctx.beginPath(); ctx.moveTo(-8,-15); ctx.lineTo(-1,-13); ctx.lineTo(-6,4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8,-15); ctx.lineTo(1,-13); ctx.lineTo(6,4); ctx.closePath(); ctx.fill();
    } else if (opts.camoTop) {
      ctx.fillStyle = "#44513a";
      [[-8,-8],[5,-2],[-3,7],[8,-11]].forEach(([cx,cy]) => {
        ctx.beginPath(); ctx.ellipse(cx, cy, 4.4, 2.9, 0.4, 0, 7); ctx.fill(); });
    } else {
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(-15.5, 8, 31, 4);
    }
  }
  if (opts.waistShirt) {
    ctx.fillStyle = opts.waistShirt; ctx.fillRect(-16, 8, 32, 7.5);
    ctx.beginPath(); ctx.arc(0, 12, 3.6, 0, 7); ctx.fill();
    ctx.fillRect(-3, 14, 5.5, 9.5);
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-16, 11.7); ctx.lineTo(16, 11.7); ctx.stroke();
  }
  /* ręce */
  const swing = dance ? Math.sin(phase * 1.6) * 13 : isMoving ? Math.sin(phase) * 6.5 : 2;
  const bareArms = ["whiteTop","stagePink","dress"].includes(outfit) || opts.bareArms;
  ctx.strokeStyle = bareArms ? c.skin : (opts.sleeveColor || top);
  ctx.lineWidth = 8.5; ctx.lineCap = "round";
  const handY1 = dance ? -16 - Math.abs(swing) : 8 + swing;
  const handY2 = dance ? -16 - Math.abs(13 - Math.abs(swing)) : 8 - swing;
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-21, handY1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(21, handY2); ctx.stroke();
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(-21, handY1 + 2, 5.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(21, handY2 + 2, 5.2, 0, 7); ctx.fill();
  if (c.nails) {
    ctx.fillStyle = c.nails;
    ctx.beginPath(); ctx.arc(-21, handY1 + 5.5, 2.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(21, handY2 + 5.5, 2.6, 0, 7); ctx.fill();
  }
  if (c.bracelet) {   // bransoletka z zawieszkami
    ctx.strokeStyle = "#c0c8d4"; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(-20, handY1 - 3, 4.8, 0, 7); ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(-20, handY1 + 2.5, 1.8, 0, 7); ctx.fill();
  }
  if (c.hairTie) {    // gumka na nadgarstku
    ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(20, handY2 - 3, 4.8, 0, 7); ctx.stroke();
  }
  /* głowa */
  ctx.save(); ctx.translate(0, -31);
  drawFace(ctx, c, 16.5, { blink: (performance.now() % 4200) < 130 });
  drawHairFront(ctx, c, 16.5);
  if (c.earring) { ctx.strokeStyle = "#d7dde8"; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(-15.2, 5.5, 3.4, 0, 7); ctx.stroke(); }
  if (c.hoops) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.3;
    [-1,1].forEach(s => { ctx.beginPath(); ctx.arc(s * 15.7, 6.2, 4.6, 0, 7); ctx.stroke(); }); }
  ctx.restore();
  if (c.necklace || c.necklaces) {
    ctx.strokeStyle = c.necklaces ? "#ffd166" : "#d7dde8"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -17.5, 8, 0.3, Math.PI - 0.3); ctx.stroke();
    if (c.necklaces) { ctx.beginPath(); ctx.arc(0, -16.5, 10.5, 0.35, Math.PI - 0.35); ctx.stroke(); }
    else { ctx.fillStyle = "#d7dde8"; ctx.beginPath(); ctx.arc(0, -9.8, 2, 0, 7); ctx.fill(); }
  }
  if (opts.accessory === "headband") { ctx.strokeStyle = "#ff4fa3"; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(0, -33, 16.5, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke(); }
  if (opts.accessory === "cap") { ctx.fillStyle = "#222222";
    ctx.beginPath(); ctx.ellipse(0, -43, 16.5, 10, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(2, -45, 23, 5.5); }
  if (opts.accessory === "beret") { ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.ellipse(3, -47.5, 14.5, 5.8, -0.18, 0, 7); ctx.fill(); }
  if (opts.accessory === "earrings") { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.3;
    [-1,1].forEach(s => { ctx.beginPath(); ctx.arc(s * 15.7, -24.8, 4.6, 0, 7); ctx.stroke(); }); }
  if (opts.accessory === "crown") { ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(-10.5,-46); ctx.lineTo(-10.5,-57); ctx.lineTo(-4,-49.5);
    ctx.lineTo(0,-59); ctx.lineTo(4,-49.5); ctx.lineTo(10.5,-57); ctx.lineTo(10.5,-46);
    ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function nadiaChar() {
  const L = S.look;
  return { ...CHARACTERS.nadia, skin:L.skin, hair:L.hairColor, hairStyle:L.hairStyle,
    eyes:L.lenses, brows:L.brows, lipstick:L.lipstick, blush:L.blush,
    eyeshadow:L.eyeshadow, eyeshadowIntensity:L.eyeshadowIntensity,
    eyeliner:L.eyeliner, lashes:L.lashes, contour:L.contour,
    highlighter:L.highlighter, freckles:L.freckles, nails:L.nails,
    necklace: L.accessory === "necklace" || true };
}
function drawNadia(ctx, x, y, scale, look, phase, isMoving) {
  const saved = S.look; S.look = look;
  drawSprite(ctx, x, y, scale, nadiaChar(), look.outfit, phase, isMoving,
    { facing, accessory: look.accessory, dance: dancing });
  S.look = saved;
}
function drawPerson(ctx, x, y, scale, opts) {
  const c = { skin: opts.skin || "#ffd3b6", hair: opts.hair || "#3a2618",
    hairStyle: opts.hairStyle || "long", eyes:"#4a2c17", brows:"natural",
    lipstick: opts.lipstick || "#e8a0a8", blush:"#ffb3c6", face:"oval", smile:0.65,
    earring: opts.earring, hoops: opts.hoops, necklaces: opts.necklaces, jaw: opts.jaw };
  drawSprite(ctx, x, y, scale, c, null, opts.phase || 0, opts.moving || false, {
    colors:[opts.color, opts.pants || "#3a3a52", opts.shoes || "#ffffff"],
    shorts: opts.shorts, widePants: opts.widePants, waistShirt: opts.waistShirt,
    sleeveColor: opts.sleeveColor, suit: opts.tie, camoTop: opts.color === "#5a6b4a",
    bareArms: opts.bareArms, dance: opts.dance, facing: opts.facing || 1 });
}
function nameTag(ctx, x, y, text, color) {
  ctx.font = "bold 13px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = "rgba(27,16,48,.82)"; roundRect(ctx, x - w/2, y - 14, w, 20, 10); ctx.fill();
  ctx.fillStyle = color || "#fff"; ctx.fillText(text, x, y);
}

/* ================= wnętrza ================= */
const INTERIORS = {
  home: { name:"🏠 mieszkanie nadii", w:1250, h:820, floor:"#e8d5c4", wall:"#f7a8c4",
    exit:[625,770], spawn:[625,700],
    objects:[
      { x:180,y:200,w:240,h:150,label:"💄 studio makijażu",action:"makeup",color:"#d81b74" },
      { x:520,y:180,w:200,h:120,label:"👗 garderoba",action:"makeup",color:"#7b2ff7" },
      { x:880,y:190,w:260,h:170,label:"🛏️ łóżko",action:"sleep",color:"#8ecae6" },
      { x:170,y:520,w:260,h:140,label:"🍳 kuchnia",action:"cook",color:"#ffb38a" },
      { x:540,y:540,w:180,h:130,label:"🚿 łazienka / prysznic",action:"shower",color:"#5eead4" },
      { x:850,y:540,w:280,h:140,label:"🛋️ salon / relaks",action:"relaxHome",color:"#b388ff" },
      { x:620,y:380,w:120,h:80,label:"🐱 kot",action:"cat",color:"#ffd166" },
      { x:330,y:380,w:110,h:80,label:"🧹 sprzątanie",action:"clean",color:"#a8d8b8" },
      { x:960,y:390,w:110,h:80,label:"🪴 rośliny",action:"plants",color:"#69a856" },
    ] },
  artia: { name:"💃 szkoła tańca Artia", w:1400, h:860, floor:"#d8c8e8", wall:"#4a148c",
    exit:[700,800], spawn:[700,730],
    objects:[
      { x:200,y:220,w:520,h:340,label:"🪩 sala taneczna — zajęcia",action:"classMenu",color:"#7b2ff7" },
      { x:860,y:220,w:360,h:200,label:"🎤 próba do pokazu",action:"rehearse",color:"#d81b74" },
      { x:860,y:500,w:360,h:170,label:"🏆 warsztaty / konkursy",action:"workshop",color:"#ffd166" },
      { x:240,y:640,w:340,h:120,label:"💪 rozgrzewka / trening",action:"train",color:"#5eead4" },
    ] },
  shop: { name:"🛍️ sklep „Blask”", w:1100, h:760, floor:"#f2e2c4", wall:"#e67e22",
    exit:[550,700], spawn:[550,630],
    objects:[
      { x:160,y:200,w:380,h:260,label:"🛍️ kosmetyki i stroje",action:"shop",color:"#ffd166" },
      { x:650,y:200,w:340,h:260,label:"💄 stanowisko makijażu — klientki",action:"client",color:"#ff7aa2" },
      { x:330,y:540,w:440,h:110,label:"🏠 meble i dekoracje do domu",action:"shopHome",color:"#b388ff" },
    ] },
  cafe: { name:"☕ kawiarnia „Między zajęciami”", w:1100, h:760, floor:"#e8d0b0", wall:"#a0522d",
    exit:[550,700], spawn:[550,630],
    objects:[
      { x:170,y:210,w:340,h:200,label:"☕ zamów kawę / ciasto",action:"cafeMenu",color:"#ffb38a" },
      { x:620,y:210,w:340,h:200,label:"🪑 stolik przy oknie",action:"cafeSit",color:"#d8a878" },
      { x:330,y:520,w:440,h:110,label:"💻 praca zdalna / social media",action:"socialWork",color:"#8ecae6" },
    ] },
  cafe2: { name:"🍦 budka nad Wisłą", w:900, h:650, floor:"#d0e8f2", wall:"#1d6b8a",
    exit:[450,590], spawn:[450,525],
    objects:[
      { x:150,y:190,w:300,h:190,label:"🍦 lody i kawa",action:"cafeMenu",color:"#8ecae6" },
      { x:540,y:190,w:260,h:190,label:"🌊 taras z widokiem",action:"cafeSit",color:"#5eead4" },
    ] },
  mall: { name:"🛍️ galeria handlowa", w:1500, h:900, floor:"#e8e0f2", wall:"#7b2ff7",
    exit:[750,840], spawn:[750,770],
    objects:[
      { x:170,y:210,w:380,h:260,label:"👗 sklepy z ubraniami",action:"shop",color:"#ff7aa2" },
      { x:650,y:210,w:380,h:260,label:"💄 drogeria",action:"shop",color:"#ffd166" },
      { x:1130,y:210,w:260,h:260,label:"🍔 food court",action:"cafeMenu",color:"#ffb38a" },
      { x:430,y:580,w:640,h:150,label:"🎁 prezenty i dodatki",action:"shopHome",color:"#b388ff" },
    ] },
  cinema: { name:"🎬 kino", w:1100, h:760, floor:"#2a2a4e", wall:"#1b1030",
    exit:[550,700], spawn:[550,630],
    objects:[
      { x:220,y:180,w:660,h:220,label:"🎬 seans filmowy (25 zł)",action:"cinema",color:"#3a3a6e" },
      { x:330,y:500,w:440,h:120,label:"🍿 popcorn",action:"cafeMenu",color:"#ffd166" },
    ] },
  gym: { name:"🏋️ siłownia", w:1100, h:760, floor:"#c8d8c8", wall:"#2e7a3a",
    exit:[550,700], spawn:[550,630],
    objects:[
      { x:170,y:210,w:360,h:240,label:"🏋️ trening siłowy",action:"train",color:"#69a856" },
      { x:630,y:210,w:320,h:240,label:"🧘 rozciąganie / joga",action:"yoga",color:"#5eead4" },
    ] },
  bakery: { name:"🥐 piekarnia", w:900, h:650, floor:"#f2e2c4", wall:"#8a6b2e",
    exit:[450,590], spawn:[450,525],
    objects:[
      { x:150,y:190,w:320,h:200,label:"🥐 świeże pieczywo",action:"bakery",color:"#ffb38a" },
      { x:560,y:190,w:240,h:200,label:"☕ kawa na wynos",action:"cafeMenu",color:"#d8a878" },
    ] },
  gallery: { name:"🎨 galeria sztuki", w:1100, h:760, floor:"#e8e4da", wall:"#7a2e4a",
    exit:[550,700], spawn:[550,630],
    objects:[
      { x:170,y:200,w:760,h:260,label:"🖼️ wystawa — inspiracja",action:"galleryArt",color:"#d9a0b8" },
    ] },
};
let interiorReturn = null;   // {x,y} na zewnątrz
function enterInterior(id) {
  interiorReturn = { x:S.player.x, y:S.player.y };
  S.interior = id;
  const it = INTERIORS[id];
  S.player.x = it.spawn[0]; S.player.y = it.spawn[1];
  toast(it.name + ". no, wchodzę");
  sfx("click"); updateHUD(); saveGame(true);
}
function exitInterior() {
  S.interior = null;
  if (interiorReturn) { S.player.x = interiorReturn.x; S.player.y = interiorReturn.y + 30; }
  updateHUD(); saveGame(true);
}

/* ================= rysowanie świata ================= */
const canvas = $("game"), ctx = canvas.getContext("2d");
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

function drawBuilding(b, t) {
  ctx.fillStyle = "rgba(0,0,0,.18)"; roundRect(ctx, b.x + 9, b.y + 14, b.w, b.h, 18); ctx.fill();
  ctx.fillStyle = b.color; roundRect(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
  ctx.fillStyle = b.roof; roundRect(ctx, b.x, b.y, b.w, 58, 18); ctx.fill();
  ctx.fillRect(b.x, b.y + 34, b.w, 24);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 27px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  ctx.fillText(b.label, b.x + b.w/2, b.y + 40);
  ctx.font = "600 15px 'Segoe UI',sans-serif"; ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.fillText(b.sub, b.x + b.w/2, b.y + 82);
  const night = S.minutes / 60 > 18 || S.minutes / 60 < 6.5;
  const cols = Math.floor(b.w / 78), rows = Math.max(1, Math.floor((b.h - 110) / 62));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = night && ((i * 7 + j * 13 + b.x) % 3 !== 0);
    ctx.fillStyle = lit ? "#ffd98a" : "rgba(190,230,255,.92)";
    roundRect(ctx, b.x + 34 + i * 78, b.y + 104 + j * 62, 46, 40, 6); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x + 57 + i * 78, b.y + 104 + j * 62);
    ctx.lineTo(b.x + 57 + i * 78, b.y + 144 + j * 62);
    ctx.stroke();
  }
  ctx.fillStyle = "#3a2a4a"; roundRect(ctx, b.door[0] - 27, b.y + b.h - 74, 54, 74, 8); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(b.door[0] + 16, b.y + b.h - 37, 4.2, 0, 7); ctx.fill();
  /* znacznik wejścia */
  const pulse = 1 + Math.sin(t / 300) * 0.15;
  ctx.fillStyle = "rgba(255,79,163,.9)";
  ctx.beginPath(); ctx.arc(b.door[0], b.door[1] + 34, 9 * pulse, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 12px 'Segoe UI',sans-serif";
  ctx.fillText("E", b.door[0], b.door[1] + 38);
}
function drawWorld(camX, camY, t) {
  const seasonIdx = Math.floor(((S.day - 1) % 28) / 7);
  ctx.fillStyle = seasonIdx === 3 ? "#dfe9f2" : seasonIdx === 2 ? "#a8a86a" : "#7fbf6a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (S.interior) { drawInterior(t); drawWeatherFx(t); return; }
  ctx.save(); ctx.translate(-camX, -camY);
  const vx0 = camX - 80, vy0 = camY - 80, vx1 = camX + canvas.width + 80, vy1 = camY + canvas.height + 80;
  const inView = (x, y, m = 0) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  /* dzielnice: delikatne tła */
  DISTRICTS.forEach(d => {
    if (!inView(d.x + d.w/2, d.y + d.h/2, Math.max(d.w, d.h))) return;
    ctx.fillStyle = { centrum:"rgba(255,255,255,.05)", stare:"rgba(232,180,160,.16)",
      bulwary:"rgba(142,202,230,.14)", osiedle:"rgba(168,216,168,.14)",
      dworzec:"rgba(200,200,216,.14)", galeria:"rgba(247,168,196,.12)" }[d.id];
    ctx.fillRect(d.x, d.y, d.w, d.h);
  });
  /* parki */
  [PARK, PARK2].forEach(p => {
    ctx.fillStyle = seasonIdx === 3 ? "#cfe0ea" : "#69a856";
    roundRect(ctx, p.x, p.y, p.w, p.h, 40); ctx.fill();
    ctx.fillStyle = "#e8d8ae";
    ctx.beginPath(); ctx.ellipse(p.x + p.w/2, p.y + p.h/2, 200, 95, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7ec8e3";
    ctx.beginPath(); ctx.ellipse(p.x + p.w/2, p.y + p.h/2, 95, 44, 0, 0, 7); ctx.fill();
    /* fontanna */
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x + p.w/2, p.y + p.h/2 - 8);
      ctx.quadraticCurveTo(p.x + p.w/2 + i * 22, p.y + p.h/2 - 58 - Math.sin(t/240 + i) * 5,
        p.x + p.w/2 + i * 34, p.y + p.h/2 + 14);
      ctx.stroke();
    }
    ctx.fillStyle = "#3e6b32"; ctx.font = "bold 22px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("🌳 park", p.x + p.w/2, p.y + 42);
  });
  /* rzeka Wisła z odbiciami */
  ctx.fillStyle = "#3a8ac2"; ctx.fillRect(RIVER.x, 0, RIVER.w, WORLD.h);
  ctx.fillStyle = "#57a8d8"; ctx.fillRect(RIVER.x, 0, 26, WORLD.h);
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3;
  for (let y = 60; y < WORLD.h; y += 130) {
    if (!inView(RIVER.x + 200, y, 160)) continue;
    const off = Math.sin(t / 700 + y) * 26;
    ctx.beginPath();
    ctx.moveTo(RIVER.x + 50 + off, y);
    ctx.quadraticCurveTo(RIVER.x + 190 + off, y + 18, RIVER.x + 330 + off, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#e8d8ae"; ctx.fillRect(RIVER.x - 46, 0, 46, WORLD.h);   // bulwar
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 24px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  ctx.save(); ctx.translate(RIVER.x + 210, 900); ctx.rotate(Math.PI/2);
  ctx.fillText("🌊 Wisła", 0, 0); ctx.restore();
  /* most */
  ctx.fillStyle = "#8a8aa2"; ctx.fillRect(RIVER.x - 60, 660, RIVER.w + 60, 70);
  ctx.fillStyle = "#6e6e86"; ctx.fillRect(RIVER.x - 60, 660, RIVER.w + 60, 10);
  ctx.fillRect(RIVER.x - 60, 720, RIVER.w + 60, 10);
  /* ulice */
  ctx.fillStyle = "#4b4b5e";
  ROADS.forEach(r => ctx.fillRect(r.x, r.y, r.w, r.h));
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.setLineDash([26, 22]);
  ROADS.forEach(r => {
    ctx.beginPath();
    if (r.w > r.h) { ctx.moveTo(r.x, r.y + r.h/2); ctx.lineTo(r.x + r.w, r.y + r.h/2); }
    else { ctx.moveTo(r.x + r.w/2, r.y); ctx.lineTo(r.x + r.w/2, r.y + r.h); }
    ctx.stroke();
  });
  ctx.setLineDash([]);
  /* przejścia dla pieszych */
  ctx.fillStyle = "rgba(255,255,255,.75)";
  [[660,640],[2320,640],[660,1300],[2320,1300],[660,2450]].forEach(([x,y]) => {
    for (let i = 0; i < 5; i++) ctx.fillRect(x + i * 18, y + 8, 11, 94);
  });
  /* samochody */
  cars.forEach(car => {
    const x = car.horiz ? car.pos : car.lane, y = car.horiz ? car.lane : car.pos;
    if (!inView(x, y, 90)) return;
    ctx.save(); ctx.translate(x, y);
    if (!car.horiz) ctx.rotate(Math.PI/2);
    if (car.speed < 0) ctx.scale(-1, 1);
    ctx.fillStyle = "rgba(0,0,0,.25)"; roundRect(ctx, -34, -13, 72, 30, 9); ctx.fill();
    ctx.fillStyle = car.color; roundRect(ctx, -36, -16, 72, 30, 9); ctx.fill();
    ctx.fillStyle = "rgba(190,230,255,.95)"; roundRect(ctx, -14, -13, 30, 24, 6); ctx.fill();
    ctx.fillStyle = "#22222e";
    [[-24,14],[20,14],[-24,-18],[20,-18]].forEach(([wx,wy]) => {
      ctx.beginPath(); ctx.arc(wx, wy, 7, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#fff6c8"; ctx.fillRect(33, -11, 5, 7); ctx.fillRect(33, 5, 5, 7);
    ctx.restore();
  });
  /* budynki dekoracyjne */
  DECOR_BUILDINGS.forEach(b => {
    if (!inView(b.x + b.w/2, b.y + b.h/2, 320)) return;
    ctx.fillStyle = "rgba(0,0,0,.15)"; roundRect(ctx, b.x + 7, b.y + 11, b.w, b.h, 12); ctx.fill();
    ctx.fillStyle = b.c; roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.fillStyle = b.roof; roundRect(ctx, b.x, b.y, b.w, 34, 12); ctx.fill();
    ctx.fillRect(b.x, b.y + 20, b.w, 14);
    const night = S.minutes / 60 > 18 || S.minutes / 60 < 6.5;
    for (let i = 0; i < Math.floor(b.w / 52); i++)
      for (let j = 0; j < Math.floor((b.h - 50) / 56); j++) {
        ctx.fillStyle = night && ((i * 5 + j * 11 + b.x) % 3 !== 0) ? "#ffd98a" : "rgba(190,230,255,.85)";
        roundRect(ctx, b.x + 18 + i * 52, b.y + 50 + j * 56, 30, 34, 4); ctx.fill();
      }
  });
  ctx.fillStyle = "#cfc4b8";
  BUILDINGS.forEach(b => ctx.fillRect(b.x - 16, b.y + b.h, b.w + 32, 42));
  BUILDINGS.forEach(b => { if (inView(b.x + b.w/2, b.y + b.h/2, 620)) drawBuilding(b, t); });
  /* ławki, kwiaty, drzewa, latarnie */
  BENCHES.forEach(([x, y]) => {
    if (!inView(x, y, 70)) return;
    ctx.fillStyle = "#8a5a33"; roundRect(ctx, x - 36, y - 11, 72, 15, 5); ctx.fill();
    ctx.fillStyle = "#6e4525"; roundRect(ctx, x - 36, y - 22, 72, 9, 4); ctx.fill();
    ctx.fillRect(x - 31, y + 4, 8, 15); ctx.fillRect(x + 23, y + 4, 8, 15);
  });
  FLOWERS.forEach(f => {
    if (!inView(f.x, f.y, 30)) return;
    ctx.fillStyle = f.c;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(i * 1.26) * 5, f.y + Math.sin(i * 1.26) * 5, 4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(f.x, f.y, 3.4, 0, 7); ctx.fill();
  });
  TREES.forEach(tr => {
    if (!inView(tr.x, tr.y, 90)) return;
    ctx.fillStyle = "rgba(0,0,0,.16)";
    ctx.beginPath(); ctx.ellipse(tr.x + 8, tr.y + 26, tr.r * 0.8, tr.r * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a4a26"; ctx.fillRect(tr.x - 5, tr.y, 10, 28);
    const cols = seasonIdx === 3 ? ["#cfe0ea","#e8f2f8"] : seasonIdx === 2 ? ["#c2782e","#d89a3a"]
      : seasonIdx === 0 ? ["#5aa84e","#7ac86e"] : ["#3e7d32","#4c9440"];
    ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.arc(tr.x, tr.y - 14, tr.r, 0, 7); ctx.fill();
    ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.arc(tr.x - tr.r * 0.35, tr.y - tr.r * 0.65, tr.r * 0.58, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(tr.x + tr.r * 0.4, tr.y - tr.r * 0.45, tr.r * 0.45, 0, 7); ctx.fill();
  });
  const night = S.minutes / 60 > 18 || S.minutes / 60 < 6.5;
  LAMPS.forEach(l => {
    if (!inView(l.x, l.y, 90)) return;
    ctx.strokeStyle = "#3a3a4e"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(l.x, l.y + 34); ctx.lineTo(l.x, l.y - 26); ctx.stroke();
    if (night) {
      const g = ctx.createRadialGradient(l.x, l.y - 30, 2, l.x, l.y - 30, 74);
      g.addColorStop(0, "rgba(255,217,138,.75)"); g.addColorStop(1, "rgba(255,217,138,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y - 30, 74, 0, 7); ctx.fill();
    }
    ctx.fillStyle = night ? "#ffd98a" : "#d8d8e8";
    ctx.beginPath(); ctx.arc(l.x, l.y - 30, 8, 0, 7); ctx.fill();
  });
  /* zbieralne nuty i serca */
  collectibles.forEach(c => {
    if (c.taken || !inView(c.x, c.y, 60)) return;
    const bobY = Math.sin(t / 280 + c.x) * 6;
    ctx.font = "30px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillStyle = c.kind === "heart" ? "#ff4fa3" : "#ffd166";
    ctx.fillText(c.kind === "heart" ? "♥" : "♪", c.x, c.y + bobY);
    ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(c.x, c.y - 10 + bobY, 21 + Math.sin(t/280 + c.x) * 3, 0, 7); ctx.stroke();
  });
  /* NPC */
  adults.forEach(a => {
    if (!inView(a.x, a.y, 90)) return;
    drawPerson(ctx, a.x, a.y, 1, { color:a.color, phase:a.phase, skin:a.skin, hair:a.hair, hairStyle:"long" });
    nameTag(ctx, a.x, a.y - 60, a.name, "#ffe9f4");
  });
  npcs.forEach(n => {
    if (!inView(n.x, n.y, 90)) return;
    drawPerson(ctx, n.x, n.y, 0.72, { color:n.color, phase:n.phase, hair:n.hair, moving:true });
  });
  activeFriends().forEach(({ f, spot }) => {
    const look = { ...f.look };
    if (f.id === "oliwia" && spot.where === "park") { look.color = "#5a6b4a"; delete look.waistShirt; }
    if (f.id === "maja" && S.day % 2 === 0) look.hairStyle = "bun";
    const ch = CHARACTERS[f.id];
    drawSprite(ctx, spot.x, spot.y, 1.04,
      { ...ch, hair: look.hair, hairStyle: look.hairStyle, skin: look.skin },
      null, t / 520 + spot.x, false,
      { colors:[look.color, look.pants, look.shoes], shorts:look.shorts,
        widePants:["basia","maja"].includes(f.id), waistShirt:look.waistShirt,
        sleeveColor:look.sleeveColor, camoTop: look.color === "#5a6b4a",
        bareArms: f.id === "julia", dance: (t / 1000 + spot.x) % 9 < 1.6 ? 1 : 0 });
    nameTag(ctx, spot.x, spot.y - 66, f.name + " 💃", "#ffc7e3");
    questMarker(spot.x, spot.y - 96, t,
      (f.id === "julia" && !S.quests.julia) ||
      ((f.id === "basia" || f.id === "oliwia") && !S.quests.friends && !S.met[f.id]));
  });
  const spot = piotrekSpot();
  if (spot) {
    const inSuit = spot.where === "artia";
    drawSprite(ctx, spot.x, spot.y, 1.08, CHARACTERS.piotrek, null, t / 500, false,
      { colors: inSuit ? ["#23232e","#23232e","#1a1a1a"] : ["#2e3a4a","#3a3a52","#ffffff"],
        suit: inSuit });
    nameTag(ctx, spot.x, spot.y - 68, "Piotrek 💛", "#ffd166");
    questMarker(spot.x, spot.y - 98, t, !S.quests.piotrek);
  }
  /* Nadia */
  drawNadia(ctx, S.player.x, S.player.y, 1.08, S.look, walkPhase, moving);
  nameTag(ctx, S.player.x, S.player.y - 74, "Nadia ✨", "#ffb3d9");
  ctx.restore();
  /* cykl dnia i nocy */
  const h = S.minutes / 60;
  let dark = 0;
  if (h > 18.5) dark = clamp((h - 18.5) / 4, 0, 0.45);
  else if (h < 6.5) dark = clamp((6.5 - h) / 4, 0, 0.45);
  if (dark > 0) { ctx.fillStyle = `rgba(24,14,64,${dark})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (h > 17 && h < 19.5) { ctx.fillStyle = "rgba(255,140,60,.13)"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  drawWeatherFx(t);
  drawMinimap();
}
function questMarker(x, y, t, show) {
  if (!show) return;
  const bobY = Math.sin(t / 260) * 5;
  ctx.fillStyle = "#ffd166"; ctx.font = "900 30px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  ctx.fillText("!", x, y + bobY);
}
function drawWeatherFx(t) {
  const w = S.weather;
  if (w !== 2 && w !== 3 && season() !== "❄️ zima") {
    /* płatki / liście / pyłki */
    ctx.fillStyle = season() === "🍂 jesień" ? "rgba(210,130,50,.75)" : "rgba(255,183,217,.7)";
    for (let i = 0; i < 26; i++) {
      const x = (i * 173 + t / 22) % (canvas.width + 40) - 20;
      const y = (i * 211 + t / 34) % (canvas.height + 40) - 20;
      ctx.beginPath(); ctx.ellipse(x, y, 5, 3, t / 500 + i, 0, 7); ctx.fill();
    }
    return;
  }
  if (w === 2) {   // deszcz
    ctx.strokeStyle = "rgba(160,200,255,.65)"; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 137 + t / 3.2) % (canvas.width + 60) - 30;
      const y = (i * 191 + t / 1.7) % (canvas.height + 60) - 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 20); ctx.stroke();
    }
    ctx.fillStyle = "rgba(70,90,140,.14)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {         // śnieg
    ctx.fillStyle = "rgba(255,255,255,.92)";
    for (let i = 0; i < 80; i++) {
      const x = (i * 149 + Math.sin(t / 700 + i) * 34 + t / 26) % (canvas.width + 40) - 20;
      const y = (i * 181 + t / 7) % (canvas.height + 40) - 20;
      ctx.beginPath(); ctx.arc(x, y, 2.6 + (i % 3), 0, 7); ctx.fill();
    }
  }
}
function drawMinimap() {
  const mm = $("minimap"); if (!mm || S.interior) { if (mm) mm.style.display = S.interior ? "none" : ""; return; }
  mm.style.display = "";
  const m = mm.getContext("2d"), sx = mm.width / WORLD.w, sy = mm.height / WORLD.h;
  m.clearRect(0, 0, mm.width, mm.height);
  m.fillStyle = "#4c7a44"; m.fillRect(0, 0, mm.width, mm.height);
  m.fillStyle = "#3a8ac2"; m.fillRect(RIVER.x * sx, 0, RIVER.w * sx, mm.height);
  m.fillStyle = "#69a856";
  [PARK, PARK2].forEach(p => m.fillRect(p.x * sx, p.y * sy, p.w * sx, p.h * sy));
  m.fillStyle = "#4b4b5e";
  ROADS.forEach(r => m.fillRect(r.x * sx, r.y * sy, Math.max(2, r.w * sx), Math.max(2, r.h * sy)));
  BUILDINGS.forEach(b => {
    m.fillStyle = b.roof;
    m.fillRect(b.x * sx, b.y * sy, Math.max(4, b.w * sx), Math.max(4, b.h * sy));
  });
  activeFriends().forEach(({ spot }) => {
    m.fillStyle = "#ff7aa2"; m.beginPath(); m.arc(spot.x * sx, spot.y * sy, 3.4, 0, 7); m.fill();
  });
  const spot = piotrekSpot();
  if (spot) { m.fillStyle = "#ffd166"; m.beginPath(); m.arc(spot.x * sx, spot.y * sy, 4, 0, 7); m.fill(); }
  collectibles.forEach(c => {
    if (c.taken) return;
    m.fillStyle = c.kind === "heart" ? "#ff4fa3" : "#ffd166";
    m.fillRect(c.x * sx - 1.5, c.y * sy - 1.5, 3, 3);
  });
  m.fillStyle = "#ffffff"; m.strokeStyle = "#d81b74"; m.lineWidth = 2;
  m.beginPath(); m.arc(S.player.x * sx, S.player.y * sy, 5, 0, 7); m.fill(); m.stroke();
}
function drawInterior(t) {
  const it = INTERIORS[S.interior];
  const scale = Math.min(canvas.width / it.w, canvas.height / it.h);
  const ox = (canvas.width - it.w * scale) / 2, oy = (canvas.height - it.h * scale) / 2;
  ctx.fillStyle = "#1b1030"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);
  ctx.fillStyle = it.floor; roundRect(ctx, 30, 30, it.w - 60, it.h - 60, 26); ctx.fill();
  ctx.strokeStyle = it.wall; ctx.lineWidth = 22;
  roundRect(ctx, 30, 30, it.w - 60, it.h - 60, 26); ctx.stroke();
  /* deski / płytki */
  ctx.strokeStyle = "rgba(0,0,0,.07)"; ctx.lineWidth = 2;
  for (let x = 90; x < it.w - 60; x += 90) { ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x, it.h - 42); ctx.stroke(); }
  /* okna */
  for (let i = 0; i < 4; i++) {
    const wx = 150 + i * ((it.w - 300) / 3);
    ctx.fillStyle = S.minutes / 60 > 18 ? "#2a2a5e" : "#bfe6ff";
    roundRect(ctx, wx - 55, 44, 110, 74, 10); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(wx, 44); ctx.lineTo(wx, 118); ctx.stroke();
  }
  ctx.fillStyle = "#3a2a4a"; ctx.font = "bold 26px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
  ctx.fillText(it.name, it.w / 2, 150);
  /* obiekty */
  it.objects.forEach(o => {
    ctx.fillStyle = "rgba(0,0,0,.16)"; roundRect(ctx, o.x + 6, o.y + 9, o.w, o.h, 16); ctx.fill();
    ctx.fillStyle = o.color; roundRect(ctx, o.x, o.y, o.w, o.h, 16); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.24)"; roundRect(ctx, o.x, o.y, o.w, 34, 16); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 19px 'Segoe UI',sans-serif";
    ctx.fillText(o.label, o.x + o.w/2, o.y + o.h/2 + 7);
    if (o.action === "makeup") {   // lustro z lampkami
      ctx.fillStyle = "#e8f4ff"; roundRect(ctx, o.x + o.w/2 - 42, o.y + 16, 84, 62, 12); ctx.fill();
      ctx.fillStyle = "#ffd98a";
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(o.x + o.w/2 - 52 + i * 21, o.y + 12, 5, 0, 7); ctx.fill(); }
    }
    if (o.action === "classMenu") {   // lustro sali + parkiet
      ctx.fillStyle = "rgba(232,244,255,.85)"; roundRect(ctx, o.x + 26, o.y + 18, o.w - 52, 74, 12); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3;
      for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(o.x + i * o.w/6, o.y + 110); ctx.lineTo(o.x + i * o.w/6, o.y + o.h - 16); ctx.stroke(); }
    }
  });
  /* kupione meble w domu */
  if (S.interior === "home") {
    const furn = { lampa:["💡",1080,640], sofa:["🛋️",180,680], roslina:["🪴",1080,300],
      plakat:["🖼️",620,300], drapak:["🐾",420,680], mata:["🧘",760,680] };
    Object.entries(furn).forEach(([id, [icon, x, y]]) => {
      if (!S.unlocked.includes(id)) return;
      ctx.font = "44px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
      ctx.fillText(icon, x, y);
    });
    /* kot */
    const catX = 680 + Math.sin(t / 1600) * 90, catY = 430 + Math.cos(t / 2100) * 36;
    drawCat(ctx, catX, catY, t);
    nameTag(ctx, catX, catY - 44, S.cat.name + " 🐱", "#ffd166");
  }
  /* wyjście */
  ctx.fillStyle = "#3a2a4a"; roundRect(ctx, it.exit[0] - 42, it.exit[1] - 16, 84, 52, 10); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 16px 'Segoe UI',sans-serif";
  ctx.fillText("🚪 wyjście", it.exit[0], it.exit[1] + 16);
  /* Nadia */
  drawNadia(ctx, S.player.x, S.player.y, 1.08, S.look, walkPhase, moving);
  nameTag(ctx, S.player.x, S.player.y - 74, "Nadia ✨", "#ffb3d9");
  ctx.restore();
  drawMinimap();
}
function drawCat(ctx, x, y, t) {
  const wag = Math.sin(t / 300) * 0.5;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 18, 24, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#e8913a"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-20, 6);
  ctx.quadraticCurveTo(-38, -6 + wag * 12, -34, -24 + wag * 16); ctx.stroke();
  ctx.fillStyle = "#f2a54a";
  ctx.beginPath(); ctx.ellipse(0, 4, 27, 16, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -8, 14, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -18); ctx.lineTo(17, -30); ctx.lineTo(24, -20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -20); ctx.lineTo(33, -30); ctx.lineTo(35, -17); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d97f2e";
  [-12, -2, 8].forEach(dx => { ctx.fillRect(dx, -10, 5, 22); });
  ctx.fillStyle = "#26202e";
  ctx.beginPath(); ctx.arc(20, -9, 2.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(30, -9, 2.2, 0, 7); ctx.fill();
  ctx.fillStyle = "#ff7aa2"; ctx.beginPath(); ctx.arc(25, -4, 2.4, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(38,32,46,.6)"; ctx.lineWidth = 1.4;
  [-1,1].forEach(s => { ctx.beginPath(); ctx.moveTo(25 + s * 4, -4); ctx.lineTo(25 + s * 15, -6); ctx.stroke(); });
  ctx.restore();
}

/* ================= ruch i kolizje ================= */
function collides(x, y) {
  if (S.interior) {
    const it = INTERIORS[S.interior];
    if (x < 70 || y < 110 || x > it.w - 70 || y > it.h - 50) return true;
    return it.objects.some(o => x > o.x - 12 && x < o.x + o.w + 12 && y > o.y + 18 && y < o.y + o.h + 14);
  }
  if (x < 40 || y < 60 || x > RIVER.x - 24 || y > WORLD.h - 30) return true;
  if (BUILDINGS.some(b => x > b.x - 14 && x < b.x + b.w + 14 && y > b.y + 26 && y < b.y + b.h + 16)) return true;
  return DECOR_BUILDINGS.some(b => x > b.x - 10 && x < b.x + b.w + 10 && y > b.y + 20 && y < b.y + b.h + 12);
}
function updatePlayer(dt) {
  let dx = 0, dy = 0;
  if (keys["a"] || keys["arrowleft"] || touchDir.left) dx -= 1;
  if (keys["d"] || keys["arrowright"] || touchDir.right) dx += 1;
  if (keys["w"] || keys["arrowup"] || touchDir.up) dy -= 1;
  if (keys["s"] || keys["arrowdown"] || touchDir.down) dy += 1;
  moving = !!(dx || dy);
  if (dancing > 0) dancing -= dt;
  if (!moving) return;
  const len = Math.hypot(dx, dy); dx /= len; dy /= len;
  if (dx) facing = dx > 0 ? 1 : -1;
  const bike = S.unlocked.includes("rower") && !S.interior;
  const speed = (keys["shift"] ? (bike ? 520 : 345) : 222) * (S.needs.energy <= 0 ? 0.55 : 1);
  const nx = S.player.x + dx * speed * dt, ny = S.player.y + dy * speed * dt;
  if (!collides(nx, S.player.y)) S.player.x = nx;
  if (!collides(S.player.x, ny)) S.player.y = ny;
  walkPhase += dt * (keys["shift"] ? 13 : 9);
  need("energy", -dt * 0.32);
  /* zbieranie nut i serc */
  if (!S.interior) collectibles.forEach(c => {
    if (c.taken) return;
    if (Math.hypot(c.x - S.player.x, c.y - S.player.y) < 52) {
      c.taken = true;
      if (c.kind === "heart") { S.stats.hearts++; need("mood", 6); toast("♥ serce zebrane. miło, co?"); }
      else { S.stats.notes++; need("energy", 4); toast("♪ nuta zebrana. rytm miasta gra dalej"); }
      sfx("coin"); gainXP(4);
      if (S.stats.notes + S.stats.hearts >= 50) unlockAch("notes50");
      if ((S.stats.notes + S.stats.hearts) - dailyNotesStart >= 5) completeQuest("notes");
      updateHUD();
    }
  });
}
function updateNPCs(dt, t) {
  npcs.forEach(n => {
    n.phase += dt * 6; n.wait -= dt;
    const d = Math.hypot(n.tx - n.x, n.ty - n.y);
    if (d < 8) {
      if (n.wait <= 0) {
        n.tx = rand(n.home[0], n.home[1]); n.ty = rand(n.home[2], n.home[3]);
        n.wait = rand(1, 4);
      }
    } else { n.x += (n.tx - n.x) / d * 62 * dt; n.y += (n.ty - n.y) / d * 62 * dt; }
  });
  const walker = adults[2];
  const d = Math.hypot(walker.tx - walker.x, walker.ty - walker.y);
  if (d < 10) walker.tx = walker.tx > 1000 ? 300 : 2000;
  else { walker.x += (walker.tx - walker.x) / d * 55 * dt; walker.phase += dt * 6; }
  adults.forEach(a => a.phase += dt * 3);
  cars.forEach(car => {
    car.pos += car.speed * dt;
    const max = car.horiz ? WORLD.w + 120 : WORLD.h + 120;
    if (car.pos > max) car.pos = -120;
    if (car.pos < -140) car.pos = max - 20;
  });
}

/* ================= interakcje ================= */
function nearestInteraction() {
  const p = S.player;
  const cands = [];
  if (S.interior) {
    const it = INTERIORS[S.interior];
    it.objects.forEach(o => cands.push({ x:o.x + o.w/2, y:o.y + o.h + 26, id:"object",
      object:o, label:o.label }));
    cands.push({ x:it.exit[0], y:it.exit[1], id:"exit", label:"wyjdź na zewnątrz" });
  } else {
    BUILDINGS.forEach(b => cands.push({ x:b.door[0], y:b.door[1] + 26, id:"building", building:b,
      label: b.interior ? "wejdź: " + b.label : b.id === "metro" || b.id === "dworzec"
        ? "metro — szybki przejazd" : "zajrzyj: " + b.label }));
    BENCHES.forEach(([x, y]) => cands.push({ x, y, id:"bench", label:"usiądź i odpocznij chwilę" }));
    const spot = piotrekSpot();
    if (spot) cands.push({ x:spot.x, y:spot.y, id:"piotrek", label:"pogadaj z Piotrkiem" });
    activeFriends().forEach(({ f, spot }) => cands.push({ x:spot.x, y:spot.y,
      id:"friend", friend:f, label:"pogadaj z " + f.name + " (" + f.role + ")" }));
    npcs.forEach(n => cands.push({ x:n.x, y:n.y, id:"kid", npc:n, label:"pogadaj z " + n.name }));
    adults.forEach(a => cands.push({ x:a.x, y:a.y, id:"adult", npc:a, label:"pogadaj: " + a.name }));
    if (p.x > RIVER.x - 260) cands.push({ x:p.x, y:p.y, id:"bulwary", label:"spacer bulwarami nad Wisłą" });
  }
  let best = null, bestD = 118;
  cands.forEach(c => {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < bestD) { bestD = d; best = c; }
  });
  return best;
}
let currentInteraction = null;
function anyPanelOpen() {
  return ["questPanel","makeupPanel","shopPanel","actionPanel","dialogBox","rhythmPanel",
          "phonePanel","helpPanel","clientPanel"].some(id => !$(id).hidden);
}
function openPanel(id) { $(id).hidden = false; paused = true; }
function closePanel(id) { $(id).hidden = true; paused = anyPanelOpen(); saveGame(true); }
document.querySelectorAll("[data-close]").forEach(btn =>
  btn.addEventListener("click", () => closePanel(btn.dataset.close)));

/* dialogi z portretami i wyborami */
let dialogQueue = [], dialogDone = null, dialogChoices = null;
function whoOf(name) {
  return { Nadia:"nadia", Piotrek:"piotrek", Julia:"julia", Basia:"basia",
           Oliwia:"oliwia", Maja:"maja" }[name] || "nadia";
}
function startDialog(lines, onDone, choices) {
  dialogQueue = lines.slice(); dialogDone = onDone || null; dialogChoices = choices || null;
  openPanel("dialogBox"); nextDialogLine();
}
function nextDialogLine() {
  const choicesBox = $("dialogChoices"); choicesBox.innerHTML = "";
  if (!dialogQueue.length) {
    if (dialogChoices && dialogChoices.length) {
      $("dialogNext").hidden = true;
      dialogChoices.forEach(ch => {
        const b = document.createElement("button");
        b.textContent = ch.label;
        b.addEventListener("click", () => {
          dialogChoices = null; $("dialogNext").hidden = false;
          closePanel("dialogBox");
          if (ch.fn) ch.fn();
          if (dialogDone) { const f = dialogDone; dialogDone = null; f(); }
        });
        choicesBox.appendChild(b);
      });
      return;
    }
    closePanel("dialogBox");
    if (dialogDone) { const f = dialogDone; dialogDone = null; f(); }
    return;
  }
  const [name, text] = dialogQueue.shift();
  $("dialogName").textContent = name;
  $("dialogName").style.color = name === "Piotrek" ? "#ffd166" : name === "Nadia" ? "#ffb3d9"
    : ["Julia","Basia","Oliwia","Maja"].includes(name) ? "#ffc7e3" : "#cdb8e8";
  $("dialogText").textContent = text;
  $("dialogNext").hidden = false;
  $("dialogNext").textContent = dialogQueue.length ? "dalej ▸" : (dialogChoices ? "wybierz ▸" : "koniec ✓");
  const pc = $("dialogPortrait");
  drawPortrait(pc.getContext("2d"), whoOf(name), pc.width, pc.height, S.look);
}
$("dialogNext").addEventListener("click", nextDialogLine);

function giftChoice(id, name) {
  if (S.gifts <= 0) return null;
  return { label:`🎁 daj prezent (${name} się ucieszy)`, fn:() => {
    S.gifts--; friendUp(id, 12); S.stats.giftsGiven++;
    toast(`🎁 prezent dany. ${name.toLowerCase()} aż się uśmiecha, serio`);
    sfx("ach"); updateHUD(); saveGame(true);
  } };
}
function talkToPiotrek() {
  const spot = piotrekSpot(); if (!spot) return;
  S.stats.talks++;
  const lines = pick(PIOTREK_DIALOGS[spot.where]).slice();
  if (S.needs.mood < 35) lines.push(["Piotrek","ej. widzę że dziś gorzej. chodź, kawa i pogadamy. nie musisz udawać"],
    ["Nadia","dzięki. serio. czasem tylko ty to zauważasz"]);
  if (S.story.showIn <= 2 && !S.story.freeMode) lines.push(
    ["Nadia","pokaz już za chwilę. stresuję się, nie będę ściemniać"],
    ["Piotrek","będę na widowni. jak zapomnisz kroku, patrz na mnie i tańcz dalej"]);
  const choices = [
    { label:"☕ kawa razem (15 zł)", fn:() => {
        if (S.money >= 15) { S.money -= 15; S.stats.coffees++; need("energy", 22); need("mood", 14);
          friendUp("piotrek", 6); toast("☕ kawa z Piotrkiem. od razu lepiej, co?"); }
        else toast("ej, brak kasy na kawę. wstyd trochę");
        updateHUD(); } },
    { label:"🚶 spacer i rozmowa", fn:() => {
        S.minutes += 40; S.stats.walks++; need("mood", 16); need("fitness", 5);
        friendUp("piotrek", 7); toast("🚶 spacer zaliczony. głowa lżejsza");
        if (spot.where === "bulwary") completeQuest("walk");
        updateHUD(); } },
    { label:"💃 pokaż mu nowy krok", fn:() => {
        dancing = 2.4; gainSkill("dance", 1.5); friendUp("piotrek", 4); need("mood", 10);
        toast("💃 pokazałaś krok. Piotrek klaszcze jak na pokazie"); } },
  ];
  const g = giftChoice("piotrek", "Piotrek"); if (g) choices.push(g);
  startDialog(lines, () => { friendUp("piotrek", 3); completeQuest("piotrek"); }, choices);
}
function talkToFriend(f) {
  S.stats.talks++;
  const choices = [
    { label:"💃 bitwa taneczna z " + f.name, fn:() => startRhythm({ mode:"battle", friend:f }) },
    { label:"☕ kawa i plotki (12 zł)", fn:() => {
        if (S.money >= 12) { S.money -= 12; need("mood", 14); need("social", 16);
          friendUp(f.id, 6); toast("☕ plotki z " + f.name + ". ekipa to ekipa"); }
        else toast("brak kasy. no nie wierzę");
        updateHUD(); } },
    { label:"🤝 poproś o wsparcie przed pokazem", fn:() => {
        need("mood", 12); friendUp(f.id, 4);
        toast("🤝 " + f.name + " mówi: dasz radę. i chyba ma rację"); } },
  ];
  const g = giftChoice(f.id, f.name); if (g) choices.push(g);
  startDialog(pick(f.dialogs), () => {
    friendUp(f.id, 3);
    if (f.id === "julia") completeQuest("julia");
    if (f.id === "basia" || f.id === "oliwia") {
      S.met[f.id] = true;
      if (S.met.basia && S.met.oliwia) completeQuest("friends");
      else toast("💃 " + f.name + " zaliczona. została jeszcze " +
        (f.id === "basia" ? "Oliwia (park rano / Artia po południu)" : "Basia (kawiarnia w południe)"));
      saveGame(true);
    }
  }, choices);
}
function interact() {
  if (!currentInteraction || anyPanelOpen()) return;
  const it = currentInteraction;
  if (it.id === "building") {
    const b = it.building;
    if (b.interior) enterInterior(b.interior);
    else if (b.id === "metro" || b.id === "dworzec") openAction("metro");
    else startDialog([["Nadia", pick(["ładnie tu. ale dziś nie wchodzę, mam plan",
      "ej, może innym razem. teraz lecę dalej", "fajne miejsce na zdjęcia, nie powiem"]) ]]);
  }
  else if (it.id === "exit") exitInterior();
  else if (it.id === "object") doObjectAction(it.object.action);
  else if (it.id === "bench") {
    need("energy", 16); need("mood", 10); S.minutes += 30;
    toast("🌳 chwila oddechu. +energia, +nastrój. było trzeba");
    completeQuest("relax"); updateHUD();
  }
  else if (it.id === "bulwary") {
    S.minutes += 35; S.stats.walks++; need("mood", 18); need("fitness", 6); need("energy", -6);
    toast("🌊 spacer bulwarami. Wisła, wiatr i spokój. polecam");
    completeQuest("walk"); completeQuest("relax"); updateHUD(); saveGame(true);
  }
  else if (it.id === "piotrek") talkToPiotrek();
  else if (it.id === "friend") talkToFriend(it.friend);
  else if (it.id === "kid") startDialog([[it.npc.name, pick(KID_LINES)],
    ["Nadia", pick(NADIA_KID_REPLIES)]]);
  else if (it.id === "adult") startDialog([[it.npc.name,
    ADULT_LINES[it.npc.name] || "dzień dobry"],
    ["Nadia", pick(["dzień dobry. miłego dnia", "hej. lecę na zajęcia, trzymaj kciuki"]) ]]);
}

/* ================= akcje / symulator życia ================= */
function actionMenu(title, text, buttons) {
  $("actionTitle").textContent = title;
  $("actionText").textContent = text;
  const box = $("actionButtons"); box.innerHTML = "";
  buttons.forEach(([label, fn, secondary]) => {
    const b = document.createElement("button");
    b.className = "big-btn" + (secondary ? " secondary" : "");
    b.textContent = label;
    b.addEventListener("click", () => { sfx("click"); fn(); });
    box.appendChild(b);
  });
  openPanel("actionPanel");
}
function spend(minutes, energyCost = 0) {
  S.minutes += minutes;
  if (energyCost) need("energy", -energyCost);
  updateHUD();
}
function openAction(kind) {
  if (kind === "metro") {
    actionMenu("🚇 metro", "bilet 5 zł. dokąd jedziemy, gwiazdo?",
      METRO_STATIONS.map(st => [`🚇 ${st.name} (5 zł)`, () => metroRide(st.x, st.y), true]));
  }
}
function metroRide(x, y) {
  if (S.money < 5) { toast("ej, brak kasy na bilet. serio?"); return; }
  S.money -= 5; S.minutes += 15; S.player.x = x; S.player.y = y; S.interior = null;
  toast("🚇 dojechałaś. szybko i bez korków");
  updateHUD(); closePanel("actionPanel"); saveGame(true);
}
function doObjectAction(action) {
  if (action === "makeup") { openMakeup(); return; }
  if (action === "shop" || action === "shopHome") { renderShop(action === "shopHome"); openPanel("shopPanel"); return; }
  if (action === "client") { startClient(); return; }
  if (action === "sleep") {
    actionMenu("🛏️ łóżko", "spać czy jeszcze chwilę poscrollować telefon?",
      [["😴 śpię (nowy dzień)", () => { closePanel("actionPanel"); sleep(); }],
       ["📱 jeszcze telefon", () => { closePanel("actionPanel"); openPhone("msgs"); }, true],
       ["🌙 drzemka 1h (+30 ⚡)", () => { spend(60); need("energy", 30);
          toast("drzemka zaliczona. trochę lepiej"); closePanel("actionPanel"); }, true]]);
    return;
  }
  if (action === "cook") {
    const canCook = S.fridgeDays > 0;
    actionMenu("🍳 kuchnia", canCook
      ? `lodówka pełna jeszcze ${S.fridgeDays} dni. co gotujemy?`
      : "lodówka pusta. kup zakupy spożywcze w sklepie albo zjedz na mieście",
      [["🍳 śniadanie mistrzyni (jajka, tost, kawa)", () => {
          if (!canCook) { toast("nie ma z czego. zakupy, nadia, zakupy"); return; }
          spend(35); need("hunger", 45); need("mood", 12); need("energy", 10);
          toast("🍳 śniadanie zjedzone. od razu człowiek");
          completeQuest("breakfast"); closePanel("actionPanel"); saveGame(true); }],
       ["🥗 lekki obiad", () => {
          if (!canCook) { toast("pusto w lodówce. no nie wierzę"); return; }
          spend(50); need("hunger", 60); need("fitness", 4); need("mood", 8);
          toast("🥗 obiad ogarnięty. zdrowo i smacznie");
          closePanel("actionPanel"); saveGame(true); }, true],
       ["🍵 herbata i chwila dla siebie", () => {
          spend(20); need("energy", 12); need("mood", 10);
          toast("🍵 herbata. cisza. reset głowy");
          closePanel("actionPanel"); }, true]]);
    return;
  }
  if (action === "shower") {
    spend(25); need("hygiene", 70); need("mood", 12); need("energy", 8);
    toast("🚿 prysznic zaliczony. pachniesz jak gwiazda");
    completeQuest("shower"); updateHUD(); saveGame(true); return;
  }
  if (action === "relaxHome") {
    const sofa = S.unlocked.includes("sofa");
    actionMenu("🛋️ salon", "relaks. zasłużyłaś, serio",
      [["📺 serial i koc", () => { spend(60); need("mood", sofa ? 36 : 20); need("energy", 10);
          toast("📺 odcinek obejrzany. głowa odpoczęła"); closePanel("actionPanel"); }],
       ["🎵 tańcz dla siebie w salonie", () => { spend(30, 8); dancing = 3;
          gainSkill("dance", 2); need("mood", 18); need("fitness", 5);
          toast("🎵 domowy występ. kot jest widownią"); closePanel("actionPanel"); }, true],
       ["📱 social media / post z lookiem", () => { closePanel("actionPanel"); openPhone("social"); }, true]]);
    return;
  }
  if (action === "cat") {
    actionMenu(`🐱 ${S.cat.name}`, `kot patrzy na ciebie. głód ${Math.round(S.cat.hunger)}/100, szczęście ${Math.round(S.cat.happy)}/100`,
      [["🍗 nakarm kota", () => { spend(10); S.cat.hunger = clamp(S.cat.hunger + 55, 0, 100);
          S.cat.happy = clamp(S.cat.happy + 12, 0, 100); sfx("meow");
          toast("🐱 kot najedzony i mruczy. tak ma być"); closePanel("actionPanel"); saveGame(true); }],
       ["🧶 pobaw się z kotem", () => { spend(25); S.stats.catPlays++;
          S.cat.happy = clamp(S.cat.happy + (S.unlocked.includes("zabawka-kota") ? 30 : 20), 0, 100);
          need("mood", 16); sfx("meow");
          toast("🧶 zabawa zaliczona. kot szaleje, ty też");
          completeQuest("cat"); closePanel("actionPanel"); saveGame(true);
          if (S.cat.happy >= 95) unlockAch("catHappy"); }],
       ["🤲 głaskanie i mruczenie", () => { spend(15); S.cat.happy = clamp(S.cat.happy + 14, 0, 100);
          need("mood", 14); need("social", 8); sfx("meow");
          toast("🤲 mruczenie działa lepiej niż terapia");
          completeQuest("cat"); closePanel("actionPanel"); }, true]]);
    return;
  }
  if (action === "clean") {
    spend(45, 8); S.homeClean = 100; need("mood", 12); need("hygiene", 10);
    toast("🧹 posprzątane. aż miło wejść, co?");
    completeQuest("clean"); updateHUD(); saveGame(true); return;
  }
  if (action === "plants") {
    spend(15); S.plantHealth = 100; need("mood", 10);
    toast("🪴 rośliny podlane. zielono i spokojnie");
    updateHUD(); saveGame(true); return;
  }
  if (action === "classMenu") {
    const groups = [
      ["🧒 maluchy 6–8 lat (łatwy)", "easy"], ["🕺 grupa 9–12 lat (średni)", "normal"],
      ["🔥 zaawansowani (trudny)", "hard"], ["🎭 próba pokazowa (bardzo trudny)", "expert"],
    ];
    actionMenu("💃 zajęcia w Artii",
      `grafik na dziś ogarnięty przez Julię. reputacja ${Math.round(S.reputation)}/100, ranga: ${careerRank()}. wybierz grupę`,
      groups.map(([label, diff], i) => [label, () => {
        closePanel("actionPanel"); startRhythm({ mode:"class", difficulty:diff });
      }, i > 0]));
    return;
  }
  if (action === "rehearse") {
    if (S.needs.energy < 15) { toast("za mało energii. odpocznij, serio"); return; }
    spend(60, 15); gainSkill("dance", 4); need("fitness", 6); need("mood", 8);
    S.reputation = clamp(S.reputation + 2, 0, 100);
    toast("🎤 próba do pokazu zaliczona. układ siedzi coraz lepiej");
    completeQuest("showprep"); gainXP(20); updateHUD(); saveGame(true); return;
  }
  if (action === "workshop") {
    const canWorkshop = S.stats.classes >= 8 || S.reputation >= 50;
    actionMenu("🏆 warsztaty i konkursy",
      canWorkshop ? "masz już markę. czas na własne warsztaty albo konkurs"
                  : "jeszcze trochę zajęć i reputacji, a otworzysz własne warsztaty",
      [["🎤 własne warsztaty (wymaga 8 zajęć lub reputacji 50)", () => {
          if (!canWorkshop) { toast("jeszcze nie. najpierw zbuduj markę"); return; }
          closePanel("actionPanel"); startRhythm({ mode:"workshop", difficulty:"hard" }); }],
       ["🏆 konkurs taneczny (wpisowe 40 zł, nagroda do 300 zł)", () => {
          if (S.money < 40) { toast("brak kasy na wpisowe. no nie wierzę"); return; }
          S.money -= 40; S.stats.contests++; closePanel("actionPanel");
          startRhythm({ mode:"contest", difficulty:"expert" }); }, true],
       ["🤝 sponsor (reputacja 60+ i 2000 obserwujących)", () => {
          if (S.sponsor) { toast("sponsor już jest. kasa leci co tydzień"); return; }
          if (S.reputation >= 60 && S.followers >= 2000) {
            S.sponsor = true; S.money += 200; unlockAch("sponsor");
            toast("🤝 masz sponsora. +200 zł na start, dalej co tydzień");
          } else toast(`jeszcze nie. reputacja ${Math.round(S.reputation)}/60, obserwujący ${S.followers}/2000`);
          closePanel("actionPanel"); updateHUD(); saveGame(true); }, true]]);
    return;
  }
  if (action === "train" || action === "yoga") {
    const yoga = action === "yoga";
    if (S.needs.energy < 12) { toast("za mało energii na trening. kawa albo sen"); return; }
    spend(50, 14);
    gainSkill("fitness", yoga ? 2.5 : 4); gainSkill("dance", yoga ? 2 : 1);
    need("fitness", 18); need("mood", 10); need("hunger", -12); need("hygiene", -14);
    S.stats.trainings++;
    toast(yoga ? "🧘 rozciąganie zaliczone. ciało dziękuje" : "💪 trening zaliczony. kondycja rośnie");
    completeQuest("train"); completeQuest("showprep"); gainXP(16);
    updateHUD(); saveGame(true); return;
  }
  if (action === "cafeMenu" || action === "bakery") {
    const coffeePrice = S.unlocked.includes("kawa-na-wynos") ? 8 : 15;
    actionMenu(action === "bakery" ? "🥐 piekarnia" : "☕ menu",
      "co bierzemy? nie żałuj sobie",
      [[`☕ kawa (${coffeePrice} zł)`, () => buyFood(coffeePrice, { energy:25, mood:10 }, "☕ kawa wypita. od razu lepiej")],
       ["🍰 ciasto dnia (20 zł)", () => buyFood(20, { energy:18, hunger:30, mood:16 }, "🍰 pyszne. zero wyrzutów"), true],
       ["🥐 śniadanie na mieście (28 zł)", () => buyFood(28, { hunger:55, energy:14, mood:12 }, "🥐 śniadanie jak królowa"), true],
       ["🥗 zdrowy lunch (34 zł)", () => buyFood(34, { hunger:65, fitness:6, mood:10 }, "🥗 zdrowo i konkretnie"), true]]);
    return;
  }
  if (action === "cafeSit") {
    spend(40); need("mood", 18); need("energy", 10); need("social", 8);
    toast("🪑 chwila przy oknie. ludzie, kawa, spokój");
    completeQuest("relax"); updateHUD(); saveGame(true); return;
  }
  if (action === "socialWork") { openPhone("social"); return; }
  if (action === "cinema") {
    if (S.money < 25) { toast("brak kasy na bilet. no nie wierzę"); return; }
    S.money -= 25; spend(110); need("mood", 30); need("social", 10); need("energy", -8);
    toast("🎬 film obejrzany. płakałaś? trochę. warto było");
    completeQuest("relax"); updateHUD(); saveGame(true); return;
  }
  if (action === "galleryArt") {
    spend(45); need("mood", 16); gainSkill("charisma", 2); gainXP(12);
    toast("🖼️ wystawa obejrzana. inspiracja na makijaż i układ");
    updateHUD(); saveGame(true); return;
  }
}
function buyFood(price, effects, msg) {
  if (S.money < price) { toast("za mało kasy. poprowadź zajęcia w Artii"); return; }
  S.money -= price; S.stats.spent += price; spend(20);
  Object.entries(effects).forEach(([k, v]) => need(k, v));
  if (msg.includes("kawa")) S.stats.coffees++;
  toast(msg); completeQuest("relax"); updateHUD(); closePanel("actionPanel"); saveGame(true);
}

/* ================= dzień / noc / wydarzenia ================= */
function spawnCollectibles() {
  collectibles = [];
  for (let i = 0; i < 34; i++) {
    let x, y, tries = 0;
    do { x = rand(120, RIVER.x - 120); y = rand(120, WORLD.h - 120); tries++; }
    while (collides(x, y) && tries < 20);
    collectibles.push({ x, y, kind: i % 3 === 0 ? "heart" : "note", taken:false });
  }
  dailyNotesStart = S.stats.notes + S.stats.hearts;
}
function dailyEvent() {
  const roll = Math.random();
  if (roll < 0.16) { S.money += 30; return "ej, znalazłaś 30 zł w kieszeni kurtki. klasyk"; }
  if (roll < 0.3) { need("mood", -12); return "dzień zaczął się słabo. kawa i ekipa cię uratują, serio"; }
  if (roll < 0.44) { S.followers += irand(20, 80); return "twój ostatni post niesie się po sieci. obserwujący rosną"; }
  if (roll < 0.56) { need("social", -15); return "cisza w telefonie. napisz do kogoś pierwsza, no"; }
  if (roll < 0.68) { S.reputation = clamp(S.reputation + 3, 0, 100);
    return "rodzice dzieciaków chwalą cię w Artii. reputacja rośnie"; }
  if (roll < 0.8) { S.cat.happy = clamp(S.cat.happy - 15, 0, 100);
    return "kot obrażony bez powodu. klasyk. pogłaszcz go"; }
  return null;
}
function sleep() {
  S.day++; S.stats.daysPlayed = S.day;
  S.minutes = 8 * 60;
  S.needs.energy = 100; S.energy = 100;
  need("hunger", -35); need("hygiene", -30); need("social", -18);
  need("mood", (S.homeClean > 60 ? 14 : 4) + (S.unlocked.includes("lampa") ? 6 : 0));
  need("fitness", -6);
  S.quests = {}; S.met = { basia:false, oliwia:false };
  S.interior = null; S.player.x = 335; S.player.y = 500;
  S.weather = irand(0, WEATHERS.length - 1);
  if (S.fridgeDays > 0) S.fridgeDays--;
  S.homeClean = clamp(S.homeClean - 14, 0, 100);
  S.plantHealth = clamp(S.plantHealth - 16, 0, 100);
  S.cat.hunger = clamp(S.cat.hunger - 30, 0, 100);
  S.cat.happy = clamp(S.cat.happy - 10 + (S.unlocked.includes("drapak") ? 6 : 0), 0, 100);
  Object.keys(S.friends).forEach(id => S.friends[id] = clamp(S.friends[id] - 1, 0, 100));
  /* pokaz Artii */
  let showMsg = "";
  if (!S.story.freeMode) {
    S.story.showIn--;
    if (S.story.showIn <= 0) {
      S.story.showIn = 7; S.story.showsDone++;
      showMsg = " 🎭 dziś wielki pokaz Artii. idź na salę i daj czadu";
      setTimeout(() => startDialog([
        ["Julia","nadia. dziś jest ten dzień. wielki pokaz. sala pełna"],
        ["Nadia","stresuję się. nie będę ściemniać"],
        ["Piotrek","będę na widowni. patrz na mnie i tańcz. dasz radę"],
        ["Nadia","dobra. idę. trzymajcie kciuki"],
      ], null, [{ label:"🎭 występ na wielkim pokazie", fn:() =>
        startRhythm({ mode:"show", difficulty:"expert" }) }]), 600);
    }
  }
  /* czynsz i rachunki */
  let billsMsg = "";
  if (S.day >= S.rentDueDay) {
    S.rentDueDay += 7;
    if (S.money >= 220) { S.money -= 220; billsMsg = " czynsz 220 zł zapłacony. boli, ale mieszkanie twoje"; }
    else { S.money = 0; need("mood", -20); billsMsg = " ej, czynsz zjadł ci prawie wszystko. zarabiaj, gwiazdo"; }
  }
  if (S.day >= S.billsDueDay) {
    S.billsDueDay += 14;
    const bills = Math.min(S.money, 90); S.money -= bills;
    billsMsg += ` rachunki -${bills} zł. dorosłość, co?`;
  }
  if (S.sponsor && S.day % 7 === 0) { S.money += 120; billsMsg += " sponsor przelał 120 zł. miło"; }
  const holiday = HOLIDAYS[S.day % 365];
  const ev = dailyEvent();
  spawnCollectibles();
  if (Math.random() < 0.75) setTimeout(pushPhoneMsg, 1400);
  toast(`🌅 dzień ${S.day}, ${weekday()}, ${WEATHERS[S.weather]}.` +
    (holiday ? ` dziś ${holiday}.` : "") + showMsg + billsMsg +
    (ev ? " " + ev : " nowy dzień, nowe zadania. dawaj"), 6400);
  renderQuestTracker(); updateHUD(); saveGame(true);
}

/* ================= studio makijażu ================= */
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
          if (locked) { toast("🔒 to odblokujesz w „Blasku”. warto, serio"); return; }
          S.look[opt.key] = value; renderMakeupOptions(); drawPreview(); sfx("click");
        });
        wrap.appendChild(b);
      });
      group.appendChild(wrap);
    }
    box.appendChild(group);
  });
  renderSavedLooks();
  updateLookScore();
}
function renderSavedLooks() {
  const box = $("savedLooks"); if (!box) return;
  box.innerHTML = S.savedLooks.length ? "<b class='tiny'>twoje looki:</b>" : "";
  S.savedLooks.forEach((entry, i) => {
    const b = document.createElement("button");
    b.textContent = "💄 " + entry.name;
    b.addEventListener("click", () => {
      S.look = { ...DEFAULT_LOOK, ...entry.look };
      renderMakeupOptions(); drawPreview();
      toast("look wczytany. no, wyglądasz");
    });
    box.appendChild(b);
  });
}
function lookScore() {
  let score = 40;
  if (S.look.eyeshadow !== "none") score += 10;
  if (["wing","bold","double"].includes(S.look.eyeliner)) score += 10;
  if (["volume","drama"].includes(S.look.lashes)) score += 9;
  if (S.look.blush !== "none") score += 7;
  if (S.look.accessory !== "none") score += 7;
  if (["stage","stagePink","dress"].includes(S.look.outfit)) score += 9;
  if (S.look.highlighter !== "none") score += 5;
  if (S.look.contour !== "none") score += 3;
  return clamp(score, 0, 100);
}
function updateLookScore() {
  const s = lookScore();
  $("lookScore").textContent = "✨ efekt sceniczny: " + s + "/100 — " +
    (s >= 85 ? "gotowa na wielką scenę, serio" : s >= 65 ? "świetny look na zajęcia" : "naturalnie i świeżo, jak lubisz");
}
function drawPreview() {
  const c = $("previewCanvas");
  drawPortrait(c.getContext("2d"), "nadia", c.width, c.height, S.look);
  const pctx = c.getContext("2d");
  pctx.font = "bold 20px 'Segoe UI',sans-serif"; pctx.textAlign = "center"; pctx.fillStyle = "#ffb3d9";
  pctx.fillText("Nadia ✨", 150, 398);
  updateLookScore();
}
function openMakeup() { renderMakeupOptions(); openPanel("makeupPanel"); drawPreview(); }
$("applyLookBtn").addEventListener("click", () => {
  closePanel("makeupPanel");
  gainSkill("makeup", 1.5); need("mood", 10); need("hygiene", 8);
  completeQuest("makeup"); saveGame(true);
  toast("💄 look gotowy. miasto czeka, gwiazdo");
});
$("randomLookBtn").addEventListener("click", () => {
  LOOK_OPTIONS.forEach(opt => {
    if (opt.type === "range") { S.look[opt.key] = Math.round(rand(25, 100)); return; }
    const available = opt.values.filter(v => !isLocked(v[2]));
    S.look[opt.key] = pick(available)[0];
  });
  renderMakeupOptions(); drawPreview();
  toast("🎲 losowy look. odważnie, nie powiem");
});
$("resetLookBtn").addEventListener("click", () => {
  S.look = { ...DEFAULT_LOOK }; renderMakeupOptions(); drawPreview();
  toast("↺ wróciłaś do swojego klasyka. długie proste włosy i jasnoniebieskie paznokcie");
});
$("saveLookBtn").addEventListener("click", () => {
  const name = "look " + (S.savedLooks.length + 1) + " (dzień " + S.day + ")";
  S.savedLooks.push({ name, look:{...S.look} });
  S.savedLooks = S.savedLooks.slice(-8);
  renderSavedLooks(); saveGame(true);
  toast("💾 look zapisany. przyda się przed pokazem");
});
$("presetLookBtn").addEventListener("click", () => {
  const box = $("savedLooks"); box.innerHTML = "<b class='tiny'>looki inspirowane zdjęciami:</b>";
  LOOK_PRESETS.forEach(p => {
    const b = document.createElement("button");
    b.textContent = p.name;
    b.addEventListener("click", () => {
      S.look = { ...p.look }; renderMakeupOptions(); drawPreview();
      toast("📸 look ze zdjęcia. dokładnie ty");
    });
    box.appendChild(b);
  });
});

/* ================= sklep ================= */
function renderShop(homeOnly) {
  $("shopMoney").textContent = `twoje pieniądze: ${S.money} zł · prezenty w torbie: ${S.gifts} · lodówka: ${S.fridgeDays} dni`;
  const box = $("shopList"); box.innerHTML = "";
  SHOP_ITEMS.filter(item => homeOnly ? ["dom","inne"].includes(item.cat) : true).forEach(item => {
    const repeatable = ["prezent","zakupy"].includes(item.id);
    const owned = !repeatable && S.unlocked.includes(item.id);
    const row = document.createElement("div"); row.className = "shop-row";
    row.innerHTML = `<div><b>${item.name}</b><div class="tiny">${item.desc}</div></div>`;
    const b = document.createElement("button");
    b.textContent = owned ? "kupione ✓" : item.price + " zł";
    b.disabled = owned || S.money < item.price;
    b.addEventListener("click", () => {
      if (S.money < item.price || owned) return;
      S.money -= item.price; S.stats.spent += item.price;
      if (item.id === "prezent") S.gifts++;
      else if (item.id === "zakupy") S.fridgeDays += 3;
      else S.unlocked.push(item.id);
      toast("🛍️ kupione: " + item.name + ". zasłużyłaś");
      sfx("coin");
      if (S.money >= 1000) unlockAch("rich");
      completeQuest("buy"); renderShop(homeOnly); updateHUD(); saveGame(true);
    });
    row.appendChild(b); box.appendChild(row);
  });
}

/* ================= mini-gra: makijaż klientki na czas ================= */
const clientGame = { active:false, target:null, picked:{}, endsAt:0, timer:0 };
const CLIENT_WISHES = [
  { name:"klientka na imprezę", eyeshadow:["#f7a8c4","pudrowy róż"], lipstick:["#e91e63","fuksja"], eyeliner:["wing","jaskółka"] },
  { name:"klientka na sesję zdjęciową", eyeshadow:["#ffd166","złoty brokat"], lipstick:["#c0392b","klasyczna czerwień"], eyeliner:["bold","mocny"] },
  { name:"klientka na co dzień", eyeshadow:["#f7d9c4","naturalny beż"], lipstick:["#e8a0a8","naturalna"], eyeliner:["thin","cienka kreska"] },
  { name:"klientka na występ", eyeshadow:["#b388ff","lawenda"], lipstick:["#ff7aa2","róż"], eyeliner:["wing","jaskółka"] },
  { name:"klientka odważna", eyeshadow:["#5dade2","błękit"], lipstick:["#8e44ad","fiolet"], eyeliner:["color","kolorowy"] },
];
function startClient() {
  if (S.needs.energy < 12) { toast("za mało energii na klientkę. odpocznij"); return; }
  const wish = pick(CLIENT_WISHES);
  clientGame.active = true; clientGame.target = wish; clientGame.picked = {};
  clientGame.endsAt = performance.now() + 45000;
  openPanel("clientPanel");
  renderClient();
  clearInterval(clientGame.timer);
  clientGame.timer = setInterval(() => {
    const left = Math.max(0, Math.ceil((clientGame.endsAt - performance.now()) / 1000));
    const el = $("clientTimer");
    if (el) el.textContent = "⏱️ " + left + " s";
    if (left <= 0) finishClient();
  }, 250);
}
function clientOptions(key) {
  const opt = LOOK_OPTIONS.find(o => o.key === key);
  const correct = clientGame.target[key][0];
  const others = opt.values.filter(v => v[0] !== correct && v[0] !== "none" && !isLocked(v[2]));
  const opts = [opt.values.find(v => v[0] === correct) || [correct, clientGame.target[key][1]],
    ...others.sort(() => Math.random() - 0.5).slice(0, 2)];
  return opts.sort(() => Math.random() - 0.5);
}
function renderClient() {
  const w = clientGame.target;
  const groups = [["eyeshadow","cienie do powiek"],["lipstick","szminka"],["eyeliner","eyeliner"]];
  $("clientContent").innerHTML =
    `<p>💄 <b>${w.name}</b> prosi o: cienie <b>${w.eyeshadow[1]}</b>, szminka <b>${w.lipstick[1]}</b>,
     eyeliner <b>${w.eyeliner[1]}</b>. wybierz dobrze i szybko, klientka się spieszy</p>
     <div id="clientTimer">⏱️ 45 s</div><div id="clientGroups"></div>
     <button class="big-btn" id="clientDone">✨ gotowe, pokaż efekt</button>`;
  const box = $("clientGroups");
  groups.forEach(([key, label]) => {
    const div = document.createElement("div");
    div.innerHTML = `<h3>${label}</h3>`;
    const row = document.createElement("div"); row.className = "client-choices";
    clientOptions(key).forEach(([value, text]) => {
      const b = document.createElement("button");
      b.textContent = text;
      if (clientGame.picked[key] === value) b.classList.add("picked");
      b.addEventListener("click", () => {
        clientGame.picked[key] = value; sfx("click"); renderClient();
      });
      row.appendChild(b);
    });
    div.appendChild(row); box.appendChild(div);
  });
  $("clientDone").addEventListener("click", finishClient);
}
function finishClient() {
  if (!clientGame.active) return;
  clientGame.active = false; clearInterval(clientGame.timer);
  closePanel("clientPanel");
  const w = clientGame.target;
  let score = 0;
  ["eyeshadow","lipstick","eyeliner"].forEach(k => { if (clientGame.picked[k] === w[k][0]) score++; });
  const timeLeft = Math.max(0, (clientGame.endsAt - performance.now()) / 1000);
  const pay = 20 + score * 30 + Math.round(timeLeft * 0.8) + Math.round(S.skills.makeup * 0.4);
  S.money += pay; S.stats.clients++; S.stats.earned += pay;
  need("energy", -12); spend(40);
  gainSkill("makeup", 2 + score); gainXP(14 + score * 6);
  if (S.stats.clients >= 5) unlockAch("clients5");
  toast(score === 3 ? `💄 klientka zachwycona. dokładnie tak chciała. +${pay} zł`
    : score === 2 ? `💄 prawie idealnie, klientka zadowolona. +${pay} zł`
    : score === 1 ? `💄 no... ujdzie. klientka płaci +${pay} zł i ucieka`
    : `💄 ej, to nie ten makijaż. klientka płaci +${pay} zł z litości`, 5200);
  sfx(score >= 2 ? "ach" : "miss");
  completeQuest("client"); updateHUD(); saveGame(true);
}

/* ================= telefon ================= */
let phoneTab = "msgs";
function openPhone(tab) {
  phoneTab = tab || phoneTab;
  document.querySelectorAll(".phone-tabs button").forEach(b =>
    b.classList.toggle("selected", b.dataset.tab === phoneTab));
  renderPhone();
  openPanel("phonePanel");
}
document.querySelectorAll(".phone-tabs button").forEach(b =>
  b.addEventListener("click", () => openPhone(b.dataset.tab)));
function renderPhone() {
  const box = $("phoneContent");
  if (phoneTab === "msgs") {
    if (!S.phoneMsgs.length) {
      box.innerHTML = "<p class='tiny'>cisza. nikt nie pisze. napisz ty pierwsza, no</p>" +
        `<button class="phone-action" id="msgPiotrek">💬 napisz do Piotrka</button>
         <button class="phone-action secondary" id="msgFriend">💬 napisz do ekipy</button>`;
    } else {
      box.innerHTML = S.phoneMsgs.map((m, i) =>
        `<div class="msg-row"><b>${m.from}</b> <span class="tiny">dzień ${m.day}</span><br>` +
        m.msgs.map(x => `💬 ${x}`).join("<br>") +
        (m.replied ? "<div class='tiny'>odpisane ✓</div>"
          : `<div class="replies">
               <button data-reply="${i}" data-kind="warm">odpisz ciepło</button>
               <button data-reply="${i}" data-kind="funny">odpisz żartem</button>
               <button data-reply="${i}" data-kind="meet">umów się</button>
             </div>`) + "</div>").join("") +
        `<button class="phone-action" id="msgPiotrek">💬 napisz do Piotrka</button>
         <button class="phone-action secondary" id="msgFriend">💬 napisz do ekipy</button>`;
    }
    box.querySelectorAll("[data-reply]").forEach(b => b.addEventListener("click", () => {
      const m = S.phoneMsgs[+b.dataset.reply];
      m.replied = true;
      friendUp(m.id, b.dataset.kind === "meet" ? 6 : 4);
      need("social", 14); need("mood", 8);
      toast(b.dataset.kind === "meet" ? "📱 umówione. ekipa się cieszy"
        : b.dataset.kind === "funny" ? "📱 odpisane żartem. poszły śmieszki"
        : "📱 odpisane. od razu cieplej");
      sfx("msg"); renderPhone(); updateHUD(); saveGame(true);
    }));
    const mp = $("msgPiotrek"), mf = $("msgFriend");
    if (mp) mp.addEventListener("click", () => {
      friendUp("piotrek", 4); need("social", 12);
      toast("📱 napisałaś do Piotrka. odpisał od razu, jak zawsze gdy nie śpi");
      setTimeout(pushPhoneMsg, 2500); renderPhone(); saveGame(true);
    });
    if (mf) mf.addEventListener("click", () => {
      ["julia","basia","oliwia","maja"].forEach(id => friendUp(id, 2));
      need("social", 14);
      toast("📱 czat ekipy żyje. sto wiadomości w minutę");
      setTimeout(pushPhoneMsg, 2500); renderPhone(); saveGame(true);
    });
  } else if (phoneTab === "social") {
    box.innerHTML =
      `<p>📸 <b>@szwxnder</b> · ${S.followers} obserwujących · posty: ${S.stats.posts}</p>
       <p class="tiny">efekt sceniczny obecnego looku: ${lookScore()}/100. im lepszy look, tym więcej obserwujących i ofert</p>
       <button class="phone-action" id="postLook">📸 wrzuć post z lookiem</button>
       <button class="phone-action secondary" id="postDance">💃 wrzuć filmik z tańca</button>
       <button class="phone-action secondary" id="postCat">🐱 wrzuć kota (zawsze działa)</button>
       <p class="tiny">sponsor: ${S.sponsor ? "tak, 120 zł co tydzień 🤝" : "jeszcze nie. reputacja 60+ i 2000 obserwujących"}</p>`;
    const post = (kind) => {
      spend(20); S.stats.posts++;
      const base = kind === "look" ? lookScore() : kind === "dance" ? 40 + S.skills.dance : 55;
      const gained = Math.round(base * rand(0.5, 1.4) + S.followers * 0.01);
      S.followers += gained;
      const earn = gained > 90 ? irand(20, 70) : 0;
      if (earn) { S.money += earn; S.stats.earned += earn; }
      gainSkill("charisma", 1.5); need("mood", 10); need("social", 8);
      toast(`📸 post poszedł. +${gained} obserwujących` + (earn ? ` i +${earn} zł ze współpracy` : ". ładnie"));
      sfx("ach");
      if (S.followers >= 1000) unlockAch("followers1000");
      if (S.followers >= 5000) unlockAch("followers5000");
      completeQuest("post"); renderPhone(); updateHUD(); saveGame(true);
    };
    $("postLook").addEventListener("click", () => post("look"));
    $("postDance").addEventListener("click", () => post("dance"));
    $("postCat").addEventListener("click", () => post("cat"));
  } else if (phoneTab === "calendar") {
    const rows = [];
    for (let d = 0; d < 7; d++) {
      const day = S.day + d;
      rows.push(`<div class="ach-row">${d === 0 ? "👉" : "·"} dzień ${day} (${WEEKDAYS[(day - 1) % 7]})` +
        (HOLIDAYS[day % 365] ? " — " + HOLIDAYS[day % 365] : "") +
        (day === S.rentDueDay ? " — 💸 czynsz 220 zł" : "") +
        (day === S.billsDueDay ? " — 💸 rachunki" : "") + "</div>");
    }
    box.innerHTML =
      `<p>🗓️ dziś ${weekday()}, dzień ${S.day}, ${season()}, ${WEATHERS[S.weather]}</p>
       <p>${S.story.freeMode ? "🎭 pokaz zaliczony. tryb swobodny, żyj jak chcesz"
         : `🎭 wielki pokaz Artii za <b>${S.story.showIn} dni</b>. trenuj, serio`}</p>` +
      rows.join("") +
      `<p class="tiny">grafik Artii: zajęcia codziennie, Julia ogarnia. Piotrek: kawa w południe, bulwary po południu</p>`;
  } else if (phoneTab === "bank") {
    box.innerHTML =
      `<p>🏦 portfel: <b>${S.money} zł</b><br>🇫🇷 cel Paryż: <b>${S.savings} / ${S.goalParis} zł</b>
       (${Math.round(S.savings / S.goalParis * 100)}%)</p>
       <div class="need-bar" style="height:14px"><div class="need-fill"
         style="width:${clamp(S.savings / S.goalParis * 100, 0, 100)}%"></div></div>
       <p class="tiny">czynsz 220 zł co tydzień (dzień ${S.rentDueDay}), rachunki co 2 tygodnie (dzień ${S.billsDueDay})</p>
       <button class="phone-action" data-save="50">odłóż 50 zł na Paryż</button>
       <button class="phone-action" data-save="100">odłóż 100 zł</button>
       <button class="phone-action secondary" data-save="all">odłóż wszystko powyżej 100 zł</button>`;
    box.querySelectorAll("[data-save]").forEach(b => b.addEventListener("click", () => {
      let amount = b.dataset.save === "all" ? Math.max(0, S.money - 100) : +b.dataset.save;
      amount = Math.min(amount, S.money);
      if (amount <= 0) { toast("ej, nie ma z czego odkładać"); return; }
      S.money -= amount; S.savings += amount;
      toast(`🇫🇷 odłożone ${amount} zł. Paryż coraz bliżej, serio`);
      sfx("coin");
      if (S.savings >= S.goalParis) unlockAch("paris");
      completeQuest("save"); renderPhone(); updateHUD(); saveGame(true);
    }));
  } else if (phoneTab === "stats") {
    box.innerHTML =
      `<p>⭐ poziom ${S.level} · XP ${S.xp}/${S.level * 100} · kariera: <b>${careerRank()}</b></p>
       <div class="stat-grid">` +
      SKILL_DEFS.map(([k, label]) => `<div>${label}: <b>${Math.round(S.skills[k])}</b>/100</div>`).join("") +
      Object.entries(S.friends).map(([id, v]) =>
        `<div>💛 ${id}: <b>${Math.round(v)}</b>/100</div>`).join("") +
      `</div>
       <p class="tiny">zajęcia: ${S.stats.classes} · warsztaty: ${S.workshops} · konkursy: ${S.stats.contests} ·
       bitwy: ${S.stats.battlesWon}/${S.stats.battles} · klientki: ${S.stats.clients} ·
       nuty i serca: ${S.stats.notes + S.stats.hearts} · zarobione: ${S.stats.earned} zł ·
       wydane: ${S.stats.spent} zł · pokazy: ${S.story.showsDone}</p>
       <h3>🏆 osiągnięcia (${S.achievements.length}/${ACHIEVEMENTS.length})</h3>` +
      ACHIEVEMENTS.map(([id, name, desc]) =>
        `<div class="ach-row ${S.achievements.includes(id) ? "" : "locked"}">
         ${S.achievements.includes(id) ? "🏆" : "🔒"} <b>${name}</b> — ${desc}</div>`).join("");
  }
}
$("phoneBtn").addEventListener("click", () => openPhone("msgs"));
$("helpBtn").addEventListener("click", () => {
  $("helpContent").innerHTML =
    `<p><b>ej, to twój symulator życia.</b> jesteś Nadią: tancerką i instruktorką hip-hopu z Warszawy.
     wielki pokaz Artii za 7 dni, a potem tryb swobodny.</p>
     <p><b>rutyna:</b> pobudka, śniadanie, prysznic, makijaż, metro albo rower, praca w Artii,
     zakupy, trening, ekipa i Piotrek, wieczorny relaks, sen. potrzeby na dole po lewej —
     jak coś spada, zajmij się tym, serio.</p>
     <p><b>świat:</b> centrum, Stare Miasto, bulwary nad Wisłą, osiedle, dworzec, galeria.
     wchodź do budynków klawiszem E. minimapa w prawym górnym rogu, znaczniki ! pokazują zadania.</p>
     <p><b>kariera:</b> zajęcia → reputacja → awanse, warsztaty, konkursy, sponsor.
     umiejętności rosną od robienia rzeczy. proste.</p>
     <p><b>telefon (P):</b> wiadomości, social media, kalendarz, bank i cel Paryż.
     <b>makijaż:</b> przycisk 💄 albo studio w domu. zapisuj looki, używaj tych ze zdjęć.</p>
     <p><b>sterowanie:</b> WASD/strzałki, Shift bieg/rower, E interakcja, P telefon,
     H pomoc, Esc zamyka panel. na telefonie przyciski dotykowe.</p>
     <p class="tiny">postacie to stylizowane rysunki odwzorowujące cechy ze zdjęć — bez prawdziwych fotografii.
     dialogi oryginalne, w twoim stylu. no, dawaj, gwiazdo.</p>`;
  openPanel("helpPanel");
});
$("soundBtn").addEventListener("click", () => {
  S.muted = !S.muted;
  $("soundBtn").textContent = S.muted ? "🔇" : "🔊";
  toast(S.muted ? "🔇 cisza. czasem trzeba" : "🔊 muzyka gra. tak lepiej");
  if (!S.muted) { ensureAudio(); startBgMusic(); }
  saveGame(true);
});

/* ================= mini-gra rytmiczna ================= */
const rhythm = { active:false, notes:[], startAt:0, score:0, combo:0, bestCombo:0,
  hits:0, misses:0, raf:0, laneFlash:[0,0,0,0], mode:"class", difficulty:"normal",
  friend:null, rivalScore:0, lastBeat:-1 };
const LANE_KEYS = ["arrowleft","arrowdown","arrowup","arrowright"];
const LANE_ALT = ["d","f","j","k"];
const LANE_COLORS = ["#ff4fa3","#ffd166","#5eead4","#b388ff"];
const LANE_ARROWS = ["←","↓","↑","→"];
const SONGS = [
  { name:"rozgrzewka", bpm:100 }, { name:"hip-hop dla dzieci", bpm:112 },
  { name:"miejski groove", bpm:122 }, { name:"sceniczny ogień", bpm:132 },
  { name:"finał pokazu", bpm:140 },
];
const DIFFICULTY = {
  easy:   { notes:26, speed:280, pay:0.8, label:"łatwy" },
  normal: { notes:38, speed:340, pay:1.0, label:"średni" },
  hard:   { notes:52, speed:410, pay:1.35, label:"trudny" },
  expert: { notes:66, speed:480, pay:1.7, label:"bardzo trudny" },
};
function startRhythm(opts = {}) {
  const mode = opts.mode || "class";
  const difficulty = opts.difficulty || "normal";
  if (S.needs.energy < 18) { toast("za mało energii. kawa, ławka albo sen, serio"); return; }
  need("energy", -18); updateHUD();
  ensureAudio();
  rhythm.active = true; rhythm.mode = mode; rhythm.difficulty = difficulty;
  rhythm.friend = opts.friend || null;
  rhythm.score = 0; rhythm.combo = 0; rhythm.bestCombo = 0;
  rhythm.hits = 0; rhythm.misses = 0; rhythm.notes = []; rhythm.lastBeat = -1;
  const song = SONGS[clamp(["easy","normal","hard","expert"].indexOf(difficulty) +
    (mode === "show" ? 1 : 0), 0, SONGS.length - 1)];
  rhythm.song = song;
  const bpm = song.bpm, beat = 60 / bpm;
  const count = DIFFICULTY[difficulty].notes;
  let lastLane = -1, t = 1.4;
  for (let i = 0; i < count; i++) {
    let lane; do { lane = Math.floor(rand(0, 4)); } while (lane === lastLane);
    lastLane = lane;
    rhythm.notes.push({ lane, time:t, hit:false, missed:false });
    t += beat * (i % 8 === 7 ? 1.5 : difficulty === "expert" && i % 4 === 3 ? 0.5 : 1);
  }
  rhythm.duration = t + 1.4;
  rhythm.rivalScore = rhythm.friend ? Math.round(count * rand(52, 82)) : 0;
  rhythm.startAt = performance.now();
  $("rhythmTitle").textContent =
    mode === "battle" ? `💃 bitwa taneczna: Nadia vs ${rhythm.friend.name}` :
    mode === "show" ? "🎭 wielki pokaz Artii" :
    mode === "workshop" ? "🎤 twoje warsztaty" :
    mode === "contest" ? "🏆 konkurs taneczny" : "🎧 zajęcia hip-hop w Artii";
  $("rhythmPanel").hidden = false; paused = true;
  $("rhythmKids").textContent = `🎵 „${song.name}” (${song.bpm} BPM, poziom ${DIFFICULTY[difficulty].label}). ` +
    (mode === "battle" ? rhythm.friend.name + " patrzy i się uśmiecha. pokaż jej"
      : mode === "show" ? "sala pełna, Piotrek na widowni. dawaj, gwiazdo"
      : "dzieci patrzą na ciebie. pokaż im kroki strzałkami w rytm");
  $("rhythmJudge").textContent = "";
  updateRhythmStats();
  cancelAnimationFrame(rhythm.raf);
  rhythmLoop();
}
function updateRhythmStats() {
  $("rhythmStats").textContent = `punkty: ${rhythm.score} · combo: ${rhythm.combo} · trafione: ${rhythm.hits}/${rhythm.notes.length}` +
    (rhythm.friend ? ` · ${rhythm.friend.name}: ok. ${rhythm.rivalScore} pkt` : "");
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
    judge.textContent = perfect ? "🌟 PERFECT. tak się tańczy" : "👍 dobrze, lecimy dalej";
    judge.style.color = perfect ? "#ffd166" : "#5eead4";
    sfx(perfect ? "perfect" : "hit");
    if (rhythm.combo > 0 && rhythm.combo % 8 === 0)
      $("rhythmKids").textContent = pick([
        "🧒 dzieci: „pani nadiu, ale czad”",
        "👧 „ja też tak umiem. prawie”",
        "🕺 cała grupa tańczy razem z tobą",
        "🎉 combo x" + rhythm.combo + ". sala szaleje"]);
  } else {
    rhythm.combo = 0;
    judge.textContent = "💨 za wcześnie / za późno. spokojnie";
    judge.style.color = "#cdb8e8";
    sfx("miss");
  }
  updateRhythmStats();
}
function rhythmLoop() {
  if (!rhythm.active) return;
  const c = $("rhythmCanvas"), rctx = c.getContext("2d");
  const now = (performance.now() - rhythm.startAt) / 1000;
  const laneW = c.width / 4, hitY = c.height - 92, speed = DIFFICULTY[rhythm.difficulty].speed;
  /* beat WebAudio */
  const beatIdx = Math.floor(now / (60 / rhythm.song.bpm));
  if (beatIdx !== rhythm.lastBeat && now > 0.2) {
    rhythm.lastBeat = beatIdx;
    tone(beatIdx % 4 === 0 ? 98 : 147, 0.16, "sine", 0.14);
    if (beatIdx % 2 === 1) tone(587, 0.07, "square", 0.03);
    tone([262,330,392,523][beatIdx % 4], 0.2, "triangle", 0.05);
  }
  rctx.clearRect(0, 0, c.width, c.height);
  for (let i = 0; i < 4; i++) {
    const flash = performance.now() - rhythm.laneFlash[i] < 140;
    rctx.fillStyle = flash ? "rgba(255,79,163,.28)" : (i % 2 ? "rgba(255,255,255,.045)" : "rgba(255,255,255,.015)");
    rctx.fillRect(i * laneW, 0, laneW, c.height);
    rctx.strokeStyle = "rgba(205,184,232,.25)";
    rctx.strokeRect(i * laneW + 0.5, 0.5, laneW - 1, c.height - 1);
    rctx.strokeStyle = LANE_COLORS[i]; rctx.lineWidth = 3;
    rctx.beginPath(); rctx.arc(i * laneW + laneW/2, hitY, 30, 0, 7); rctx.stroke();
    rctx.fillStyle = LANE_COLORS[i]; rctx.font = "bold 26px 'Segoe UI',sans-serif"; rctx.textAlign = "center";
    rctx.fillText(LANE_ARROWS[i], i * laneW + laneW/2, hitY + 9);
  }
  rctx.strokeStyle = "rgba(255,209,102,.6)"; rctx.lineWidth = 2;
  rctx.beginPath(); rctx.moveTo(0, hitY); rctx.lineTo(c.width, hitY); rctx.stroke();
  rhythm.notes.forEach(n => {
    if (n.hit) return;
    const y = hitY - (n.time - now) * speed;
    if (!n.missed && now - n.time > 0.22) {
      n.missed = true; rhythm.misses++; rhythm.combo = 0;
      $("rhythmJudge").textContent = "😅 pudło. dzieci się śmieją, lecimy dalej";
      $("rhythmJudge").style.color = "#ff9db1";
      $("rhythmKids").textContent = pick([
        "🧒 „pani nadiu, jeszcze raz ten krok”",
        "👦 „ja bym trafił” — śmieje się kuba",
        "💪 nic straconego, następna nuta twoja"]);
      updateRhythmStats();
    }
    if (y < -40 || y > c.height + 40) return;
    const x = n.lane * laneW + laneW/2;
    rctx.fillStyle = n.missed ? "rgba(160,160,180,.5)" : LANE_COLORS[n.lane];
    rctx.beginPath(); rctx.arc(x, y, 27, 0, 7); rctx.fill();
    rctx.fillStyle = "#1b1030"; rctx.font = "bold 24px 'Segoe UI',sans-serif"; rctx.textAlign = "center";
    rctx.fillText(LANE_ARROWS[n.lane], x, y + 8);
  });
  /* widownia: dzieci albo przyjaciółka w bitwie */
  if (rhythm.friend) {
    const f = rhythm.friend;
    drawSprite(rctx, 70, c.height - 40, 1.15,
      { ...CHARACTERS[f.id], hairStyle: f.look.hairStyle }, null, now * 7, false,
      { colors:[f.look.color, f.look.pants, f.look.shoes], shorts:f.look.shorts,
        waistShirt:f.look.waistShirt, sleeveColor:f.look.sleeveColor, dance:1 });
    drawSprite(rctx, c.width - 70, c.height - 40, 1.15, nadiaChar(), S.look.outfit,
      now * 7 + 2, false, { accessory:S.look.accessory, dance:1, facing:-1 });
    rctx.font = "bold 17px 'Segoe UI',sans-serif"; rctx.textAlign = "center";
    rctx.fillStyle = "#ffc7e3"; rctx.fillText(f.name, 70, c.height - 118);
    rctx.fillStyle = "#ffb3d9"; rctx.fillText("Nadia", c.width - 70, c.height - 118);
  } else {
    for (let i = 0; i < 6; i++) {
      const x = 48 + i * 70, bounce = Math.abs(Math.sin(now * 6 + i)) * (rhythm.combo >= 4 ? 12 : 5);
      drawPerson(rctx, x, c.height - 6 - bounce, 0.62,
        { color:KID_COLORS[i % KID_COLORS.length], phase:now * 6 + i,
          hair:["#2b1a12","#6b3a1f","#e8c476"][i % 3], moving:true });
    }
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
  const moodBonus = 0.75 + moodFactor() * 0.5;
  let pay = Math.round(((early ? 25 : 55) + ratio * 90 + rhythm.bestCombo * 2) *
    DIFFICULTY[rhythm.difficulty].pay * (1 + S.reputation / 200) * moodBonus);
  S.stats.bestCombo = Math.max(S.stats.bestCombo, rhythm.bestCombo);
  if (rhythm.bestCombo >= 20) unlockAch("combo20");
  gainSkill("dance", 2 + ratio * 4);
  need("hunger", -14); need("hygiene", -16); need("fitness", 8);
  spend(60);
  let msg = "";
  if (rhythm.mode === "battle") {
    S.stats.battles++;
    const won = rhythm.score >= rhythm.rivalScore;
    if (won) { S.stats.battlesWon++; pay = 60; unlockAch("battleWin"); }
    else pay = 15;
    friendUp(rhythm.friend.id, won ? 7 : 5);
    msg = won ? `💃 wygrałaś bitwę z ${rhythm.friend.name}. ${rhythm.score} pkt. ekipa szaleje`
              : `💃 ${rhythm.friend.name} wygrywa tym razem. ${rhythm.score} pkt. rewanż, serio`;
    S.money += pay; S.stats.earned += pay;
    toast(msg + ` · +${pay} zł`, 5600);
  } else if (rhythm.mode === "show") {
    pay = Math.round(pay * 2.2);
    S.money += pay; S.stats.earned += pay;
    S.reputation = clamp(S.reputation + 8 + ratio * 10, 0, 100);
    S.followers += Math.round(120 + ratio * 380);
    S.story.freeMode = S.story.showsDone >= 1;
    unlockAch("show");
    msg = ratio >= 0.7 ? "🎭 pokaz jak z teledysku. sala na stojąco, Piotrek najgłośniej"
        : ratio >= 0.45 ? "🎭 pokaz zaliczony. dzieciaki dumne, ekipa też"
        : "🎭 trudny pokaz, ale dotrwałaś do końca. to też siła";
    toast(`${msg} · wypłata +${pay} zł · trafione ${rhythm.hits}/${total}`, 6400);
    sfx("ach");
  } else if (rhythm.mode === "contest") {
    const prize = ratio >= 0.85 ? 300 : ratio >= 0.65 ? 180 : ratio >= 0.45 ? 80 : 0;
    S.money += prize; S.stats.earned += prize;
    S.reputation = clamp(S.reputation + ratio * 8, 0, 100);
    toast(prize ? `🏆 konkurs zaliczony. nagroda +${prize} zł. no, gwiazdo`
                : "🏆 konkurs bez nagrody tym razem. głowa do góry", 5600);
  } else if (rhythm.mode === "workshop") {
    pay = Math.round(pay * 1.8);
    S.money += pay; S.stats.earned += pay; S.workshops++;
    S.reputation = clamp(S.reputation + 5 + ratio * 6, 0, 100);
    unlockAch("workshop");
    toast(`🎤 warsztaty poprowadzone. uczestnicy zachwyceni. +${pay} zł`, 5600);
  } else {
    S.money += pay; S.stats.earned += pay; S.stats.classes++;
    S.reputation = clamp(S.reputation + ratio * 4 - 1, 0, 100);
    if (S.stats.classes === 1) unlockAch("firstClass");
    if (S.stats.classes >= 10) unlockAch("classes10");
    const grade = ratio >= 0.9 ? "🌟 zajęcia jak z teledysku"
      : ratio >= 0.65 ? "🔥 świetna energia, dzieci zachwycone"
      : ratio >= 0.4 ? "👍 dobra robota, grupa ogarnęła układ"
      : "💪 trudny dzień, ale dzieci i tak cię uwielbiają";
    toast(`${grade}. wypłata +${pay} zł · trafione ${rhythm.hits}/${total} · combo x${rhythm.bestCombo}`, 5600);
    completeQuest("class"); completeQuest("showprep");
  }
  if (S.money >= 1000) unlockAch("rich");
  gainXP(18 + Math.round(ratio * 26));
  need("mood", ratio >= 0.5 ? 14 : 4);
  updateHUD(); saveGame(true);
}
$("rhythmQuit").addEventListener("click", () => finishRhythm(true));
document.querySelectorAll(".rhythm-touch button").forEach(b =>
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); judgeLane(+b.dataset.lane); }));

/* ================= wejście: klawiatura i dotyk ================= */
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
  if (k === "p" && started && !anyPanelOpen()) openPhone("msgs");
  if (k === "h" && started && !anyPanelOpen()) $("helpBtn").click();
  if (k === "m" && started) {
    const mm = $("minimap");
    mm.style.visibility = mm.style.visibility === "hidden" ? "" : "hidden";
  }
  if (k === "escape") {
    ["questPanel","makeupPanel","shopPanel","actionPanel","phonePanel","helpPanel"]
      .forEach(id => { if (!$(id).hidden) closePanel(id); });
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

/* ================= pętla główna i czas ================= */
let lastT = performance.now(), minuteAcc = 0, saveAcc = 0, needAcc = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
  if (!started) return;
  if (!paused) {
    updatePlayer(dt);
    updateNPCs(dt, t);
    minuteAcc += dt;
    if (minuteAcc >= 0.8) {           // 1 minuta gry ≈ 0,8 s
      minuteAcc = 0; S.minutes += 1;
      if (S.minutes === 12 * 60) toast("🕛 południe. jadłaś coś? serio pytam");
      if (S.minutes === 18 * 60) toast("🌇 wieczór. ekipa i Piotrek gdzieś tu są");
      if (S.minutes === 22 * 60) toast("🌙 późno już. wróć do domu i odpocznij, no");
      if (S.minutes >= 24 * 60) { sleep(); toast("😴 zasypiasz ze zmęczenia. nowy dzień", 4600); }
      updateHUD();
    }
    needAcc += dt;
    if (needAcc >= 4) {               // potrzeby spadają powoli
      needAcc = 0;
      need("hunger", -0.55); need("hygiene", -0.35); need("social", -0.4);
      need("mood", S.needs.hunger < 25 || S.needs.energy < 20 ? -0.8 : -0.15);
      need("fitness", -0.12);
      if (S.needs.hunger < 18 && Math.random() < 0.3) toast("🍽️ ej. głodna jesteś. zjedz coś, serio");
      if (S.needs.energy < 15 && Math.random() < 0.3) toast("⚡ padam z nóg. kawa albo sen, wybieraj");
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
  let camX = 0, camY = 0;
  if (!S.interior) {
    camX = clamp(S.player.x - canvas.width / 2, 0, Math.max(0, WORLD.w - canvas.width));
    camY = clamp(S.player.y - canvas.height / 2, 0, Math.max(0, WORLD.h - canvas.height));
  }
  drawWorld(camX, camY, t);
  if (!$("makeupPanel").hidden && Math.floor(t / 500) !== Math.floor((t - dt * 1000) / 500)) drawPreview();
}
requestAnimationFrame(loop);

/* ================= start ================= */
function beginGame(continueSave) {
  if (continueSave) loadGame();
  else { S = freshState(); saveGame(true); }
  $("startScreen").hidden = true;
  $("gameWrap").hidden = false;
  $("soundBtn").textContent = S.muted ? "🔇" : "🔊";
  started = true; paused = false;
  spawnCollectibles();
  updateHUD(); renderQuestTracker();
  ensureAudio(); startBgMusic();
  toast(continueSave ? "👋 ej, wróciłaś. miasto czekało"
    : "✨ witaj w Warszawie, nadia. pokaz Artii za 7 dni. śniadanie, makijaż i dawaj na zajęcia", 6200);
  if (!continueSave) setTimeout(pushPhoneMsg, 3500);
}
if (localStorage.getItem(SAVE_KEY)) $("continueBtn").hidden = false;
$("startBtn").addEventListener("click", () => {
  if (localStorage.getItem(SAVE_KEY) &&
      !confirm("nowa gra nadpisze zapis. na pewno?")) return;
  beginGame(false);
});
$("continueBtn").addEventListener("click", () => beginGame(true));
