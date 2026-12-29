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

console.log(`\nsmoke: ${passed} OK, ${failed} błędów`);
process.exit(failed ? 1 : 0);
