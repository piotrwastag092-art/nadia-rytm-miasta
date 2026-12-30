/* Nadia: Rytm Miasta v6 — PRAWDZIWE 3D.
   Three.js (CDN, importmap) + fizyka z sim-core.js.
   Postacie artykułowane proceduralnie, świat: mieszkanie, Artia, miasto,
   bulwary nad Wisłą, metro, biurowiec, Paryż. Systemy: game.js (window.NADIA). */
import * as THREE from "three";
import {GLTFLoader} from "./lib/GLTFLoader.js";
import {clone as skeletonClone} from "./lib/SkeletonUtils.js";
import {CHAR_MODELS,CHAR_SKINS} from "./assets/characters/char-models.js";
import {clamp,lerp,angleDelta,turnToward,makeBody,stepBody,jump,collideAll,
        stepProp,pushProp,messCount,OUTFIT3D,groundHeightAt,
        PED_ROUTES,routeLength,routePoint,pedCountForPreset,
        snapShadowCenter,validatePos3D,
        lightStateAt,spawnVehicle,stepVehicle,makeTram,stepTram,
        trafficCountForPreset,npcActivityAt} from "./sim-core.js";

const N=()=>window.NADIA;
const $=id=>document.getElementById(id);
const isTouch=matchMedia("(pointer:coarse)").matches;

/* ---------- układ świata: pozycje lokacji (x,z), obrót startowy ---------- */
const LOC_POS={
  home:[-124,-0.5,2.6], bedroom:[-119,7,3.1], kitchen:[-116,-7.5,-1.6],
  bathroom:[-113,7,3.1], makeup:[-116,-0.5,-1.6],
  artia:[-77,0,1.6], artiaRec:[-88,2,-1.6], locker:[-67,0,1.6],
  street:[6,7,3.1], oldtown:[-6,-24,0], cafe:[-14,10,3.1], restaurant:[18,10,3.1],
  shop:[-14,-10,0], mall:[24,-9,0], cinema:[10,-10,0], gym:[-24,-10,0],
  theatre:[38,15,3.1], bulwary:[56,18,1.6], bridge:[66,0,1.6], beach:[90,16,-1.6],
  park:[-34,24,0], lazienki:[34,30,3.1], estate:[-44,-20,0], office:[96,-40,3.1],
  metro:[-32,46,1.6], metroWagon:[-2,47,1.6], station:[46,-18,0], paris:[150,8,-0.6],
};
const BRIDGE={x0:58,x1:84,z0:-3.2,z1:3.2,h:1.1};
const STAGE={minX:33,maxX:43,minZ:8.5,maxZ:13.5,h:0.55};
const groundY=(x,z)=>groundHeightAt(x,z,BRIDGE,STAGE);

/* ---------- renderer / scena ---------- */
let renderer,scene,camera,sun,hemi,moon,stars,skyDome,water,neonLight;
const sunDirVec=new THREE.Vector3(0.55,0.72,0.42).normalize(); /* v8.2: stały kierunek słońca, frustum podąża za graczem ze snapem */
const SHADOW_HALF=42;
function updateSunShadow(){
  if(!sun||!player)return;
  const snapped=snapShadowCenter(player.body.x,player.body.z,SHADOW_HALF,sun.shadow.mapSize.x);
  sun.target.position.set(snapped.x,0,snapped.z);
  sun.position.set(snapped.x+sunDirVec.x*120,sunDirVec.y*120,snapped.z+sunDirVec.z*120);
  sun.target.updateMatrixWorld();
}
const colliders=[],interactables=[],doors=[],props=[],messItems=[],lampGlows=[];
let started=false,quality=1;
/* v8.0: Rapier (fizyka) + postprocessing; oba z fallbackiem */
let RAPIER=null,physWorld=null,physChar=null,physCharCol=null,physReady=false,physAcc=0;
let composer=null,gtaoPass=null,bloomPass=null,postReady=false,postLevel=2;
/* v8.1: ustawienia jakości (Auto/Niska/Średnia/Wysoka/Ultra), zapis w
   localStorage "nadia-settings-v1" — niezależnie od zapisu gry.
   post: 0=zwykły render, 1=bloom+SMAA, 2=GTAO+bloom+SMAA.
   v8.2 (wydajność): niższe limity pixelRatio, GTAO tylko Wysoka/Ultra
   (w połowie rozdzielczości), zasięg widoczności i cieni wg presetu,
   Auto dynamicznie skaluje rozdzielczość wg czasu klatki. */
const QUALITY_PRESETS={
  low:   {pixelRatio:1,   shadows:false,shadowSize:1024,post:0,antialias:false,pedestrians:6, vehicles:4, viewDist:58, shadowDist:0,  aniso:1},
  medium:{pixelRatio:1.25,shadows:true, shadowSize:1024,post:1,antialias:true, pedestrians:10,vehicles:7,viewDist:78, shadowDist:46, aniso:2},
  high:  {pixelRatio:1.5, shadows:true, shadowSize:2048,post:2,antialias:true, pedestrians:16,vehicles:11,viewDist:112,shadowDist:62, aniso:4},
  ultra: {pixelRatio:2,   shadows:true, shadowSize:2048,post:2,antialias:true, pedestrians:24,vehicles:16,viewDist:155,shadowDist:80, aniso:8},
};
let dynScale=0.85;      /* dynamiczna rozdzielczość tylko w trybie Auto */
let autoStep=0;         /* 0=pełny preset, 1=bez GTAO, 2=bez cieni (tylko Auto) */
let autoGoodChecks=0;
function storedQuality(){try{
  const q=(JSON.parse(localStorage.getItem("nadia-settings-v1")||"{}")||{}).quality;
  return ["auto","low","medium","high","ultra"].includes(q)?q:"auto";
}catch(e){return "auto";}}
let qualityMode=storedQuality();
function qualityPreset(){
  if(qualityMode!=="auto")return QUALITY_PRESETS[qualityMode];
  /* auto: telefon/słabszy sprzęt startuje niżej, potem auto-jakość w pętli */
  const weak=isTouch||(navigator.hardwareConcurrency||8)<=4;
  return weak?QUALITY_PRESETS.medium:QUALITY_PRESETS.high;
}
function effectivePixelRatio(){
  const pr=qualityPreset();
  const scale=qualityMode==="auto"?dynScale:1;
  return Math.max(0.55,Math.min(devicePixelRatio,pr.pixelRatio)*scale);
}
function applyQuality(){
  const pr=qualityPreset();
  quality=1;
  if(renderer){
    const ratio=effectivePixelRatio();
    renderer.setPixelRatio(ratio);
    if(composer)composer.setPixelRatio(ratio);
    renderer.shadowMap.enabled=pr.shadows&&!lowQuality&&autoStep<2;
  }
  if(sun){
    sun.castShadow=pr.shadows&&!lowQuality&&autoStep<2;
    const size=isTouch?Math.min(pr.shadowSize,2048):pr.shadowSize;
    if(sun.shadow.mapSize.x!==size){
      sun.shadow.mapSize.set(size,size);
      if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
    }
  }
  postLevel=autoStep>=1?Math.min(pr.post,1):pr.post;
  if(gtaoPass)gtaoPass.enabled=postLevel>=2;
  if(bloomPass)bloomPass.enabled=postLevel>=1;
  cullT=0; /* wymuś przeliczenie widoczności wg nowego presetu */
  if(typeof refreshCharShadows==="function")refreshCharShadows();
  return getQuality();
}
function setQuality(level){
  if(!["auto","low","medium","high","ultra"].includes(level))return null;
  qualityMode=level;
  dynScale=level==="auto"?0.85:1;autoStep=0;autoGoodChecks=0;
  try{const cur=JSON.parse(localStorage.getItem("nadia-settings-v1")||"{}")||{};
    cur.quality=level;localStorage.setItem("nadia-settings-v1",JSON.stringify(cur));}catch(e){}
  if(level!=="low"&&!postReady&&renderer&&scene&&camera)initPost();
  if(level!=="low")ensureChar3D(); /* v8.4: modele 3D pieszych/kota (nie na Niskiej) */
  vehicleDensityT=0; /* v8.5: gęstość ruchu od razu wg nowej jakości */
  return applyQuality();
}
function getQuality(){
  const pr=qualityPreset();
  return {mode:qualityMode,pixelRatio:renderer?renderer.getPixelRatio():Math.min(devicePixelRatio,pr.pixelRatio),
    shadows:!!(sun&&sun.castShadow),shadowSize:sun?sun.shadow.mapSize.x:pr.shadowSize,
    postLevel,postReady,pedestrians:pedTargetCount(),
    viewDist:pr.viewDist,dynScale:qualityMode==="auto"?+dynScale.toFixed(2):1,autoStep};
}
window.G3D={ready:false};
const PERF_DEBUG=/[?&]perf=1/.test(location.search);
let perfEl=null;
function updatePerfOverlay(){
  if(!PERF_DEBUG||!renderer)return;
  if(!perfEl){
    perfEl=document.createElement("div");
    perfEl.style.cssText="position:fixed;left:8px;top:8px;z-index:9999;background:rgba(0,0,0,.65);color:#9f9;font:12px monospace;padding:6px 9px;border-radius:8px;pointer-events:none";
    document.body.appendChild(perfEl);
  }
  const i=renderer.info;
  perfEl.textContent=Math.round(fpsEMA)+" FPS · "+i.render.calls+" draw · "+
    Math.round(i.render.triangles/1000)+"k tri · PR "+renderer.getPixelRatio().toFixed(2)+
    " · "+qualityMode+(qualityMode==="auto"?" x"+dynScale.toFixed(2)+" s"+autoStep:"")+
    " · piesi "+pedestrianInfo().visible+"/"+pedestrianInfo().target+
    " · auta "+trafficInfo().visible+"/"+trafficInfo().target+" · światła "+trafficInfo().light;
}
function showErr3D(err){let b=document.getElementById("err3d");
  if(!b){b=document.createElement("div");b.id="err3d";
    b.style.cssText="position:fixed;left:8px;bottom:8px;z-index:9999;background:#7a1020;color:#fff;padding:8px 12px;border-radius:10px;font:13px sans-serif;max-width:80vw";
    document.body.appendChild(b);}
  b.textContent="⚠️ błąd 3d: "+String(err&&err.message||err).slice(0,180);}
addEventListener("error",e=>showErr3D(e.error||e.message));
let lowQuality=false;
function boot3D(){
  try{ init(); }catch(err){
    console.error("[Nadia3D] init failed, retrying low quality",err);
    try{ lowQuality=true; const gl=$("gl"); if(gl)gl.innerHTML=""; init(); }
    catch(err2){ console.error("[Nadia3D] init failed again",err2); fallback2D(err2); }
  }
}
function fallback2D(err){
  const sc=$("scene"); if(sc)sc.classList.remove("legacy");
  const gl=$("gl"); if(gl)gl.style.display="none";
  const msg="3d się nie załadowało — gram w trybie 2d"+(err&&err.message?" ("+String(err.message).slice(0,160)+")":"");
  if(window.NADIA)N().toast(msg);
  let b=document.getElementById("err3d");
  if(!b){b=document.createElement("div");b.id="err3d";
    b.style.cssText="position:fixed;left:8px;bottom:8px;z-index:9999;background:#7a1020;color:#fff;padding:8px 12px;border-radius:10px;font:13px sans-serif;max-width:80vw";
    document.body.appendChild(b);}
  b.textContent="⚠️ "+msg;
}
function init(){
  const wrap=$("gl");
  const qPreset=qualityPreset();
  renderer=new THREE.WebGLRenderer({antialias:!lowQuality&&qPreset.antialias,powerPreference:"high-performance",failIfMajorPerformanceCaveat:false});
  renderer.setPixelRatio(lowQuality?1:effectivePixelRatio());
  renderer.info.autoReset=false;
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=!lowQuality&&qPreset.shadows;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  wrap.appendChild(renderer.domElement);

  scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0xcfe4f5,55,190);
  camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.1,420);

  hemi=new THREE.HemisphereLight(0xcfe8ff,0x8a7a66,0.85); scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff2d8,2.4);
  sun.castShadow=!lowQuality&&qPreset.shadows;
  const shadowSize=isTouch?Math.min(qPreset.shadowSize,2048):qPreset.shadowSize;
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  sun.shadow.camera.left=-SHADOW_HALF;sun.shadow.camera.right=SHADOW_HALF;
  sun.shadow.camera.top=SHADOW_HALF;sun.shadow.camera.bottom=-SHADOW_HALF;
  sun.shadow.camera.far=220; sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=4;
  scene.add(sun); scene.add(sun.target);
  moon=new THREE.DirectionalLight(0x9db8ff,0); scene.add(moon); scene.add(moon.target);

  /* niebo: gradientowa kopuła + gwiazdy */
  skyDome=new THREE.Mesh(new THREE.SphereGeometry(380,24,14),
    new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
      uniforms:{top:{value:new THREE.Color(0x3d7ac8)},bot:{value:new THREE.Color(0xd8ecfa)},
        sunDir:{value:new THREE.Vector3(0.5,0.7,0.4)},cloudAmt:{value:0.55},time:{value:0}},
      vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform float cloudAmt;uniform float time;varying vec3 vP;"+
        "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}"+
        "float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);"+
        "return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}"+
        "void main(){vec3 d=normalize(vP);float h=clamp(d.y*1.6+0.25,0.0,1.0);"+
        "vec3 col=mix(bot,top,pow(h,0.8));"+
        "float sd=max(dot(d,normalize(sunDir)),0.0);"+
        "col+=vec3(1.0,0.82,0.55)*pow(sd,220.0)*1.6+vec3(1.0,0.75,0.45)*pow(sd,8.0)*0.22;"+
        "vec2 cuv=d.xz/(abs(d.y)+0.28)*1.6+vec2(time*0.006,time*0.002);"+
        "float cl=noise(cuv)*0.55+noise(cuv*2.3)*0.3+noise(cuv*5.1)*0.15;"+
        "float cm=smoothstep(0.58,0.82,cl)*cloudAmt*smoothstep(0.02,0.22,d.y);"+
        "col=mix(col,mix(bot,vec3(1.0),0.75),cm*0.75);"+
        "gl_FragColor=vec4(col,1.0);}"}));
  scene.add(skyDome);
  const starGeo=new THREE.BufferGeometry(),sp=[];
  for(let i=0;i<900;i++){const a=Math.random()*Math.PI*2,e=Math.random()*Math.PI*0.48+0.05,r=350;
    sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r);}
  starGeo.setAttribute("position",new THREE.Float32BufferAttribute(sp,3));
  stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:1.6,
    sizeAttenuation:false,transparent:true,opacity:0,fog:false}));
  scene.add(stars);

  buildWorld();
  buildDetailedProps();
  registerCullable(scene);
  initEnvironment();
  buildCharacters();
  applyQuality();
  setupInput();
  initPhysics();   /* async: Rapier; do tego czasu fizyka sim-core */
  initPost();      /* async: GTAO+bloom+SMAA; fallback zwykły render */
  addEventListener("resize",()=>{
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
    if(composer)composer.setSize(innerWidth,innerHeight);
    if(gtaoPass)gtaoPass.setSize(Math.ceil(innerWidth/2),Math.ceil(innerHeight/2));
  });
  window.G3D.ready=true;
  setTimeWeather(N()&&N().S?N().S.minutes:600,N()&&N().S?N().S.weather:"sun");
  if(N()&&N().started)start3D();
  requestAnimationFrame(loop);
}

/* ---------- tekstury proceduralne ---------- */
const texCache={};
function canvasTex(key,w,h,draw,repeat){
  if(texCache[key])return texCache[key];
  const c=document.createElement("canvas");c.width=w;c.height=h;
  draw(c.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  t.anisotropy=Math.min(4,qualityPreset().aniso);
  texCache[key]=t;return t;
}
const woodTex=()=>canvasTex("wood",256,256,(g,w,h)=>{
  g.fillStyle="#9a6b42";g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=32){g.fillStyle=`hsl(28,42%,${30+Math.random()*10}%)`;g.fillRect(0,y,w,30);
    g.strokeStyle="rgba(60,35,15,.5)";g.strokeRect(-2,y,w+4,32);
    for(let i=0;i<14;i++){g.strokeStyle="rgba(90,55,25,.35)";g.beginPath();
      const yy=y+Math.random()*30;g.moveTo(0,yy);g.bezierCurveTo(w*.3,yy+3,w*.6,yy-3,w,yy);g.stroke();}}
},[6,6]);
const parkietTex=()=>canvasTex("parkiet",256,256,(g,w,h)=>{
  g.fillStyle="#b98a58";g.fillRect(0,0,w,h);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    g.fillStyle=`hsl(32,45%,${42+((x+y)%2)*7}%)`;g.fillRect(x*32,y*32,31,31);}
},[8,8]);
const tileTex=()=>canvasTex("tile",256,256,(g,w,h)=>{
  g.fillStyle="#dfe9ec";g.fillRect(0,0,w,h);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    g.fillStyle=`hsl(195,25%,${86+((x+y)%2)*5}%)`;g.fillRect(x*64+2,y*64+2,60,60);}
},[4,4]);
const paveTex=()=>canvasTex("pave",256,256,(g,w,h)=>{
  g.fillStyle="#9aa0a6";g.fillRect(0,0,w,h);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    g.fillStyle=`hsl(220,6%,${58+Math.random()*8}%)`;g.fillRect(x*64+2,y*64+2,60,60);}
},[24,24]);
const grassTex=()=>canvasTex("grass",256,256,(g,w,h)=>{
  g.fillStyle="#4d7c3a";g.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){g.fillStyle=`hsl(${95+Math.random()*30},45%,${26+Math.random()*20}%)`;
    g.fillRect(Math.random()*w,Math.random()*h,2,4);}
},[30,30]);
function facadeTex(color,lit){
  return canvasTex("fac"+color+(lit?"L":""),256,384,(g,w,h)=>{
    g.fillStyle=color;g.fillRect(0,0,w,h);
    for(let y=18;y<h-30;y+=52)for(let x=16;x<w-30;x+=48){
      const on=lit&&Math.random()<0.45;
      g.fillStyle=on?"#ffd98a":"#26384a";g.fillRect(x,y,30,38);
      g.fillStyle="rgba(255,255,255,.28)";g.fillRect(x,y,30,7);
      g.strokeStyle="rgba(0,0,0,.35)";g.strokeRect(x,y,30,38);}
  });
}
function signTex(text,bg,fg,sub){
  return canvasTex("sign"+text,512,128,(g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";
    g.font="800 58px 'Segoe UI',sans-serif";
    g.fillText(text,w/2,sub?h/2-16:h/2);
    if(sub){g.font="600 30px 'Segoe UI',sans-serif";g.fillText(sub,w/2,h/2+36);}
  });
}
const neonTex=()=>canvasTex("neon",512,160,(g,w,h)=>{
  g.fillStyle="#12081f";g.fillRect(0,0,w,h);
  g.textAlign="center";g.textBaseline="middle";
  g.font="900 96px 'Segoe UI',sans-serif";
  g.shadowColor="#ff4fa3";g.shadowBlur=34;g.strokeStyle="#ff8fc4";g.lineWidth=4;
  g.strokeText("ARTIA",w/2,h/2);g.shadowBlur=16;g.strokeText("ARTIA",w/2,h/2);
  g.shadowColor="#b26bff";g.strokeStyle="#e6ccff";g.lineWidth=2;g.strokeText("ARTIA",w/2,h/2);
});
const printTex=txt=>canvasTex("print"+txt,128,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);g.fillStyle="#ffffff";g.textAlign="center";g.textBaseline="middle";
  g.font="900 74px 'Segoe UI',sans-serif";g.fillText(txt,w/2,h/2);
});
const camoTex=()=>canvasTex("camo",256,256,(g,w,h)=>{
  g.fillStyle="#55663f";g.fillRect(0,0,w,h);
  const cols=["#3c4c2c","#6d7f4c","#2c3620","#7d8a5a"];
  for(let i=0;i<70;i++){g.fillStyle=cols[i%4];g.beginPath();
    g.ellipse(Math.random()*w,Math.random()*h,14+Math.random()*30,9+Math.random()*18,Math.random()*3,0,7);g.fill();}
},[2,2]);
const posterTex=src=>{
  if(texCache[src])return texCache[src];
  const t=new THREE.TextureLoader().load(src);
  t.colorSpace=THREE.SRGBColorSpace;texCache[src]=t;return t;
};
/* v6.8: fotorealistyczne tekstury świata z assets/tex/ (wygenerowane grafiki).
   Gdy plik się nie wczyta, wraca proceduralna tekstura zapasowa. */
const photoTexCache={};
function photoTex(name,rx=1,ry=1,fallback=null){
  const key=name+"|"+rx+"|"+ry;
  if(photoTexCache[key])return photoTexCache[key];
  const t=new THREE.TextureLoader().load("assets/tex/"+name+".webp",undefined,undefined,()=>{
    if(fallback){const f=fallback();t.image=f.image;t.needsUpdate=true;}
  });
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=qualityPreset().aniso;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  photoTexCache[key]=t;return t;
}
/* v6.9: prawdziwe fotograficzne tekstury PBR CC0 z Poly Haven (assets/tex2/,
   licencje w assets/tex2/LICENCES.md) — diffuse + normal + roughness.
   Gdy zestawu CC0 nie ma (fasady z oknami, woda), zostaje tekstura v6.8. */
const PBR_SETS=new Set(["wood-floor","dance-parquet","bathroom-tile","marble",
  "concrete-paving","asphalt","grass","brick","plaster","roof-tiles",
  "sofa-fabric","rug","bark","leaves"]);
const pbrTexCache={};
function pbrTex(name,kind,rx,ry){
  const key=name+"-"+kind+"|"+rx+"|"+ry;
  if(pbrTexCache[key])return pbrTexCache[key];
  const t=new THREE.TextureLoader().load("assets/tex2/"+name+"-"+kind+".webp");
  if(kind==="diff")t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=qualityPreset().aniso;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  pbrTexCache[key]=t;return t;
}
const texMatCache={};
function texMat(name,rx,ry,rough=0.9,fallback=null,tint=0xffffff){
  const key=name+"|"+rx+","+ry+"|"+rough+"|"+tint;
  if(texMatCache[key])return texMatCache[key];
  let m;
  if(PBR_SETS.has(name)){
    m=new THREE.MeshStandardMaterial({
      map:pbrTex(name,"diff",rx,ry),
      normalMap:pbrTex(name,"nor",rx,ry),
      normalScale:new THREE.Vector2(0.85,0.85),
      roughnessMap:pbrTex(name,"rough",rx,ry),
      roughness:1,metalness:0,color:tint,envMapIntensity:0.35});
  }else{
    m=new THREE.MeshStandardMaterial({map:photoTex(name,rx,ry,fallback),
      roughness:rough,metalness:0,color:tint,envMapIntensity:0.35});
  }
  texMatCache[key]=m;return m;
}

/* ---------- pomocnicy budowy ---------- */
const matCache={};
const MAT=(color,rough=0.85,metal=0)=>{
  const key=color+"|"+rough+"|"+metal;
  if(!matCache[key])matCache[key]=new THREE.MeshStandardMaterial(
    {color,roughness:rough,metalness:metal,envMapIntensity:0.35});
  return matCache[key];
};
const geoCache={};
function cachedGeo(key,make){
  if(!geoCache[key])geoCache[key]=make();
  return geoCache[key];
}
function box(parent,w,h,d,mat,x,y,z,o={}){
  const m=new THREE.Mesh(cachedGeo("b"+w+","+h+","+d,()=>new THREE.BoxGeometry(w,h,d)),mat);
  m.position.set(x,y,z); if(o.ry)m.rotation.y=o.ry;
  if(o.rx)m.rotation.x=o.rx; if(o.rz)m.rotation.z=o.rz;
  m.castShadow=o.shadow!==false&&h>0.35; m.receiveShadow=true;
  parent.add(m);
  if(o.collide)addCollider(x,z,w,d,o.ry);
  return m;
}
function cyl(parent,rt,rb,h,mat,x,y,z,o={}){
  const seg=o.seg||14;
  const m=new THREE.Mesh(cachedGeo("c"+rt+","+rb+","+h+","+seg,
    ()=>new THREE.CylinderGeometry(rt,rb,h,seg)),mat);
  m.position.set(x,y,z);
  if(o.rx)m.rotation.x=o.rx; if(o.rz)m.rotation.z=o.rz; if(o.ry)m.rotation.y=o.ry;
  m.castShadow=o.shadow!==false&&h>0.4;m.receiveShadow=true;parent.add(m);
  if(o.collide)addCollider(x,z,Math.max(rt,rb)*2,Math.max(rt,rb)*2);
  return m;
}
function sph(parent,r,mat,x,y,z,o={}){
  const seg=o.seg||16;
  const m=new THREE.Mesh(cachedGeo("s"+r+","+seg,
    ()=>new THREE.SphereGeometry(r,seg,Math.max(8,seg*0.75|0))),mat);
  m.position.set(x,y,z);
  if(o.sx||o.sy||o.sz)m.scale.set(o.sx||1,o.sy||1,o.sz||1);
  m.castShadow=o.shadow!==false;m.receiveShadow=true;parent.add(m);return m;
}
function plane(parent,w,h,mat,x,y,z,o={}){
  const m=new THREE.Mesh(cachedGeo("p"+w+","+h,()=>new THREE.PlaneGeometry(w,h)),mat);
  m.position.set(x,y,z);
  if(o.rx!=null)m.rotation.x=o.rx; if(o.ry)m.rotation.y=o.ry; if(o.rz)m.rotation.z=o.rz;
  m.receiveShadow=true;parent.add(m);return m;
}
function addCollider(x,z,w,d,ry){
  if(ry&&Math.abs(Math.sin(ry))>0.01){const t=w;w=Math.abs(w*Math.cos(ry))+Math.abs(d*Math.sin(ry));
    d=Math.abs(t*Math.sin(ry))+Math.abs(d*Math.cos(ry));}
  colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
}
/* ściana wzdłuż osi X (z=const) lub Z (x=const), z otworami [od,do] na drzwi */
function wall(parent,axis,fixed,from,to,h,mat,gaps=[],thick=0.24){
  const segs=[];let cur=from;
  const sorted=gaps.slice().sort((a,b)=>a[0]-b[0]);
  for(const [a,b] of sorted){if(a>cur)segs.push([cur,a]);cur=Math.max(cur,b);}
  if(cur<to)segs.push([cur,to]);
  for(const [a,b] of segs){
    const len=b-a,mid=(a+b)/2;if(len<0.05)continue;
    if(axis==="x")box(parent,len,h,thick,mat,mid,h/2,fixed,{collide:true});
    else box(parent,thick,h,len,mat,fixed,h/2,mid,{collide:true});
  }
  /* nadproża nad drzwiami */
  for(const [a,b] of sorted){
    const len=b-a,mid=(a+b)/2;
    if(axis==="x")box(parent,len,h-2.15,thick,mat,mid,2.15+(h-2.15)/2,fixed,{});
    else box(parent,thick,h-2.15,len,mat,fixed,2.15+(h-2.15)/2,mid,{});
  }
}
function door(parent,x,z,ry,color=0x7a4a2e){
  const pivot=new THREE.Group();pivot.position.set(x,0,z);pivot.rotation.y=ry;
  const panel=box(pivot,0.95,2.1,0.07,MAT(color,0.7),0.475,1.05,0);
  sph(pivot,0.045,MAT(0xd4af37,0.35,0.8),0.86,1.02,0.07);
  parent.add(pivot);
  const d={pivot,baseRy:ry,open:0,x,z};
  doors.push(d);return d;
}
function poster(parent,src,w,h,x,y,z,ry){
  const m=plane(parent,w,h,new THREE.MeshStandardMaterial({map:posterTex(src),roughness:0.6}),x,y,z,{ry});
  box(parent,w+0.08,h+0.08,0.04,MAT(0x2a2a30,0.5),x,y,z,{ry,shadow:false})
    .position.add(new THREE.Vector3(-Math.sin(ry)*0.03,0,-Math.cos(ry)*0.03));
  return m;
}
function interact(x,z,r,label,fn){interactables.push({x,z,r,label,fn});}

/* ---------- POSTACIE 3D ----------
   Wygląd 1:1 ze zdjęć z Instagrama (v6.3): konkretne osoby, zero sztucznych
   dodatków — naturalne proporcje, matowa skóra, rysy/kolory z referencji
   assets/{nadia-face,nadia,piotrek,julia,basia,oliwia,maja}.webp. */
const LOOK={
  /* Nadia: bardzo jasna karnacja, długie proste ciemne włosy z rudawym
     odcieniem i przedziałkiem na środku, mocna kreska, czerwona szminka */
  nadia:{skin:0xf3d9c8,hair:0x351a10,hairHi:0x5a2b18,brow:0x3a2418,iris:0x3d2412,
    lip:0x9c1f28,faceW:0.94,jaw:0.92,cheek:0.9,eye:1.0,eyeGap:0.047,nose:1.0,lipW:1.0,
    hip:1.14,waist:1.0,chest:1.0,shoulder:1.0,arm:0.92,thigh:1.0,height:1.0,
    hairStyle:"longStraight",hairLen:0.62,hoop:0.030,liner:true,lashes:1.0},
  /* Piotrek: szczupły, krótkie ciemne włosy, kolczyk, garnitur + czerwony krawat */
  piotrek:{skin:0xecc3a8,hair:0x4b3524,hairHi:0x6b4c30,brow:0x3d2a1c,iris:0x4a3420,
    lip:0xb98a7c,faceW:0.88,jaw:0.86,cheek:0.75,eye:0.92,eyeGap:0.045,nose:1.05,lipW:0.9,
    hip:0.94,waist:0.92,chest:0.94,shoulder:1.04,arm:0.9,thigh:0.9,height:1.06,
    hairStyle:"short",hairLen:0,hoop:0,liner:false,lashes:0.4},
  /* Julia: opalona, długie falowane jasnobrązowe włosy, brązowy top, białe spodenki */
  julia:{skin:0xd9a37c,hair:0x7a5230,hairHi:0xa67c4a,brow:0x5f4028,iris:0x6b5a2e,
    lip:0xc07a72,faceW:0.90,jaw:0.88,cheek:1.0,eye:0.98,eyeGap:0.046,nose:0.95,lipW:0.95,
    hip:1.08,waist:0.92,chest:0.95,shoulder:0.98,arm:0.9,thigh:1.05,height:1.03,
    hairStyle:"longWavy",hairLen:0.60,hoop:0.016,liner:false,lashes:0.6},
  /* Basia: jasna karnacja, piegi, długie falowane miedzianorude włosy, czerń */
  basia:{skin:0xf2cdb4,hair:0xa83e14,hairHi:0xc85a24,brow:0x7a3a1e,iris:0x5a6b4a,
    lip:0xc08a7a,faceW:0.90,jaw:0.87,cheek:0.95,eye:0.97,eyeGap:0.046,nose:0.92,lipW:1.0,
    hip:1.06,waist:0.9,chest:0.98,shoulder:0.96,arm:0.88,thigh:0.95,height:1.02,
    hairStyle:"longWavy",hairLen:0.58,hoop:0.018,liner:false,lashes:0.7,freckles:true},
  /* Oliwia: opalona, brązowe włosy w wysokim koku, czarny strój treningowy */
  oliwia:{skin:0xd69c72,hair:0x5a3d26,hairHi:0x8a6238,brow:0x402c1a,iris:0x3d2812,
    lip:0xbc7f70,faceW:0.91,jaw:0.89,cheek:0.95,eye:0.98,eyeGap:0.046,nose:0.95,lipW:0.98,
    hip:1.08,waist:0.92,chest:0.95,shoulder:0.99,arm:0.92,thigh:1.04,height:0.99,
    hairStyle:"bun",hairLen:0,hoop:0.010,liner:false,lashes:0.6},
  /* Maja: średnia karnacja, bardzo długie bujne ciemne loki, złote koła,
     moro na białym długim rękawie, szerokie jasne jeansy */
  maja:{skin:0xb97f5c,hair:0x1d130e,hairHi:0x33221a,brow:0x241610,iris:0x2a1a0e,
    lip:0xa86a5e,faceW:0.92,jaw:0.9,cheek:0.95,eye:1.0,eyeGap:0.047,nose:1.0,lipW:1.05,
    hip:1.1,waist:0.95,chest:0.97,shoulder:0.98,arm:0.9,thigh:0.98,height:1.01,
    hairStyle:"longCurls",hairLen:0.62,hoop:0.026,liner:false,lashes:0.7},
};
const NPC_OUTFIT={
  piotrek:{top:0x1d2230,bottom:0x1d2230,shoes:0x111114,sleeves:"jacket",jacket:0x1d2230,skirt:0,tie:0xb80f24,shirt:0xf4f4f6},
  julia:{top:0x6b4230,bottom:0xf5f2ec,shoes:0xffffff,sleeves:"skin",skirt:0,shorts:true,crop:true},
  basia:{top:0x141418,bottom:0x141418,shoes:0xffffff,sleeves:"rolled",jacket:0x17181c,skirt:0,wide:true,crop:true},
  oliwia:{top:0x141418,bottom:0x141418,shoes:0xffffff,sleeves:"skin",skirt:0,wide:false,crop:true,waistWrap:true},
  maja:{top:0x55663f,bottom:0xb9cddd,shoes:0xffffff,sleeves:"layered",undershirt:0xf2f0ea,skirt:0,camo:true,wide:true},
};
function capsule(parent,r,len,mat,x,y,z,o={}){
  const m=new THREE.Mesh(cachedGeo("cap"+r+","+len,()=>new THREE.CapsuleGeometry(r,len,4,10)),mat);
  m.position.set(x,y,z);
  if(o.rx)m.rotation.x=o.rx; if(o.rz)m.rotation.z=o.rz; if(o.ry)m.rotation.y=o.ry;
  if(o.sx||o.sy||o.sz)m.scale.set(o.sx||1,o.sy||1,o.sz||1);
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
/* Fotorealistyczne sylwetki (v6.6): wygenerowane pełne postacie jak prawdziwi
   ludzie, wycięte z zielonego tła, poruszające się w świecie 3D jako
   pionowe billboardy z kierunkami przód/bok/tył i klatkami kroku. */
const SPRITE_POSES=["idle","stepL","stepR","side","back"];
const spriteTexCache={};
function spriteTex(set,pose){
  const key=set+"-"+pose;
  if(!spriteTexCache[key]){
    const t=new THREE.TextureLoader().load("assets/sprites/"+key+".webp");
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=qualityPreset().aniso;
    spriteTexCache[key]=t;
  }
  return spriteTexCache[key];
}
const CHAR_HEIGHT={nadia:1.68,piotrek:1.82,julia:1.72,basia:1.70,oliwia:1.66,maja:1.69};
function buildCharacter(who){
  const root=new THREE.Group();root.userData.noCull=true;
  const C={who,look:LOOK[who],root,body:makeBody(0,0,0.34),phase:Math.random()*6,
    action:null,actionT:0,actionDur:0,talkT:0,speed:0,heading:0,anchor:null,
    wanderT:0,target:null,spriteSet:who==="nadia"?"nadia-09":who,
    spritePose:"",spriteFlip:1,height:CHAR_HEIGHT[who]||1.7};
  C.spriteMat=new THREE.SpriteMaterial({transparent:true,alphaTest:0.08,depthWrite:false});
  C.sprite=new THREE.Sprite(C.spriteMat);
  C.sprite.center.set(0.5,0);
  C.sprite.castShadow=false;C.sprite.receiveShadow=false;
  C.sprite.frustumCulled=false;C.sprite.renderOrder=5;
  C.sprite.scale.set(C.height*0.37,C.height,1);
  root.add(C.sprite);
  C.contactShadow=new THREE.Mesh(new THREE.CircleGeometry(0.34,24),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.30,depthWrite:false}));
  C.contactShadow.rotation.x=-Math.PI/2;C.contactShadow.position.y=0.02;
  C.contactShadow.visible=false;
  if(typeof scene!=="undefined"&&scene)scene.add(C.contactShadow);
  setSprite(C,"idle",1);
  return C;
}
function setSprite(C,pose,flip){
  const key=C.spriteSet+"-"+pose;
  if(C.spritePose!==key){
    C.spritePose=key;
    const tex=spriteTex(C.spriteSet,pose);
    C.spriteMat.map=tex;C.spriteMat.needsUpdate=true;
    const apply=()=>{const im=tex.image;
      if(im&&im.width)C.sprite.scale.x=C.height*(im.width/im.height)*C.spriteFlip;};
    if(tex.image&&tex.image.width)apply();
    else{const iv=setInterval(()=>{if(tex.image&&tex.image.width){apply();clearInterval(iv);}},120);
      setTimeout(()=>clearInterval(iv),8000);}
  }
  if(flip&&flip!==C.spriteFlip){C.spriteFlip=flip;
    C.sprite.scale.x=Math.abs(C.sprite.scale.x)*flip;}
  C.sprite.scale.y=C.height;
}
const OUTFIT_SPRITE={
  "09":{set:"nadia-09",tint:0xffffff},pink:{set:"nadia-pink",tint:0xffffff},
  white:{set:"nadia-white",tint:0xffffff},dress:{set:"nadia-dress",tint:0xffffff},
  red:{set:"nadia-dress",tint:0xff8a96},stage:{set:"nadia-dress",tint:0xc9a8ff},
  camo:{set:"nadia-09",tint:0xb9c4a4},denim:{set:"nadia-09",tint:0xaec6e8},
  sport:{set:"nadia-white",tint:0xbfc4cc},hoodie:{set:"nadia-white",tint:0xd8cdb8},
  home:{set:"nadia-pink",tint:0xe6d4f2},coat:{set:"nadia-dress",tint:0xd8c4a8},
  paris:{set:"nadia-white",tint:0xf2e4c8},
};
function applyOutfit3D(C,o,id){
  if(C.who!=="nadia")return;
  const m=OUTFIT_SPRITE[id]||OUTFIT_SPRITE["09"];
  C.spriteSet=m.set;C.spritePose="";
  C.spriteMat.color.set(m.tint);
  setSprite(C,"idle",C.spriteFlip);
}
function applyMakeup3D(C,lookId){
  /* makijaż widać na fotorealistycznej twarzy; look zmienia lekki odcień */
  C.makeup=lookId;
}
/* kot Puszek */
function buildCat(){
  const g=new THREE.Group(),fur=MAT(0x8a8f98,0.95),dark=MAT(0x5a5e66,0.95);
  const body=capsule(g,0.11,0.22,fur,0,0.20,0,{rx:Math.PI/2,sy:1});
  sph(g,0.095,fur,0,0.30,0.24);
  for(const s of[-1,1]){
    const ear=new THREE.Mesh(new THREE.ConeGeometry(0.04,0.09,4),dark);
    ear.position.set(s*0.055,0.40,0.24);ear.castShadow=true;g.add(ear);
    sph(g,0.016,MAT(0x2e7d4f,0.3),s*0.038,0.315,0.325);
    for(const zz of[0.14,-0.14])capsule(g,0.028,0.12,fur,s*0.07,0.09,zz);
  }
  sph(g,0.014,MAT(0xe88aa0,0.6),0,0.285,0.335);
  const tail=capsule(g,0.024,0.26,dark,0,0.34,-0.30,{rx:-0.7});
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  return {group:g,tail,fallback:[...g.children],body:makeBody(-126,4,0.22),target:null,t:0};
}

/* ---------- ANIMACJE PROCEDURALNE ---------- */
function animateChar(C,dt,t){
  const sp=C.speed;
  /* v8.4: pieszy z modelem 3D (szkielet + AnimationMixer); sprite = fallback
     przy błędzie ładowania i na jakości Niska (budżet FPS z v8.2). */
  if(C.modelRoot){
    const use3d=qualityMode!=="low";
    C.sprite.visible=!use3d;
    C.modelRoot.visible=use3d&&C.root.visible;
    if(use3d){
      if(C.talkT>0)C.talkT-=dt;
      if(C.action){C.actionT+=dt;
        if(C.actionDur&&C.actionT>=C.actionDur){C.action=null;C.actionDur=0;}}
      C.root.position.set(C.body.x,C.body.y,C.body.z);
      C.modelRoot.position.set(C.body.x,C.body.y,C.body.z);
      C.modelRoot.rotation.y=C.heading;
      const anim=sp<0.15?"idle":sp<2.05?"walk":"run";
      setCharAnim(C,anim);
      const act=C.actions&&C.actions[C.curAnim];
      if(act)act.timeScale=anim==="walk"?clamp(sp/1.35,0.55,1.5):
        anim==="run"?clamp(sp/2.6,0.7,1.3):1;
      if(C.mixer)C.mixer.update(dt);
      /* gest rozmowy/przystanku: lekki ruch głowy po aktualizacji mixera */
      if(C.headBone&&(C.talkT>0||sp<0.15))
        C.headBone.rotation.y+=Math.sin(t*1.7+C.phase)*0.14;
      if(C.contactShadow){
        const gy=groundY(C.body.x,C.body.z);
        C.contactShadow.visible=C.root.visible;
        C.contactShadow.position.set(C.body.x,gy+0.02,C.body.z);
        C.contactShadow.scale.set(1,1,1);
        C.contactShadow.material.opacity=0.30;
      }
      return;
    }
  }
  if(sp>0.25&&C.body.grounded)C.phase+=dt*(1.6+sp*1.15);
  /* kierunek względem kamery: przód / bok / tył */
  const camA=Math.atan2(camera.position.x-C.body.x,camera.position.z-C.body.z);
  const rel=angleDelta(C.heading,camA);
  const facing=Math.cos(rel); /* 1 = twarzą do kamery, -1 = plecami */
  const sideSign=Math.sin(rel)>=0?1:-1;
  let pose,flip=1;
  const moving=sp>0.25;
  const stepFrame=Math.floor(C.phase)%2===0?"stepL":"stepR";
  if(C.action==="dance"){
    pose=stepFrame;
  }else if(facing>0.45){
    pose=moving?stepFrame:"idle";
  }else if(facing<-0.45){
    pose="back";
  }else{
    pose="side";flip=sideSign;
  }
  setSprite(C,pose,flip);
  /* bobbing i przechył przy ruchu, gesty akcji */
  let bob=0,tilt=0,squash=1;
  if(moving&&C.body.grounded)bob=Math.abs(Math.sin(C.phase*Math.PI))*0.045;
  if(C.action==="dance"){bob=Math.abs(Math.sin(t*7))*0.09;tilt=Math.sin(t*7)*0.10;}
  else if(C.action==="clean"){tilt=Math.sin(t*5)*0.07;bob=Math.abs(Math.sin(t*5))*0.02;}
  else if(C.action==="wave"||C.talkT>0){bob=Math.abs(Math.sin(t*4.5))*0.02;tilt=Math.sin(t*4.5)*0.03;}
  else if(C.action==="sit"){squash=0.74;}
  else if(C.action==="sleep"){squash=0.96;tilt=1.35;}
  else if(!moving){bob=Math.sin(t*1.6+C.phase)*0.006;} /* oddech */
  if(C.talkT>0)C.talkT-=dt;
  if(C.action){C.actionT+=dt;
    if(C.actionDur&&C.actionT>=C.actionDur){C.action=null;C.actionDur=0;}}
  C.root.position.set(C.body.x,C.body.y+bob,C.body.z);
  C.root.rotation.y=camA; /* cylindrical billboard: zawsze pionowo do kamery */
  C.spriteMat.rotation=tilt;
  C.sprite.scale.y=C.height*squash;
  if(C.contactShadow){
    const gy=groundY(C.body.x,C.body.z);
    const hgt=Math.max(0,C.body.y-gy);
    C.contactShadow.visible=C.root.visible;
    C.contactShadow.position.set(C.body.x,gy+0.02,C.body.z);
    const sc=clamp(1-hgt*0.16,0.45,1.05);
    C.contactShadow.scale.set(sc,sc,1);
    C.contactShadow.material.opacity=0.30*sc;
  }
}

/* ---------- ŚWIAT 3D ---------- */
let player,npcs={},cat,tram,tramT=0;
const WALL_HOME=MAT(0xe9ded2,0.95),WALL_ACCENT=MAT(0xcbb7d9,0.95);
function floorPlane(parent,w,d,mat,x,z,y=0){
  const m=plane(parent,w,d,mat,x,y,z,{rx:-Math.PI/2});m.receiveShadow=true;return m;
}
function rug(parent,w,d,color,x,z){
  floorPlane(parent,w,d,texMat("rug",1,1,1,null,color),x,z,0.015);
}
function tableSet(parent,x,z,umbrella){
  cyl(parent,0.45,0.45,0.05,MAT(0xf2ede4,0.6),x,0.72,z,{collide:true});
  cyl(parent,0.04,0.04,0.72,MAT(0x555a62,0.4,0.6),x,0.36,z);
  for(const a of[0,2.1,4.2]){
    const cx=x+Math.cos(a)*0.85,cz=z+Math.sin(a)*0.85;
    box(parent,0.42,0.06,0.42,MAT(0x7a5a3e,0.8),cx,0.46,cz,{ry:-a});
    box(parent,0.42,0.5,0.06,MAT(0x7a5a3e,0.8),cx+Math.cos(a)*0.2,0.72,cz+Math.sin(a)*0.2,{ry:-a+Math.PI/2});
  }
  if(umbrella){
    cyl(parent,0.03,0.03,2.2,MAT(0x888e96,0.4,0.6),x,1.4,z);
    const u=new THREE.Mesh(new THREE.ConeGeometry(1.5,0.5,10),MAT(0xff4fa3,0.8));
    u.position.set(x,2.45,z);u.castShadow=true;parent.add(u);
  }
}
function plant(parent,x,z,s=1){
  cyl(parent,0.22*s,0.17*s,0.4*s,MAT(0xb56545,0.9),x,0.2*s,z,{collide:true});
  for(let i=0;i<7;i++){
    const a=i/7*Math.PI*2;
    capsule(parent,0.05*s,0.5*s,texMat("leaves",1,1,0.95),
      x+Math.cos(a)*0.16*s,0.75*s,z+Math.sin(a)*0.16*s,{rz:Math.cos(a)*0.55,rx:-Math.sin(a)*0.55});
  }
}
let lampLightCount=0;
function lampPost(parent,x,z,withLight){
  cyl(parent,0.05,0.07,4.4,MAT(0x2e3238,0.5,0.6),x,2.2,z,{collide:true});
  const bulb=sph(parent,0.16,new THREE.MeshStandardMaterial(
    {color:0xfff3cf,emissive:0xffca7a,emissiveIntensity:0.15,roughness:0.4}),x,4.5,z);
  lampGlows.push(bulb.material);
  /* v8.2: prawdziwe światło tylko przy centrum/bulwarach i max 5 latarni —
     każde PointLight kosztuje w każdym shaderze; reszta świeci emissive */
  const central=(Math.abs(x)<=26&&Math.abs(z)<=7)||(x>55&&Math.abs(z)<=24);
  if(withLight&&central&&lampLightCount<5){
    lampLightCount++;
    const pl=new THREE.PointLight(0xffca7a,0,17,1.8);
    pl.position.set(x,4.4,z);parent.add(pl);lampGlows.push(pl);
  }
}
function building(parent,x,z,w,d,h,color,sign,signBg="#241239",face=1){
  const grey=/b8bcc2|94a8bc|7a94b0|8fa8c8|9ab0c0|aebfc9/.test(color);
  const mat=new THREE.MeshStandardMaterial({
    map:photoTex(grey?"facade-grey":"facade-cream",Math.max(1,Math.round(w/9)),Math.max(1,Math.round(h/9)),
      ()=>facadeTex(color)),
    color:new THREE.Color(color).lerp(new THREE.Color(0xffffff),0.55),roughness:0.92});
  const b=box(parent,w,h,d,mat,x,h/2,z,{collide:true});
  box(parent,w+0.4,0.35,d+0.4,texMat("roof-tiles",Math.max(2,w/3),Math.max(2,d/3),0.9),x,h+0.17,z);
  const fz=z+face*(d/2+0.06);
  box(parent,1.4,2.4,0.1,MAT(0x1c2026,0.6),x,1.2,fz);
  for(let i=-1;i<=1;i+=2)
    plane(parent,Math.min(3,w/3),1.7,new THREE.MeshStandardMaterial(
      {color:0x9fd4e8,roughness:0.15,metalness:0.4,emissive:0x2a4a5a,emissiveIntensity:0.35}),
      x+i*w/4,1.35,fz+(face>0?0.02:-0.02),{ry:face>0?0:Math.PI});
  if(sign)plane(parent,Math.min(w*0.92,9),1.15,new THREE.MeshStandardMaterial(
    {map:signTex(sign,signBg,"#ffffff"),roughness:0.5,emissive:0xffffff,
     emissiveMap:signTex(sign,signBg,"#ffffff"),emissiveIntensity:0.25}),
    x,3.4,fz+(face>0?0.03:-0.03),{ry:face>0?0:Math.PI});
  return b;
}

/* ---------- v7.3: szczegółowe modele CC0 (Poly Haven + Kenney) ----------
   Ładowane asynchronicznie; gdy model się nie wczyta, zostają bryły fallback.
   Źródła i licencje: assets/models/LICENCES.md (wszystko CC0). */
const gltfLoader=new GLTFLoader();
const modelCache={};
function loadModel(name){
  if(!modelCache[name])modelCache[name]=new Promise(res=>{
    gltfLoader.load("assets/models/"+name+".glb",
      g=>res(g.scene),undefined,err=>{console.warn("[Nadia3D] model",name,err);res(null);});
  });
  return modelCache[name];
}
let fallbackIndex=null;
function hideFallbackAt(list){
  if(!list)return;
  if(!fallbackIndex){
    fallbackIndex=new Map();
    scene.traverse(o=>{
      if(!o.isMesh)return;
      const key=o.position.x.toFixed(2)+","+o.position.y.toFixed(2)+","+o.position.z.toFixed(2);
      if(!fallbackIndex.has(key))fallbackIndex.set(key,[]);
      fallbackIndex.get(key).push(o);
    });
  }
  for(const [x,y,z] of list){
    const hits=fallbackIndex.get(x.toFixed(2)+","+y.toFixed(2)+","+z.toFixed(2))||[];
    for(const o of hits){o.visible=false;o.userData.fallbackHidden=true;}
  }
}
/* w = docelowa szerokość (m) albo o.h = docelowa wysokość; model stoi na y=0.
   v8.2: kolejka ładowania — najpierw okolica startu (mieszkanie/Artia),
   maks. 3 modele naraz, start po pierwszej klatce (bez blokowania gry). */
const modelQueue=[];let modelLoading=0,modelQueueSorted=false,modelPumpTimer=null;
function placeModel(name,x,z,ry,w,o={}){
  modelQueue.push({name,x,z,ry,w,o,dist:Math.hypot(x+124,z)});
  /* pierwszy start dopiero po zebraniu całej kolejki i pierwszej klatce */
  if(!modelQueueSorted){
    if(!modelPumpTimer)modelPumpTimer=setTimeout(()=>{modelPumpTimer=null;pumpModelQueue();},350);
  }else pumpModelQueue();
}
function pumpModelQueue(){
  if(modelLoading>=3||!modelQueue.length)return;
  if(!modelQueueSorted){modelQueue.sort((a,b)=>a.dist-b.dist);modelQueueSorted=true;}
  const job=modelQueue.shift();modelLoading++;
  const done=()=>{modelLoading--;pumpModelQueue();};
  placeModelNow(job).then(done,done);
  pumpModelQueue();
}
async function placeModelNow({name,x,z,ry,w,o}){
  await loadModel(name).then(src=>{
    if(!src)return; /* fallback bryłowy zostaje */
    const m=src.clone(true);
    const bb=new THREE.Box3().setFromObject(m),size=new THREE.Vector3();
    bb.getSize(size);
    const s=o.h?o.h/Math.max(size.y,0.001):w/Math.max(size.x,0.001);
    m.scale.setScalar(s);
    const bb2=new THREE.Box3().setFromObject(m),c=new THREE.Vector3();
    bb2.getCenter(c);
    m.position.set(-c.x,-bb2.min.y,-c.z);
    const wrap=new THREE.Group();
    wrap.position.set(x,o.y||0,z);wrap.rotation.y=ry||0;
    wrap.add(m);
    m.traverse(n=>{if(n.isMesh){n.castShadow=o.shadow!==false;n.receiveShadow=true;
      const mats=Array.isArray(n.material)?n.material:[n.material];
      for(const mt of mats)if(mt&&"envMapIntensity" in mt)mt.envMapIntensity=0.55;}});
    scene.add(wrap);
    registerCullable(wrap);
    hideFallbackAt(o.hide);
  }).catch(err=>console.warn("[Nadia3D] placeModel",name,err));
}
function mug(parent,x,y,z,color){
  cyl(parent,0.045,0.038,0.09,MAT(color,0.35),x,y+0.045,z);
  const h=new THREE.Mesh(new THREE.TorusGeometry(0.032,0.008,8,18,Math.PI),MAT(color,0.35));
  h.position.set(x+0.05,y+0.045,z);h.rotation.z=-Math.PI/2;parent.add(h);
  cyl(parent,0.04,0.04,0.006,MAT(0x3a2415,0.25),x,y+0.088,z);
}
function buildDetailedProps(){
  const g=new THREE.Group();scene.add(g);
  /* --- mieszkanie: salon --- */
  placeModel("sofa_02",-128,-3.35,0,3.15,{hide:[[-128,0.42,-3.4],[-128,0.85,-3.95],
    [-129.75,0.62,-3.4],[-126.25,0.62,-3.4],[-128.9,0.78,-3.5],[-127.1,0.78,-3.5]]});
  placeModel("throw_pillows_01",-128.7,-3.45,0.3,0.85,{y:0.52});
  placeModel("kenney-pillowBlue",-127.2,-3.5,-0.4,0.5,{y:0.55});
  placeModel("modern_coffee_table_01",-128,-1.2,Math.PI/2,1.15,{hide:[[-128,0.42,-1.2]]});
  placeModel("kenney-cabinetTelevisionDoors",-128,2.95,Math.PI,2.7);
  placeModel("television_02",-126.2,2.9,Math.PI+0.5,0.75,{y:0.62});
  placeModel("kenney-speaker",-129.9,2.9,Math.PI,0.42,{y:0.62});
  placeModel("kenney-speakerSmall",-126.9,-3.9,0.4,0.4,{y:0.0});
  placeModel("wooden_bookshelf_worn",-133.25,5.5,Math.PI/2,2.5,{hide:[[-133.6,1.05,5.5]]});
  placeModel("kenney-books",-128.35,-1.15,0.4,0.34,{y:0.42});
  placeModel("potted_plant_02",-133,9.8,0,1.15);
  placeModel("potted_plant_02",-123.2,10.2,2.1,0.9);
  placeModel("kenney-plantSmall1",-128.9,2.95,0,0.3,{y:0.62});
  placeModel("hanging_picture_frame_01",-130,10.82,Math.PI,0.85,{y:1.35,shadow:false});
  placeModel("hanging_picture_frame_01",-126,10.82,Math.PI,0.7,{y:1.5,shadow:false});
  placeModel("wall_clock",-124,10.85,Math.PI,0.5,{y:2.05,shadow:false});
  placeModel("modern_ceiling_lamp_01",-128,0,0,0.45,{y:2.55,shadow:false});
  placeModel("kenney-lampRoundFloor",-130.6,-4.6,0,0.55);
  placeModel("kenney-coatRackStanding",-111.2,2.2,0,0.65);
  placeModel("kenney-rugRound",-124.5,8.6,0,1.5,{y:0.02,shadow:false});
  mug(g,-127.7,0.42,-1.35,0xff8fab);mug(g,-128.5,0.42,-0.95,0x7b2ff7);
  /* --- kuchnia --- */
  placeModel("dining_table",-116,-6.2,0,2.3);
  placeModel("dining_chair_02",-116.8,-5.25,Math.PI,0.55);
  placeModel("dining_chair_02",-115.2,-5.25,Math.PI,0.55);
  placeModel("painted_wooden_chair_01",-116.8,-7.15,0,0.55);
  placeModel("painted_wooden_chair_01",-115.2,-7.15,0,0.55);
  placeModel("kenney-kitchenCoffeeMachine",-113.2,-10.45,0,0.42,{y:0.99});
  placeModel("kenney-toaster",-118.6,-10.45,0.3,0.36,{y:0.99});
  placeModel("kenney-kitchenFridgeLarge",-120.8,-10.4,0,1.15,{hide:[[-120.8,0.98,-10.45]]});
  placeModel("kenney-plantSmall2",-116,-6.2,0,0.32,{y:0.82});
  mug(g,-116.5,0.82,-6.0,0x2ea8a0);mug(g,-115.5,0.82,-6.45,0xffd166);
  /* --- sypialnia --- */
  placeModel("vintage_day_bed",-119,8.8,Math.PI/2,3.0,{hide:[[-119,0.28,8.8],[-119,0.58,8.8],
    [-119,0.66,8.35],[-119.45,0.72,10.05],[-118.55,0.72,10.05],[-119,0.85,10.35]]});
  placeModel("painted_wooden_cabinet",-120.6,4.6,0,1.9,{hide:[[-120.6,1.2,4.6]]});
  placeModel("side_table_01",-117.6,10.4,0,0.62,{hide:[[-117.6,0.3,10.4]]});
  placeModel("alarm_clock_01",-117.6,10.4,2.8,0.2,{y:0.62});
  placeModel("kenney-lampRoundTable",-117.35,10.55,0,0.34,{y:0.62});
  placeModel("kenney-books",-117.85,10.2,0.7,0.3,{y:0.62});
  placeModel("drawer_cabinet",-113.2,4.7,Math.PI,1.0);
  /* --- łazienka --- */
  placeModel("kenney-bathtub",-111,8.6,Math.PI/2,2.4,{hide:[[-111,0.31,8.6],[-111,0.58,8.6]]});
  placeModel("kenney-toilet",-115,10.15,Math.PI,0.62,{hide:[[-115,0.23,10.2]]});
  placeModel("kenney-bathroomSink",-111,4.2,0,0.85,{hide:[[-111,0.38,4.2]]});
  placeModel("ornate_mirror_01",-111,3.9,0,0.8,{y:1.25,shadow:false});
  placeModel("kenney-plantSmall3",-110.6,10.4,0,0.34);
  /* --- studio makijażu --- */
  placeModel("metal_office_desk",-116,-3.35,0,2.7,{hide:[[-116,0.78,-3.4],[-117.2,0.39,-3.4],[-114.8,0.39,-3.4]]});
  placeModel("kenney-chairDesk",-116,-2.45,Math.PI,0.68,{hide:[[-116,0.52,-2.5]]});
  placeModel("kenney-laptop",-116.8,-3.35,0.25,0.42,{y:0.8});
  placeModel("kenney-radio",-115.1,-3.4,-0.3,0.5,{y:0.8});
  placeModel("planter_pot_clay",-111,-3.6,0,0.5);
  /* listwy przypodłogowe w mieszkaniu */
  const skirt=MAT(0xf4ede2,0.7);
  box(g,23.8,0.11,0.04,skirt,-122,0.055,-10.86,{shadow:false});
  box(g,23.8,0.11,0.04,skirt,-122,0.055,10.86,{shadow:false});
  box(g,0.04,0.11,21.8,skirt,-133.86,0.055,0,{shadow:false});
  box(g,0.04,0.11,21.8,skirt,-110.14,0.055,0,{shadow:false});
  /* --- Artia --- */
  placeModel("metal_office_desk",-88,-3,0,3.5,{hide:[[-88,0.56,-3],[-88,1.16,-3]]});
  placeModel("kenney-computerScreen",-88.7,-3.15,0,0.62,{y:1.06});
  placeModel("kenney-computerKeyboard",-88.7,-2.8,0,0.5,{y:1.06});
  placeModel("kenney-chairDesk",-88,-3.95,0,0.68);
  placeModel("painted_wooden_bench",-88,7.5,0,2.5,{hide:[[-88,0.42,7.5]]});
  placeModel("kenney-benchCushion",-88,5.2,0,1.9);
  placeModel("potted_plant_02",-91,9.8,0.7,1.05);
  placeModel("potted_plant_02",-85.2,9.8,2.4,0.9);
  placeModel("wooden_bookshelf_worn",-91.4,-6,Math.PI/2,2.3);
  placeModel("kenney-bookcaseOpen",-65.2,8.6,-Math.PI/2,1.5);
  placeModel("kenney-speaker",-82.5,9.8,Math.PI,0.55,{y:0.98});
  placeModel("kenney-speaker",-71.5,9.8,Math.PI,0.55,{y:0.98});
  for(const lx of[-81,-77,-73])
    placeModel("modern_ceiling_lamp_01",lx,0,0,0.7,{y:2.68,shadow:false});
  placeModel("hanging_picture_frame_01",-88,10.82,Math.PI,0.9,{y:1.7,shadow:false});
  placeModel("wall_clock",-77,-10.82,0,0.55,{y:2.6,shadow:false});
  placeModel("kenney-trashcan",-84.8,-1.8,0,0.42);
  placeModel("kenney-coatRackStanding",-69.2,-9.8,0,0.65);
  /* --- miasto: latarnie, ławki, zieleń --- */
  for(const [lx,lz] of[[-26,5.2],[0,5.2],[26,5.2],[52,5.2],[-13,-5.2],[13,-5.2],[39,-5.2]])
    placeModel("street_lamp_01",lx,lz,lz>0?Math.PI:0,0.85);
  for(const [bx,bz,br] of[[-30,16,0],[-38,16,0],[50,14,0.6],[62,10,-0.6],[-14,14.5,0],[18,14.5,0]])
    placeModel("painted_wooden_bench",bx,bz,br,1.9);
  for(const [tx,tz,ts] of[[-36,28,5.2],[-28,30,4.4],[30,36,5.6],[40,26,4.8],[54,24,4.6],[-48,-14,5.0]])
    placeModel("kenney-tree_oak",tx,tz,tx*0.37,ts);
  for(const [tx,tz] of[[24,34],[46,32],[-44,26]])
    placeModel("kenney-tree_pineTallA_detailed",tx,tz,tz*0.21,3.6);
  for(let i=0;i<14;i++){
    const fx=-40+i*6.5,fz=i%2?12.6:-12.6;
    placeModel(i%3?"kenney-flower_redA":"kenney-flower_yellowA",fx,fz,i*0.8,0.55,{shadow:false});
    placeModel("kenney-plant_bushDetailed",fx+2.6,fz*1.04,i*1.3,1.15);
  }
  placeModel("planter_pot_clay",-16.5,12.8,0,0.85);
  placeModel("planter_pot_clay",-11.5,12.8,0,0.85);
  placeModel("kenney-rock_largeA",88,20,0.7,1.6);
  placeModel("kenney-rock_largeA",92,12,2.2,1.2);
}
/* środowisko PBR z nieba Poly Haven (CC0): odbicia na materiałach,
   natężenie podąża za porą dnia w setTimeWeather */
let envMats=null;
function initEnvironment(){
  new THREE.TextureLoader().load("assets/models/sky-env.webp",tex=>{
    tex.mapping=THREE.EquirectangularReflectionMapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    const pm=new THREE.PMREMGenerator(renderer);
    scene.environment=pm.fromEquirectangular(tex).texture;
    tex.dispose();pm.dispose();
  },undefined,err=>console.warn("[Nadia3D] sky env",err));
}

function buildApartment(g){
  floorPlane(g,24,22,texMat("wood-floor",7,6,0.62,woodTex),-122,0);
  rug(g,7,5,0xd8c8ee,-128,0); rug(g,4,3,0xf2d8e2,-119,7);
  floorPlane(g,12,7,texMat("bathroom-tile",5,3,0.32,tileTex),-116,-7.5,0.012);
  floorPlane(g,6,8,texMat("bathroom-tile",5,3,0.32,tileTex),-113,7,0.012);
  const H=3.2;
  wall(g,"z",-134,-11,11,H,WALL_HOME); wall(g,"z",-110,-11,11,H,WALL_HOME,[[-1,1]]);
  wall(g,"x",-11,-134,-110,H,WALL_HOME); wall(g,"x",11,-134,-110,H,WALL_ACCENT);
  wall(g,"z",-122,-11,11,H,WALL_HOME,[[-8.5,-7.5],[-0.5,0.5],[6,7]]);
  wall(g,"x",-4,-122,-110,H,WALL_HOME,[[-117,-116]]);
  wall(g,"x",3,-122,-110,H,WALL_HOME,[[-117,-116]]);
  wall(g,"z",-116,3,11,H,WALL_HOME,[[6,7]]);
  door(g,-110,-1,Math.PI/2); door(g,-122,-8.5,0); door(g,-122,-0.5,0);
  door(g,-122,6,0); door(g,-117,-4,Math.PI/2); door(g,-117,3,Math.PI/2); door(g,-116,6,0);
  /* okna (świecące tafle) */
  const winM=new THREE.MeshStandardMaterial({color:0xbfe3f5,emissive:0x9fd0ee,
    emissiveIntensity:0.55,roughness:0.2});
  for(const [x,z,ry] of[[-130,10.85,Math.PI],[-126,10.85,Math.PI],[-116,-10.85,0],[-113,10.85,Math.PI],[-133.85,-4,Math.PI/2]])
    plane(g,2.2,1.7,winM,x,1.8,z,{ry});
  /* salon */
  const sofaM=texMat("sofa-fabric",3,2,0.98,null,0xb9a3d9);
  box(g,3.2,0.55,1.15,sofaM,-128,0.42,-3.4,{collide:true});
  box(g,3.2,0.85,0.3,sofaM,-128,0.85,-3.95);
  box(g,0.35,0.75,1.15,sofaM,-129.75,0.62,-3.4);box(g,0.35,0.75,1.15,sofaM,-126.25,0.62,-3.4);
  box(g,0.7,0.16,0.7,MAT(0xffd166,1),-128.9,0.78,-3.5,{ry:0.4});
  box(g,0.7,0.16,0.7,MAT(0xff8fab,1),-127.1,0.78,-3.5,{ry:-0.3});
  box(g,2.6,1.5,0.08,MAT(0x101014,0.3),-128,1.55,3.2);
  plane(g,2.4,1.3,new THREE.MeshStandardMaterial({map:posterTex("assets/loc-home.webp"),
    emissive:0xffffff,emissiveMap:posterTex("assets/loc-home.webp"),emissiveIntensity:0.5}),
    -128,1.55,3.14,{ry:Math.PI});
  box(g,1.6,0.08,0.8,MAT(0x6b4a2e,0.7),-128,0.42,-1.2,{collide:true});
  plant(g,-133,9.8,1.2); plant(g,-123.2,10.2,0.9);
  box(g,0.5,2.1,2.6,MAT(0x8a6844,0.8),-133.6,1.05,5.5,{collide:true});
  for(let i=0;i<12;i++)box(g,0.34,0.3,0.09,MAT([0xd84a7a,0x4a7ad8,0xffd166,0x5ad88a][i%4],0.8),
    -133.55,0.5+(i/4|0)*0.55,4.6+(i%4)*0.55);
  poster(g,"assets/scene-nadia-studio.webp",1.5,2.0,-133.8,1.8,-7,Math.PI/2);
  for(let i=0;i<16;i++)box(g,0.3,0.42,0.07,MAT([0x7b2ff7,0xd84a7a,0x2ea8a0,0xe8b13a,0x2e5a9e][i%5],0.85),
    -133.5,1.15+(i/8|0)*0.55,4.35+(i%8)*0.32);
  plant(g,-110.9,-9.6,0.85); plant(g,-133.2,-9.8,1.0);
  cyl(g,0.24,0.28,0.1,MAT(0xff8fab,0.7),-124.5,0.05,8.6); /* miska kota */
  interact(-128,-2.2,2.2,"usiądź na kanapie",()=>sitAt(-128,-3.3,0,"relax"));
  interact(-124.5,8.6,1.8,"kot Puszek",()=>N().doHotspot("cat"));
  interact(-110.6,0,1.7,"wyjdź na osiedle",()=>N().travel("estate","walk"));
  interact(-126.4,-3.2,1.6,"naładuj telefon 🔌",()=>window.PHONE&&window.PHONE.charge());
  /* kuchnia */
  const cab=MAT(0x3e5a6b,0.7),top=MAT(0xe8e2d6,0.4);
  box(g,9,0.92,0.75,cab,-116,0.46,-10.5,{collide:true});
  box(g,9.1,0.06,0.85,texMat("marble",4,1,0.25),-116,0.95,-10.5);
  box(g,1.1,1.95,0.8,MAT(0xd8dde2,0.35,0.4),-120.8,0.98,-10.45,{collide:true});
  box(g,1.0,0.05,0.7,MAT(0x222228,0.4),-114,0.99,-10.5);
  for(const dx of[-0.24,0.24])for(const dz of[-0.16,0.16])
    cyl(g,0.11,0.11,0.02,MAT(0x444450,0.5),-114+dx,1.02,-10.5+dz);
  cyl(g,0.09,0.11,0.24,MAT(0xc0c6cc,0.3,0.7),-112.2,1.1,-10.5); /* czajnik */
  tableSet(g,-116,-6.2,false);
  interact(-114,-9.4,1.9,"gotuj śniadanie",()=>N().doHotspot("cook"));
  interact(-112.2,-9.4,1.7,"zrób kawę",()=>N().doHotspot("coffee"));
  interact(-120.8,-9.2,1.7,"lodówka",()=>N().doHotspot("fridge"));
  /* sypialnia */
  box(g,2.0,0.45,3.0,MAT(0x8a6844,0.8),-119,0.28,8.8,{collide:true});
  box(g,1.9,0.28,2.9,MAT(0xf6eef5,1),-119,0.58,8.8);
  box(g,1.9,0.16,1.9,MAT(0xc98bb5,1),-119,0.66,8.35);
  box(g,0.75,0.16,0.5,MAT(0xffffff,1),-119.45,0.72,10.05);
  box(g,0.75,0.16,0.5,MAT(0xffffff,1),-118.55,0.72,10.05);
  box(g,2.0,1.1,0.14,MAT(0x6b4a2e,0.8),-119,0.85,10.35);
  box(g,2.6,2.4,0.7,MAT(0xa87f56,0.8),-120.6,1.2,4.6,{collide:true}); /* szafa */
  box(g,0.55,0.6,0.45,MAT(0x8a6844,0.8),-117.6,0.3,10.4,{collide:true});
  lampPost(g,-117.6,10.4,false); lampGlows.pop();
  sph(g,0.14,new THREE.MeshStandardMaterial({color:0xffe9c4,emissive:0xffca7a,emissiveIntensity:0.7}),
    -117.6,1.05,10.4);
  poster(g,"assets/nadia.webp",1.1,1.6,-121.85,1.8,9.5,Math.PI/2);
  interact(-119,6.6,2.0,"śpij (nowy dzień)",()=>sleepAt());
  interact(-120.6,5.6,1.9,"garderoba",()=>N().openWardrobe());
  /* łazienka */
  box(g,1.0,0.62,2.4,MAT(0xf4f8fa,0.35),-111,0.31,8.6,{collide:true});
  box(g,0.84,0.1,2.2,MAT(0x9fd4e8,0.15),-111,0.58,8.6);
  box(g,1.5,2.3,0.06,new THREE.MeshStandardMaterial({color:0xbfe3f5,transparent:true,
    opacity:0.32,roughness:0.1}),-114.6,1.15,4.2);
  cyl(g,0.16,0.16,0.04,MAT(0xc0c6cc,0.3,0.7),-114.6,2.25,3.7);
  box(g,0.55,0.75,0.6,MAT(0xf4f8fa,0.4),-111,0.38,4.2,{collide:true});
  plane(g,0.9,1.1,new THREE.MeshStandardMaterial({color:0xd6ecf5,metalness:0.9,roughness:0.08}),
    -111,1.7,3.86,{ry:0});
  cyl(g,0.24,0.19,0.45,MAT(0xf4f8fa,0.4),-115,0.23,10.2,{collide:true});
  interact(-114.6,5.2,1.8,"prysznic",()=>N().doHotspot("shower"));
  interact(-111.8,8.6,1.9,"kąpiel relaks",()=>N().doHotspot("bath"));
  /* studio makijażu */
  box(g,2.6,0.08,0.8,MAT(0xf2e6f0,0.5),-116,0.78,-3.4,{collide:true});
  box(g,0.12,0.78,0.7,MAT(0xd9c6e8,0.7),-117.2,0.39,-3.4);
  box(g,0.12,0.78,0.7,MAT(0xd9c6e8,0.7),-114.8,0.39,-3.4);
  plane(g,1.7,1.35,new THREE.MeshStandardMaterial({color:0xe8f4fa,metalness:0.85,roughness:0.06}),
    -116,1.75,-3.82);
  for(let i=0;i<8;i++){
    const bx=-116.95+(i%4)*0.63,by=i<4?2.52:0.98;
    sph(g,0.045,new THREE.MeshStandardMaterial({color:0xfff3cf,emissive:0xffd98a,emissiveIntensity:1.4}),
      bx,by,-3.78);
  }
  for(let i=0;i<9;i++)cyl(g,0.035,0.035,0.14+((i*37)%10)/60,
    MAT([0xd84a7a,0x7b2ff7,0xffd166,0x222228][i%4],0.4),-117+i*0.25,0.9,-3.25);
  cyl(g,0.3,0.3,0.09,MAT(0xff8fab,0.9),-116,0.52,-2.5,{collide:true});
  poster(g,"assets/outfit-pink.webp",1.0,1.5,-110.2,1.8,-1, -Math.PI/2);
  poster(g,"assets/outfit-red.webp",1.0,1.5,-110.2,1.8,1.6,-Math.PI/2);
  interact(-116,-2.2,1.9,"makijaż / looki",()=>N().doHotspot("makeup"));
  const vanityLight=new THREE.PointLight(0xffd9ec,14,9,1.8);
  vanityLight.position.set(-116,2.2,-2.6);g.add(vanityLight);
  const homeLight=new THREE.PointLight(0xffe2b8,20,20,1.7);
  homeLight.position.set(-126,2.9,0);g.add(homeLight);
  /* bałagan 3D */
  const messDefs=[
    ["cloth",-130,1.5,0xd84a7a],["cloth",-126.5,4.5,0x4a7ad8],["plate",-128,-0.6,0xf2f2f2],
    ["box",-124,7.5,0xb58a5a],["shoes",-111.5,1.8,0x222228],["bottle",-127.5,-5.6,0x5ad88a],
    ["cloth",-119.5,5.8,0xffd166],["plate",-115.4,-5.2,0xf2f2f2],["box",-131.5,8,0x9a7a52],
    ["cloth",-116.8,1.6,0x7b2ff7],["shoes",-121,9.6,0xffffff],["bottle",-113.2,5.4,0xff8fab]];
  for(const [kind,x,z,color] of messDefs){
    const m=new THREE.Group();m.position.set(x,0,z);
    if(kind==="cloth"){sph(m,0.30,MAT(color,1),0,0.10,0,{sy:0.38});
      sph(m,0.20,MAT(color,1),0.22,0.08,0.14,{sy:0.4});}
    else if(kind==="plate"){cyl(m,0.17,0.12,0.035,MAT(color,0.4),0,0.03,0);
      cyl(m,0.15,0.11,0.035,MAT(0xe8e8ec,0.4),0.1,0.07,0.08);}
    else if(kind==="box"){box(m,0.52,0.4,0.52,MAT(color,0.95),0,0.2,0,{ry:0.4});
      box(m,0.54,0.05,0.2,MAT(0x8a6a44,0.95),0,0.42,0,{ry:0.4});}
    else if(kind==="shoes"){box(m,0.11,0.09,0.28,MAT(color,0.7),-0.1,0.05,0,{ry:0.5});
      box(m,0.11,0.09,0.28,MAT(color,0.7),0.14,0.05,0.1,{ry:-0.9});}
    else{cyl(m,0.05,0.05,0.24,MAT(color,0.4),0,0.06,0,{rz:Math.PI/2});}
    m.userData.noCull=true;m.traverse(n=>n.userData.noCull=true);
    g.add(m);messItems.push(m);
  }
  /* popychane pudełka */
  addProp(g,-125.5,6.5,0.30,0.25,0xb58a5a,"box");
  addProp(g,-129.5,-7,0.26,0.25,0x9a7a52,"box");
  addProp(g,-123.2,1.8,0.09,0.18,0xff8fab,"cup");
  addProp(g,-127.2,5.2,0.22,0.68,0x4a7ad8,"ball");
}
function addProp(g,x,z,r,bounce,color,kind){
  let mesh;
  if(kind==="ball"){mesh=sph(g,r,MAT(color,0.55),x,r,z);
    const stripe=new THREE.Mesh(new THREE.TorusGeometry(r*0.99,r*0.16,8,24),MAT(0xffffff,0.6));
    mesh.add(stripe);}
  else if(kind==="cup"){mesh=new THREE.Group();
    const cup=cyl(mesh,r*0.85,r*0.65,r*1.7,MAT(color,0.35),0,0,0);
    cup.position.y=0;mesh.position.set(x,r,z);g.add(mesh);}
  else mesh=box(g,r*2,r*2,r*2,MAT(color,0.95),x,r,z);
  const p={mesh,x,y:r,z,vx:0,vy:0,vz:0,r,bounce,spin:0,kind};
  if(p.mesh){p.mesh.userData.noCull=true;p.mesh.traverse(n=>n.userData.noCull=true);}
  props.push(p);return p;
}

function buildArtia(g){
  floorPlane(g,28,22,texMat("dance-parquet",9,7,0.38,parkietTex),-78,0);
  floorPlane(g,8,22,texMat("bathroom-tile",5,3,0.32,tileTex),-88,0,0.012);
  const H=3.6,W=MAT(0x2a2038,0.95),W2=MAT(0x3d2c52,0.95);
  wall(g,"z",-92,-11,11,H,W2); wall(g,"z",-64,-11,11,H,W2,[[-1,1]]);
  wall(g,"x",-11,-92,-64,H,W); wall(g,"x",11,-92,-64,H,W);
  wall(g,"z",-84,-11,11,H,W2,[[-1,1]]); wall(g,"z",-70,-11,11,H,W2,[[-1,1]]);
  door(g,-84,-1,0,0x3d2c52); door(g,-70,-1,0,0x3d2c52); door(g,-64,-1,Math.PI/2,0x3d2c52);
  /* sala: lustra, drążek, neon */
  const mirrorM=new THREE.MeshStandardMaterial({color:0xcfe6f2,metalness:0.92,roughness:0.07});
  for(let i=0;i<4;i++)plane(g,3.1,2.3,mirrorM,-81.5+i*3.3,1.55,-10.82);
  cyl(g,0.028,0.028,13,MAT(0xc9a86a,0.4,0.6),-77,1.05,-10.35,{rz:Math.PI/2});
  const neon=plane(g,7.5,2.35,new THREE.MeshBasicMaterial({map:neonTex()}),-77,2.1,10.8,{ry:Math.PI});
  neonLight=new THREE.PointLight(0xff4fa3,26,20,1.7);
  neonLight.position.set(-77,2.3,8.6);g.add(neonLight);
  const hallLight=new THREE.PointLight(0xfff0dd,30,26,1.6);
  hallLight.position.set(-77,3.3,0);g.add(hallLight);
  poster(g,"assets/scene-nadia-studio.webp",2.2,3.0,-83.8,1.8,6,Math.PI/2);
  poster(g,"assets/loc-artia.webp",2.6,1.7,-83.8,1.8,-6,Math.PI/2);
  for(const sx of[-82.5,-71.5]){
    box(g,0.55,0.95,0.5,MAT(0x16161c,0.6),sx,0.48,9.8,{collide:true});
    cyl(g,0.19,0.19,0.06,MAT(0x2c2c34,0.6),sx,0.62,9.52,{rx:Math.PI/2});
    cyl(g,0.10,0.10,0.06,MAT(0x3c3c46,0.6),sx,0.95,9.52,{rx:Math.PI/2});
  }
  for(let i=0;i<5;i++)box(g,1.8,0.07,0.65,MAT([0xff4fa3,0x7b2ff7,0x2ea8a0,0xffd166,0x4a7ad8][i],0.9),
    -81+i*2.1,0.04,7.6);
  addProp(g,-74,4.5,0.30,0.72,0xff4fa3,"ball");
  interact(-77,-1,2.6,"prowadź zajęcia hip-hop",()=>N().doHotspot("class"));
  interact(-74,3,2.2,"próba do pokazu",()=>N().doHotspot("rehearsal"));
  interact(-77,-8.8,2.2,"trenuj przed lustrem",()=>N().doHotspot("dance"));
  /* recepcja */
  box(g,3.6,1.12,0.9,texMat("marble",2,1,0.3),-88,0.56,-3,{collide:true});
  box(g,3.7,0.07,1.0,MAT(0x7b2ff7,0.5),-88,1.16,-3);
  plane(g,3.4,1.05,new THREE.MeshBasicMaterial({map:neonTex()}),-88,2.5,-10.8);
  poster(g,"assets/loc-artia-reception.webp",2.4,1.6,-91.8,1.8,4,Math.PI/2);
  plant(g,-91,9.8,1.1); plant(g,-85.2,9.8,0.9);
  box(g,2.4,0.5,0.9,MAT(0xff8fab,0.95),-88,0.42,7.5,{collide:true});
  interact(-88,-1.4,2.0,"grafik i sprawy",()=>N().doHotspot("schedule"));
  interact(-86.6,-3,1.8,"odbierz wypłatę",()=>N().doHotspot("pay"));
  /* szatnia */
  for(let i=0;i<6;i++){
    box(g,0.85,2.0,0.5,MAT(i%2?0x7b2ff7:0xff4fa3,0.6),-68.2,1.0,-8.5+i*1.05,{collide:true});
    box(g,0.06,0.3,0.06,MAT(0xd8d8e2,0.4,0.7),-67.75,1.1,-8.5+i*1.05);
  }
  box(g,0.55,0.45,4.5,MAT(0x8a6844,0.8),-66.4,0.28,-5.5,{collide:true});
  box(g,0.55,0.45,4.5,MAT(0x8a6844,0.8),-66.4,0.28,5.5,{collide:true});
  poster(g,"assets/outfit-stage.webp",1.1,1.6,-69.8,1.8,6,Math.PI/2);
  interact(-67,-3,2.0,"przebierz się",()=>N().doHotspot("change"));
  interact(-64.6,0,1.7,"wyjdź na centrum",()=>N().travel("street","walk"));
}

function buildCity(g){
  floorPlane(g,340,170,texMat("grass",60,32,1,grassTex),10,0,-0.05);
  floorPlane(g,124,104,texMat("concrete-paving",42,36,0.94,paveTex),2,0,-0.02);
  /* v8.5: ulice poszerzone pod ruch kołowy — pasy aut z/x=±5,
     tory tramwajowe w środku (z=±2.1), chodniki od ±6.4 */
  const asphalt=texMat("asphalt",36,4,0.96,()=>paveTex(),0xbfc3c9);
  box(g,122,0.04,12.8,asphalt,1,0.0,0,{shadow:false});
  box(g,12.8,0.04,102,texMat("asphalt",4,36,0.96,()=>paveTex(),0xbfc3c9),0,0.0,0,{shadow:false});
  const lineM=MAT(0xf2f2f2,0.8);
  for(let x=-56;x<60;x+=4)if(Math.abs(x)>8)box(g,2,0.05,0.22,lineM,x,0.01,0,{shadow:false});
  for(let z=-48;z<50;z+=4)if(Math.abs(z)>8)box(g,0.22,0.05,2,lineM,0,0.01,z,{shadow:false});
  /* linie oddzielające pas aut od torowiska i krawędzie jezdni —
     z przerwą na skrzyżowaniu (bez białej siatki w środku) */
  for(const s of[-1,1])for(const e of[-1,1]){
    box(g,52,0.05,0.16,lineM,e*34,0.01,s*3.85,{shadow:false});
    box(g,0.16,0.05,42,lineM,s*3.85,0.01,e*29,{shadow:false});
    box(g,52,0.06,0.3,MAT(0x9aa0a8,0.9),e*34,0.02,s*6.55,{shadow:false});
    box(g,0.3,0.06,42,MAT(0x9aa0a8,0.9),s*6.55,0.02,e*29,{shadow:false});
  }
  /* przejścia dla pieszych (zebra): skrzyżowanie + zebry przy x=±29, z=±30 */
  const zebraTex=canvasTex("zebra",256,32,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle="rgba(245,245,245,0.9)";
    for(let i=0;i<12;i++)c.fillRect(3+i*21,2,11,h-4);});
  zebraTex.wrapS=zebraTex.wrapT=THREE.ClampToEdgeWrapping;
  const zebraMat=new THREE.MeshStandardMaterial({map:zebraTex,transparent:true,roughness:0.85,
    polygonOffset:true,polygonOffsetFactor:-1});
  const zebra=(cx,cz,alongX)=>{
    /* pasy w poprzek kierunku chodzenia; rozmiar: szerokość jezdni x 2.6 */
    const m=plane(g,12.4,2.6,zebraMat,cx,0.03,cz,
      {rx:-Math.PI/2,rz:alongX?0:Math.PI/2});
    m.castShadow=false;m.receiveShadow=true;};
  for(const s of[-1,1]){
    zebra(s*7.4,0,false);   /* przez ulicę poziomą przy skrzyżowaniu */
    zebra(0,s*7.4,true);    /* przez ulicę pionową przy skrzyżowaniu */
    zebra(s*29,0,false);    /* zebra niesygnalizowana EW */
    zebra(0,s*30,true);     /* zebra niesygnalizowana NS */
    /* linie zatrzymania przed przejściami przy skrzyżowaniu */
    box(g,0.45,0.055,2.2,lineM,-8.8,0.015,5,{shadow:false});
    box(g,0.45,0.055,2.2,lineM,8.8,0.015,-5,{shadow:false});
    box(g,2.2,0.055,0.45,lineM,5,0.015,8.8,{shadow:false});
    box(g,2.2,0.055,0.45,lineM,-5,0.015,-8.8,{shadow:false});
  }
  /* tory tramwajowe */
  for(const dz of[-2.1,2.1])for(const off of[-0.72,0.72])
    box(g,116,0.06,0.09,MAT(0x9aa2ac,0.35,0.8),0,0.02,dz+off,{shadow:false});
  /* Wisła + bulwary + most + plaża */
  water=plane(g,18,150,new THREE.MeshStandardMaterial({map:photoTex("water",3,26),
    color:0x9fc8e8,roughness:0.08,metalness:0.55,transparent:true,opacity:0.94,
    emissive:0x16384e,emissiveIntensity:0.35}),71,-0.18,0,{rx:-Math.PI/2});
  box(g,2.2,0.7,150,MAT(0x8a9098,0.9),61.2,0.1,0,{collide:false});
  box(g,2.2,0.7,150,MAT(0x8a9098,0.9),80.8,0.1,0);
  floorPlane(g,7,110,texMat("concrete-paving",3,40,0.9,paveTex),57,0,0.01);
  for(let z=-48;z<=48;z+=8){
    if(Math.abs(z)>6)lampPost(g,59.6,z,z%24===0);
    box(g,0.12,1.0,0.12,MAT(0x3a4048,0.5,0.6),60.4,0.5,z+2);
  }
  box(g,0.07,0.07,104,MAT(0x9aa2ac,0.4,0.7),60.4,1.0,0);
  for(const bz of[-26,-12,12,26,38]){
    box(g,2.2,0.12,0.6,MAT(0x8a6844,0.85),56.5,0.5,bz,{collide:true});
    box(g,2.2,0.5,0.1,MAT(0x8a6844,0.85),55.6,0.85,bz);
  }
  /* most: pokład łukowy + barierki + pylony */
  const deckM=MAT(0x6a7078,0.8);
  for(let i=0;i<14;i++){
    const x0=58+i*(26/14),x1=58+(i+1)*(26/14),xm=(x0+x1)/2;
    const y0=groundY(x0,0),y1=groundY(x1,0);
    const seg=box(g,26/14+0.06,0.28,6.4,deckM,xm,(y0+y1)/2-0.14,0);
    seg.rotation.z=Math.atan2(y1-y0,x1-x0);
    for(const s of[-1,1]){
      const rail=box(g,26/14+0.06,0.09,0.09,MAT(0xd84a7a,0.5,0.4),xm,(y0+y1)/2+1.05,s*3.1);
      rail.rotation.z=seg.rotation.z;
      box(g,0.09,1.05,0.09,MAT(0x9aa2ac,0.4,0.7),x0,y0+0.52,s*3.1);
    }
  }
  for(const px of[64,78])for(const pz of[-2.6,2.6])
    cyl(g,0.55,0.7,3.4,MAT(0x8a9098,0.9),px,-0.6,pz);
  for(const s of[-1,1])addCollider(71,s*3.45,27,0.5);
  floorPlane(g,26,120,MAT(0xe3cf9e,1),94,0,0.0);
  for(const [ux,uz] of[[90,10],[95,22],[89,28],[97,4]]){
    cyl(g,0.03,0.03,2.1,MAT(0x888e96,0.5),ux,1.05,uz);
    const u=new THREE.Mesh(new THREE.ConeGeometry(1.6,0.55,10),
      MAT([0xffd166,0xff4fa3,0x2ea8a0,0xff8c42][(ux+uz)%4],0.85));
    u.position.set(ux,2.2,uz);u.castShadow=true;g.add(u);
    box(g,1.8,0.05,0.9,MAT(0xf2f2f2,1),ux+1.2,0.04,uz+0.6,{ry:0.5});
  }
  interact(56,18,3,"spacer po bulwarach",()=>N().doHotspot("walk"));
  interact(90,16,3,"opalanie / relaks",()=>N().doHotspot("walk"));
  /* park + Łazienki */
  floorPlane(g,30,30,texMat("grass",14,14,1,grassTex),-34,28,0.005);
  floorPlane(g,30,26,texMat("grass",14,12,1,grassTex),34,34,0.005);
  floorPlane(g,3,28,MAT(0xd8cbb2,1),-34,28,0.02);
  floorPlane(g,28,3,MAT(0xd8cbb2,1),-34,28,0.02);
  cyl(g,2.6,2.9,0.55,MAT(0xb9c2ca,0.8),-34,0.28,28,{collide:true});
  cyl(g,2.3,2.3,0.1,MAT(0x5aa8c8,0.15),-34,0.52,28);
  cyl(g,0.16,0.3,1.5,MAT(0xb9c2ca,0.8),-34,1.1,28);
  sph(g,0.4,MAT(0xb9c2ca,0.8),-34,2.0,28);
  addProp(g,-29,22,0.34,0.78,0x2ea8a0,"ball");
  /* pałac na wodzie */
  const pal=new THREE.Group();pal.position.set(34,0,44);g.add(pal);
  box(pal,16,5.5,6,MAT(0xf3ead8,0.9),0,2.75,0,{collide:false});
  addCollider(34,44,16,6);
  box(pal,17,0.5,7,MAT(0x7a8a7a,0.9),0,5.75,0);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(6.5,2.4,4),MAT(0x5a7a68,0.9));
  roof.position.y=7.2;roof.rotation.y=Math.PI/4;roof.scale.set(1.5,1,0.62);
  roof.castShadow=true;pal.add(roof);
  for(let i=0;i<7;i++)cyl(pal,0.24,0.24,4.4,MAT(0xffffff,0.85),-6.6+i*2.2,2.2,-3.6);
  box(pal,15,0.4,1.2,MAT(0xe8dcc4,0.9),0,4.6,-3.6);
  const pond=cyl(g,6.5,6.5,0.08,MAT(0x4a90b8,0.15),34,0.03,35.5);
  pond.scale.z=0.55;addCollider(34,35.5,11,5);
  /* paw */
  const peacock=new THREE.Group();peacock.position.set(27,0,31);g.add(peacock);
  sph(peacock,0.22,MAT(0x1450a0,0.6),0,0.42,0,{sz:1.35});
  capsule(peacock,0.05,0.3,MAT(0x1a6ac8,0.6),0,0.72,0.26,{rx:0.3});
  sph(peacock,0.085,MAT(0x1a6ac8,0.6),0,0.94,0.33);
  for(let i=-2;i<=2;i++){
    const f=box(peacock,0.16,1.05,0.03,MAT(0x1a8a6a,0.7),i*0.17,0.75,-0.42,{rz:i*0.24,rx:-0.35});
    sph(peacock,0.07,MAT(0x2ea8d8,0.6),i*0.30,1.28,-0.58);
  }
  interact(34,30,3,"spacer po Łazienkach",()=>N().doHotspot("walk"));
  interact(-34,24,3,"spacer po parku",()=>N().doHotspot("walk"));

  /* budynki tematyczne */
  building(g,-14,17,12,8,9,"#c9a189","KAWA ☕","#3a2418",-1);
  for(const [tx,tz] of[[-17,10.5],[-14,10.5],[-11,10.5],[-15.5,7.8],[-12.5,7.8]])
    tableSet(g,tx,tz,true);
  poster(g,"assets/loc-cafe.webp",3.2,2.1,-18.5,2.2,12.9,Math.PI);
  interact(-14,8.6,2.6,"kawa (14 zł)",()=>N().doHotspot("cafeCoffee"));
  interact(-11,8.6,2.2,"ciasto (18 zł)",()=>N().doHotspot("cake"));
  building(g,18,17,12,8,10,"#a87f6b","RESTAURACJA","#2a1408",-1);
  for(const [tx,tz] of[[15,10.5],[18,10.5],[21,10.5]])tableSet(g,tx,tz,true);
  interact(18,8.8,2.6,"obiad (55 zł)",()=>N().doHotspot("dinner"));
  building(g,-14,-17,12,8,8,"#d9b8c9","BLASK 💄","#4a1030",1);
  poster(g,"assets/loc-shop.webp",3.2,2.1,-18.5,2.2,-12.9,0);
  interact(-14,-8.8,2.6,"zakupy kosmetyczne",()=>N().openShop());
  building(g,24,-19,18,10,13,"#8fa8c8","GALERIA","#14243e",1);
  interact(24,-8.8,2.8,"galeria / przymierzalnia",()=>N().openWardrobe());
  building(g,10,-17,11,8,9,"#5a4a7a","KINO 🎬","#1c1030",1);
  poster(g,"assets/loc-cinema.webp",2.6,3.4,6.8,2.4,-12.9,0);
  interact(10,-8.8,2.6,"film (28 zł)",()=>N().doHotspot("film"));
  building(g,-24,-17,11,8,8,"#7a9a8a","SIŁOWNIA","#0e2a1e",1);
  interact(-24,-8.8,2.6,"trening",()=>N().doHotspot("gym"));
  /* teatr + scena */
  building(g,38,21,16,9,12,"#d8cbb2","TEATR 🎭","#3a2a10",-1);
  box(g,10,0.55,5,MAT(0x8a6844,0.8),38,0.27,11);
  for(const cx of[33.6,42.4])cyl(g,0.28,0.28,5.2,MAT(0xf3ead8,0.9),cx,2.6,8.8,{collide:true});
  box(g,10.4,0.5,0.6,MAT(0xc8102e,0.85),38,5.4,8.8);
  for(let i=0;i<6;i++)box(g,0.85,4.6,0.12,MAT(0xa81224,0.95),33.9+i*1.65,2.85,13.4);
  interact(38,10.5,3.2,"próba na scenie",()=>N().doHotspot("rehearsal"));
  /* stare miasto: kolorowe kamienice */
  const oldCols=["#e8b4a0","#f2d492","#a8c8a2","#e8a2b8","#9ab8d8","#f0e0c0","#d89878"];
  oldCols.forEach((c,i)=>{
    building(g,-21+i*5.2,-36,5,7,8+(i%3)*2.2,c,null,"#000",1);
    box(g,5.1,1.1,0.25,texMat("brick",3,1,0.95),-21+i*5.2,0.55,-32.4);
  });
  poster(g,"assets/loc-oldtown.webp",3.4,2.2,-6,2.2,-32.4,0);
  interact(-6,-27,3,"spacer po starym mieście",()=>N().doHotspot("walk"));
  /* osiedle */
  building(g,-46,-36,16,9,17,"#b8bcc2",null,"#000",1);
  building(g,-46,-12,16,9,14,"#c4b8a8",null,"#000",-1);
  building(g,-30,-36,12,9,12,"#aebfc9",null,"#000",1);
  poster(g,"assets/loc-estate.webp",3.2,2.1,-46,2.2,-16.4,Math.PI);
  /* dworzec */
  building(g,46,-32,18,9,10,"#9ab0c0","DWORZEC 🚆","#10202e",1);
  box(g,20,0.3,7,MAT(0x5a646e,0.8),46,4.4,-24.5);
  for(const cx of[38,43,49,54])cyl(g,0.16,0.16,4.4,MAT(0x707880,0.5,0.6),cx,2.2,-22,{collide:true});
  /* pociąg */
  const trainM=MAT(0x2e6f9e,0.4,0.35);
  box(g,22,3.0,3.0,trainM,46,1.9,-27.5,{collide:true});
  box(g,22.2,0.5,3.1,MAT(0xe8b13a,0.5),46,0.75,-27.5);
  for(let i=0;i<9;i++)plane(g,1.5,1.0,new THREE.MeshStandardMaterial(
    {color:0xbfe3f5,emissive:0x8fc8e8,emissiveIntensity:0.5,roughness:0.2}),
    37+i*2.25,2.4,-25.95);
  interact(46,-21,3,"pociągi / Paryż",()=>N().say([["nadia","paryż... 2500 zł i jadę. odłożone: "+N().S.paris+" zł"]]));
  /* wejście do metra */
  box(g,4.6,0.5,3.4,MAT(0x4a5058,0.9),14,0.25,20,{collide:true});
  box(g,4.6,2.6,0.3,MAT(0x8a2a3a,0.7),14,1.3,21.8,{collide:true});
  plane(g,1.5,1.5,new THREE.MeshStandardMaterial({map:signTex("M","#c8102e","#ffffff"),
    emissive:0xffffff,emissiveMap:signTex("M","#c8102e","#ffffff"),emissiveIntensity:0.4}),
    14,3.1,21.6,{ry:Math.PI});
  cyl(g,0.07,0.07,3.4,MAT(0x3a4048,0.5,0.6),14,1.7,21.9,{collide:true});
  interact(14,17.6,2.4,"zejdź do metra",()=>N().travel("metro","walk"));
  /* biurowiec (fasada) + wejście do recepcji */
  building(g,48,18,13,10,26,"#7a94b0","BIUROWIEC","#16222e",-1);
  interact(48,11.6,2.6,"recepcja ochrony (Piotrek)",()=>N().travel("office","walk"));
  /* budynki wypełniające */
  const fill=[[-36,12,10,8,12,"#c2a68e"],[-36,-24,9,8,10,"#a8b8a2"],[30,34,11,9,14,"#b8a2c2"],
    [-8,20,10,8,11,"#cbb59a"],[8,26,9,8,9,"#a2b8c8"],[-22,36,10,8,13,"#c8a2a2"],
    [52,-14,10,9,16,"#94a8bc"],[-52,16,10,9,11,"#bcae94"],[20,-34,11,9,12,"#aebfc9"],
    [-52,-30,9,9,15,"#b8bcc2"],[34,-34,10,9,11,"#c2b49a"],[-8,-20,8,7,9,"#d0bfa8"]];
  for(const [x,z,w,d,h,c] of fill)building(g,x,z,w,d,h,c,null,"#000",z>0?-1:1);
  /* latarnie wzdłuż ulic */
  for(let x=-52;x<=56;x+=13){lampPost(g,x,7.0,x%26===0);lampPost(g,x,-7.0,false);}
  for(let z=-44;z<=44;z+=13){if(Math.abs(z)>9){lampPost(g,7.0,z,false);lampPost(g,-7.0,z,z%26===0);}}
  /* drzewa — instancing */
  const treePos=[];
  const treeZones=[[-46,-20,14,42,26],[22,46,22,46,20],[52,60,-46,46,16],[-56,-8,6,10,8],
    [-56,56,-12,-7.6,10],[84,102,-30,40,10],[-20,20,42,48,8]];
  for(const [x0,x1,z0,z1,n] of treeZones)
    for(let i=0;i<n;i++)treePos.push([x0+Math.random()*(x1-x0),z0+Math.random()*(z1-z0),
      0.85+Math.random()*0.6]);
  const trunkI=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13,0.2,1.9,8),
    texMat("bark",1,2,0.98),treePos.length);
  const canopyI=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.35,2),
    texMat("leaves",2,2,0.95),treePos.length);
  const canopy2I=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.95,2),
    texMat("leaves",2,2,0.95,null,0xd8ecc8),treePos.length);
  const dummy=new THREE.Object3D(),col=new THREE.Color();
  treePos.forEach(([x,z,s],i)=>{
    dummy.position.set(x,0.95*s,z);dummy.scale.setScalar(s);dummy.rotation.y=i;
    dummy.updateMatrix();trunkI.setMatrixAt(i,dummy.matrix);
    dummy.position.y=(1.9+1.0)*s;dummy.updateMatrix();canopyI.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x+0.55*s,(1.9+1.55)*s,z+0.3*s);dummy.updateMatrix();
    canopy2I.setMatrixAt(i,dummy.matrix);
    canopyI.setColorAt(i,col.setHSL(0.29+Math.random()*0.05,0.5,0.3+Math.random()*0.14));
    addCollider(x,z,0.55,0.55);
  });
  trunkI.castShadow=canopyI.castShadow=canopy2I.castShadow=true;
  g.add(trunkI);g.add(canopyI);g.add(canopy2I);
  /* detale: znaki uliczne, donice, ławki przy kawiarniach */
  for(const [sx,sz,txt] of[[7,7,"CENTRUM"],[-7,-7,"ARTIA →"],[7,-14,"BULWARY →"],
      [-14,7,"← STARE MIASTO"],[52,8,"WISŁA"],[-28,20,"PARK"]]){
    cyl(g,0.04,0.04,2.6,MAT(0x3a4048,0.5,0.6),sx,1.3,sz,{collide:true});
    plane(g,1.9,0.42,new THREE.MeshStandardMaterial({map:signTex(txt,"#1d3a5f","#ffffff"),
      emissive:0xffffff,emissiveMap:signTex(txt,"#1d3a5f","#ffffff"),emissiveIntensity:0.18}),
      sx,2.45,sz,{ry:Math.atan2(sx,sz)});
  }
  for(const [px,pz] of[[-19,9],[-9,9],[12,9],[20,-9],[-19,-9],[30,6],[-30,-6],[54,16],[54,-16]])
    plant(g,px,pz,1.05);
  for(const [bx,bz,ry] of[[-24,8,0],[24,8,0],[-8,24,1.57],[16,-24,1.57],[54,30,1.57]]){
    box(g,2.2,0.12,0.6,texMat("wood-floor",2,1,0.8,woodTex),bx,0.5,bz,{ry,collide:true});
    box(g,2.2,0.5,0.1,texMat("wood-floor",2,1,0.8,woodTex),bx-Math.sin(ry)*0.28,0.85,bz-Math.cos(ry)*0.28,{ry});
  }
  /* v8.5: dwa tramwaje (oba kierunki), przystanki, sygnalizacja */
  buildTrams(g);
  buildTrafficLights(g);
  buildTramStops(g);
  buildVehicles(g);
}

/* ---------- v8.5: RUCH ULICZNY, SYGNALIZACJA, TRAMWAJE ----------
   Logika czysta w sim-core.js (lightStateAt/spawnVehicle/stepVehicle/
   stepTram); tu tylko modele proceduralne (bez zewnętrznych zasobów —
   zero problemów licencyjnych) i synchronizacja z sceną.
   Gęstość wg jakości i pory dnia, ukrywanie odległych pojazdów. */
const vehicleLightMats=[]; /* reflektory/tylne: natężenie wg nocy */
let trafficT=0,trafficLightState=lightStateAt(0);
const vehicles=[];let vehicleTarget=7,vehicleDensityT=0;
const trams=[];
function buildTramMesh(dir){
  const tram=new THREE.Group();
  const tramBody=MAT(0xd83a2e,0.45,0.3);
  box(tram,11,2.7,2.5,tramBody,0,1.85,0);
  box(tram,11.1,0.6,2.55,MAT(0xf2f2f2,0.5),0,0.85,0);
  box(tram,10.6,0.35,2.3,MAT(0x3a3f47,0.7),0,3.35,0);
  for(let i=0;i<6;i++)for(const s of[-1,1])
    plane(tram,1.35,1.05,new THREE.MeshStandardMaterial({color:0xbfe3f5,
      emissive:0xa8d8f0,emissiveIntensity:0.45,roughness:0.2}),
      -4.4+i*1.78,2.25,s*1.26,{ry:s>0?0:Math.PI});
  for(const dx of[-3.8,3.8])for(const dz of[-0.72,0.72])
    cyl(tram,0.42,0.42,0.18,MAT(0x222228,0.6),dx,0.42,dz,{rx:Math.PI/2});
  cyl(tram,0.035,0.035,2.4,MAT(0x333338,0.5,0.6),0,4.4,0,{rz:0.5});
  for(const e of[-1,1]){
    plane(tram,2.6,0.62,new THREE.MeshStandardMaterial({map:signTex("17 CENTRUM","#181818","#ffd166"),
      emissive:0xffffff,emissiveMap:signTex("17 CENTRUM","#181818","#ffd166"),emissiveIntensity:0.5}),
      e*5.56,2.5,0,{ry:e>0?Math.PI/2:-Math.PI/2});
    /* reflektory tramwaju */
    const hm=new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffeeb0,emissiveIntensity:0.4});
    vehicleLightMats.push(hm);
    box(tram,0.08,0.28,1.5,hm,e*5.55,1.15,0,{shadow:false});
  }
  tram.userData.noCull=true;tram.traverse(n=>n.userData.noCull=true);
  return tram;
}
function buildTrams(g){
  for(const dir of[1,-1]){
    const mesh=buildTramMesh(dir);
    const state=makeTram(dir);
    state.x=dir>0?-40:34;state.speed=6;
    mesh.position.set(state.x,0,state.z);
    g.add(mesh);
    trams.push({state,mesh});
  }
  tram=trams[0].mesh;
}
function buildTramStops(g){
  /* przystanki przy torach: znak, wiata i ławka na chodniku */
  for(const [sx,sz,label] of[[-26,7.6,"PRZYSTANEK · 17"],[18,-7.6,"PRZYSTANEK · 17"],
      [18,7.6,"PRZYSTANEK · 17"],[-26,-7.6,"PRZYSTANEK · 17"]]){
    cyl(g,0.05,0.05,3.0,MAT(0x3a4048,0.5,0.6),sx-3.4,1.5,sz,{collide:true});
    plane(g,2.2,0.55,new THREE.MeshStandardMaterial({map:signTex(label,"#8a1420","#ffffff"),
      emissive:0xffffff,emissiveMap:signTex(label,"#8a1420","#ffffff"),emissiveIntensity:0.35,side:THREE.DoubleSide}),
      sx-3.4,2.85,sz);
    box(g,5.4,0.12,1.7,MAT(0x4a5058,0.6,0.3),sx,2.55,sz);
    for(const dx of[-2.5,2.5])cyl(g,0.05,0.05,2.55,MAT(0x3a4048,0.5,0.6),sx+dx,1.27,sz+0.7,{collide:true});
    box(g,4.6,0.1,0.55,texMat("wood-floor",2,1,0.8,woodTex),sx,0.55,sz+0.35,{collide:true});
    box(g,5.6,0.14,0.5,MAT(0xd8b13a,0.8),sx,0.07,sz>0?6.85:-6.85,{shadow:false});
  }
}
const signalMats={
  ew:{red:null,yellow:null,green:null},
  ns:{red:null,yellow:null,green:null},
  ped:{red:null,green:null},
};
function buildTrafficLights(g){
  /* sygnalizatory na 4 narożnikach: głowice EW/NS + piesze.
     Lampy jako InstancedMesh ze wspólnymi materiałami (8 draw calli
     zamiast 32) — wydajność z v8.2 zostaje pod kontrolą. */
  const poleM=MAT(0x2c3036,0.5,0.6),boxM=MAT(0x1c1f24,0.6,0.3);
  const lampMat=color=>new THREE.MeshStandardMaterial(
    {color:0x0a0a0a,emissive:color,emissiveIntensity:0.02,roughness:0.35});
  for(const axis of["ew","ns"]){
    signalMats[axis].red=lampMat(0xff2a1e);
    signalMats[axis].yellow=lampMat(0xffb020);
    signalMats[axis].green=lampMat(0x22dd55);
  }
  signalMats.ped.red=lampMat(0xff2a1e);
  signalMats.ped.green=lampMat(0x22dd55);
  const lampPos={}; /* "ew:red" -> [[x,y,z],...] */
  const addLamp=(axis,color,x,y,z)=>{
    const k=axis+":"+color;
    (lampPos[k]=lampPos[k]||[]).push([x,y,z]);
  };
  for(const [cx,cz] of[[7.3,7.3],[-7.3,-7.3],[7.3,-7.3],[-7.3,7.3]]){
    const grp=new THREE.Group();grp.position.set(cx,0,cz);g.add(grp);
    cyl(grp,0.06,0.07,3.6,poleM,0,1.8,0,{collide:false});
    addCollider(cx,cz,0.35,0.35);
    for(const axis of["ew","ns"]){
      const hx=axis==="ew"?-Math.sign(cx)*0.28:0,hz=axis==="ns"?-Math.sign(cz)*0.28:0;
      box(grp,0.34,1.05,0.34,boxM,hx,3.15,hz);
      const off=0.19;
      const lx=cx+hx+(axis==="ew"?-Math.sign(cx)*off:0);
      const lz=cz+hz+(axis==="ns"?-Math.sign(cz)*off:0);
      addLamp(axis,"red",lx,3.48,lz);
      addLamp(axis,"yellow",lx,3.15,lz);
      addLamp(axis,"green",lx,2.82,lz);
    }
    box(grp,0.3,0.62,0.3,boxM,Math.sign(cx)*0.3,2.2,Math.sign(cz)*0.3);
    addLamp("ped","red",cx+Math.sign(cx)*0.3,2.36,cz+Math.sign(cz)*0.48);
    addLamp("ped","green",cx+Math.sign(cx)*0.3,2.05,cz+Math.sign(cz)*0.48);
  }
  const lampGeo=new THREE.SphereGeometry(0.13,10,8);
  const dummy=new THREE.Object3D();
  for(const k of Object.keys(lampPos)){
    const [axis,color]=k.split(":");
    const pts=lampPos[k];
    const inst=new THREE.InstancedMesh(lampGeo,signalMats[axis][color],pts.length);
    pts.forEach(([x,y,z],i)=>{
      dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);
      dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
    });
    inst.castShadow=false;inst.userData.noCull=true;
    g.add(inst);
  }
}
const CAR_COLORS=[0xc8ccd2,0x2a2e36,0x8a1420,0x1d4a7a,0xe8e4da,0x3a6b4f,0xd86a20,0x5a4a7a];
function buildVehicleMesh(kind,colorIdx){
  const grp=new THREE.Group();grp.userData.noCull=true;
  const isBus=kind==="bus";
  const L=isBus?9.2:4.3,W=isBus?2.3:1.85;
  const taxi=!isBus&&colorIdx===6;
  const paint=new THREE.MeshStandardMaterial({
    color:isBus?0x1d7a6b:taxi?0xf2c018:CAR_COLORS[colorIdx%CAR_COLORS.length],
    roughness:0.32,metalness:0.55});
  const glass=new THREE.MeshStandardMaterial({color:0x18242e,roughness:0.12,metalness:0.7,
    emissive:0x2a4256,emissiveIntensity:0.35});
  const darkM=MAT(0x1a1c20,0.7);
  const bodyH=isBus?1.9:0.62,bodyY=isBus?1.55:0.62;
  const body=box(grp,W,bodyH,L,paint,0,bodyY,0);
  if(isBus){
    box(grp,W*1.01,0.85,L*0.92,glass,0,2.05,0);
    box(grp,W*0.94,0.16,L*0.96,MAT(0xe8e4da,0.5),0,2.95,0);
    plane(grp,1.7,0.42,new THREE.MeshStandardMaterial({map:signTex("175 CENTRUM","#181818","#ffb020"),
      emissive:0xffffff,emissiveMap:signTex("175 CENTRUM","#181818","#ffb020"),emissiveIntensity:0.6}),
      0,2.62,L/2+0.02);
  }else{
    const cabin=box(grp,W*0.86,0.55,L*0.52,glass,0,1.18,-L*0.04);
    box(grp,W*0.8,0.09,L*0.44,paint,0,1.49,-L*0.04);
    if(taxi)box(grp,0.62,0.2,0.3,new THREE.MeshStandardMaterial({color:0xfff2b0,
      emissive:0xffdf70,emissiveIntensity:0.7}),0,1.64,-L*0.04);
    cabin.castShadow=true;
  }
  body.castShadow=true;
  /* reflektory i tylne światła (paski = mniej draw calli) */
  const hm=new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffeeb0,emissiveIntensity:0.35});
  const tm=new THREE.MeshStandardMaterial({color:0x7a0d12,emissive:0xff2018,emissiveIntensity:0.3});
  vehicleLightMats.push(hm,tm);
  box(grp,W*0.78,0.17,0.07,hm,0,isBus?0.95:0.72,L/2+0.02,{shadow:false});
  box(grp,W*0.82,0.15,0.07,tm,0,isBus?1.05:0.78,-L/2-0.02,{shadow:false});
  /* koła: osie jako walce (2 draw calle, obrót = jazda) */
  const wheels=[];
  for(const wz of[L*0.33,-L*0.33]){
    const axle=new THREE.Group();axle.position.set(0,isBus?0.5:0.34,wz);grp.add(axle);
    const wheel=cyl(axle,isBus?0.5:0.34,isBus?0.5:0.34,W*1.04,darkM,0,0,0,{rz:Math.PI/2,seg:14});
    wheel.castShadow=false;
    wheels.push(axle);
  }
  grp.traverse(n=>n.userData.noCull=true);
  return {grp,wheels,paint};
}
function buildVehicles(g){
  const max=trafficCountForPreset("ultra");
  for(let i=0;i<max;i++){
    const state=spawnVehicle({});
    const {grp,wheels,paint}=buildVehicleMesh(state.kind,state.color);
    grp.userData.kind=state.kind;
    grp.position.set(state.x,0,state.z);
    g.add(grp);
    vehicles.push({state,mesh:grp,wheels,paint,respawnT:0});
  }
  /* rozrzuć pojazdy po mieście symulacją wstępną (bez zatorów na starcie) */
  for(let t=0;t<50;t+=0.1)stepTraffic(0.1,true);
}
function respawnVehicle(v){
  for(let tries=0;tries<6;tries++){
    const s=spawnVehicle({});
    const blocked=vehicles.some(o=>o!==v&&o.state&&!o.state.done&&
      Math.hypot(o.state.x-s.x,o.state.z-s.z)<13);
    if(blocked&&tries<5)continue;
    v.state=s;
    /* rodzaj/kolor mogą się zmienić: przebuduj mesh tylko przy zmianie rodzaju */
    if(v.mesh.userData.kind!==s.kind){
      const parent=v.mesh.parent;
      const {grp,wheels,paint}=buildVehicleMesh(s.kind,s.color);
      if(parent){parent.remove(v.mesh);parent.add(grp);}
      v.mesh=grp;v.wheels=wheels;v.paint=paint;
    }else if(s.kind==="car"){
      v.paint.color.set(s.color===6?0xf2c018:CAR_COLORS[s.color%CAR_COLORS.length]);
    }
    v.mesh.userData.kind=s.kind;
    return;
  }
}
function trafficObstacles(){
  const obs=[];
  if(started&&player&&!playerIndoors())
    obs.push({x:player.body.x,z:player.body.z,r:0.4});
  for(const ped of pedestrians){
    if(!ped.c.root.visible)continue;
    const x=ped.c.body.x,z=ped.c.body.z;
    if((Math.abs(z)<7&&Math.abs(x)<62)||(Math.abs(x)<7&&Math.abs(z)<52))
      obs.push({x,z,r:0.35});
  }
  for(const who of Object.keys(npcs)){
    const c=npcs[who];
    if(c.root.visible)obs.push({x:c.body.x,z:c.body.z,r:0.35});
  }
  return obs;
}
function stepTraffic(dt,warmup=false){
  trafficT+=dt;
  trafficLightState=lightStateAt(trafficT);
  const obstacles=warmup?[]:trafficObstacles();
  const active=vehicles.filter((v,i)=>warmup||i<vehicleTarget);
  const states=active.map(v=>v.state);
  for(const tr of trams)
    stepTram(tr.state,dt,{light:trafficLightState,
      obstacles:obstacles.concat(states.filter(s=>!s.done))});
  for(const v of active){
    if(v.state.done){respawnVehicle(v);continue;}
    stepVehicle(v.state,dt,{light:trafficLightState,obstacles:
      obstacles.concat(trams.map(tr=>({x:tr.state.x,z:tr.state.z,r:1.15}))),
      others:states});
  }
}
function updateTraffic(dt){
  /* gęstość ruchu: noc/deszcz = mniej aut (jak piesi) */
  vehicleDensityT-=dt;
  if(vehicleDensityT<=0){
    vehicleDensityT=2;
    const mins=N()&&N().S?N().S.minutes:600,h=mins/60;
    let d=(h>=7&&h<21)?1:(h>=5&&h<23)?0.65:0.4;
    if(weatherKind==="rain")d*=0.8;
    vehicleTarget=Math.max(2,Math.round((qualityPreset().vehicles||7)*d));
  }
  stepTraffic(dt);
  const cx=started&&player?player.body.x:camera.position.x;
  const cz=started&&player?player.body.z:camera.position.z;
  const view=qualityPreset().viewDist+25;
  vehicles.forEach((v,i)=>{
    const s=v.state;
    const active=i<vehicleTarget&&!playerIndoors();
    const dist=Math.hypot(s.x-cx,s.z-cz);
    v.mesh.visible=active&&dist<view;
    if(!v.mesh.visible)return;
    v.mesh.position.set(s.x,0,s.z);
    v.mesh.rotation.y=s.heading;
    const wr=s.speed*dt/(s.kind==="bus"?0.5:0.34);
    for(const w of v.wheels)w.rotation.x+=wr;
  });
  for(const tr of trams){
    tr.mesh.position.set(tr.state.x,0,tr.state.z);
    tr.mesh.rotation.y=tr.state.dir>0?0:Math.PI;
    tr.mesh.visible=!playerIndoors()&&
      Math.hypot(tr.state.x-cx,tr.state.z-cz)<view+30;
  }
  /* lampy sygnalizatorów (wspólne materiały instancji) */
  const L=trafficLightState;
  for(const axis of["ew","ns"]){
    const st=L[axis];
    signalMats[axis].red.emissiveIntensity=st==="red"?1.7:0.02;
    signalMats[axis].yellow.emissiveIntensity=st==="yellow"?1.7:0.02;
    signalMats[axis].green.emissiveIntensity=st==="green"?1.7:0.02;
  }
  const pedGo=L.pedCrossEW||L.pedCrossNS;
  signalMats.ped.red.emissiveIntensity=pedGo?0.02:1.6;
  signalMats.ped.green.emissiveIntensity=pedGo?1.6:0.02;
}
function trafficInfo(){
  return {total:vehicles.length,target:vehicleTarget,
    visible:vehicles.filter(v=>v.mesh.visible).length,
    moving:vehicles.filter((v,i)=>i<vehicleTarget&&v.state.speed>0.5).length,
    buses:vehicles.filter((v,i)=>i<vehicleTarget&&v.state.kind==="bus").length,
    light:trafficLightState.ew+"/"+trafficLightState.ns,trafficT:Math.round(trafficT),
    trams:trams.map(tr=>({x:Math.round(tr.state.x),dir:tr.state.dir,
      speed:+tr.state.speed.toFixed(1),dwell:tr.state.dwell>0}))};
}

function buildMetro(g){
  floorPlane(g,26,13,texMat("concrete-paving",10,5,0.85,paveTex),-32,46);
  const H=3.4,W=MAT(0x3a4250,0.9);
  wall(g,"z",-45,39.5,52.5,H,W);wall(g,"z",-19,39.5,52.5,H,W);
  wall(g,"x",39.5,-45,-19,H,W);wall(g,"x",52.5,-45,-19,H,W);
  box(g,24,0.12,0.5,MAT(0xffd166,0.8),-32,0.06,49.6,{shadow:false});
  box(g,24,0.3,2.6,MAT(0x2a2e34,0.95),-32,0.0,51.2);
  const trainM=MAT(0xc8ccd2,0.4,0.4);
  box(g,23,2.9,2.7,trainM,-32,1.75,51.6,{collide:true});
  box(g,23.1,0.55,2.75,MAT(0xc8102e,0.5),-32,0.72,51.6);
  for(let i=0;i<8;i++){
    plane(g,1.7,1.1,new THREE.MeshStandardMaterial({color:0xffe9c4,
      emissive:0xffd98a,emissiveIntensity:0.75,roughness:0.2}),-41.5+i*2.7,2.2,50.22,{ry:Math.PI});
    box(g,0.06,2.1,0.06,MAT(0x8a9098,0.5),-40.2+i*2.7,1.35,50.2);
  }
  plane(g,6,1.1,new THREE.MeshStandardMaterial({map:signTex("METRO","#c8102e","#ffffff"),
    emissive:0xffffff,emissiveMap:signTex("METRO","#c8102e","#ffffff"),emissiveIntensity:0.45}),
    -32,2.7,39.7);
  poster(g,"assets/loc-metro.webp",3.0,2.0,-40,1.8,39.7,0);
  poster(g,"assets/scene-nadia-piotrek.webp",2.0,2.7,-24,1.7,39.7,0);
  for(const bx of[-38,-32,-26]){
    box(g,2.6,0.12,0.6,MAT(0x8a6844,0.85),bx,0.52,44,{collide:true});
    box(g,2.6,0.5,0.1,MAT(0x8a6844,0.85),bx,0.9,43.75);
  }
  const ml=new THREE.PointLight(0xd8ecff,34,30,1.6);ml.position.set(-32,3.1,46);g.add(ml);
  interact(-32,48.4,2.6,"wsiądź do wagonu",()=>N().travel("metroWagon","metro"));
  interact(-43,41.5,2.2,"wyjście na centrum",()=>N().travel("street","walk"));
  /* wagon */
  floorPlane(g,21,6.5,MAT(0x6a7078,0.9),-2,47);
  wall(g,"z",-12.5,43.8,50.2,2.7,MAT(0xd8dde2,0.8));
  wall(g,"z",8.5,43.8,50.2,2.7,MAT(0xd8dde2,0.8));
  wall(g,"x",43.8,-12.5,8.5,2.7,MAT(0xc8ccd2,0.8));
  wall(g,"x",50.2,-12.5,8.5,2.7,MAT(0xc8ccd2,0.8));
  for(let i=0;i<7;i++){
    for(const s of[-1,1]){
      box(g,2.2,0.5,0.55,MAT(0x2e6f9e,0.85),-10+i*2.9,0.55,47+s*2.6,{collide:true});
      plane(g,2.0,0.95,new THREE.MeshStandardMaterial({color:0x1a2432,
        emissive:0x3a5a7a,emissiveIntensity:0.7,roughness:0.2}),
        -10+i*2.9,1.75,47+s*3.18,{ry:s>0?Math.PI:0});
    }
    cyl(g,0.035,0.035,2.5,MAT(0xc0c6cc,0.3,0.8),-8.6+i*2.9,1.25,47,{collide:true});
  }
  const wl=new THREE.PointLight(0xfff2dd,26,22,1.6);wl.position.set(-2,2.5,47);g.add(wl);
  interact(6.8,47,2.2,"wysiądź na peron",()=>N().travel("metro","walk"));
  interact(-2,45.2,2.4,"mapa / jedź dalej",()=>N().openMap());
}
function buildOffice(g){
  floorPlane(g,17,13,texMat("marble",5,4,0.28,tileTex),96,-42);
  const H=3.2,W=MAT(0xd8dde2,0.95);
  wall(g,"z",-87.5,-48.5,-35.5,H,W);wall(g,"z",104.5,-48.5,-35.5,H,W);
  wall(g,"x",-48.5,87.5,104.5,H,W);wall(g,"x",-35.5,87.5,104.5,H,W,[ [95,96] ]);
  door(g,95,-35.5,Math.PI/2,0x5a646e);
  /* długa biała lada recepcji jak u Piotrka */
  box(g,7.5,1.12,1.0,texMat("marble",4,1,0.3),96,0.56,-44,{collide:true});
  box(g,7.7,0.07,1.15,MAT(0xe8b13a,0.5),96,1.16,-44);
  for(const mx of[94.2,96,97.8]){
    box(g,0.95,0.6,0.06,MAT(0x14181e,0.35),mx,1.62,-44.25);
    plane(g,0.85,0.5,new THREE.MeshStandardMaterial({color:0x1a3a4a,
      emissive:0x2ea8a0,emissiveIntensity:0.55}),mx,1.62,-44.21);
    cyl(g,0.04,0.04,0.3,MAT(0x333338,0.5),mx,1.3,-44.25);
  }
  box(g,0.62,0.1,0.62,MAT(0x222228,0.8),96,0.62,-45.2,{collide:true});
  box(g,0.62,0.85,0.12,MAT(0x222228,0.8),96,1.1,-45.5);
  box(g,4.5,2.2,0.5,MAT(0xeef1f4,0.8),90.5,1.1,-47.8,{collide:true});
  for(let i=0;i<10;i++)box(g,0.32,0.42,0.36,
    MAT([0x2e5a9e,0xc8102e,0xe8b13a,0x3a3f47][i%4],0.8),88.7+i*0.42,1.55,-47.8);
  plant(g,103, -47,1.2); plant(g,89,-37,1.0);
  poster(g,"assets/loc-office.webp",3.0,2.0,96,1.9,-48.3,0);
  plane(g,3.6,0.85,new THREE.MeshStandardMaterial({map:signTex("OCHRONA","#16222e","#ffd166"),
    emissive:0xffffff,emissiveMap:signTex("OCHRONA","#16222e","#ffd166"),emissiveIntensity:0.35}),
    96,2.75,-48.3);
  const ol=new THREE.PointLight(0xffe2b8,22,20,1.7);ol.position.set(96,2.9,-42);g.add(ol);
  interact(96,-42.6,2.4,"odwiedź Piotrka na dyżurze",()=>N().doHotspot("visit"));
  interact(95.5,-36.6,1.8,"wyjdź do centrum",()=>N().travel("street","walk"));
}
function buildParis(g){
  floorPlane(g,44,40,texMat("concrete-paving",16,14,0.94,paveTex),156,0,-0.02);
  floorPlane(g,44,10,texMat("grass",18,4,1,grassTex),156,15,0.0);
  const iron=MAT(0x5a4632,0.6,0.55);
  const tower=new THREE.Group();tower.position.set(160,0,-8);g.add(tower);
  for(const [sx,sz] of[[-1,-1],[1,-1],[-1,1],[1,1]]){
    const leg=box(tower,0.85,17,0.85,iron,sx*3.4,8.5,sz*3.4);
    leg.rotation.z=-sx*0.185;leg.rotation.x=sz*0.185;
    const leg2=box(tower,0.6,13,0.6,iron,sx*1.55,22,sz*1.55);
    leg2.rotation.z=-sx*0.10;leg2.rotation.x=sz*0.10;
  }
  box(tower,9.5,0.7,9.5,iron,0,8.2,0);
  box(tower,5.6,0.7,5.6,iron,0,16.4,0);
  box(tower,2.6,0.6,2.6,iron,0,26.5,0);
  cyl(tower,0.12,0.5,6,iron,0,29.5,0);
  sph(tower,0.32,new THREE.MeshStandardMaterial({color:0xffe9c4,emissive:0xffca7a,emissiveIntensity:1.6}),0,32.6,0);
  for(let i=0;i<4;i++){
    const brace=box(tower,8.6,0.32,0.32,iron,0,4.2,0,{ry:i*Math.PI/4});
    brace.rotation.z=(i%2?1:-1)*0.42;
  }
  addCollider(160,-8,8,8);
  building(g,142,-16,11,8,11,"#e8d8c0","CAFÉ ☕","#3a2418",1);
  building(g,142,14,11,8,10,"#dcc8b0",null,"#000",-1);
  building(g,172,12,11,8,12,"#e2d2bc",null,"#000",-1);
  for(const [tx,tz] of[[147,4],[150,8],[146,10]])tableSet(g,tx,tz,true);
  poster(g,"assets/loc-paris.webp",3.4,2.3,146.5,2.2,-11.9,0);
  lampPost(g,150,-2,true);lampPost(g,154,10,false);lampPost(g,166,4,false);
  interact(153,2,3.2,"zwiedzaj Paryż 🗼",()=>N().doHotspot("photo"));
}
function buildWorld(){
  const g=new THREE.Group();scene.add(g);
  buildCity(g);buildApartment(g);buildArtia(g);buildMetro(g);buildOffice(g);buildParis(g);
  /* granice świata */
  addCollider(-140,0,2,60);addCollider(186,0,2,80);
  addCollider(20,-62,340,2);addCollider(20,62,340,2);
}


/* ---------- v8.2: widoczność wg odległości (culling stref) ----------
   Cały świat jest w jednej scenie; frustum culling Three.js nie ukrywa
   obiektów za kamerą wystarczająco tanio przy setkach meshów, a cienie
   renderują rzucających z całego frustum. Rejestr statycznych meshów:
   co 0,4 s ukrywamy dalekie (>viewDist presetu) i wyłączamy rzucanie
   cienia poza shadowDist. Postacie/tramwaj/bałagan/rekwizyty pomijane. */
const cullables=[];
let cullT=0;
function registerCullable(root){
  root.traverse(o=>{
    if(!o.isMesh||o.userData.noCull||o.userData.cullRegistered)return;
    if(o===skyDome||o===stars||o===water)return;
    o.userData.cullRegistered=true;
    const wp=new THREE.Vector3();o.getWorldPosition(wp);
    let radius=1;
    if(o.geometry){
      if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
      const bs=o.geometry.boundingSphere;
      if(bs)radius=bs.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);
    }
    if(radius>45)return; /* podłoża/niebo: zawsze widoczne */
    cullables.push({o,x:wp.x,z:wp.z,radius,cast:o.castShadow});
  });
}
function updateCulling(dt){
  cullT-=dt;if(cullT>0||!cullables.length)return;
  cullT=0.4;
  const pr=qualityPreset();
  const cx=started&&player?player.body.x:camera.position.x;
  const cz=started&&player?player.body.z:camera.position.z;
  const view=pr.viewDist,shadowD=pr.shadowDist;
  for(const c of cullables){
    if(c.o.userData.fallbackHidden){c.o.visible=false;continue;}
    const d=Math.hypot(c.x-cx,c.z-cz)-c.radius;
    c.o.visible=d<view;
    if(c.cast)c.o.castShadow=shadowD>0&&d<shadowD;
  }
}
/* ---------- POSTACIE W ŚWIECIE / NPC ---------- */
function buildCharacters(){
  player=buildCharacter("nadia");
  player.body.x=-124;player.body.z=-0.5;player.root.position.set(-124,0,-0.5);player.root.visible=true;
  applyOutfit3D(player,OUTFIT3D["09"],"09");applyMakeup3D(player,"09");
  scene.add(player.root);
  for(const who of["piotrek","julia","basia","oliwia","maja"]){
    const c=buildCharacter(who);
    applyOutfit3D(c,NPC_OUTFIT[who]);
    if(who!=="piotrek")applyMakeup3D(c,"natural"); /* makijaż jak na ich zdjęciach */
    c.root.visible=false;scene.add(c.root);npcs[who]=c;
  }
  cat=buildCat();scene.add(cat.group);
  buildPedestrians();
  ensureChar3D();
}
function npcAnchor(who){
  for(const loc of Object.keys(LOC_POS))
    if(N()&&N().npcAt(loc)===who)return loc;
  return null;
}
let npcCheckT=0;
function updateNPCAnchors(){
  for(const who of Object.keys(npcs)){
    const c=npcs[who],loc=npcAnchor(who);
    if(!loc){c.root.visible=false;c.anchor=null;continue;}
    if(c.anchor!==loc){
      c.anchor=loc;
      c.activity=npcActivityAt(who,loc);
      const [x,z]=LOC_POS[loc];
      c.body.x=x+1.6;c.body.z=z+0.8;c.body.y=groundY(c.body.x,c.body.z);
      c.target=null;
    }
    c.root.visible=true;
  }
}
function updateNPC(c,dt,t){
  if(!c.root.visible)return;
  const dx=player.body.x-c.body.x,dz=player.body.z-c.body.z;
  const distP=Math.hypot(dx,dz);
  let input={x:0,z:0},speed=1.5;
  if(distP<2.6){
    c.heading=turnToward(c.heading,Math.atan2(dx,dz),dt*5);
    c.speed=0;
    if(Math.random()<dt*0.25)c.talkT=1.6;
  }else if(c.activity==="dance"||c.activity==="train"){
    /* v8.5: trening/taniec w miejscu wg harmonogramu */
    c.speed=0;
    if(!c.action||c.actionT>=c.actionDur){c.action="dance";c.actionT=0;c.actionDur=3.5+Math.random()*2;}
    c.heading=turnToward(c.heading,c.heading+Math.sin(t*0.7+c.phase)*0.6,dt*2);
  }else{
    c.wanderT-=dt;
    if(!c.target||c.wanderT<=0){
      const [ax,az]=LOC_POS[c.anchor]||[c.body.x,c.body.z];
      const spread=(c.activity==="sit"||c.activity==="work"||c.activity==="watch")?2.6:7;
      c.target={x:ax+1.6+(Math.random()-0.5)*spread,z:az+0.8+(Math.random()-0.5)*spread};
      c.wanderT=6+Math.random()*7;
      if(spread<3&&Math.random()<0.6)c.talkT=1.8; /* kawa/praca: gesty, telefon */
    }
    const tx=c.target.x-c.body.x,tz=c.target.z-c.body.z,td=Math.hypot(tx,tz);
    if(td<0.4){c.target=null;}
    else{
      input={x:tx/td,z:tz/td};
      c.heading=turnToward(c.heading,Math.atan2(tx,tz),dt*4);
    }
  }
  const sp=stepBody(c.body,dt,input,speed,groundY(c.body.x,c.body.z));
  collideAll(c.body,colliders);
  c.body.y=Math.max(c.body.y,groundY(c.body.x,c.body.z));
  c.speed=sp;
  animateChar(c,dt,t);
}


/* ---------- v8.4: POSTACIE 3D Z ANIMACJAMI SZKIELETOWYMI ----------
   Piesi przechodnie i kot Puszek: prawdziwe modele glTF z riggingiem
   (Kenney CC0 — Animated Characters Protagonists + Cube Pets, licencje
   w assets/models/LICENCES.md), AnimationMixer z płynnymi przejściami
   idle/walk/run. Nadia i postacie imienne zachowują fotorealistyczne
   sprite'y (tożsamość 1:1, garderoba) — dostępne modele CC0 nie oddają
   ich wyglądu lepiej. Fallback: sprite/proceduralny kot przy błędzie
   ładowania i na jakości Niska. Modele ładowane raz, klonowane przez
   SkeletonUtils (współdzielona geometria, 1 mesh = 1 draw call/pieszego). */
const PED3D_VARIANTS=[
  {model:"feminine",skin:"skater-feminine"},{model:"medium",skin:"skater-masculine"},
  {model:"large",skin:"criminal-masculine"},{model:"small",skin:"adventurer"},
  {model:"feminine",skin:"cyborg-feminine"},{model:"medium",skin:"adventurer"},
  {model:"large",skin:"skater-masculine"},{model:"small",skin:"skater-feminine"},
];
const PED3D_TINTS=[0xffffff,0xf2e8dc,0xdfe8f2,0xe8f2df,0xf2dfe8,0xfff2cc,0xd8e2ee,0xeeD8c8];
let char3dLoading=false,char3dReady=false,char3dFailed=false;
function loadGLB(name){
  /* modele jadą jako base64 w char-models.js (publikacja tylko UTF-8) */
  const b64=CHAR_MODELS[name];
  if(!b64)return Promise.reject(new Error("brak modelu "+name));
  const bin=atob(b64),buf=new ArrayBuffer(bin.length),view=new Uint8Array(buf);
  for(let i=0;i<bin.length;i++)view[i]=bin.charCodeAt(i);
  return gltfLoader.parseAsync(buf,"");
}
function refreshCharShadows(){
  /* cienie modeli pieszych tylko Wysoka/Ultra/Auto-mocny: na Średniej
     wystarcza cień kontaktowy, oszczędzamy draw calle i trójkąty */
  const cast=qualityMode==="high"||qualityMode==="ultra"||
    (qualityMode==="auto"&&qualityPreset()===QUALITY_PRESETS.high);
  for(const ped of pedestrians)
    if(ped.c.modelRoot)ped.c.modelRoot.traverse(n=>{if(n.isMesh)n.castShadow=cast;});
}
function setCharAnim(C,name){
  if(!C.actions||C.curAnim===name||!C.actions[name])return;
  const prev=C.actions[C.curAnim];
  C.actions[name].reset().fadeIn(0.25).play();
  if(prev)prev.fadeOut(0.25);
  C.curAnim=name;
}
function ensureChar3D(){
  if(char3dLoading||char3dReady||char3dFailed||qualityMode==="low")return;
  if(!pedestrians.length)return; /* buildCharacters jeszcze nie skończył */
  char3dLoading=true;
  const jobs=[];
  for(const m of["feminine","medium","large","small"])
    jobs.push(loadGLB("ped-"+m).then(g=>["model:"+m,g.scene]));
  for(const a of["idle","walk","run"])
    jobs.push(loadGLB("anim-"+a).then(g=>
      ["anim:"+a,g.animations.find(c=>c.name.toLowerCase()===a)||g.animations[0]]));
  jobs.push(loadGLB("cat").then(g=>["cat",g]));
  Promise.all(jobs).then(entries=>{
    const got=Object.fromEntries(entries);
    const skinTex={},skinMat={};
    const matFor=(skin,tint)=>{
      const key=skin+"|"+tint;
      if(!skinMat[key]){
        if(!skinTex[skin]){
          const t=new THREE.TextureLoader().load(CHAR_SKINS[skin]);
          t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;
          t.anisotropy=qualityPreset().aniso;skinTex[skin]=t;
        }
        skinMat[key]=new THREE.MeshStandardMaterial(
          {map:skinTex[skin],color:tint,roughness:0.85,metalness:0});
      }
      return skinMat[key];
    };
    pedestrians.forEach((ped,i)=>{
      const v=PED3D_VARIANTS[i%PED3D_VARIANTS.length];
      const src=got["model:"+v.model];
      if(!src)return;
      const c=ped.c;
      const model=skeletonClone(src);
      const mat=matFor(v.skin,PED3D_TINTS[i%PED3D_TINTS.length]);
      model.traverse(n=>{
        if(n.isMesh){n.material=mat;n.castShadow=false;n.receiveShadow=false;
          n.frustumCulled=false;}
        if(n.isBone&&n.name==="Head")c.headBone=n;
      });
      const root=new THREE.Group();root.userData.noCull=true;
      root.add(model);root.visible=false;scene.add(root);
      c.modelRoot=root;
      c.mixer=new THREE.AnimationMixer(model);
      c.actions={};
      for(const a of["idle","walk","run"])
        if(got["anim:"+a])c.actions[a]=c.mixer.clipAction(got["anim:"+a]);
      c.curAnim=null;setCharAnim(c,"idle");
      /* skalę liczymy dopiero po aktualizacji szkieletu: bbox skinned mesha
         przed update mixera jest błędny (kości w tożsamości) */
      c.mixer.update(0);model.updateMatrixWorld(true);
      const bb=new THREE.Box3().setFromObject(model,true),size=new THREE.Vector3();
      bb.getSize(size);
      model.scale.setScalar(c.height/Math.max(size.y,0.001));
    });
    /* kot Puszek 3D */
    const catG=got.cat;
    if(catG&&cat){
      const model=catG.scene;
      model.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;}});
      for(const ch of cat.fallback)ch.visible=false;
      cat.group.add(model);
      cat.mixer=new THREE.AnimationMixer(model);
      cat.actions={};
      for(const clip of catG.animations)cat.actions[clip.name]=cat.mixer.clipAction(clip);
      cat.curAnim=null;
      if(cat.actions.idle){cat.actions.idle.play();cat.curAnim="idle";}
      cat.mixer.update(0);model.updateMatrixWorld(true);
      const bb=new THREE.Box3().setFromObject(model,true),size=new THREE.Vector3();
      bb.getSize(size);
      model.scale.setScalar(0.44/Math.max(size.y,0.001));
    }
    char3dReady=true;char3dLoading=false;refreshCharShadows();
  }).catch(err=>{
    char3dFailed=true;char3dLoading=false;
    console.warn("[Nadia3D] modele postaci 3D niedostępne, zostają sprite'y",err);
  });
}

/* ---------- v8.2: PIESI PRZECHODNIE (żyjące miasto) ----------
   Ambientowi mieszkańcy na pętlach chodnikowych (PED_ROUTES w sim-core):
   istniejące sprite'y postaci z tintami i różnym wzrostem/prędkością.
   Bez kolizji z graczem (omijają go / zwalniają), aktualizowani w pełni
   tylko w pobliżu kamery, gęstość wg jakości, pory dnia i pogody. */
const PED_SETS=["julia","basia","oliwia","maja","piotrek","nadia-pink","nadia-white","nadia-dress"];
const PED_TINTS=[0xffffff,0xd8e2f2,0xf2d8c8,0xc8e2d0,0xe8d0e8,0xf2e6b8,0xb8c8e8,0xe8b8b8,0xd0d8c0,0xf8f0e0];
const pedestrians=[];
let pedDensityT=0,pedDensity=1,pedFrame=0;
function pedTargetCount(){
  const base=qualityPreset().pedestrians||pedCountForPreset("medium");
  return Math.round(base*pedDensity);
}
function buildPedestrians(){
  const whoCycle=["julia","basia","oliwia","maja","piotrek"];
  for(let i=0;i<pedCountForPreset("ultra");i++){
    const c=buildCharacter(whoCycle[i%whoCycle.length]);
    c.spriteSet=PED_SETS[i%PED_SETS.length];c.spritePose="";
    c.spriteMat.color.set(PED_TINTS[i%PED_TINTS.length]);
    c.height=1.56+((i*37)%29)/100; /* 1.56–1.84 m, deterministyczna różnorodność */
    const route=PED_ROUTES[i%PED_ROUTES.length];
    const ped={c,route,routeIdx:i%PED_ROUTES.length,routeLen:routeLength(route),
      dist:(i*53.7)%routeLength(route),dir:i%3===2?-1:1,
      speed:i%5===4?2.35+((i*13)%45)/100:1.05+((i*29)%80)/100, /* spacer 1.05–1.84, co piąty jogging 2.35–2.79 m/s */
      lane:((i*17)%5-2)*0.22,avoidX:0,avoidZ:0,pauseT:0,
      pauseSeed:6+((i*41)%14)};
    const pt=routePoint(route,ped.dist);
    c.body.x=pt.x;c.body.z=pt.z;c.body.y=groundY(pt.x,pt.z);
    c.heading=pt.heading+(ped.dir<0?Math.PI:0);
    c.root.visible=false;
    scene.add(c.root);
    pedestrians.push(ped);
  }
}
function playerIndoors(){
  if(!started)return false;
  const x=player.body.x,z=player.body.z;
  if(x<-60)return true; /* mieszkanie + Artia */
  if(x>=-45&&x<=-19&&z>=39.5&&z<=52.5)return true; /* metro */
  if(x>=-12.5&&x<=8.5&&z>=43.8&&z<=50.2)return true; /* wagon */
  if(x>=87.5&&x<=104.5&&z>=-48.5&&z<=-35.5)return true; /* biurowiec */
  if(x>=134)return true; /* Paryż */
  return false;
}
function updatePedestrians(dt,t){
  if(!pedestrians.length)return;
  pedFrame++;
  /* gęstość: noc i deszcz = mniej ludzi na ulicach */
  pedDensityT-=dt;
  if(pedDensityT<=0){
    pedDensityT=2;
    const mins=N()&&N().S?N().S.minutes:600,h=mins/60;
    let d=(h>=7&&h<21)?1:(h>=5&&h<23)?0.6:0.35;
    if(weatherKind==="rain")d*=0.6;
    if(weatherKind==="snow")d*=0.75;
    pedDensity=d;
  }
  const target=playerIndoors()?0:pedTargetCount();
  const cx=started?player.body.x:camera.position.x;
  const cz=started?player.body.z:camera.position.z;
  for(let i=0;i<pedestrians.length;i++){
    const ped=pedestrians[i],c=ped.c;
    const active=i<target;
    if(!active){
      if(c.root.visible){c.root.visible=false;if(c.contactShadow)c.contactShadow.visible=false;}
      if(c.modelRoot)c.modelRoot.visible=false;
      continue;
    }
    /* omijanie gracza: sidestep + zwolnienie, gdy jest tuż przed pieszym */
    let speedFactor=1,avoidTX=0,avoidTZ=0;
    if(started){
      const dx=c.body.x-player.body.x,dz=c.body.z-player.body.z;
      const d=Math.hypot(dx,dz);
      if(d<1.7&&d>0.001){
        const push=(1.7-d)*0.75;
        avoidTX=dx/d*push;avoidTZ=dz/d*push;
        speedFactor=clamp((d-0.65)/0.9,0.12,1);
      }
    }
    /* v8.5: przejścia dla pieszych — przy skrzyżowaniu czekaj na zielone,
       na zebrach niesygnalizowanych ustąp nadjeżdżającym autom */
    {
      const pt0=routePoint(ped.route,ped.dist);
      const hdg=pt0.heading+(ped.dir<0?Math.PI:0);
      const nx2=c.body.x+Math.sin(hdg)*1.1,nz2=c.body.z+Math.cos(hdg)*1.1;
      const inRoad=(x,z)=>(Math.abs(z)<6.4&&Math.abs(x)<62)||(Math.abs(x)<6.4&&Math.abs(z)<52);
      if(!inRoad(c.body.x,c.body.z)&&inRoad(nx2,nz2)){
        const crossNS=Math.abs(nx2)<6.4&&Math.abs(c.body.x)>=6.4;
        const nearCross=Math.abs(c.body.x)<10||Math.abs(c.body.z)<10;
        if(nearCross){
          const go=crossNS?trafficLightState.pedCrossNS:trafficLightState.pedCrossEW;
          if(!go)speedFactor=0;
        }else{
          for(const v of vehicles){
            if(v.state.speed>2.5&&Math.hypot(v.state.x-c.body.x,v.state.z-c.body.z)<11){
              speedFactor=0;break;
            }
          }
        }
      }
    }
    /* okazjonalne przystanki (telefon / witryna) — tylko z dala od gracza */
    if(ped.pauseT>0){ped.pauseT-=dt;speedFactor=0;}
    else if(Math.random()<dt/(ped.pauseSeed*14)){
      const dp=started?Math.hypot(c.body.x-player.body.x,c.body.z-player.body.z):99;
      if(dp>4)ped.pauseT=2.5+Math.random()*3.5;
    }
    ped.dist+=ped.dir*ped.speed*speedFactor*dt;
    const pt=routePoint(ped.route,ped.dist);
    const nx=Math.cos(pt.heading),nz=-Math.sin(pt.heading); /* normalna trasy */
    const k=1-Math.pow(0.001,dt);
    ped.avoidX=lerp(ped.avoidX,avoidTX,k);
    ped.avoidZ=lerp(ped.avoidZ,avoidTZ,k);
    c.body.x=pt.x+nx*ped.lane+ped.avoidX;
    c.body.z=pt.z+nz*ped.lane+ped.avoidZ;
    c.body.y=groundY(c.body.x,c.body.z);
    const targetHeading=pt.heading+(ped.dir<0?Math.PI:0);
    c.heading=turnToward(c.heading,targetHeading,dt*3.2);
    c.speed=ped.speed*speedFactor;
    /* pełna animacja tylko w pobliżu; dalecy piesi są ukryci (wydajność) */
    const distCam=Math.hypot(c.body.x-cx,c.body.z-cz);
    const vis=distCam<78;
    c.root.visible=vis;
    if(c.modelRoot&&!vis)c.modelRoot.visible=false;
    /* animacja: bliscy co klatkę, dalecy (>34 m) co drugą */
    if(vis&&(distCam<34||pedFrame%2===0))animateChar(c,dt,t);
    else if(c.contactShadow)c.contactShadow.visible=false;
  }
}
function pedestrianInfo(){
  return {total:pedestrians.length,target:pedTargetCount(),
    visible:pedestrians.filter(p=>p.c.root.visible).length};
}
function updateCat(dt,t){
  const b=cat.body;
  cat.t-=dt;
  if(!cat.target||cat.t<=0){
    cat.target={x:-132+Math.random()*20,z:-9+Math.random()*18};
    cat.t=5+Math.random()*6;
  }
  const dx=cat.target.x-b.x,dz=cat.target.z-b.z,d=Math.hypot(dx,dz);
  let input={x:0,z:0};
  if(d>0.5)input={x:dx/d,z:dz/d};
  const sp=stepBody(b,dt,input,1.7,0);
  collideAll(b,colliders);
  if(sp>0.2)cat.group.rotation.y=turnToward(cat.group.rotation.y,Math.atan2(dx,dz),dt*6);
  if(cat.mixer&&qualityMode!=="low"){
    /* v8.4: kot 3D z animacjami szkieletowymi/nodowymi (Kenney Cube Pets CC0) */
    cat.group.position.set(b.x,b.y||0,b.z);
    const anim=sp<0.15?"idle":sp<1.35?"walk":"run";
    if(cat.curAnim!==anim&&cat.actions[anim]){
      const prev=cat.actions[cat.curAnim];
      cat.actions[anim].reset().fadeIn(0.25).play();
      if(prev)prev.fadeOut(0.25);
      cat.curAnim=anim;
    }
    cat.mixer.update(dt);
  }else{
    cat.group.position.set(b.x,Math.abs(Math.sin(t*9))*0.03*(sp>0.2?1:0),b.z);
    cat.tail.rotation.z=Math.sin(t*2.4)*0.35;
  }
}

/* ---------- STEROWANIE / KAMERA ---------- */
const keys={},joy={x:0,y:0,active:false};
let camYaw=2.6,camPitch=0.34,camDist=6.4,runToggle=false;
let mode="player",autoTarget=null,cleanState=null,actionLock=0;
function setupInput(){
  addEventListener("keydown",e=>{
    keys[e.code]=true;
    if(!started||!N()||N().modalOpen||N().rhythmOpen)return;
    if(e.code==="Space"&&!N().dialogOpen){
      e.preventDefault();
      if(mode==="player"&&jump(player.body))burst(player.body.x,0.2,player.body.z,0xffffff,6);
    }
    if(e.code==="KeyE")tryInteract();
    if(e.code==="KeyF")playAction("dance",4);
    if(e.code==="KeyC")playAction("wave",2);
  });
  addEventListener("keyup",e=>keys[e.code]=false);
  const el=renderer.domElement;
  let drag=null;
  el.addEventListener("pointerdown",e=>{
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.id)return;
    camYaw-=(e.clientX-drag.x)*0.0052;
    camPitch=clamp(camPitch+(e.clientY-drag.y)*0.004,0.02,1.15);
    drag.x=e.clientX;drag.y=e.clientY;
  });
  const endDrag=e=>{if(drag&&e.pointerId===drag.id)drag=null;};
  el.addEventListener("pointerup",endDrag);
  el.addEventListener("pointercancel",endDrag);
  el.addEventListener("wheel",e=>{
    camDist=clamp(camDist+Math.sign(e.deltaY)*0.7,3.2,11);
  },{passive:true});
  /* joystick mobilny */
  const base=$("joyBase"),knob=$("joyKnob");
  if(base){
    let joyId=null;
    const setKnob=(dx,dy)=>knob.style.transform=
      `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;
    base.addEventListener("pointerdown",e=>{
      joyId=e.pointerId;base.setPointerCapture(joyId);joy.active=true;});
    base.addEventListener("pointermove",e=>{
      if(e.pointerId!==joyId)return;
      const r=base.getBoundingClientRect();
      let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      const d=Math.hypot(dx,dy),max=42;
      if(d>max){dx*=max/d;dy*=max/d;}
      joy.x=dx/max;joy.y=dy/max;setKnob(dx,dy);
    });
    const endJoy=e=>{
      if(e.pointerId!==joyId)return;
      joyId=null;joy.x=joy.y=0;joy.active=false;setKnob(0,0);};
    base.addEventListener("pointerup",endJoy);
    base.addEventListener("pointercancel",endJoy);
  }
  const bj=$("btnJump"),br=$("btnRun"),bi=$("btnInteract");
  if(bj)bj.addEventListener("pointerdown",e=>{e.preventDefault();
    if(mode==="player")jump(player.body);});
  if(br)br.addEventListener("pointerdown",e=>{e.preventDefault();
    runToggle=!runToggle;br.classList.toggle("on",runToggle);});
  if(bi)bi.addEventListener("pointerdown",e=>{e.preventDefault();tryInteract();});
}
function inputVector(){
  let ix=0,iz=0;
  if(keys.KeyW||keys.ArrowUp)iz+=1;
  if(keys.KeyS||keys.ArrowDown)iz-=1;
  if(keys.KeyD||keys.ArrowRight)ix+=1;
  if(keys.KeyA||keys.ArrowLeft)ix-=1;
  if(joy.active){ix+=joy.x;iz-=joy.y;}
  const len=Math.hypot(ix,iz);
  if(len>1){ix/=len;iz/=len;}
  const fx=Math.sin(camYaw),fz=Math.cos(camYaw);
  const rx=fz,rz=-fx; /* prawo kamery */
  return {x:fx*iz+rx*ix,z:fz*iz+rz*ix,active:len>0.12};
}
function updatePlayer(dt,t){
  const b=player.body;
  let input={x:0,z:0},speed=4.3;
  const uiBlocked=!N()||N().modalOpen||N().dialogOpen||N().rhythmOpen||
    (window.PHONE&&window.PHONE.open);
  if(actionLock>0)actionLock-=dt;
  if(mode==="clean"&&cleanState){
    updateCleaning(dt);
  }else if(mode==="auto"&&autoTarget){
    const dx=autoTarget.x-b.x,dz=autoTarget.z-b.z,d=Math.hypot(dx,dz);
    if(d<0.45){const cb=autoTarget.cb;autoTarget=null;mode="player";if(cb)cb();}
    else{input={x:dx/d,z:dz/d};speed=3.6;
      player.heading=turnToward(player.heading,Math.atan2(dx,dz),dt*7);}
  }else if(!uiBlocked&&actionLock<=0){
    const iv=inputVector();
    if(iv.active){
      input=iv;
      speed=(keys.ShiftLeft||keys.ShiftRight||runToggle)?7.6:4.3;
      player.heading=turnToward(player.heading,Math.atan2(iv.x,iv.z),dt*9);
      if(player.action&&["sit","sleep","relax"].includes(player.action)){
        player.action=null;b.y=groundY(b.x,b.z);
      }
    }
  }
  const gy=groundY(b.x,b.z);
  let sp=stepPlayerRapier(dt,input,speed,gy);
  if(sp==null){sp=stepBody(b,dt,input,speed,gy);collideAll(b,colliders);}
  /* nie wchodź do wody poza mostem/plażą */
  if(b.x>60.5&&b.x<81.5&&Math.abs(b.z)>3.4&&b.y<0.4){
    b.x=b.x<71?60.5:81.5;b.vx=0;
  }
  b.y=Math.max(b.y,groundY(b.x,b.z));
  player.speed=(mode==="clean"&&cleanState&&cleanState.phase==="scrub")?0:sp;
  /* popychane obiekty */
  if(!physReady)for(const p of props){
    if(pushProp(b,p)&&Math.abs(p.vx)+Math.abs(p.vz)>1.2)
      burst(p.x,0.4,p.z,0xffd166,4);
  }
  animateChar(player,dt,t);
}
function updateCamera(dt){
  const b=player.body;
  const fx=Math.sin(camYaw),fz=Math.cos(camYaw);
  const tx=b.x,ty=b.y+1.55,tz=b.z;
  let dist=camDist;
  /* kolizja kamery: skracaj, gdy wchodzi w przeszkodę */
  for(let d=camDist;d>1.4;d-=0.5){
    const cx=tx-fx*Math.cos(camPitch)*d,cz=tz-fz*Math.cos(camPitch)*d;
    const cy=ty+Math.sin(camPitch)*d;
    let inside=false;
    for(const c of colliders){
      if(cx>c.minX&&cx<c.maxX&&cz>c.minZ&&cz<c.maxZ&&cy<3.4){inside=true;break;}
    }
    if(!inside){dist=d;break;}
    dist=d;
  }
  const cx=tx-fx*Math.cos(camPitch)*dist;
  const cz=tz-fz*Math.cos(camPitch)*dist;
  const cy=Math.max(0.45,ty+Math.sin(camPitch)*dist);
  const k=1-Math.pow(0.0001,dt);
  camera.position.x=lerp(camera.position.x,cx,k);
  camera.position.y=lerp(camera.position.y,cy,k);
  camera.position.z=lerp(camera.position.z,cz,k);
  camera.lookAt(tx,ty,tz);
  skyDome.position.copy(camera.position);
  stars.position.copy(camera.position);
  updateSunShadow();
  moon.target.position.set(b.x,0,b.z);
}

/* ---------- INTERAKCJE / AKCJE ---------- */
let currentInteract=null;
function nearestInteract(){
  let best=null,bd=1e9;
  for(const it of interactables){
    const d=Math.hypot(it.x-player.body.x,it.z-player.body.z);
    if(d<it.r&&d<bd){bd=d;best=it;}
  }
  for(const who of Object.keys(npcs)){
    const c=npcs[who];if(!c.root.visible)continue;
    const d=Math.hypot(c.body.x-player.body.x,c.body.z-player.body.z);
    if(d<2.7&&d<bd){bd=d;best={label:"porozmawiaj: "+who,fn:()=>N().talkNPC(who)};}
  }
  const cd=Math.hypot(cat.body.x-player.body.x,cat.body.z-player.body.z);
  if(cd<2.2&&cd<bd)best={label:"pogłaszcz Puszka",fn:()=>N().doHotspot("cat")};
  return best;
}
function tryInteract(){
  if(!started||mode!=="player")return;
  if(N()&&(N().modalOpen||N().dialogOpen||N().rhythmOpen))return;
  if(window.PHONE&&window.PHONE.open)return;
  const it=nearestInteract();
  if(it){N().sfx.click();it.fn();}
}
function playAction(kind,dur){
  const map={cook:"cook",cat:"cat",clean:"clean",dance:"dance",shower:"shower",
    makeup:"makeup",sleep:"sleep",talk:"talk",wave:"wave",gym:"gym",relax:"sit",sit:"sit"};
  const a=map[kind]||"talk";
  player.action=a;player.actionT=0;
  player.actionDur=dur||(a==="dance"?4.5:a==="sleep"?3:2.6);
  if(["cook","shower","makeup","cat","gym","sit","sleep"].includes(a))actionLock=Math.min(player.actionDur,2.2);
  const fxColors={cook:0xffb36b,cat:0xff8fab,dance:0xff4fa3,shower:0x8fd4f5,
    makeup:0xffd166,sleep:0x9db8ff,talk:0xffffff,wave:0xffd166,gym:0xff8c42,clean:0xb8f0d8};
  burst(player.body.x,1.5,player.body.z,fxColors[a]||0xffffff,12);
}
function sitAt(x,z,heading,kind){
  player.body.x=x;player.body.z=z;player.body.y=0.18;
  player.heading=heading;player.body.vx=player.body.vz=0;
  playAction("sit",6);
  if(kind)N().doHotspot(kind);
}
function sleepAt(){
  player.body.x=-119;player.body.z=8.8;player.body.y=0.42;
  player.heading=Math.PI;player.body.vx=player.body.vz=0;
  playAction("sleep",3);
  bubble("dobranoc... 💤",1800);
  setTimeout(()=>N().doHotspot("sleep"),1600);
}
/* sprzątanie: Nadia chodzi do bałaganu i sprząta, obiekty znikają */
function cleanSequence(onProgress,onDone){
  const visible=messItems.filter(m=>m.visible);
  if(!visible.length){onDone&&onDone();return;}
  mode="clean";
  cleanState={queue:visible.slice(),phase:"walk",t:0,onProgress,onDone,
    total:visible.length,done:0};
}
function updateCleaning(dt){
  const cs=cleanState,b=player.body;
  if(!cs.queue.length){
    mode="player";cleanState=null;player.action=null;
    burst(b.x,1.6,b.z,0xffd166,26);
    cs.onDone&&cs.onDone();return;
  }
  const target=cs.queue[0];
  if(cs.phase==="walk"){
    const dx=target.position.x-b.x,dz=target.position.z-b.z,d=Math.hypot(dx,dz);
    player.heading=turnToward(player.heading,Math.atan2(dx,dz),dt*7);
    if(d<0.85){cs.phase="scrub";cs.t=0;player.action="clean";player.actionT=0;player.actionDur=0;}
    else{
      const sp=stepBody(b,dt,{x:dx/d,z:dz/d},3.8,groundY(b.x,b.z));
      collideAll(b,colliders);player.speed=sp;
    }
  }else{
    cs.t+=dt;player.speed=0;
    b.vx=b.vz=0;
    if(Math.random()<dt*7)burst(target.position.x,0.35,target.position.z,0xb8f0d8,3);
    const k=clamp(1-cs.t/0.95,0.001,1);
    target.scale.setScalar(k);
    if(cs.t>=0.95){
      target.visible=false;target.scale.setScalar(1);
      cs.queue.shift();cs.done++;cs.phase="walk";player.action=null;
      const clean=clamp(100-(cs.total-cs.done)/12*100,0,100);
      cs.onProgress&&cs.onProgress(Math.round(clean));
      N().sfx.good();
    }
  }
}
function setMess(cleanliness){
  if(mode==="clean")return;
  const n=messCount(cleanliness,messItems.length);
  messItems.forEach((m,i)=>{m.visible=i<n;m.scale.setScalar(1);});
}

/* ---------- CZĄSTECZKI / POGODA ---------- */
let particlePool,particleData=[];
function initParticles(){
  const MAX=600;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(MAX*3),3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(new Float32Array(MAX*3),3));
  particlePool=new THREE.Points(geo,new THREE.PointsMaterial({size:0.14,
    vertexColors:true,transparent:true,opacity:0.95,depthWrite:false}));
  particlePool.frustumCulled=false;scene.add(particlePool);
  particleData=Array.from({length:MAX},()=>({life:0,x:0,y:-10,z:0,vx:0,vy:0,vz:0}));
}
function burst(x,y,z,color,count=10){
  if(!particlePool)return;
  const c=new THREE.Color(color);
  let spawned=0;
  for(let i=0;i<particleData.length&&spawned<count;i++){
    const p=particleData[i];if(p.life>0)continue;
    p.life=0.9+Math.random()*0.7;p.x=x;p.y=y;p.z=z;
    p.vx=(Math.random()-0.5)*1.6;p.vy=1.2+Math.random()*1.4;p.vz=(Math.random()-0.5)*1.6;
    const col=particlePool.geometry.attributes.color;
    col.setXYZ(i,c.r,c.g,c.b);spawned++;
  }
  particlePool.geometry.attributes.color.needsUpdate=true;
}
function updateParticles(dt){
  if(!particlePool)return;
  const pos=particlePool.geometry.attributes.position;
  particleData.forEach((p,i)=>{
    if(p.life>0){
      p.life-=dt;p.vy-=2.2*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      if(p.life<=0)p.y=-10;
    }
    pos.setXYZ(i,p.x,p.y,p.z);
  });
  pos.needsUpdate=true;
}
let weatherPts,weatherKind="sun";
function initWeather(){
  const MAX=900,arr=new Float32Array(MAX*3);
  for(let i=0;i<MAX;i++){
    arr[i*3]=(Math.random()-0.5)*70;arr[i*3+1]=Math.random()*26;arr[i*3+2]=(Math.random()-0.5)*70;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(arr,3));
  weatherPts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xbcd8f5,size:0.09,
    transparent:true,opacity:0.75,depthWrite:false}));
  weatherPts.frustumCulled=false;weatherPts.visible=false;scene.add(weatherPts);
}
function updateWeather(dt){
  if(!weatherPts||!weatherPts.visible)return;
  const pos=weatherPts.geometry.attributes.position;
  const fall=weatherKind==="rain"?17:2.6,drift=weatherKind==="rain"?2.2:0.8;
  const cx=camera.position.x,cz=camera.position.z;
  for(let i=0;i<pos.count;i++){
    let y=pos.getY(i)-fall*dt;
    let x=pos.getX(i)+Math.sin(performance.now()*0.001+i)*drift*dt;
    if(y<0)y=24;
    if(Math.abs(x-cx)>38)x=cx+(Math.random()-0.5)*70;
    let z=pos.getZ(i);
    if(Math.abs(z-cz)>38)z=cz+(Math.random()-0.5)*70;
    pos.setXYZ(i,x,y,z);
  }
  pos.needsUpdate=true;
}

/* ---------- DZIEŃ / NOC / POGODA ---------- */
function setTimeWeather(minutes,weather){
  weatherKind=weather||"sun";
  const h=minutes/60;
  const dayF=clamp(Math.sin((h-6)/12*Math.PI),0,1);       /* 6:00-18:00 dzień */
  const duskF=clamp(1-Math.abs(h-18.6)/1.6,0,1)+clamp(1-Math.abs(h-6.4)/1.4,0,1);
  const ang=(h-6)/12*Math.PI;
  const px=player?player.body.x:0,pz=player?player.body.z:0;
  sunDirVec.set(Math.cos(ang)*90,Math.max(10,Math.sin(ang)*95),38).normalize();
  updateSunShadow();
  sun.intensity=2.5*dayF*(weather==="rain"||weather==="cloud"?0.55:1);
  sun.color.setHSL(0.1,0.75,0.72-duskF*0.12);
  moon.position.set(px-50,70,pz-40);
  moon.intensity=0.55*(1-dayF);
  hemi.intensity=0.28+0.62*dayF;
  if(scene&&scene.environment){
    if(!envMats){envMats=new Set();scene.traverse(o=>{if(o.isMesh){
      const ms=Array.isArray(o.material)?o.material:[o.material];
      for(const mt of ms)if(mt&&"envMapIntensity" in mt)envMats.add(mt);}});}
    const ei=0.10+0.42*dayF;
    for(const mt of envMats)mt.envMapIntensity=ei;
  }
  const top=new THREE.Color(0x0a1230).lerp(new THREE.Color(0x3d7ac8),dayF);
  const bot=new THREE.Color(0x1a2340).lerp(new THREE.Color(0xd8ecfa),dayF);
  if(duskF>0.15){bot.lerp(new THREE.Color(0xff9a5c),duskF*0.55);
    top.lerp(new THREE.Color(0x5a4a8a),duskF*0.4);}
  if(weather==="rain"||weather==="cloud"){top.lerp(new THREE.Color(0x6a7684),0.55);
    bot.lerp(new THREE.Color(0xaab4be),0.55);}
  skyDome.material.uniforms.top.value.copy(top);
  skyDome.material.uniforms.bot.value.copy(bot);
  skyDome.material.uniforms.sunDir.value.copy(sunDirVec);
  skyDome.material.uniforms.cloudAmt.value=
    weather==="rain"?0.95:weather==="cloud"?0.85:weather==="snow"?0.7:0.5;
  if(renderer)renderer.toneMappingExposure=0.92+0.28*dayF+duskF*0.08;
  scene.fog.color.copy(bot);
  scene.fog.near=weather==="rain"?30:weather==="snow"?38:58;
  scene.fog.far=weather==="rain"?115:weather==="snow"?140:210;
  stars.material.opacity=0.9*(1-dayF)*(weather==="sun"?1:0.25);
  const night=1-dayF;
  for(const m of lampGlows){
    if(m.isPointLight)m.intensity=26*night;
    else m.emissiveIntensity=0.15+2.2*night;
  }
  if(neonLight)neonLight.intensity=18+22*night;
  for(const m of vehicleLightMats)m.emissiveIntensity=0.12+2.8*night*night;
  if(weatherPts){
    weatherPts.visible=weather==="rain"||weather==="snow";
    weatherPts.material.color.set(weather==="rain"?0xbcd8f5:0xffffff);
    weatherPts.material.size=weather==="rain"?0.075:0.13;
  }
}

/* ---------- LOKACJE / STREFY ---------- */
/* v8.2: odtworzenie zapisanej pozycji 3D (kontynuacja gry).
   Walidacja + zgodność strefy z zapisaną lokacją; przy niezgodności
   zostaje bezpieczny start z LOC_POS. Nie kasuje zapisu. */
function restorePos(pos){
  const v=validatePos3D(pos);
  if(!v||!player)return false;
  if(v.loc&&N()&&N().S&&v.loc!==N().S.loc)return false;
  if(N()&&N().S&&detectLoc(v.x,v.z)!==N().S.loc)return false;
  player.body.x=v.x;player.body.z=v.z;
  player.body.y=groundY(v.x,v.z);
  player.body.vx=player.body.vy=player.body.vz=0;
  player.heading=v.heading;camYaw=v.heading;
  player.action=null;mode="player";cleanState=null;autoTarget=null;
  camera.position.set(v.x-Math.sin(camYaw)*camDist,3.4,v.z-Math.cos(camYaw)*camDist);
  updateNPCAnchors();updateSunShadow();
  return true;
}
function setLocation(loc){
  const p=LOC_POS[loc];if(!p)return;
  player.body.x=p[0];player.body.z=p[1];
  player.body.y=groundY(p[0],p[1]);
  player.body.vx=player.body.vy=player.body.vz=0;
  player.heading=p[2];camYaw=p[2];
  player.action=null;mode="player";cleanState=null;autoTarget=null;
  camera.position.set(p[0]-Math.sin(camYaw)*camDist,3.4,p[1]-Math.cos(camYaw)*camDist);
  updateNPCAnchors();
  setMess(N().S.cleanliness==null?45:N().S.cleanliness);
  burst(p[0],1.6,p[1],0xff8fab,10);
}
function detectLoc(x,z){
  if(x>=-134&&x<=-110&&z>=-11&&z<=11){
    if(x<-122)return "home";
    if(z<-4)return "kitchen";
    if(z<3)return "makeup";
    return x<-116?"bedroom":"bathroom";
  }
  if(x>=-92&&x<=-64&&z>=-11&&z<=11){
    if(x<-84)return "artiaRec";
    if(x<-70)return "artia";
    return "locker";
  }
  if(x>=-45&&x<=-19&&z>=39.5&&z<=52.5)return "metro";
  if(x>=-12.5&&x<=8.5&&z>=43.8&&z<=50.2)return "metroWagon";
  if(x>=87.5&&x<=104.5&&z>=-48.5&&z<=-35.5)return "office";
  if(x>=134)return "paris";
  if(x>60&&x<82&&Math.abs(z)<=3.4)return "bridge";
  if(x>=82)return "beach";
  if(x>52)return "bulwary";
  let best="street",bd=1e9;
  for(const loc of["street","oldtown","cafe","restaurant","shop","mall","cinema",
                   "gym","theatre","park","lazienki","estate","station"]){
    const [lx,lz]=LOC_POS[loc],d=Math.hypot(lx-x,lz-z);
    if(d<bd){bd=d;best=loc;}
  }
  return bd<17?best:"street";
}
let zoneT=0,clockT=0;
function updateZone(dt){
  zoneT-=dt;if(zoneT>0)return;zoneT=0.5;
  if(!N()||N().dialogOpen||N().modalOpen)return;
  const loc=detectLoc(player.body.x,player.body.z);
  if(loc!==N().S.loc)N().setLocWalk(loc);
  updateNPCAnchors();
  clockT+=0.5;
  const clockSec=(N().modeCfg?N().modeCfg().clockSec:6)||6;
  if(clockT>=clockSec){clockT=0;N().advance(1);} /* tempo czasu zależy od trybu */
}

/* ---------- MINIMAPA ---------- */
let minimapT=0;
function drawMinimap(dt){
  minimapT-=dt;if(minimapT>0)return;minimapT=0.18;
  const cv=$("minimap");if(!cv||cv.classList.contains("hidden"))return;
  const g=cv.getContext("2d"),W=cv.width,H=cv.height;
  const px=player.body.x,pz=player.body.z,scale=1.15;
  const mx=x=>W/2+(x-px)*scale,mz=z=>H/2+(z-pz)*scale;
  g.clearRect(0,0,W,H);
  g.fillStyle="#22331f";g.fillRect(0,0,W,H);
  g.fillStyle="#3d4a3a";g.fillRect(mx(-60),mz(-52),124*scale,104*scale);
  g.fillStyle="#2e6f9e";g.fillRect(mx(62),0,18*scale,H);
  g.fillStyle="#565d66";
  g.fillRect(mx(-58),mz(-4.2),120*scale,8.4*scale);
  g.fillRect(mx(-4.2),mz(-51),8.4*scale,102*scale);
  g.fillStyle="#8a9098";g.fillRect(mx(58),mz(-3.2),26*scale,6.4*scale);
  g.fillStyle="#7b5ea7";g.fillRect(mx(-134),mz(-11),24*scale,22*scale);
  g.fillStyle="#ff4fa3";g.fillRect(mx(-92),mz(-11),28*scale,22*scale);
  g.fillStyle="#ffd166";
  for(const loc of Object.keys(LOC_POS)){
    const [lx,lz]=LOC_POS[loc];
    if(Math.abs(lx-px)>70||Math.abs(lz-pz)>70)continue;
    g.beginPath();g.arc(mx(lx),mz(lz),2.4,0,7);g.fill();
  }
  for(const who of Object.keys(npcs)){
    const c=npcs[who];if(!c.root.visible)continue;
    g.fillStyle="#5ad8f0";g.beginPath();
    g.arc(mx(c.body.x),mz(c.body.z),3.4,0,7);g.fill();
  }
  g.save();g.translate(W/2,H/2);g.rotate(Math.atan2(Math.sin(player.heading),-Math.cos(player.heading))+Math.PI);
  g.fillStyle="#ffffff";g.beginPath();
  g.moveTo(0,-8);g.lineTo(5.5,6);g.lineTo(-5.5,6);g.closePath();g.fill();g.restore();
  g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=2;
  g.beginPath();g.arc(W/2,H/2,W/2-2,0,7);g.stroke();
}


/* ---------- v8.0 FIZYKA RAPIER (Apache-2.0) + POSTPROCESSING (MIT) ----------
   Rapier: grawitacja, statyczne collidery z listy AABB świata, dynamiczne
   rekwizyty (tarcie/restytucja), kinematic character controller Nadii
   (kapsuła, autostep, slope, popychanie dynamicznych ciał).
   Przy błędzie ładowania gra zostaje na fizyce sim-core (fallback). */
async function initPhysics(){
  try{
    const R=await import("./lib/rapier.js");
    await R.init();
    RAPIER=R;
    physWorld=new R.World({x:0,y:-9.81,z:0});
    physWorld.timestep=1/60;
    /* podłoże świata */
    const ground=physWorld.createRigidBody(R.RigidBodyDesc.fixed());
    physWorld.createCollider(R.ColliderDesc.cuboid(400,0.5,400)
      .setTranslation(0,-0.5,0).setFriction(0.9),ground);
    /* statyczne collidery z AABB (ściany, meble, budynki) */
    for(const c of colliders){
      const w=Math.max(c.maxX-c.minX,0.05),d=Math.max(c.maxZ-c.minZ,0.05);
      const rb=physWorld.createRigidBody(R.RigidBodyDesc.fixed()
        .setTranslation((c.minX+c.maxX)/2,1.1,(c.minZ+c.maxZ)/2));
      physWorld.createCollider(R.ColliderDesc.cuboid(w/2,1.1,d/2)
        .setFriction(0.7),rb);
    }
    /* dynamiczne rekwizyty */
    for(const p of props){
      const rb=physWorld.createRigidBody(R.RigidBodyDesc.dynamic()
        .setTranslation(p.x,p.y,p.z)
        .setLinearDamping(0.15).setAngularDamping(0.35)
        .setCcdEnabled(p.kind==="ball"));
      const desc=(p.kind==="ball"?R.ColliderDesc.ball(p.r)
        :R.ColliderDesc.cuboid(p.r,p.r,p.r))
        .setRestitution(p.bounce||0.25)
        .setFriction(p.kind==="ball"?0.55:0.85)
        .setDensity(p.kind==="ball"?0.6:1.4);
      physWorld.createCollider(desc,rb);
      p.rb=rb;
    }
    /* kinematic character controller Nadii */
    const b=player.body;
    physChar=physWorld.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(b.x,b.y+0.87,b.z));
    physCharCol=physWorld.createCollider(
      R.ColliderDesc.capsule(0.55,0.32).setFriction(0.6),physChar);
    const cc=physWorld.createCharacterController(0.02);
    cc.setUp({x:0,y:1,z:0});
    cc.setMaxSlopeClimbAngle(50*Math.PI/180);
    cc.setMinSlopeSlideAngle(35*Math.PI/180);
    cc.enableAutostep(0.42,0.22,true);
    cc.enableSnapToGround(0.32);
    cc.setApplyImpulsesToDynamicBodies(true);
    cc.setCharacterMass(18);
    physChar.controller=cc;
    physReady=true;
    console.info("[Nadia3D] Rapier physics ready:",colliders.length,"static colliders,",props.length,"dynamic props");
  }catch(err){
    console.warn("[Nadia3D] Rapier niedostępny — fizyka sim-core",err);
    physReady=false;physWorld=null;
  }
}
/* Krok postaci przez Rapiera; zwraca prędkość poziomą albo null (fallback). */
function stepPlayerRapier(dt,input,speed,gy){
  if(!physReady)return null;
  const b=player.body;
  /* prędkość życzeniowa jak w sim-core (przyspieszenie/tarcie) */
  const accel=b.grounded?42:14;
  const k=clamp(accel*dt/Math.max(speed,0.001),0,1);
  if(input.x||input.z){b.vx=lerp(b.vx,input.x*speed,k);b.vz=lerp(b.vz,input.z*speed,k);}
  else{const f=b.grounded?Math.pow(0.0001,dt):Math.pow(0.4,dt);b.vx*=f;b.vz*=f;
    if(Math.hypot(b.vx,b.vz)<0.02){b.vx=0;b.vz=0;}}
  b.vy+=-22*dt;
  const oldY=b.y;
  let newY=b.y+b.vy*dt;
  if(newY<=gy){newY=gy;if(b.vy<0)b.vy=0;b.grounded=true;}else b.grounded=false;
  /* teleport (setLocation/sen): zsynchronizuj kapsułę */
  const cp=physChar.translation();
  if(Math.hypot(cp.x-b.x,cp.z-b.z)>2.5)
    physChar.setTranslation({x:b.x,y:b.y+0.87,z:b.z},true);
  const desired={x:b.vx*dt,y:newY-oldY,z:b.vz*dt};
  const cc=physChar.controller;
  cc.computeColliderMovement(physCharCol,desired);
  const mv=cc.computedMovement();
  const pos=physChar.translation();
  const nx=pos.x+mv.x,nz=pos.z+mv.z;
  physChar.setNextKinematicTranslation({x:nx,y:newY+0.87,z:nz});
  b.x=nx;b.z=nz;b.y=newY;
  if(cc.computedGrounded())b.grounded=true;
  return Math.hypot(b.vx,b.vz);
}
function stepPhysics(dt){
  if(!physReady)return;
  physAcc+=Math.min(dt,0.05);
  let n=0;
  while(physAcc>=1/60&&n<3){physWorld.step();physAcc-=1/60;n++;}
  if(n===3)physAcc=0;
  for(const p of props){
    if(!p.rb)continue;
    const tr=p.rb.translation(),rot=p.rb.rotation();
    p.x=tr.x;p.y=tr.y;p.z=tr.z;
    const lv=p.rb.linvel();p.vx=lv.x;p.vy=lv.y;p.vz=lv.z;
    p.mesh.position.set(tr.x,tr.y,tr.z);
    p.mesh.quaternion.set(rot.x,rot.y,rot.z,rot.w);
    p.spin+=Math.hypot(lv.x,lv.z)*dt*2.2;
  }
}
/* Postprocessing: GTAO + bloom + SMAA; auto-jakość i fallback. */
async function initPost(){
  if(lowQuality||qualityPreset().post===0)return;
  try{
    const [{EffectComposer},{RenderPass},{GTAOPass},{UnrealBloomPass},
           {SMAAPass},{OutputPass}]=await Promise.all([
      import("./lib/postprocessing/EffectComposer.js"),
      import("./lib/postprocessing/RenderPass.js"),
      import("./lib/postprocessing/GTAOPass.js"),
      import("./lib/postprocessing/UnrealBloomPass.js"),
      import("./lib/postprocessing/SMAAPass.js"),
      import("./lib/postprocessing/OutputPass.js")]);
    composer=new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene,camera));
    gtaoPass=new GTAOPass(scene,camera,Math.ceil(innerWidth/2),Math.ceil(innerHeight/2));
    gtaoPass.output=GTAOPass.OUTPUT.Default;
    gtaoPass.blendIntensity=0.85;
    gtaoPass.updateGtaoMaterial({radius:0.32,distanceExponent:1.2,
      thickness:1.0,scale:1.0,samples:16});
    composer.addPass(gtaoPass);
    bloomPass=new UnrealBloomPass(
      new THREE.Vector2(innerWidth,innerHeight),0.32,0.55,0.85);
    composer.addPass(bloomPass);
    composer.addPass(new SMAAPass(innerWidth,innerHeight));
    composer.addPass(new OutputPass());
    postReady=true;postLevel=autoStep>=1?Math.min(qualityPreset().post,1):qualityPreset().post;
    gtaoPass.enabled=postLevel>=2;
    if(bloomPass)bloomPass.enabled=postLevel>=1;
    composer.setPixelRatio(effectivePixelRatio());
    console.info("[Nadia3D] postprocessing GTAO+bloom+SMAA ready");
  }catch(err){
    console.warn("[Nadia3D] postprocessing niedostępny — zwykły render",err);
    composer=null;postReady=false;
  }
}
function renderFrame(){
  if(renderer)renderer.info.reset();
  if(postReady&&composer&&postLevel>0){
    try{composer.render();return;}
    catch(err){console.warn("[Nadia3D] composer error — fallback render",err);
      postReady=false;composer=null;}
  }
  renderer.render(scene,camera);
}

/* ---------- PĘTLA GŁÓWNA ---------- */
let lastT=performance.now(),fpsEMA=60,qualityT=0;
function loop(now){
  requestAnimationFrame(loop);
  try{loopBody(now);}catch(err){if(!loop._err){loop._err=1;showErr3D(err);console.error("[Nadia3D] loop",err);}}
}
function loopBody(now){
  const dtRaw=(now-lastT)/1000;
  const dt=clamp(dtRaw,0.001,0.05);lastT=now;
  /* prawdziwy czas klatki do auto-jakości (dt symulacji jest clampowane) */
  if(dtRaw>0&&dtRaw<2)fpsEMA=lerp(fpsEMA,1/dtRaw,0.05);
  if(document.hidden)return; /* pauza renderu przy ukrytej karcie */
  const t=now/1000;
  if(!started&&N()&&N().started)start3D();
  if(started){
    updatePlayer(dt,t);
    npcCheckT-=dt;
    if(npcCheckT<=0){npcCheckT=2.5;updateNPCAnchors();}
    for(const who of Object.keys(npcs))updateNPC(npcs[who],dt,t);
    updatePedestrians(dt,t);
    updateCulling(dt);
    updateCat(dt,t);
    updateZone(dt);
    /* drzwi otwierają się przy graczu */
    for(const d of doors){
      const near=Math.hypot(d.x-player.body.x,d.z-player.body.z)<2.1;
      d.open=lerp(d.open,near?1:0,1-Math.pow(0.001,dt));
      d.pivot.rotation.y=d.baseRy+d.open*1.85;
    }
    /* fizyka rekwizytów: Rapier albo fallback sim-core */
    if(physReady)stepPhysics(dt);
    else for(const p of props){
      stepProp(p,dt,groundY(p.x,p.z));
      const tmp={x:p.x,z:p.z,r:p.r,vx:p.vx,vz:p.vz};
      collideAll(tmp,colliders);p.x=tmp.x;p.z=tmp.z;p.vx=tmp.vx;p.vz=tmp.vz;
      p.mesh.position.set(p.x,p.y,p.z);
      if(p.kind==="ball"){p.mesh.rotation.x=p.spin;p.mesh.rotation.z=p.spin*0.4;}
      else p.mesh.rotation.y=p.spin*0.3;
    }
    /* v8.5: ruch uliczny, sygnalizacja, tramwaje z przystankami */
    updateTraffic(dt);
    if(water&&water.material.map){water.material.map.offset.y=(t*0.008)%1;
      water.material.map.offset.x=Math.sin(t*0.05)*0.02;}
    if(skyDome)skyDome.material.uniforms.time.value=t;
    updateParticles(dt);updateWeather(dt);
    updateCamera(dt);
    drawMinimap(dt);
    /* prompt interakcji */
    const it=mode==="player"?nearestInteract():null;
    const prompt=$("prompt");
    if(it&&!N().modalOpen&&!N().dialogOpen){
      $("promptText").textContent=it.label;
      prompt.classList.remove("hidden");
    }else prompt.classList.add("hidden");
    /* v8.2: dynamiczna jakość Auto — skalowanie rozdzielczości wg czasu
       klatki (szybko w dół, ostrożnie w górę = histereza), potem GTAO
       i cienie jako kolejne stopnie; odzyskiwanie przy zapasie FPS */
    qualityT+=dt;
    if(qualityT>1.2){
      qualityT=0;
      if(qualityMode==="auto"){
        if(fpsEMA<42){
          autoGoodChecks=0;
          if(dynScale>0.56)dynScale=Math.max(0.55,dynScale*0.82);
          else if(autoStep<2)autoStep++;
          applyQuality();
        }else if(fpsEMA>57){
          if(++autoGoodChecks>=3){
            autoGoodChecks=0;
            if(autoStep>0){autoStep--;applyQuality();}
            else if(dynScale<1){dynScale=Math.min(1,dynScale*1.12);applyQuality();}
          }
        }else autoGoodChecks=0;
      }
      updatePerfOverlay();
    }
  }else{
    /* tło ekranu startowego: powolny obrót nad miastem */
    const a=t*0.045;
    camera.position.set(Math.cos(a)*46,17+Math.sin(t*0.2)*3,Math.sin(a)*46);
    camera.lookAt(6,2,0);
    skyDome.position.copy(camera.position);stars.position.copy(camera.position);
    updateTraffic(dt);
    for(const who of Object.keys(npcs))if(npcs[who].root.visible)animateChar(npcs[who],dt,t);
    updatePedestrians(dt,t);
    updateCulling(dt);
    updateParticles(dt);updateWeather(dt);
  }
  renderFrame();
}

/* ---------- API dla game.js / phone.js ---------- */
function bubble(text,ms){
  const b=$("bubble3d");if(!b)return;
  b.textContent=text;b.classList.remove("hidden");
  clearTimeout(b._t);b._t=setTimeout(()=>b.classList.add("hidden"),ms||2600);
  player.talkT=1.8;
}
function start3D(){
  if(started)return;started=true;
  initParticles();initWeather();
  $("loading")&&$("loading").classList.add("hidden");
  $("minimap")&&$("minimap").classList.remove("hidden");
  if(isTouch)$("touchUI")&&$("touchUI").classList.remove("hidden");
  applyOutfit3D(player,OUTFIT3D[N().S.outfit]||OUTFIT3D["09"],N().S.outfit||"09");
  applyMakeup3D(player,N().S.look||"09");
  setLocation(N().S.loc||"home");
  if(N().S.pos3d)restorePos(N().S.pos3d);
  setTimeWeather(N().S.minutes,N().S.weather);
  updateNPCAnchors();
}
Object.assign(window.G3D,{
  start:start3D,
  setQuality,getQuality,
  setLocation,
  setTimeWeather,
  setMess,
  cleanSequence,
  playAction,
  bubble,
  setOutfit(id){applyOutfit3D(player,OUTFIT3D[id]||OUTFIT3D["09"],id);
    burst(player.body.x,1.4,player.body.z,0xff8fab,16);},
  setMakeup(id){applyMakeup3D(player,id);},
  talk(who){
    const c=who==="nadia"?player:npcs[who];
    if(c)c.talkT=2.2;
    if(who!=="nadia"&&npcs[who]&&npcs[who].root.visible){
      const c2=npcs[who];
      c2.heading=Math.atan2(player.body.x-c2.body.x,player.body.z-c2.body.z);
      player.heading=Math.atan2(c2.body.x-player.body.x,c2.body.z-player.body.z);
    }
  },
  goTo(x,z,cb){mode="auto";autoTarget={x,z,cb};},
  playerPos(){return {x:player.body.x,z:player.body.z,heading:player.heading};},
  restorePos,
  pedestrians:pedestrianInfo,
  traffic:trafficInfo,
  characters(){const sample=pedestrians.find(p=>p.c.modelRoot);
    return {ready:char3dReady,failed:char3dFailed,
    ped3d:pedestrians.filter(p=>p.c.modelRoot&&p.c.modelRoot.visible).length,
    pedModels:pedestrians.filter(p=>p.c.modelRoot).length,
    pedScale:sample?+sample.c.modelRoot.children[0].scale.y.toFixed(3):null,
    pedHeight:sample?sample.c.height:null,
    pedAnims:sample?Object.keys(sample.c.actions||{}):[],
    cat3d:!!(cat&&cat.mixer&&qualityMode!=="low"),
    catAnims:cat&&cat.actions?Object.keys(cat.actions):[]};},
  /* v8.2: diagnostyka wydajności (?perf=1 pokazuje licznik FPS) */
  perf(){
    const info=renderer?renderer.info:null;
    return {fps:Math.round(fpsEMA),frameMs:+(1000/Math.max(fpsEMA,0.01)).toFixed(2),
      drawCalls:info?info.render.calls:null,triangles:info?info.render.triangles:null,
      geometries:info?info.memory.geometries:null,textures:info?info.memory.textures:null,
      programs:info&&info.programs?info.programs.length:null,
      pixelRatio:renderer?renderer.getPixelRatio():null,
      quality:getQuality(),pedestrians:pedestrianInfo(),traffic:trafficInfo(),
      sceneStats:(()=>{let meshes=0,visible=0,pointLights=0;
        if(scene)scene.traverse(o=>{if(o.isMesh){meshes++;if(o.visible)visible++;}
          if(o.isPointLight)pointLights++;});
        return {meshes,visibleMeshes:visible,pointLights,cullables:cullables.length};})()};
  },
  snapshot(){
    renderFrame();
    return renderer.domElement.toDataURL("image/jpeg",0.85);
  },
  burstAtPlayer(color,count){burst(player.body.x,1.6,player.body.z,color||0xff8fab,count||14);},
});

/* start dopiero po wszystkich deklaracjach (tekstury, materiały) */
boot3D();
