/* Nadia: Rytm Miasta v6 — rdzeń symulacji (fizyka ruchu, kolizje, garderoba 3D).
   Czysty JS bez zależności: używa go game3d.js (Three.js) i testy w Node. */

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
/* najkrótsza różnica kątów w radianach, zakres (-PI, PI] */
export function angleDelta(a,b){
  let d=(b-a)%(Math.PI*2);
  if(d>Math.PI)d-=Math.PI*2;
  if(d<=-Math.PI)d+=Math.PI*2;
  return d;
}
export function turnToward(current,target,maxStep){
  const d=angleDelta(current,target);
  if(Math.abs(d)<=maxStep)return target;
  return current+Math.sign(d)*maxStep;
}

/* Ciało fizyczne postaci/obiektu: pozycja, prędkość, promień, wysokość stóp. */
export function makeBody(x=0,z=0,r=0.35){
  return {x,y:0,z,vx:0,vy:0,vz:0,r,grounded:true,heading:0};
}

/* Krok fizyki: przyspieszenie z wejścia, tarcie, grawitacja, skok.
   input: {x,z} kierunek życzenia (znormalizowany lub 0), speed: m/s.
   groundY: wysokość podłoża pod ciałem. Zwraca prędkość poziomą. */
export const GRAVITY=-22;
export function stepBody(b,dt,input,speed,groundY=0){
  const accel=b.grounded?42:14;            // w powietrzu mniejsza kontrola
  const tx=input.x*speed, tz=input.z*speed;
  const k=clamp(accel*dt/Math.max(speed,0.001),0,1);
  if(input.x||input.z){
    b.vx=lerp(b.vx,tx,k); b.vz=lerp(b.vz,tz,k);
  }else{
    const f=b.grounded?Math.pow(0.0001,dt):Math.pow(0.4,dt); // tarcie o podłoże
    b.vx*=f; b.vz*=f;
    if(Math.hypot(b.vx,b.vz)<0.02){b.vx=0;b.vz=0;}
  }
  b.vy+=GRAVITY*dt;
  b.x+=b.vx*dt; b.z+=b.vz*dt; b.y+=b.vy*dt;
  if(b.y<=groundY){
    b.y=groundY;
    if(b.vy<0)b.vy=0;
    b.grounded=true;
  }else b.grounded=false;
  return Math.hypot(b.vx,b.vz);
}
export function jump(b,power=7.6){
  if(!b.grounded)return false;
  b.vy=power; b.grounded=false; return true;
}

/* Kolizja okręgu (rzut postaci) z AABB w płaszczyźnie XZ.
   box: {minX,maxX,minZ,maxZ}. Wypycha ciało i zeruje składową prędkości
   w stronę przeszkody (ślizganie się po ścianie). Zwraca true przy kolizji. */
export function collideCircleAABB(b,box){
  const cx=clamp(b.x,box.minX,box.maxX);
  const cz=clamp(b.z,box.minZ,box.maxZ);
  let dx=b.x-cx, dz=b.z-cz;
  const d2=dx*dx+dz*dz;
  if(d2>b.r*b.r)return false;
  if(d2>1e-9){
    const d=Math.sqrt(d2), push=(b.r-d)/d;
    b.x+=dx*push; b.z+=dz*push;
    const nx=dx/d, nz=dz/d, vn=b.vx*nx+b.vz*nz;
    if(vn<0){b.vx-=vn*nx; b.vz-=vn*nz;}
  }else{
    /* środek wewnątrz boxa: wypchnij najkrótszą drogą */
    const left=b.x-box.minX, right=box.maxX-b.x, near=b.z-box.minZ, far=box.maxZ-b.z;
    const m=Math.min(left,right,near,far);
    if(m===left){b.x=box.minX-b.r; if(b.vx>0)b.vx=0;}
    else if(m===right){b.x=box.maxX+b.r; if(b.vx<0)b.vx=0;}
    else if(m===near){b.z=box.minZ-b.r; if(b.vz>0)b.vz=0;}
    else{b.z=box.maxZ+b.r; if(b.vz<0)b.vz=0;}
  }
  return true;
}
export function collideAll(b,boxes){
  let hit=false;
  for(const box of boxes) if(collideCircleAABB(b,box)) hit=true;
  return hit;
}

/* Popychany obiekt fizyczny (pudełko, piłka): grawitacja, tarcie, odbicie. */
export function stepProp(p,dt,groundY=0){
  p.vy+=GRAVITY*dt;
  p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
  const floor=groundY+(p.r||0.25);
  if(p.y<floor){
    p.y=floor;
    p.vy=p.vy<-1.2?-p.vy*(p.bounce||0.25):0;
    const f=Math.pow(0.02,dt);
    p.vx*=f; p.vz*=f;
    if(Math.hypot(p.vx,p.vz)<0.03){p.vx=0;p.vz=0;}
  }
  p.spin=(p.spin||0)+Math.hypot(p.vx,p.vz)*dt*2.2;
}
/* Gracz wpada na obiekt: impuls proporcjonalny do prędkości gracza. */
export function pushProp(player,p){
  const dx=p.x-player.x, dz=p.z-player.z;
  const dist=Math.hypot(dx,dz), min=player.r+(p.r||0.25);
  if(dist>=min||dist<1e-6)return false;
  const nx=dx/dist, nz=dz/dist;
  p.x=player.x+nx*min; p.z=player.z+nz*min;
  const pv=player.vx*nx+player.vz*nz;
  if(pv>0){
    p.vx+=nx*pv*1.35; p.vz+=nz*pv*1.35;
    if(p.bounce>0.4)p.vy=Math.max(p.vy,pv*0.55); // piłka podskakuje
  }
  return true;
}

/* Bałagan: ile obiektów bałaganu widać przy danej czystości 0..100. */
export function messCount(cleanliness,total=12){
  return clamp(Math.round((100-clamp(cleanliness,0,100))/100*total),0,total);
}

/* Garderoba 3D: 13 stylizacji z v5 jako warstwy/kolory modelu 3D.
   top/bottom/shoes: kolory; sleeves: 'skin'|'top'|'jacket'; skirt: długość spódnicy/sukienki (0=brak);
   jacket: kolor narzuty lub null; hood: kaptur; coat: długi płaszcz; print: napis na torsie. */
export const OUTFIT3D={
  /* domyślna stylizacja ze zdjęcia: ciemnozielony halter „09” z białym
     wykończeniem, czarne szerokie spodnie, białe sneakersy */
  "09":   {top:0x0d3b2e,bottom:0x141418,shoes:0xf2f2f2,sleeves:"skin",skirt:0,jacket:null,print:"09",wide:true,crop:true,halter:true},
  pink:   {top:0xe8a0b8,bottom:0x9db8d6,shoes:0x1c1c20,sleeves:"skin",skirt:0,jacket:null,wide:true,crop:true},
  white:  {top:0xf6f4ef,bottom:0x1d1d22,shoes:0xffffff,sleeves:"skin",skirt:0,jacket:null,wide:true,crop:true},
  camo:   {top:0x151517,bottom:0x4a5a3a,shoes:0x1c1c20,sleeves:"top",skirt:0,jacket:null,camo:true,wide:true},
  paris:  {top:0xf3ead8,bottom:0x2c2f3a,shoes:0xffffff,sleeves:"jacket",skirt:0,jacket:0xe8dcc4,wide:false},
  hoodie: {top:0xb8b0a4,bottom:0x3a3f35,shoes:0xffffff,sleeves:"top",skirt:0,jacket:null,hood:true,wide:true},
  denim:  {top:0x0d3b2e,bottom:0x33506e,shoes:0xffffff,sleeves:"jacket",skirt:0,jacket:0x4a6d94,print:"09",wide:false,crop:true,halter:true},
  sport:  {top:0x22242c,bottom:0x22242c,shoes:0xf2f2f2,sleeves:"skin",skirt:0,jacket:null,wide:false,crop:true},
  home:   {top:0xd9c6e8,bottom:0xf0e6f5,shoes:0xf6c9d4,sleeves:"top",skirt:0,jacket:null,wide:true},
  coat:   {top:0x2a2320,bottom:0x1d1d22,shoes:0x3a2a1e,sleeves:"jacket",skirt:0,jacket:0xcbb59a,coat:true,wide:false},
  red:    {top:0xa81224,bottom:0xa81224,shoes:0x1c1c20,sleeves:"skin",skirt:0.55,jacket:null,wide:false},
  dress:  {top:0x101014,bottom:0x101014,shoes:0x1c1c20,sleeves:"skin",skirt:0.5,jacket:null,wide:false},
  stage:  {top:0x4a2a5e,bottom:0x241a30,shoes:0xf2f2f2,sleeves:"skin",skirt:0.35,jacket:null,sequin:true,wide:true,crop:true},
};

/* Wysokość podłoża: most nad Wisłą (łuk) i scena teatru, reszta płaska.
   bridge: {x0,x1,z0,z1,h}; stage: {minX,maxX,minZ,maxZ,h}. */
export function groundHeightAt(x,z,bridge,stage){
  let y=0;
  if(bridge&&x>=bridge.x0&&x<=bridge.x1&&z>=bridge.z0&&z<=bridge.z1){
    const t=(x-bridge.x0)/(bridge.x1-bridge.x0);
    y=Math.max(y,Math.sin(t*Math.PI)*bridge.h);
  }
  if(stage&&x>=stage.minX&&x<=stage.maxX&&z>=stage.minZ&&z<=stage.maxZ)
    y=Math.max(y,stage.h);
  return y;
}

/* ---------- v8.2: piesi przechodnie (trasy chodnikowe) ----------
   Zamknięte pętle po istniejących ulicach/strefach miasta (współrzędne
   świata game3d.js): chodniki wzdłuż głównych ulic, bulwary, park,
   Stare Miasto i Łazienki. Czysta matematyka — testowalna w Node. */
export const PED_ROUTES=[
  /* chodniki wzdłuż ulicy poziomej (z=±5.6, poza torami tramwajowymi) */
  [[-28,5.6],[30,5.6],[30,-5.6],[-28,-5.6]],
  /* chodniki wzdłuż ulicy pionowej (x=±5.6) */
  [[5.6,-30],[5.6,30],[-5.6,30],[-5.6,-30]],
  /* bulwary nad Wisłą (promenada x≈55–58, poza ławkami i barierką) */
  [[58.4,-38],[58.4,38],[54.8,38],[54.8,-38]],
  /* park: alejki wokół fontanny */
  [[-46,28],[-22,28],[-22,16],[-46,16]],
  /* Stare Miasto: deptak przed kamienicami */
  [[-20,-29],[8,-29],[8,-24],[-20,-24]],
  /* Łazienki: alejka przed Pałacem na Wodzie */
  [[24,24],[44,24],[44,32],[24,32]],
];
export function routeLength(route){
  let len=0;
  for(let i=0;i<route.length;i++){
    const a=route[i],b=route[(i+1)%route.length];
    len+=Math.hypot(b[0]-a[0],b[1]-a[1]);
  }
  return len;
}
/* Punkt na zamkniętej trasie po przebyciu `dist` metrów (zawija się).
   Zwraca {x,z,heading} — heading w konwencji gry: atan2(dx,dz). */
export function routePoint(route,dist){
  const total=routeLength(route);
  let d=((dist%total)+total)%total;
  for(let i=0;i<route.length;i++){
    const a=route[i],b=route[(i+1)%route.length];
    const seg=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<=seg||i===route.length-1){
      const t=seg>0?clamp(d/seg,0,1):0;
      return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,
        heading:Math.atan2(b[0]-a[0],b[1]-a[1])};
    }
    d-=seg;
  }
  return {x:route[0][0],z:route[0][1],heading:0};
}
/* Ilu pieszych ambientowych dla presetu jakości (gęstość miasta). */
export const PED_COUNTS={low:6,medium:10,high:16,ultra:24};
export function pedCountForPreset(name){
  return PED_COUNTS[name]!=null?PED_COUNTS[name]:PED_COUNTS.medium;
}

/* ---------- v8.2: stabilne cienie słońca ----------
   Środek frustum cieni przyciągany do siatki texeli mapy cieni, żeby
   cienie nie „pływały”/migotały, gdy kamera cieni podąża za graczem. */
export function snapShadowCenter(x,z,halfExtent,mapSize){
  const texel=(2*halfExtent)/Math.max(1,mapSize);
  return {x:Math.round(x/texel)*texel,z:Math.round(z/texel)*texel,texel};
}

/* ---------- v8.2: walidacja zapisanej pozycji 3D ----------
   Akceptuje tylko skończone liczby w granicach świata gry; zwraca
   znormalizowaną kopię albo null (uszkodzony zapis = start z lokacji). */
export const WORLD_BOUNDS={minX:-140,maxX:170,minZ:-65,maxZ:65};
export function validatePos3D(pos){
  if(!pos||typeof pos!=="object"||Array.isArray(pos))return null;
  const {x,z}=pos;
  if(typeof x!=="number"||typeof z!=="number"||!isFinite(x)||!isFinite(z))return null;
  if(x<WORLD_BOUNDS.minX||x>WORLD_BOUNDS.maxX||z<WORLD_BOUNDS.minZ||z>WORLD_BOUNDS.maxZ)return null;
  let heading=(typeof pos.heading==="number"&&isFinite(pos.heading))?pos.heading:0;
  heading=angleDelta(0,heading);
  const loc=(typeof pos.loc==="string"&&pos.loc)?pos.loc:null;
  return {x,z,heading,loc};
}
