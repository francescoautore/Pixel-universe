/* ───────── v6.22 · Resistenza proporzionata e leviatani ─────────
   1) Le difese orbitali di una fazione rispondono alla minaccia: più navi e navi più forti se arrivi con una flotta
      grande e potente, più allerta se le stai già togliendo pianeti. Il giocatore resta favorito: in totale la difesa
      spara circa il 60% della sua flotta (fino a ~90% contro una fazione forte in allerta), mai più di 9 navi.
   2) Leviatani: creature enormi che vivono ai margini di alcuni sistemi (si vedono sulla mappa) e a volte attraversano
      il campo di battaglia. Chi le colpisce le fa infuriare contro la propria flotta. Il bestiario della Fortezza
      ne parla (src/54 legge window.__leviathans). */
(function(){
 'use strict';
 const TAU=Math.PI*2,clampV=(v,a,b)=>v<a?a:v>b?b:v;
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rn=n=>hs(n)/4294967296;

 /* ══════════ 1 · resistenza proporzionata alla minaccia ══════════ */
 const alertOf=id=>{const a=(state.warAlert||{})[id];if(!a)return 0;return Math.max(0,a.v-Math.floor((state.day-a.day)/6))};
 if(typeof orbitalDefenseProfile==='function'){const _o=orbitalDefenseProfile;orbitalDefenseProfile=function(p){
  const r=_o.apply(this,arguments);if(!r)return r;
  try{const F=formation(),n=F.length;if(!n)return r;
   const prof=F.map(s=>shipPower(s)),avgP=prof.reduce((a,b)=>a+b,0)/n,c=civs[r.enemy]||{};
   const fs=clampV((c.fleetStrength||40)/55,.55,1.3),A=alertOf(r.enemy),vac=typeof civVacant==='function'&&civVacant(r.enemy)?.65:1;
   // quante navi: circa tre quarti della tua formazione (più l'allerta), secondo la forza della flotta della fazione
   const count=Math.max(r.count,Math.min(9,n+2,Math.round((n*.75+.5+A*.6)*fs*vac)));
   // quanto pesano: in tutto circa il 60% della tua potenza di fuoco (di più se la fazione è forte o in allerta)
   const power=Math.max(r.power,Math.round(.6*n*avgP*fs*(1+A*.06)*vac/(1+.7*(count-1))));
   const hull=Math.max(r.hull,Math.round((58+avgP*.65)*(.9+.2*fs)*(1+A*.05)*vac));
   const shield=Math.max(r.shield,Math.round((19+avgP*.18)*(.9+.2*fs)*vac));
   const k=(count*power)/Math.max(1,r.count*r.power);
   return {...r,count,power,hull,shield,reward:Math.round(r.reward*clampV(Math.sqrt(k),1,6)),threat:A};
  }catch(e){return r}}}
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){
  const b=battle;
  try{if(b&&!b.result&&b.kind==='orbital'&&Number.isInteger(b.enemy)&&outcome==='victory'){const W=state.warAlert??={},v=alertOf(b.enemy);W[b.enemy]={v:Math.min(4,v+1),day:state.day};
   if(v+1>=2)log('⚠️ '+(civs[b.enemy]?.name||'La fazione')+' rinforza le difese: allerta '+Math.min(4,v+1)+'/4')}}catch(e){}
  return _f.apply(this,arguments)}}

 /* ══════════ 2 · leviatani ══════════ */
 const KINDS=[
  {n:'Balena del vuoto',body:'#2c4a66',glow:'#7fe9ff',seg:14,fat:1},
  {n:'Serpe delle maree solari',body:'#5a2d3c',glow:'#ffb36b',seg:22,fat:.62},
  {n:'Manta d’ombra',body:'#3a3658',glow:'#c49bff',seg:9,fat:1.35}];
 const NAMES=['Vecchio Re','Madre Grigia','L’Ospite','Senzanome','Cicatrice','Lanterna','Il Lento','Vedova d’Ambra','Coro','Sette Lune','Ossa Bianche','Il Pellegrino','Ninnananna','Zanna di Brina','La Sposa','Tuono Sordo','Occhio Lungo','Ruggine','Ultimo Canto','Mareggiata'];
 let LC=null;
 function leviathans(){
  if(LC&&LC.n===systems.length)return LC.list;const list=[];
  for(let i=0;i<systems.length;i++){const s=systems[i];if(!s||!s.planets||!s.planets.length)continue;
   if(typeof charterSystemId!=='undefined'&&i===charterSystemId)continue;
   const h=hs(i*7919+311);if(h%9!==0)continue;
   const kind=KINDS[hs(h)%KINDS.length];list.push({si:i,seed:h,kind,name:NAMES[(hs(311)+list.length*7)%NAMES.length],spd:.006+rn(h+3)*.006,ph:rn(h+4)*TAU,dir:rn(h+6)<.5?-1:1})}
  LC={n:systems.length,list};return list}
 window.__levDbg=()=>{const l=levHere();return l?levPos(l):null};
 window.__leviathans=()=>leviathans().map(l=>({si:l.si,name:l.name,kind:l.kind.n,system:systems[l.si].name}));
 const levHere=()=>state.mode==='system'?leviathans().find(l=>l.si===state.system):null;
 function levPos(l){let R=900;try{for(const p of activePlanets(systems[l.si])){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y)+p.size*systemPlanetScale)}}catch(e){}
  R+=520+rn(l.seed+9)*260;const t=performance.now()/1000,a=l.ph+l.dir*t*l.spd;return {x:Math.cos(a)*R,y:Math.sin(a)*R*.86,a:a+l.dir*Math.PI/2}}

 // disegno: corpo a segmenti che ondeggia, macchie luminose, occhio (rosso se infuriato)
 function drawBeast(c,x,y,ang,size,kind,t,angry,alpha){
  const seg=kind.seg,step=size*.34;c.save();c.globalAlpha=alpha==null?1:alpha;
  const pts=[];for(let i=0;i<seg;i++){const w=Math.sin(t*1.3-i*.45)*size*.12*(i/seg);pts.push({x:x-Math.cos(ang)*i*step-Math.sin(ang)*w,y:y-Math.sin(ang)*i*step+Math.cos(ang)*w})}
  // ombra luminosa
  const g=c.createRadialGradient(x,y,0,x,y,size*3.2);g.addColorStop(0,kind.glow+'22');g.addColorStop(1,kind.glow+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,size*3.2,0,TAU);c.fill();
  for(let i=seg-1;i>=0;i--){const p=pts[i],k=1-i/seg,r=size*kind.fat*(.28+.72*Math.sin(Math.min(1,(i+1)/(seg*.35))*Math.PI/2))*(.45+.55*k);
   c.fillStyle=kind.body;c.beginPath();c.ellipse(p.x,p.y,r,r*.82,ang,0,TAU);c.fill();
   if(i%2===0){c.fillStyle=kind.glow;c.globalAlpha=(alpha==null?1:alpha)*(.35+.35*Math.sin(t*2+i));c.beginPath();c.arc(p.x+Math.cos(ang+1.6)*r*.5,p.y+Math.sin(ang+1.6)*r*.5,Math.max(1,r*.12),0,TAU);c.fill();c.beginPath();c.arc(p.x+Math.cos(ang-1.6)*r*.5,p.y+Math.sin(ang-1.6)*r*.5,Math.max(1,r*.12),0,TAU);c.fill();c.globalAlpha=alpha==null?1:alpha}}
  // pinne della manta / della balena
  if(kind.fat>=1){c.fillStyle=kind.body;for(const sd of [1,-1]){const p=pts[Math.floor(seg*.3)];c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+Math.cos(ang+sd*1.9)*size*1.7*kind.fat,p.y+Math.sin(ang+sd*1.9)*size*1.7*kind.fat);c.lineTo(p.x-Math.cos(ang)*size*.9,p.y-Math.sin(ang)*size*.9);c.closePath();c.fill()}}
  const e=pts[0];c.fillStyle=angry?'#ff3020':kind.glow;c.beginPath();c.arc(e.x+Math.cos(ang)*size*.25+Math.cos(ang+1.2)*size*.22,e.y+Math.sin(ang)*size*.25+Math.sin(ang+1.2)*size*.22,Math.max(1.2,size*.07),0,TAU);c.fill();
  if(angry){c.globalAlpha=.35+.25*Math.sin(t*9);c.strokeStyle='#ff3020';c.lineWidth=Math.max(1,size*.04);c.beginPath();c.arc(x,y,size*1.5,0,TAU);c.stroke()}
  c.restore()}

 // sulla mappa del sistema
 if(typeof draw==='function'){const _draw=draw;draw=function(){_draw.apply(this,arguments);
  try{const l=levHere();if(!l||(battle&&!battle.result&&battle.system===state.system&&battle.lev))return;
   const P=levPos(l),cam=systemCameraCenter(),z=state.zoom,sx=(P.x-cam.x)*z+W/2,sy=(P.y-cam.y)*z+H/2,size=Math.max(14,60*z);
   if(sx<-size*8||sy<-size*8||sx>W+size*8||sy>H+size*8)return;
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);drawBeast(ctx,sx,sy,P.a,size,l.kind,performance.now()/1000,false,.92);
   ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(150,230,255,.85)';ctx.fillText('🐋 '+l.name+' · '+l.kind.n,sx,sy+size*1.9+12);ctx.restore()}catch(e){}}}

 // in battaglia: attraversa il campo; i colpi che lo prendono lo fanno infuriare contro chi ha sparato
 if(typeof deployBattle==='function'){const _d=deployBattle;deployBattle=function(config){
  const r=_d.apply(this,arguments);
  try{const b=battle;if(!b||b.result||b.lev||b.boarding)return r;const home=levHere();
   if(Math.random()>(home?.55:.08))return r;
   const all=b.allies.concat(b.enemies);let cx=0,cy=0;for(const u of all){cx+=u.x;cy+=u.y}cx/=all.length;cy/=all.length;
   const big=combatWidth>1000,L=big?1500:360,a=Math.random()*TAU,kind=home?home.kind:KINDS[Math.floor(Math.random()*KINDS.length)];
   b.lev={x:cx+Math.cos(a)*L,y:cy+Math.sin(a)*L,tx:cx-Math.cos(a)*L,ty:cy-Math.sin(a)*L,size:big?70:26,kind,name:home?home.name:'',ang:a+Math.PI,
    spd:(L*2)/(big?75:60),hurt:{ally:0,hostile:0},angry:null,bites:0,biteAt:0,lt:b.time,calm:0};
   combatLog(b,'🐋 '+(home?home.name+', '+kind.n.toLowerCase():'Un leviatano')+' attraversa il campo di battaglia')}catch(e){}
  return r}}
 if(typeof advanceCombatShot==='function'){const _s=advanceCombatShot;advanceCombatShot=function(b,shot,dt){
  const alive=_s.apply(this,arguments);const L=b&&b.lev;if(!alive||!L||L.gone)return alive;
  if(Math.hypot(shot.x-L.x,shot.y-L.y)>L.size*1.05)return alive;
  const side=shot.hostile?'hostile':'ally';L.hurt[side]+=shot.damage||5;try{combatEffect(b,shot.x,shot.y,L.kind.glow,'hit')}catch(e){}
  if(!L.angry&&L.hurt[side]>=45){L.angry=side;L.calm=b.time+26;L.bites=0;
   try{combatLog(b,'🐋 Il leviatano si infuria contro '+(side==='ally'?'la tua flotta':'la flotta nemica'));if(typeof playSfx==='function')playSfx('hit')}catch(e){}}
  return false}}
 function stepLev(b){const L=b.lev;if(!L||L.gone)return;const dt=Math.max(0,Math.min(.1,b.time-L.lt));L.lt=b.time;if(!dt)return;
  let tx=L.tx,ty=L.ty,sp=L.spd;
  if(L.angry&&(b.time>L.calm||L.bites>=6)){L.angry=null;L.hurt={ally:0,hostile:0}}
  if(L.angry){const pool=(L.angry==='ally'?b.allies:b.enemies).filter(u=>u.hull>0&&!u.fled);
   if(pool.length){const t=pool.sort((u,v)=>Math.hypot(u.x-L.x,u.y-L.y)-Math.hypot(v.x-L.x,v.y-L.y))[0];tx=t.x;ty=t.y;sp=L.spd*2.4;
    if(Math.hypot(t.x-L.x,t.y-L.y)<L.size+(t.radius||12)+6&&b.time>L.biteAt){L.biteAt=b.time+1.4;L.bites++;
     try{damageCombatShip(b,t,{damage:Math.round(24+(t.maxHull||100)*.12),torpedo:true,x:t.x,y:t.y,tint:'#ff5a3a',shooter:null})}catch(e){}}}else L.angry=null}
  const want=Math.atan2(ty-L.y,tx-L.x);let d=want-L.ang;d=Math.atan2(Math.sin(d),Math.cos(d));L.ang+=clampV(d,-dt*1.1,dt*1.1);
  L.x+=Math.cos(L.ang)*sp*dt;L.y+=Math.sin(L.ang)*sp*dt;
  if(!L.angry&&Math.hypot(L.x-L.tx,L.y-L.ty)<L.size*2)L.gone=true}
 if(typeof drawBattleArena==='function'){const _a=drawBattleArena;drawBattleArena=function(c,b){
  const r=_a.apply(this,arguments);try{const L=b&&b.lev;if(L&&!L.gone){if(!b.result)stepLev(b);drawBeast(c,L.x,L.y,L.ang,L.size,L.kind,b.time,!!L.angry,1)}}catch(e){}return r}}
})();
