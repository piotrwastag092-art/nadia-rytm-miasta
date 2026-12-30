/* Nadia: Rytm Miasta — testy smoke (Node, bez zależności).
   Uruchomienie: node tests/smoke.mjs
   Sprawdza: fizykę sim-core, integralność ścieżek zasobów, tryby gry
   i presety jakości (konfiguracja w game.js / game3d.js), ekran startowy. */
import {readFileSync, existsSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {
  clamp, lerp, angleDelta, turnToward, makeBody, stepBody, jump,
  collideCircleAABB, collideAll, stepProp, pushProp, messCount,
  OUTFIT3D, groundHeightAt, GRAVITY,
  PED_ROUTES, routeLength, routePoint, pedCountForPreset,
  snapShadowCenter, validatePos3D,
  lightStateAt, spawnVehicle, stepVehicle, makeTram, stepTram,
  trafficCountForPreset, NPC_SCHEDULE, npcLocationAt, npcAtLocation, npcActivityAt,
} from "../sim-core.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0, failed = 0;
function ok(cond, name) {
  if (cond) { passed++; }
  else { failed++; console.error("  ✗ " + name); }
}
function near(a, b, eps = 1e-6) { return Math.abs(a - b) <= eps; }

/* ---------- sim-core: matematyka ---------- */
ok(clamp(5, 0, 3) === 3 && clamp(-1, 0, 3) === 0 && clamp(2, 0, 3) === 2, "clamp");
ok(near(lerp(0, 10, 0.25), 2.5), "lerp");
ok(near(angleDelta(0, Math.PI), Math.PI), "angleDelta pół obrotu");
ok(near(angleDelta(3.0, -3.0), Math.PI * 2 - 6), "angleDelta przez granicę ±PI");
ok(near(turnToward(0, 1, 0.3), 0.3), "turnToward krok");
ok(near(turnToward(0, 0.1, 0.3), 0.1), "turnToward cel w zasięgu");

/* ---------- sim-core: ciało i skok ---------- */
{
  const b = makeBody(0, 0);
  ok(b.grounded && b.y === 0, "makeBody start na ziemi");
  for (let i = 0; i < 120; i++) stepBody(b, 1 / 60, {x: 1, z: 0}, 4);
  ok(b.x > 5 && b.vx > 3.5, "stepBody przyspiesza i porusza się");
  const xBefore = b.x;
  for (let i = 0; i < 120; i++) stepBody(b, 1 / 60, {x: 0, z: 0}, 4);
  ok(b.vx === 0 && b.x > xBefore, "tarcie zatrzymuje ciało");
  ok(jump(b) === true && b.vy > 0 && !b.grounded, "jump z ziemi");
  ok(jump(b) === false, "brak podwójnego skoku");
  let maxY = 0;
  for (let i = 0; i < 180; i++) { stepBody(b, 1 / 60, {x: 0, z: 0}, 4); maxY = Math.max(maxY, b.y); }
  ok(maxY > 0.8 && b.y === 0 && b.grounded, "grawitacja sprowadza na ziemię");
  ok(GRAVITY < 0, "GRAVITY ujemna");
}

/* ---------- sim-core: kolizje AABB ---------- */
{
  const wall = {minX: 2, maxX: 4, minZ: -1, maxZ: 1};
  const b = makeBody(1.8, 0, 0.35); b.vx = 3;
  ok(collideCircleAABB(b, wall) === true, "kolizja wykryta");
  ok(b.x <= 2 - 0.35 + 1e-9 && b.vx === 0, "wypchnięcie i zerowanie prędkości w ścianę");
  const far = makeBody(-5, 0, 0.35);
  ok(collideCircleAABB(far, wall) === false, "brak kolizji z dala od ściany");
  const inside = makeBody(2.1, 0, 0.35);
  ok(collideCircleAABB(inside, wall) === true && inside.x < 2, "środek wewnątrz boxa wypychany najkrótszą drogą");
  ok(collideAll(makeBody(1.8, 0, 0.35), [wall]) === true, "collideAll");
}

/* ---------- sim-core: rekwizyty, bałagan, podłoże, garderoba ---------- */
{
  const ball = {x: 0, y: 2, z: 0, vx: 0, vy: 0, vz: 0, r: 0.25, bounce: 0.6};
  let bounced = false;
  for (let i = 0; i < 240; i++) { const vy = ball.vy; stepProp(ball, 1 / 60); if (vy < -1 && ball.vy > 0) bounced = true; }
  ok(bounced && near(ball.y, 0.25, 1e-9), "piłka odbija się i osiada na podłodze");
  const player = makeBody(0, 0, 0.35); player.vx = 4;
  const box = {x: 0.5, y: 0.25, z: 0, vx: 0, vy: 0, vz: 0, r: 0.25, bounce: 0.2};
  ok(pushProp(player, box) === true && box.vx > 0, "pushProp nadaje impuls");
  ok(messCount(100) === 0 && messCount(0) === 12 && messCount(50) === 6, "messCount");
  const bridge = {x0: 58, x1: 84, z0: -3.2, z1: 3.2, h: 1.1};
  const stage = {minX: 33, maxX: 43, minZ: 8.5, maxZ: 13.5, h: 0.55};
  ok(near(groundHeightAt(71, 0, bridge, stage), 1.1, 1e-9), "szczyt mostu nad Wisłą");
  ok(near(groundHeightAt(38, 11, bridge, stage), 0.55), "scena teatru");
  ok(groundHeightAt(0, 0, bridge, stage) === 0, "płaskie podłoże");
  ok(Object.keys(OUTFIT3D).length === 13, "13 stylizacji garderoby");
  ok(OUTFIT3D["09"].print === "09", "domyślny top 09");
}

/* ---------- integralność zasobów ---------- */
{
  const files = ["index.html", "game.js", "game3d.js", "phone.js", "chat-engine.js", "style.css"];
  const missing = new Set();
  let checked = 0;
  for (const f of files) {
    const src = readFileSync(join(ROOT, f), "utf8");
    for (const m of src.matchAll(/["'`](\.\/)?((?:assets|lib)\/[A-Za-z0-9_.\/-]+\.(?:webp|png|jpg|glb|js|css|md))["'`]/g)) {
      checked++;
      if (!existsSync(join(ROOT, m[2]))) missing.add(m[2] + "  (w " + f + ")");
    }
  }
  ok(checked > 80, "znaleziono odwołania do zasobów (" + checked + ")");
  ok(missing.size === 0, "wszystkie zasoby istnieją" +
    (missing.size ? " — brak: " + [...missing].join(", ") : ""));
}

/* ---------- tryby gry i jakość (konfiguracja) ---------- */
{
  const game = readFileSync(join(ROOT, "game.js"), "utf8");
  const g3d = readFileSync(join(ROOT, "game3d.js"), "utf8");
  const html = readFileSync(join(ROOT, "index.html"), "utf8");

  ok(/story:\{[^}]*needScale:1,[^}]*showDay:7,[^}]*rent:true/.test(game),
    "tryb fabuła: pełna presja, pokaz dnia 7, czynsz");
  ok(/freeplay:\{[^}]*needScale:\.45,[^}]*showDay:null,[^}]*rent:false/.test(game),
    "tryb FREEPLAY: słabsza presja, brak deadline'u i czynszu");
  ok(/explore:\{[^}]*needScale:0,[^}]*travelScale:0,[^}]*needFloor:35/.test(game),
    "tryb eksploracja: brak spadku potrzeb, podłoga 35, darmowe podróże");
  ok(game.includes("modeCfg().needScale") && game.includes("modeCfg().needFloor"),
    "advance/need używają konfiguracji trybu");
  ok(game.includes("function showAvailable()") && !game.includes("S.day===7&&!S.showDone"),
    "pokaz dostępny także po dniu 7 (brak soft-locka)");
  ok(game.includes("lastRhythmQuit"), "przerwanie pokazu nie zalicza występu");

  for (const q of ["low", "medium", "high", "ultra"])
    ok(new RegExp(q + ":\\s*\\{pixelRatio:").test(g3d), "preset jakości: " + q);
  ok(g3d.includes("function setQuality(") && g3d.includes("function getQuality("),
    "G3D.setQuality/getQuality");
  ok(g3d.includes('qualityMode==="auto"'), "auto-jakość tylko w trybie auto");
  ok(g3d.includes("modeCfg().clockSec"), "tempo czasu zależy od trybu gry");

  for (const mode of ["story", "freeplay", "explore"])
    ok(html.includes('data-mode="' + mode + '"'), "ekran startowy: przycisk trybu " + mode);
  ok(html.includes('id="qualitySel"'), "ekran startowy: wybór jakości");
  for (const q of ["auto", "low", "medium", "high", "ultra"])
    ok(html.includes('value="' + q + '"'), "ekran startowy: jakość " + q);
}

/* ---------- v8.2: piesi, cienie, zapis pozycji ---------- */
{
  ok(PED_ROUTES.length>=5,"trasy pieszych: co najmniej 5 pętli");
  for(const [i,route] of PED_ROUTES.entries()){
    ok(route.length>=3&&routeLength(route)>40,"trasa pieszych "+i+" ma sensowną długość");
    const a=routePoint(route,0),b=routePoint(route,routeLength(route));
    ok(near(a.x,b.x,1e-9)&&near(a.z,b.z,1e-9),"trasa pieszych "+i+" jest zamkniętą pętlą");
    const mid=routePoint(route,routeLength(route)/3);
    ok(isFinite(mid.x)&&isFinite(mid.z)&&isFinite(mid.heading),"trasa pieszych "+i+" punkt pośredni");
    /* piesi nie chodzą po mieszkaniu/Artii (x<-60) ani po wodzie Wisły */
    let safe=true;
    for(let d=0;d<routeLength(route);d+=2){
      const pt=routePoint(route,d);
      if(pt.x<-60||(pt.x>60.5&&pt.x<81.5&&Math.abs(pt.z)>3.4))safe=false;
    }
    ok(safe,"trasa pieszych "+i+" omija wnętrza i wodę");
  }
  ok(pedCountForPreset("low")<pedCountForPreset("medium")&&
     pedCountForPreset("medium")<pedCountForPreset("high")&&
     pedCountForPreset("high")<pedCountForPreset("ultra"),
     "gęstość pieszych rośnie z jakością");
  ok(pedCountForPreset("nie-ma")===pedCountForPreset("medium"),"nieznany preset = średnia gęstość");

  const snap=snapShadowCenter(10.03,-7.97,42,2048);
  ok(near(snap.x/snap.texel,Math.round(snap.x/snap.texel),1e-9)&&
     near(snap.z/snap.texel,Math.round(snap.z/snap.texel),1e-9),
     "środek cieni przyciągnięty do siatki texeli");
  ok(Math.abs(snap.x-10.03)<=snap.texel&&Math.abs(snap.z+7.97)<=snap.texel,
     "snap cieni nie przesuwa środka dalej niż texel");
  const snap2=snapShadowCenter(10.03+snap.texel*0.4,-7.97,42,2048);
  ok(snap2.x===snap.x,"mały ruch gracza nie przesuwa frustum cieni (brak migotania)");

  ok(validatePos3D({x:6,z:7,heading:3.1,loc:"street"}).loc==="street","pozycja 3D poprawna");
  ok(validatePos3D({x:NaN,z:0})===null,"pozycja 3D NaN odrzucona");
  ok(validatePos3D({x:"6",z:7})===null,"pozycja 3D jako tekst odrzucona");
  ok(validatePos3D({x:9999,z:0})===null,"pozycja 3D poza światem odrzucona");
  ok(validatePos3D(null)===null&&validatePos3D([1,2])===null,"pozycja 3D null/tablica odrzucona");
  ok(Math.abs(validatePos3D({x:0,z:0,heading:Math.PI*3}).heading)<=Math.PI,
     "heading pozycji znormalizowany");

  const game=readFileSync(join(ROOT,"game.js"),"utf8");
  const g3d=readFileSync(join(ROOT,"game3d.js"),"utf8");
  ok(game.includes("S.lastPayDay===S.day"),"cooldown wypłaty: raz dziennie");
  ok(game.includes("Math.min(S.classes,20)"),"bonus wypłaty za zajęcia ma limit");
  ok(game.includes("backup-corrupt"),"uszkodzony zapis zachowywany jako kopia");
  ok(game.includes("capturePos3D")&&game.includes("pos3d"),"zapis pozycji 3D w save()");
  ok((game.match(/function openMap\(\)/g)||[]).length===1,"jedna definicja openMap (martwy duplikat usunięty)");
  ok(g3d.includes("updatePedestrians")&&g3d.includes("buildPedestrians"),"system pieszych w game3d");
  ok(g3d.includes("pedestrians:6")&&g3d.includes("pedestrians:24"),"presety jakości sterują liczbą pieszych");
  ok(g3d.includes("updateSunShadow")&&g3d.includes("snapShadowCenter"),"cienie słońca podążają ze snapem");
  ok(g3d.includes("function restorePos")&&g3d.includes("validatePos3D"),"odtwarzanie pozycji 3D z walidacją");
}

/* ---------- v8.2: wydajność (presety i mechanizmy) ---------- */
{
  const g3d=readFileSync(join(ROOT,"game3d.js"),"utf8");
  const preset=name=>{
    const m=g3d.match(new RegExp(name+":\\s*\\{([^}]+)\\}"));
    const o={}; if(!m)return o;
    for(const kv of m[1].split(",")){
      const [k,v]=kv.split(":").map(x=>x.trim());
      o[k]=v==="true"?true:v==="false"?false:parseFloat(v);
    }
    return o;
  };
  const low=preset("low"),med=preset("medium"),high=preset("high"),ultra=preset("ultra");
  ok(low.pixelRatio<=1&&med.pixelRatio<=1.25&&high.pixelRatio<=1.5&&ultra.pixelRatio<=2,
    "limity pixelRatio: niska1/średnia1.25/wysoka1.5/ultra2");
  ok(low.post===0&&med.post===1&&high.post===2&&ultra.post===2,
    "GTAO (post=2) tylko Wysoka/Ultra");
  ok(!low.shadows&&med.shadowSize<=1024&&ultra.shadowSize<=2048,
    "cienie: brak na Niskiej, maks 2048 na Ultra");
  ok(low.viewDist<med.viewDist&&med.viewDist<high.viewDist&&high.viewDist<ultra.viewDist,
    "zasięg widoczności rośnie z jakością");
  ok(low.pedestrians<=6&&ultra.pedestrians<=24,"twardy limit pieszych wg jakości");
  ok(g3d.includes("dynScale")&&g3d.includes("fpsEMA<42")&&g3d.includes("fpsEMA>57"),
    "Auto: dynamiczna rozdzielczość z histerezą");
  ok(g3d.includes("registerCullable")&&g3d.includes("updateCulling"),
    "culling widoczności wg odległości");
  ok(g3d.includes("lampLightCount<5"),"limit świateł punktowych latarni");
  ok(g3d.includes("modelQueue")&&g3d.includes("modelLoading>=3"),
    "leniwa kolejka modeli GLB (maks 3 naraz)");
  ok(g3d.includes("Math.ceil(innerWidth/2)")&&g3d.includes("gtaoPass.setSize"),
    "GTAO w połowie rozdzielczości");
  ok(g3d.includes("PERF_DEBUG")&&g3d.includes("perf=1"),"licznik FPS tylko ?perf=1");
  ok(g3d.includes("document.hidden"),"pauza renderu przy ukrytej karcie");
  ok(g3d.includes("matCache")&&g3d.includes("geoCache"),"cache materiałów i geometrii");
}

/* ---------- v8.3: dialogi i żyjący telefon ---------- */
{
  const {createRequire}=await import("node:module");
  const ChatEngine=createRequire(import.meta.url)("../chat-engine.js");
  ok(ChatEngine.vocabSize>=450,"v8.3: baza rozmów >=450 fraz ("+ChatEngine.vocabSize+")");
  const chars=["nadia","piotrek","julia","basia","oliwia","maja"];
  ok(chars.every(c=>ChatEngine.VOICE[c]&&
    ["work","dance","food","weather","plans","joke","support","tired","rel",
     "gossip","quarrel","apology","spontaneous"].every(t=>ChatEngine.VOICE[c][t].length>=3)),
    "v8.3: każda postać ma własny głos (13 kategorii)");
  const allLines=chars.flatMap(c=>Object.values(ChatEngine.VOICE[c]).flat());
  ok(new Set(allLines).size===allLines.length,"v8.3: brak kopiowanych zdań między postaciami");
  ok(ChatEngine.analyze("przepraszam, moja wina").intent==="apology","v8.3: intencja przeprosin");
  ok(ChatEngine.analyze("jestem zła, to nie fair").intent==="quarrel","v8.3: intencja kłótni");
  ok(ChatEngine.analyze("słyszałaś plotkę?").intent==="gossip","v8.3: intencja plotek");
  let mem={};
  const q=ChatEngine.reply("basia","jestem zła, to nie fair",mem,{day:3});
  ok(q.effects.rel<0&&mem.quarrel===true,"v8.3: kłótnia obniża relację i jest pamiętana");
  const a=ChatEngine.reply("basia","przepraszam, wybaczysz?",mem,{day:3});
  ok(a.effects.rel>0&&mem.quarrel===false,"v8.3: przeprosiny naprawiają relację");
  ok(mem.events.some(e=>e.kind==="quarrel")&&mem.events.some(e=>e.kind==="apology"),
    "v8.3: pamięć wydarzeń rozmowy");
  ok(ChatEngine.contextLine({weather:"rain"},()=>0)!=null,"v8.3: kontekst pogody");
  ok(ChatEngine.contextLine({minutes:23*60},()=>0)!=null,"v8.3: kontekst pory dnia");
  ok(ChatEngine.contextLine({loc:"bulwary"},()=>0)!=null,"v8.3: kontekst miejsca");
  ok(typeof ChatEngine.initiative("maja",{weather:"sun",minutes:600})==="string",
    "v8.3: inicjatywa NPC z kontekstem");
  const phone=readFileSync(join(ROOT,"phone.js"),"utf8");
  ok(phone.includes("startLivePreview")&&phone.includes("livePreviewTimer"),
    "v8.3: żywy podgląd aparatu");
  ok(phone.includes("snapTo")&&phone.includes("publishSnap(img,camCaption,camFilter,snapTo)"),
    "v8.3: snap do konkretnego znajomego");
  ok(phone.includes("SNAP_TEXTS_BY")&&phone.includes("sceneImg||PEOPLE[who].img"),
    "v8.3: przychodzące snapy ze sceny, teksty per osoba");
  ok(phone.includes("followToggle")&&phone.includes("user:"),
    "v8.3: profile IG i obserwowanie");
  ok(phone.includes("storyView")&&phone.includes("storyReact"),
    "v8.3: relacje IG z podglądem i reakcją");
  ok(phone.includes("FRIEND_POSTS")&&phone.includes("feedExtra"),
    "v8.3: nowe posty znajomych w feedzie");
  ok(phone.includes("NOTIF_BUILDERS")&&phone.includes("fireNotif"),
    "v8.3: kontekstowe powiadomienia z anty-powtórką");
  ok(phone.includes("phoneEvent")&&phone.includes("event:phoneEvent"),
    "v8.3: integracja świat→telefon (PHONE.event)");
  const game=readFileSync(join(ROOT,"game.js"),"utf8");
  ok(game.includes("chatCtx")&&game.includes("MEET_EXTRA")&&game.includes("PHONE.event"),
    "v8.3: warianty spotkań + kontekst + follow-up po spotkaniu");
}


/* ---------- v8.4: postacie 3D z animacjami ---------- */
{
  const g3d=readFileSync(join(ROOT,"game3d.js"),"utf8");
  const {CHAR_MODELS,CHAR_SKINS}=await import("../assets/characters/char-models.js");
  const glbJson=name=>{
    const d=Buffer.from(CHAR_MODELS[name],"base64");
    if(d.readUInt32LE(0)!==0x46546c67)return null;
    const ln=d.readUInt32LE(12);
    return JSON.parse(d.subarray(20,20+ln).toString("utf8"));
  };
  for(const m of["feminine","medium","large","small"]){
    const j=glbJson("ped-"+m);
    ok(j&&j.skins&&j.skins.length>=1&&j.meshes.length>=1,
      "v8.4: model pieszego "+m+" ma szkielet i siatkę");
  }
  for(const a of["idle","walk","run"]){
    const j=glbJson("anim-"+a);
    ok(j&&j.animations&&j.animations.some(c=>c.name.toLowerCase()===a),
      "v8.4: klip animacji "+a);
    ok(j&&!j.meshes,"v8.4: plik animacji "+a+" bez siatki (optymalizacja)");
  }
  const cat=glbJson("cat");
  ok(cat&&["idle","walk","run","sleep","dance"].every(n=>
    cat.animations.some(c=>c.name===n)),"v8.4: kot ma animacje idle/walk/run/sleep/dance");
  ok(cat.images&&cat.images[0].bufferView!=null,"v8.4: tekstura kota osadzona w GLB");
  for(const skin of["skater-feminine","skater-masculine","criminal-masculine","adventurer","cyborg-feminine"])
    ok(CHAR_SKINS[skin]&&CHAR_SKINS[skin].startsWith("data:image/webp;base64,"),
      "v8.4: skóra "+skin);
  ok(existsSync(join(ROOT,"lib/SkeletonUtils.js")),"v8.4: SkeletonUtils (klonowanie szkieletów)");
  ok(g3d.includes("AnimationMixer")&&g3d.includes("skeletonClone"),
    "v8.4: AnimationMixer + klonowanie modeli pieszych");
  ok(g3d.includes("fadeIn(0.25)")&&g3d.includes("fadeOut(0.25)"),
    "v8.4: płynne przejścia animacji (crossfade)");
  ok(g3d.includes('qualityMode!=="low"')&&g3d.includes("ensureChar3D"),
    "v8.4: fallback sprite na jakości Niska");
  ok(g3d.includes("char3dFailed")&&g3d.includes("zostają sprite"),
    "v8.4: fallback przy błędzie ładowania modeli");
  ok(g3d.includes("refreshCharShadows"),
    "v8.4: cienie modeli tylko na wyższych jakościach");
  ok(g3d.includes("characters()")||g3d.includes("characters(){"),
    "v8.4: diagnostyka G3D.characters()");
  const lic=readFileSync(join(ROOT,"assets/models/LICENCES.md"),"utf8");
  ok(lic.includes("Animated Characters Protagonists")&&lic.includes("Cube Pets")&&lic.includes("CC0"),
    "v8.4: licencje modeli postaci udokumentowane");
}


/* ---------- v8.5: ruch uliczny, sygnalizacja, tramwaje ---------- */
{
  ok(lightStateAt(0).ew==="green"&&lightStateAt(0).ns==="red","v8.5: światła EW zielone na starcie cyklu");
  ok(lightStateAt(15).ew==="yellow","v8.5: żółte EW");
  ok(lightStateAt(20).ns==="green"&&lightStateAt(20).pedCrossEW===true,"v8.5: NS zielone, piesi przez EW");
  ok(lightStateAt(17.5).ew==="red"&&lightStateAt(17.5).ns==="red","v8.5: wszystko czerwone między fazami");
  ok(lightStateAt(37).ew==="green","v8.5: cykl świateł się zawija");
  ok(trafficCountForPreset("low")===4&&trafficCountForPreset("ultra")===16,
    "v8.5: liczba pojazdów wg jakości");
  const green={ew:"green",ns:"green"};
  let v=spawnVehicle({approach:0,turn:"straight",kind:"car",rng:()=>0.5});
  ok(v.z===5&&v.axis==="ew","v8.5: pas prawostronny EW z=+5");
  for(let t=0;t<40;t+=1/30)stepVehicle(v,1/30,{light:green,others:[],obstacles:[]});
  ok(v.done&&Math.abs(v.z-5)<0.6,"v8.5: auto przejeżdża prosto przez miasto");
  v=spawnVehicle({approach:0,turn:"right",kind:"car",rng:()=>0.5});
  for(let t=0;t<45;t+=1/30)stepVehicle(v,1/30,{light:green,others:[],obstacles:[]});
  ok(v.done&&v.z>40&&Math.abs(v.x+5)<1.2,"v8.5: skręt w prawo na pas południowy x=-5");
  v=spawnVehicle({approach:2,turn:"left",kind:"car",rng:()=>0.5});
  for(let t=0;t<45;t+=1/30)stepVehicle(v,1/30,{light:green,others:[],obstacles:[]});
  ok(v.done&&v.z>40,"v8.5: skręt w lewo kończy trasę");
  /* czerwone światło: auto NS zatrzymuje się przed linią */
  v=spawnVehicle({approach:1,turn:"straight",kind:"car",rng:()=>0.5});
  v.x=5;v.z=24;v.speed=8;
  for(let t=0;t<12;t+=1/30)stepVehicle(v,1/30,{light:{ew:"green",ns:"red"},others:[],obstacles:[]});
  ok(v.speed===0&&v.z>8.8&&v.z<13,"v8.5: hamowanie przed czerwonym (z="+v.z.toFixed(1)+")");
  /* pieszy na drodze */
  v=spawnVehicle({approach:0,turn:"straight",kind:"car",rng:()=>0.5});
  v.x=0;v.z=5;v.speed=9;v.passedStop=true;v.wp=2;
  for(let t=0;t<6;t+=1/30)stepVehicle(v,1/30,{light:green,others:[],obstacles:[{x:14,z:5,r:0.35}]});
  ok(v.speed===0&&v.x<12,"v8.5: hamowanie przed pieszym");
  /* pojazd z przodu */
  const lead=spawnVehicle({approach:0,turn:"straight",kind:"car",rng:()=>0.5});
  lead.x=20;lead.z=5;lead.speed=0;lead.passedStop=true;lead.wp=2;lead.cruise=0;
  v=spawnVehicle({approach:0,turn:"straight",kind:"car",rng:()=>0.5});
  v.x=0;v.z=5;v.speed=9;v.passedStop=true;v.wp=2;
  for(let t=0;t<8;t+=1/30)stepVehicle(v,1/30,{light:green,others:[lead],obstacles:[]});
  ok(v.speed<0.5&&v.x<17,"v8.5: trzymanie odstępu za pojazdem");
  /* autobus tylko prosto, dłuższy */
  const bus=spawnVehicle({approach:0,kind:"bus",rng:()=>0.99});
  ok(bus.kind==="bus"&&bus.turn==="straight"&&bus.length>9,"v8.5: autobus prosto, długi");
  /* tramwaj: przystanki i zawracanie */
  const tr=makeTram(1);let dwells=0,prev=0;
  for(let t=0;t<120;t+=1/30){stepTram(tr,1/30,{light:lightStateAt(t),obstacles:[]});
    if(tr.dwell>0&&prev<=0)dwells++;prev=tr.dwell;}
  ok(dwells>=3,"v8.5: tramwaj zatrzymuje się na przystankach ("+dwells+")");
  const g3d=readFileSync(join(ROOT,"game3d.js"),"utf8");
  ok(g3d.includes("buildTrafficLights")&&g3d.includes("buildVehicles")&&g3d.includes("updateTraffic"),
    "v8.5: sygnalizacja i pojazdy w świecie 3D");
  ok(g3d.includes("trafficInfo")&&g3d.includes("traffic:trafficInfo"),
    "v8.5: diagnostyka G3D.traffic()");
  ok(g3d.includes("pedCrossNS")&&g3d.includes("pedCrossEW"),
    "v8.5: piesi czekają na przejściach przy skrzyżowaniu");
  ok(g3d.includes("buildTramStops"),"v8.5: przystanki tramwajowe w mieście");
}

/* ---------- v8.5: harmonogramy NPC + eksport/import zapisu ---------- */
{
  ok(npcLocationAt("julia",9)==="artiaRec","v8.5: Julia rano na recepcji Artii");
  ok(npcLocationAt("basia",12)==="cafe","v8.5: Basia w południe w kawiarni");
  ok(npcLocationAt("piotrek",18)==="bulwary","v8.5: Piotrek wieczorem na bulwarach");
  ok(npcLocationAt("maja",21)==="theatre","v8.5: Maja wieczorem w teatrze");
  ok(npcLocationAt("julia",3)===null,"v8.5: nocą NPC poza planem (dom)");
  ok(npcAtLocation("artia",16)==="maja","v8.5: kto w Artii o 16");
  ok(npcActivityAt("maja","artia")==="dance"&&npcActivityAt("basia","cafe")==="sit",
    "v8.5: aktywności NPC wg miejsca");
  const game=readFileSync(join(ROOT,"game.js"),"utf8");
  /* tabela w game.js musi być identyczna z sim-core (jedno źródło prawdy) */
  const m=game.match(/const NPC_SCHEDULE=(\{[\s\S]*?\n\});/);
  ok(!!m,"v8.5: NPC_SCHEDULE w game.js");
  if(m){
    const fromGame=eval("("+m[1]+")");
    ok(JSON.stringify(fromGame)===JSON.stringify(NPC_SCHEDULE),
      "v8.5: harmonogramy game.js == sim-core.js");
  }
  ok(game.includes("function exportSave()")&&game.includes("function importSave("),
    "v8.5: eksport/import zapisu w game.js");
  ok(game.includes("SAVE_FORMAT_VERSION")&&game.includes("validateImportedState"),
    "v8.5: wersjonowanie i walidacja importu");
  ok(game.includes("backup-before-import"),
    "v8.5: kopia bezpieczeństwa przed importem");
  const phone=readFileSync(join(ROOT,"phone.js"),"utf8");
  ok(phone.includes("exportSave")&&phone.includes("importSaveFile"),
    "v8.5: eksport/import w ustawieniach telefonu");
  const html=readFileSync(join(ROOT,"index.html"),"utf8");
  ok(html.includes("?v=85"),"v8.5: cache-busting ?v=85");
}

console.log(`\nsmoke: ${passed} OK, ${failed} błędów`);
process.exit(failed ? 1 : 0);
