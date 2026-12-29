/* Nadia: Rytm Miasta v6 — PRAWDZIWE 3D.
   Three.js (CDN, importmap) + fizyka z sim-core.js.
   Postacie artykułowane proceduralnie, świat: mieszkanie, Artia, miasto,
   bulwary nad Wisłą, metro, biurowiec, Paryż. Systemy: game.js (window.NADIA). */
import * as THREE from "three";
import {clamp,lerp,angleDelta,turnToward,makeBody,stepBody,jump,collideAll,
        stepProp,pushProp,messCount,OUTFIT3D,groundHeightAt} from "./sim-core.js";

const N=()=>window.NADIA;
const $=id=>document.getElementById(id);
const isTouch=matchMedia("(pointer:coarse)").matches;

/* ---------- układ świata: pozycje lokacji (x,z), obrót startowy ---------- */
const LOC_POS={
  home:[-128,2,2.6], bedroom:[-119,7,3.1], kitchen:[-116,-7.5,-1.6],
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
const colliders=[],interactables=[],doors=[],props=[],messItems=[],lampGlows=[];
let started=false,quality=1;
window.G3D={ready:false};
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
  renderer=new THREE.WebGLRenderer({antialias:!lowQuality,powerPreference:"high-performance",failIfMajorPerformanceCaveat:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,lowQuality?1:(isTouch?1.6:2)));
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=!lowQuality;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  wrap.appendChild(renderer.domElement);

  scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0xcfe4f5,55,190);
  camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.1,420);

  hemi=new THREE.HemisphereLight(0xcfe8ff,0x8a7a66,0.85); scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff2d8,2.4);
  sun.castShadow=true;
  sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
  sun.shadow.camera.left=-42;sun.shadow.camera.right=42;
  sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;
  sun.shadow.camera.far=220; sun.shadow.bias=-0.0006;
  scene.add(sun); scene.add(sun.target);
  moon=new THREE.DirectionalLight(0x9db8ff,0); scene.add(moon); scene.add(moon.target);

  /* niebo: gradientowa kopuła + gwiazdy */
  skyDome=new THREE.Mesh(new THREE.SphereGeometry(380,24,14),
    new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
      uniforms:{top:{value:new THREE.Color(0x3d7ac8)},bot:{value:new THREE.Color(0xd8ecfa)}},
      vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"uniform vec3 top;uniform vec3 bot;varying vec3 vP;"+
        "void main(){float h=clamp(normalize(vP).y*1.6+0.25,0.0,1.0);gl_FragColor=vec4(mix(bot,top,h),1.0);}"}));
  scene.add(skyDome);
  const starGeo=new THREE.BufferGeometry(),sp=[];
  for(let i=0;i<900;i++){const a=Math.random()*Math.PI*2,e=Math.random()*Math.PI*0.48+0.05,r=350;
    sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r);}
  starGeo.setAttribute("position",new THREE.Float32BufferAttribute(sp,3));
  stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:1.6,
    sizeAttenuation:false,transparent:true,opacity:0,fog:false}));
  scene.add(stars);

  buildWorld();
  buildCharacters();
  setupInput();
  addEventListener("resize",()=>{
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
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
  t.anisotropy=4;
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

/* ---------- pomocnicy budowy ---------- */
const MAT=(color,rough=0.85,metal=0)=>new THREE.MeshStandardMaterial(
  {color,roughness:rough,metalness:metal});
function box(parent,w,h,d,mat,x,y,z,o={}){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); if(o.ry)m.rotation.y=o.ry;
  if(o.rx)m.rotation.x=o.rx; if(o.rz)m.rotation.z=o.rz;
  m.castShadow=o.shadow!==false&&h>0.35; m.receiveShadow=true;
  parent.add(m);
  if(o.collide)addCollider(x,z,w,d,o.ry);
  return m;
}
function cyl(parent,rt,rb,h,mat,x,y,z,o={}){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,o.seg||18),mat);
  m.position.set(x,y,z);
  if(o.rx)m.rotation.x=o.rx; if(o.rz)m.rotation.z=o.rz; if(o.ry)m.rotation.y=o.ry;
  m.castShadow=o.shadow!==false&&h>0.4;m.receiveShadow=true;parent.add(m);
  if(o.collide)addCollider(x,z,Math.max(rt,rb)*2,Math.max(rt,rb)*2);
  return m;
}
function sph(parent,r,mat,x,y,z,o={}){
  const m=new THREE.Mesh(new THREE.SphereGeometry(r,o.seg||20,Math.max(10,(o.seg||20)*0.75|0)),mat);
  m.position.set(x,y,z);
  if(o.sx||o.sy||o.sz)m.scale.set(o.sx||1,o.sy||1,o.sz||1);
  m.castShadow=o.shadow!==false;m.receiveShadow=true;parent.add(m);return m;
}
function plane(parent,w,h,mat,x,y,z,o={}){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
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
  const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,14),mat);
  m.position.set(x,y,z);
  if(o.rx)m.rotation.x=o.rx; if(o.rz)m.rotation.z=o.rz; if(o.ry)m.rotation.y=o.ry;
  if(o.sx||o.sy||o.sz)m.scale.set(o.sx||1,o.sy||1,o.sz||1);
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function buildCharacter(who){
  const L=LOOK[who];
  /* matowa skóra i włosy — bez plastikowego połysku */
  const skin=MAT(L.skin,0.9), hairM=MAT(L.hair,0.82), hairHiM=MAT(L.hairHi,0.82);
  const female=who!=="piotrek";
  const root=new THREE.Group();
  root.scale.setScalar(L.height);
  const hips=new THREE.Group();hips.position.y=0.92;root.add(hips);
  const C={who,look:L,skinMat:skin,root,hips,body:makeBody(0,0,0.34),phase:Math.random()*6,
    action:null,actionT:0,talkT:0,speed:0,heading:0,anchor:null,wanderT:0,target:null,
    blinkT:1+Math.random()*3,blink:0,landT:0,wasGrounded:true,prevVy:0,
    hairStrands:[],eyeGroups:[],leanX:0,leanZ:0,prevVx:0,prevVz:0,prevHeading:0,
    idleSeed:Math.random()*20,weightShift:0};
  /* miękki cień kontaktowy (skaluje się z wysokością nad ziemią) */
  C.contactShadow=new THREE.Mesh(new THREE.CircleGeometry(0.34,24),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.30,depthWrite:false}));
  C.contactShadow.rotation.x=-Math.PI/2;C.contactShadow.position.y=0.02;
  C.contactShadow.visible=false;
  if(typeof scene!=="undefined"&&scene)scene.add(C.contactShadow);

  /* miednica + tors o proporcjach konkretnej osoby ze zdjęć */
  C.pelvis=sph(hips,0.148,MAT(0x222228,0.92),0,0.02,0,{sx:L.hip,sy:0.84,sz:0.84});
  sph(hips,0.105,C.pelvis.material,0,0.0,-0.048,{sx:L.hip*0.9,sy:0.76,sz:0.74});
  const torso=new THREE.Group();torso.position.y=0.06;hips.add(torso);C.torso=torso;
  C.abdomen=capsule(torso,0.122,0.16,MAT(0x333340,0.92),0,0.15,0,
    {sx:L.waist,sz:0.72});
  C.torsoMesh=capsule(torso,0.146,0.22,MAT(0x333340,0.92),0,0.34,0,
    {sx:(female?1.04:1.16)*L.chest,sz:0.78});
  C.shoulders=capsule(torso,0.078,0.24*L.shoulder,C.torsoMesh.material,0,0.475,0,
    {rz:Math.PI/2,sy:1,sz:0.8});
  capsule(torso,0.05,0.10,skin,0,0.52,-0.01,{sx:1.55,sz:0.78});
  if(female){C.chestL=sph(torso,0.072,C.torsoMesh.material,-0.062,0.36,0.08,{sy:0.9,sz:0.72});
             C.chestR=sph(torso,0.072,C.torsoMesh.material, 0.062,0.36,0.08,{sy:0.9,sz:0.72});}
  else{C.chestL=sph(torso,0.082,C.torsoMesh.material,-0.075,0.39,0.068,{sx:1.05,sy:0.72,sz:0.55});
       C.chestR=sph(torso,0.082,C.torsoMesh.material, 0.075,0.39,0.068,{sx:1.05,sy:0.72,sz:0.55});}
  /* dolna krawędź ubrania z grubością (ściągacz) */
  C.hem=new THREE.Mesh(new THREE.TorusGeometry(0.145,0.022,10,26),C.abdomen.material);
  C.hem.position.y=0.055;C.hem.rotation.x=Math.PI/2;C.hem.scale.set(1.02,0.78,1);
  C.hem.castShadow=true;torso.add(C.hem);
  /* warstwy ubrania (przebierane) */
  C.jacketL=box(torso,0.13,0.46,0.30,MAT(0x444455,0.85),-0.145,0.26,0.01);
  C.jacketR=box(torso,0.13,0.46,0.30,MAT(0x444455,0.85), 0.145,0.26,0.01);
  C.jacketBack=box(torso,0.34,0.46,0.07,MAT(0x444455,0.85),0,0.26,-0.125);
  C.coatMesh=cyl(hips,0.20,0.27,0.62,MAT(0xcbb59a,0.9),0,-0.24,0,{seg:20});
  C.skirtMesh=cyl(hips,0.17,0.30,0.5,MAT(0xb3122e,0.8),0,-0.22,0,{seg:22});
  C.hood=sph(torso,0.13,MAT(0xb8b0a4,0.95),0,0.47,-0.13,{sy:0.8,sz:0.7});
  C.tie=box(torso,0.055,0.34,0.02,MAT(0xc8102e,0.6),0,0.30,0.145);
  C.tieKnot=box(torso,0.05,0.055,0.03,MAT(0xa80e26,0.6),0,0.485,0.135);
  C.lapelL=box(torso,0.085,0.30,0.025,MAT(0x35363f,0.85),-0.085,0.37,0.128,{rz:0.38});
  C.lapelR=box(torso,0.085,0.30,0.025,MAT(0x35363f,0.85), 0.085,0.37,0.128,{rz:-0.38});
  C.collar=new THREE.Mesh(new THREE.TorusGeometry(0.075,0.020,8,22),MAT(0xf4f4f6,0.8));
  C.collar.position.set(0,0.515,0.01);C.collar.rotation.x=Math.PI/2-0.25;
  C.collar.castShadow=true;torso.add(C.collar);
  C.printPlane=plane(torso,0.19,0.19,new THREE.MeshStandardMaterial(
    {map:printTex("09"),transparent:true,roughness:0.9}),0,0.33,0.148);
  /* białe wykończenie dekoltu i ramiączka haltera „09” jak na zdjęciu Nadii */
  C.halterTrim=new THREE.Group();torso.add(C.halterTrim);
  const trimM=MAT(0xf4f2ec,0.9);
  for(const s of[-1,1]){
    const edge=box(C.halterTrim,0.018,0.20,0.012,trimM,s*0.072,0.415,0.128,{rz:s*0.62,shadow:false});
    edge.castShadow=false;
    const strap=capsule(C.halterTrim,0.013,0.13,trimM,s*0.085,0.53,0.055,{rz:s*0.45,rx:-0.35});
    strap.castShadow=false;
  }
  const trimBottom=box(C.halterTrim,0.24,0.016,0.012,trimM,0,0.135,0.118,{shadow:false});
  trimBottom.castShadow=false;
  C.halterTrim.visible=false;
  /* koszula zawiązana w pasie (Oliwia) */
  C.waistWrap=new THREE.Group();hips.add(C.waistWrap);
  const wrap=cyl(C.waistWrap,0.185,0.20,0.13,MAT(0x141418,0.95),0,0.06,0,{seg:20});
  wrap.scale.z=0.82;
  box(C.waistWrap,0.07,0.30,0.03,MAT(0x141418,0.95),-0.05,-0.12,0.155,{rz:0.12});
  box(C.waistWrap,0.07,0.26,0.03,MAT(0x141418,0.95),0.045,-0.10,0.155,{rz:-0.18});
  C.waistWrap.visible=false;
  /* biżuteria dokładnie jak na zdjęciach: warstwowe złote naszyjniki
     z owalnym medalionem (Nadia, Maja), cienkie bransoletki (Nadia) */
  const gold=MAT(0xc9a24a,0.38,0.85);
  C.necklaces=[];
  for(const [r,y,tilt] of[[0.072,0.475,1.25],[0.082,0.455,1.18],[0.092,0.435,1.12]]){
    const n=new THREE.Mesh(new THREE.TorusGeometry(r,0.0035,8,32),gold);
    n.position.set(0,y,0.04);n.rotation.x=tilt;torso.add(n);C.necklaces.push(n);
  }
  C.necklace=C.necklaces[1];
  C.medallion=cyl(torso,0.026,0.026,0.007,gold,0,0.345,0.132,{rx:Math.PI/2});
  C.medallion.scale.set(0.85,1,1.3); /* owalny medalion */
  /* piercing pępka z wiszącym łańcuszkiem (Nadia, topy odsłaniające brzuch) */
  C.navel=new THREE.Group();hips.add(C.navel);
  sph(C.navel,0.008,MAT(0xd8d8e2,0.3,0.85),0,0.115,0.128,{shadow:false});
  for(let i=0;i<3;i++)sph(C.navel,0.0045,MAT(0xd8d8e2,0.3,0.85),0,0.098-i*0.016,0.13,{shadow:false});
  sph(C.navel,0.007,MAT(0xd8d8e2,0.3,0.85),0,0.045,0.13,{shadow:false});

  /* głowa */
  const head=new THREE.Group();head.position.y=0.60;torso.add(head);C.head=head;
  cyl(head,0.042,0.047,0.10,skin,0,-0.03,0);
  const skull=sph(head,0.122,skin,0,0.10,0,{sx:L.faceW,sy:1.1,sz:0.96});
  sph(head,0.072,skin,0,0.015,0.042,{sx:L.jaw,sy:0.78,sz:0.88}); /* żuchwa */
  sph(head,0.030,skin,0,-0.012,0.078,{sx:0.88,sy:0.68,sz:0.78}); /* broda */
  for(const s of[-1,1])sph(head,0.034,skin,s*0.074,0.062,0.068,
    {sx:0.78*L.cheek,sy:0.72,sz:0.66}); /* kości policzkowe */
  /* oczy naturalnej wielkości, migdałowe; kreska ze skrzydełkiem tylko Nadia */
  const white=MAT(0xf6f1ea,0.55),iris=MAT(L.iris,0.5);
  C.eyes=[];
  for(const s of[-1,1]){
    const eyeG=new THREE.Group();eyeG.position.set(s*L.eyeGap,0.115,0.102);head.add(eyeG);
    C.eyeGroups.push(eyeG);
    sph(eyeG,0.0155*L.eye,white,0,0,0.002,{sx:1.3,sy:0.72,sz:0.5});
    sph(eyeG,0.0082*L.eye,iris,0,0,0.011,{sz:0.45});
    sph(eyeG,0.004,MAT(0x120c0a,0.5),0,0,0.016,{sz:0.45});
    const lid=sph(eyeG,0.016,skin,0,0.008,0.003,{sx:1.25,sy:0.5,sz:0.55});
    lid.castShadow=false;
    const lashN=who==="nadia"?6:4;
    for(let l=0;l<lashN;l++){
      const lash=box(eyeG,0.0025,0.011*L.lashes,0.0025,MAT(0x1a1214,0.8),
        -0.015+l*(0.03/(lashN-1)),0.013,0.011,{rz:-0.45+l*0.18,shadow:false});
      lash.castShadow=false;
    }
    /* kreska: Nadia mocna ze skrzydełkiem, reszta brak/ledwie widoczna */
    const liner=box(head,0.042,0.006,0.005,MAT(0x141014,0.7),s*(L.eyeGap+0.002),0.132,0.108,{rz:s*0.3});
    liner.castShadow=false;liner.visible=L.liner;C.eyes.push(liner);
    if(L.liner){const wing=box(head,0.02,0.005,0.005,MAT(0x141014,0.7),
      s*(L.eyeGap+0.028),0.14,0.102,{rz:s*0.65,shadow:false});wing.castShadow=false;
      C.eyes.push(wing);}
    /* brwi w kolorze i kształcie ze zdjęć */
    const brow=box(head,0.04,who==="nadia"?0.009:0.007,0.005,MAT(L.brow,0.9),
      s*L.eyeGap,0.156,0.104,{rz:-s*(who==="nadia"?0.04:0.14)});
    brow.castShadow=false;
    sph(head,0.024,skin,s*0.112,0.10,0,{sx:0.42,sy:0.78,sz:0.62}); /* ucho */
    if(L.hoop){const hoop=new THREE.Mesh(new THREE.TorusGeometry(L.hoop,0.0035,8,24),gold);
      hoop.position.set(s*0.118,0.10-L.hoop-0.012,0);hoop.rotation.y=Math.PI/2;head.add(hoop);}
    /* rumieniec ledwie widoczny — bez różowych plam */
    const blush=plane(head,0.04,0.026,new THREE.MeshStandardMaterial(
      {color:0xd98a76,transparent:true,opacity:0.07,roughness:1}),
      s*0.068,0.062,0.094,{ry:s*0.5});
    blush.castShadow=false;if(s<0)C.blushL=blush;else C.blushR=blush;
  }
  const nose=capsule(head,0.011*L.nose,0.018,skin,0,0.082,0.117,{rx:0.5});nose.castShadow=false;
  sph(head,0.014,skin,0,0.068,0.121,{sx:1.2*L.nose,sy:0.68,sz:0.78});
  for(const s of[-1,1])sph(head,0.004,MAT(0x8a5a4a,0.9),s*0.009,0.060,0.126,{shadow:false});
  /* usta w kolorze ze zdjęć: Nadia głęboka czerwień, reszta naturalne */
  C.lips=capsule(head,0.015,0.024*L.lipW,MAT(L.lip,0.68),0,0.034,0.104,
    {rz:Math.PI/2,sy:0.6,sz:0.52});
  capsule(head,0.012,0.019*L.lipW,C.lips.material,0,0.021,0.102,{rz:Math.PI/2,sy:0.58,sz:0.52});
  if(L.freckles)for(let i=0;i<22;i++){ /* piegi Basi: nos i policzki, stały układ */
    const fx=-0.055+(i%11)*0.011, fy=0.078+Math.floor(i/11)*0.014+((i*7)%3)*0.003;
    sph(head,0.0028,MAT(0xa8663a,0.95),fx,fy,0.108-Math.abs(fx)*0.35,{shadow:false});}
  if(who==="piotrek"){ /* mały kolczyk w lewym uchu */
    const earring=new THREE.Mesh(new THREE.TorusGeometry(0.011,0.003,8,18),MAT(0xc9ccd4,0.35,0.85));
    earring.position.set(0.118,0.072,0);earring.rotation.y=Math.PI/2;head.add(earring);}

  /* włosy dokładnie jak na zdjęciach każdej osoby */
  const hairG=new THREE.Group();head.add(hairG);C.hairG=hairG;
  const scalp=sph(hairG,0.128,hairM,0,0.128,-0.02,{sx:L.faceW+0.03,sy:1.04,sz:0.99});
  const strand=(x,z,r,l,mat,wave=0)=>{
    const pivot=new THREE.Group();pivot.position.set(x,0.20,z);hairG.add(pivot);
    capsule(pivot,r,l*0.55,mat||hairM,wave*0.3,-l*0.28,0,{sz:0.7,rz:wave});
    capsule(pivot,r*0.82,l*0.5,mat||hairM,-wave*0.4,-l*0.72,0.004,{sz:0.66,rz:-wave*1.4});
    capsule(pivot,r*0.6,l*0.3,mat||hairM,wave*0.2,-l-0.01,0.006,{sz:0.6,rz:wave});
    C.hairStrands.push({pivot,phase:Math.random()*6,vx:0,vz:0,
      restX:(Math.random()-0.5)*0.04,restZ:(Math.random()-0.5)*0.04});
    return pivot;
  };
  if(L.hairStyle==="longStraight"||L.hairStyle==="longWavy"){
    const len=L.hairLen, wave=L.hairStyle==="longWavy"?0.16:0.02;
    for(let i=0;i<8;i++){const a=-1.15+i*0.33;
      strand(Math.sin(a)*0.102,-Math.cos(a)*0.082,0.04,len*(0.94+((i*13)%5)*0.03),
        i%3===1?hairHiM:hairM,(i%2?wave:-wave));}
    for(const s of[-1,1]){
      strand(s*0.114,0.04,0.034,len*0.9,hairM,s*wave*0.6); /* pasma przy twarzy */
      strand(s*0.122,-0.025,0.038,len*0.96,s>0?hairHiM:hairM,-s*wave*0.5);
    }
    if(who==="nadia"){ /* przedziałek na środku jak na zdjęciu */
      const part=box(hairG,0.008,0.012,0.16,skin,0,0.238,0.01,{rx:0.35,shadow:false});
      part.castShadow=false;
      for(const s of[-1,1])capsule(hairG,0.026,0.09,hairM,s*0.055,0.185,0.085,{rz:s*0.55,sz:0.55});
    }
  }else if(L.hairStyle==="bun"){ /* Oliwia: wysoki kok, pasma przy twarzy */
    sph(hairG,0.068,hairHiM,0,0.275,-0.055,{sy:0.92});
    sph(hairG,0.05,hairM,0.02,0.30,-0.07);
    capsule(hairG,0.03,0.13,hairM,0,0.14,-0.125,{rx:0.22});
    for(const s of[-1,1])capsule(hairG,0.016,0.10,hairM,s*0.105,0.10,0.055,{rz:s*0.18,sz:0.6});
  }else if(L.hairStyle==="longCurls"){ /* Maja: bujne loki aż do pasa */
    for(let i=0;i<54;i++){
      const a=(i/54)*Math.PI*2, side=Math.cos(a), back=Math.sin(a);
      if(back>0.55&&Math.abs(side)<0.55)continue; /* twarz odsłonięta */
      const drop=0.12+((i*17)%10)*0.055+(back<0?0.22:0.1);
      sph(hairG,0.034+((i*7)%4)*0.006,i%4===1?hairHiM:hairM,
        side*(0.115+((i*11)%5)*0.012),0.20-drop,back*0.10-0.025);
    }
    sph(hairG,0.085,hairM,0,0.24,-0.03,{sy:0.85});
    for(const s of[-1,1])for(let i=0;i<6;i++)
      sph(hairG,0.04,i%2?hairHiM:hairM,s*(0.125+((i*7)%3)*0.014),0.06-i*0.105,0.03-((i*5)%3)*0.02);
  }else{ /* Piotrek: krótkie, ścięte boki, teksturowana góra */
    scalp.position.y=0.15;scalp.scale.set(0.9,0.82,0.95);
    for(let i=0;i<9;i++){
      const a=-0.9+i*0.225;
      capsule(hairG,0.02,0.045,i%3===1?hairHiM:hairM,
        Math.sin(a)*0.075,0.225+((i*7)%3)*0.008,Math.cos(a)*0.055-0.01,
        {rz:Math.sin(a)*0.5,rx:-0.25});
    }
  }

  /* ramiona */
  function arm(side){
    const sh=new THREE.Group();sh.position.set(side*0.20*L.shoulder,0.475,0);torso.add(sh);
    sph(sh,0.056*L.arm,skin,side*0.01,0.015,0,{sy:1.1}); /* bark */
    const upper=capsule(sh,0.041*L.arm,0.19,skin,0,-0.14,0,{sx:0.94,sz:1.0});
    sph(sh,0.042*L.arm,skin,0,-0.10,0.014,{sy:1.3,sz:0.85});
    const sleeve=capsule(sh,0.062,0.18,MAT(0x333340,0.85),0,-0.13,0);
    const cuff=new THREE.Mesh(new THREE.TorusGeometry(0.058,0.014,8,20),MAT(0x333340,0.85));
    cuff.position.y=-0.235;cuff.rotation.x=Math.PI/2;cuff.castShadow=true;sh.add(cuff);
    const el=new THREE.Group();el.position.y=-0.285;sh.add(el);
    sph(el,0.034,skin,0,0,-0.008); /* łokieć */
    capsule(el,0.035*L.arm,0.10,skin,0,-0.07,0);
    capsule(el,0.027,0.12,skin,0,-0.175,0); /* zwężenie do nadgarstka */
    const foreSleeve=capsule(el,0.050,0.17,MAT(0x333340,0.85),0,-0.115,0);
    const foreCuff=new THREE.Mesh(new THREE.TorusGeometry(0.044,0.012,8,20),MAT(0x333340,0.85));
    foreCuff.position.y=-0.215;foreCuff.rotation.x=Math.PI/2;foreCuff.castShadow=true;el.add(foreCuff);
    /* dłoń: śródręcze, palce o różnej długości, kciuk */
    const handG=new THREE.Group();handG.position.set(0,-0.255,0.004);el.add(handG);
    const hand=sph(handG,0.040,skin,0,-0.028,0,{sx:0.92,sy:1.3,sz:0.55});
    const fingerLen=[0.042,0.052,0.048,0.036];
    for(let f=0;f<4;f++){
      const fg=new THREE.Group();fg.position.set(-0.027+f*0.018,-0.075,0.002);handG.add(fg);
      capsule(fg,0.0075,fingerLen[f],skin,0,-fingerLen[f]/2,0);
      fg.rotation.x=-0.18; /* naturalne lekkie zgięcie */
    }
    const thumb=capsule(handG,0.009,0.038,skin,-side*0.040,-0.045,0.014,{rz:side*0.65,rx:-0.3});
    const bracelet=new THREE.Mesh(new THREE.TorusGeometry(0.038,0.0032,8,22),gold);
    bracelet.position.y=-0.235;bracelet.rotation.x=Math.PI/2;el.add(bracelet);
    return {sh,el,upper,sleeve,foreSleeve,hand,handG,bracelet,cuff,foreCuff};
  }
  C.armL=arm(-1);C.armR=arm(1);
  /* rekwizyty w dłoni: odkurzacz/ścierka, patelnia, pędzel */
  C.propVac=new THREE.Group();
  cyl(C.propVac,0.022,0.022,0.85,MAT(0x8a8f98,0.4,0.6),0,-0.42,0.1,{rx:0.5});
  box(C.propVac,0.26,0.09,0.16,MAT(0xd84a7a,0.5),0,-0.80,0.31);
  C.propVac.visible=false;C.armR.el.add(C.propVac);C.propVac.position.set(0,-0.29,0.02);
  C.propPan=new THREE.Group();
  cyl(C.propPan,0.11,0.09,0.035,MAT(0x222228,0.4,0.5),0,0,0.20);
  cyl(C.propPan,0.014,0.014,0.20,MAT(0x333338,0.5),0,0,0.05,{rx:Math.PI/2});
  C.propPan.visible=false;C.armR.el.add(C.propPan);C.propPan.position.set(0,-0.29,0.02);

  /* nogi */
  function leg(side){
    const hip=new THREE.Group();hip.position.set(side*0.092,-0.03,0);hips.add(hip);
    const thigh=capsule(hip,0.068*L.thigh,0.25,skin,0,-0.19,0,{sx:0.94,sz:1.0});
    sph(hip,0.062*L.thigh,skin,0,-0.13,0.016,{sy:1.45,sz:0.85});
    const pants=capsule(hip,0.090,0.25,MAT(0x222228,0.9),0,-0.20,0);
    const knee=new THREE.Group();knee.position.y=-0.43;hip.add(knee);
    sph(knee,0.048,skin,0,0,0.016,{sy:0.9}); /* rzepka */
    const shin=capsule(knee,0.041,0.24,skin,0,-0.20,0);
    sph(knee,0.047,skin,0,-0.11,-0.024,{sy:1.4,sz:0.82}); /* łydka */
    capsule(knee,0.030,0.10,skin,0,-0.345,-0.005); /* ścięgno Achillesa/kostka */
    const pantsLow=capsule(knee,0.070,0.25,MAT(0x222228,0.9),0,-0.20,0);
    const pantCuff=new THREE.Mesh(new THREE.TorusGeometry(0.066,0.015,8,20),MAT(0x222228,0.9));
    pantCuff.position.y=-0.345;pantCuff.rotation.x=Math.PI/2;pantCuff.castShadow=true;knee.add(pantCuff);
    /* stopa na pivocie kostki: przetaczanie pięta-palce przy chodzeniu */
    const ankle=new THREE.Group();ankle.position.set(0,-0.425,0);knee.add(ankle);
    const shoe=box(ankle,0.095,0.065,0.23,MAT(0xffffff,0.6),0,-0.012,0.04);
    const toe=sph(ankle,0.048,shoe.material,0,-0.018,0.145,{sx:0.95,sy:0.62,sz:1.0});
    const heel=box(ankle,0.09,0.075,0.07,shoe.material,0,-0.005,-0.055);
    const sole=box(ankle,0.10,0.026,0.26,MAT(0xe8e8ec,0.7),0,-0.052,0.045);
    for(let l=0;l<3;l++)box(ankle,0.07,0.008,0.018,MAT(0xd8d8de,0.8),0,0.026,0.03+l*0.035,{shadow:false});
    return {hip,knee,ankle,thigh,pants,shin,pantsLow,shoe,sole,pantCuff,shoeParts:[shoe,toe,heel]};
  }
  C.legL=leg(-1);C.legR=leg(1);
  root.traverse(m=>{if(m.isMesh){m.castShadow=true;}});
  return C;
}
function applyOutfit3D(C,o){
  const topM=o.camo?new THREE.MeshStandardMaterial({map:camoTex(),roughness:0.95})
                   :MAT(o.top,0.92);
  if(o.sequin){topM.metalness=0.35;topM.roughness=0.5;} /* połysk cekinów, bez świecenia */
  if(o.shirt)topM.color.set(o.shirt);
  C.torsoMesh.material=topM;
  /* crop top: odsłonięty brzuch jak na zdjęciach */
  if(C.abdomen)C.abdomen.material=o.crop?C.skinMat:topM;
  if(C.shoulders)C.shoulders.material=(o.sleeves==="jacket"||o.sleeves==="rolled")
    ?MAT(o.jacket,0.92):topM;
  if(C.hem){C.hem.material=topM;C.hem.position.y=o.crop?0.17:0.055;}
  if(C.chestL){C.chestL.material=topM;C.chestR.material=topM;}
  const botM=o.camo&&C.who==="maja"?MAT(o.bottom,0.9)
    :(o.camo?new THREE.MeshStandardMaterial({map:camoTex(),roughness:0.9}):MAT(o.bottom,0.9));
  C.pelvis.material=o.skirt?topM:botM;
  const sleeveM=(o.sleeves==="jacket"||o.sleeves==="rolled")?MAT(o.jacket,0.92):topM;
  /* Maja: koszulka moro na białym długim rękawie; Basia: podwinięte rękawy koszuli */
  const foreM=o.sleeves==="layered"?MAT(o.undershirt||0xf2f0ea,0.92):sleeveM;
  for(const a of[C.armL,C.armR]){
    a.sleeve.visible=o.sleeves!=="skin";
    a.sleeve.material=sleeveM;
    a.foreSleeve.visible=o.sleeves==="top"||o.sleeves==="jacket"||o.sleeves==="layered";
    a.foreSleeve.material=foreM;
    if(a.cuff){a.cuff.visible=o.sleeves!=="skin";a.cuff.material=sleeveM;}
    if(a.foreCuff){a.foreCuff.visible=a.foreSleeve.visible;
      a.foreCuff.material=foreM;}
    a.bracelet.visible=C.who==="nadia"; /* cienkie złote bransoletki ze zdjęć */
  }
  const wide=o.wide?1.28:1.0;
  for(const l of[C.legL,C.legR]){
    l.pants.material=botM;l.pantsLow.material=botM;
    l.pants.visible=!o.skirt;l.pantsLow.visible=!o.skirt&&!o.shorts;
    l.pants.scale.set(wide,1,wide);l.pantsLow.scale.set(wide,1,wide);
    if(o.shorts){l.pants.scale.y=0.55;l.pants.position.y=-0.11;}
    else{l.pants.scale.y=1;l.pants.position.y=-0.20;}
    const shoeM=MAT(o.shoes,0.75);
    l.shoe.material=shoeM;
    if(l.shoeParts)for(const p of l.shoeParts)p.material=shoeM;
    if(l.pantCuff){l.pantCuff.visible=!o.skirt&&!o.shorts;l.pantCuff.material=botM;
      l.pantCuff.scale.set(wide,wide,1);}
  }
  C.skirtMesh.visible=!!o.skirt;
  if(o.skirt){C.skirtMesh.material=topM;C.skirtMesh.scale.y=o.skirt/0.5;
    C.skirtMesh.position.y=-0.05-o.skirt/2;}
  const hasJacket=!!o.jacket&&!o.coat;
  C.jacketL.visible=C.jacketR.visible=C.jacketBack.visible=hasJacket;
  if(hasJacket){const jm=MAT(o.jacket,0.88);
    C.jacketL.material=jm;C.jacketR.material=jm;C.jacketBack.material=jm;}
  C.coatMesh.visible=!!o.coat;
  if(o.coat)C.coatMesh.material=MAT(o.jacket,0.92);
  C.hood.visible=!!o.hood;
  C.tie.visible=!!o.tie;
  if(C.tieKnot)C.tieKnot.visible=!!o.tie;
  if(C.lapelL){C.lapelL.visible=C.lapelR.visible=hasJacket;
    if(hasJacket){const lm=MAT(o.jacket,0.85);C.lapelL.material=lm;C.lapelR.material=lm;}}
  if(C.collar)C.collar.visible=!!o.tie||hasJacket;
  C.printPlane.visible=!!o.print;
  if(o.print)C.printPlane.material.map=printTex(o.print);
  if(C.halterTrim)C.halterTrim.visible=!!o.halter;
  if(C.waistWrap)C.waistWrap.visible=!!o.waistWrap;
  const jewelry=C.who==="nadia"||C.who==="maja";
  if(C.necklaces)for(const n of C.necklaces)n.visible=jewelry;
  C.medallion.visible=jewelry;
  C.navel.visible=C.who==="nadia"&&!!o.crop;
}
const MAKEUP3D={
  "09":{lip:0x9c1f28,liner:1,blush:0.08},natural:{lip:0xbf8578,liner:0.1,blush:0.06},
  stage:{lip:0xb01e32,liner:1.15,blush:0.14},pink:{lip:0xd97a92,liner:0.8,blush:0.16},
  dark:{lip:0x7a1622,liner:1.25,blush:0.1},fresh:{lip:0xc98f86,liner:0.08,blush:0.06},
};
function applyMakeup3D(C,lookId){
  const m=MAKEUP3D[lookId]||MAKEUP3D["09"];
  C.lips.material=MAT(lookId==="natural"&&C.look?C.look.lip:m.lip,0.68);
  for(const e of C.eyes){e.visible=m.liner>0.2;e.scale.set(1,m.liner,1);}
  if(C.blushL){C.blushL.material.opacity=m.blush;C.blushR.material.opacity=m.blush;}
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
  return {group:g,tail,body:makeBody(-126,4,0.22),target:null,t:0};
}

/* ---------- ANIMACJE PROCEDURALNE ---------- */
function poseReset(C){
  C.hips.position.y=0.92;C.hips.rotation.set(0,0,0);C.hips.position.x=0;
  C.torso.rotation.set(0,0,0);C.torso.scale.set(1,1,1);C.head.rotation.set(0,0,0);
  for(const a of[C.armL,C.armR]){a.sh.rotation.set(0,0,a===C.armL?0.10:-0.10);a.el.rotation.set(-0.12,0,0);}
  for(const l of[C.legL,C.legR]){l.hip.rotation.set(0,0,0);l.knee.rotation.set(0,0,0);
    if(l.ankle)l.ankle.rotation.set(0,0,0);}
  C.propVac.visible=false;C.propPan.visible=false;
}
function animateChar(C,dt,t){
  const sp=C.speed;
  /* długość kroku rośnie z prędkością; częstotliwość dobrana tak,
     by stopa w fazie podporu nie ślizgała się po podłożu */
  const stride=clamp(0.55+sp*0.16,0.55,1.85);
  if(sp>0.25&&C.body.grounded)C.phase+=dt*(sp/stride)*Math.PI;
  else C.phase+=dt*1.2;
  const ph=C.phase;
  /* lądowanie: wykryj przejście powietrze->ziemia */
  if(C.body.grounded&&!C.wasGrounded&&C.prevVy<-2.5)C.landT=1;
  C.wasGrounded=C.body.grounded;C.prevVy=C.body.vy;
  if(C.landT>0)C.landT=Math.max(0,C.landT-dt*3.2);
  /* bezwładność: pochylenie z przyspieszenia i skrętu (sprężyna) */
  const ax=dt>0?(C.body.vx-C.prevVx)/dt:0, az=dt>0?(C.body.vz-C.prevVz)/dt:0;
  C.prevVx=C.body.vx;C.prevVz=C.body.vz;
  const fwdX=Math.sin(C.heading),fwdZ=Math.cos(C.heading);
  const accF=clamp((ax*fwdX+az*fwdZ)*0.012,-0.16,0.22);
  const accS=clamp((ax*fwdZ-az*fwdX)*0.010,-0.14,0.14);
  const turnRate=dt>0?angleDelta(C.prevHeading,C.heading)/dt:0;
  C.prevHeading=C.heading;
  C.leanX=lerp(C.leanX,accF,1-Math.pow(0.001,dt));
  C.leanZ=lerp(C.leanZ,accS+clamp(turnRate*sp*0.012,-0.18,0.18),1-Math.pow(0.001,dt));
  /* mruganie */
  C.blinkT-=dt;
  if(C.blinkT<=0){C.blink=1;C.blinkT=2.2+Math.random()*3.4;}
  if(C.blink>0)C.blink=Math.max(0,C.blink-dt*7);
  const lidScale=1-Math.sin(Math.min(1,C.blink)*Math.PI)*0.88;
  for(const e of C.eyeGroups)e.scale.y=lidScale;
  poseReset(C);
  const moving=sp>0.25, run=sp>5.2;
  if(C.action){
    C.actionT+=dt;
    const a=C.action,at=C.actionT;
    if(a==="dance"){
      /* hip-hop: bounce, izolacje klatki i bioder, roll barków, head bob */
      const beat=at*7, b=Math.abs(Math.sin(beat));
      C.hips.position.y=0.84+b*0.11;
      C.hips.position.x=Math.sin(beat*0.5)*0.05;
      C.hips.rotation.y=Math.sin(beat*0.5)*0.5;
      C.hips.rotation.z=Math.sin(beat)*0.13;
      C.torso.rotation.y=-Math.sin(beat*0.5)*0.35;      /* izolacja: klatka przeciw biodrom */
      C.torso.rotation.x=0.12+Math.max(0,Math.sin(beat*2))*0.16; /* chest pop */
      C.torso.rotation.z=Math.sin(beat+0.6)*0.15;
      C.armL.sh.rotation.set(-2.3+Math.sin(beat)*0.85,0,0.75+Math.sin(beat*0.5)*0.3);
      C.armR.sh.rotation.set(-2.3+Math.cos(beat)*0.85,0,-0.75-Math.cos(beat*0.5)*0.3);
      C.armL.el.rotation.x=-0.7+Math.sin(beat*2)*0.55;
      C.armR.el.rotation.x=-0.7+Math.cos(beat*2)*0.55;
      C.legL.hip.rotation.x=Math.sin(beat)*0.6;
      C.legR.hip.rotation.x=-Math.sin(beat)*0.6;
      C.legL.knee.rotation.x=0.35+Math.max(0,-Math.sin(beat))*1.0;
      C.legR.knee.rotation.x=0.35+Math.max(0,Math.sin(beat))*1.0;
      if(C.legL.ankle)C.legL.ankle.rotation.x=-0.3+Math.sin(beat)*0.45;
      if(C.legR.ankle)C.legR.ankle.rotation.x=-0.3-Math.sin(beat)*0.45;
      C.head.rotation.z=Math.sin(beat)*0.18;
      C.head.rotation.x=Math.sin(beat*2)*0.10;
    }else if(a==="clean"){
      C.propVac.visible=true;
      C.torso.rotation.x=0.42+Math.sin(at*5)*0.08;
      C.armR.sh.rotation.x=-0.85+Math.sin(at*5)*0.38;
      C.armL.sh.rotation.x=-0.55+Math.sin(at*5+0.6)*0.3;
      C.armR.el.rotation.x=-0.25;C.armL.el.rotation.x=-0.4;
      C.head.rotation.x=0.35;
      C.legL.hip.rotation.x=Math.sin(at*5)*0.18;
      C.legR.hip.rotation.x=-Math.sin(at*5)*0.18;
    }else if(a==="cook"){
      C.propPan.visible=true;
      C.armR.sh.rotation.x=-0.95;C.armR.el.rotation.x=-0.5+Math.sin(at*6)*0.22;
      C.armR.sh.rotation.z=-0.2+Math.cos(at*6)*0.15;
      C.armL.sh.rotation.x=-0.4;C.head.rotation.x=0.28;
      C.torso.rotation.x=0.14;
    }else if(a==="shower"){
      C.armL.sh.rotation.set(-2.9,0,0.5);C.armR.sh.rotation.set(-2.9,0,-0.5);
      C.armL.el.rotation.x=-0.7+Math.sin(at*8)*0.45;
      C.armR.el.rotation.x=-0.7+Math.cos(at*8)*0.45;
      C.head.rotation.x=-0.25;C.hips.position.y=0.92+Math.sin(at*8)*0.015;
    }else if(a==="makeup"){
      C.armR.sh.rotation.x=-1.15;C.armR.el.rotation.x=-1.5+Math.sin(at*3)*0.18;
      C.armL.sh.rotation.x=-0.5;C.armL.el.rotation.x=-1.1;
      C.head.rotation.z=Math.sin(at*1.5)*0.1;C.head.rotation.x=0.08;
    }else if(a==="sit"||a==="relax"){
      C.hips.position.y=0.52;
      C.legL.hip.rotation.x=C.legR.hip.rotation.x=-1.5;
      C.legL.knee.rotation.x=C.legR.knee.rotation.x=1.45;
      C.torso.rotation.x=-0.12;C.armL.sh.rotation.x=-0.25;C.armR.sh.rotation.x=-0.25;
      C.head.rotation.x=-0.08+Math.sin(at*1.2)*0.04;
    }else if(a==="sleep"){
      C.hips.position.y=0.62;C.hips.rotation.x=-Math.PI/2+0.06;
      C.armL.sh.rotation.x=-0.4;C.armR.sh.rotation.x=-0.2;
      C.torso.scale.y=1+Math.sin(at*1.6)*0.02;
    }else if(a==="cat"){
      C.torso.rotation.x=0.55;C.hips.position.y=0.78;
      C.armR.sh.rotation.x=-1.0+Math.sin(at*4)*0.25;
      C.armL.sh.rotation.x=-0.7;C.head.rotation.x=0.4;
      C.legL.knee.rotation.x=0.5;C.legR.knee.rotation.x=0.5;
    }else if(a==="wave"){
      C.armR.sh.rotation.set(-2.9,0,-0.35);
      C.armR.el.rotation.z=Math.sin(at*9)*0.55;
      C.head.rotation.z=0.12;C.hips.position.y=0.92+Math.abs(Math.sin(at*4.5))*0.03;
    }else if(a==="talk"){
      C.armL.sh.rotation.x=-0.55+Math.sin(at*5.2)*0.3;
      C.armR.sh.rotation.x=-0.55+Math.cos(at*4.6)*0.3;
      C.armL.el.rotation.x=-0.8+Math.sin(at*7)*0.3;
      C.armR.el.rotation.x=-0.8+Math.cos(at*6.4)*0.3;
      C.head.rotation.z=Math.sin(at*2.6)*0.07;
      C.torso.rotation.y=Math.sin(at*2.2)*0.08;
    }else if(a==="gym"){
      const sq=(Math.sin(at*3.4)+1)/2;
      C.hips.position.y=0.92-sq*0.34;
      C.legL.hip.rotation.x=C.legR.hip.rotation.x=-sq*1.15;
      C.legL.knee.rotation.x=C.legR.knee.rotation.x=sq*1.7;
      C.armL.sh.rotation.x=C.armR.sh.rotation.x=-1.4+sq*0.5;
      C.torso.rotation.x=sq*0.4;
    }
    if(C.actionDur&&C.actionT>=C.actionDur){C.action=null;C.actionDur=0;}
  }else if(moving){
    /* naturalny cykl: faza podporu (noga prosta, stopa przetacza się
       pięta->palce) i wymachu (kolano zgina się, stopa unosi) */
    const legLen=0.86;
    const amp=Math.asin(clamp(stride*0.5/legLen,0.2,0.92));
    const gait=(leg,phase)=>{
      const s=Math.sin(phase), c=Math.cos(phase);
      leg.hip.rotation.x=s*amp;
      /* kolano: lekkie ugięcie przy obciążeniu + mocne zgięcie w wymachu */
      const swingFlex=Math.max(0,Math.sin(phase-2.2));
      leg.knee.rotation.x=0.06+swingFlex*swingFlex*(run?1.9:1.15)
        +Math.max(0,c)*0.10;
      /* kostka: dorsifleksja w podporze, wybicie z palców na końcu podporu */
      if(leg.ankle)leg.ankle.rotation.x=
        -s*amp*0.55+Math.max(0,-Math.sin(phase+0.5))*(run?0.75:0.5)
        -swingFlex*0.35;
      return s;
    };
    const sL=gait(C.legL,ph), sR=gait(C.legR,ph+Math.PI);
    /* ręce przeciwnie do nóg, łokcie bardziej zgięte w biegu */
    const armAmp=amp*(run?1.05:0.78);
    C.armL.sh.rotation.x=-sL*armAmp;
    C.armR.sh.rotation.x=-sR*armAmp;
    C.armL.sh.rotation.z=0.10+(run?0.10:0.03);
    C.armR.sh.rotation.z=-0.10-(run?0.10:0.03);
    C.armL.el.rotation.x=-(run?1.15:0.38)-Math.max(0,-sL)*(run?0.5:0.35);
    C.armR.el.rotation.x=-(run?1.15:0.38)-Math.max(0,-sR)*(run?0.5:0.35);
    /* miednica: roll, yaw i przesunięcie boczne; barki przeciwnie */
    C.hips.rotation.z=Math.sin(ph)*0.075;
    C.hips.rotation.y=Math.sin(ph)*0.13;
    C.hips.position.x=Math.sin(ph)*0.028;
    C.torso.rotation.y=-Math.sin(ph)*0.11;
    C.torso.rotation.z=-Math.sin(ph)*0.045;
    /* bounce: dwa uniesienia na cykl, niżej przy podwójnym podporze */
    const bounce=run?0.085:0.038;
    C.hips.position.y=0.92-Math.abs(Math.sin(ph))*bounce+(run?0.035:0.012);
    /* pochylenie do przodu z prędkością + bezwładność; głowa stabilizuje wzrok */
    C.torso.rotation.x=(run?0.24:0.06+sp*0.012)+C.leanX;
    C.hips.rotation.x=C.leanX*0.4;
    C.torso.rotation.z+=C.leanZ;
    C.head.rotation.x=-(run?0.14:0.04)-C.leanX*0.6+Math.sin(ph*2)*0.02;
    C.head.rotation.z=-C.leanZ*0.55;
  }else{
    /* idle: oddychanie, przenoszenie ciężaru z nogi na nogę, mikro-ruchy */
    const br=Math.sin(t*1.7+C.idleSeed);
    C.weightShift=Math.sin(t*0.35+C.idleSeed);
    C.torso.scale.y=1+br*0.012;
    C.torso.scale.x=1+br*0.008;
    C.hips.position.x=C.weightShift*0.035;
    C.hips.rotation.z=C.weightShift*0.045;
    C.hips.rotation.y=Math.sin(t*0.22+C.idleSeed)*0.05;
    C.legL.knee.rotation.x=0.05+Math.max(0,C.weightShift)*0.10;
    C.legR.knee.rotation.x=0.05+Math.max(0,-C.weightShift)*0.10;
    C.armL.sh.rotation.x=br*0.04;C.armR.sh.rotation.x=-br*0.04;
    C.armL.el.rotation.x=-0.16+br*0.03;C.armR.el.rotation.x=-0.16-br*0.03;
    C.head.rotation.y=Math.sin(t*0.45+C.idleSeed)*0.16;
    C.head.rotation.z=Math.sin(t*0.3+C.idleSeed)*0.035;
    C.hips.position.y=0.915+br*0.006;
    /* co jakiś czas poprawia włosy (tylko długowłose postacie) */
    if(C.hairStrands.length&&C.talkT<=0){
      const cyc=(t*0.11+C.idleSeed)%1;
      if(cyc<0.09){
        const k=Math.sin(cyc/0.09*Math.PI);
        C.armR.sh.rotation.set(-0.4-k*1.9,0,-0.25-k*0.5);
        C.armR.el.rotation.x=-0.4-k*1.5;
        C.head.rotation.z=k*0.14;
      }
    }
    if(C.talkT>0){
      C.talkT-=dt;
      C.armL.sh.rotation.x=-0.5+Math.sin(t*5.4)*0.28;
      C.armR.sh.rotation.x=-0.5+Math.cos(t*4.8)*0.28;
      C.armL.el.rotation.x=-0.85;C.armR.el.rotation.x=-0.85;
      C.head.rotation.z=Math.sin(t*2.8)*0.06;
    }
  }
  if(!C.body.grounded&&!C.action){
    /* powietrze: wznoszenie = nogi podciągnięte, opadanie = przygotowanie do lądowania */
    const vy=C.body.vy, rising=vy>0.5;
    const tuck=clamp(vy*0.09,-0.25,0.65);
    C.legL.hip.rotation.x=-0.45-tuck*0.5;
    C.legR.hip.rotation.x=rising?0.30:-0.25;
    C.legL.knee.rotation.x=0.85+tuck*0.6;
    C.legR.knee.rotation.x=rising?0.55:0.95;
    if(C.legL.ankle)C.legL.ankle.rotation.x=0.55;
    if(C.legR.ankle)C.legR.ankle.rotation.x=rising?0.6:0.25;
    C.armL.sh.rotation.z=0.95;C.armR.sh.rotation.z=-0.95;
    C.armL.sh.rotation.x=-0.6-tuck*0.4;C.armR.sh.rotation.x=-0.6-tuck*0.4;
    C.armL.el.rotation.x=-0.5;C.armR.el.rotation.x=-0.5;
    C.torso.rotation.x=0.14+C.leanX;
    C.head.rotation.x=-0.08;
  }
  /* miękkie lądowanie: ugięcie kolan i opadnięcie bioder ze sprężyną */
  if(C.landT>0&&C.body.grounded&&!C.action){
    const k=Math.sin(C.landT*Math.PI);
    C.hips.position.y-=k*0.13;
    C.legL.knee.rotation.x+=k*0.75;C.legR.knee.rotation.x+=k*0.75;
    C.legL.hip.rotation.x-=k*0.45;C.legR.hip.rotation.x-=k*0.45;
    if(C.legL.ankle)C.legL.ankle.rotation.x-=k*0.4;
    if(C.legR.ankle)C.legR.ankle.rotation.x-=k*0.4;
    C.torso.rotation.x+=k*0.28;
    C.armL.sh.rotation.x-=k*0.5;C.armR.sh.rotation.x-=k*0.5;
  }
  /* włosy: sprężyny pasm reagują na prędkość, skręt i bounce */
  if(C.hairStrands.length){
    const back=clamp(sp*0.045,0,0.5)+(C.body.grounded?0:clamp(-C.body.vy*0.03,-0.3,0.45));
    for(const s of C.hairStrands){
      const targetX=s.restX+back+Math.sin(t*2.1+s.phase)*0.03*(1+sp*0.25);
      const targetZ=s.restZ+C.leanZ*1.4+Math.cos(t*1.7+s.phase)*0.025;
      s.vx+=((targetX-s.pivot.rotation.x)*42-s.vx*7.5)*dt;
      s.vz+=((targetZ-s.pivot.rotation.z)*42-s.vz*7.5)*dt;
      s.pivot.rotation.x+=s.vx*dt;
      s.pivot.rotation.z+=s.vz*dt;
    }
  }
  C.root.position.set(C.body.x,C.body.y,C.body.z);
  C.root.rotation.y=C.heading;
  /* cień kontaktowy pod postacią */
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
  floorPlane(parent,w,d,MAT(color,1),x,z,0.015);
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
    capsule(parent,0.05*s,0.5*s,MAT(0x3e7d3a,0.9),
      x+Math.cos(a)*0.16*s,0.75*s,z+Math.sin(a)*0.16*s,{rz:Math.cos(a)*0.55,rx:-Math.sin(a)*0.55});
  }
}
function lampPost(parent,x,z,withLight){
  cyl(parent,0.05,0.07,4.4,MAT(0x2e3238,0.5,0.6),x,2.2,z,{collide:true});
  const bulb=sph(parent,0.16,new THREE.MeshStandardMaterial(
    {color:0xfff3cf,emissive:0xffca7a,emissiveIntensity:0.15,roughness:0.4}),x,4.5,z);
  lampGlows.push(bulb.material);
  if(withLight){
    const pl=new THREE.PointLight(0xffca7a,0,17,1.8);
    pl.position.set(x,4.4,z);parent.add(pl);lampGlows.push(pl);
  }
}
function building(parent,x,z,w,d,h,color,sign,signBg="#241239",face=1){
  const mat=new THREE.MeshStandardMaterial({map:facadeTex(color),roughness:0.9});
  const b=box(parent,w,h,d,mat,x,h/2,z,{collide:true});
  box(parent,w+0.4,0.35,d+0.4,MAT(0x3a3f47,0.9),x,h+0.17,z);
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

function buildApartment(g){
  floorPlane(g,24,22,new THREE.MeshStandardMaterial({map:woodTex(),roughness:0.75}),-122,0);
  rug(g,7,5,0x8e6bb5,-128,0); rug(g,4,3,0xd9a7b8,-119,7);
  floorPlane(g,12,7,new THREE.MeshStandardMaterial({map:tileTex(),roughness:0.5}),-116,-7.5,0.012);
  floorPlane(g,6,8,new THREE.MeshStandardMaterial({map:tileTex(),roughness:0.5}),-113,7,0.012);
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
  const sofaM=MAT(0x7b5ea7,0.95);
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
  cyl(g,0.24,0.28,0.1,MAT(0xff8fab,0.7),-124.5,0.05,8.6); /* miska kota */
  interact(-128,-2.2,2.2,"usiądź na kanapie",()=>sitAt(-128,-3.3,0,"relax"));
  interact(-124.5,8.6,1.8,"kot Puszek",()=>N().doHotspot("cat"));
  interact(-110.6,0,1.7,"wyjdź na osiedle",()=>N().travel("estate","walk"));
  interact(-126.4,-3.2,1.6,"naładuj telefon 🔌",()=>window.PHONE&&window.PHONE.charge());
  /* kuchnia */
  const cab=MAT(0x3e5a6b,0.7),top=MAT(0xe8e2d6,0.4);
  box(g,9,0.92,0.75,cab,-116,0.46,-10.5,{collide:true});
  box(g,9.1,0.06,0.85,top,-116,0.95,-10.5);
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
    g.add(m);messItems.push(m);
  }
  /* popychane pudełka */
  addProp(g,-125.5,6.5,0.30,0.25,0xb58a5a,"box");
  addProp(g,-129.5,-7,0.26,0.25,0x9a7a52,"box");
}
function addProp(g,x,z,r,bounce,color,kind){
  let mesh;
  if(kind==="ball"){mesh=sph(g,r,MAT(color,0.55),x,r,z);
    const stripe=new THREE.Mesh(new THREE.TorusGeometry(r*0.99,r*0.16,8,24),MAT(0xffffff,0.6));
    mesh.add(stripe);}
  else mesh=box(g,r*2,r*2,r*2,MAT(color,0.95),x,r,z);
  const p={mesh,x,y:r,z,vx:0,vy:0,vz:0,r,bounce,spin:0,kind};
  props.push(p);return p;
}

function buildArtia(g){
  floorPlane(g,28,22,new THREE.MeshStandardMaterial({map:parkietTex(),roughness:0.55}),-78,0);
  floorPlane(g,8,22,new THREE.MeshStandardMaterial({map:tileTex(),roughness:0.5}),-88,0,0.012);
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
  box(g,3.6,1.12,0.9,MAT(0xf2e9f5,0.6),-88,0.56,-3,{collide:true});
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
  floorPlane(g,340,170,new THREE.MeshStandardMaterial({map:grassTex(),roughness:1}),10,0,-0.05);
  floorPlane(g,124,104,new THREE.MeshStandardMaterial({map:paveTex(),roughness:0.95}),2,0,-0.02);
  const asphalt=MAT(0x33373d,0.95);
  box(g,122,0.04,8.4,asphalt,1,0.0,0,{shadow:false});
  box(g,8.4,0.04,102,asphalt,0,0.0,0,{shadow:false});
  const lineM=MAT(0xf2f2f2,0.8);
  for(let x=-56;x<60;x+=4)box(g,2,0.05,0.22,lineM,x,0.01,0,{shadow:false});
  for(let z=-48;z<50;z+=4)if(Math.abs(z)>6)box(g,0.22,0.05,2,lineM,0,0.01,z,{shadow:false});
  /* tory tramwajowe */
  for(const dz of[-2.1,2.1])for(const off of[-0.72,0.72])
    box(g,116,0.06,0.09,MAT(0x9aa2ac,0.35,0.8),0,0.02,dz+off,{shadow:false});
  /* Wisła + bulwary + most + plaża */
  water=plane(g,18,150,new THREE.MeshStandardMaterial({color:0x2e6f9e,roughness:0.12,
    metalness:0.35,transparent:true,opacity:0.92}),71,-0.18,0,{rx:-Math.PI/2});
  box(g,2.2,0.7,150,MAT(0x8a9098,0.9),61.2,0.1,0,{collide:false});
  box(g,2.2,0.7,150,MAT(0x8a9098,0.9),80.8,0.1,0);
  floorPlane(g,7,110,new THREE.MeshStandardMaterial({map:paveTex(),roughness:0.9}),57,0,0.01);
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
  floorPlane(g,30,30,new THREE.MeshStandardMaterial({map:grassTex(),roughness:1}),-34,28,0.005);
  floorPlane(g,30,26,new THREE.MeshStandardMaterial({map:grassTex(),roughness:1}),34,34,0.005);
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
  for(let x=-52;x<=56;x+=13){lampPost(g,x,5.2,x%26===0);lampPost(g,x,-5.2,false);}
  for(let z=-44;z<=44;z+=13){if(Math.abs(z)>7){lampPost(g,5.2,z,false);lampPost(g,-5.2,z,z%26===0);}}
  /* drzewa — instancing */
  const treePos=[];
  const treeZones=[[-46,-20,14,42,26],[22,46,22,46,20],[52,60,-46,46,16],[-56,-8,6,10,8],
    [-56,56,-10,-6,10],[84,102,-30,40,10],[-20,20,42,48,8]];
  for(const [x0,x1,z0,z1,n] of treeZones)
    for(let i=0;i<n;i++)treePos.push([x0+Math.random()*(x1-x0),z0+Math.random()*(z1-z0),
      0.85+Math.random()*0.6]);
  const trunkI=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13,0.2,1.9,8),
    MAT(0x6b4a2e,0.95),treePos.length);
  const canopyI=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.35,1),
    MAT(0x3e7d3a,0.95),treePos.length);
  const dummy=new THREE.Object3D(),col=new THREE.Color();
  treePos.forEach(([x,z,s],i)=>{
    dummy.position.set(x,0.95*s,z);dummy.scale.setScalar(s);dummy.rotation.y=i;
    dummy.updateMatrix();trunkI.setMatrixAt(i,dummy.matrix);
    dummy.position.y=(1.9+1.0)*s;dummy.updateMatrix();canopyI.setMatrixAt(i,dummy.matrix);
    canopyI.setColorAt(i,col.setHSL(0.29+Math.random()*0.05,0.5,0.3+Math.random()*0.14));
    addCollider(x,z,0.55,0.55);
  });
  trunkI.castShadow=canopyI.castShadow=true;
  g.add(trunkI);g.add(canopyI);
  /* tramwaj */
  tram=new THREE.Group();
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
  plane(tram,2.6,0.62,new THREE.MeshStandardMaterial({map:signTex("17 CENTRUM","#181818","#ffd166"),
    emissive:0xffffff,emissiveMap:signTex("17 CENTRUM","#181818","#ffd166"),emissiveIntensity:0.5}),
    5.56,2.5,0,{ry:Math.PI/2});
  tram.position.set(-40,0,2.1);g.add(tram);
}

function buildMetro(g){
  floorPlane(g,26,13,MAT(0x8a9098,0.9),-32,46);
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
  floorPlane(g,17,13,new THREE.MeshStandardMaterial({map:tileTex(),roughness:0.45}),96,-42);
  const H=3.2,W=MAT(0xd8dde2,0.95);
  wall(g,"z",-87.5,-48.5,-35.5,H,W);wall(g,"z",104.5,-48.5,-35.5,H,W);
  wall(g,"x",-48.5,87.5,104.5,H,W);wall(g,"x",-35.5,87.5,104.5,H,W,[ [95,96] ]);
  door(g,95,-35.5,Math.PI/2,0x5a646e);
  /* długa biała lada recepcji jak u Piotrka */
  box(g,7.5,1.12,1.0,MAT(0xf4f6f8,0.5),96,0.56,-44,{collide:true});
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
  floorPlane(g,44,40,new THREE.MeshStandardMaterial({map:paveTex(),roughness:0.95}),156,0,-0.02);
  floorPlane(g,44,10,new THREE.MeshStandardMaterial({map:grassTex(),roughness:1}),156,15,0.0);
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

/* ---------- POSTACIE W ŚWIECIE / NPC ---------- */
function buildCharacters(){
  player=buildCharacter("nadia");
  applyOutfit3D(player,OUTFIT3D["09"]);applyMakeup3D(player,"09");
  scene.add(player.root);
  for(const who of["piotrek","julia","basia","oliwia","maja"]){
    const c=buildCharacter(who);
    applyOutfit3D(c,NPC_OUTFIT[who]);
    if(who!=="piotrek")applyMakeup3D(c,"natural"); /* makijaż jak na ich zdjęciach */
    c.root.visible=false;scene.add(c.root);npcs[who]=c;
  }
  cat=buildCat();scene.add(cat.group);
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
  }else{
    c.wanderT-=dt;
    if(!c.target||c.wanderT<=0){
      const [ax,az]=LOC_POS[c.anchor]||[c.body.x,c.body.z];
      c.target={x:ax+1.6+(Math.random()-0.5)*7,z:az+0.8+(Math.random()-0.5)*7};
      c.wanderT=6+Math.random()*7;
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
  cat.group.position.set(b.x,Math.abs(Math.sin(t*9))*0.03*(sp>0.2?1:0),b.z);
  cat.tail.rotation.z=Math.sin(t*2.4)*0.35;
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
  const sp=stepBody(b,dt,input,speed,gy);
  collideAll(b,colliders);
  /* nie wchodź do wody poza mostem/plażą */
  if(b.x>60.5&&b.x<81.5&&Math.abs(b.z)>3.4&&b.y<0.4){
    b.x=b.x<71?60.5:81.5;b.vx=0;
  }
  b.y=Math.max(b.y,groundY(b.x,b.z));
  player.speed=(mode==="clean"&&cleanState&&cleanState.phase==="scrub")?0:sp;
  /* popychane obiekty */
  for(const p of props){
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
  sun.target.position.set(b.x,0,b.z);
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
  sun.position.set(px+Math.cos(ang)*90,Math.max(6,Math.sin(ang)*95),pz+38);
  sun.intensity=2.5*dayF*(weather==="rain"||weather==="cloud"?0.55:1);
  sun.color.setHSL(0.1,0.75,0.72-duskF*0.12);
  moon.position.set(px-50,70,pz-40);
  moon.intensity=0.55*(1-dayF);
  hemi.intensity=0.28+0.62*dayF;
  const top=new THREE.Color(0x0a1230).lerp(new THREE.Color(0x3d7ac8),dayF);
  const bot=new THREE.Color(0x1a2340).lerp(new THREE.Color(0xd8ecfa),dayF);
  if(duskF>0.15){bot.lerp(new THREE.Color(0xff9a5c),duskF*0.55);
    top.lerp(new THREE.Color(0x5a4a8a),duskF*0.4);}
  if(weather==="rain"||weather==="cloud"){top.lerp(new THREE.Color(0x6a7684),0.55);
    bot.lerp(new THREE.Color(0xaab4be),0.55);}
  skyDome.material.uniforms.top.value.copy(top);
  skyDome.material.uniforms.bot.value.copy(bot);
  scene.fog.color.copy(bot);
  scene.fog.near=weather==="rain"?34:55;
  scene.fog.far=weather==="rain"?120:195;
  stars.material.opacity=0.9*(1-dayF)*(weather==="sun"?1:0.25);
  const night=1-dayF;
  for(const m of lampGlows){
    if(m.isPointLight)m.intensity=26*night;
    else m.emissiveIntensity=0.15+2.2*night;
  }
  if(neonLight)neonLight.intensity=18+22*night;
  if(weatherPts){
    weatherPts.visible=weather==="rain"||weather==="snow";
    weatherPts.material.color.set(weather==="rain"?0xbcd8f5:0xffffff);
    weatherPts.material.size=weather==="rain"?0.075:0.13;
  }
}

/* ---------- LOKACJE / STREFY ---------- */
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
  if(clockT>=6){clockT=0;N().advance(1);} /* czas płynie powoli */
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

/* ---------- PĘTLA GŁÓWNA ---------- */
let lastT=performance.now(),fpsEMA=60,qualityT=0;
function loop(now){
  requestAnimationFrame(loop);
  const dt=clamp((now-lastT)/1000,0.001,0.05);lastT=now;
  const t=now/1000;
  if(started){
    updatePlayer(dt,t);
    npcCheckT-=dt;
    if(npcCheckT<=0){npcCheckT=2.5;updateNPCAnchors();}
    for(const who of Object.keys(npcs))updateNPC(npcs[who],dt,t);
    updateCat(dt,t);
    updateZone(dt);
    /* drzwi otwierają się przy graczu */
    for(const d of doors){
      const near=Math.hypot(d.x-player.body.x,d.z-player.body.z)<2.1;
      d.open=lerp(d.open,near?1:0,1-Math.pow(0.001,dt));
      d.pivot.rotation.y=d.baseRy+d.open*1.85;
    }
    /* fizyka rekwizytów */
    for(const p of props){
      stepProp(p,dt,groundY(p.x,p.z));
      const tmp={x:p.x,z:p.z,r:p.r,vx:p.vx,vz:p.vz};
      collideAll(tmp,colliders);p.x=tmp.x;p.z=tmp.z;p.vx=tmp.vx;p.vz=tmp.vz;
      p.mesh.position.set(p.x,p.y,p.z);
      if(p.kind==="ball"){p.mesh.rotation.x=p.spin;p.mesh.rotation.z=p.spin*0.4;}
      else p.mesh.rotation.y=p.spin*0.3;
    }
    /* tramwaj */
    tramT+=dt;
    tram.position.x=-52+((tramT*7.5)%118);
    if(water)water.material.color.offsetHSL(0,0,Math.sin(t*0.8)*0.0006);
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
    /* jakość auto */
    fpsEMA=lerp(fpsEMA,1/Math.max(dt,0.001),0.04);
    qualityT+=dt;
    if(qualityT>4){
      qualityT=0;
      if(fpsEMA<27&&quality>0.55){
        quality-=0.22;
        renderer.setPixelRatio(Math.min(devicePixelRatio,2)*quality);
        if(quality<0.8)sun.castShadow=false;
      }
    }
  }else{
    /* tło ekranu startowego: powolny obrót nad miastem */
    const a=t*0.045;
    camera.position.set(Math.cos(a)*46,17+Math.sin(t*0.2)*3,Math.sin(a)*46);
    camera.lookAt(6,2,0);
    skyDome.position.copy(camera.position);stars.position.copy(camera.position);
    if(tram){tramT+=dt;tram.position.x=-52+((tramT*7.5)%118);}
    for(const who of Object.keys(npcs))if(npcs[who].root.visible)animateChar(npcs[who],dt,t);
    updateParticles(dt);updateWeather(dt);
  }
  renderer.render(scene,camera);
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
  applyOutfit3D(player,OUTFIT3D[N().S.outfit]||OUTFIT3D["09"]);
  applyMakeup3D(player,N().S.look||"09");
  setLocation(N().S.loc||"home");
  setTimeWeather(N().S.minutes,N().S.weather);
  updateNPCAnchors();
}
Object.assign(window.G3D,{
  start:start3D,
  setLocation,
  setTimeWeather,
  setMess,
  cleanSequence,
  playAction,
  bubble,
  setOutfit(id){applyOutfit3D(player,OUTFIT3D[id]||OUTFIT3D["09"]);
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
  snapshot(){
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL("image/jpeg",0.85);
  },
  burstAtPlayer(color,count){burst(player.body.x,1.6,player.body.z,color||0xff8fab,count||14);},
});

/* start dopiero po wszystkich deklaracjach (tekstury, materiały) */
boot3D();
