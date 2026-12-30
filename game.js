"use strict";
/* Nadia: Rytm Miasta v6 — PRAWDZIWE 3D (Three.js, game3d.js + sim-core.js).
   Systemy symulatora z v5 + trójwymiarowy świat z fizyką ruchu.
   Gotowa na GitHub Pages. */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SAVE_KEY="nadia-rytm-miasta-v6", OLD_KEY="nadia-rytm-miasta-v5", OLDER_KEY="nadia-rytm-miasta-v4", OLDEST_KEY="nadia-rytm-miasta-v1";
/* v8.1: tryby gry i ustawienia niezależne od zapisu.
   Fabuła = dotychczasowa presja (pokaz dnia 7, czynsz, potrzeby).
   FREEPLAY = swobodne życie, słabsza presja, pokaz dobrowolny.
   Eksploracja = zwiedzanie bez presji (potrzeby nie spadają poniżej podłogi,
   czas płynie wolno, podróże za darmo, brak czynszu i deadline'u). */
const SETTINGS_KEY="nadia-settings-v1";
const MODES={
  story:{label:"fabuła",needScale:1,clockSec:6,showDay:7,rent:true,travelScale:1,needFloor:0,
    desc:"fabuła: 7 dni do wielkiego pokazu, potrzeby i czynsz jak dotąd."},
  freeplay:{label:"FREEPLAY",needScale:.45,clockSec:10,showDay:null,rent:false,travelScale:.5,needFloor:0,
    desc:"FREEPLAY: żyj po swojemu — słabsza presja potrzeb i czasu, brak czynszu, pokaz kiedy chcesz."},
  explore:{label:"eksploracja",needScale:0,clockSec:40,showDay:null,rent:false,travelScale:0,needFloor:35,
    desc:"eksploracja: zwiedzaj warszawę bez presji — potrzeby nie spadają, czas płynie wolno, podróże za darmo."},
};
function loadSettings(){try{return JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}")||{};}catch(e){return{};}}
function saveSettings(patch){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(Object.assign(loadSettings(),patch)));}catch(e){}}
let selectedMode=MODES[loadSettings().mode]?loadSettings().mode:"story";
let selectedQuality=["auto","low","medium","high","ultra"].includes(loadSettings().quality)?loadSettings().quality:"auto";
function modeCfg(){return MODES[S.mode]||MODES.story;}
function setMode(m){if(!MODES[m])return false;S.mode=m;selectedMode=m;saveSettings({mode:m});
  renderHUD();renderActions();save();return true;}
function showAvailable(){if(S.showDone)return false;
  const d=modeCfg().showDay;return d==null||S.day>=d;}

const CHARS={
  nadia:{name:"nadia",img:"assets/nadia.webp"},
  piotrek:{name:"piotrek",img:"assets/piotrek.webp"},
  julia:{name:"julia",img:"assets/julia.webp"},
  basia:{name:"basia",img:"assets/basia.webp"},
  oliwia:{name:"oliwia",img:"assets/oliwia.webp"},
  maja:{name:"maja",img:"assets/maja.webp"},
};

const OUTFITS=[
 {id:"09",name:"zielony top 09",desc:"jak ze zdjęcia. mój znak rozpoznawczy",img:"assets/nadia.webp",price:0},
 {id:"pink",name:"różowy crop + jasne jeansy",desc:"sceniczny look z artii",img:"assets/outfit-pink.webp",price:0},
 {id:"white",name:"biały top + czarne spodnie",desc:"klasyk z moich zdjęć",img:"assets/outfit-white.webp",price:0},
 {id:"camo",name:"czarny top + moro",desc:"taneczny streetwear",img:"assets/outfit-camo.webp",price:120},
 {id:"paris",name:"jasna kurtka podróżna",desc:"jak z paryża",img:"assets/outfit-paris.webp",price:180},
 {id:"hoodie",name:"oversize hoodie + cargo",desc:"na co dzień i po zajęciach",img:"assets/outfit-hoodie.webp",price:150},
 {id:"denim",name:"jeansowa kurtka + crop",desc:"miejski styl",img:"assets/outfit-denim.webp",price:200},
 {id:"sport",name:"komplet treningowy",desc:"na salę i siłownię",img:"assets/outfit-sport.webp",price:140},
 {id:"home",name:"domowy look",desc:"piżama, sweter, spokój",img:"assets/outfit-home.webp",price:0},
 {id:"coat",name:"beżowy płaszcz + kozaki",desc:"elegancka warszawa",img:"assets/outfit-coat.webp",price:320},
 {id:"red",name:"czerwona sukienka",desc:"na wielkie wyjście",img:"assets/outfit-red.webp",price:350},
 {id:"dress",name:"czarna sukienka + złoto",desc:"wieczorowy błysk",img:"assets/outfit-dress.webp",price:300},
 {id:"stage",name:"strój sceniczny z cekinami",desc:"na wielki pokaz",img:"assets/outfit-stage.webp",price:400},
];
function outfitImg(){const o=OUTFITS.find(x=>x.id===S.outfit)||OUTFITS[0];return o.img;}
function charImgSrc(who){return who==="nadia"?outfitImg():CHARS[who].img;}
const LOCS={
  home:{name:"mieszkanie — salon",bg:"assets/loc-home.webp",em:"🏠",district:"mieszkanie",x:18,y:30,desc:"moje królestwo. i kota."},
  bedroom:{name:"sypialnia",bg:"assets/loc-bedroom.webp",em:"🛏️",district:"mieszkanie",x:12,y:22,desc:"łóżko woła. zawsze."},
  kitchen:{name:"kuchnia",bg:"assets/loc-kitchen.webp",em:"🍳",district:"mieszkanie",x:24,y:22,desc:"kawa i śniadanie, potem życie."},
  bathroom:{name:"łazienka",bg:"assets/loc-bathroom.webp",em:"🛁",district:"mieszkanie",x:12,y:40,desc:"prysznic resetuje człowieka."},
  makeup:{name:"studio makijażu",bg:"assets/loc-makeup.webp",em:"💄",district:"mieszkanie",x:24,y:40,desc:"tu powstaje magia."},
  artia:{name:"artia — sala",bg:"assets/loc-artia.webp",em:"💃",district:"artia",x:55,y:35,desc:"praca, dzieciaki, neon."},
  artiaRec:{name:"artia — recepcja",bg:"assets/loc-artia-reception.webp",em:"🛎️",district:"artia",x:48,y:28,desc:"julia tu rządzi."},
  locker:{name:"szatnia",bg:"assets/loc-locker.webp",em:"🎒",district:"artia",x:62,y:28,desc:"torby, buty, chaos."},
  street:{name:"centrum",bg:"assets/loc-street.webp",em:"🚋",district:"centrum",x:45,y:55,desc:"warszawa, tramwaje, ludzie."},
  oldtown:{name:"stare miasto",bg:"assets/loc-oldtown.webp",em:"🏰",district:"centrum",x:58,y:62,desc:"kolorowe kamienice, klimat."},
  cafe:{name:"kawiarnia",bg:"assets/loc-cafe.webp",em:"☕",district:"centrum",x:38,y:62,desc:"kawa ratuje życie."},
  restaurant:{name:"restauracja",bg:"assets/loc-restaurant.webp",em:"🍝",district:"centrum",x:66,y:55,desc:"na specjalne okazje."},
  shop:{name:"sklep kosmetyczny",bg:"assets/loc-shop.webp",em:"🧴",district:"centrum",x:32,y:50,desc:"niebezpieczne miejsce dla portfela."},
  mall:{name:"galeria handlowa",bg:"assets/loc-mall.webp",em:"🛍️",district:"centrum",x:72,y:68,desc:"ciuchy, buty, pokusy."},
  cinema:{name:"kino",bg:"assets/loc-cinema.webp",em:"🎬",district:"centrum",x:52,y:72,desc:"popcorn i reset głowy."},
  gym:{name:"siłownia",bg:"assets/loc-gym.webp",em:"🏋️",district:"centrum",x:28,y:68,desc:"kondycja sama się nie zrobi."},
  theatre:{name:"teatr — scena pokazu",bg:"assets/loc-theatre.webp",em:"🎭",district:"centrum",x:80,y:45,desc:"tu będzie wielki pokaz."},
  bulwary:{name:"bulwary nad wisłą",bg:"assets/loc-bulwary.webp",em:"🌅",district:"wisła",x:82,y:75,desc:"zachód słońca, serio ładnie."},
  bridge:{name:"most",bg:"assets/loc-bridge.webp",em:"🌉",district:"wisła",x:88,y:60,desc:"widok na całe miasto."},
  beach:{name:"plaża nad wisłą",bg:"assets/loc-beach.webp",em:"🏖️",district:"wisła",x:90,y:85,desc:"lato w mieście."},
  park:{name:"park",bg:"assets/loc-park.webp",em:"🌳",district:"zieleń",x:20,y:80,desc:"zieleń i spokój. prawie."},
  lazienki:{name:"łazienki królewskie",bg:"assets/loc-lazienki.webp",em:"🦚",district:"zieleń",x:35,y:88,desc:"pałac, pawie, cisza."},
  estate:{name:"osiedle",bg:"assets/loc-estate.webp",em:"🏢",district:"osiedle",x:10,y:60,desc:"moja okolica wieczorem."},
  office:{name:"biurowiec — recepcja",bg:"assets/loc-office.webp",em:"🛡️",district:"praca piotrka",x:70,y:30,desc:"tu piotrek ma dyżury."},
  metro:{name:"metro — peron",bg:"assets/loc-metro.webp",em:"🚇",district:"transport",x:45,y:42,desc:"szybko wszędzie, 5 zł."},
  metroWagon:{name:"metro — wagon",bg:"assets/loc-metro-wagon.webp",em:"🚈",district:"transport",x:52,y:42,desc:"chwila dla siebie w tunelu."},
  station:{name:"dworzec",bg:"assets/loc-station.webp",em:"🚆",district:"transport",x:85,y:20,desc:"pociągi, wyjazdy, marzenia."},
  paris:{name:"paryż",bg:"assets/loc-paris.webp",em:"🗼",district:"marzenie",x:94,y:10,desc:"cel: 2500 zł i jadę."},
};
const LOOKS=[
  {id:"09",name:"zielony top 09 (jak ze zdjęcia)",em:"💚",lip:"#8e1420",eye:"rgba(40,20,60,.55)",blush:"rgba(255,120,150,.28)",filter:"none"},
  {id:"natural",name:"naturalny na co dzień",em:"🌸",lip:"#c97b84",eye:"rgba(120,90,70,.25)",blush:"rgba(255,150,160,.2)",filter:"brightness(1.04)"},
  {id:"stage",name:"sceniczny — pokaz",em:"✨",lip:"#d81b4a",eye:"rgba(90,30,140,.6)",blush:"rgba(255,90,140,.35)",filter:"contrast(1.08) saturate(1.15)"},
  {id:"pink",name:"różowy crop look",em:"🩷",lip:"#ff7fae",eye:"rgba(255,120,180,.4)",blush:"rgba(255,130,180,.4)",filter:"saturate(1.1)"},
  {id:"dark",name:"ciemny wieczorowy",em:"🖤",lip:"#6e0f1e",eye:"rgba(10,10,20,.7)",blush:"rgba(200,80,110,.22)",filter:"contrast(1.12)"},
  {id:"fresh",name:"bez makijażu, świeża",em:"💧",lip:"#d99a9a",eye:"rgba(0,0,0,0)",blush:"rgba(255,160,160,.12)",filter:"brightness(1.07) saturate(.85)"},
];
const RANKS=["początkująca instruktorka","instruktorka","starsza instruktorka","choreografka grup","gwiazda artii","legenda artii"];
const SHOP=[
  {id:"lipstick",em:"💄",name:"szminka premium",price:60,desc:"+makijaż, +nastrój"},
  {id:"shoes",em:"👟",name:"nowe sneakersy",price:220,desc:"+kondycja, dzieciaki zazdroszczą"},
  {id:"outfit",em:"👗",name:"strój na pokaz",price:300,desc:"musi błyszczeć. musi."},
  {id:"plant",em:"🪴",name:"monstera do domu",price:90,desc:"kot ją pokocha. albo zje."},
  {id:"lamp",em:"💡",name:"lampa do salonu",price:150,desc:"klimat wieczorem"},
  {id:"cattoy",em:"🐭",name:"zabawka dla kota",price:35,desc:"puszek będzie szczęśliwy"},
  {id:"bike",em:"🚲",name:"rower",price:600,desc:"dojazdy za darmo i szybciej"},
  {id:"perfume",em:"🌺",name:"perfumy",price:180,desc:"+charyzma"},
];
const ACH=[
  {id:"first-class",name:"pierwsze zajęcia",desc:"poprowadź zajęcia w artii"},
  {id:"perfect",name:"perfekcyjna",desc:"ukończ rytm z wynikiem 90%+"},
  {id:"rich",name:"bogaczka",desc:"miej 1500 zł"},
  {id:"paris",name:"paryżanka",desc:"odłóż 2500 zł na paryż"},
  {id:"friend",name:"najlepsza ekipa",desc:"przyjaźń 80+ z kimkolwiek"},
  {id:"show",name:"gwiazda pokazu",desc:"wystąp na wielkim pokazie"},
  {id:"cat",name:"kocia mama",desc:"nakarm kota 5 razy"},
  {id:"look",name:"makijażystka",desc:"wypróbuj 4 looki"},
  {id:"week",name:"tydzień życia",desc:"przeżyj 7 dni"},
  {id:"star",name:"influencerka",desc:"1000 obserwujących"},
];
function defaultState(){return{
  day:1,minutes:8*60,money:350,loc:"home",weather:"sun",
  needs:{energia:85,sytosc:70,higiena:80,nastroj:75,spoleczne:60,kondycja:70},
  skills:{taniec:20,makijaz:25,charyzma:15,kondycja:20},
  rel:{piotrek:55,julia:40,basia:45,oliwia:42,maja:35},
  xp:0,level:1,rank:0,followers:737,paris:0,look:"09",looksTried:["09"],
  owned:[],ach:[],catFed:0,classes:0,showDone:false,freeMode:false,mode:"story",
  fridge:2,rentDue:7,muted:false,metToday:{},talkedToday:{},outfit:"09",ownedOutfits:["09","pink","white","home"],cleanliness:45,posX:62,pos3d:null,lastPayDay:0,
  stats:{earned:0,spent:0,notes:0,days:1},
  phone:{battery:87,posts:[],gallery:[],snaps:[],notifs:[],streaks:{piotrek:12,julia:8,basia:21,oliwia:5,maja:3},zappsy:1658,wallpaper:"assets/nadia.webp",searches:[],liked:{},dmExtra:{}},
};}
let S=defaultState();
/* v8.2: twardszy zapis — pozycja 3D, kopia zapasowa uszkodzonego zapisu,
   obsługa braku miejsca (quota) bez kasowania postępu gracza. */
let saveWarned=false;
function capturePos3D(){
  try{
    if(window.G3D&&window.G3D.ready&&window.G3D.playerPos&&$("start").classList.contains("hidden")){
      const p=window.G3D.playerPos();
      if(p&&isFinite(p.x)&&isFinite(p.z))
        S.pos3d={x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100,
          heading:Math.round((p.heading||0)*1000)/1000,loc:S.loc};
    }
  }catch(e){}
}
function save(){
  capturePos3D();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));return true;}
  catch(e){
    /* quota (np. galeria zdjęć dataURL): zapisz bez zdjęć galerii,
       postęp i pozycja zostają; oryginał w pamięci bez zmian */
    try{
      const slim=Object.assign({},S,{phone:Object.assign({},S.phone,{gallery:[],snaps:[]})});
      localStorage.setItem(SAVE_KEY,JSON.stringify(slim));
      if(!saveWarned){saveWarned=true;
        setTimeout(()=>toast("brak miejsca na zapis zdjęć — postęp zapisany bez galerii"),600);}
      return true;
    }catch(e2){return false;}
  }
}
function parseSave(raw){
  const o=JSON.parse(raw);
  if(!o||typeof o!=="object"||Array.isArray(o))throw new Error("zapis nie jest obiektem");
  return o;
}
function load(){
  try{const raw=localStorage.getItem(SAVE_KEY);if(raw){
    try{S=normalizeState(Object.assign(defaultState(),parseSave(raw)));return true;}
    catch(e){
      /* uszkodzony zapis: zachowaj kopię, nie kasuj po cichu */
      try{if(!localStorage.getItem(SAVE_KEY+"-backup-corrupt"))
        localStorage.setItem(SAVE_KEY+"-backup-corrupt",raw);}catch(e2){}
      toastLater="stary zapis był uszkodzony — zachowałam jego kopię i zaczynam od bezpiecznego stanu.";
    }
  }}catch(e){}
  try{const v5=localStorage.getItem(OLD_KEY);if(v5){S=normalizeState(Object.assign(defaultState(),parseSave(v5)));
    toastLater="zapis wczytany. teraz jestem w 3d, patrz na to.";return true;}}catch(e){}
  try{const v4=localStorage.getItem(OLDER_KEY);if(v4){S=normalizeState(Object.assign(defaultState(),parseSave(v4)));
    toastLater="zapis wczytany. teraz jestem w 3d, patrz na to.";return true;}}catch(e){}
  try{const old=localStorage.getItem(OLDEST_KEY);if(old){const o=parseSave(old);
    S.day=o.day||1;S.money=(o.money!=null?o.money:350);
    if(o.needs)S.needs=Object.assign(S.needs,o.needs);
    else if(o.energy!=null)S.needs.energia=o.energy;
    if(o.rel)S.rel=Object.assign(S.rel,o.rel);
    if(o.followers)S.followers=o.followers;
    toastLater="zapis wczytany. nowa grafika, ta sama ja.";
    return true;}}catch(e){}
  return false;
}
function numOr(v,fallback){return (typeof v==="number"&&isFinite(v))?v:fallback;}
function normalizeState(state){if(state)S=state;
  const d=defaultState();
  for(const k of["needs","skills","rel","stats","phone"])if(!S[k]||typeof S[k]!=="object"||Array.isArray(S[k]))S[k]=d[k];
  for(const k of Object.keys(d.needs)){
    S.needs[k]=clamp(numOr(S.needs[k],d.needs[k]),0,100);}
  for(const k of Object.keys(d.rel))S.rel[k]=clamp(numOr(S.rel[k],d.rel[k]),0,100);
  for(const k of Object.keys(d.skills))S.skills[k]=clamp(numOr(S.skills[k],d.skills[k]),0,999);
  for(const k of["owned","ach","ownedOutfits","looksTried"])if(!Array.isArray(S[k]))S[k]=d[k];
  for(const k of["posts","gallery","snaps","notifs","searches"])
    if(!Array.isArray(S.phone[k]))S.phone[k]=[];
  for(const k of["liked","dmExtra","streaks"])
    if(!S.phone[k]||typeof S.phone[k]!=="object"||Array.isArray(S.phone[k]))S.phone[k]=d.phone[k]||{};
  S.phone.battery=clamp(numOr(S.phone.battery,d.phone.battery),0,100);
  if(!LOCS[S.loc])S.loc="home";
  if(!MODES[S.mode])S.mode=(S.freeMode&&S.showDone)?"freeplay":"story";
  S.minutes=clamp(Math.floor(numOr(S.minutes,d.minutes)),0,24*60-1);
  S.day=Math.max(1,Math.floor(numOr(S.day,1)));
  S.money=Math.round(numOr(S.money,d.money));
  S.paris=Math.max(0,Math.round(numOr(S.paris,0)));
  S.followers=Math.max(0,Math.round(numOr(S.followers,d.followers)));
  S.cleanliness=clamp(numOr(S.cleanliness,d.cleanliness),0,100);
  S.lastPayDay=Math.max(0,Math.floor(numOr(S.lastPayDay,0)));
  S.classes=Math.max(0,Math.floor(numOr(S.classes,0)));
  S.rank=clamp(Math.floor(numOr(S.rank,0)),0,RANKS.length-1);
  if(!["sun","cloud","rain","snow"].includes(S.weather))S.weather="sun";
  /* pozycja 3D: tylko skończone liczby w granicach świata, inaczej null */
  const p=S.pos3d;
  if(!p||typeof p!=="object"||Array.isArray(p)||typeof p.x!=="number"||typeof p.z!=="number"||
     !isFinite(p.x)||!isFinite(p.z)||
     p.x<-140||p.x>170||p.z<-65||p.z>65||(p.loc&&!LOCS[p.loc]))S.pos3d=null;
  else S.pos3d={x:p.x,z:p.z,heading:isFinite(p.heading)?p.heading:0,loc:p.loc||S.loc};
  return S;
}
/* v8.5: eksport/import zapisu gry (JSON z wersjonowaniem).
   Import waliduje plik PRZED podmianą stanu; błędny plik nie rusza
   bieżącego zapisu, a przed udanym importem zachowujemy kopię
   bezpieczeństwa poprzedniego stanu. */
const SAVE_FORMAT="nadia-rytm-miasta-save",SAVE_FORMAT_VERSION=1;
function exportSave(){
  capturePos3D();
  return JSON.stringify({format:SAVE_FORMAT,version:SAVE_FORMAT_VERSION,
    game:"Nadia: Rytm Miasta 3D",exportedAt:new Date().toISOString(),
    day:S.day,mode:S.mode,state:S},null,2);
}
function validateImportedState(st){
  if(!st||typeof st!=="object"||Array.isArray(st))return "brak stanu gry w pliku";
  if(typeof st.day!=="number"||!isFinite(st.day)||st.day<1)return "nieprawidłowy dzień gry";
  if(typeof st.money!=="number"||!isFinite(st.money))return "nieprawidłowe pieniądze";
  if(!st.needs||typeof st.needs!=="object"||Array.isArray(st.needs))return "brak potrzeb postaci";
  if(!st.rel||typeof st.rel!=="object"||Array.isArray(st.rel))return "brak relacji";
  if(st.loc&&!LOCS[st.loc])return "nieznana lokacja: "+st.loc;
  if(st.mode&&!MODES[st.mode])return "nieznany tryb gry: "+st.mode;
  return null;
}
function importSave(text){
  if(typeof text!=="string"||!text.trim())return {ok:false,error:"pusty plik"};
  if(text.length>3000000)return {ok:false,error:"plik za duży (limit 3 MB)"};
  let data;
  try{data=JSON.parse(text);}catch(e){return {ok:false,error:"to nie jest poprawny JSON"};}
  let st=null;
  if(data&&data.format===SAVE_FORMAT){
    if(data.version>SAVE_FORMAT_VERSION)
      return {ok:false,error:"zapis z nowszej wersji gry (v"+data.version+")"};
    st=data.state;
  }else if(data&&typeof data==="object"&&data.day!=null&&data.needs){
    st=data; /* goły stan z localStorage też przyjmujemy */
  }else return {ok:false,error:"nie rozpoznaję formatu zapisu Nadii"};
  const problem=validateImportedState(st);
  if(problem)return {ok:false,error:problem};
  /* kopia bezpieczeństwa bieżącego zapisu przed podmianą */
  try{const cur=localStorage.getItem(SAVE_KEY);
    if(cur)localStorage.setItem(SAVE_KEY+"-backup-before-import",cur);}catch(e){}
  S=normalizeState(Object.assign(defaultState(),st));
  selectedMode=S.mode;saveSettings({mode:S.mode});
  save();
  setScene(S.loc||"home","nadia",npcAt(S.loc||"home"));
  if(S.pos3d&&window.G3D&&window.G3D.restorePos)window.G3D.restorePos(S.pos3d);
  renderHUD();renderActions();
  toast("zapis wczytany 💾 dzień "+S.day+" — witaj z powrotem, nadia");
  return {ok:true,day:S.day,mode:S.mode};
}
let toastLater=null,toastTimer=null;
function toast(t){const el=$("toast");el.textContent=t;el.classList.remove("hidden");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add("hidden"),3400);}
/* DŹWIĘK */
let AC=null;
function beep(f,d=.12,type="sine",g=.06){if(S.muted)return;try{
  AC=AC||new(window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.value=f;
  gn.gain.setValueAtTime(g,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
  o.connect(gn).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const sfx={click:()=>beep(660,.07,"triangle",.04),good:()=>{beep(880,.1);setTimeout(()=>beep(1174,.14),90);},
  bad:()=>beep(220,.18,"sawtooth",.04),coin:()=>{beep(988,.08,"square",.03);setTimeout(()=>beep(1318,.12,"square",.03),70);}};
/* CZAS / POTRZEBY */
function fmtTime(){const h=Math.floor(S.minutes/60)%24,m=S.minutes%60;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");}
function advance(min){
  S.minutes+=min;
  const d=(min/60)*modeCfg().needScale;
  S.needs.energia=clamp(S.needs.energia-d*4.2,0,100);
  S.needs.sytosc=clamp(S.needs.sytosc-d*5,0,100);
  S.needs.higiena=clamp(S.needs.higiena-d*2.6,0,100);
  S.needs.spoleczne=clamp(S.needs.spoleczne-d*3,0,100);
  if(S.needs.sytosc<20||S.needs.energia<15)S.needs.nastroj=clamp(S.needs.nastroj-d*4,0,100);
  S.cleanliness=clamp((S.cleanliness==null?45:S.cleanliness)-d*1.6,0,100);
  const floor=modeCfg().needFloor;
  if(floor)for(const k of Object.keys(S.needs))S.needs[k]=Math.max(S.needs[k],floor);
  renderMess();
  if(S.minutes>=24*60){S.minutes-=24*60;}
  renderHUD();save();
}
function need(k,v){const floor=v<0?modeCfg().needFloor:0;
  S.needs[k]=clamp(S.needs[k]+v,floor,100);}
function addMoney(v){S.money+=v;if(v>0)S.stats.earned+=v;else S.stats.spent-=v;
  if(S.money>=1500)unlock("rich");renderHUD();}
function addRel(who,v){S.rel[who]=clamp((S.rel[who]||0)+v,0,100);if(S.rel[who]>=80)unlock("friend");}
function addXP(v){S.xp+=v;while(S.xp>=S.level*100){S.xp-=S.level*100;S.level++;toast("poziom "+S.level+"! no proszę, rosnę w siłę");sfx.good();}}
function unlock(id){if(S.ach.includes(id))return;S.ach.push(id);
  const a=ACH.find(x=>x.id===id);if(a)toast("🏆 osiągnięcie: "+a.name);sfx.good();save();}
/* SCENA */
let curChar="nadia",curChar2=null;
function setScene(loc,char,char2){
  S.loc=loc;curChar=char||"nadia";curChar2=char2||null;
  if(window.G3D&&window.G3D.ready){window.G3D.setLocation(loc,char2);
    applyLight();renderHUD();renderActions();renderMess();return;}
  const bg=$("bg");bg.style.opacity=0;
  setTimeout(()=>{bg.src=LOCS[loc].bg;bg.onload=()=>bg.style.opacity=1;setTimeout(()=>bg.style.opacity=1,350);},180);
  const c1=$("charImg");c1.src=charImgSrc(curChar);c1.style.opacity=1;
  const c2=$("charImg2");
  if(curChar2){c2.src=CHARS[curChar2].img;c2.classList.remove("hidden");}else c2.classList.add("hidden");
  placeChars();renderHotspots();renderMess();startNpcWander();
  applyLight();renderHUD();renderActions();
}
function applyLight(){
  if(window.G3D&&window.G3D.ready)window.G3D.setTimeWeather(S.minutes,S.weather);
  const h=S.minutes/60;let tint="transparent",bright=1;
  if(h<5||h>=22){tint="rgba(8,10,40,.52)";bright=.72;}
  else if(h<7.5){tint="rgba(255,150,90,.18)";bright=.92;}
  else if(h>=18.5){tint="rgba(255,110,60,.22)";bright=.88;}
  else if(h>=17){tint="rgba(255,180,90,.12)";}
  if(S.weather==="rain")bright*=.85;
  $("tint").style.background=tint;
  $("bg").style.filter="brightness("+bright+")";
  renderWeather();
}
function renderWeather(){
  const fx=$("weatherFx");fx.innerHTML="";
  if(S.weather==="sun")return;
  const n=S.weather==="rain"?70:45;
  for(let i=0;i<n;i++){const p=document.createElement("i");
    const s=S.weather==="rain"?2:rnd(3,7);
    p.style.width=s+"px";p.style.height=(S.weather==="rain"?14:s)+"px";
    p.style.left=rnd(0,100)+"%";
    p.style.background=S.weather==="rain"?"rgba(170,200,255,.55)":"rgba(255,255,255,.85)";
    p.style.animationDuration=rnd(.7,1.8)+"s";p.style.animationDelay=(-rnd(0,2))+"s";
    fx.appendChild(p);}
}
const NEED_LABELS={energia:"⚡ energia",sytosc:"🍽️ sytość",higiena:"🛁 higiena",nastroj:"😊 nastrój",spoleczne:"💬 ludzie",kondycja:"💪 kondycja"};
function renderHUD(){
  $("hudDay").textContent="dzień "+S.day;
  $("hudClock").textContent=fmtTime();
  $("hudWeather").textContent={sun:"☀️",cloud:"☁️",rain:"🌧️",snow:"❄️"}[S.weather]||"☀️";
  $("hudLoc").textContent=LOCS[S.loc].em+" "+LOCS[S.loc].name;
  const showDay=modeCfg().showDay;
  $("hudShow").textContent=S.showDone?"po pokazie ✨ tryb swobodny":
    showDay==null?(S.mode==="explore"?"eksploracja 🌆 bez presji":"FREEPLAY ✨ pokaz kiedy chcesz"):
    (S.day<showDay?"wielki pokaz za "+(showDay-S.day)+" dni":"DZIŚ WIELKI POKAZ 💃");
  $("hudMoney").textContent="💰 "+S.money+" zł";
  $("needs").innerHTML=Object.keys(NEED_LABELS).map(k=>{
    const v=Math.round(S.needs[k]);
    return `<div class="need ${v<25?"low":""}"><span>${NEED_LABELS[k]}</span><div class="bar"><div class="fill" style="width:${v}%"></div></div><b>${v}</b></div>`;
  }).join("");
  applyLightSoft();
}
let lightBusy=false;
function applyLightSoft(){if(lightBusy)return;lightBusy=true;setTimeout(()=>{lightBusy=false;applyLight();},60);}
/* DIALOGI */
let dlgQueue=[],dlgDone=null;
function say(lines,done){dlgQueue=lines.slice();dlgDone=done||null;
  $("actions").classList.add("hidden");$("dialog").classList.remove("hidden");nextLine();}
function nextLine(){
  if(!dlgQueue.length){$("dialog").classList.add("hidden");renderActions();
    const d=dlgDone;dlgDone=null;if(d)d();return;}
  const [who,text,choices]=dlgQueue.shift();
  if(CHARS[who]){curChar=who;$("charImg").src=charImgSrc(who);gestureTalk();
    const dp=$("dlgPortrait");if(dp)dp.src=charImgSrc(who);
    if(window.G3D&&window.G3D.ready)window.G3D.talk(who);}
  $("dlgName").textContent=CHARS[who]?CHARS[who].name:who;
  $("dlgText").textContent=text;
  const box=$("dlgChoices");box.innerHTML="";
  if(choices&&choices.length){
    $("dlgNext").classList.add("hidden");
    choices.forEach(c=>{const b=document.createElement("button");b.textContent=c[0];
      b.onclick=()=>{sfx.click();if(c[1])c[1]();nextLine();};box.appendChild(b);});
  }else $("dlgNext").classList.remove("hidden");
}
$("dlgNext").onclick=()=>{sfx.click();nextLine();};
document.addEventListener("keydown",e=>{
  if(!$("rhythm").classList.contains("hidden"))return;
  if(e.code==="Space"||e.code==="Enter"){
    if(!$("dialog").classList.contains("hidden")&&$("dlgNext").offsetParent!==null){e.preventDefault();nextLine();}
  }
});
/* NPC — kto gdzie o której (v8.5: pełne harmonogramy dnia).
   Ta sama tabela w sim-core.js (NPC_SCHEDULE) — test smoke pilnuje zgodności.
   Godziny [od, do) czasu gry; poza planem postać jest „w domu" (niewidoczna). */
const NPC_SCHEDULE={
  julia:  [[7.5,8,"cafe"],[8,18,"artiaRec"],[18,20,"mall"],[20,22,"restaurant"]],
  maja:   [[9,12,"park"],[12,16,"oldtown"],[16,20,"artia"],[20,22,"theatre"]],
  oliwia: [[8,9.5,"gym"],[9.5,13,"park"],[15,19.5,"artia"],[19.5,21,"bulwary"]],
  basia:  [[9,11,"shop"],[11,15,"cafe"],[15,18,"locker"],[18,20,"mall"],[20,22,"cinema"]],
  piotrek:[[8,10,"street"],[12,14,"cafe"],[16,17.5,"park"],[17.5,19.5,"bulwary"],[19.5,22,"bridge"],[22,24,"office"],[0,6,"office"]],
};
function npcWhere(who,hour){
  const h=hour!=null?hour:S.minutes/60;
  for(const [a,b,loc] of (NPC_SCHEDULE[who]||[])) if(h>=a&&h<b) return loc;
  return null;
}
function npcAt(loc){
  for(const who of Object.keys(NPC_SCHEDULE))
    if(npcWhere(who)===loc) return who;
  return null;
}
function npcPlan(who){return (NPC_SCHEDULE[who]||[]).map(([a,b,loc])=>({from:a,to:b,loc}));}
function travelCost(from,to,mode){
  const a=LOCS[from],b=LOCS[to];
  const dist=Math.hypot(a.x-b.x,a.y-b.y);
  const scale=modeCfg().travelScale;
  if(mode==="metro")return{cost:Math.round((S.owned.includes("bike")?0:5)*scale),min:Math.round(8+dist*.35)};
  if(mode==="taxi")return{cost:Math.round((12+dist*.5)*scale),min:Math.round(6+dist*.3)};
  return{cost:0,min:Math.round(dist*(S.owned.includes("bike")?.55:1.15))};
}
function travel(to,mode){
  mode=mode||"walk";
  if(to==="paris"&&S.paris<2500&&S.mode!=="explore"){toast("paryż poczeka. najpierw odłóż 2500 zł, nadia");return;}
  const t=travelCost(S.loc,to,mode);
  if(S.money<t.cost){toast("ej, brak kasy na przejazd. serio?");sfx.bad();return;}
  addMoney(-t.cost);advance(t.min);
  const npc=npcAt(to);
  setScene(to,"nadia",npc);
  closeModal();sfx.click();
  if(to==="paris")parisEnding();
  else if(npc&&!S.metToday[npc+to]){S.metToday[npc+to]=1;meetNPC(npc);}
  save();
}

/* v8.3: kontekst rozmowy dla silnika dialogów (pogoda/pora/miejsce/relacja) */
function chatCtx(who){
  return {day:S.day,minutes:S.minutes,loc:S.loc,mode:S.mode,
    weather:S.weather==="cloud"?"cloudy":S.weather,
    mood:S.needs?S.needs.nastroj:null,
    rel:who&&S.rel?S.rel[who]:null};
}
/* v8.3: dodatkowe warianty powitań — rotacja wg dnia i relacji,
   styl Nadii jak w rozmowach z Piotrkiem, bez powtarzania tych samych zdań */
const MEET_EXTRA={
  piotrek:[["piotrek","o, jesteś. kawa czy spacer, wybieraj"],["nadia","kawa. i nie znikaj mi potem bez wieści"]],
  julia:[["julia","Nadia, dobrze że jesteś. Grafik czeka"],["nadia","julia, ty i ten grafik. kocham cię za to"]],
  basia:[["basia","nadiaaa, w końcu! opowiadaj wszystko"],["nadia","basia, oddychaj, wszystko ci opowiem przy kawie"]],
  oliwia:[["oliwia","ej, właśnie ćwiczyłam twój krok"],["nadia","pokażesz mi, bo ja już nie wiem czy dobrze robię"]],
  maja:[["maja","nadia, mam pomysł na twój pokaz"],["nadia","maja, jak ty tak mówisz, to ja się stresuję i cieszę naraz"]],
};
function meetNPC(who){
  const lines={
    piotrek:[["piotrek","ej. jesteś. już myślałem że znowu zniknęłaś bez wieści"],
      ["nadia","nie znikam. tylko czasem śpię jak człowiek, wyobraź sobie"],
      ["piotrek","dobra, dobra. kawa? spacer? czy najpierw ratujemy twój nastrój"]],
    julia:[["julia","nadia. grafik ogarnięty, twoja grupa bez zmian"],
      ["nadia","julia, ty jesteś moim aniołem stróżem, serio"],
      ["julia","wiem. i pamiętaj o próbie przed pokazem"]],
    basia:[["basia","nadiaaa. siadaj, opowiadaj co u dzieciaków"],
      ["nadia","dzieciaki mają więcej energii niż ja po kawie. a to wyczyn"]],
    oliwia:[["oliwia","ćwiczyłam ten krok z wczoraj. dzieciaki padną. w dobrym sensie"],
      ["nadia","pokażesz mi potem, bo ja już nie wiem czy dobrze robię"]],
    maja:[["maja","nadia. słyszałam że twoja grupa robi furorę. muszę to zobaczyć"],
      ["nadia","maja, jak ty tak mówisz to ja się stresuję podwójnie"]],
  };
  const base=lines[who]||[["nadia","o, ktoś tu jest. miło."]];
  const extra=MEET_EXTRA[who];
  const useExtra=extra&&((S.day+Math.round((S.rel[who]||0)/10))%2===0);
  say(useExtra?base.concat([extra]):base,
    ()=>{addRel(who,2);need("spoleczne",10);
      /* v8.3: spotkanie w świecie → wiadomość na telefonie po czasie */
      if(window.PHONE&&window.PHONE.event)window.PHONE.event("meet",who);});
}
/* AKCJE */
function actBtn(label,fn,dis){return{label,fn,dis:!!dis};}
function renderActions(){
  const box=$("actions");box.innerHTML="";
  if(!$("dialog").classList.contains("hidden")){box.classList.add("hidden");return;}
  box.classList.remove("hidden");
  const h=S.minutes/60,npc=npcAt(S.loc);
  const A=[];
  const talk=who=>actBtn("💬 porozmawiaj: "+CHARS[who].name,()=>talkNPC(who));
  if(npc)A.push(talk(npc));
  const L=S.loc;
  if(L==="home"){
    A.push(actBtn("🐱 kot puszek",catAction));
    A.push(actBtn("🛋️ relaks na sofie",()=>{advance(45);need("nastroj",14);need("energia",8);say([["nadia","chwila nicnierobienia. zasłużyłam. chyba."]]);}));
    A.push(actBtn("🧹 sprzątaj mieszkanie",performClean));
    A.push(actBtn("📱 post na social media",postSocial));
  }
  if(L==="bedroom"){
    A.push(actBtn("😴 śpij (nowy dzień)",sleep));
    A.push(actBtn("⏰ drzemka 1h",()=>{advance(60);need("energia",22);toast("drzemka zaliczona. mózg działa.");}));
    A.push(actBtn("👗 garderoba — stroje",openWardrobe));
    A.push(actBtn("💄 makijaż / looki",openMakeup));
  }
  if(L==="kitchen"){
    A.push(actBtn("🍳 śniadanie / gotuj",cook));
    A.push(actBtn("☕ kawa w domu",()=>{advance(15);need("energia",12);need("nastroj",6);toast("kawa. życie wraca.");}));
  }
  if(L==="bathroom"){
    A.push(actBtn("🚿 prysznic",()=>{advance(25);need("higiena",45);need("nastroj",8);say([["nadia","czysta, pachnąca, gotowa. no prawie."]]);}));
    A.push(actBtn("🛁 kąpiel relaks",()=>{advance(60);need("higiena",40);need("nastroj",18);need("energia",6);toast("spa w domu. polecam.");}));
  }
  if(L==="makeup"){
    A.push(actBtn("💄 makijaż / looki",openMakeup));
    A.push(actBtn("💋 klientka na czas",makeupClient));
  }
  if(L==="artia"){
    A.push(actBtn("💃 prowadź zajęcia hip-hop",()=>startRhythm("zajęcia z dzieciakami","class")));
    A.push(actBtn("🎵 próba do pokazu",()=>startRhythm("próba do pokazu","rehearsal")));
    A.push(actBtn("🏆 warsztaty / konkurs",()=>startRhythm("warsztaty","workshop")));
    if(showAvailable())A.push(actBtn("🌟 WIELKI POKAZ",startShow));
  }
  if(L==="artiaRec"){
    A.push(actBtn("📋 grafik i sprawy",()=>say([["julia","nadia, grafik masz na telefonie. i nie spóźnij się na próbę"],
      ["nadia","ja? spóźnić? nigdy. prawie nigdy."]],()=>addRel("julia",2))));
    A.push(actBtn("💰 odbierz wypłatę",collectPay));
  }
  if(L==="locker")A.push(actBtn("👟 przebierz się",()=>{advance(10);need("higiena",-5);need("nastroj",6);toast("strój taneczny on. lecimy.");}));
  if(L==="cafe"){
    A.push(actBtn("☕ kawa (14 zł)",()=>buyFood(14,"kawa",{energia:16,nastroj:10})));
    A.push(actBtn("🍰 ciasto (18 zł)",()=>buyFood(18,"ciasto",{sytosc:22,nastroj:14})));
    if(npc==="piotrek")A.push(actBtn("❤️ kawa z piotrkiem",()=>coffeePiotrek()));
  }
  if(L==="restaurant"){
    A.push(actBtn("🍝 obiad (55 zł)",()=>buyFood(55,"obiad",{sytosc:55,nastroj:16})));
    if(npcAt("cafe")==="piotrek"||S.rel.piotrek>60)A.push(actBtn("🌹 kolacja z piotrkiem (90 zł)",dinnerPiotrek,S.money<90));
  }
  if(L==="shop"||L==="mall")A.push(actBtn("🛒 zakupy",openShop));
  if(L==="mall")A.push(actBtn("👗 przymierzalnia / garderoba",openWardrobe));
  if(L==="gym"){
    A.push(actBtn("🏋️ trening",()=>{advance(60);need("kondycja",18);need("energia",-14);S.skills.kondycja+=2;need("higiena",-12);toast("trening zrobiony. jutro zakwasy, dziś duma.");}));
    A.push(actBtn("🧘 joga",()=>{advance(45);need("nastroj",16);need("kondycja",8);toast("oddech. spokój. zen nadia.");}));
  }
  if(L==="cinema")A.push(actBtn("🎬 film (28 zł)",()=>{if(S.money<28)return toast("brak kasy na bilet. serio?");
    addMoney(-28);advance(120);need("nastroj",22);need("spoleczne",6);say([["nadia","dobry film. płakałam trochę, ale cicho."]]);}));
  if(L==="theatre"){
    A.push(actBtn("🎭 próba na scenie",()=>startRhythm("próba na scenie","rehearsal")));
    if(showAvailable())A.push(actBtn("🌟 WIELKI POKAZ",startShow));
  }
  if(["bulwary","bridge","beach","park","lazienki","oldtown","street","estate"].includes(L)){
    A.push(actBtn("🚶 spacer",()=>{advance(40);need("nastroj",12);need("kondycja",6);need("spoleczne",4);
      say([["nadia",pick(["warszawa potrafi być ładna. czasem nawet bardzo.","głowa przewietrzona. wracamy do życia.","takie spacery to ja rozumiem."])] ]);}));
    A.push(actBtn("📸 zdjęcie na social media",postSocial));
    if(npc==="piotrek")A.push(actBtn("❤️ spacer z piotrkiem",walkPiotrek));
  }
  if(L==="beach")A.push(actBtn("🏖️ opalanie / relaks",()=>{advance(70);need("nastroj",18);need("energia",8);toast("plaża w mieście. geniusz.");}));
  if(L==="office"){
    A.push(actBtn("🛡️ odwiedź piotrka na dyżurze",visitPiotrekWork));
  }
  if(L==="metro"||L==="metroWagon")A.push(actBtn("🚇 jedź metrem (mapa)",openMap));
  if(L==="station")A.push(actBtn("🚆 sprawdź pociągi / paryż",()=>say([["nadia","paryż... 2500 zł i jadę. cel jest cel. odłożone: "+S.paris+" zł"] ])));
  if(L==="paris")A.push(actBtn("🗼 zwiedzaj paryż",()=>{advance(90);need("nastroj",30);say([["nadia","jestem w paryżu. JA. W PARYŻU."]]);}));
  A.push(actBtn("🗺️ mapa / podróż",openMap));
  A.forEach(a=>{const b=document.createElement("button");b.textContent=a.label;b.disabled=a.dis;
    b.onclick=()=>{sfx.click();a.fn();};box.appendChild(b);});
}
function buyFood(price,name,eff){
  if(S.money<price){toast("ej, brak kasy. serio?");sfx.bad();return;}
  addMoney(-price);advance(30);
  Object.keys(eff).forEach(k=>need(k,eff[k]));
  toast(name+" zaliczone. "+pick(["pyszne.","życie jest lepsze.","dokładnie tego trzeba było."]));sfx.coin();
}
function cook(){animateAct("cook",["🍳","💨","🥘"],28);
  if(S.fridge<=0){toast("lodówka pusta. zakupy, nadia, zakupy");return;}
  S.fridge--;advance(35);need("sytosc",45);need("nastroj",8);
  say([["nadia","ugotowałam. sama. jestem dorosła, szok."]]);
}
function catAction(){animateAct("cat",["🐱","❤️","💗"],30);
  say([["nadia","puszek. chodź tu. no chodź."]],()=>{
    S.catFed++;if(S.catFed>=5)unlock("cat");
    need("nastroj",14);need("spoleczne",8);advance(20);
    toast("kot nakarmiony i pogłaskany. mruczy. 🐱");sfx.good();
  });
}
function postSocial(){
  advance(20);
  const gain=Math.round(rnd(8,40)*(1+S.skills.charyzma/60));
  S.followers+=gain;need("spoleczne",10);need("nastroj",8);
  if(S.followers>=1000)unlock("star");
  toast("post wrzucony. +"+gain+" obserwujących 📱");sfx.good();save();
}
function collectPay(){
  /* v8.2: wypłata raz dziennie (koniec farmienia), bonus za zajęcia z limitem */
  if(S.lastPayDay===S.day){
    say([["julia","nadia, wypłata już dziś była. jutro kolejna, obiecuję"],
      ["nadia","dobra, dobra. sprawdzam tylko, czy system działa. działa."]]);
    return;
  }
  S.lastPayDay=S.day;
  const pay=120+S.rank*60+Math.min(S.classes,20)*5;
  addMoney(pay);sfx.coin();save();
  say([["julia","wypłata poszła, nadia. "+pay+" zł. nie wydaj wszystkiego na kosmetyki"],
    ["nadia","julia. ja? kosmetyki? ...dobra, może trochę."]]);
}
function talkNPC(who){
  if(S.talkedToday[who]){
    /* ponowna rozmowa: silnik czatu, bez powtórek, z pamięcią tematów */
    need("spoleczne",8);
    if(window.ChatEngine){
      S.phone=S.phone||{};S.phone.dmMemory=S.phone.dmMemory||{};
      const mem=S.phone.dmMemory[who]=S.phone.dmMemory[who]||{};
      const opener=ChatEngine.initiative(who,chatCtx(who));
      const res=ChatEngine.reply(who,"ej, co tam",mem,chatCtx(who));
      say([[who,opener]].concat(res.messages.slice(0,2).map(m=>[who,m])),
        ()=>{addRel(who,2);need("nastroj",4);});
    }else toast(CHARS[who].name+": już gadałyśmy dziś, ale miło że wpadłaś");
    return;}
  S.talkedToday[who]=1;advance(25);need("spoleczne",16);
  const low=S.needs.nastroj<35;
  const D={
    piotrek:[["piotrek",low?"ej. widzę że coś nie tak. gadaj, co się dzieje":"no cześć. jak tam dzieciaki, żyjesz?"],
      ["nadia",low?"stresuję się pokazem. i w ogóle wszystkim.":"żyję. ledwo, ale żyję. a ty? znowu dyżur?"],
      ["piotrek",low?"hej. oddychaj. ogarniesz to, a jak nie, to jestem. zawsze":"dyżur jak dyżur. ale dla ciebie zawsze mam czas"],
      ["nadia","wiem. dlatego cię lubię, wiesz?"]],
    julia:[["julia","nadia, próba jutro o 16. i weź wodę, ostatnio zapomniałaś"],
      ["nadia","julia, ty pamiętasz wszystko. ja pamiętam choreografię. podział ról idealny"]],
    basia:[["basia","nadia, twoja grupa to hit. dzieciaki cię uwielbiają"],
      ["nadia","bo ja je też. nawet jak krzyczą. zwłaszcza wtedy"]],
    oliwia:[["oliwia","robimy kiedyś wspólne zajęcia? commercial + hip-hop?"],
      ["nadia","oliwia. TAK. to będzie ogień"]],
    maja:[["maja","twoja choreografia ma coś w sobie, nadia. serio"],
      ["nadia","maja, przestań, bo się zarumienię. i dziękuję"]],
  };
  say(D[who],()=>{addRel(who,4);need("nastroj",8);});
}
function coffeePiotrek(){advance(50);need("spoleczne",22);need("nastroj",16);need("energia",10);
  say([["piotrek","kawa dla ciebie. taka jak lubisz"],
    ["nadia","pamiętasz jak lubię. no proszę"],
    ["piotrek","pamiętam wszystko co ważne"]],()=>addRel("piotrek",6));}
function walkPiotrek(){advance(55);need("spoleczne",22);need("nastroj",18);need("kondycja",6);
  setScene(S.loc,"nadia","piotrek");
  say([["nadia","lubię tak chodzić bez celu. z tobą zwłaszcza"],
    ["piotrek","to chodźmy częściej. umowa?"],
    ["nadia","umowa. tylko nie znikaj mi znowu bez wieści"],
    ["piotrek","nie zniknę. obiecuję"]],()=>addRel("piotrek",7));}
function dinnerPiotrek(){if(S.money<90)return;addMoney(-90);advance(90);
  need("sytosc",55);need("nastroj",24);need("spoleczne",24);setScene("restaurant","nadia","piotrek");
  say([["piotrek","dziś ja stawiam. bez dyskusji"],
    ["nadia","piotrek... dobra. ale następnym razem ja"],
    ["piotrek","zobaczymy. jedz, bo wystygnie"]],()=>addRel("piotrek",9));}
function visitPiotrekWork(){
  const h=S.minutes/60;
  if(!(h>=20||h<6)){say([["nadia","piotrka jeszcze nie ma na dyżurze. przyjdę wieczorem."]]);return;}
  advance(45);need("spoleczne",20);need("nastroj",14);setScene("office","nadia","piotrek");
  say([["piotrek","nadia? co ty tu robisz o tej porze"],
    ["nadia","przyniosłam ci kawę. i siebie. głównie siebie"],
    ["piotrek","najlepszy dyżur w życiu, serio"]],()=>addRel("piotrek",8));
}
function parisEnding(){
  unlock("paris");need("nastroj",40);
  say([["nadia","paryż. naprawdę tu jestem."],
    ["nadia","odkładałam, pracowałam, nie spałam... i warto było."],
    ["piotrek","(wiadomość) wyślij zdjęcie. i wracaj szybko, tęsknię"]]);
}
/* MODAL */
function openModal(title,html){$("modalTitle").textContent=title;$("modalBody").innerHTML=html;$("modalWrap").classList.remove("hidden");}
function closeModal(){$("modalWrap").classList.add("hidden");}
$("modalClose").onclick=closeModal;
$("modalWrap").addEventListener("click",e=>{if(e.target.id==="modalWrap")closeModal();});
/* MAPA: jedna definicja openMap jest niżej (v5, z pinami i filtrami) */
/* SKLEP */
function openShop(){
  let html=`<p class="small">masz ${S.money} zł. nadia, tylko rozsądnie. ...żartuję, bierz co chcesz.</p><div class="grid" style="margin-top:12px">`;
  SHOP.forEach(it=>{const owned=S.owned.includes(it.id);
    html+=`<div class="card"><div class="em">${it.em}</div><h3>${it.name}</h3><p>${it.desc}</p>
      <button ${owned||S.money<it.price?"disabled":""} onclick="buyItem('${it.id}')">${owned?"masz już":it.price+" zł"}</button></div>`;});
  html+=`<div class="card"><div class="em">🛒</div><h3>zakupy spożywcze</h3><p>lodówka na 3 dni gotowania</p>
    <button ${S.money<70?"disabled":""} onclick="buyGroceries()">70 zł</button></div>`;
  html+=`<div class="card"><div class="em">🗼</div><h3>oszczędzaj na paryż</h3><p>odłożone: ${S.paris} / 2500 zł</p>
    <button ${S.money<100?"disabled":""} onclick="saveParis()">odłóż 100 zł</button></div>`;
  html+="</div>";
  openModal("🛒 sklep",html);
}
function buyItem(id){const it=SHOP.find(x=>x.id===id);if(!it||S.money<it.price)return;
  addMoney(-it.price);S.owned.push(id);sfx.coin();
  if(id==="lipstick"){S.skills.makijaz+=3;need("nastroj",10);}
  if(id==="shoes"){S.skills.kondycja+=3;need("kondycja",10);}
  if(id==="perfume")S.skills.charyzma+=4;
  if(id==="cattoy")need("nastroj",8);
  toast("kupione: "+it.name+" "+it.em);openShop();save();}
function buyGroceries(){if(S.money<70)return;addMoney(-70);S.fridge+=3;toast("lodówka pełna. dorosłość level up.");openShop();save();}
function saveParis(){if(S.money<100)return;addMoney(-100);S.paris+=100;
  if(S.paris>=2500){unlock("paris");toast("🗼 masz na paryż! jedź z mapy!");}
  else toast("paryż: "+S.paris+" / 2500 zł");openShop();save();}
/* MAKIJAŻ */
function openMakeup(){
  const look=LOOKS.find(l=>l.id===S.look)||LOOKS[0];
  let html=`<div class="makeupWrap"><div class="faceBox">
    <img src="assets/nadia-face.webp" alt="nadia" style="filter:${look.filter}">
    <div class="ov" style="background:radial-gradient(ellipse 34% 16% at 50% 62%, ${look.lip} 0%, transparent 70%);opacity:.55"></div>
    <div class="ov" style="background:radial-gradient(ellipse 46% 12% at 50% 38%, ${look.eye} 0%, transparent 75%);opacity:.8"></div>
    <div class="ov" style="background:radial-gradient(ellipse 60% 18% at 50% 52%, ${look.blush} 0%, transparent 75%)"></div>
    </div><div class="lookBtns"><p class="small">wybierz look. makijaż to moja supermoc, serio.</p>`;
  LOOKS.forEach(l=>{html+=`<button class="${l.id===S.look?"on":""}" onclick="setLook('${l.id}')">${l.em} ${l.name}</button>`;});
  html+=`<p class="small">umiejętność makijażu: ${S.skills.makijaz}</p></div></div>`;
  openModal("💄 makijaż nadii",html);
}
function setLook(id){S.look=id;advance(20);need("nastroj",10);S.skills.makijaz+=1;
  if(!S.looksTried.includes(id)){S.looksTried.push(id);if(S.looksTried.length>=4)unlock("look");}
  if(window.G3D&&window.G3D.ready)window.G3D.setMakeup(id);
  toast("look gotowy. wyglądam... no. wyglądam.");sfx.good();openMakeup();save();}
function makeupClient(){
  advance(45);const pay=Math.round(80+S.skills.makijaz*2+rnd(0,40));
  addMoney(pay);S.skills.makijaz+=2;need("spoleczne",8);sfx.coin();
  say([["nadia","klientka zachwycona. makijaż na czas? proszę bardzo. +"+pay+" zł"]]);
}
/* TELEFON */
function openPhone(tab){
  tab=tab||"msgs";
  const tabs=[["msgs","💬 wiadomości"],["social","📱 social"],["bank","🏦 bank"],["rel","❤️ relacje"],["stats","📊 ja"]];
  let html=`<div class="tabs">`+tabs.map(t=>`<button class="${t[0]===tab?"on":""}" onclick="openPhone('${t[0]}')">${t[1]}</button>`).join("")+"</div>";
  if(tab==="msgs"){
    const threads=[
      {from:"piotrek",msgs:["ej","żyjesz?","jak tam przed pokazem","jak coś to jestem, wiesz"]},
      {from:"julia",msgs:["nadia","grafik na jutro gotowy","twoja grupa bez zmian","i weź wodę!!"]},
      {from:"basia",msgs:["nadiaaa","kawa jutro?","opowiesz mi o dzieciakach"]},
      {from:"oliwia",msgs:["ćwiczyłam krok","dzieciaki padną","w dobrym sensie oczywiście"]},
      {from:"maja",msgs:["widziałam twoją choreo","nadia. serio. wow"]},
    ];
    threads.forEach(t=>{html+=`<div class="msgFrom">${t.from}</div>`;
      t.msgs.forEach(m=>html+=`<div class="msg">${m}</div>`);
      html+=`<div class="msg me">${pick(["dobra, ogarniam","kocham cię za to","serio? no to super","będę, obiecuję","ej, dziękuję"])}</div>`;});
  }
  if(tab==="social"){
    html+=`<div class="row"><span>obserwujący</span><b>${S.followers}</b></div>
      <div class="row"><span>post z lookiem / tańcem / kotem</span><button onclick="postSocial();openPhone('social')">wrzuć post</button></div>
      <p class="small">kot daje najwięcej lajków. zawsze. niesprawiedliwe, ale prawdziwe.</p>`;
  }
  if(tab==="bank"){
    html+=`<div class="row"><span>gotówka</span><b>${S.money} zł</b></div>
      <div class="row"><span>paryż 🗼</span><b>${S.paris} / 2500 zł</b></div>
      <div class="row"><span>czynsz</span><b>220 zł co 7 dni (dzień ${S.rentDue})</b></div>
      <div class="row"><span>zarobione łącznie</span><b>${S.stats.earned} zł</b></div>
      <div class="row"><span>wydane łącznie</span><b>${S.stats.spent} zł</b></div>
      <div class="row"><span>odłóż na paryż</span><button onclick="saveParis();openPhone('bank')">100 zł</button></div>`;
  }
  if(tab==="rel"){
    Object.keys(S.rel).forEach(k=>{const v=Math.round(S.rel[k]);
      html+=`<div class="need"><span>${CHARS[k].name}</span><div class="bar"><div class="fill" style="width:${v}%"></div></div><b>${v}</b></div>`;});
    html+=`<p class="small">piotrek to moja osoba. reszta ekipy też, ale on... no wiecie.</p>`;
  }
  if(tab==="stats"){
    html+=`<div class="row"><span>poziom</span><b>${S.level} (xp ${S.xp})</b></div>
      <div class="row"><span>ranga w artii</span><b>${RANKS[S.rank]}</b></div>
      <div class="row"><span>taniec / makijaż / charyzma / kondycja</span><b>${S.skills.taniec} / ${S.skills.makijaz} / ${S.skills.charyzma} / ${S.skills.kondycja}</b></div>
      <div class="row"><span>poprowadzone zajęcia</span><b>${S.classes}</b></div>
      <h3 style="margin:14px 0 6px">🏆 osiągnięcia ${S.ach.length}/${ACH.length}</h3>`+
      ACH.map(a=>`<div class="row"><span>${S.ach.includes(a.id)?"✅":"⬜"} ${a.name}</span><span class="small">${a.desc}</span></div>`).join("");
  }
  openModal("📱 telefon",html);
}
/* RYTM */
let R=null,lastRhythmQuit=false;
function startRhythm(title,kind){
  const diff={class:1,rehearsal:1.3,workshop:1.6,show:1.9}[kind]||1;
  const notes=[];const total=Math.round(36*diff);
  for(let i=0;i<total;i++)notes.push({lane:Math.floor(rnd(0,4)),t:900+i*(620/diff)+rnd(-60,60),hit:false,missed:false});
  R={title,kind,notes,start:performance.now(),score:0,combo:0,maxCombo:0,hitCount:0,raf:0};
  $("rTitle").textContent=title;$("rScore").textContent="0";$("rCombo").textContent="";
  $("rhythm").classList.remove("hidden");$("actions").classList.add("hidden");
  drawRhythm();
}
function endRhythm(quit){
  lastRhythmQuit=!!quit;
  cancelAnimationFrame(R.raf);$("rhythm").classList.add("hidden");
  const total=R.notes.length,pct=total?Math.round(R.hitCount/total*100):0;
  const kind=R.kind;R=null;
  if(quit){toast("przerwane. zdarza się.");renderActions();return;}
  advance(kind==="show"?90:60);
  need("energia",-16);need("higiena",-10);S.skills.taniec+=2;S.stats.notes+=pct;
  if(pct>=90)unlock("perfect");
  let pay=0;
  if(kind==="class"){S.classes++;unlock("first-class");pay=Math.round(90+pct*1.2+S.rank*30);}
  if(kind==="workshop")pay=Math.round(150+pct*1.8);
  if(kind==="rehearsal"){need("nastroj",10);addXP(30);}
  if(pay){addMoney(pay);sfx.coin();}
  addXP(pct);
  if(S.classes>=5&&S.rank<1){S.rank=1;toast("awans! "+RANKS[1]+" 🎉");}
  if(S.classes>=12&&S.rank<2){S.rank=2;toast("awans! "+RANKS[2]+" 🎉");}
  const mood=S.needs.nastroj<30?" zmęczona jestem, ale dzieciaki szczęśliwe.":"";
  say([["nadia","koniec. wynik "+pct+"%."+(pay?" zarobiłam "+pay+" zł.":"")+mood]],()=>renderActions());
  save();
}
function drawRhythm(){
  if(!R)return;
  const cv=$("rCanvas"),ctx=cv.getContext("2d");
  const W=cv.width,H=cv.height,now=performance.now()-R.start;
  ctx.clearRect(0,0,W,H);
  const laneW=W/4,hitY=H-90;
  for(let i=0;i<4;i++){ctx.fillStyle=i%2?"rgba(255,255,255,.05)":"rgba(255,255,255,.1)";
    ctx.fillRect(i*laneW,0,laneW,H);}
  ctx.strokeStyle="#ff4fa3";ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(0,hitY);ctx.lineTo(W,hitY);ctx.stroke();
  let alive=false;
  R.notes.forEach(n=>{
    const dt=n.t-now;if(dt<-260&&!n.hit&&!n.missed){n.missed=true;R.combo=0;$("rCombo").textContent="";}
    if(n.hit||n.missed)return;alive=true;
    const y=hitY-dt*.42;if(y<-40||y>H+40)return;
    const x=n.lane*laneW+laneW/2;
    ctx.beginPath();ctx.arc(x,y,26,0,7);
    ctx.fillStyle=["#ff4fa3","#7b2ff7","#ffd166","#5eead4"][n.lane];ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold 22px sans-serif";ctx.textAlign="center";
    ctx.fillText("♪",x,y+8);
  });
  if(!alive&&now>R.notes[R.notes.length-1].t+400){endRhythm(false);return;}
  R.raf=requestAnimationFrame(drawRhythm);
}
function hitLane(lane){
  if(!R)return;const now=performance.now()-R.start;
  let best=null,bd=1e9;
  R.notes.forEach(n=>{if(n.lane===lane&&!n.hit&&!n.missed){const d=Math.abs(n.t-now);if(d<bd){bd=d;best=n;}}});
  if(best&&bd<240){best.hit=true;R.hitCount++;R.combo++;R.maxCombo=Math.max(R.maxCombo,R.combo);
    R.score+=bd<90?100:60;$("rScore").textContent=R.score;
    $("rCombo").textContent=R.combo>2?"combo x"+R.combo:"";beep(520+lane*130,.09,"triangle",.05);}
  else{R.combo=0;$("rCombo").textContent="";beep(180,.1,"sawtooth",.03);}
}
document.addEventListener("keydown",e=>{
  if(!R)return;
  const map={KeyD:0,KeyF:1,KeyJ:2,KeyK:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3};
  if(map[e.code]!=null){e.preventDefault();hitLane(map[e.code]);}
});
$("rCanvas").addEventListener("pointerdown",e=>{
  const r=$("rCanvas").getBoundingClientRect();
  hitLane(clamp(Math.floor((e.clientX-r.left)/r.width*4),0,3));
});
$("rQuit").onclick=()=>{if(R)endRhythm(true);};
/* POKAZ / SEN / DZIEŃ */
function startShow(){
  setScene("theatre","nadia","julia");
  say([["julia","nadia. dziś jest ten dzień. wielki pokaz. sala pełna"],
    ["nadia","stresuję się. bardzo. ręce mi się trzęsą"],
    ["piotrek","(wiadomość) jestem na widowni. pierwszy rząd. dasz radę, wiem to"],
    ["nadia","dobra. oddycham. idę i robię swoje. dla dzieciaków i dla siebie"]],
    ()=>startRhythm("🌟 wielki pokaz","show"));
  let sawRhythm=false;
  const check=setInterval(()=>{if(R)sawRhythm=true;
    if(sawRhythm&&!R){clearInterval(check);
    if(lastRhythmQuit){say([["nadia","dobra, przerwałam. pokaz poczeka — wrócę, jak będę gotowa."]],()=>renderActions());save();return;}
    if(!S.showDone){S.showDone=true;S.freeMode=true;unlock("show");
      if(S.rank<3)S.rank=3;
      setScene("theatre","nadia","piotrek");
      say([["nadia","zrobiłam to. ZROBIŁAM TO."],
        ["piotrek","widziałem. cała sala stała. jestem z ciebie dumny, nadia"],
        ["nadia","dziękuję że byłeś. zawsze jesteś."],
        ["nadia","a teraz? tryb swobodny. życie, paryż, wszystko po kolei."]],()=>renderActions());
      save();}
  }},600);
}
function sleep(){
  S.day++;S.stats.days=S.day;S.minutes=8*60;
  S.metToday={};S.talkedToday={};
  S.needs.energia=95;need("sytosc",-18);need("higiena",-14);need("spoleczne",-8);
  S.weather=pick(["sun","sun","cloud","rain","snow"]);
  if(S.day>=7)unlock("week");
  let rentMsg="";
  if(modeCfg().rent&&S.day>=S.rentDue){S.rentDue+=7;
    if(S.money>=220){addMoney(-220);rentMsg=" czynsz -220 zł, auć.";}
    else rentMsg=" nie mam na czynsz... muszę zarobić, serio.";}
  setScene("bedroom","nadia",null);
  const msgs=[["nadia","dzień "+S.day+". kawa, makijaż i do roboty."+rentMsg]];
  const showDay=modeCfg().showDay;
  if(showDay!=null&&S.day>=showDay&&!S.showDone)msgs.push(["nadia","DZIŚ POKAZ. oddychaj, nadia. oddychaj."]);
  else if(showDay!=null&&S.day<showDay)msgs.push(["nadia","do pokazu "+(showDay-S.day)+" dni. dam radę. muszę."]);
  else if(!S.showDone)msgs.push(["nadia",S.mode==="explore"?"dzień na zwiedzanie. warszawo, pokaż się.":"dzień po mojemu. bez deadline'u, za to z planem na kawę."]);
  say(msgs);save();
}
/* POMOC / START */
function openHelp(){
  openModal("❓ jak grać",`
    <p>ej, to proste:</p>
    <div class="row"><span>🚶 ruch 3d</span><span class="small">WASD / strzałki + przeciągnij myszą kamerę. Shift = bieg, Spacja = skok, E = akcja przy obiekcie. na telefonie joystick</span></div>
    <div class="row"><span>🌆 świat</span><span class="small">chodź po mieszkaniu, artii i mieście pieszo — drzwi i mapa przenoszą dalej. tramwaj jeździ, wisła płynie, dzień zmienia się w noc, a po chodnikach chodzą mieszkańcy (więcej w dzień, mniej nocą i w deszcz). gra zapisuje też miejsce, w którym stoisz</span></div>
    <div class="row"><span>🧹 sprzątanie</span><span class="small">bałagan widać w mieszkaniu i narasta. sprzątaj, a zniknie na twoich oczach</span></div>
    <div class="row"><span>👗 garderoba</span><span class="small">13 stylizacji jak z mojego instagrama i więcej</span></div>
    <div class="row"><span>🗺️ mapa</span><span class="small">warszawa z lotu ptaka — piny, trasa, filtry, zoom</span></div>
    <div class="row"><span>💃 artia</span><span class="small">prowadź zajęcia (gra rytmiczna), zarabiaj, awansuj</span></div>
    <div class="row"><span>💄 makijaż</span><span class="small">looki na moim portrecie + klientki</span></div>
    <div class="row"><span>📱 telefon (P)</span><span class="small">prawdziwy smartfon: instagram, snapchat z aparatem 3d, google, wiadomości, połączenia, galeria, mapy, muzyka, bank, żappka i powiadomienia</span></div>
    <div class="row"><span>❤️ ludzie</span><span class="small">julia, basia, oliwia, maja i piotrek — szukaj ich na mapie</span></div>
    <div class="row"><span>🌟 cel</span><span class="small">wielki pokaz dnia 7 i 2500 zł na paryż</span></div>
    <div class="row"><span>✨ tryby</span><span class="small">na ekranie startowym: fabuła (pokaz dnia 7), FREEPLAY (słabsza presja, pokaz dobrowolny) i eksploracja (bez presji potrzeb, podróże za darmo). jakość grafiki: auto/niska/średnia/wysoka/ultra, też w ustawieniach telefonu</span></div>
    <div class="row"><span>😴 sen</span><span class="small">sypialnia → śpij. potrzeby spadają, dbaj o mnie</span></div>`);
}
function startGame(cont){
  if(cont){load();normalizeState();}
  else{S=defaultState();S.mode=selectedMode;}
  selectedMode=S.mode;saveSettings({mode:S.mode,quality:selectedQuality});
  if(window.G3D)window.G3D.start();
  $("start").classList.add("hidden");
  ["hud","needs"].forEach(id=>$(id).classList.remove("hidden"));
  setScene(S.loc||"home","nadia",npcAt(S.loc||"home"));
  if(cont&&S.pos3d&&window.G3D&&window.G3D.restorePos)window.G3D.restorePos(S.pos3d);
  renderHUD();
  if(toastLater){toast(toastLater);toastLater=null;}
  if(!cont)say([["nadia","ej. to ja. dzień 1."],
    ["nadia",S.mode==="story"?"za 7 dni wielki pokaz w artii, a ja muszę ogarnąć pracę, makijaż, kota i życie.":
      S.mode==="explore"?"tryb eksploracji: zwiedzamy warszawę bez presji. pokaz i obowiązki poczekają.":
      "FREEPLAY: żyję po swojemu. pokaz zrobię, kiedy będę gotowa — a dziś kawa i miasto."],
    ["nadia","zaczynamy od kawy i śniadania? kuchnia jest na mapie. albo od razu artia, jak jesteś odważny."]]);
  save();
}
$("btnNew").onclick=()=>{sfx.click();startGame(false);};
$("btnContinue").onclick=()=>{sfx.click();startGame(true);};
$("btnPhone").onclick=()=>{sfx.click();openPhone();};
$("btnMap").onclick=()=>{sfx.click();openMap();};
$("btnHelp").onclick=()=>{sfx.click();openHelp();};
$("btnSound").onclick=()=>{S.muted=!S.muted;$("btnSound").textContent=S.muted?"🔇":"🔊";save();};
(function init(){
  let has=false;
  try{has=!!(localStorage.getItem(SAVE_KEY)||localStorage.getItem(OLD_KEY)||localStorage.getItem(OLDER_KEY));}catch(e){}
  if(has)$("btnContinue").classList.remove("hidden");
  /* v8.1: wybór trybu i jakości na ekranie startowym */
  const modeBtns=document.querySelectorAll(".modeBtn");
  const paintMode=()=>{modeBtns.forEach(b=>b.classList.toggle("on",b.dataset.mode===selectedMode));
    const d=$("modeDesc");if(d)d.textContent=MODES[selectedMode].desc;};
  modeBtns.forEach(b=>b.onclick=()=>{selectedMode=b.dataset.mode;saveSettings({mode:selectedMode});
    sfx.click();paintMode();});
  paintMode();
  const qSel=$("qualitySel");
  if(qSel){qSel.value=selectedQuality;
    qSel.onchange=()=>{selectedQuality=qSel.value;saveSettings({quality:selectedQuality});
      if(window.G3D&&window.G3D.setQuality)window.G3D.setQuality(selectedQuality);
      toast("jakość grafiki: "+qSel.options[qSel.selectedIndex].text);};}
  addEventListener("beforeunload",()=>{if($("start").classList.contains("hidden"))save();});
  /* lazy preload głównych teł */
  ["loc-home","loc-artia","loc-street","loc-cafe"].forEach(n=>{const i=new Image();i.src="assets/"+n+".webp";});
})();

/* ===== v5: INTERAKTYWNA NADIA ===== */
let nadiaX=62,npcX=14,moveAnim=null,npcTimer=null,mapZoom=1,mapSel=null,mapFilter="all";
const HOME_LOCS=["home","bedroom","kitchen","bathroom","makeup"];
const MESS_SPOTS=[["👕",18,78],["🧦",30,86],["🍽️",46,80],["📦",58,88],["🧴",70,79],["👟",82,86],["🍕",38,90],["🧸",64,74],["🗞️",26,72],["☕",76,90]];
function placeChars(){
  nadiaX=(S.posX!=null?S.posX:62);
  const c=$("charImg");c.style.left=nadiaX+"%";c.style.transform="translateX(-50%)";
  $("shadow1").style.left=nadiaX+"%";
  const c2=$("charImg2");c2.style.left=npcX+"%";c2.style.transform="translateX(-50%)";
  $("shadow2").style.left=npcX+"%";
  $("shadow2").classList.toggle("hidden",!curChar2);
}
function setNadiaX(x,flip){
  nadiaX=clamp(x,6,94);S.posX=nadiaX;
  const c=$("charImg");
  c.style.left=nadiaX+"%";
  c.style.transform="translateX(-50%)"+(flip?" scaleX(-1)":"");
  $("shadow1").style.left=nadiaX+"%";
  const b=$("bubble");if(!b.classList.contains("hidden")){b.style.left=nadiaX+"%";b.style.bottom="78%";}
}
function moveNadiaTo(x,cb){
  x=clamp(x,6,94);
  if(moveAnim)cancelAnimationFrame(moveAnim);
  const c=$("charImg");c.classList.add("walking");
  const from=nadiaX,dist=Math.abs(x-from),dur=Math.max(280,dist*38),t0=performance.now();
  const flip=x<from;
  function step(t){
    const k=Math.min(1,(t-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    setNadiaX(from+(x-from)*e,flip);
    if(k<1)moveAnim=requestAnimationFrame(step);
    else{c.classList.remove("walking");setNadiaX(x,false);save();if(cb)cb();}
  }
  moveAnim=requestAnimationFrame(step);
}
function bubble(text,ms){
  if(window.G3D&&window.G3D.ready){window.G3D.bubble(text,ms);return;}
  const b=$("bubble");b.textContent=text;b.style.left=nadiaX+"%";b.style.bottom="78%";
  b.classList.remove("hidden");clearTimeout(b._t);
  b._t=setTimeout(()=>b.classList.add("hidden"),ms||2600);
}
function fx(icons,x,count,drop){
  const layer=$("fxLayer");
  for(let i=0;i<(count||10);i++){
    const el=document.createElement("span");el.className="fx"+(drop?" drop":"");
    el.textContent=pick(icons);
    el.style.left=(x+rnd(-7,7))+"%";el.style.bottom=(drop?rnd(45,75):rnd(18,42))+"%";
    el.style.animationDelay=(i*0.13)+"s";el.style.fontSize=rnd(20,36)+"px";
    layer.appendChild(el);setTimeout(()=>el.remove(),2800+i*130);
  }
}
function animateAct(kind,icons,x){
  if(window.G3D&&window.G3D.ready)window.G3D.playAction(kind);
  const c=$("charImg");c.classList.add("act-"+kind);
  fx(icons,x!=null?x:nadiaX,12,kind==="shower");
  setTimeout(()=>c.classList.remove("act-"+kind),2600);
}
function gestureTalk(){
  if(window.G3D&&window.G3D.ready)window.G3D.playAction("talk",1.4);
  const c=$("charImg");c.classList.add("act-talk");
  setTimeout(()=>c.classList.remove("act-talk"),1400);
}
function startNpcWander(){
  clearInterval(npcTimer);
  if(!curChar2)return;
  npcTimer=setInterval(()=>{
    if($("modalWrap")&&!$("modalWrap").classList.contains("hidden"))return;
    const target=clamp(npcX+rnd(-16,16),6,42),from=npcX,t0=performance.now(),dur=1400;
    const c2=$("charImg2");c2.classList.add("walking");
    (function step(t){
      const k=Math.min(1,(t-t0)/dur);npcX=from+(target-from)*k;
      c2.style.left=npcX+"%";
      c2.style.transform="translateX(-50%)"+(target<from&&k<1?" scaleX(-1)":"");
      $("shadow2").style.left=npcX+"%";
      if(k<1)requestAnimationFrame(step);else c2.classList.remove("walking");
    })(performance.now());
  },5200);
}
/* BAŁAGAN / SPRZĄTANIE */
function renderMess(){
  const layer=$("messLayer");if(!layer)return;
  const inHome=HOME_LOCS.includes(S.loc);
  const bar=$("cleanBar");
  if(!inHome){layer.innerHTML="";bar.classList.add("hidden");
    if(window.G3D&&window.G3D.ready)window.G3D.setMess(S.cleanliness==null?45:S.cleanliness);return;}
  const clean=S.cleanliness==null?45:S.cleanliness;
  if(window.G3D&&window.G3D.ready)window.G3D.setMess(clean);
  bar.classList.remove("hidden");
  $("cleanFill").style.width=clean+"%";$("cleanVal").textContent=Math.round(clean)+"%";
  const n=Math.round((100-clean)/10);
  if(layer.dataset.n==String(n)&&layer.dataset.loc===S.loc)return;
  layer.dataset.n=String(n);layer.dataset.loc=S.loc;
  layer.innerHTML=MESS_SPOTS.slice(0,n).map(m=>
    `<span class="messItem" style="left:${m[1]}%;top:${m[2]}%">${m[0]}</span>`).join("");
}
function performClean(){
  if((S.cleanliness||0)>=97){bubble("czysto jest. serio, aż dziwnie ✨");toast("mieszkanie lśni. nie ma co sprzątać.");return;}
  if(window.G3D&&window.G3D.ready){
    bubble("dobra. sprzątamy. nie marudzić 🧹");
    window.G3D.cleanSequence(
      v=>{S.cleanliness=v;$("cleanFill").style.width=v+"%";$("cleanVal").textContent=Math.round(v)+"%";},
      ()=>{S.cleanliness=100;advance(45);need("nastroj",12);need("higiena",10);need("energia",-8);
        renderMess();bubble("czysto! aż pachnie sukcesem ✨");
        say([["nadia","posprzątane. widać różnicę, co? ja widzę."]]);save();});
    return;
  }
  const spots=[22,42,62,82];let i=0;
  bubble("dobra. sprzątamy. nie marudzić 🧹");
  function next(){
    if(i>=spots.length){
      S.cleanliness=100;advance(45);need("nastroj",12);need("higiena",10);need("energia",-8);
      renderMess();fx(["✨","💖","🫧"],nadiaX,16);
      bubble("czysto! aż pachnie sukcesem ✨");
      say([["nadia","posprzątane. widać różnicę, co? ja widzę."]]);
      save();return;
    }
    moveNadiaTo(spots[i],()=>{
      animateAct("clean",["🧹","🫧","✨"],spots[i]);
      const items=document.querySelectorAll(".messItem:not(.gone)");
      items.forEach((el,j)=>{if(j<3)setTimeout(()=>el.classList.add("gone"),j*260);});
      S.cleanliness=clamp((S.cleanliness||45)+16,0,100);
      $("cleanFill").style.width=S.cleanliness+"%";$("cleanVal").textContent=Math.round(S.cleanliness)+"%";
      i++;setTimeout(next,1150);
    });
  }
  next();
}
/* HOTSPOTY */
const HOTSPOTS={
  home:[["🛋️ kanapa",30,"relax"],["🐱 kot",72,"cat"],["🧹 sprzątaj",52,"clean"],["👗 szafa",86,"wardrobe"]],
  bedroom:[["🛏️ łóżko",38,"sleep"],["👗 garderoba",76,"wardrobe"],["⏰ drzemka",58,"nap"]],
  kitchen:[["🍳 gotuj",42,"cook"],["☕ kawa",68,"coffee"],["🧊 lodówka",24,"fridge"]],
  bathroom:[["🚿 prysznic",45,"shower"],["🛁 kąpiel",72,"bath"]],
  makeup:[["💄 toaletka",50,"makeup"],["👗 stroje",80,"wardrobe"]],
  artia:[["💃 zajęcia",50,"class"],["🎵 próba",74,"rehearsal"],["🪞 lustro",26,"dance"]],
  artiaRec:[["📋 grafik",50,"schedule"],["💰 wypłata",74,"pay"]],
  locker:[["👟 przebierz się",50,"change"],["👗 stroje",78,"wardrobe"]],
  cafe:[["☕ kawa",48,"cafeCoffee"],["🍰 ciasto",72,"cake"]],
  restaurant:[["🍝 obiad",55,"dinner"]],
  shop:[["🛒 zakupy",55,"shop"]],
  mall:[["👗 przymierzalnia",45,"wardrobe"],["🛒 sklepy",72,"shop"]],
  gym:[["🏋️ trening",48,"gym"],["🧘 joga",74,"yoga"]],
  cinema:[["🎬 film",55,"film"]],
  theatre:[["🎭 scena",55,"rehearsal"]],
  office:[["🛡️ piotrek",55,"visit"]],
  metro:[["🚇 mapa",55,"map"]],metroWagon:[["🚇 mapa",55,"map"]],
};
function renderHotspots(){
  const box=$("hotspots");box.innerHTML="";
  (HOTSPOTS[S.loc]||[["🚶 spacer",50,"walk"],["📸 zdjęcie",76,"photo"]]).forEach(h=>{
    const b=document.createElement("button");b.className="hotspot";b.textContent=h[0];
    b.style.left=h[1]+"%";b.style.top="64%";
    b.onclick=ev=>{ev.stopPropagation();sfx.click();moveNadiaTo(h[1],()=>doHotspot(h[2]));};
    box.appendChild(b);
  });
}
function doHotspot(kind){
  const npc=npcAt(S.loc);
  switch(kind){
    case "clean":performClean();break;
    case "wardrobe":openWardrobe();break;
    case "makeup":animateAct("makeup",["💄","✨","💋"]);openMakeup();break;
    case "cat":catAction();break;
    case "cook":cook();break;
    case "coffee":animateAct("cook",["☕","💨"]);advance(15);need("energia",12);need("nastroj",6);bubble("kawa. życie wraca ☕");break;
    case "fridge":bubble(S.fridge>0?"lodówka pełna na "+S.fridge+" dni. dorosła jestem":"pusta... zakupy, nadia");break;
    case "shower":animateAct("shower",["💧","🫧","🚿"]);advance(25);need("higiena",45);need("nastroj",8);
      setTimeout(()=>bubble("czysta, pachnąca, gotowa ✨"),900);break;
    case "bath":animateAct("shower",["🛁","🫧","💗"]);advance(60);need("higiena",40);need("nastroj",18);bubble("spa w domu. polecam 🛁");break;
    case "sleep":animateAct("sleep",["💤","🌙","⭐"]);bubble("dobranoc... 💤",1800);setTimeout(sleep,1500);break;
    case "nap":animateAct("sleep",["💤","⏰"]);advance(60);need("energia",22);bubble("drzemka zaliczona 😴");break;
    case "relax":animateAct("cat",["🛋️","💗","✨"]);advance(45);need("nastroj",14);need("energia",8);bubble("chwila nicnierobienia. zasłużyłam");break;
    case "class":animateAct("dance",["💃","🎵","✨"]);setTimeout(()=>startRhythm("zajęcia z dzieciakami","class"),700);break;
    case "rehearsal":animateAct("dance",["🎵","💃","✨"]);setTimeout(()=>startRhythm("próba do pokazu","rehearsal"),700);break;
    case "dance":animateAct("dance",["💃","🪞","✨"]);advance(30);S.skills.taniec+=2;need("kondycja",6);need("nastroj",10);bubble("ten krok już siedzi 💃");save();break;
    case "schedule":say([["julia","nadia, grafik masz na telefonie. i nie spóźnij się na próbę"],["nadia","ja? spóźnić? nigdy. prawie nigdy."]],()=>addRel("julia",2));break;
    case "pay":collectPay();break;
    case "change":animateAct("dance",["👟","✨"]);advance(10);need("nastroj",6);bubble("strój taneczny on. lecimy");break;
    case "cafeCoffee":animateAct("cook",["☕","💗"]);buyFood(14,"kawa",{energia:16,nastroj:10});break;
    case "cake":animateAct("cook",["🍰","💗"]);buyFood(18,"ciasto",{sytosc:22,nastroj:14});break;
    case "dinner":animateAct("cook",["🍝","💗"]);buyFood(55,"obiad",{sytosc:55,nastroj:16});break;
    case "shop":openShop();break;
    case "gym":animateAct("dance",["🏋️","💪","🔥"]);advance(60);need("kondycja",18);need("energia",-14);S.skills.kondycja+=2;need("higiena",-12);bubble("trening zrobiony. duma 💪");save();break;
    case "yoga":animateAct("cat",["🧘","🌿","✨"]);advance(45);need("nastroj",16);need("kondycja",8);bubble("oddech. spokój. zen nadia");break;
    case "film":if(S.money<28){toast("brak kasy na bilet. serio?");break;}
      addMoney(-28);advance(120);need("nastroj",22);bubble("dobry film. płakałam trochę 🎬");break;
    case "visit":visitPiotrekWork();break;
    case "map":openMap();break;
    case "photo":animateAct("talk",["📸","✨","💖"]);postSocial();break;
    case "walk":advance(40);need("nastroj",12);need("kondycja",6);bubble(pick(["warszawa potrafi być ładna","głowa przewietrzona","takie spacery to ja rozumiem"]));break;
    default:bubble("ej, fajnie tu");
  }
  renderHUD();
}
/* klik w scenę = chodzenie, strzałki = ruch */
document.addEventListener("DOMContentLoaded",()=>{
  const scene=$("scene");
  if(scene)scene.addEventListener("click",e=>{
    if(e.target.closest("button")||e.target.closest("#dialog"))return;
    if(!$("start").classList.contains("hidden"))return;
    const r=scene.getBoundingClientRect();
    moveNadiaTo((e.clientX-r.left)/r.width*100);
  });
  const ci=$("charImg");
  if(ci)ci.addEventListener("click",e=>{e.stopPropagation();
    bubble(pick(["ej, to ja 💅","no co, ładnie dziś wyglądam","nie przeszkadzaj, myślę o choreografii","kocham ten strój, serio"]));
    animateAct("talk",["💖","✨"],nadiaX);});
});
document.addEventListener("keydown",e=>{
  if(R||!$("modalWrap").classList.contains("hidden"))return;
  if(!$("start").classList.contains("hidden"))return;
  if(window.G3D&&window.G3D.ready)return; /* ruch 3d: WASD/strzałki w game3d.js */
  if(e.code==="ArrowLeft"&&$("rhythm").classList.contains("hidden")){e.preventDefault();moveNadiaTo(nadiaX-12);}
  if(e.code==="ArrowRight"&&$("rhythm").classList.contains("hidden")){e.preventDefault();moveNadiaTo(nadiaX+12);}
});
/* GARDEROBA */
function openWardrobe(){
  let html=`<p class="small">moje stylizacje — jak z instagrama i więcej. masz ${S.money} zł. klikaj, przymierzaj, błyszcz.</p><div class="wardGrid">`;
  OUTFITS.forEach(o=>{
    const owned=S.ownedOutfits.includes(o.id),on=S.outfit===o.id;
    html+=`<div class="wardCard ${on?"on":""}"><img loading="lazy" src="${o.img}" alt="${o.name}">
      <h3>${o.name}</h3><p>${o.desc}</p>
      <button ${on||(!owned&&S.money<o.price)?"disabled":""} onclick="equipOutfit('${o.id}')">
      ${on?"mam na sobie ✓":owned?"załóż":o.price+" zł"}</button></div>`;
  });
  html+="</div>";
  $("modal").classList.add("wide");
  openModal("👗 garderoba nadii",html);
}
function equipOutfit(id){
  const o=OUTFITS.find(x=>x.id===id);if(!o)return;
  if(!S.ownedOutfits.includes(id)){
    if(S.money<o.price){toast("ej, brak kasy na ten strój");return;}
    addMoney(-o.price);S.ownedOutfits.push(id);sfx.coin();
    toast("nowy strój: "+o.name+" 👗");
  }
  S.outfit=id;advance(10);need("nastroj",10);
  if(curChar==="nadia")$("charImg").src=o.img;
  if(window.G3D&&window.G3D.ready)window.G3D.setOutfit(id);
  bubble("no i jak wyglądam? 💅");
  fx(["✨","💖","👗"],nadiaX,12);
  openWardrobe();save();
}
/* MAPA v5 — fotorealistyczna warszawa */
const MAP_CATS={all:"🌍 wszystko",praca:"💃 praca",jedzenie:"☕ jedzenie",zakupy:"🛍️ zakupy",relaks:"🌿 relaks",dom:"🏠 dom"};
function locCat(k){
  if(HOME_LOCS.includes(k))return "dom";
  if(["artia","artiaRec","locker","theatre","office"].includes(k))return "praca";
  if(["cafe","restaurant","kitchen"].includes(k))return "jedzenie";
  if(["shop","mall"].includes(k))return "zakupy";
  return "relaks";
}
function openMap(){
  mapSel=mapSel&&LOCS[mapSel]?mapSel:S.loc;
  $("modal").classList.add("wide");
  let pins="",route="";
  Object.keys(LOCS).forEach(k=>{
    if(mapFilter!=="all"&&locCat(k)!==mapFilter&&k!==S.loc)return;
    const L=LOCS[k],npc=npcAt(k);
    pins+=`<button class="mapPin ${k===S.loc?"here":""} ${k===mapSel?"sel":""}" style="left:${L.x}%;top:${L.y}%"
      onclick="selectMapLoc('${k}')">${L.em} ${L.name}${npc?`<span class="who">💬 ${CHARS[npc].name}</span>`:""}</button>`;
  });
  if(mapSel&&mapSel!==S.loc){
    const a=LOCS[S.loc],b=LOCS[mapSel];
    route=`<svg class="mapRoute" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/></svg>`;
  }
  const L=LOCS[mapSel],npc=npcAt(mapSel);
  const walk=travelCost(S.loc,mapSel,"walk"),met=travelCost(S.loc,mapSel,"metro"),tax=travelCost(S.loc,mapSel,"taxi");
  const html=`
   <div class="mapTools">${Object.keys(MAP_CATS).map(c=>
     `<button class="${mapFilter===c?"on":""}" onclick="mapFilter='${c}';openMap()">${MAP_CATS[c]}</button>`).join("")}
     <span style="flex:1"></span>
     <button onclick="mapZoom=clamp(mapZoom+0.35,1,2.6);openMap()">＋ zoom</button>
     <button onclick="mapZoom=clamp(mapZoom-0.35,1,2.6);openMap()">－</button></div>
   <div class="mapWrap" id="mapWrap"><div class="mapInner" id="mapInner" style="transform:scale(${mapZoom})">
     <img class="mapBg" src="assets/map-warsaw.webp" alt="warszawa z lotu ptaka">${route}${pins}
   </div></div>
   <div class="mapInfo"><h3>${L.em} ${L.name} <span class="small">· ${L.district}${mapSel===S.loc?" · tu jesteś":""}</span></h3>
     <p class="small">${L.desc}${npc?" 💬 jest tu teraz: <b>"+CHARS[npc].name+"</b>":""}</p>
     ${mapSel===S.loc?"":`<div class="travelBtns">
       <button onclick="travel('${mapSel}','walk')">🚶 pieszo · ${walk.min} min · 0 zł</button>
       <button onclick="travel('${mapSel}','metro')">🚇 metro · ${met.min} min · ${met.cost} zł</button>
       <button onclick="travel('${mapSel}','taxi')">🚕 taxi · ${tax.min} min · ${tax.cost} zł</button>
     </div>`}
   </div>
   <p class="small" style="margin-top:8px">kliknij pin, wybierz transport i jedziemy. żółta linia to trasa.</p>`;
  openModal("🗺️ warszawa",html);
  const wrap=$("mapWrap"),inner=$("mapInner");
  if(wrap&&inner){
    let drag=null;
    wrap.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};});
    wrap.addEventListener("pointermove",e=>{
      if(!drag)return;
      const dx=(e.clientX-drag.x)/3,dy=(e.clientY-drag.y)/3;
      inner.style.transform=`scale(${mapZoom}) translate(${dx}px,${dy}px)`;
    });
    wrap.addEventListener("pointerup",()=>drag=null);
    wrap.addEventListener("pointerleave",()=>drag=null);
  }
}
function selectMapLoc(k){mapSel=k;sfx.click();openMap();}
const _closeModal=closeModal;
closeModal=function(){$("modal").classList.remove("wide");_closeModal();};
document.addEventListener("DOMContentLoaded",()=>{
  const bw=$("btnWardrobe");if(bw)bw.onclick=()=>{sfx.click();openWardrobe();};
});

/* ===== v6: most systemów dla game3d.js ===== */
window.NADIA={
  get S(){return S;}, LOCS, CHARS, OUTFITS, LOOKS,
  travel, talkNPC, doHotspot, npcAt, npcWhere, npcPlan, NPC_SCHEDULE,
  exportSave, importSave, renderActions, renderHUD, renderMess, chatCtx,
  openMap, openWardrobe, openMakeup, openPhone, openShop, performClean, saveParis,
  bubble, toast, say, save, advance, need, sfx, pick, clamp,
  MODES, modeCfg, setMode, showAvailable, loadSettings, saveSettings,
  get dialogOpen(){return !$("dialog").classList.contains("hidden");},
  get modalOpen(){return !$("modalWrap").classList.contains("hidden");},
  get rhythmOpen(){return !$("rhythm").classList.contains("hidden");},
  get started(){return $("start").classList.contains("hidden");},
  setLocWalk(loc){ if(S.loc===loc)return; S.loc=loc; renderHUD(); renderActions(); renderMess(); save(); },
};
