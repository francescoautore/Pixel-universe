
/* ═══ v5.6 · Detriti di battaglia: schegge ai colpi, carichi riconoscibili, risucchio nel portellone, nubi eterne ═══ */
(function(){
 const TAU=Math.PI*2;
 const live=[];            // detriti in movimento (sessione)
 let lastT=performance.now();
 // forma dei carichi: indice merce → tipo di detrito
 const GOOD_KIND=['ore','food','tech','fuel','meds','alloy'];
 const KIND_COLOR={plate:'#7d8794',strut:'#5d6672',body:'#e9e4da',crate:'#b97a3e',ore:'#8a7258',food:'#7fbf6a',tech:'#3a4a5c',fuel:'#e08a3a',meds:'#f2f2ee',alloy:'#9fb7cf',credits:'#ffd35a',relic:'#c79bff'};
 const rnd=(k)=>rand(k);
 function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;r=Math.min(255,Math.round(r*f));g=Math.min(255,Math.round(g*f));b=Math.min(255,Math.round(b*f));return 'rgb('+r+','+g+','+b+')'}
 /* ── disegno di un singolo pezzo (coordinate locali, già ruotate) ── */
 const CARGO=new Set(['crate','ore','food','tech','fuel','meds','alloy','credits','relic','body']);
 // superstiti con la forma della loro specie (famiglia del piano corporeo) e il colore della loro pelle
 function paintAlien(c,s,spId,seed){
  const sp=typeof species!=='undefined'?species[spId]:null;if(!sp||spId===3)return false;
  const fam=Math.max(0,bodyPlans.indexOf(sp.body)),hue=sp.hue||0,body='hsl('+hue+' 45% 52%)',dark='hsl('+hue+' 40% 32%)',suit='#cfc8ba';
  const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x*s,y*s,w*s,h*s)},O=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x*s,y*s,rx*s,ry*s,0,0,TAU);c.fill()};
  c.strokeStyle=body;c.lineCap='round';c.lineWidth=.8*s;
  switch(fam){
   case 1:O(0,0,1.4,2.6,suit);O(0,-3.2,1.3,1.1,body);c.beginPath();c.moveTo(0,2.4*s);c.quadraticCurveTo(2.5*s,3.5*s,1.5*s,5*s);c.stroke();R(-2.6,-.6,1.4,.7,body);R(1.2,.4,1.4,.7,body);break; // rettiloide con coda
   case 2:O(0,.6,1.6,2.2,dark);O(0,-2.4,1.1,1,body);c.beginPath();for(const k of [-1,0,1]){c.moveTo(-1.4*s,k*1.1*s);c.lineTo(-3.2*s,(k*1.4+.6)*s);c.moveTo(1.4*s,k*1.1*s);c.lineTo(3.2*s,(k*1.4+.6)*s)}c.stroke();break; // insettoide a sei zampe
   case 3:c.fillStyle=body;c.beginPath();c.moveTo(0,-3.8*s);c.lineTo(1.6*s,-.4*s);c.lineTo(.8*s,3*s);c.lineTo(-.9*s,2.6*s);c.lineTo(-1.6*s,-.8*s);c.closePath();c.fill();R(-.4,-2.4,.8,2.6,'rgba(255,255,255,.35)');break; // silicoide cristallino
   case 4:O(0,-1.2,2.2,1.8,body);c.beginPath();for(let k=-2;k<=2;k++){c.moveTo(k*.8*s,.4*s);c.quadraticCurveTo((k*.8+.9)*s,2.2*s,(k*.7)*s,3.8*s)}c.stroke();break; // acquatico a tentacoli
   case 5:O(0,-2,2.6,1.4,body);R(-.7,-1,1.4,4,suit);O(0,-2.4,1.6,.6,dark);break; // fungino a cappello
   case 6:O(0,.4,1.3,2.3,suit);O(0,-2.6,1.1,1,body);R(.9,-2.8,1.2,.5,'#e0b040');c.fillStyle=body;c.beginPath();c.moveTo(-1.2*s,-.6*s);c.lineTo(-3.8*s,.6*s);c.lineTo(-1.2*s,1.2*s);c.moveTo(1.2*s,-.6*s);c.lineTo(3.8*s,.6*s);c.lineTo(1.2*s,1.2*s);c.fill();break; // aviano con ali e becco
   case 7:{const g=c.createRadialGradient(0,0,0,0,0,3.4*s);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'hsla('+hue+',90%,70%,.7)');g.addColorStop(1,'hsla('+hue+',90%,60%,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,3.4*s,0,TAU);c.fill();break} // energetico
   default:return false;
  }
  return true;
 }
 function paintPiece(c,kind,s,color,seed,spId){
  if(CARGO.has(kind))s/=1.8;
  if(kind==='body'&&spId!=null&&paintAlien(c,s,spId,seed))return;
  const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x*s,y*s,w*s,h*s)};
  switch(kind){
   case 'plate':{c.fillStyle=shade(color||KIND_COLOR.plate,1);c.beginPath();const k=seed%5;c.moveTo(-4*s,-3*s);c.lineTo((3+k*.3)*s,-4*s);c.lineTo(4*s,(1+k*.4)*s);c.lineTo(-1*s,3.5*s);c.lineTo(-4.5*s,1*s);c.closePath();c.fill();
    R(-3,-1,5,1,shade(color||KIND_COLOR.plate,.6));R(1,1,2,1,'#2a2f38');break}
   case 'strut':R(-5,-.8,10,1.6,KIND_COLOR.strut);R(-5,-.8,10,.6,'#8b95a3');R(-1,-1.4,1.2,2.8,'#444b55');break;
   case 'body':{ // superstite caduto in tuta: casco, busto, arti scomposti
    c.fillStyle='#d8d2c6';c.beginPath();c.arc(0,-3.4*s,1.5*s,0,TAU);c.fill();
    R(-.9,-3.9,1.8,.9,'#5a7a92');R(-1.3,-2,2.6,3.4,'#cfc8ba');R(-1.3,-.6,2.6,.6,'#9a3b32');
    c.strokeStyle='#bdb6a8';c.lineWidth=.9*s;c.lineCap='round';c.beginPath();
    c.moveTo(-1.2*s,-1.6*s);c.lineTo(-3*s,-.2*s);c.moveTo(1.2*s,-1.6*s);c.lineTo(2.8*s,-2.8*s);
    c.moveTo(-.7*s,1.4*s);c.lineTo(-1.6*s,4*s);c.moveTo(.7*s,1.4*s);c.lineTo(2*s,3.4*s);c.stroke();break}
   case 'crate':R(-3,-3,6,6,KIND_COLOR.crate);R(-3,-.4,6,.8,'#6b4422');R(-.4,-3,.8,6,'#6b4422');R(-3,-3,6,.8,'#d9a067');break;
   case 'ore':{c.fillStyle=KIND_COLOR.ore;c.beginPath();c.moveTo(-3*s,-2*s);c.lineTo(0,-3.4*s);c.lineTo(3.2*s,-1*s);c.lineTo(2.4*s,2.6*s);c.lineTo(-1.4*s,3*s);c.lineTo(-3.4*s,.6*s);c.closePath();c.fill();
    R(-1.6,-1.6,1.2,1.2,'#c9b48c');R(1,.4,1,1,'#e8d9a8');R(-.6,1.2,1,.8,'#5b4a3a');break}
   case 'food':R(-1.8,-3.2,3.6,6.4,KIND_COLOR.food);R(-1.8,-3.2,3.6,1,'#c8d6c2');R(-1.8,2.2,3.6,1,'#c8d6c2');R(-1.8,-.6,3.6,1.4,'#f1e59a');break;
   case 'tech':R(-3,-3,6,6,KIND_COLOR.tech);for(let i=-2;i<=2;i+=2){R(i-.3,-4,.6,1,'#e2c35a');R(i-.3,3,.6,1,'#e2c35a');R(-4,i-.3,1,.6,'#e2c35a');R(3,i-.3,1,.6,'#e2c35a')}R(-1.2,-1.2,2.4,2.4,'#6fe7ff');break;
   case 'fuel':R(-1.9,-3.6,3.8,7.2,KIND_COLOR.fuel);R(-1,-4.4,2,.9,'#5b5b5b');R(-1.9,-.4,3.8,.7,'#2b2b2b');R(-1.9,.6,3.8,.7,'#f3d35b');R(-1.2,-3.2,.7,6,'#ffb877');break;
   case 'meds':R(-3,-2.4,6,4.8,KIND_COLOR.meds);R(-.6,-1.8,1.2,3.6,'#d8343a');R(-1.8,-.6,3.6,1.2,'#d8343a');R(-3,1.8,6,.6,'#bdbdb8');break;
   case 'alloy':{c.fillStyle=KIND_COLOR.alloy;c.beginPath();c.moveTo(-3.6*s,1.6*s);c.lineTo(-2.4*s,-1.6*s);c.lineTo(2.4*s,-1.6*s);c.lineTo(3.6*s,1.6*s);c.closePath();c.fill();R(-2.2,-1.6,4.4,.7,'#e4f0ff');break}
   case 'credits':{c.fillStyle=KIND_COLOR.credits;c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6;c.lineTo(Math.cos(a)*2.4*s,Math.sin(a)*2.4*s)}c.closePath();c.fill();R(-.5,-1.2,1,2.4,'#9a7414');break}
   case 'relic':{c.fillStyle=KIND_COLOR.relic;c.beginPath();c.moveTo(0,-4*s);c.lineTo(1.6*s,0);c.lineTo(0,4*s);c.lineTo(-1.6*s,0);c.closePath();c.fill();R(-.4,-2,.8,4,'#f4e9ff');break}
   default:R(-1,-1,2,2,'#aab4c0');
  }
 }
 function glint(c,x,y,sz){c.fillStyle='rgba(255,255,240,.95)';c.fillRect(x-sz*1.6,y-sz*.25,sz*3.2,sz*.5);c.fillRect(x-sz*.25,y-sz*1.6,sz*.5,sz*3.2)}
 window.paintDebrisPiece=paintPiece;
 /* ── fasce e nubi: arco tangenziale alla stella ── */
 const bandCache=new Map();
 function bandPieces(o){
  let list=bandCache.get(o.key);if(list&&list.n===o.n)return list;
  list=[];list.n=o.n;
  for(let k=0;k<o.n;k++){
   const q=o.seed*13+k*7;
   const g=(rnd(q)+rnd(q+1)+rnd(q+2))/3-.5;               // densità maggiore al centro
   const v=((rnd(q+3)+rnd(q+4))/2-.5)*o.T;
   const big=k<o.corpses||rnd(q+5)<(o.junk?.16:.3);
   let kind='dust';
   if(big){const r=rnd(q+6);kind=k<o.corpses?'body':r<.45?'plate':r<.7?'strut':r<.82?'crate':r<.9?'ore':'alloy'}
   list.push({u:g*o.L,v,kind,big,s:big?(.7+rnd(q+8)*.6):1+rnd(q+9)*1.8,rot:rnd(q+10)*TAU,vr:(rnd(q+11)-.5)*1.4,ph:rnd(q+12)*TAU,drift:(rnd(q+13)-.5)*6,warm:k%7===0});
  }
  bandCache.set(o.key,list);return list;
 }
 // sprite dei pezzi già scuriti: disegnati una volta, poi solo copiati
 const darkCache=new Map();
 function darkSprite(kind,v){const key=kind+v;let cv=darkCache.get(key);if(cv)return cv;cv=document.createElement('canvas');cv.width=cv.height=40;const x=cv.getContext('2d');x.translate(20,20);paintPiece(x,kind,3,null,v);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,0,40,40);darkCache.set(key,cv);return cv}
 function paintDebrisBand(c,o,t,z){
  const list=bandPieces(o),R0=Math.max(1,o.R0);
  // alone tenue (−79%) allungato lungo l'orbita
  c.save();
  if(o.halo>0){
   const steps=6;
   for(let i=0;i<steps;i++){
    const u=(i/(steps-1)-.5)*o.L*.8,a=o.A0+u/R0,x=Math.cos(a)*R0,y=Math.sin(a)*R0,rr=o.T*1.25;
    const g=c.createRadialGradient(x,y,0,x,y,rr);
    const col=o.color||'#9fb4c8',n=parseInt(col.slice(1),16),rgb=(n>>16)+','+((n>>8)&255)+','+(n&255);
    g.addColorStop(0,'rgba('+rgb+','+o.halo.toFixed(3)+')');g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill();
   }
  }
  const minS=1.3/z*.5; // elementi della fascia: metà della grandezza di prima
  // ombre portate: ogni pezzo grande proietta un'ombra in direzione opposta alla stella (al centro del sistema)
  c.save();
  for(const p of list){if(!p.big)continue;
   const u=p.u+Math.sin(t*.05+p.ph)*p.drift,a=o.A0+u/R0,rr=R0+p.v,x=Math.cos(a)*rr,y=Math.sin(a)*rr,d=Math.hypot(x,y)||1,dx=x/d,dy=y/d;
   const r=Math.max(p.s*.5,minS*.5)*4.2,len=r*7,nx=-dy*r,ny=dx*r;
   c.fillStyle='rgba(2,4,12,.2)';c.beginPath();c.moveTo(x+nx,y+ny);c.lineTo(x+dx*len+nx*.3,y+dy*len+ny*.3);c.lineTo(x+dx*len-nx*.3,y+dy*len-ny*.3);c.lineTo(x-nx,y-ny);c.closePath();c.fill();
   c.beginPath();c.moveTo(x+nx*.8,y+ny*.8);c.lineTo(x+dx*len*.5+nx*.5,y+dy*len*.5+ny*.5);c.lineTo(x+dx*len*.5-nx*.5,y+dy*len*.5-ny*.5);c.lineTo(x-nx*.8,y-ny*.8);c.closePath();c.fill();
  }
  c.restore();
  for(const p of list){
   const u=p.u+Math.sin(t*.05+p.ph)*p.drift,a=o.A0+u/R0,rr=R0+p.v,x=Math.cos(a)*rr,y=Math.sin(a)*rr;
   const rot=p.rot+t*p.vr;
   if(p.big){
    const sc=Math.max(p.s*.5,minS*.5);
    const spr=darkSprite(p.kind,(p.ph*1000|0)%5),k=sc/3;c.save();c.translate(x,y);c.rotate(rot);c.drawImage(spr,-20*k,-20*k,40*k,40*k);c.restore(); // 40% più scuri, da sprite in cache
    // lampeggio: una faccia che ruotando prende la luce della stella
    const f=Math.sin(rot*2+p.ph);if(f>.985)glint(c,x,y,Math.max(.6,minS*.9));
   }else{
    const sz=Math.max(p.s*.45,minS),tw=.35+.35*Math.sin(t*1.3+p.ph);
    c.fillStyle=p.warm?'rgba(153,128,90,'+(tw+.15).toFixed(2)+')':'rgba(114,123,135,'+tw.toFixed(2)+')';
    c.save();c.translate(x,y);c.rotate(rot);c.fillRect(-sz,-sz*.35,sz*2,sz*.7);c.restore();
    if(Math.sin(rot*3+p.ph)>.993)glint(c,x,y,Math.max(.5,minS*.8));
   }
  }
  c.restore();
 }
 window.paintDebrisBand=paintDebrisBand;
 /* ── nubi permanenti lasciate dalle battaglie ── */
 const clouds=()=>state.debrisClouds??={};
 function addCloud(sys,x,y,wrecks,color){
  const list=clouds()[sys]??=[];
  const near=list.find(c=>Math.hypot(c.x-x,c.y-y)<600);
  if(near){const add=30+wrecks*14,w=near.n/(near.n+add);near.x=Math.round(near.x*w+x*(1-w));near.y=Math.round(near.y*w+y*(1-w));near.n=Math.min(260,near.n+add);near.c=Math.min(18,(near.c||0)+wrecks*2);bandCache.delete('dc'+sys+':'+near.seed);return near}
  const c={x:Math.round(x),y:Math.round(y),seed:(Math.random()*1e6)|0,n:60+wrecks*22,c:Math.min(14,2+wrecks*2),day:state.day,col:color||'#9fb4c8'};
  list.push(c);while(list.length>14)list.shift();return c;
 }
 function cloudOpts(sys,c){const R0=Math.max(300,Math.hypot(c.x,c.y));return {key:'dc'+sys+':'+c.seed,seed:c.seed,R0,A0:Math.atan2(c.y,c.x),L:Math.min(1400,320+c.n*3.2),T:60+Math.min(90,c.n*.25),n:c.n,color:c.col,halo:.17*.21,corpses:c.c,junk:true}}
 /* ── detriti vivi ── */
 const sysBattle=b=>b&&b.view==='system'&&b.anchor;
 const toWorld=(b,u)=>({x:b.anchor.x-combatWidth/2+u.x,y:b.anchor.y-combatHeight/2+u.y});
 function spawn(b,at,kind,n,o={}){
  if(live.length>420)live.splice(0,live.length-420);
  for(let i=0;i<n;i++){
   const a=Math.random()*TAU,sp=(o.speed||40)*(.4+Math.random());
   const jk=!o.tag&&o.species==null,spr=jk?28:8,sp2=jk?sp*(.6+Math.random()*1.4):sp,vk=jk?.25:1;
   live.push({sys:b?b.system:state.system,x:at.x+(Math.random()-.5)*spr,y:at.y+(Math.random()-.5)*spr,vx:Math.cos(a)*sp2+(o.vx||0)*vk,vy:Math.sin(a)*sp2+(o.vy||0)*vk,
    rot:Math.random()*TAU,vr:(Math.random()-.5)*5,kind:typeof kind==='function'?kind():kind,color:o.color,tag:o.tag||null,
    cx:o.cx??at.x,cy:o.cy??at.y,zone:o.zone||300,species:o.species,s:(o.s||(.8+Math.random()*.5))*(o.tag?.3:1),ph:Math.random()*TAU,born:performance.now(),pull:0});
  }
 }
 const junkKind=()=>{const r=Math.random();return r<.55?'plate':r<.85?'strut':'crate'};
 // colpi: schegge dallo scafo; distruzione: esplosione di rottami ed equipaggio
 const _dmg=damageCombatShip;
 damageCombatShip=function(b,ship,shot){
  const before=ship.hull;
  const r=_dmg.apply(this,arguments);
  try{
   if(sysBattle(b)&&!ship.drone&&state.mode==='system'&&b.system===state.system){
    const at=toWorld(b,ship),centre=b.anchor,col=ship.hostile?(b.color||'#9a8a8a'):'#7fa6c8';
    if(ship.hull<before&&Math.random()<.75)spawn(b,at,junkKind,1,{color:col,cx:centre.x,cy:centre.y,speed:30,vx:Math.cos(shot.angle||0)*20,vy:Math.sin(shot.angle||0)*20,zone:260});
    if(before>0&&ship.hull<=0){
     spawn(b,at,junkKind,5+((Math.random()*3)|0),{color:col,cx:centre.x,cy:centre.y,speed:70,zone:280});
     const spId=ship.hostile?(b.enemy!=null&&typeof civs!=='undefined'&&civs[b.enemy]?civs[b.enemy].speciesId:(hash(b.seed||7)%(typeof species!=='undefined'?species.length:8))):(typeof raceChoice==='function'?raceChoice()?.id??3:3);
     spawn(b,at,'body',1+((Math.random()*3)|0),{cx:centre.x,cy:centre.y,speed:45,zone:280,s:.8,species:spId});
     let wr=10;try{const e2=toWorld(b,{x:ship.x+(ship.size||40)*.5,y:ship.y});wr=Math.max(4,Math.hypot(e2.x-at.x,e2.y-at.y))}catch(e){}
     booms.push({x:at.x,y:at.y,r:wr,t0:performance.now(),sys:b.system,hostile:!!ship.hostile,seed:Math.random()*1e4,sparks:Array.from({length:26},()=>{const a=Math.random()*TAU,v=.6+Math.random()*1.6;return {a,v,l:.4+Math.random()*.7}})});
     if(booms.length>12)booms.shift();
     if(ship.hostile){b.debrisAt??=[];b.debrisAt.push(at)}
    }
   }
  }catch(e){}
  return r;
 };
 // fine battaglia: i carichi delle stive nemiche si spargono con la loro forma, poi la nube resta per sempre
 const _finish=finishBattle;
 finishBattle=function(outcome){
  const b=battle,sys=b?.system;
  const before=(state.wreckFields?.[sys]?.cargo||[]).slice(),scrap0=state.wreckFields?.[sys]?.scrap||0,cr0=state.wreckFields?.[sys]?.credits||0;
  const r=_finish.apply(this,arguments);
  try{
   if(b&&sysBattle(b)){
    const f=state.wreckFields?.[sys],centre=b.anchor,pts=b.debrisAt?.length?b.debrisAt:[centre];
    const pick=()=>pts[(Math.random()*pts.length)|0];
    if(f&&outcome==='victory'){
     f.cargo.forEach((q,g)=>{const add=q-(before[g]||0);if(add>0)spawn(b,pick(),GOOD_KIND[g]||'crate',Math.min(8,Math.ceil(add/2)),{tag:'cargo',cx:centre.x,cy:centre.y,speed:35,zone:240,s:1})});
     if(f.scrap>scrap0)spawn(b,pick(),'ore',Math.min(7,Math.ceil((f.scrap-scrap0)/4)),{tag:'scrap',cx:centre.x,cy:centre.y,speed:30,zone:240});
     if(f.credits>cr0)spawn(b,pick(),'credits',Math.min(6,Math.ceil((f.credits-cr0)/20)),{tag:'scrap',cx:centre.x,cy:centre.y,speed:30,zone:240});
     if(b.wreckCount)spawn(b,pick(),'relic',Math.min(3,b.wreckCount),{tag:'relic',cx:centre.x,cy:centre.y,speed:25,zone:220,s:.9});
    }
    const lost=(b.enemies||[]).filter(u=>u.hull<=0).length+(b.allies||[]).filter(u=>u.hull<=0&&!u.drone).length;
    if(lost>0){addCloud(sys,centre.x,centre.y,lost,b.color);save(0,false)}
    // v5.9.1: i rottami sciolti dello scontro confluiscono nella nube (niente «cappello» rotondo sopra la fascia)
    // v6.23: i rottami sciolti non spariscono più: vanno dove li porta l'inerzia e dopo ~10 minuti confluiscono nella nube
   }
  }catch(e){console.error(e)}
  return r;
 };
 /* ── raccolta: risucchio verso il portellone della nave ammiraglia ── */
 let tractor=null; // {until, tags:Set, sys}
 const sparks=[]; // lampi all'ingresso nel portellone
 function hatch(){const a=state.heading||0,k=systemShipScale||1;return {x:state.x-Math.sin(a)*9*k,y:state.y+Math.cos(a)*9*k,a}}
 function startTractor(tags,sys=state.system){
  if(state.mode!=='system'||sys!==state.system)return;
  let have=live.filter(p=>p.sys===sys&&tags.has(p.tag));
  if(!have.length){ // relitti lontani o dopo un caricamento: estrai i pezzi dalla nube più vicina
   const list=clouds()[sys]||[];const c=list.slice().sort((a,b)=>Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y))[0];
   const at=c?{x:c.x,y:c.y}:{x:state.x+Math.cos(state.playtime)*220,y:state.y+Math.sin(state.playtime)*220};
   const kinds=tags.has('cargo')?['crate','tech','food','fuel','meds','alloy']:tags.has('relic')?['relic']:['ore','credits','plate'];
   for(let i=0;i<9;i++)spawn(null,at,kinds[i%kinds.length],1,{tag:[...tags][0],cx:at.x,cy:at.y,speed:25,zone:200});
   have=live.filter(p=>p.sys===sys&&tags.has(p.tag));
  }
  // v5.9: il 30% di particelle in più viene aspirato (frammenti gemelli staccati dai pezzi già presenti)
  const extra=Math.ceil(have.length*.3);
  for(let i=0;i<extra;i++){const src=have[i%have.length];spawn(null,{x:src.x,y:src.y},src.kind,1,{tag:src.tag,cx:src.cx,cy:src.cy,speed:20,zone:src.zone,s:(src.s||1)/(src.tag?.3:1)*.8,species:src.species})}
  // v6.23: il raggio parte in ogni direzione: prende anche i rottami sciolti tutt'attorno (entro ~2000)
  const hh=hatch();have=live.filter(p=>p.sys===sys&&!p.pull&&(tags.has(p.tag)||(!p.tag&&Math.hypot(p.x-hh.x,p.y-hh.y)<2000)));
  have.sort((a,b)=>Math.hypot(a.x-hh.x,a.y-hh.y)-Math.hypot(b.x-hh.x,b.y-hh.y)).forEach((p,i)=>{p.pull=performance.now()+Math.min(i*70,6000)});
  tractor={until:performance.now()+10400,tags,sys,t0:performance.now()};
  if(typeof playSfx==='function')try{playSfx('chime')}catch(e){}
 }
 window.debrisTractor=tags=>startTractor(new Set(tags));
 const _recover=recoverWrecks;
 recoverWrecks=function(action){
  const sys=state.system;const f=state.wreckFields?.[sys];
  const had=f?{c:f.cargo.reduce((a,b)=>a+b,0),s:f.scrap,cr:f.credits}:null;
  const r=_recover.apply(this,arguments);
  try{const g=state.wreckFields?.[sys];const took=!had?false:!g?true:(action==='cargo'?g.cargo.reduce((a,b)=>a+b,0)<had.c:(g.scrap<had.s||g.credits<had.cr));
   if(took){startTractor(new Set(action==='cargo'?['cargo']:['scrap']),sys);const cl=clouds()[sys]||[];const c=cl.slice().sort((a,b)=>Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y))[0];if(c)c.looted=state.day}}catch(e){} // v6.24: nube depredata = gli spazzini possono mangiarla
  return r;
 };
 if(typeof window.relicSearch==='function'){const _rs=window.relicSearch;window.relicSearch=function(src){const r=_rs.apply(this,arguments);try{if(src==='wreck')startTractor(new Set(['relic']))}catch(e){}return r}}
 /* ── v6.23 · dove confluiscono i rottami vecchi: la nube più vicina, oppure se ne forma una nuova dove si radunano ── */
 let gatherAt=0,gatherCache=null;
 function gatherTarget(p){const nowP=performance.now();if(!gatherCache||nowP-gatherAt>2000){gatherAt=nowP;gatherCache={}}
  const key=p.sys;if(gatherCache[key]!==undefined)return nearestOf(gatherCache[key],p);
  const list=(clouds()[p.sys]||[]).map(c=>({x:c.x,y:c.y,c}));
  if(!list.length){const old=live.filter(q=>q.sys===p.sys&&!q.tag&&(nowP-q.born)>600000);
   if(old.length>=8){let x=0,y=0;for(const q of old){x+=q.x;y+=q.y}const c=addCloud(p.sys,x/old.length,y/old.length,0,old[0].color);list.push({x:c.x,y:c.y,c})}
   else if(old.length){let x=0,y=0;for(const q of old){x+=q.x;y+=q.y}list.push({x:x/old.length,y:y/old.length,c:null})}}
  gatherCache[key]=list;return nearestOf(list,p)}
 function nearestOf(list,p){let b=null,bd=1e18;for(const t of list){const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;b=t}}return b}
 function absorb(c,p){c.acc=(c.acc||0)+.35;if(c.acc>=1){c.n=Math.min(260,c.n+Math.floor(c.acc));c.acc%=1;if(p.kind==='body')c.c=Math.min(18,(c.c||0)+1);bandCache.delete('dc'+p.sys+':'+c.seed)}}
 /* ── fisica e disegno ── */
 function step(dt){
  const nowP=performance.now(),h=hatch();
  for(let i=live.length-1;i>=0;i--){
   const p=live[i];
   if(p.fade&&nowP>p.fade+2500){live.splice(i,1);continue}
   if(p.pull&&nowP>=p.pull&&p.sys===state.system){
    // come attratto da una calamita: parte piano, accelera sempre di più, una leggera spirale, entra nel portellone
    if(!p.mg){const d0=Math.hypot(h.x-p.x,h.y-p.y);p.mg={x0:p.x,y0:p.y,t0:nowP,dur:(700+Math.min(900,d0*2.2)+Math.random()*300)*2,sp:(Math.random()<.5?-1:1)*(.5+Math.random()*.7)}}
    const m=p.mg,k=Math.min(1,(nowP-m.t0)/m.dur),e=k*k*k,dx=h.x-m.x0,dy=h.y-m.y0,L=Math.hypot(dx,dy)||1,off=Math.sin(k*Math.PI)*L*.16*m.sp*(1-k*.6);
    p.x=m.x0+dx*e-dy/L*off;p.y=m.y0+dy*e+dx/L*off;p.rot+=dt*(3+k*16);p.shrink=1-.65*e;
    if(k>=1){live.splice(i,1);sparks.push({x:h.x,y:h.y,t:nowP});if(tractor)tractor.until=Math.max(tractor.until,nowP+800);continue}
    continue;
   }else if(!p.tag){
    // v6.23 · rottami sciolti: inerzia vera (attrito minimo), poi dopo ~10 minuti si radunano nella nube orbitale
    const age=(nowP-p.born)/1000;
    if(tractor&&tractor.sys===p.sys&&p.sys===state.system&&!p.pull&&Math.hypot(p.x-h.x,p.y-h.y)<2000)p.pull=nowP+Math.random()*600;
    if(age<600){const d=Math.pow(.98,dt);p.vx*=d;p.vy*=d}
    else{const tg=gatherTarget(p);if(tg){const dx=tg.x-p.x,dy=tg.y-p.y,d=Math.hypot(dx,dy)||1,ramp=Math.min(1,(age-600)/120);
      if(tg.c&&d<200){live.splice(i,1);absorb(tg.c,p);continue}
      p.vx+=dx/d*10*ramp*dt;p.vy+=dy/d*10*ramp*dt;const R=Math.hypot(p.x,p.y)||1;p.vx+=(-p.y/R)*5*ramp*dt;p.vy+=(p.x/R)*5*ramp*dt;const dd=Math.pow(.6,dt*ramp);p.vx*=dd;p.vy*=dd}}
   }else{
    // zona contenuta: attrito e richiamo dolce verso il centro dello scontro
    const dx=p.x-p.cx,dy=p.y-p.cy,d=Math.hypot(dx,dy);
    const drag=Math.pow(.55,dt);p.vx*=drag;p.vy*=drag;
    if(d>p.zone){p.vx-=dx/d*(d-p.zone)*.8*dt;p.vy-=dy/d*(d-p.zone)*.8*dt}
    // deriva lungo l'orbita (le nubi si allungano tangenzialmente alla stella)
    const R=Math.hypot(p.x,p.y)||1;p.vx+=(-p.y/R)*4*dt;p.vy+=(p.x/R)*4*dt;
   }
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
  }
  if(tractor&&nowP>tractor.until&&!live.some(p=>p.pull&&p.sys===state.system))tractor=null;
  while(sparks.length&&nowP-sparks[0].t>350)sparks.shift();
 }
 /* ── esplosione di una nave: lampo, palla di fuoco a lobi, onda d'urto, scintille, luce sull'ambiente, fumo ── */
 const booms=[];
 function drawBooms(c,z){
  const now=performance.now();
  for(let i=booms.length-1;i>=0;i--){const e=booms[i],t=(now-e.t0)/1000;if(t>3.2||e.sys!==state.system){if(t>3.2)booms.splice(i,1);continue}
   const R=e.r,k=Math.min(1,t/1.1),ease=1-Math.pow(1-k,3);
   c.save();c.globalCompositeOperation='lighter';
   // luce che illumina tutto intorno
   const L=R*(6+4*ease),la=Math.max(0,.55*(1-t/1.4));
   if(la>0){const g=c.createRadialGradient(e.x,e.y,0,e.x,e.y,L);g.addColorStop(0,'rgba(255,200,140,'+la.toFixed(3)+')');g.addColorStop(.3,'rgba(255,140,60,'+(la*.35).toFixed(3)+')');g.addColorStop(1,'rgba(255,100,40,0)');c.fillStyle=g;c.beginPath();c.arc(e.x,e.y,L,0,TAU);c.fill()}
   // lampo bianco iniziale
   if(t<.25){const a=1-t/.25,r=R*(1+t*8);const g=c.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,'rgba(255,255,255,'+a.toFixed(3)+')');g.addColorStop(.5,'rgba(255,240,210,'+(a*.6).toFixed(3)+')');g.addColorStop(1,'rgba(255,220,180,0)');c.fillStyle=g;c.beginPath();c.arc(e.x,e.y,r,0,TAU);c.fill()}
   // palla di fuoco a lobi
   if(t<1.6){const fa=Math.max(0,1-t/1.6);for(let j=0;j<7;j++){const an=j*.9+e.seed,d=R*(.3+.9*ease)*(.4+.6*((j*37+e.seed)%1)),x=e.x+Math.cos(an)*d,y=e.y+Math.sin(an)*d,r=R*(.6+1.1*ease)*(.6+.4*Math.sin(j+e.seed));
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,236,170,'+(.75*fa).toFixed(3)+')');g.addColorStop(.35,'rgba(255,150,50,'+(.55*fa).toFixed(3)+')');g.addColorStop(.75,'rgba(190,50,20,'+(.25*fa).toFixed(3)+')');g.addColorStop(1,'rgba(120,20,10,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}
   // onda d'urto
   if(t<.9){const a=1-t/.9;c.strokeStyle=e.hostile?'rgba(255,190,140,'+(a*.8).toFixed(3)+')':'rgba(150,220,255,'+(a*.8).toFixed(3)+')';c.lineWidth=Math.max(.6/z,R*.18*a);c.beginPath();c.arc(e.x,e.y,R*(1+t*9),0,TAU);c.stroke()}
   // scintille
   if(t<1.2){for(const sp of e.sparks){const q=t/sp.l;if(q>1)continue;const d=R*sp.v*(2+t*7),x=e.x+Math.cos(sp.a)*d,y=e.y+Math.sin(sp.a)*d,tl=R*.9*(1-q);c.strokeStyle='rgba(255,'+(200+((sp.a*40)|0)%55)+',120,'+(1-q).toFixed(3)+')';c.lineWidth=Math.max(.5/z,R*.06);c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(sp.a)*tl,y-Math.sin(sp.a)*tl);c.stroke()}}
   c.restore();
   // fumo scuro che si allarga e svanisce
   if(t>.3){const fa=Math.max(0,.35*(1-(t-.3)/2.9));c.save();for(let j=0;j<5;j++){const an=j*1.3+e.seed*.7,d=R*(.6+t*.9),x=e.x+Math.cos(an)*d,y=e.y+Math.sin(an)*d,r=R*(.8+t*.8);c.fillStyle='rgba(30,28,30,'+fa.toFixed(3)+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.restore()}
  }
 }
 function drawTractor(c,z){
  const h=hatch(),nowP=performance.now(),pulled=live.filter(p=>p.pull&&nowP>=p.pull&&p.sys===state.system);
  if((!tractor||tractor.sys!==state.system)&&!pulled.length&&!sparks.length)return;
  c.save();c.globalCompositeOperation='lighter';
  // cono del raggio traente che si apre dal portellone
  for(const p of pulled){
   const g=c.createLinearGradient(h.x,h.y,p.x,p.y);g.addColorStop(0,'rgba(140,255,235,.065)');g.addColorStop(1,'rgba(140,255,235,0)');
   const a=Math.atan2(p.y-h.y,p.x-h.x),w=Math.max(2,Math.hypot(p.x-h.x,p.y-h.y)*.05);
   c.fillStyle=g;c.beginPath();c.moveTo(h.x,h.y);c.lineTo(p.x+Math.cos(a+1.57)*w,p.y+Math.sin(a+1.57)*w);c.lineTo(p.x+Math.cos(a-1.57)*w,p.y+Math.sin(a-1.57)*w);c.closePath();c.fill();
  }
  for(const sp of sparks){const k2=(nowP-sp.t)/350;c.fillStyle='rgba(190,255,240,'+(.4*(1-k2)).toFixed(2)+')';c.beginPath();c.arc(sp.x,sp.y,(2+k2*7)/Math.max(.5,z),0,TAU);c.fill()}
  // v6.23: impulso del raggio traente che si allarga in tutte le direzioni
  if(tractor&&tractor.t0&&tractor.sys===state.system){const kk=((nowP-tractor.t0)/1600)%1;c.strokeStyle='rgba(140,255,235,'+(.22*(1-kk)).toFixed(3)+')';c.lineWidth=2/z;c.beginPath();c.arc(h.x,h.y,40+kk*1960,0,TAU);c.stroke()}
  // portellone aperto e anelli di risucchio
  const k=(nowP/400)%1;c.strokeStyle='rgba(150,255,235,'+(.175*(1-k)).toFixed(2)+')';c.lineWidth=1.4/z;c.beginPath();c.arc(h.x,h.y,(4+k*16)/z*Math.max(1,z*.8),0,TAU);c.stroke();
  c.restore();
  c.save();c.translate(h.x,h.y);c.rotate(h.a);c.fillStyle='#0d1a20';c.fillRect(-4,-2,8,4);c.fillStyle='rgba(160,255,240,.45)';c.fillRect(-3.4,-1.2,6.8,2.4);c.restore();
 }
 function drawLayer(){
  if(state.mode!=='system')return;
  const now=performance.now(),dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(!reducedBattleMotion.matches)step(dt);
  const z=state.zoom,t=state.playtime/1000,cam=systemCameraCenter();
  for(const c of clouds()[state.system]||[]){
   if(Math.abs(c.x-cam.x)>W/2/z+1500||Math.abs(c.y-cam.y)>H/2/z+1500)continue;
   paintDebrisBand(ctx,cloudOpts(state.system,c),t,z);
  }
  for(const p of live){
   if(p.sys!==state.system)continue;
   const fa=p.fade?Math.max(0,1-(now-p.fade)/2500):1;if(fa<=0)continue;ctx.globalAlpha=Math.min(1,fa);
   // rottami degli scafi: piccoli e scuri come quelli della nube, da sprite in cache
   if(!p.tag&&(p.kind==='plate'||p.kind==='strut'||p.kind==='crate')){const k=Math.max(p.s*.5,.65/z)*(p.shrink||1)/3*(p.pull&&now>=p.pull?3:1),spr=darkSprite(p.kind,(p.ph*1000|0)%5);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.drawImage(spr,-20*k,-20*k,40*k,40*k);ctx.restore();if(Math.sin(p.rot*2+p.ph)>.985)glint(ctx,p.x,p.y,Math.max(.5,.6/z));continue}
   const bk=(p.kind==='body'?1.3:1)*(p.pull&&now>=p.pull?3:1); // v6.13: pezzi aspirati 3× più grandi
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);paintPiece(ctx,p.kind,Math.max(p.s,(p.tag?.33:1.1)/z)*(p.shrink||1)*bk,p.color,(p.ph*1000)|0,p.species);ctx.restore();
   if(Math.sin(p.rot*2+p.ph)>.97)glint(ctx,p.x,p.y,Math.max(.7,1/z)*(p.tag?.4:1));
  }
  ctx.globalAlpha=1;
  drawBooms(ctx,z);
  drawTractor(ctx,z);
 }
 const _dsb=drawSystemBattle;
 drawSystemBattle=function(){const r=_dsb.apply(this,arguments);try{drawLayer()}catch(e){console.error(e)}return r};
 window.__debris={live,clouds,addCloud,startTractor};
})();

