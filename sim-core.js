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
  /* chodniki wzdłuż ulicy poziomej (z=±7.4; v8.5 ulica poszerzona,
     pasy aut z=±5, tory tramwajowe z=±2.1) */
  [[-28,7.4],[30,7.4],[30,-7.4],[-28,-7.4]],
  /* chodniki wzdłuż ulicy pionowej (x=±7.4) */
  [[7.4,-30],[7.4,30],[-7.4,30],[-7.4,-30]],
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

/* ---------- v8.5: ruch uliczny i sygnalizacja ----------
   Miasto ma dwie główne ulice przecinające się w (0,0): poziomą (oś EW,
   z=0, tory tramwajowe z=±2.1, pasy aut z=±5) i pionową (oś NS, x=0,
   pasy x=±5). Ruch prawostronny. Czysta matematyka — testowalna w Node;
   game3d.js buduje tylko modele i woła stepVehicle/stepTram. */
export const TRAFFIC_COUNTS={low:4,medium:7,high:11,ultra:16};
export function trafficCountForPreset(name){
  return TRAFFIC_COUNTS[name]!=null?TRAFFIC_COUNTS[name]:TRAFFIC_COUNTS.medium;
}
/* Cykl sygnalizacji skrzyżowania centralnego (37 s):
   EW zielone 14 → żółte 3 → wszystko czerwone 1,5 → NS zielone 14 →
   żółte 3 → wszystko czerwone 1,5. Piesi przechodzą przez oś, która ma
   czerwone (pedCrossEW = przejście przez ulicę poziomą). */
export const LIGHT_CYCLE=37;
export function lightStateAt(t){
  const c=((t%LIGHT_CYCLE)+LIGHT_CYCLE)%LIGHT_CYCLE;
  let ew,ns;
  if(c<14){ew="green";ns="red";}
  else if(c<17){ew="yellow";ns="red";}
  else if(c<18.5){ew="red";ns="red";}
  else if(c<32.5){ew="red";ns="green";}
  else if(c<35.5){ew="red";ns="yellow";}
  else{ew="red";ns="red";}
  return {ew,ns,pedCrossEW:ew==="red",pedCrossNS:ns==="red",phase:c};
}
/* Podejścia do skrzyżowania: 0=wschód (jedzie +x), 1=północ (-z),
   2=zachód (-x), 3=południe (+z). Trasy definiujemy lokalnie dla
   podejścia 0 (pas z=+5, ruch prawostronny) i obracamy o k·90°. */
const APPROACH_ROT=[
  (x,z)=>[x,z],
  (x,z)=>[z,-x],
  (x,z)=>[-x,-z],
  (x,z)=>[-z,x],
];
export function vehicleRoute(approach,turn){
  const far=(approach%2===0)?58:50; /* EW dłuższa niż NS */
  let local;
  if(turn==="right")
    local=[[-far,5],[-11,5],[-7.2,5.5],[-5.4,7.4],[-5,11],[-5,50]];
  else if(turn==="left")
    local=[[-far,5],[-11,5],[-4,3.6],[1.6,0.6],[4.4,-3.2],[5,-9],[5,-50]];
  else
    local=[[-far,5],[-11,5],[11,5],[far,5]];
  const rot=APPROACH_ROT[approach&3];
  return local.map(([x,z])=>{const [rx,rz]=rot(x,z);return {x:rx,z:rz};});
}
/* Nowy pojazd: approach 0..3, turn straight/right/left, kind car/bus.
   rng wstrzykiwalny dla testów deterministycznych. */
export function spawnVehicle(opts={}){
  const rng=opts.rng||Math.random;
  const approach=opts.approach!=null?opts.approach:Math.floor(rng()*4);
  const kind=opts.kind||(rng()<0.14?"bus":"car");
  const turn=kind==="bus"?"straight":
    (opts.turn||(rng()<0.55?"straight":rng()<0.55?"right":"left"));
  const route=vehicleRoute(approach,turn);
  const start=route[0],next=route[1];
  const rot=APPROACH_ROT[approach&3];
  const [sx,sz]=rot(-8.8,5); /* linia zatrzymania przed przejściem */
  return {
    kind,approach,turn,axis:(approach%2===0)?"ew":"ns",
    x:start.x,z:start.z,
    heading:Math.atan2(next.x-start.x,next.z-start.z),
    dirX:Math.sign(next.x-start.x),dirZ:Math.sign(next.z-start.z),
    speed:opts.speed!=null?opts.speed:5+rng()*3,
    cruise:kind==="bus"?6.5+rng()*1.5:7.5+rng()*3.5, /* m/s ≈ 23–40 km/h */
    length:kind==="bus"?9.2:4.3,width:kind==="bus"?2.3:1.85,
    route,wp:1,stopX:sx,stopZ:sz,passedStop:false,done:false,
    color:opts.color!=null?opts.color:Math.floor(rng()*8),
    brake:0,waitT:0,
  };
}
/* Krok pojazdu. ctx: {light:{ew,ns}, obstacles:[{x,z,r}] (gracz/piesi),
   others:[pojazdy]}. Hamuje przed czerwonym/żółtym, przed pojazdem
   z przodu i przed pieszym/graczem na drodze; skręca po waypointach. */
export function stepVehicle(v,dt,ctx={}){
  if(v.done)return v;
  const fx=Math.sin(v.heading),fz=Math.cos(v.heading);
  let target=v.cruise;
  /* sygnalizacja: zatrzymaj się przed linią, dopóki oś nie ma zielonego */
  const light=ctx.light?ctx.light[v.axis]:"green";
  if(!v.passedStop){
    const along=(v.stopX-v.x)*v.dirX+(v.stopZ-v.z)*v.dirZ;
    if(along<-1.5)v.passedStop=true;
    else if(light!=="green"&&along<26){
      /* żółte tuż przed linią: jedź dalej, nie hamuj gwałtownie */
      if(!(light==="yellow"&&along<4))
        target=Math.min(target,clamp((along-2.6)*0.5,0,v.cruise));
    }
  }
  /* pojazd z przodu na tym samym pasie/trasię */
  for(const o of (ctx.others||[])){
    if(o===v||o.done)continue;
    const dx=o.x-v.x,dz=o.z-v.z;
    const ahead=dx*fx+dz*fz;
    if(ahead<=0)continue;
    const lateral=Math.abs(dx*fz-dz*fx);
    const gap=ahead-(v.length+o.length)/2;
    if(lateral<1.7&&gap<11)
      target=Math.min(target,clamp((gap-2.2)*0.75,0,Math.max(o.speed,0)+0.4));
  }
  /* piesi/gracz na drodze */
  for(const o of (ctx.obstacles||[])){
    const dx=o.x-v.x,dz=o.z-v.z;
    const ahead=dx*fx+dz*fz;
    if(ahead<-0.5)continue;
    const lateral=Math.abs(dx*fz-dz*fx);
    const dist=Math.hypot(dx,dz);
    if(lateral<1.55+(o.r||0.35)&&dist<10.5)
      target=Math.min(target,clamp((dist-3.4)*0.72,0,v.cruise));
  }
  /* skręt: zwolnij, gdy trasa wymaga mocnej zmiany kierunku */
  let wp=v.route[v.wp];
  if(wp){
    const want=Math.atan2(wp.x-v.x,wp.z-v.z);
    const bend=Math.abs(angleDelta(v.heading,want));
    if(bend>0.35)target=Math.min(target,2.9);
    else if(bend>0.15)target=Math.min(target,4.6);
  }
  const dv=target-v.speed;
  const accel=dv>0?2.1:6.0; /* przyspieszenie / hamowanie m/s² */
  v.brake=dv<-0.4?1:0;
  v.speed+=clamp(dv,-accel*dt,accel*dt);
  if(v.speed<0.02&&target<0.02){v.speed=0;v.waitT+=dt;}else v.waitT=0;
  if(wp){
    /* pure pursuit: celuj w punkt trasy przed sobą (lookahead rośnie
       z prędkością), waypoint zaliczaj też po minięciu jego płaszczyzny —
       inaczej auto przy prędkości okrąża waypoint zamiast skręcić */
    let tx=wp.x,tz=wp.z,look=clamp(v.speed*0.85,2.6,8.5),idx=v.wp;
    let px=v.x,pz=v.z;
    while(idx<v.route.length&&look>0){
      const p=v.route[idx],seg=Math.hypot(p.x-px,p.z-pz);
      if(seg>=look){tx=px+(p.x-px)*look/seg;tz=pz+(p.z-pz)*look/seg;look=0;}
      else{look-=seg;px=p.x;pz=p.z;tx=p.x;tz=p.z;idx++;}
    }
    const want=Math.atan2(tx-v.x,tz-v.z);
    const rate=clamp(1.25-v.speed*0.06,0.5,1.25);
    v.heading=angleDelta(0,turnToward(v.heading,want,rate*dt));
    const prev=v.route[v.wp-1]||wp;
    const segDx=wp.x-prev.x,segDz=wp.z-prev.z;
    const passed=(wp.x-v.x)*segDx+(wp.z-v.z)*segDz<0;
    if(Math.hypot(wp.x-v.x,wp.z-v.z)<2.3||passed)v.wp++;
  }
  v.x+=Math.sin(v.heading)*v.speed*dt;
  v.z+=Math.cos(v.heading)*v.speed*dt;
  if(v.wp>=v.route.length)v.done=true;
  return v;
}
/* Tramwaj na torach z=±2.1: przystanki, sygnalizacja EW, hamowanie
   przed postacią na torach. dir=+1 jedzie na wschód (z=+2.1),
   dir=-1 na zachód (z=-2.1). Zawraca na krańcach x=±54. */
export const TRAM_STOPS=[-26,18];
export function makeTram(dir){
  return {dir,x:dir>0?-54:54,z:dir>0?2.1:-2.1,speed:0,cruise:8.5,
    dwell:0,nextStop:0,length:11};
}
export function stepTram(tr,dt,ctx={}){
  const stops=tr.dir>0?TRAM_STOPS:TRAM_STOPS.slice().reverse();
  let target=tr.cruise;
  if(tr.dwell>0){
    tr.dwell-=dt;target=0;
    if(tr.dwell<=0)tr.nextStop++;
  }else{
    const stopX=stops[tr.nextStop];
    if(stopX!=null){
      const dist=(stopX-tr.x)*tr.dir;
      if(dist<-2)tr.nextStop++;
      else if(dist<30){
        target=Math.min(target,clamp(dist*0.42,0,tr.cruise));
        if(dist<0.5&&tr.speed<0.25){tr.dwell=4;target=0;}
      }
    }
    /* skrzyżowanie: tramwaj respektuje światła osi EW */
    const light=ctx.light?ctx.light.ew:"green";
    const toCross=(-8.8*tr.dir-tr.x)*tr.dir;
    if(light!=="green"&&toCross>0&&toCross<30&&
       !(light==="yellow"&&toCross<5))
      target=Math.min(target,clamp((toCross-4)*0.45,0,tr.cruise));
    /* postać na torach */
    for(const o of (ctx.obstacles||[])){
      const ahead=(o.x-tr.x)*tr.dir;
      if(ahead>0&&ahead<16&&Math.abs(o.z-tr.z)<1.7)
        target=Math.min(target,clamp((ahead-7.5)*0.6,0,tr.cruise));
    }
  }
  const dv=target-tr.speed;
  tr.speed+=clamp(dv,-3.4*dt,1.5*dt);
  if(tr.speed<0.02&&target<0.02)tr.speed=0;
  tr.x+=tr.dir*tr.speed*dt;
  if(tr.x>56){tr.dir=-1;tr.z=-2.1;tr.nextStop=0;tr.speed=0;}
  if(tr.x<-56){tr.dir=1;tr.z=2.1;tr.nextStop=0;tr.speed=0;}
  return tr;
}

/* ---------- v8.5: harmonogramy NPC ----------
   Jedno źródło prawdy o tym, kto gdzie jest o której godzinie.
   game.js (npcAt) i game3d.js (kotwice NPC) czytają tę samą tabelę
   przez most window.NADIA / import. Godziny [od, do) czasu gry. */
export const NPC_SCHEDULE={
  julia:  [[7.5,8,"cafe"],[8,18,"artiaRec"],[18,20,"mall"],[20,22,"restaurant"]],
  maja:   [[9,12,"park"],[12,16,"oldtown"],[16,20,"artia"],[20,22,"theatre"]],
  oliwia: [[8,9.5,"gym"],[9.5,13,"park"],[15,19.5,"artia"],[19.5,21,"bulwary"]],
  basia:  [[9,11,"shop"],[11,15,"cafe"],[15,18,"locker"],[18,20,"mall"],[20,22,"cinema"]],
  piotrek:[[8,10,"street"],[12,14,"cafe"],[16,17.5,"park"],[17.5,19.5,"bulwary"],[19.5,22,"bridge"],[22,24,"office"],[0,6,"office"]],
};
export function npcLocationAt(who,hour){
  const plan=NPC_SCHEDULE[who]||[];
  for(const [a,b,loc] of plan)if(hour>=a&&hour<b)return loc;
  return null;
}
export function npcAtLocation(loc,hour){
  for(const who of Object.keys(NPC_SCHEDULE))
    if(npcLocationAt(who,hour)===loc)return who;
  return null;
}
/* Co NPC robi w danym miejscu (animacja/reakcja w świecie 3D). */
export function npcActivityAt(who,loc){
  if(!loc)return "home";
  if(loc==="artia"||loc==="locker")return "dance";
  if(loc==="artiaRec"||loc==="office")return "work";
  if(loc==="cafe"||loc==="restaurant")return "sit";
  if(loc==="park"||loc==="bulwary"||loc==="bridge"||loc==="oldtown")return "walk";
  if(loc==="gym")return "train";
  if(loc==="mall"||loc==="shop")return "shop";
  if(loc==="cinema"||loc==="theatre")return "watch";
  return "idle";
}
