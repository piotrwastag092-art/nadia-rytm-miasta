"use strict";
/* Nadia: Rytm Miasta v6 — prawdziwy smartfon.
   Ekran blokady, aplikacje (Instagram, Snapchat, Przeglądarka Google,
   Wiadomości, Telefon, Galeria, Aparat, Mapy, Muzyka, Bank, Kalendarz,
   Żappka, TikTok, Ustawienia), powiadomienia push, bateria.
   Zdjęcia: zrzuty sceny 3D (window.G3D.snapshot). Systemy: window.NADIA. */
(function(){
const $=id=>document.getElementById(id);
const N=()=>window.NADIA;
const S=()=>N().S;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>(
  {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.random()*(b-a);

function phoneState(){
  const s=S();
  if(!s.phone)s.phone={battery:87,posts:[],gallery:[],snaps:[],notifs:[],
    streaks:{piotrek:12,julia:8,basia:21,oliwia:5,maja:3},zappsy:1658,
    wallpaper:"assets/nadia.webp",searches:[],liked:{},dmExtra:{}};
  const p=s.phone;
  p.posts=p.posts||[];p.gallery=p.gallery||[];p.snaps=p.snaps||[];
  p.notifs=p.notifs||[];p.streaks=p.streaks||{};p.liked=p.liked||{};
  p.dmExtra=p.dmExtra||{};p.searches=p.searches||[];
  p.dmMemory=p.dmMemory||{};p.calendarEvents=p.calendarEvents||[];
  p.following=p.following||{piotrek:true,julia:true,basia:true,oliwia:true,maja:true};
  p.feedExtra=p.feedExtra||[];p.storySeen=p.storySeen||{};
  if(p.battery==null)p.battery=87;
  if(p.zappsy==null)p.zappsy=1658;
  return p;
}
const PEOPLE={
  nadia:{name:"nadia",handle:"szwxnder",img:"assets/nadia.webp"},
  piotrek:{name:"piotrek",handle:"chrupek_officiall",img:"assets/piotrek.webp"},
  julia:{name:"julia",handle:"julia.feliniak",img:"assets/julia.webp"},
  basia:{name:"basia",handle:"_basia_jagiello",img:"assets/basia.webp"},
  oliwia:{name:"oliwia",handle:"oliwiaa_g_",img:"assets/oliwia.webp"},
  maja:{name:"maja",handle:"maja.sami",img:"assets/maja.webp"},
};
const FEED_SEED=[
  {who:"basia",img:"assets/basia.webp",cap:"commercial dziś o 18. kto wpada? 🔥",likes:214,
   comments:[["nadia","jaaa, ale po zajęciach"],["oliwia","ogień jak zawsze"]]},
  {who:"julia",img:"assets/julia.webp",cap:"grafik na tydzień gotowy. artia nie śpi 💃",likes:167,
   comments:[["nadia","julia, ty jesteś niezastąpiona"]]},
  {who:"maja",img:"assets/maja.webp",cap:"nowa choreo. nadia, twoja grupa ją pokocha",likes:389,
   comments:[["nadia","MAJA. już się stresuję i cieszę naraz"]]},
  {who:"oliwia",img:"assets/oliwia.webp",cap:"trening zaliczony. kok trzyma się lepiej niż ja",likes:142,
   comments:[["basia","kok level pro"]]},
  {who:"piotrek",img:"assets/piotrek.webp",cap:"dyżur. warszawa śpi, ja czuwam 🛡️",likes:98,
   comments:[["nadia","nie śpij na dyżurze. kawa jest w kuchni"]]},
  {who:"nadia",img:"assets/scene-nadia-studio.webp",cap:"artia, neon i ja. wielki pokaz za kilka dni 💚",likes:512,
   comments:[["piotrek","będę w pierwszym rzędzie"],["julia","dzieciaki gotowe, instruktorka też"]]},
];
const DM_SEED={
  piotrek:["ej","żyjesz?","jak tam przed pokazem","jak coś to jestem, wiesz"],
  julia:["nadia","grafik na jutro gotowy","twoja grupa bez zmian","i weź wodę!!"],
  basia:["nadiaaa","kawa jutro?","opowiesz mi o dzieciakach"],
  oliwia:["ćwiczyłam krok","dzieciaki padną","w dobrym sensie oczywiście"],
  maja:["widziałam twoją choreo","nadia. serio. wow"],
};
const REPLIES={
  piotrek:["no i git","dobra, to widzimy się później?","jak coś dzwoń, nie pisz","jestem. zawsze"],
  julia:["super, to do zobaczenia w artii","i pamiętaj o wodzie","ogarnięte ✔"],
  basia:["kocham","to kawa jutro, nie ma wymówek","opowiesz mi wszystko"],
  oliwia:["tak!! robimy to","pokażę ci na próbie"],
  maja:["wiedziałam że się ucieszysz","próba w czwartek, bądź"],
};
const COMMENT_POOL=["nadiaaa 🔥","jak zawsze ogień","kocham ten look","gdzie to jest??",
  "dzieciaki z artii cię uwielbiają","ten makijaż!!","warszawa twoja 💚","czekamy na pokaz!"];
const SNAP_TEXTS=["ej, patrz","przed zajęciami","kawa numer trzy. nie oceniamy",
  "warszawa dziś ładna","złapałam zachód","dyżur mode on","próba poszła dobrze!!"];
/* v8.3: snapy i relacje w głosie każdej postaci */
const SNAP_TEXTS_BY={
  piotrek:["dyżur mode on 🛡️","warszawa śpi, ja czuwam","kawa numer trzy. nie oceniamy","ej, patrz jaki zachód nad wisłą"],
  julia:["grafik gotowy ✔","artia nie śpi 💃","próba wpisana, pamiętaj o wodzie","studio pełne, serce pełne"],
  basia:["przed commercial 🔥","kawa i ogień, nadiaaa","złapałam zachód!!","look na dziś gotowy ❤️"],
  oliwia:["trening zaliczony 💪","kok trzyma się lepiej niż ja","park i ruch, najlepszy dzień","krok ogarnięty!!"],
  maja:["nowa choreo ✨","studio o zachodzie to magia","ten krok w końcu wszedł","próba poszła dobrze!!"],
};
const FRIEND_POSTS=[
  {who:"basia",img:"assets/basia.webp",cap:"commercial dziś o 18. kto wpada? 🔥"},
  {who:"basia",img:"assets/outfit-pink.webp",cap:"nowy look na zajęcia, nadia ocenia 💗"},
  {who:"julia",img:"assets/julia.webp",cap:"grafik na tydzień gotowy. artia nie śpi 💃"},
  {who:"julia",img:"assets/scene-nadia-studio.webp",cap:"studio gotowe na wielki pokaz ✨"},
  {who:"maja",img:"assets/maja.webp",cap:"nowa choreo. nadia, twoja grupa ją pokocha"},
  {who:"maja",img:"assets/outfit-stage.webp",cap:"scena czeka. emocje też 🌟"},
  {who:"oliwia",img:"assets/oliwia.webp",cap:"trening zaliczony. kok trzyma się lepiej niż ja"},
  {who:"oliwia",img:"assets/outfit-white.webp",cap:"lekkość, ruch i kawa po treningu ☕"},
  {who:"piotrek",img:"assets/piotrek.webp",cap:"dyżur. warszawa śpi, ja czuwam 🛡️"},
  {who:"piotrek",img:"assets/scene-nadia-piotrek.webp",cap:"bulwary o zachodzie. z kimś wyjątkowym 💚"},
];
const STORY_POOL={
  piotrek:["dyżur i kawa ☕","warszawa nocą 🌙","czekam na pokaz, pierwszy rząd"],
  julia:["grafik ✔ artia gotowa","próba o 16, nie spóźnij się","dzieciaki gotowe 💃"],
  basia:["commercial 18:00 🔥","kawa z nadiaaa kiedy?","look dnia ❤️"],
  oliwia:["trening w parku 💪","krok ogarnięty!!","woda, ruch, kawa"],
  maja:["nowa choreo ✨","studio o zachodzie","nadia, twoja grupa to hit"],
  nadia:["artia, neon i ja 💚","dzieciaki, pokaz, emocje","kawa numer trzy. nie oceniamy"],
};

/* ---------- ikony aplikacji (SVG/CSS) ---------- */
const ICONS={
  instagram:`<svg viewBox="0 0 48 48"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/>
    <stop offset=".6" stop-color="#d62976"/><stop offset=".85" stop-color="#962fbf"/>
    <stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs>
    <rect width="48" height="48" rx="12" fill="url(#igg)"/>
    <rect x="11" y="11" width="26" height="26" rx="8" fill="none" stroke="#fff" stroke-width="3.2"/>
    <circle cx="24" cy="24" r="6.4" fill="none" stroke="#fff" stroke-width="3.2"/>
    <circle cx="33.6" cy="14.4" r="2.3" fill="#fff"/></svg>`,
  snapchat:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#fffc00"/>
    <path fill="#fff" stroke="#111" stroke-width="1.6" d="M24 8c5.6 0 9.4 4.1 9.4 9.7 0 2-.2 4.1.7 5.6.7 1.2 2.4 1.6 3.4 2.4.8.7.4 1.9-.6 2.3-1 .4-2.2.5-3 .9-.6.4-.8 1.2-1.2 1.9-.5.9-1.5 1.2-2.6 1-1.3-.3-2.4-1-3.9-1s-2.6.7-3.9 1c-1.1.2-2.1-.1-2.6-1-.4-.7-.6-1.5-1.2-1.9-.8-.4-2-.5-3-.9-1-.4-1.4-1.6-.6-2.3 1-.8 2.7-1.2 3.4-2.4.9-1.5.7-3.6.7-5.6C14.6 12.1 18.4 8 24 8z"/>
    <circle cx="20" cy="19" r="1.7" fill="#111"/><circle cx="28" cy="19" r="1.7" fill="#111"/></svg>`,
  browser:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#fff"/>
    <path fill="#ea4335" d="M24 9a15 15 0 0 1 10.6 4.4l-3.2 3.2A10.5 10.5 0 0 0 24 13.5z"/>
    <path fill="#fbbc05" d="M13.4 13.4A15 15 0 0 0 9.4 28l4.4-1.6a10.5 10.5 0 0 1 2.8-9.8z"/>
    <path fill="#34a853" d="M13.8 26.4 9.4 28a15 15 0 0 0 23.2 6.6l-3-3.6a10.5 10.5 0 0 1-15.8-4.6z"/>
    <path fill="#4285f4" d="M39 24a15 15 0 0 0-.4-3.2H24v6h8.4a9 9 0 0 1-2.8 4.2l3 3.6A15 15 0 0 0 39 24z"/></svg>`,
  messages:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#34c759"/>
    <path fill="#fff" d="M24 10c8 0 14.5 5.6 14.5 12.5S32 35 24 35c-1.7 0-3.4-.3-4.9-.8L11 38l2.2-6.2C10.9 29.6 9.5 26.2 9.5 22.5 9.5 15.6 16 10 24 10z"/></svg>`,
  phone:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#30d158"/>
    <path fill="#fff" d="M15 10h5l2.5 8-3.4 3.4a24 24 0 0 0 7.5 7.5L30 25.5l8 2.5v5c0 1.7-1.3 3-3 3C21.5 36 12 26.5 12 13c0-1.7 1.3-3 3-3z"/></svg>`,
  gallery:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#f2f2f7"/>
    <circle cx="17" cy="17" r="4" fill="#fbbc05"/>
    <path fill="#34a853" d="M8 38l11-13 7 8 5-6 9 11z"/>
    <path fill="#4285f4" d="M8 38l7-8 5 6-4 2z" opacity=".65"/></svg>`,
  camera:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#48484a"/>
    <rect x="8" y="15" width="32" height="22" rx="4" fill="#d8d8de"/>
    <rect x="18" y="11" width="12" height="6" rx="2" fill="#d8d8de"/>
    <circle cx="24" cy="26" r="7" fill="#2c2c30"/><circle cx="24" cy="26" r="4" fill="#5aa8d8"/>
    <circle cx="35" cy="19" r="1.8" fill="#ff453a"/></svg>`,
  maps:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#e8f5e9"/>
    <path fill="#a8d8a8" d="M0 12l16-6v36L0 48zM32 6l16 6v36l-16-6z"/>
    <path fill="#f2e6c8" d="M16 6l16 6v30l-16-6z"/>
    <path fill="#ea4335" d="M24 9c4.4 0 8 3.5 8 7.9 0 5.9-8 13.1-8 13.1s-8-7.2-8-13.1C16 12.5 19.6 9 24 9z"/>
    <circle cx="24" cy="17" r="3.2" fill="#fff"/></svg>`,
  music:`<svg viewBox="0 0 48 48"><defs><linearGradient id="mug" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fc5c7d"/><stop offset="1" stop-color="#e8324a"/></linearGradient></defs>
    <rect width="48" height="48" rx="12" fill="url(#mug)"/>
    <path fill="#fff" d="M32 10v17.3a6.5 6.5 0 1 1-3.2-5.6V15l-11 2.4v13.9a6.5 6.5 0 1 1-3.2-5.6V13.5z"/></svg>`,
  bank:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#0a2a5a"/>
    <path fill="#ffd166" d="M24 8l16 8H8z"/><rect x="11" y="20" width="4" height="13" fill="#fff"/>
    <rect x="22" y="20" width="4" height="13" fill="#fff"/><rect x="33" y="20" width="4" height="13" fill="#fff"/>
    <rect x="8" y="35" width="32" height="4" fill="#ffd166"/></svg>`,
  calendar:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#fff"/>
    <rect width="48" height="14" rx="6" fill="#ff453a"/>
    <text x="24" y="37" font-size="21" font-weight="800" text-anchor="middle" fill="#1c1c1e"
      font-family="Segoe UI,sans-serif" id="calDayIcon">29</text></svg>`,
  settings:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#8e8e93"/>
    <g fill="#e8e8ec"><circle cx="24" cy="24" r="6.5"/>
    ${[0,45,90,135,180,225,270,315].map(a=>
      `<rect x="21.8" y="7" width="4.4" height="9" rx="2" transform="rotate(${a} 24 24)"/>`).join("")}
    </g><circle cx="24" cy="24" r="3.4" fill="#636366"/></svg>`,
  zappka:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#00693c"/>
    <path fill="#fff" d="M13 13h22v5.4L22.6 31H35v5H13v-5.4L25.4 18H13z"/>
    <circle cx="37" cy="12" r="3" fill="#ffd166"/></svg>`,
  tiktok:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#111"/>
    <path fill="#25f4ee" d="M31 9v18.6a7.4 7.4 0 1 1-6.4-7.3v5.4a2.2 2.2 0 1 0 1.6 2V9z" opacity=".85"/>
    <path fill="#fe2c55" d="M33.4 9v18.6a7.4 7.4 0 1 1-6.4-7.3v5.4a2.2 2.2 0 1 0 1.6 2V9z" opacity=".85"/>
    <path fill="#fff" d="M32.2 9v18.6a7.4 7.4 0 1 1-6.4-7.3v5.4a2.2 2.2 0 1 0 1.6 2V9h4.8c.4 3.4 2.6 5.8 6 6.4v4.8c-2.4 0-4.5-.8-6-2.2z"/></svg>`,
  clock:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#1c1c1e"/>
    <circle cx="24" cy="24" r="15" fill="#fff"/>
    <path stroke="#1c1c1e" stroke-width="3" stroke-linecap="round" d="M24 24V15M24 24l6 4"/></svg>`,
  notes:`<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#fff"/>
    <rect width="48" height="13" rx="6" fill="#ffd60a"/>
    <g stroke="#c7c7cc" stroke-width="2.6" stroke-linecap="round">
    <path d="M11 22h26M11 29h26M11 36h17"/></g></svg>`,
};
const APPS=[
  ["instagram","Instagram"],["snapchat","Snapchat"],["tiktok","TikTok"],["browser","Google"],
  ["messages","Wiadomości"],["phone","Telefon"],["gallery","Galeria"],["camera","Aparat"],
  ["maps","Mapy"],["music","Muzyka"],["bank","Bank"],["calendar","Kalendarz"],
  ["zappka","Żappka"],["clock","Zegar"],["notes","Notatki"],["settings","Ustawienia"],
];
const DOCK=["phone","messages","instagram","camera"];

/* ---------- stan UI ---------- */
let isOpen=false,screen="lock",screenParam=null,shadeOpen=false;
let callState=null,musicState=null,camFilter="none",camCaption="";
let bannerTimer=null,notifTimer=null,batteryTimer=null;
const FILTERS={none:"",hearts:"saturate(1.35) hue-rotate(-12deg) brightness(1.08)",
  neon:"saturate(1.9) contrast(1.25) hue-rotate(18deg)",
  vintage:"sepia(.55) contrast(.92) brightness(1.05)",
  mono:"grayscale(1) contrast(1.12)"};
const FILTER_LABEL={none:"bez filtra",hearts:"💗 serca",neon:"🌆 neon",
  vintage:"📼 vintage",mono:"🖤 mono"};

function fmtClock(){
  const m=S().minutes,h=Math.floor(m/60)%24,mm=m%60;
  return String(h).padStart(2,"0")+":"+String(mm).padStart(2,"0");
}
function ding(freq){
  if(S().muted)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    ding.ctx=ding.ctx||new AC();
    const t=ding.ctx.currentTime;
    [freq||880,(freq||880)*1.335].forEach((f,i)=>{
      const o=ding.ctx.createOscillator(),g=ding.ctx.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,t+i*0.11);
      g.gain.exponentialRampToValueAtTime(0.09,t+i*0.11+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,t+i*0.11+0.34);
      o.connect(g).connect(ding.ctx.destination);
      o.start(t+i*0.11);o.stop(t+i*0.11+0.4);
    });
  }catch(e){}
  if(navigator.vibrate)navigator.vibrate(35);
}

/* ---------- powiadomienia ---------- */
function pushNotif(app,title,body,action){
  const p=phoneState();
  const n={app,title,body,t:fmtClock(),day:S().day,read:false,action:action||app};
  p.notifs.unshift(n);p.notifs=p.notifs.slice(0,40);
  N().save();
  showBanner(n);
  ding(app==="snapchat"?1174:app==="instagram"?988:880);
  if(isOpen)renderStatus();
  return n;
}
function showBanner(n){
  const b=$("notifBanner");if(!b)return;
  b.innerHTML=`<div class="nbIcon">${ICONS[n.app]||ICONS.messages}</div>
    <div class="nbText"><b>${esc(n.title)}</b><span>${esc(n.body)}</span></div>
    <div class="nbTime">teraz</div>`;
  b.classList.remove("hidden");b.classList.add("show");
  b.onclick=()=>{hideBanner();openPhoneApp(n.action||n.app);};
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(hideBanner,5200);
}
function hideBanner(){
  const b=$("notifBanner");if(!b)return;
  b.classList.remove("show");
  setTimeout(()=>b.classList.add("hidden"),320);
}
/* v8.3: powiadomienia zależne od sytuacji, relacji i fabuły.
   Każdy builder zwraca funkcję albo null, gdy kontekst nie pasuje. */
const NOTIF_BUILDERS=[
  ()=>pushNotif("instagram","Instagram",pick([
    "piotrek polubił twoje zdjęcie ❤️","julia skomentowała: ogień jak zawsze 🔥",
    "masz 12 nowych obserwujących","basia wspomniała cię w relacji",
    "maja wysłała ci rolkę: to musisz zobaczyć","oliwia zapisała twój post 🔖"]),"instagram"),
  ()=>{const who=pick(["piotrek","basia","julia","oliwia","maja"]);
    receiveSnap(who);
    pushNotif("snapchat","Snapchat",who+" wysłał(a) ci snapa 👻","snapchat");},
  ()=>{const who=pick(["piotrek","basia","julia","oliwia","maja"]);
    const ctx=N().chatCtx?N().chatCtx(who):{};
    const msg=window.ChatEngine?ChatEngine.initiative(who,ctx):"ej, żyjesz?";
    const p=phoneState();p.dmExtra[who]=p.dmExtra[who]||[];
    p.dmExtra[who].push([who,msg,{t:fmtClock()}]);N().save();
    pushNotif("messages",who,msg,"messages");},
  /* nowy post znajomego w feedzie */
  ()=>{const post=pick(FRIEND_POSTS);const p=phoneState();
    p.feedExtra.unshift({who:post.who,img:post.img,cap:post.cap,
      likes:Math.round(rnd(40,420)),comments:[],t:fmtClock(),day:S().day});
    p.feedExtra=p.feedExtra.slice(0,12);N().save();
    pushNotif("instagram","Instagram",PEOPLE[post.who].handle+
      " dodał(a) nowy post 📸","instagram");},
  ()=>pushNotif("zappka","Żappka","masz "+phoneState().zappsy+
    " żappsów — kawa za żappsy czeka ☕","zappka"),
  ()=>pushNotif("bank","Bank",pick([
    "wpłata z Artii zaksięgowana 💰","przypomnienie: czynsz za kilka dni",
    "cel Paryż: "+S().paris+" / 2500 zł 🗼",
    "saldo: "+S().money+" zł. nadia, kosmetyki poczekają? 💄"]),"bank"),
  ()=>pushNotif("calendar","Kalendarz",S().day<7&&S().mode!=="freeplay"?
    "wielki pokaz za "+(7-S().day)+" dni — próba w Artii 💃":
    "dziś wielki pokaz w teatrze! 🌟","calendar"),
  ()=>pushNotif("tiktok","TikTok",pick([
    "twoja rolka z tańcem rośnie 📈","basia polubiła twoją rolkę",
    "nowy trend taneczny — nagraj swoją wersję",
    "maja skomentowała twoją rolkę: ogień 🔥"]),"tiktok"),
  /* kontekst: pogoda */
  ()=>S().weather==="rain"?pushNotif("messages","julia",
    "Nadia, leje. Parasol i kurtka, bez dyskusji ☔","messages"):null,
  ()=>S().weather==="sun"?pushNotif("messages","basia",
    "słońce!! bulwary po zajęciach? ☀️","messages"):null,
  ()=>S().weather==="snow"?pushNotif("messages","piotrek",
    "śnieg. ubierz się ciepło, nadia ❄️","messages"):null,
  /* kontekst: pora dnia */
  ()=>{const h=S().minutes/60;
    return h>=21?pushNotif("messages","piotrek",
      "nocny dyżur. śpij dobrze, nadia 🌙","messages"):
      h<10?pushNotif("messages","julia",
      "Dzień dobry. Zajęcia dziś bez zmian, woda i śniadanie ✔","messages"):null;},
  /* kontekst: potrzeby */
  ()=>S().needs&&S().needs.sytosc<35?pushNotif("zappka","Żappka",
    "głodna? hot-dog za żappsy czeka 🌭","zappka"):null,
  ()=>S().needs&&S().needs.energia<35?pushNotif("messages","oliwia",
    "wyglądasz na zmęczoną. sen to najlepszy suplement 😴","messages"):null,
  ()=>S().needs&&S().needs.nastroj<35?pushNotif("messages","piotrek",
    "ej. widzę, że coś nie tak. jestem, gadaj ❤️","messages"):null,
  /* kontekst: relacje i streaki */
  ()=>{const p=phoneState();const who=pick(Object.keys(p.streaks));
    return (p.streaks[who]||0)>=7?pushNotif("snapchat","Snapchat",
      "streak z "+who+" 🔥"+p.streaks[who]+" — nie pozwól mu umrzeć!","snapchat"):null;},
  ()=>S().rel&&S().rel.piotrek>=75?pushNotif("messages","piotrek",
    pick(["tęsknię. tak po prostu","kawa jutro? taka jak lubisz",
      "nie znikaj mi bez wieści, dobra?"]),"messages"):null,
  /* kontekst: miejsce */
  ()=>S().loc==="artia"||S().loc==="artiaRec"?pushNotif("instagram","Instagram",
    "dzieciaki z artii oznaczyły cię w relacji 💃","instagram"):null,
  ()=>S().loc==="bulwary"?pushNotif("snapchat","Snapchat",
    "basia: złapałaś zachód?? wyślij snapa 🌅","snapchat"):null,
  /* kontekst: bateria i pokaz */
  ()=>phoneState().battery<30?pushNotif("settings","Bateria",
    phoneState().battery+"% — ładowarka w salonie, nadia 🔌","settings"):null,
  ()=>S().day>=5&&S().day<=7&&S().mode!=="freeplay"?pushNotif("messages","maja",
    "pokaz już blisko. twoja choreo da radę, nadia ✨","messages"):null,
];
let lastNotifIdx=-1;
function fireNotif(){
  /* anty-powtórka: nie ten sam builder dwa razy z rzędu;
     buildery kontekstowe zwracają null, gdy nie pasują — próbuj dalej */
  for(let tries=0;tries<8;tries++){
    const i=Math.floor(Math.random()*NOTIF_BUILDERS.length);
    if(i===lastNotifIdx)continue;
    const r=NOTIF_BUILDERS[i]();
    if(r){lastNotifIdx=i;return r;}
  }
  return NOTIF_BUILDERS[2]();
}
function scheduleNotifs(){
  clearTimeout(notifTimer);
  const loop=()=>{
    if(N()&&N().started&&document.visibilityState==="visible"){
      if(Math.random()<0.16)incomingCall(pick(["piotrek","piotrek","basia","julia"]));
      else fireNotif();
    }
    notifTimer=setTimeout(loop,rnd(40000,95000));
  };
  notifTimer=setTimeout(loop,rnd(25000,50000));
}
function batteryLoop(){
  clearInterval(batteryTimer);
  batteryTimer=setInterval(()=>{
    if(!N()||!N().started)return;
    const p=phoneState();
    if(p.battery>0)p.battery=Math.max(0,p.battery-1);
    if(p.battery===15)pushNotif("settings","Bateria","15% — podłącz mnie w mieszkaniu 🔌","settings");
    if(p.battery===0)pushNotif("settings","Bateria","telefon padł. ładowarka w salonie, nadia","settings");
    if(isOpen)renderStatus();
    N().save();
  },90000);
}
/* ---------- zdjęcia ze sceny 3D ---------- */
function snapshot(cb){
  let src=null;
  try{ if(window.G3D&&window.G3D.ready)src=window.G3D.snapshot(); }catch(e){}
  if(!src){cb(S().outfit?("assets/"+({ "09":"nadia.webp"})[S().outfit]||"assets/nadia.webp"):"assets/nadia.webp");return;}
  const img=new Image();
  img.onload=()=>{
    const w=540,h=Math.round(540*img.height/img.width);
    const c=document.createElement("canvas");c.width=w;c.height=h;
    c.getContext("2d").drawImage(img,0,0,w,h);
    cb(c.toDataURL("image/jpeg",0.72));
  };
  img.onerror=()=>cb(src);
  img.src=src;
}
function saveToGallery(img,src){
  const p=phoneState();
  p.gallery.unshift({img,t:fmtClock(),day:S().day,src:src||"aparat"});
  p.gallery=p.gallery.slice(0,14);
  N().save();
}
function publishInstagram(img,caption,asStory){
  const p=phoneState();
  const post={img,cap:caption||"warszawa, ja i ten klimat 💚",likes:0,
    comments:[],t:fmtClock(),day:S().day,story:!!asStory,mine:true};
  p.posts.unshift(post);p.posts=p.posts.slice(0,24);
  saveToGallery(img,"instagram");
  N().advance(10);N().need("spoleczne",8);N().need("nastroj",6);
  N().save();
  /* lajki i komentarze przychodzą z czasem */
  let waves=0;
  const iv=setInterval(()=>{
    waves++;
    post.likes+=Math.round(rnd(14,60)*(1+S().skills.charyzma/50));
    if(waves===1)pushNotif("instagram","Instagram",
      pick(["piotrek","basia","julia","oliwia"])+" polubił(a) twój "+
      (asStory?"story":"post")+" ❤️","instagram");
    if(waves===2){
      const who=pick(["piotrek","basia","maja","oliwia","julia"]);
      post.comments.push([who,pick(COMMENT_POOL)]);
      pushNotif("instagram","Instagram",who+" skomentował(a): "+post.comments[post.comments.length-1][1],"instagram");
    }
    if(waves===3){
      const gain=Math.round(rnd(9,34));
      S().followers+=gain;
      if(S().followers>=1000)N().toast("🏆 1000 obserwujących!");
      pushNotif("instagram","Instagram","+"+gain+" nowych obserwujących 📈","instagram");
      clearInterval(iv);
    }
    N().save();
    if(isOpen&&(screen==="instagram"))renderScreen();
  },rnd(9000,15000));
  return post;
}
function publishSnap(img,caption,filter,to){
  const p=phoneState();
  const recipient=to&&to!=="story"?to:null;
  p.snaps.unshift({from:"nadia",to:recipient||"story",img,text:caption||"",
    filter:filter||"none",t:fmtClock(),day:S().day,seen:true,story:!recipient});
  p.snaps=p.snaps.slice(0,24);
  saveToGallery(img,"snapchat");
  N().advance(5);N().need("spoleczne",6);N().save();
  setTimeout(()=>{
    const who=recipient||pick(["piotrek","basia","julia"]);
    p.streaks[who]=(p.streaks[who]||0)+1;
    /* odpowiedź: snap ze sceny + czasem wiadomość w głosie postaci */
    snapshot(sceneImg=>{
      p.snaps.unshift({from:who,img:sceneImg||PEOPLE[who].img,
        text:pick(SNAP_TEXTS_BY[who]||SNAP_TEXTS),
        filter:"none",t:fmtClock(),day:S().day,seen:false});
      p.snaps=p.snaps.slice(0,24);
      pushNotif("snapchat","Snapchat",who+" odpowiedział(a) na "+
        (recipient?"twojego snapa":"twoje story")+" 👻 streak "+
        p.streaks[who]+" 🔥","snapchat");
      N().save();
      if(isOpen&&screen==="snapchat")renderScreen();
    });
  },rnd(12000,22000));
}
function receiveSnap(who){
  const p=phoneState();
  /* v8.3: przychodzący snap to zdjęcie sceny, nie portret postaci */
  snapshot(sceneImg=>{
    p.snaps.unshift({from:who,img:sceneImg||PEOPLE[who].img,
      text:pick(SNAP_TEXTS_BY[who]||SNAP_TEXTS),
      filter:pick(["none","hearts","neon","vintage"]),t:fmtClock(),day:S().day,seen:false});
    p.snaps=p.snaps.slice(0,24);N().save();
    if(isOpen&&screen==="snapchat")renderScreen();
  });
}
/* v8.3: integracja ze światem — wydarzenie w grze → wiadomość po czasie.
   kind: meet (spotkanie), quarrel (kłótnia), apology, photo, show */
function phoneEvent(kind,who){
  if(!who||!PEOPLE[who])return;
  const p=phoneState();
  const lines={
    meet:["miło było cię widzieć dziś 💚","ej, dobrze było pogadać na żywo",
      "następnym razem kawa, umowa?"],
    quarrel:["ej. nie chcę, żebyśmy tak kończyły dzień. przepraszam",
      "myślę o tamtej rozmowie. pogadajmy spokojnie, dobra?"],
    apology:["dobra, już mi przeszło. kawa na zgodę? ☕"],
    photo:["widziałam twoje zdjęcie. ogień 🔥","to zdjęcie!! warszawa twoja 💚"],
    show:["powodzenia na pokazie, będę w pierwszym rzędzie 🌟"],
  };
  const pool=lines[kind];if(!pool)return;
  setTimeout(()=>{
    if(!N()||!N().started)return;
    const msg=pick(pool);
    p.dmExtra[who]=p.dmExtra[who]||[];
    p.dmExtra[who].push([who,msg,{t:fmtClock()}]);N().save();
    pushNotif("messages",who,msg,"messages");
  },rnd(25000,60000));
}

/* ---------- render: status / blokada / home / shade ---------- */
function unreadCount(){return phoneState().notifs.filter(n=>!n.read).length;}
function renderStatus(){
  const el=$("phoneStatus");if(!el)return;
  const p=phoneState();
  const batt=p.battery;
  el.innerHTML=`<span class="psTime">${fmtClock()}</span>
    <span class="psRight">
      <span class="psSignal"><i></i><i></i><i></i><i></i></span> 5G
      <span class="psWifi">📶</span>
      <span class="psBatt ${batt<=15?"low":""}"><span style="width:${batt}%"></span></span>${batt}%
    </span>`;
  el.onclick=()=>{shadeOpen=!shadeOpen;renderShade();};
}
function renderShade(){
  const el=$("phoneShade");if(!el)return;
  if(!shadeOpen){el.classList.add("hidden");return;}
  const p=phoneState();
  el.classList.remove("hidden");
  el.innerHTML=`<div class="shadeHead"><b>Powiadomienia</b>
      <button data-act="clearNotifs">wyczyść</button></div>`+
    (p.notifs.length?p.notifs.map((n,i)=>`
      <button class="shadeItem ${n.read?"read":""}" data-act="openNotif" data-arg="${i}">
        <span class="nbIcon">${ICONS[n.app]||ICONS.messages}</span>
        <span class="nbText"><b>${esc(n.title)}</b><span>${esc(n.body)}</span></span>
        <span class="nbTime">${esc(n.t)}</span></button>`).join("")
      :`<p class="phEmpty">cisza. aż dziwnie 📭</p>`);
}
function weatherLabel(){
  return {sun:"☀️ słonecznie 21°",cloud:"☁️ pochmurno 17°",
    rain:"🌧️ deszcz 14°",snow:"❄️ śnieg -2°"}[S().weather]||"☀️ 21°";
}
function appIcon(id,label,badge){
  return `<button class="appIcon" data-act="openApp" data-arg="${id}">
    <span class="appGlyph">${ICONS[id]}${badge?`<em class="appBadge">${badge}</em>`:""}</span>
    <span class="appLabel">${label}</span></button>`;
}
function screenLock(){
  const p=phoneState();
  const notifs=p.notifs.filter(n=>!n.read).slice(0,4);
  return `<div class="lockScreen" style="background-image:linear-gradient(rgba(10,4,24,.18),rgba(10,4,24,.55)),url('${esc(p.wallpaper)}')">
    <div class="lockClock">${fmtClock()}</div>
    <div class="lockDate">dzień ${S().day} · Warszawa · ${weatherLabel()}</div>
    <div class="lockNotifs">${notifs.map((n,i)=>`
      <button class="lockNotif" data-act="openNotif" data-arg="${p.notifs.indexOf(n)}">
        <span class="nbIcon">${ICONS[n.app]||ICONS.messages}</span>
        <span class="nbText"><b>${esc(n.title)}</b><span>${esc(n.body)}</span></span>
        <span class="nbTime">${esc(n.t)}</span></button>`).join("")}</div>
    <button class="unlockBtn" data-act="unlock">przeciągnij, żeby odblokować ↑</button>
  </div>`;
}
function screenHome(){
  const p=phoneState();
  const badges={instagram:p.notifs.filter(n=>!n.read&&n.app==="instagram").length,
    snapchat:p.snaps.filter(s=>!s.seen&&s.from!=="nadia").length,
    messages:p.notifs.filter(n=>!n.read&&n.app==="messages").length};
  return `<div class="homeScreen" style="background-image:linear-gradient(rgba(10,4,24,.25),rgba(10,4,24,.45)),url('${esc(p.wallpaper)}')">
    <div class="widget">
      <div><div class="widgetClock">${fmtClock()}</div>
      <div class="widgetSub">dzień ${S().day} · ${S().day<7?"pokaz za "+(7-S().day)+" dni":"wielki pokaz 🌟"}</div></div>
      <div class="widgetWeather">${weatherLabel()}<br><span>Warszawa</span></div>
    </div>
    <div class="appGrid">${APPS.map(([id,label])=>appIcon(id,label,badges[id]||0)).join("")}</div>
    <div class="dock">${DOCK.map(id=>appIcon(id,"",badges[id]||0)).join("")}</div>
  </div>`;
}
function appHeader(title,back){
  return `<div class="appBar">
    <button class="appBack" data-act="${back?"back":"home"}">‹</button>
    <b>${title}</b><span class="appBarSpacer"></span></div>`;
}

/* ---------- INSTAGRAM ---------- */
function igPostHTML(post,i,mine){
  const who=mine?"nadia":post.who;
  const person=PEOPLE[who];
  const liked=phoneState().liked[(mine?"mine":"seed")+i];
  return `<article class="igPost">
    <header><img class="avatar" src="${person.img}" alt=""
      ${mine?"":`data-act="igUser" data-arg="${who}"`}>
      <div ${mine?"":`data-act="igUser" data-arg="${who}"`}><b>${person.handle}</b><span>${mine?"Warszawa · "+post.t:"Warszawa"}</span></div>
      <span class="igDots">•••</span></header>
    <img class="igImg" src="${esc(post.img)}" alt="" data-act="likePost" data-arg="${mine?"mine":"seed"}:${i}">
    <div class="igActions">
      <button data-act="likePost" data-arg="${mine?"mine":"seed"}:${i}">${liked?"❤️":"🤍"}</button>
      <button data-act="commentPost" data-arg="${mine?"mine":"seed"}:${i}">💬</button>
      <button data-act="sharePost">➤</button>
      <span class="sp"></span><button data-act="savePost">🔖</button>
    </div>
    <div class="igLikes">${post.likes+(liked?1:0)} polubień</div>
    <p class="igCap"><b>${person.handle}</b> ${esc(post.cap)}</p>
    ${(post.comments||[]).map(c=>`<p class="igComment"><b>${esc(c[0])}</b> ${esc(c[1])}</p>`).join("")}
  </article>`;
}
function screenInstagram(tab){
  tab=tab||"feed";
  const p=phoneState();
  const stories=["nadia","basia","julia","maja","oliwia","piotrek"].map(w=>`
    <button class="storyRing" data-act="viewStory" data-arg="${w}">
      <img src="${PEOPLE[w].img}" alt=""><span>${w==="nadia"?"twoja relacja":PEOPLE[w].handle}</span>
    </button>`).join("");
  let body="";
  if(storyView){
    const who=storyView;
    body=`<div class="storyView">
      <img src="${PEOPLE[who].img}" alt="">
      <div class="storyText"><b>${PEOPLE[who].handle}</b>
      <span>${esc(pick(STORY_POOL[who]||STORY_POOL.nadia))}</span></div>
      <div class="phBtnRow">
        <button class="phBtn primary" data-act="storyReact" data-arg="${who}">❤️ reaguj</button>
        <button class="phBtn" data-act="storyClose">zamknij</button>
      </div></div>`;
  }else if(tab==="feed"){
    body=`<div class="stories">${stories}</div>`+
      p.posts.filter(x=>!x.story).map((post,i)=>igPostHTML(post,i,true)).join("")+
      (p.feedExtra||[]).map((post,i)=>igPostHTML(post,"x"+i,false)).join("")+
      FEED_SEED.map((post,i)=>igPostHTML(post,i,false)).join("");
  }else if(tab&&tab.startsWith("user:")){
    const who=tab.slice(5),person=PEOPLE[who];
    const following=!!p.following[who];
    const theirPosts=(p.feedExtra||[]).filter(x=>x.who===who)
      .concat(FEED_SEED.filter(x=>x.who===who));
    body=`<div class="igProfile">
      <img class="igAvatarBig" src="${person.img}" alt="">
      <div class="igStats">
        <div><b>${theirPosts.length+9}</b><span>postów</span></div>
        <div><b>${following?1284:1283}</b><span>obserwujących</span></div>
        <div><b>212</b><span>obserwowanych</span></div>
      </div></div>
      <p class="igBio"><b>${person.handle}</b> ✨<br>${esc(pick(STORY_POOL[who]||[""]))}</p>
      <div class="phBtnRow">
        <button class="phBtn ${following?"":"primary"}" data-act="followToggle" data-arg="${who}">
          ${following?"obserwujesz ✔":"obserwuj"}</button>
        <button class="phBtn" data-act="openDM" data-arg="${who}">wiadomość</button>
      </div>
      <div class="igGrid">${theirPosts.map(post=>`<img src="${esc(post.img)}" alt="">`).join("")}</div>`;
  }else if(tab==="profile"){
    const mine=p.posts;
    body=`<div class="igProfile">
      <img class="igAvatarBig" src="assets/nadia.webp" alt="">
      <div class="igStats">
        <div><b>${15+mine.length}</b><span>postów</span></div>
        <div><b>${S().followers}</b><span>obserwujących</span></div>
        <div><b>159</b><span>obserwowanych</span></div>
      </div></div>
      <p class="igBio"><b>szwxnder</b> ✨🫶<br>dancer / instructor @artiawarsaw 💃<br>
      uczę dzieciaki hip-hopu · warszawa</p>
      <div class="igGrid">${mine.map(post=>`<img src="${esc(post.img)}" alt="">`).join("")}
        ${["assets/outfit-pink.webp","assets/scene-nadia-studio.webp","assets/outfit-red.webp",
           "assets/scene-nadia-piotrek.webp","assets/outfit-white.webp","assets/outfit-stage.webp"]
          .map(src=>`<img src="${src}" alt="">`).join("")}</div>`;
  }else if(tab==="dm"){
    body=Object.keys(DM_SEED).map(w=>`
      <button class="dmRow" data-act="openDM" data-arg="${w}">
        <img class="avatar" src="${PEOPLE[w].img}" alt="">
        <span><b>${PEOPLE[w].handle}</b><small>${esc(lastDM(w))}</small></span>
        <span class="dmCam">📷</span></button>`).join("");
  }else if(tab==="new"){
    body=`<div class="igNew">
      <p>zrób zdjęcie sceny 3d i wrzuć jako post albo story 📸</p>
      <div class="camPreview" id="igPreview"><span>podgląd aparatu…</span></div>
      <input id="igCaption" class="phInput" placeholder="podpis… np. artia, neon i ja 💚" maxlength="90">
      <div class="phBtnRow">
        <button class="phBtn" data-act="igShoot">📸 zdjęcie</button>
        <button class="phBtn primary" data-act="igPublish">opublikuj post</button>
        <button class="phBtn" data-act="igPublishStory">story</button>
      </div></div>`;
  }
  return `<div class="appScreen ig">
    <div class="appBar igBar"><button class="appBack" data-act="home">‹</button>
      <b class="igLogo">Instagram</b><span class="appBarSpacer"></span>
      <button class="igTopBtn" data-act="igTab" data-arg="new">＋</button>
      <button class="igTopBtn" data-act="igTab" data-arg="dm">➤</button></div>
    <div class="appBody">${body}</div>
    <nav class="igNav">
      <button data-act="igTab" data-arg="feed" class="${tab==="feed"?"on":""}">⌂</button>
      <button data-act="igTab" data-arg="new" class="${tab==="new"?"on":""}">＋</button>
      <button data-act="igTab" data-arg="dm" class="${tab==="dm"?"on":""}">➤</button>
      <button data-act="igTab" data-arg="profile" class="${tab==="profile"?"on":""}">
        <img src="assets/nadia.webp" alt=""></button>
    </nav></div>`;
}
function lastDM(who){
  const extra=phoneState().dmExtra[who]||[];
  if(extra.length)return extra[extra.length-1][1];
  const seed=DM_SEED[who];return seed[seed.length-1];
}
const dmTyping={};
function screenDM(who){
  const extra=phoneState().dmExtra[who]||[];
  const msgs=DM_SEED[who].map(m=>[who,m]).concat(extra);
  const lastMine=[...msgs].reverse().find(m=>m[0]==="nadia");
  return `<div class="appScreen">
    ${appHeader(PEOPLE[who].handle,"instagram")}
    <div class="appBody chatBody" id="chatBody">
      ${msgs.map(([from,text,meta])=>`<div class="chatMsg ${from==="nadia"?"me":""}">${esc(text)}${
        meta&&meta.reaction?`<span class="chatReaction">${meta.reaction}</span>`:""}${
        meta&&meta.t?`<small class="chatTime">${meta.t}</small>`:""}</div>`).join("")}
      ${lastMine&&lastMine[2]&&lastMine[2].seen?`<div class="chatSeen">wyświetlono</div>`:""}
      ${dmTyping[who]?`<div class="chatMsg typing"><span></span><span></span><span></span></div>`:""}
    </div>
    <div class="chatInputRow">
      <input id="chatInput" class="phInput" placeholder="wiadomość…" maxlength="240">
      <button class="phBtn primary" data-act="sendDM" data-arg="${who}">wyślij</button>
    </div></div>`;
}
function sendDM(who){
  const inp=$("chatInput");if(!inp||!inp.value.trim())return;
  const p=phoneState(), text=inp.value.trim();
  p.dmExtra[who]=p.dmExtra[who]||[];
  const mine=["nadia",text,{t:fmtClock(),seen:false}];
  p.dmExtra[who].push(mine);
  N().need("spoleczne",4);N().save();
  renderScreen();
  /* realistyczny czat: wyświetlono → pisanie → seria odpowiedzi */
  const mem=p.dmMemory[who]=p.dmMemory[who]||{};
  const res=window.ChatEngine
    ?ChatEngine.reply(who,text,mem,N().chatCtx?N().chatCtx(who):{day:S().day,loc:S().loc})
    :{messages:[pick(REPLIES[who]||["dobra, ogarniam"])],effects:{rel:1,mood:1}};
  setTimeout(()=>{mine[2].seen=true;
    if(Math.random()<0.3)mine[2].reaction="❤️";
    N().save();
    if(isOpen&&screen==="dm"&&screenParam===who)renderScreen();
  },rnd(700,1800));
  let delay=rnd(1400,2600);
  res.messages.forEach((m,i)=>{
    setTimeout(()=>{dmTyping[who]=true;
      if(isOpen&&screen==="dm"&&screenParam===who)renderScreen();},delay);
    delay+=Math.min(4200,700+m.length*55)+rnd(0,700);
    setTimeout(()=>{
      dmTyping[who]=false;
      p.dmExtra[who].push([who,m,{t:fmtClock()}]);
      N().save();
      if(isOpen&&screen==="dm"&&screenParam===who)renderScreen();
      else if(i===res.messages.length-1)
        pushNotif("instagram","Instagram",PEOPLE[who].handle+": "+m,"instagram");
    },delay);
    delay+=rnd(500,1400);
  });
  /* wpływ rozmowy na grę: relacja, nastrój, plan w kalendarzu */
  const fx=res.effects||{};
  if(fx.rel&&S().rel)S().rel[who]=Math.min(100,(S().rel[who]||0)+fx.rel);
  if(fx.mood)N().need("nastroj",fx.mood);
  if(fx.plan){
    p.calendarEvents.unshift({when:fx.plan.when,
      what:fx.plan.what+" z "+who+" — "+fx.plan.where+" 💬"});
    setTimeout(()=>N().toast("📅 dodano do kalendarza: "+fx.plan.what+" z "+who+
      ", "+fx.plan.where+", "+fx.plan.when),delay+300);
  }
  if(res.analysis&&(res.analysis.intent==="quarrel"||res.analysis.intent==="apology"))
    phoneEvent(res.analysis.intent,who);
  N().save();
}

/* ---------- SNAPCHAT / APARAT ---------- */
let camShot=null,snapTo="story",livePreviewTimer=null,storyView=null;
function stopLivePreview(){
  if(livePreviewTimer){clearInterval(livePreviewTimer);livePreviewTimer=null;}
}
function startLivePreview(){
  stopLivePreview();
  const tick=()=>{
    if(!isOpen||camShot||document.hidden){stopLivePreview();return;}
    const prev=$("camPreview")||$("igPreview");
    if(!prev){stopLivePreview();return;}
    snapshot(img=>{
      const el=$("camPreview")||$("igPreview");
      if(el&&isOpen&&!camShot)
        el.innerHTML=`<img src="${img}" style="filter:${FILTERS[camFilter]}" alt="">
          <div class="camLive">● podgląd na żywo</div>`;
    });
  };
  tick();
  livePreviewTimer=setInterval(tick,1200);
}
function cameraHTML(app){
  return `<div class="camWrap">
    <div class="camPreview big" id="camPreview">
      ${camShot?`<img src="${camShot}" style="filter:${FILTERS[camFilter]}" alt="">
        ${camFilter==="hearts"?'<div class="camOverlay hearts">💗 💖 💗</div>':""}
        ${camCaption?`<div class="camCaption">${esc(camCaption)}</div>`:""}`
        :`<span>podgląd na żywo ze sceny 3d 📸<br>ustaw kadr, dodaj filtr i napis</span>`}
    </div>
    <div class="filterRow">${Object.keys(FILTERS).map(f=>
      `<button class="${camFilter===f?"on":""}" data-act="setFilter" data-arg="${f}">${FILTER_LABEL[f]}</button>`).join("")}</div>
    <input id="camCaptionInput" class="phInput" placeholder="napis na zdjęciu…" maxlength="60"
      value="${esc(camCaption)}">
    ${app==="snapchat"?`<div class="filterRow snapToRow">
      ${["story","piotrek","basia","julia","oliwia","maja"].map(w=>
        `<button class="${snapTo===w?"on":""}" data-act="snapTo" data-arg="${w}">${w==="story"?"👻 story":w}</button>`).join("")}
    </div>`:""}
    <div class="phBtnRow">
      <button class="phBtn" data-act="shoot">📸 zdjęcie</button>
      ${app==="snapchat"
        ?`<button class="phBtn primary" data-act="snapPublish">👻 wyślij ${snapTo==="story"?"na story":"do: "+snapTo}</button>`
        :`<button class="phBtn" data-act="camSave">💾 do galerii</button>
          <button class="phBtn primary" data-act="camPublishIG">Instagram</button>`}
    </div></div>`;
}
function screenSnapchat(tab){
  tab=tab||"camera";
  const p=phoneState();
  let body="";
  if(tab==="camera")body=cameraHTML("snapchat");
  else if(tab==="inbox"){
    body=`<div class="snapList">${p.snaps.length?p.snaps.map((s,i)=>`
      <button class="snapRow ${s.seen?"seen":""}" data-act="viewSnap" data-arg="${i}">
        <img class="avatar" src="${PEOPLE[s.from].img}" alt="">
        <span><b>${s.from==="nadia"?"moje story":s.from}</b>
        <small>${s.story?"story":"snap"} · ${esc(s.t)} ${s.seen?"· obejrzane":"· nowe!"}</small></span>
        <span class="streak">🔥 ${p.streaks[s.from]||0}</span></button>`).join("")
      :`<p class="phEmpty">brak snapów. zrób pierwszy 👻</p>`}</div>
      <p class="phHint">streaki: ${Object.keys(p.streaks).map(k=>k+" 🔥"+p.streaks[k]).join(" · ")}</p>`;
  }
  return `<div class="appScreen snap">
    <div class="appBar snapBar"><button class="appBack" data-act="home">‹</button>
      <b>Snapchat 👻</b><span class="appBarSpacer"></span>
      <button class="igTopBtn" data-act="snapTab" data-arg="inbox">💬</button></div>
    <div class="appBody">${body}</div>
    <nav class="igNav snapNav">
      <button data-act="snapTab" data-arg="inbox" class="${tab==="inbox"?"on":""}">💬</button>
      <button data-act="snapTab" data-arg="camera" class="${tab==="camera"?"on":""}">📸</button>
      <button data-act="snapTab" data-arg="inbox">👥</button>
    </nav></div>`;
}
function screenCamera(){
  return `<div class="appScreen dark">${appHeader("Aparat 📸")}
    <div class="appBody">${cameraHTML("camera")}</div></div>`;
}
function screenGallery(viewIdx){
  const p=phoneState();
  if(viewIdx!=null&&p.gallery[viewIdx]){
    const g=p.gallery[viewIdx];
    return `<div class="appScreen dark">${appHeader("Zdjęcie","gallery")}
      <div class="appBody">
        <img class="galleryBig" src="${esc(g.img)}" alt="">
        <p class="phHint">dzień ${g.day} · ${esc(g.t)} · ${esc(g.src)}</p>
        <div class="phBtnRow">
          <button class="phBtn primary" data-act="galleryPublishIG" data-arg="${viewIdx}">Instagram</button>
          <button class="phBtn" data-act="galleryPublishSnap" data-arg="${viewIdx}">Snapchat story</button>
          <button class="phBtn danger" data-act="galleryDelete" data-arg="${viewIdx}">usuń</button>
        </div></div></div>`;
  }
  const seed=["assets/outfit-pink.webp","assets/scene-nadia-studio.webp",
    "assets/outfit-red.webp","assets/scene-nadia-piotrek.webp","assets/outfit-stage.webp"];
  return `<div class="appScreen">${appHeader("Galeria 🖼️")}
    <div class="appBody">
      ${p.gallery.length?`<div class="igGrid">${p.gallery.map((g,i)=>
        `<img src="${esc(g.img)}" alt="" data-act="galleryView" data-arg="${i}">`).join("")}</div>`
        :`<p class="phEmpty">brak twoich zdjęć — zrób pierwsze aparatem 📸</p>`}
      <h3 class="phH">z instagrama</h3>
      <div class="igGrid">${seed.map(src=>`<img src="${src}" alt="">`).join("")}</div>
    </div></div>`;
}

/* ---------- PRZEGLĄDARKA GOOGLE ---------- */
const SEARCH_DB=[
  {k:["artia","taniec","hip-hop","hip hop","zajęcia"],title:"Artia Warszawa — szkoła tańca",
   url:"artiawarsaw.pl",desc:"Zajęcia hip-hop dla dzieci, commercial, choreografie. Instruktorka Nadia zaprasza na wielki pokaz!",
   page:"<h3>Artia Warszawa 💃</h3><p>szkoła tańca w centrum warszawy. hip-hop dla dzieciaków, commercial, warsztaty.</p><p>instruktorki: nadia, julia (managerka), basia, oliwia. choreografie: maja.</p><p><b>wielki pokaz</b> — teatr, dzień 7. wstęp wolny, emocje gwarantowane.</p>"},
  {k:["warszawa","bulwary","wisła","stare miasto","zwiedzanie"],title:"Warszawa — co zobaczyć",
   url:"warszawa.pl",desc:"Bulwary nad Wisłą, Stare Miasto, Łazienki Królewskie, most i plaża miejska.",
   page:"<h3>Warszawa 🌆</h3><p>bulwary nad wisłą o zachodzie słońca, stare miasto z kolorowymi kamienicami, łazienki z pałacem na wodzie i pawiem.</p><p>tramwaj 17 jeździ przez centrum. metro szybkie, 5 zł.</p>"},
  {k:["pogoda","deszcz","temperatura"],title:"Pogoda Warszawa — dziś",
   url:"pogoda.pl",desc:"Sprawdź aktualną pogodę w grze.",
   page:"<h3>Pogoda 🌤️</h3><p>teraz: <b>"+""+"</b></p><p>nadia radzi: kurtka na wieczór, bo nad wisłą wieje.</p>"},
  {k:["przepis","śniadanie","gotowanie","obiad"],title:"Szybkie śniadanie przed zajęciami",
   url:"gotowanie.pl",desc:"Jajecznica, kawa i 10 minut spokoju. Sprawdzone przez instruktorkę tańca.",
   page:"<h3>Śniadanie mistrzyni 🍳</h3><p>jajka, chleb, kawa. lodówka musi być pełna — zakupy w galerii albo sklepie.</p><p>gotowanie w kuchni: +sytość, +nastrój. polecam.</p>"},
  {k:["makijaż","szminka","kreska","look"],title:"Makijaż sceniczny — kreska i czerwone usta",
   url:"beauty.pl",desc:"Winged eyeliner, czerwona szminka, złote naszyjniki. Look Nadii krok po kroku.",
   page:"<h3>Makijaż Nadii 💄</h3><p>kreska, długie rzęsy, głęboka czerwień na ustach, złote koła i naszyjniki z medalionem.</p><p>w grze: studio makijażu w mieszkaniu, 6 looków do wyboru.</p>"},
  {k:["paryż","paris","wieża eiffla","wyjazd"],title:"Paryż — przewodnik i koszty",
   url:"podroze.pl",desc:"Wieża Eiffla, kawiarnie, Sekwana. Cel Nadii: 2500 zł.",
   page:"<h3>Paryż 🗼</h3><p>cel: <b>2500 zł</b> odłożone w banku. potem mapa → paryż i zwiedzanie.</p><p>jasna kurtka podróżna już w garderobie czeka.</p>"},
  {k:["żappka","żappsy","żabka","promocja"],title:"Żappka — żappsy i promocje",
   url:"zabka.pl",desc:"Zbieraj żappsy, aktywuj nagrody w aplikacji, skanuj kod przy kasie.",
   page:"<h3>Żappka 🐸</h3><p>masz żappsy do wykorzystania — kawa, hot-dog i przekąski za punkty.</p><p>aktywuj nagrodę w aplikacji Żappka w telefonie.</p>"},
  {k:["praca","ochrona","dyżur","piotrek"],title:"Ochrona biurowa — na czym polega dyżur",
   url:"praca.pl",desc:"Recepcja, monitory, obchody. Nocne dyżury w centrum Warszawy.",
   page:"<h3>Dyżur w ochronie 🛡️</h3><p>garnitur, czerwony krawat, recepcja i monitory. piotrek czuwa, żeby inni mogli spać spokojnie.</p><p>odwiedź go wieczorem w biurowcu — kawa mile widziana.</p>"},
];
let browserQuery="",browserPage=null;
function screenBrowser(){
  const p=phoneState();
  let body="";
  if(browserPage){
    const item=SEARCH_DB[browserPage];
    let page=item.page;
    if(item.title.startsWith("Pogoda"))
      page=page.replace("<b></b>","<b>"+weatherLabel()+"</b>");
    body=`<div class="webPage"><div class="webUrl">🔒 ${item.url}</div>${page}
      <button class="phBtn" data-act="browserBack">‹ wyniki</button></div>`;
  }else if(browserQuery){
    const q=browserQuery.toLowerCase();
    const hits=SEARCH_DB.map((item,i)=>[item,i])
      .filter(([item])=>item.k.some(k=>q.includes(k)||k.includes(q))||
        item.title.toLowerCase().includes(q));
    body=`<p class="phHint">wyniki dla „${esc(browserQuery)}” (${hits.length||SEARCH_DB.length})</p>`+
      (hits.length?hits:SEARCH_DB.map((item,i)=>[item,i])).map(([item,i])=>`
      <button class="searchHit" data-act="browserOpen" data-arg="${i}">
        <span class="searchUrl">${item.url}</span>
        <b>${item.title}</b><span>${item.desc}</span></button>`).join("");
  }else{
    body=`<div class="googleHome">
      <div class="googleLogo"><span style="color:#4285f4">G</span><span style="color:#ea4335">o</span><span style="color:#fbbc05">o</span><span style="color:#4285f4">g</span><span style="color:#34a853">l</span><span style="color:#ea4335">e</span></div>
      <div class="searchBox"><span>🔍</span>
        <input id="searchInput" placeholder="szukaj w google…" maxlength="60">
        <button data-act="browserSearch">szukaj</button></div>
      <div class="searchChips">${["artia taniec","pogoda warszawa","makijaż kreska","paryż wyjazd","żappsy promocja"]
        .map(q=>`<button data-act="browserChip" data-arg="${q}">${q}</button>`).join("")}</div>
      ${p.searches.length?`<h3 class="phH">historia</h3>`+p.searches.slice(0,6).map(q=>
        `<button class="searchHit small" data-act="browserChip" data-arg="${esc(q)}">🕐 ${esc(q)}</button>`).join(""):""}
    </div>`;
  }
  return `<div class="appScreen browser">${appHeader("Przeglądarka")}
    <div class="appBody">${body}</div></div>`;
}
function doSearch(q){
  browserQuery=(q||"").trim();browserPage=null;
  if(browserQuery){
    const p=phoneState();
    p.searches=[browserQuery].concat(p.searches.filter(x=>x!==browserQuery)).slice(0,10);
    N().save();
  }
  renderScreen();
}

/* ---------- WIADOMOŚCI / TELEFON ---------- */
function screenMessages(){
  return `<div class="appScreen">${appHeader("Wiadomości 💬")}
    <div class="appBody">${Object.keys(DM_SEED).map(w=>`
      <button class="dmRow" data-act="openDM" data-arg="${w}">
        <img class="avatar" src="${PEOPLE[w].img}" alt="">
        <span><b>${w}</b><small>${esc(lastDM(w))}</small></span></button>`).join("")}
    </div></div>`;
}
function screenPhoneApp(){
  if(callState)return screenCall();
  return `<div class="appScreen">${appHeader("Telefon 📞")}
    <div class="appBody">
      <h3 class="phH">ulubione</h3>
      ${Object.keys(DM_SEED).map(w=>`
      <div class="dmRow static">
        <img class="avatar" src="${PEOPLE[w].img}" alt="">
        <span><b>${w}</b><small>${w==="piotrek"?"moja osoba ❤️":"ekipa z artii"}</small></span>
        <button class="callBtn" data-act="call" data-arg="${w}">📞</button>
        <button class="callBtn msg" data-act="openDM" data-arg="${w}">💬</button>
      </div>`).join("")}
    </div></div>`;
}
function screenCall(){
  const c=callState,person=PEOPLE[c.who];
  const mm=String(Math.floor(c.seconds/60)).padStart(2,"0"),
        ss=String(c.seconds%60).padStart(2,"0");
  return `<div class="callScreen">
    <img class="callAvatar" src="${person.img}" alt="">
    <h2>${c.who}</h2>
    <p>${c.phase==="ringing"?(c.incoming?"połączenie przychodzące…":"dzwonię…"):
        c.phase==="talking"?mm+":"+ss+" · "+esc(c.line||""):c.phase}</p>
    <div class="callBtns">
      ${c.phase==="ringing"&&c.incoming?`
        <button class="callAccept" data-act="callAccept">📞</button>
        <button class="callDecline" data-act="callEnd">📵</button>`
        :`<button class="callDecline" data-act="callEnd">📵</button>`}
    </div>
    <p class="phHint light">głośnik · wycisz · klawiatura</p>
  </div>`;
}
const CALL_LINES={
  piotrek:["ej. co tam?","u mnie dyżur, cisza i monitory","ty jak, stres przed pokazem?",
    "hej. ogarniesz to. wiem to","kawa po twoich zajęciach?","dobra, nie przeszkadzam. jestem jak coś"],
  julia:["nadia, grafik masz na telefonie","próba jutro o 16, nie zapomnij","i weź wodę!!"],
  basia:["nadiaaa, opowiadaj","kawa jutro, bez wymówek","dzieciaki cię uwielbiają, serio"],
  oliwia:["ćwiczyłam ten krok","robimy wspólne zajęcia?","będzie ogień"],
  maja:["twoja choreo ma coś w sobie","widzimy się na próbie","nie stresuj się, błyszczysz"],
};
function startCall(who,incoming){
  callState={who,incoming:!!incoming,phase:"ringing",seconds:0,line:"",lineIdx:0};
  screen="phone";renderScreen();
  ding(660);
  if(!incoming){
    setTimeout(()=>{
      if(callState&&callState.who===who&&callState.phase==="ringing")acceptCall();
    },rnd(1800,3200));
  }
}
function acceptCall(){
  if(!callState)return;
  callState.phase="talking";callState.seconds=0;
  callState.line=(CALL_LINES[callState.who]||["hej"])[0];
  N().need("spoleczne",12);N().need("nastroj",8);
  clearInterval(callState.timer);
  callState.timer=setInterval(()=>{
    if(!callState){return;}
    callState.seconds++;
    if(callState.seconds%6===0){
      const lines=CALL_LINES[callState.who]||["hej"];
      callState.lineIdx=Math.min(callState.lineIdx+1,lines.length-1);
      callState.line=lines[callState.lineIdx];
    }
    if(isOpen&&screen==="phone")renderScreen();
  },1000);
  renderScreen();
}
function endCall(){
  if(callState&&callState.timer)clearInterval(callState.timer);
  const who=callState?callState.who:null;
  callState=null;
  if(who)N().toast("rozmowa z "+who+" zakończona 📞");
  renderScreen();
}
function incomingCall(who){
  if(callState||!N().started)return;
  pushNotif("phone","Telefon",who+" dzwoni do ciebie 📞","phone");
  ding(740);setTimeout(()=>ding(740),450);
  if(navigator.vibrate)navigator.vibrate([120,80,120]);
  if(isOpen)startCall(who,true);
  else{
    /* baner kliknięty otworzy telefon; zapamiętaj oczekujące połączenie */
    pendingCall=who;
    setTimeout(()=>{if(pendingCall===who)pendingCall=null;},30000);
  }
}
let pendingCall=null;

/* ---------- MAPY / MUZYKA / BANK / KALENDARZ / ŻAPPKA / TIKTOK ---------- */
function screenMaps(){
  const locs=N().LOCS;
  const pins=Object.keys(locs).map(k=>{
    const L=locs[k],npc=N().npcAt(k);
    return `<button class="mapPin2 ${k===S().loc?"here":""}" style="left:${L.x}%;top:${L.y}%"
      data-act="mapTravel" data-arg="${k}">${L.em}<span>${L.name}${npc?" · 💬 "+npc:""}</span></button>`;
  }).join("");
  return `<div class="appScreen">${appHeader("Mapy 🗺️ Warszawa")}
    <div class="appBody">
      <div class="phoneMap"><img src="assets/map-warsaw.webp" alt="">${pins}</div>
      <p class="phHint">jesteś: <b>${locs[S().loc].name}</b> · kliknij pin, żeby pojechać metrem (5 zł)</p>
      <button class="phBtn" data-act="openBigMap">otwórz dużą mapę</button>
    </div></div>`;
}
const TRACKS=[
  {title:"Neon w Artii",artist:"nadia & ekipa",bpm:128,notes:[440,523,659,784,659,523]},
  {title:"Bulwary o zachodzie",artist:"warszawa chill",bpm:92,notes:[392,494,587,494,440,392]},
  {title:"Hip-hop dla dzieciaków",artist:"artia kids",bpm:140,notes:[523,523,659,784,880,784]},
  {title:"Dyżur o północy",artist:"piotrek",bpm:76,notes:[330,392,440,392,330,294]},
  {title:"Paryż czeka",artist:"nadia",bpm:104,notes:[587,659,784,880,784,659]},
];
function screenMusic(){
  return `<div class="appScreen dark">${appHeader("Muzyka 🎵")}
    <div class="appBody">
      <img class="musicCover" src="assets/scene-nadia-studio.webp" alt="">
      ${TRACKS.map((t,i)=>`
      <div class="dmRow static">
        <span class="trackNum">${musicState&&musicState.idx===i?"▶️":i+1}</span>
        <span><b>${t.title}</b><small>${t.artist} · ${t.bpm} bpm</small></span>
        <button class="callBtn" data-act="playTrack" data-arg="${i}">
          ${musicState&&musicState.idx===i?"⏸":"▶"}</button>
      </div>`).join("")}
      <button class="phBtn" data-act="danceMusic">💃 tańcz do muzyki</button>
    </div></div>`;
}
function playTrack(idx){
  if(musicState&&musicState.idx===idx){stopMusic();renderScreen();return;}
  stopMusic();
  const track=TRACKS[idx];
  let step=0;
  const AC=window.AudioContext||window.webkitAudioContext;
  playTrack.ctx=playTrack.ctx||new AC();
  const ctx=playTrack.ctx;
  const tick=()=>{
    if(S().muted)return;
    const t=ctx.currentTime;
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type="triangle";o.frequency.value=track.notes[step%track.notes.length];
    g.gain.setValueAtTime(0.07,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.32);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+0.36);
    const bass=ctx.createOscillator(),bg=ctx.createGain();
    bass.type="sine";bass.frequency.value=track.notes[step%track.notes.length]/2;
    bg.gain.setValueAtTime(step%2?0.02:0.06,t);
    bg.gain.exponentialRampToValueAtTime(0.001,t+0.3);
    bass.connect(bg).connect(ctx.destination);bass.start(t);bass.stop(t+0.34);
    step++;
  };
  tick();
  musicState={idx,timer:setInterval(tick,60000/track.bpm/2)};
  N().need("nastroj",5);
  renderScreen();
}
function stopMusic(){
  if(musicState)clearInterval(musicState.timer);
  musicState=null;
}
function screenBank(){
  const s=S();
  return `<div class="appScreen">${appHeader("Bank 🏦")}
    <div class="appBody">
      <div class="bankCard"><span>konto nadii</span><b>${s.money} zł</b>
        <small>···· 092 · warszawa</small></div>
      <div class="row"><span>cel: paryż 🗼</span><b>${s.paris} / 2500 zł</b></div>
      <div class="bar big"><div class="fill" style="width:${Math.min(100,s.paris/25)}%"></div></div>
      <div class="phBtnRow">
        <button class="phBtn primary" data-act="bankParis">odłóż 100 zł na paryż</button>
      </div>
      <div class="row"><span>czynsz</span><b>220 zł · dzień ${s.rentDue}</b></div>
      <div class="row"><span>zarobione łącznie</span><b>${s.stats.earned} zł</b></div>
      <div class="row"><span>wydane łącznie</span><b>${s.stats.spent} zł</b></div>
      <h3 class="phH">przelew do ekipy (20 zł)</h3>
      <div class="phBtnRow">${Object.keys(DM_SEED).map(w=>
        `<button class="phBtn" data-act="bankTransfer" data-arg="${w}">${w}</button>`).join("")}</div>
    </div></div>`;
}
function screenCalendar(){
  const s=S();
  const events=[
    ["dziś "+fmtClock(),"zajęcia hip-hop w Artii 💃"],
    ["dziś 16:00","próba do pokazu z Julią"],
    ["dziś wieczorem","kawa / spacer z Piotrkiem ❤️"],
    ["dzień "+s.rentDue,"czynsz 220 zł 🏠"],
    ["dzień 7","🌟 WIELKI POKAZ w teatrze"],
    ["po pokazie","tryb swobodny + paryż 🗼 ("+s.paris+"/2500 zł)"],
  ].concat((phoneState().calendarEvents||[]).map(e=>[e.when,e.what]));
  return `<div class="appScreen">${appHeader("Kalendarz 📅")}
    <div class="appBody">
      <div class="calToday">dzień ${s.day}</div>
      ${events.map(([when,what])=>`<div class="calEvent"><b>${when}</b><span>${what}</span></div>`).join("")}
    </div></div>`;
}
function screenZappka(){
  const p=phoneState();
  const rewards=[["☕ kawa",900],["🌭 hot-dog",1200],["🥐 croissant",700],["🍫 czekolada",500]];
  return `<div class="appScreen">${appHeader("Żappka 🐸")}
    <div class="appBody">
      <div class="zappCard"><span>twoje żappsy</span><b>${p.zappsy}</b>
        <small>aktywuj nagrodę i skanuj kod przy kasie</small></div>
      ${rewards.map(([name,cost])=>`
      <div class="row"><span>${name}</span>
        <button class="phBtn small" data-act="zappReward" data-arg="${cost}:${name}"
          ${p.zappsy<cost?"disabled":""}>${cost} żappsów</button></div>`).join("")}
      <p class="phHint">promocja tygodnia: kawa + croissant, bo nadia po zajęciach zasługuje ☕</p>
    </div></div>`;
}
function screenTikTok(){
  const p=phoneState();
  const videos=[
    {who:"nadia",img:"assets/outfit-stage.webp",cap:"próba do pokazu 💃 #artia #hiphop",likes:"12,4 tys."},
    {who:"basia",img:"assets/basia.webp",cap:"commercial energy 🔥",likes:"8,1 tys."},
    {who:"nadia",img:"assets/scene-nadia-studio.webp",cap:"neon i ja. wielki pokaz wkrótce",likes:"21 tys."},
    {who:"maja",img:"assets/maja.webp",cap:"nowa choreo, łapcie kroki",likes:"31 tys."},
  ];
  return `<div class="appScreen tiktok">${appHeader("TikTok")}
    <div class="appBody ttFeed">
      ${p.posts.slice(0,2).map(post=>`
      <div class="ttVideo"><img src="${esc(post.img)}" alt="">
        <div class="ttMeta"><b>@chrupek_officiall</b><span>${esc(post.cap)}</span></div>
        <div class="ttSide"><button data-act="ttLike">❤️</button><span>${post.likes}</span>
        <button data-act="ttComment">💬</button><button data-act="sharePost">➤</button></div></div>`).join("")}
      ${videos.map(v=>`
      <div class="ttVideo"><img src="${v.img}" alt="">
        <div class="ttMeta"><b>@${PEOPLE[v.who].handle}</b><span>${v.cap}</span></div>
        <div class="ttSide"><button data-act="ttLike">❤️</button><span>${v.likes}</span>
        <button data-act="ttComment">💬</button><button data-act="sharePost">➤</button></div></div>`).join("")}
      <button class="phBtn primary" data-act="ttPublish">＋ nagraj z aparatu</button>
    </div></div>`;
}
function screenClock(){
  return `<div class="appScreen dark">${appHeader("Zegar 🕐")}
    <div class="appBody center">
      <div class="bigClock">${fmtClock()}</div>
      <p>dzień ${S().day} · ${weatherLabel()}</p>
      <div class="calEvent"><b>07:30</b><span>budzik: kawa i makijaż ⏰</span></div>
      <div class="calEvent"><b>16:00</b><span>próba w Artii 💃</span></div>
      <div class="calEvent"><b>22:00</b><span>telefon do piotrka ❤️</span></div>
    </div></div>`;
}
function screenNotes(){
  return `<div class="appScreen">${appHeader("Notatki 📝")}
    <div class="appBody">
      <div class="noteCard"><b>do pokazu:</b><br>
      ☐ choreografia dzieciaków<br>☐ strój sceniczny<br>☐ makijaż stage<br>
      ☑ piotrek w pierwszym rzędzie</div>
      <div class="noteCard"><b>zakupy:</b><br>kawa, jajka, coś dla puszka 🐱</div>
      <div class="noteCard"><b>paryż 🗼</b><br>odłożone: ${S().paris} / 2500 zł. jadę, serio.</div>
    </div></div>`;
}
function screenSettings(){
  const p=phoneState();
  const walls=["assets/nadia.webp","assets/scene-nadia-studio.webp",
    "assets/scene-nadia-piotrek.webp","assets/outfit-pink.webp","assets/map-warsaw.webp"];
  return `<div class="appScreen">${appHeader("Ustawienia ⚙️")}
    <div class="appBody">
      <div class="row"><span>bateria</span><b>${p.battery}%</b></div>
      <div class="bar big"><div class="fill" style="width:${p.battery}%"></div></div>
      <p class="phHint">ładowanie: ładowarka w salonie mieszkania 🔌</p>
      <div class="row"><span>dźwięk gry</span>
        <button class="phBtn small" data-act="toggleSound">${S().muted?"włącz 🔊":"wycisz 🔇"}</button></div>
      <div class="row"><span>obserwujący @szwxnder</span><b>${S().followers}</b></div>
      <div class="row"><span>tryb gry</span>
        <button class="phBtn small" data-act="cycleMode">${(N().MODES[S().mode]||{}).label||"fabuła"} ⇄</button></div>
      <div class="row"><span>jakość grafiki</span>
        <button class="phBtn small" data-act="cycleQuality">${({auto:"auto",low:"niska",medium:"średnia",high:"wysoka",ultra:"ultra"})[(N().loadSettings()||{}).quality||"auto"]} ⇄</button></div>
      <h3 class="phH">zapis gry 💾</h3>
      <div class="row"><span>eksport zapisu (JSON)</span>
        <button class="phBtn small" data-act="exportSave">pobierz ⬇</button></div>
      <div class="row"><span>import zapisu</span>
        <button class="phBtn small" data-act="importSave">wczytaj plik ⬆</button></div>
      <input type="file" id="importSaveFile" accept=".json,application/json" style="display:none">
      <p class="phHint">dzień ${S().day} · tryb ${(N().MODES[S().mode]||{}).label||"fabuła"} — błędny plik nie ruszy bieżącego zapisu, a przed importem robię kopię bezpieczeństwa.</p>
      <h3 class="phH">tapeta</h3>
      <div class="wallRow">${walls.map(w=>
        `<img src="${w}" alt="" data-act="setWallpaper" data-arg="${w}"
          class="${p.wallpaper===w?"on":""}">`).join("")}</div>
      <p class="phHint">nadia phone · rytm miasta 3d · v6</p>
    </div></div>`;
}

/* ---------- nawigacja / akcje ---------- */
const SCREENS={
  lock:()=>screenLock(),home:()=>screenHome(),
  instagram:()=>screenInstagram(screenParam||"feed"),
  snapchat:()=>screenSnapchat(screenParam||"camera"),
  camera:()=>screenCamera(),gallery:()=>screenGallery(screenParam),
  browser:()=>screenBrowser(),messages:()=>screenMessages(),
  phone:()=>screenPhoneApp(),dm:()=>screenDM(screenParam||"piotrek"),
  maps:()=>screenMaps(),music:()=>screenMusic(),bank:()=>screenBank(),
  calendar:()=>screenCalendar(),zappka:()=>screenZappka(),
  tiktok:()=>screenTikTok(),clock:()=>screenClock(),notes:()=>screenNotes(),
  settings:()=>screenSettings(),
};
function renderScreen(){
  renderStatus();renderShade();
  const el=$("phoneScreen");if(!el)return;
  el.innerHTML=(SCREENS[screen]||screenHome)();
  const chat=$("chatBody");if(chat)chat.scrollTop=chat.scrollHeight;
  const camScreen=screen==="camera"||screen==="snapchat"||
    (screen==="instagram"&&screenParam==="new");
  if(camScreen&&!camShot)startLivePreview();else stopLivePreview();
}
function go(newScreen,param){
  screen=newScreen;screenParam=param==null?null:param;
  shadeOpen=false;renderScreen();
}
function openPhoneApp(app){
  if(!N()||!N().started)return;
  const p=phoneState();
  if(p.battery<=0){
    N().toast("telefon padł 🔋 ładowarka jest w salonie mieszkania");
    return;
  }
  isOpen=true;
  $("phoneWrap").classList.remove("hidden");
  hideBanner();
  if(pendingCall&&app==="phone"){
    const who=pendingCall;pendingCall=null;
    startCall(who,true);return;
  }
  if(app==="msgs"||app==="messages")go("messages");
  else if(app==="social"||app==="instagram")go("instagram","feed");
  else if(app==="bank")go("bank");
  else if(app==="rel"||app==="stats")go("instagram","profile");
  else if(app&&SCREENS[app])go(app,app==="instagram"?"feed":app==="snapchat"?"camera":null);
  else go(screen==="lock"?"lock":"home");
  ding(1046);
}
function closePhone(){
  stopLivePreview();
  isOpen=false;shadeOpen=false;screen="lock";screenParam=null;
  $("phoneWrap").classList.add("hidden");
}
function charge(){
  const p=phoneState();
  if(p.battery>=100){N().toast("telefon naładowany na 100% 🔋");return;}
  p.battery=100;N().save();
  N().toast("telefon się ładuje… 100% 🔋");
  ding(1318);
  if(isOpen)renderStatus();
  if(window.G3D&&window.G3D.ready)window.G3D.burstAtPlayer(0xffd166,12);
}

document.addEventListener("click",e=>{
  const btn=e.target.closest("[data-act]");
  if(!btn||!isOpen)return;
  const act=btn.dataset.act,arg=btn.dataset.arg;
  const p=phoneState();
  switch(act){
    case "unlock":go("home");ding(1174);break;
    case "home":go("home");break;
    case "back":
      if(screen==="dm")go("messages");
      else if(screen==="gallery")go("gallery");
      else go("home");
      break;
    case "openApp":go(arg,arg==="instagram"?"feed":arg==="snapchat"?"camera":null);
      if(arg==="snapchat"&&Math.random()<0.45)receiveSnap(pick(["piotrek","basia","julia"]));
      break;
    case "clearNotifs":p.notifs=[];N().save();shadeOpen=false;renderScreen();break;
    case "openNotif":{
      const n=p.notifs[+arg];
      if(n){n.read=true;N().save();go(n.action||"home",
        n.action==="instagram"?"feed":n.action==="snapchat"?"inbox":null);}
      break;}
    case "igTab":go("instagram",arg);break;
    case "snapTab":go("snapchat",arg);break;
    case "viewStory":{
      storyView=arg;p.storySeen[arg]=1;N().save();
      if(window.G3D&&window.G3D.ready)window.G3D.burstAtPlayer(0xff8fab,10);
      renderScreen();break;}
    case "storyClose":storyView=null;renderScreen();break;
    case "storyReact":{
      const who=arg;storyView=null;
      if(who!=="nadia"){
        p.dmExtra[who]=p.dmExtra[who]||[];
        p.dmExtra[who].push(["nadia","❤️ twoja relacja!!",{t:fmtClock(),seen:true}]);
        N().need("spoleczne",4);N().save();
        setTimeout(()=>phoneEvent("photo",who),rnd(8000,20000));
      }
      N().toast("reakcja wysłana ❤️");renderScreen();break;}
    case "igUser":go("instagram","user:"+arg);break;
    case "followToggle":{
      const who=arg;
      p.following[who]=!p.following[who];N().save();
      N().toast(p.following[who]?"obserwujesz @"+PEOPLE[who].handle+" ✔":
        "nie obserwujesz już @"+PEOPLE[who].handle);
      renderScreen();break;}
    case "likePost":{
      const [kind,i]=arg.split(":");
      const key=kind+i;
      p.liked[key]=!p.liked[key];N().save();renderScreen();ding(1318);
      break;}
    case "commentPost":{
      const [kind,i]=arg.split(":");
      const post=kind==="mine"?p.posts.filter(x=>!x.story)[+i]:
        String(i).startsWith("x")?(p.feedExtra||[])[+String(i).slice(1)]:FEED_SEED[+i];
      if(post){
        post.comments=post.comments||[];
        const myComment=pick(["ogień 🔥","kocham to 💚","nadiaaa, czekamy na więcej",
          "warszawa twoja ✨","jak zawsze klasa"]);
        post.comments.push(["nadia",myComment]);
        N().need("spoleczne",3);N().save();renderScreen();
        if(kind!=="mine"&&post.who&&Math.random()<0.6)
          setTimeout(()=>phoneEvent("photo",post.who),rnd(10000,30000));
      }
      break;}
    case "sharePost":N().toast("udostępnione ekipie ➤");N().need("spoleczne",3);break;
    case "savePost":N().toast("zapisane w kolekcji 🔖");break;
    case "openDM":go("dm",arg);break;
    case "sendDM":sendDM(arg);break;
    case "igShoot":
      snapshot(img=>{camShot=img;
        const prev=$("igPreview");
        if(prev)prev.innerHTML=`<img src="${img}" alt="">`;ding(1568);});
      break;
    case "igPublish":case "igPublishStory":{
      const cap=($("igCaption")||{}).value||"";
      const finish=img=>{
        publishInstagram(img,cap,act==="igPublishStory");
        camShot=null;
        N().toast(act==="igPublishStory"?"story opublikowane 💚":"post opublikowany na @szwxnder 📸");
        go("instagram",act==="igPublishStory"?"feed":"profile");
      };
      if(camShot)finish(camShot);else snapshot(finish);
      break;}
    case "setFilter":{
      camFilter=arg;
      const inp=$("camCaptionInput");if(inp)camCaption=inp.value;
      renderScreen();break;}
    case "shoot":{
      const inp=$("camCaptionInput");if(inp)camCaption=inp.value;
      snapshot(img=>{camShot=img;renderScreen();ding(1568);
        if(navigator.vibrate)navigator.vibrate(20);});
      break;}
    case "snapTo":{snapTo=arg;renderScreen();break;}
    case "snapPublish":{
      const inp=$("camCaptionInput");if(inp)camCaption=inp.value;
      const finish=img=>{
        publishSnap(img,camCaption,camFilter,snapTo);
        camShot=null;camCaption="";
        N().toast(snapTo==="story"?"snap na story 👻 streaki rosną 🔥":
          "snap wysłany do: "+snapTo+" 👻");
        go("snapchat","inbox");
      };
      if(camShot)finish(camShot);else snapshot(finish);
      break;}
    case "viewSnap":{
      const s=p.snaps[+arg];
      if(s){s.seen=true;N().save();
        N().toast((s.from==="nadia"?"moje story":s.from)+": "+(s.text||"👻"));
        renderScreen();}
      break;}
    case "camSave":{
      const finish=img=>{saveToGallery(img,"aparat");camShot=null;
        N().toast("zdjęcie w galerii 🖼️");go("gallery");};
      if(camShot)finish(camShot);else snapshot(finish);
      break;}
    case "camPublishIG":{
      const finish=img=>{publishInstagram(img,camCaption,false);camShot=null;camCaption="";
        N().toast("post opublikowany 📸");go("instagram","profile");};
      if(camShot)finish(camShot);else snapshot(finish);
      break;}
    case "galleryView":go("gallery",+arg);break;
    case "galleryPublishIG":{
      const g=p.gallery[+arg];if(g){publishInstagram(g.img,"z galerii, ale klimat ten sam 💚",false);
        N().toast("post opublikowany 📸");go("instagram","profile");}
      break;}
    case "galleryPublishSnap":{
      const g=p.gallery[+arg];if(g){publishSnap(g.img,"",camFilter,snapTo);
        N().toast("snap na story 👻");go("snapchat","inbox");}
      break;}
    case "galleryDelete":p.gallery.splice(+arg,1);N().save();go("gallery");break;
    case "browserSearch":doSearch(($("searchInput")||{}).value||"");break;
    case "browserChip":doSearch(arg);break;
    case "browserOpen":browserPage=+arg;renderScreen();break;
    case "browserBack":browserPage=null;renderScreen();break;
    case "call":startCall(arg,false);break;
    case "callAccept":acceptCall();break;
    case "callEnd":endCall();break;
    case "mapTravel":closePhone();N().travel(arg,"metro");break;
    case "openBigMap":closePhone();N().openMap();break;
    case "playTrack":playTrack(+arg);break;
    case "danceMusic":
      closePhone();
      if(window.G3D&&window.G3D.ready)window.G3D.playAction("dance",5);
      N().need("nastroj",10);N().need("kondycja",4);
      N().toast("tańczymy 💃🎵");
      break;
    case "bankParis":
      if(S().money<100){N().toast("brak 100 zł na koncie");break;}
      N().saveParis();renderScreen();break;
    case "bankTransfer":
      if(S().money<20){N().toast("brak kasy na przelew");break;}
      S().money-=20;N().renderHUD();
      pushNotif("messages",arg,"ej, dzięki za przelew! ❤️","messages");
      N().save();renderScreen();break;
    case "zappReward":{
      const [cost,name]=arg.split(":");
      if(p.zappsy>=+cost){p.zappsy-=+cost;
        N().need("sytosc",18);N().need("nastroj",10);
        N().toast(name+" za żappsy odebrane 🐸");N().save();renderScreen();}
      break;}
    case "ttLike":ding(1318);N().toast("❤️ polubione");break;
    case "ttComment":N().toast("komentarz: "+pick(COMMENT_POOL));break;
    case "ttPublish":go("camera");break;
    case "toggleSound":
      S().muted=!S().muted;N().save();renderScreen();break;
    case "cycleMode":{
      const order=["story","freeplay","explore"];
      const next=order[(order.indexOf(S().mode)+1)%order.length];
      N().setMode(next);ding(1174);
      N().toast("tryb gry: "+N().MODES[next].label);
      renderScreen();break;}
    case "cycleQuality":{
      const order=["auto","low","medium","high","ultra"];
      const cur=(N().loadSettings()||{}).quality||"auto";
      const next=order[(order.indexOf(cur)+1)%order.length];
      N().saveSettings({quality:next});
      if(window.G3D&&window.G3D.setQuality)window.G3D.setQuality(next);
      ding(1174);N().toast("jakość grafiki: "+next);
      renderScreen();break;}
    case "setWallpaper":p.wallpaper=arg;N().save();renderScreen();
      N().toast("tapeta ustawiona ✨");break;
    case "exportSave":{
      const blob=new Blob([N().exportSave()],{type:"application/json"});
      const a=document.createElement("a");
      a.href=URL.createObjectURL(blob);
      a.download="nadia-zapis-dzien"+S().day+".json";
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),4000);
      ding(1174);N().toast("zapis pobrany 💾 trzymaj go bezpiecznie");
      break;}
    case "importSave":{
      const inp=$("importSaveFile");
      if(inp)inp.click();
      break;}
  }
});
document.addEventListener("change",e=>{
  if(e.target&&e.target.id==="importSaveFile"&&e.target.files&&e.target.files[0]){
    const file=e.target.files[0];
    file.text().then(text=>{
      const res=N().importSave(text);
      if(res.ok){ding(1318);renderScreen();}
      else N().toast("import nie wyszedł: "+res.error+" — bieżący zapis bez zmian");
    }).catch(()=>N().toast("nie udało się odczytać pliku zapisu"));
    e.target.value="";
  }
});
document.addEventListener("keydown",e=>{
  if(!isOpen){
    if(e.code==="KeyP"&&N()&&N().started)openPhoneApp();
    return;
  }
  if(e.code==="Escape"){closePhone();return;}
  if(e.code==="Enter"){
    if(screen==="browser"&&document.activeElement&&document.activeElement.id==="searchInput")
      doSearch(document.activeElement.value);
    else if(screen==="dm"&&document.activeElement&&document.activeElement.id==="chatInput")
      sendDM(screenParam);
  }
});

/* ---------- inicjalizacja ---------- */
function initPhone(){
  const close=$("phoneClose"),homeBar=$("phoneHomeBar");
  if(close)close.onclick=closePhone;
  if(homeBar)homeBar.onclick=()=>{if(screen!=="lock")go("home");};
  /* przeciągnięcie w górę na ekranie blokady */
  const scr=$("phoneScreen");
  if(scr){
    let startY=null;
    scr.addEventListener("pointerdown",e=>{startY=e.clientY;});
    scr.addEventListener("pointerup",e=>{
      if(startY!=null&&screen==="lock"&&startY-e.clientY>55)go("home");
      startY=null;
    });
  }
  scheduleNotifs();batteryLoop();
  /* powitalne powiadomienia po starcie gry */
  setTimeout(()=>{
    if(N()&&N().started&&!phoneState().notifs.length){
      pushNotif("messages","piotrek","ej. powodzenia przed pokazem, jestem ❤️","messages");
      setTimeout(()=>pushNotif("instagram","Instagram",
        "julia skomentowała: dzieciaki gotowe, instruktorka też 💃","instagram"),6000);
    }
  },9000);
}
if(document.readyState==="loading")
  document.addEventListener("DOMContentLoaded",initPhone);
else initPhone();

/* nadpisz stary telefon z v5 */
window.openPhone=function(tab){openPhoneApp(tab);};
window.PHONE={
  get open(){return isOpen;},
  open:openPhoneApp,close:closePhone,charge,pushNotif,event:phoneEvent,
  notify:(app,title,body)=>pushNotif(app,title,body,app),
};
})();
