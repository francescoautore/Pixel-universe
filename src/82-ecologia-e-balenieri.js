/* ───────── v6.24 · Ecologia dei leviatani e balenieri ─────────
   - Spazzini: mangiano davvero solo i rottami già depredati (nubi `looted`); sulle altre nubi fanno finta. Le battaglie li attirano.
   - Corona vivente molestata (colpi sulla stella in battaglia o fuocina): la stella erutta brillamenti per 8 giorni.
   - Cingimondo attorno al pianeta della Fortezza: si vede in cielo dalle vetrate (window.__fzSkyRing, chiamato da src/49).
   - Colonia sul dorso dei geodi vecchi: compra minerali a +40%, vende un cristallo vivo ogni 10 giorni.
   - Carcasse: leviatani morti (di vecchiaia, uno ogni 25 sistemi, o cacciati) da abbordare come le navi abbandonate.
   - Rotte del canto: dove ci sono balene il salto costa il 40% in meno. Cantore sentinella: avverte dei pirati vicini.
   - Pellegrini: seguirli da vicino per ~25 s rivela la rotta verso un'altra galassia.
   - Balenieri (bracconieri) nei sistemi dei leviatani: scacciarli libera il branco, che ti segue per qualche giorno;
     altrimenti ogni tanto uccidono un esemplare. Mercato nero dell'ambra di leviatano.
   - Nuova nave «Baleniera cosmica» (famiglia Militare) con fuocina e cavo: puoi cacciare, con conseguenze (rancore del branco,
     reputazione, piccoli orfani: uno ti segue e cresce con te). */
(function(){
 'use strict';
 const TAU=Math.PI*2,hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const day=()=>state.day||0,LD=()=>window.__levDraw,pods=si=>window.__levPods?window.__levPods(si):[],alive=P=>window.__levAlive?window.__levAlive(P):P.members;
 const has=(si,k)=>pods(si).some(P=>P.sp.k===k&&alive(P).length);
 const W2S=(x,y)=>{const cam=systemCameraCenter(),z=state.zoom;return {x:(x-cam.x)*z+W/2,y:(y-cam.y)*z+H/2}};
 const sunR=si=>{try{return sunRadiusFor(systems[si])}catch(e){return 380}};
 const fmt=n=>Math.round(n).toLocaleString('it-IT');
 const companions=()=>[state.levPet,state.levPetSecond].filter(Boolean);
 function adopt(pet){
  if(companions().length>=2||companions().some(p=>p.id===pet.id))return false;
  if(state.levPet)state.levPetSecond=pet;
  else state.levPet=pet;
  return true;
 }
 function release(id){
  const pet=companions().find(p=>p.id===id);
  if(!pet||pet.story)return false;
  if(pet===state.levPet){state.levPet=state.levPetSecond||null;state.levPetSecond=null}
  else state.levPetSecond=null;
  return true;
 }
 window.__levCompanions={list:companions,adopt,release};


 /* ── nave baleniera ── */
 const WHALER=shipTypes.length;
 shipTypes.push({name:'Baleniera cosmica',family:'Militare',style:'Industriale',tier:1,price:16000,capacity:45,speed:150,power:26,troops:8,variety:77,whaler:true});
 // v6.26 · forza di trazione: ogni nave in formazione tira in base alla stazza (le baleniere di più); i leviatani grandi ne chiedono molta
 const pullOf=()=>{try{return formation().reduce((a,s)=>{const t=shipTypes[s.type]||{};return a+Math.max(.5,Math.min(3,(t.capacity||40)/45))*(t.whaler?1.5:1)},0)}catch(e){return 0}};
 const companionPull=()=>companions().reduce((sum,pet)=>sum+(petStage(pet)==='adulto'?.6:petStage(pet)==='giovane'?.35:.15),0);
 const pullNeed=size=>Math.max(1,Math.pow(size/70,1.75));
 const whalers=()=>{try{return formation().filter(s=>shipTypes[s.type]&&shipTypes[s.type].whaler).length}catch(e){return 0}};
 // la fuocina sulla prua e il tamburo del cavo, disegnati sopra lo sprite
 if(typeof spriteForShip==='function'){const _sp=spriteForShip,cache=new WeakMap();spriteForShip=function(ship,i){const cv=_sp.apply(this,arguments);
  try{if(!ship||ship.type!==WHALER||!cv)return cv;if(cache.has(cv))return cache.get(cv);const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const c=o.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(cv,0,0);
   const w=cv.width,h=cv.height,cx=w/2;c.fillStyle='#3a3026';c.fillRect(cx-1,0,2,h*.3);c.fillStyle='#d9c08a';c.beginPath();c.moveTo(cx,0);c.lineTo(cx-3,5);c.lineTo(cx+3,5);c.fill();
   c.fillStyle='#5a4632';c.fillRect(cx-5,h*.34,10,6);c.fillStyle='#c9a36a';for(let k=0;k<3;k++)c.fillRect(cx-5,h*.34+1+k*2,10,1);cache.set(cv,o);return o}catch(e){return cv}}}

 /* ── spazzini: mangiano solo i rottami depredati ── */
 function eat(si,amount){const cl=(state.debrisClouds||{})[si];if(!cl||!cl.length||!has(si,'spazzino'))return;
  for(let i=cl.length-1;i>=0;i--){const c=cl[i];if(!c.looted)continue;c.n-=amount;if(c.n<12){cl.splice(i,1);if(si===state.system)toast('🦀 Gli spazzini hanno ripulito la nube di rottami')}}}
 let lastDay=null,eatTick=0;
 setInterval(()=>{try{if(typeof state==='undefined'||!state)return;
  if(lastDay!==null&&day()>lastDay){const d=day()-lastDay;for(const k of Object.keys(state.debrisClouds||{}))eat(+k,3*d)}lastDay=day();
  if(state.mode==='system'&&(++eatTick)%4===0)eat(state.system,1)}catch(e){}},1500);
 // le battaglie attirano gli spazzini
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){const b=battle;
  try{if(b&&!b.result){const lost=(b.enemies||[]).filter(u=>u.hull<=0).length+(b.allies||[]).filter(u=>u.hull<=0&&!u.drone).length;
   if(lost&&!has(b.system,'spazzino')&&Math.random()<.35)(state.levVisitors??={})[b.system]={seed:(Math.random()*1e6)|0,until:day()+6};
   if(b.whalerPod&&outcome==='victory'){const id=b.whalerPod;(state.levSaved??={})[id]=day();(state.levFriends??={})[id]=day()+3;
    for(const P of pods(b.system))if(P.id===id)for(const m of P.members)if(state.levGrudge)delete state.levGrudge[m.id];
    state.credits+=400;setTimeout(()=>toast('🐋 Il branco è libero: per qualche giorno ti seguirà'),1500);log('🐋 Balenieri scacciati: il branco è libero')}}}catch(e){}
  return _f.apply(this,arguments)}}

 /* ── corona vivente molestata → brillamenti ── */
 const raging=si=>{const r=(state.starRage||{})[si];return r!=null&&day()-r<8};
 function rage(si,why){(state.starRage??={})[si]=day();try{log('☀️ '+why)}catch(e){}}
 let flareAt=0,flareToast=0;
 if(typeof drawBattleArena==='function'){const _a=drawBattleArena;drawBattleArena=function(c,b){const r=_a.apply(this,arguments);
  try{if(!b||b.result)return r;
   // colpi sulla stella in un sistema con la corona
   if(b.surfaceHits&&has(b.system,'corona')&&!raging(b.system)){b._sh=b._sh||new WeakSet();let n=b._starHits||0;for(const h of b.surfaceHits)if(h.kind==='star'&&!b._sh.has(h)){b._sh.add(h);n++}b._starHits=n;
    if(n>=12){rage(b.system,'La corona vivente si agita: la stella erutta');combatLog(b,'☀️ La corona vivente si agita: la stella erutta brillamenti')}}
   if(raging(b.system)&&b.time>(b._flareAt||6)){b._flareAt=b.time+7;const pool=b.allies.concat(b.enemies).filter(u=>u.hull>0&&!u.fled);if(pool.length){const u=pool[Math.floor(Math.random()*pool.length)];
    damageCombatShip(b,u,{damage:Math.round((u.maxHull||100)*.12),torpedo:true,x:u.x,y:u.y,tint:'#ffcf6b',shooter:null,angle:0});combatLog(b,'☀️ Un brillamento investe '+u.name)}}}catch(e){}
  return r}}

 /* ── cielo della Fortezza: l'anello vivente ── */
 window.__fzSkyRing=(c,sc,P,sun,clear)=>{
  if(sc.si==null||sc.modules)return;const R=pods(sc.si).find(p=>p.attach==='planet'&&p.pj===sc.pi&&alive(p).length);if(!R)return;
  const sp=R.sp,t=sc.time,a0=(R.seed%628)/100,pts=[];
  for(let az=0;az<=TAU+.001;az+=.025){const el=.26+.2*Math.sin(az+a0);const q=P(az,el);pts.push(q)}
  const night=1-sun.dayL,Wd=Math.max(5,c.canvas.width/(c.getTransform().a||1)*.02);
  c.save();c.lineCap='round';
  const run=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();let pen=false;for(const q of pts){if(!q){pen=false;continue}if(!pen){c.moveTo(q[0],q[1]);pen=true}else c.lineTo(q[0],q[1])}c.stroke()};
  run('rgba(0,0,0,'+(.25+.25*clear).toFixed(2)+')',Wd*1.6);run(sp.body,Wd);run('rgba(255,255,255,'+(.06+.06*sun.dayL).toFixed(2)+')',Wd*.25);
  c.globalCompositeOperation='lighter';c.fillStyle=sp.glow;
  for(let i=0;i<pts.length;i+=6){const q=pts[(i+Math.floor(t*2))%pts.length];if(!q)continue;c.globalAlpha=(.25+.6*night)*(.5+.5*Math.sin(t*1.5+i));c.beginPath();c.arc(q[0],q[1],Wd*.22,0,TAU);c.fill()}
  c.restore()};

 /* ── carcasse ── */
 function carcasses(si){const out=[];const h=hs(si*101+3);
  if(h%25===0&&systems[si]&&systems[si].planets){const sp=LD().LEV[h%LD().LEV.length];if(sp.shape!=='ring'){let R=1400;try{for(const p of activePlanets(systems[si])){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y))}}catch(e){}
   const a=(h%628)/100;out.push({id:'carc_'+si,si,sp,name:sp.n,x:Math.cos(a)*(R+700),y:Math.sin(a)*(R+700),ang:a+1,size:sp.max*.6,seed:h})}}
  // v6.50: nella nostra galassia, ogni tanto, la carcassa di un leviatano venuto da un'altra galassia (morto in migrazione)
  {let home=true;try{home=galaxyOfSystem(si)<0}catch(e){}const h2=hs(si*313+17);if(home&&h2%13===0&&systems[si]&&systems[si].planets&&!out.length){const FAR=LD().LEV.filter(x=>x.far);if(FAR.length){const sp=FAR[h2%FAR.length];let R=1400;try{for(const p of activePlanets(systems[si])){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y))}}catch(e){}
   const a=((h2>>3)%628)/100;out.push({id:'carc_far_'+si,si,sp,far:1,name:sp.n,x:Math.cos(a)*(R+900),y:Math.sin(a)*(R+900),ang:a+2,size:sp.max*.6,seed:h2})}}}
  for(const [id,d] of Object.entries(state.levDead||{}))if(d.si===si&&d.x!=null){const sp=LD().SP[d.k];if(!sp)continue;let x=d.x,y=d.y;
   // un cingimondo caduto resta sul suo pianeta e lo segue nell'orbita
   let ringR=null;if(d.pj!=null){try{const pl=systems[si].planets[d.pj],q=planetPos(pl);x=q.x;y=q.y;ringR=pl.size*systemPlanetScale*1.08}catch(e){}}
   out.push({id:'carc_'+id,si,sp,name:d.name||sp.n,x,y,ang:d.a||0,size:d.size||120,seed:hs(id.length*7+d.day),ringR})}
  return out}
 function drawCarcass(c,o,sx,sy,sz,t){
  // v6.50: il cingimondo caduto: un anello spezzato di vertebre adagiato sul suo pianeta
  if(o.ringR){const R=o.ringR*state.zoom,done=(state.derelictsDone||{})[o.id];c.save();const n=46;for(let i=0;i<n;i++){const a=o.ang+i/n*TAU;if((i>8&&i<12)||(i>29&&i<32))continue;const sink=.92+.08*Math.sin(i*1.7),x=sx+Math.cos(a)*R*sink,y=sy+Math.sin(a)*R*sink*.95,r=Math.max(1.2,R*.055*(1-.3*Math.abs(Math.sin(i*.9))));
    c.fillStyle=done?'rgba(150,145,135,.6)':'#d4ccb8';c.beginPath();c.ellipse(x,y,r,r*.7,a,0,TAU);c.fill();if(i%3===0){c.strokeStyle=done?'rgba(150,145,135,.5)':'#bdb6a6';c.lineWidth=Math.max(.6,r*.35);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*2.2,y+Math.sin(a)*r*2.2);c.stroke()}}
   const ha=o.ang+.2,hx=sx+Math.cos(ha)*R,hy=sy+Math.sin(ha)*R;c.fillStyle='#cfc7b4';c.beginPath();c.ellipse(hx,hy,R*.13,R*.08,ha+1.57,0,TAU);c.fill();c.fillStyle='#0a0a0c';c.beginPath();c.arc(hx,hy,R*.025,0,TAU);c.fill();
   c.font='10px monospace';c.textAlign='center';c.fillStyle=done?'rgba(160,160,160,.7)':'rgba(230,220,200,.85)';c.fillText('☠ Carcassa di '+o.name+(done?' · ripulita':''),sx,sy+R+16);c.restore();return}const ca=Math.cos(o.ang),sa=Math.sin(o.ang),L=sz*3.2,done=(state.derelictsDone||{})[o.id];c.save();
  c.strokeStyle=done?'rgba(150,145,135,.55)':o.far?(o.sp.glow||'#bdb6a6'):'#bdb6a6';if(o.far&&!done){c.shadowColor=o.sp.glow;c.shadowBlur=8}c.lineCap='round';c.lineWidth=Math.max(1,sz*.08);c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-ca*L,sy-sa*L);c.stroke();
  for(let i=1;i<12;i++){const u=i/12,px=sx-ca*L*u,py=sy-sa*L*u,r=sz*.6*Math.sin(Math.PI*Math.min(1,u*1.1+.05))*(1-u*.4);c.lineWidth=Math.max(.6,sz*.04);
   for(const sd of [1,-1]){c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px-sa*sd*r*.8+ca*r*.2,py+ca*sd*r*.8+sa*r*.2,px-sa*sd*r-ca*r*.35,py+ca*sd*r-sa*r*.35);c.stroke()}}
  c.fillStyle='#cfc7b4';c.beginPath();c.moveTo(sx-sa*sz*.22,sy+ca*sz*.22);c.lineTo(sx+ca*sz*.55,sy+sa*sz*.55);c.lineTo(sx+sa*sz*.22,sy-ca*sz*.22);c.closePath();c.fill();c.fillStyle='#0a0a0c';c.beginPath();c.arc(sx+ca*sz*.15-sa*sz*.09,sy+sa*sz*.15+ca*sz*.09,sz*.05,0,TAU);c.fill();
  c.font='10px monospace';c.textAlign='center';c.fillStyle=done?'rgba(160,160,160,.7)':'rgba(230,220,200,.85)';c.shadowBlur=0;c.fillText('☠ Carcassa di '+o.name+(o.far?' · da un’altra galassia':'')+(done?' · ripulita':''),sx-ca*L*.5,sy-sa*L*.5+sz*.9+12);c.restore()}

 /* ── balenieri ── */
 function poachTarget(P){if(P.attach||P.visitor||P.cross)return null;const w=Math.floor(day()/7);if(hs(P.seed+w*31)%3!==0)return null;if(((state.levSaved||{})[P.id]??-99)>=w*7)return null;
  const A=alive(P);if(!A.length)return null;return A[hs(P.seed+w)%A.length]}
 function poachKill(P){const w=Math.floor(day()/7),m=poachTarget(P);if(!m||hs(P.seed+w*7)%10>=3||day()<w*7+5)return;const pm=window.__levPosMap.get(m.id);
  (state.levDead??={})[m.id]={day:day(),si:P.si,k:P.sp.k,name:m.name||P.sp.n,x:pm?pm.x:null,y:pm?pm.y:null,a:pm?pm.a:0,size:pm?pm.size:100,by:'poachers'};
  if(pm)toast('🩸 I balenieri hanno ucciso '+(m.name||'un esemplare di '+P.sp.n.toLowerCase()))}
 const sprites=new Map();function whalerSprite(k){if(!sprites.has(k)){try{sprites.set(k,(window.__whalerSprite?window.__whalerSprite('#c9a36a',['mixed','brute','bio'][k%3],['hunter','whaler','factory'][k%3],k+11):npcSprite(-1,'#c9a36a','Pirata',k+11)))}catch(e){sprites.set(k,null)}}return sprites.get(k)}
 const marks=[]; // bersagli toccabili disegnati in questo fotogramma
 function amberMarket(id){const P0=pods(state.system).find(p=>p.id===id),prey=P0&&poachTarget(P0);
  const html='<h2>🏴‍☠️ Balenieri</h2>'+(prey?'<p>🎯 Stanno cacciando <b>'+(prey.name||P0.sp.n)+'</b> ('+P0.sp.n+'): i cavi degli arpioni sono già tesi.</p>':'')+'<p>Arpioni, cavi e stive piene di ambra di leviatano. Fanno affari con chiunque paghi.</p><div class="actions">'+
   '<button id="lvB">⚔️ Attacca i balenieri'+(prey?' e salva '+(prey.name||'il leviatano'):'')+'</button>'+(state.credits>=1400?'<button id="lvBuy">Compra ambra · 1.400 cr</button>':'')+((state.levAmber||0)>0?'<button id="lvSell">Vendi ambra ('+state.levAmber+') · 1.100 cr l’una</button>':'')+'</div>';
  openMenu('whalers:'+id,()=>amberMarket(id),html);
  const owner=systems[state.system].owner,shame=()=>{try{if(owner>=0)improvePlayerStanding(owner,-3)}catch(e){}};
  const q=s=>document.getElementById(s);
  q('lvB')&&(q('lvB').onclick=()=>{
   if(battle&&!battle.result)return;
   const targets=marks.filter(m=>m.kind==='poach'&&m.P.id===id&&m.P.si===state.system);
   if(!targets.length){toast('I balenieri hanno lasciato il contatto');return}
   const enemyShips=targets.map(({worldStart,k})=>({
    worldStart,name:k?'Baleniera cosmica':'Cacciatrice di leviatani',sprite:whalerSprite(k),
    hull:k?116:85,shield:k?28:20,power:k?25:18,agility:k?.8:1.04,
    ...combatClassFrame(k?1.18:.95,false,0,0)
   }));
   close();
   deployBattle({kind:'whalers',enemy:-1,enemyShips,reward:260,name:'Balenieri',color:'#c9a36a',whalerPod:id});
  });
  q('lvBuy')&&(q('lvBuy').onclick=()=>{state.credits-=1400;state.levAmber=(state.levAmber||0)+1;shame();toast('🟠 Ambra di leviatano · '+state.levAmber+' in stiva');save(0,false);amberMarket(id)});
  q('lvSell')&&(q('lvSell').onclick=()=>{const n=state.levAmber;state.credits+=n*1100;state.levAmber=0;shame();toast('💰 Ambra venduta: +'+fmt(n*1100)+' cr');save(0,false);amberMarket(id)})}

 /* ── fuocina della baleniera ── */
 let hunt=null;
 function harpoon(q){const m=q.m,P=q.P,pm=window.__levPosMap.get(m.id);if(!pm)return;close();
  hunt={id:m.id,P,m,t0:performance.now(),dur:14000,si:state.system};toast('🪢 Fuocina a segno: '+(m.name||P.sp.n)+' tira il cavo!');try{playSfx&&playSfx('hit')}catch(e){}}
 function endHunt(){const h=hunt;hunt=null;if(!h||h.si!==state.system)return;const m=h.m,P=h.P,sp=P.sp,pm=window.__levPosMap.get(m.id)||{x:state.x,y:state.y,size:100,a:0};
  const grudgeAll=()=>{state.levGrudge??={};for(const x of alive(P))state.levGrudge[x.id]=day()};
  const owner=systems[state.system].owner;try{if(owner>=0)improvePlayerStanding(owner,-5)}catch(e){}
  if(P.attach){if(sp.k==='corona')rage(state.system,'La corona vivente ferita fa eruttare la stella');grudgeAll();toast('🪢 Il cavo si spezza: '+sp.n+' è troppo grande');return}
  const need=pullNeed(pm.size),pull=pullOf()+companionPull(),p=pull<need?0:Math.min(.9,.55+(pull/need-1)*.35);
  if(Math.random()<p){const calves=[];try{for(const P2 of [P]){const moms=alive(P2).filter(x=>x.sex==='f');if(moms.includes(m)&&sp.calves)calves.push(1)}}catch(e){}
   (state.levDead??={})[m.id]={day:day(),si:state.system,k:sp.k,name:m.name||sp.n,x:pm.x,y:pm.y,a:pm.a,size:pm.size,by:'player'};
   const amber=Math.max(1,Math.round(pm.size/70));state.levAmber=(state.levAmber||0)+amber;grudgeAll();
   const adopted=calves.length&&adopt({k:sp.k,born:day()-2,name:'Piccolo di '+(m.name||sp.n),id:m.id+'_orfano'});
   toast('🐋 '+(m.name||sp.n)+' è morto · +'+amber+' ambra'+(adopted?' · il suo piccolo ora segue te':''));log('🐋 Caccia: '+(m.name||sp.n)+' ucciso, '+amber+' ambra');
  }else{state.levGrudge??={};state.levGrudge[m.id]=day();try{const s=state.ships[0];s.crew.condition=Math.max(10,(s.crew.condition??100)-8)}catch(e){}toast('🪢 Il cavo si spezza: '+(m.name||sp.n)+' si libera ed è furioso')}
  try{save(0,false)}catch(e){}}

 /* ── tocco su un leviatano: colonia sul geode, fuocina ── */
 window.__levTapHook=q=>{if(q.calf)return false;const m=q.m,P=q.P,sp=P.sp,pm=window.__levPosMap.get(m.id);if(!pm)return false;
  try{const prey=poachTarget(P);if(prey&&!hunt){amberMarket(P.id);return true}}catch(e){}
  const d=Math.hypot(pm.x-state.x,pm.y-state.y),near=d<900,colony=sp.k==='geode'&&m.age+day()>sp.life*.5,canHunt=whalers()>0&&!hunt;
  if(!(colony||canHunt))return false;if(!near){toast('🐋 '+(m.name||sp.n)+' · avvicinati'+(colony?' per attraccare alla colonia':' per la fuocina'));return true}
  let html='<h2>🐋 '+(m.name||sp.n)+'</h2><p>'+sp.n+' · '+fmt(m.age+day())+' anni.</p><div class="actions">';
  if(colony){const last=(state.geodeShop||{})[m.id]??-99;html+='<button id="lvCol1">🏙️ Vendi minerali alla colonia (+40%)</button>'+(day()-last>=10&&state.credits>=2500?'<button id="lvCol2">💎 Compra un cristallo vivo · 2.500 cr</button>':'')}
  if(canHunt){const need=pullNeed(pm.size),pull=pullOf()+companionPull(),ok=pull>=need;html+='<p>Trazione complessiva '+pull.toFixed(1)+' / '+need.toFixed(1)+(companionPull()?' · i leviatani adottati aiutano':'')+(ok?'':' · servono navi più grandi o più navi (circa '+Math.ceil(need/Math.max(.5,pull/Math.max(1,formation().length)))+')')+'</p>'+(ok?'<button id="lvHarp">🎯 Lancia la fuocina</button>':'<button disabled>🎯 Trazione insufficiente</button>')}
  html+='</div>';openMenu('lev:'+m.id,()=>window.__levTapHook(q),html);const g=s=>document.getElementById(s);
  g('lvCol1')&&(g('lvCol1').onclick=()=>{const n=state.cargo[0]||0;if(!n){toast('Niente minerali in stiva');return}const cr=Math.round(n*42);state.cargo[0]=0;state.credits+=cr;toast('🏙️ La colonia compra '+n+' minerali · +'+fmt(cr)+' cr');save(0,false);close()});
  g('lvCol2')&&(g('lvCol2').onclick=()=>{state.credits-=2500;(state.geodeShop??={})[m.id]=day();let r='';try{r=window.relicLootRaw('ignota',[30,45,25],'art')}catch(e){}toast('💎 Cristallo vivo: '+r);save(0,false);close()});
  g('lvHarp')&&(g('lvHarp').onclick=()=>harpoon(q));return true};

 /* ── mappa del sistema: carcasse, balenieri, brillamenti, cavo della fuocina, orfano ── */
 let pilgrimAcc=0,lastPT=performance.now();
 const followerPositions=new Map();
 window.__petFollow=(id=state.levPet?.id)=>followerPositions.get(id)||{};

 if(typeof draw==='function'){const _draw=draw;draw=function(){_draw.apply(this,arguments);
  try{if(state.mode!=='system')return;const now=performance.now(),t=now/1000,z=state.zoom,si=state.system,dt=Math.min(.1,(now-lastPT)/1000);lastPT=now;marks.length=0;
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   // brillamenti della stella
   if(raging(si)){const S=W2S(0,0),R=sunR(si)*z;ctx.save();ctx.globalCompositeOperation='lighter';for(let k=0;k<5;k++){const a=t*.2+k*1.3,ph=(t*.35+k*.2)%1,L=R*(1.3+ph*1.6);ctx.strokeStyle='rgba(255,190,90,'+(.45*(1-ph)).toFixed(2)+')';ctx.lineWidth=Math.max(1.5,R*.06*(1-ph));
     ctx.beginPath();ctx.moveTo(S.x+Math.cos(a)*R,S.y+Math.sin(a)*R);ctx.quadraticCurveTo(S.x+Math.cos(a+.25)*L,S.y+Math.sin(a+.25)*L,S.x+Math.cos(a+.5)*R*1.02,S.y+Math.sin(a+.5)*R*1.02);ctx.stroke()}ctx.restore();
    if(Math.hypot(state.x,state.y)<sunR(si)*5&&now>flareAt){flareAt=now+5000;try{const s=state.ships[0];s.crew.condition=Math.max(10,(s.crew.condition??100)-1)}catch(e){}/* v6.51: niente più avviso sui motori durante i brillamenti */}}
   // carcasse
   for(const o of carcasses(si)){const p=W2S(o.x,o.y),sz=Math.max(6,o.size*z*.6);if(p.x<-sz*6||p.y<-sz*6||p.x>W+sz*6||p.y>H+sz*6)continue;drawCarcass(ctx,o,p.x,p.y,sz,t);if(o.ringR){const R=o.ringR*z,ha=o.ang+.2;marks.push({kind:'carc',o,x:p.x+Math.cos(ha)*R,y:p.y+Math.sin(ha)*R,r:24})}else marks.push({kind:'carc',o,x:p.x,y:p.y,r:Math.max(26,sz*1.5)})}
   // balenieri al lavoro
   for(const P of pods(si)){if(battle&&!battle.result&&battle.whalerPod===P.id)continue;poachKill(P);const m=poachTarget(P);if(!m)continue;const pm=window.__levPosMap.get(m.id);if(!pm)continue;const c0=W2S(pm.x,pm.y);
    for(let k=0;k<2;k++){const a=t*.15+k*Math.PI+hs(P.seed)%6,d=pm.size*2.6+60,wx=pm.x+Math.cos(a)*d,wy=pm.y+Math.sin(a)*d,s=W2S(wx,wy),sp=whalerSprite(k),sc=Math.max(.3,z)*.8;
     ctx.strokeStyle='rgba(220,200,160,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.quadraticCurveTo((s.x+c0.x)/2+Math.sin(t*3+k)*6,(s.y+c0.y)/2+8,c0.x,c0.y);ctx.stroke();
     if(sp){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(c0.y-s.y,c0.x-s.x)+Math.PI/2);ctx.drawImage(sp,-sp.width/2*sc,-sp.height/2*sc,sp.width*sc,sp.height*sc);ctx.restore()}
     marks.push({kind:'poach',P,k,x:s.x,y:s.y,r:28,worldStart:{x:wx,y:wy,angle:Math.atan2(pm.y-wy,pm.x-wx)}})}
    ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(230,190,140,.9)';ctx.fillText('🏴‍☠️ Balenieri',c0.x,c0.y-pm.size*z*1.6-14)}
   // cavo della fuocina
   if(hunt&&hunt.si===si){const pm=window.__levPosMap.get(hunt.id);const k=(now-hunt.t0)/hunt.dur;if(pm){const a=W2S(state.x,state.y),b=W2S(pm.x,pm.y);ctx.strokeStyle='rgba(230,210,170,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2+Math.sin(t*9)*10,(a.y+b.y)/2+Math.cos(t*7)*10,b.x,b.y);ctx.stroke();
     const dx=pm.x-state.x,dy=pm.y-state.y,L=Math.hypot(dx,dy)||1;if(L>200){state.x+=dx/L*Math.min(60,L-200)*dt;state.y+=dy/L*Math.min(60,L-200)*dt}}
    if(k>=1||!pm)endHunt()}
   // l'orfano adottato
   // v6.44: l'orfano nuota accanto o dietro la nave (non le gira più attorno) e ogni tanto la tocca col muso
   const pets=companions();
   for(const id of followerPositions.keys())if(!pets.some(pet=>pet.id===id))followerPositions.delete(id);
   for(const [index,pet] of pets.entries()){const sp=LD().SP[pet.k];if(sp){
     let {PF,petPos}=followerPositions.get(pet.id)||{};
     const sW=Math.max(4/z,LD().sizeAt(sp,Math.max(1,day()-pet.born))*.6),h=state.heading||0,fw={x:Math.sin(h),y:-Math.cos(h)},rt={x:Math.cos(h),y:Math.sin(h)};
     let Rs=22;try{Rs=20*(shipClassScale(state.ships[0].type)||1)*systemShipScale*1.4}catch(e){}
     if(!PF||PF.si!==si){PF={si,side:index?-1:1,next:10,nT:9,nudge:0,vx:0,vy:0,ang:h-Math.PI/2,sw:0,ck:0};petPos=null}PF.ck+=dt;const T=PF.ck;
     if(pets.length===2)PF.side=index?-1:1;
     if(pets.length===1&&T>PF.next){const o=[1,-1,0].filter(v=>v!==PF.side);PF.side=o[Math.floor(Math.random()*o.length)];PF.next=T+12+Math.random()*14}
     // posto: la testa all'altezza del fianco (±1) o subito dietro la poppa (0); il corpo segue dietro
     const sway=Math.sin(t*.7)*sW*.25;let want,face=h-Math.PI/2,touch=false;
     const sd=Rs*.4+sW*.55+8+Math.abs(sway);if(PF.side)want={x:state.x+rt.x*PF.side*sd+fw.x*Rs*.15,y:state.y+rt.y*PF.side*sd+fw.y*Rs*.15};
     else want={x:state.x-fw.x*(Rs+sW*.3+10)+rt.x*sway,y:state.y-fw.y*(Rs+sW*.3+10)+rt.y*sway};
     if(!PF.nudge&&T>PF.nT+index*5&&petPos&&Math.hypot(petPos.x-want.x,petPos.y-want.y)<sW*2+60)PF.nudge=T;
     if(PF.nudge){const k=T-PF.nudge;if(k<2.6){const ux=petPos.x-state.x,uy=petPos.y-state.y,L=Math.hypot(ux,uy)||1,pull=k<1.2?1:k<1.7?1:Math.max(0,1-(k-1.7)/.9);
       const cf=(ux*fw.x+uy*fw.y)/L,cs=(ux*rt.x+uy*rt.y)/L,hull=1/Math.sqrt((cf/Rs)**2+(cs/(Rs*.38))**2)+2,tx=state.x+ux/L*hull,ty=state.y+uy/L*hull;want={x:want.x+(tx-want.x)*pull,y:want.y+(ty-want.y)*pull};face=Math.atan2(-uy,-ux);touch=k>1&&k<1.7&&L<hull+10}
      else{PF.nudge=0;PF.nT=T+9+Math.random()*13}}
     if(!petPos||Math.hypot(petPos.x-state.x,petPos.y-state.y)>4000){petPos={x:want.x,y:want.y};PF.vx=PF.vy=0}
     // molla smorzata: accelera e frena come un animale, niente scatti
     const K=PF.nudge?5:3.2,D=2*Math.sqrt(K)*.9;PF.vx+=((want.x-petPos.x)*K-PF.vx*D)*dt;PF.vy+=((want.y-petPos.y)*K-PF.vy*D)*dt;petPos.x+=PF.vx*dt;petPos.y+=PF.vy*dt;
     const sp2=Math.hypot(PF.vx,PF.vy);if(sp2>sW*.8&&!touch&&!(PF.nudge&&T-PF.nudge>.8))face=Math.atan2(PF.vy,PF.vx);
     const da=Math.atan2(Math.sin(face-PF.ang),Math.cos(face-PF.ang));PF.ang+=Math.max(-2.2*dt,Math.min(2.2*dt,da));
     PF.sw+=dt*(.6+Math.min(2.5,sp2/Math.max(20,sW*2)));// la coda batte più in fretta quando nuota veloce
     const p=W2S(petPos.x,petPos.y),size=sW*z;LD().drawBeast(ctx,p.x,p.y,PF.ang,size,sp,PF.sw,false,.95,touch?1.8:1);
     if(touch){const cx2=W2S(state.x+(petPos.x-state.x)*.55,state.y+(petPos.y-state.y)*.55),k=(T-PF.nudge-1)/.7;ctx.strokeStyle='rgba(255,190,225,'+(.7*(1-k)).toFixed(2)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx2.x,cx2.y,(4+k*18)*Math.max(.6,Math.min(2,z*2)),0,TAU);ctx.stroke();
      if(!PF.booped){PF.booped=1;try{window.__levCall&&Math.random()<.5&&window.__levCall(pet.k,.25,sW)}catch(e){}}}else PF.booped=0;
     followerPositions.set(pet.id,{PF,petPos});
     ctx.font='9px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(170,230,255,.8)';ctx.fillText(pet.name+' · '+petStage(pet),p.x,p.y+Math.max(4,size)*1.8+10)}}
   ctx.restore();
   // pellegrini: seguirli da vicino rivela la rotta per un'altra galassia
   const PG=pods(si).find(P=>P.cross&&alive(P).length);if(PG){const pm=window.__levPosMap.get(alive(PG)[0].id);if(pm&&Math.hypot(pm.x-state.x,pm.y-state.y)<1100)pilgrimAcc+=dt;else pilgrimAcc=Math.max(0,pilgrimAcc-dt*.5);
    if(pilgrimAcc>25&&(state.pilgrimDone||{})[PG.id]!==day()){pilgrimAcc=0;(state.pilgrimDone??={})[PG.id]=day();
     let g0=-1;try{g0=galaxyOfSystem(si)}catch(e){}const here=systems[si];
     const ids=systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&!state.discovered.includes(i)&&(()=>{try{return galaxyOfSystem(i)!==g0}catch(e){return true}})()).sort((a,b)=>Math.hypot(systems[a].x-here.x,systems[a].y-here.y)-Math.hypot(systems[b].x-here.x,systems[b].y-here.y)).slice(0,4);
     for(const i of ids)discoverSystem(i);toast(ids.length?'🐋 Seguendo i pellegrini hai trovato la rotta verso '+ids.map(i=>systems[i].name).join(', '):'🐋 I pellegrini se ne vanno verso stelle che conosci già')}}
  }catch(e){}}}
 // tocchi: carcasse e balenieri
 try{let down=null;C.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}},true);
  C.addEventListener('pointerup',e=>{const d0=down;down=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system')return;if(battle&&!battle.result)return;
   const r=C.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
   for(const mk of marks){if(Math.hypot(mk.x-sx,mk.y-sy)>mk.r)continue;e.stopImmediatePropagation();
    if(mk.kind==='poach'){amberMarket(mk.P.id);return}
    if(mk.kind==='carc'){const o=mk.o;if((state.derelictsDone||{})[o.id]){toast('☠ La carcassa è già stata ripulita');return}
     if(Math.hypot(o.x-state.x,o.y-state.y)>500){toast('☠ Carcassa di '+o.name+' · avvicinati per entrarci');return}
     try{window.__derelicts.startCustom({id:o.id,name:'Carcassa di '+o.name,seed:o.seed,si:state.system,ang:0},[])}catch(err){}return}}},true)}catch(e){}

 /* ── rotte del canto e cantore sentinella ── */
 if(typeof jump==='function'){const _j=jump;jump=function(id,cost){try{if(id!==state.system&&has(state.system,'balena')&&cost>0){cost=Math.round(cost*.6);toast('🐋 Segui il canto delle balene: salto più economico')}}catch(e){}return _j.call(this,id,cost)}}
 const warned=new Map();
 setInterval(()=>{try{if(typeof state==='undefined'||state.mode!=='system'||!has(state.system,'cantore'))return;
  for(const n of traffic){if(n.role!=='Pirata'||n.hidden||n.dead)continue;const p=npcPosition(n),d=Math.hypot(p.x-state.x,p.y-state.y);const key=state.system+':'+n.id+':'+day();
   if(d<3000&&!warned.has(key)){warned.set(key,1);const a=Math.atan2(p.y-state.y,p.x-state.x),dir=['➡️ a est','↘️ a sud-est','⬇️ a sud','↙️ a sud-ovest','⬅️ a ovest','↖️ a nord-ovest','⬆️ a nord','↗️ a nord-est'][((Math.round(a/(Math.PI/4))%8)+8)%8];
    toast('🎵 Il cantore ha sentito dei pirati '+dir);break}}}catch(e){}},6000);
 window.__whaler={type:WHALER,hunt:()=>hunt,carcasses,raging,poach:poachTarget,amber:amberMarket};

 /* ── il leviatano allevato in battaglia: non muore mai, cresce e combatte con te ── */
 // v6.26: il leviatano allevato resta con te per sempre; in battaglia, dopo 8 colpi presi, si allontana dallo scontro
 const petAge=pet=>pet?Math.max(0,day()-pet.born):0;
 const petStage=(pet=state.levPet)=>{const a=petAge(pet);return a<30?'piccolo':a<120?'giovane':'adulto'};
 window.__levPetStage=petStage;
 const PET_HITS=8;
 const leviathanEnemies=b=>b.enemies.filter(u=>u.hull>0&&!u.fled&&
  (u.leviathan||b.kind==='evilBrood'||b.kind==='evilLev'&&u===b.enemies[0]));
 if(typeof deployBattle==='function'){const _d=deployBattle;deployBattle=function(){
  const previous=battle,r=_d.apply(this,arguments),b=battle;
  if(!b||b===previous||b.result||b.boarding||!b.allies[0])return r;
  const f=b.allies[0],big=combatWidth>1000;
  b.pets=companions().flatMap((pet,i)=>{
   const sp=LD().SP[pet.k];if(!sp)return [];
   const sz=LD().sizeAt(sp,Math.max(1,petAge(pet)))*.6,stage=petStage(pet);
   const p={sp,name:pet.name,stage,x:f.x-60,y:f.y+(i?-60:60),ang:0,
    size:big?Math.max(14,Math.min(160,sz)):Math.max(8,Math.min(50,sz*.25)),
    biteAt:0,lt:b.time,rage:0,hits:0,dead:new Set()};
   combatLog(b,'🐋 '+pet.name+(stage==='piccolo'&&!leviathanEnemies(b).length?' resta vicino all’ammiraglia':' entra in battaglia al tuo fianco'));
   return [p];
  });
  return r;
 }}
 // Dopo otto colpi un compagno si ritira, anche se simuli la battaglia.
 if(typeof advanceCombatShot==='function'){const _s=advanceCombatShot;advanceCombatShot=function(b,shot,dt){
  const flying=_s.apply(this,arguments);
  if(!flying)return flying;
  for(const P of b?.pets||[]){
   if(P.out)continue;
   if(shot.hostile&&P.stage==='adulto'&&P.sp.k==='cantore'&&!shot._pc){
    shot._pc=1;
    if(Math.random()<.25){combatEffect(b,shot.x,shot.y,P.sp.glow,'hit');return false}
   }
   const radius=P.size*(P.stage==='adulto'&&P.sp.k==='balena'?2.6:1.05);
   if(Math.hypot(shot.x-P.x,shot.y-P.y)>radius)continue;
   combatEffect(b,shot.x,shot.y,P.sp.glow,'hit');
   P.hits++;
   if(shot.hostile&&P.stage==='piccolo'&&b.time>P.rage){
    P.rage=b.time+6;combatLog(b,'🐋 Hanno colpito '+P.name+': la flotta si infuria');
   }
   if(P.hits>=PET_HITS){P.out=true;combatLog(b,'🐋 '+P.name+' è stato colpito troppe volte e si allontana dalla battaglia')}
   return false;
  }
  return flying;
 }}
 if(typeof damageCombatShip==='function'){const _dm=damageCombatShip;damageCombatShip=function(b,ship,shot){
  if(shot?.hostile===false&&shot.damage&&b?.pets?.some(p=>b.time<p.rage))shot={...shot,damage:shot.damage*1.3};
  return _dm.call(this,b,ship,shot);
 }}
 function stepPet(b,P){const dt=Math.max(0,Math.min(.1,b.time-P.lt));P.lt=b.time;if(!dt)return;
  const f=b.allies.find(u=>u.hull>0&&!u.fled)||b.allies[0];let tx=f.x-Math.cos(f.angle||0)*P.size*2,ty=f.y-Math.sin(f.angle||0)*P.size*2,spd=P.size*2.5;
  if(P.out){const a=Math.atan2(P.y-f.y,P.x-f.x);tx=P.x+Math.cos(a)*2000;ty=P.y+Math.sin(a)*2000;spd=P.size*3}
  else{
   const wild=b.lev?.angry==='ally'&&!b.lev.flee&&!b.lev.gone?b.lev:null;
   const beasts=leviathanEnemies(b);
   const foes=wild?[wild]:beasts.length?beasts:P.stage==='piccolo'?[]:b.enemies.filter(u=>u.hull>0&&!u.fled&&Math.hypot(u.x-f.x,u.y-f.y)<(combatWidth>1000?900:260));
   if(foes.length){const t=foes.sort((u,v)=>Math.hypot(u.x-P.x,u.y-P.y)-Math.hypot(v.x-P.x,v.y-P.y))[0];tx=t.x;ty=t.y;spd=wild||beasts.length?Math.max(110,P.size*3.2):P.size*3.2;
    if(Math.hypot(t.x-P.x,t.y-P.y)<P.size+(t.radius||t.size||12)+6&&b.time>P.biteAt){P.biteAt=b.time+(P.stage==='adulto'?1.6:2.2);
     const fraction=P.stage==='adulto'?.14:P.stage==='piccolo'?.025:.08;
     const damage=Math.max(2,Math.round((t.maxHull||t.hpMax||100)*fraction));
     if(wild){
      t.dmg=(t.dmg||0)+damage;
      combatEffect(b,t.x,t.y,P.sp.glow,'hit');
      if(t.dmg>=t.hpMax){t.flee=true;t.angry=null;combatLog(b,'🐋 '+P.name+' ha respinto '+(t.name||t.sp.n))}
     }else damageCombatShip(b,t,{damage,torpedo:true,x:t.x,y:t.y,tint:P.sp.glow,shooter:null,angle:Math.atan2(t.y-P.y,t.x-P.x)});
    }
   }
  }
  // lo spazzino adulto mangia i rottami dei nemici abbattuti e ripara un po' le tue navi
  if(P.stage==='adulto'&&P.sp.k==='spazzino')for(const u of b.enemies)if(u.hull<=0&&!P.dead.has(u)){P.dead.add(u);const a=b.allies.filter(v=>v.hull>0).sort((v,w)=>v.hull/v.maxHull-w.hull/w.maxHull)[0];if(a){a.hull=Math.min(a.maxHull,a.hull+a.maxHull*.08);combatLog(b,'🦀 '+P.name+' divora i rottami e ripara '+a.name)}}
  const want=Math.atan2(ty-P.y,tx-P.x);let d=want-P.ang;d=Math.atan2(Math.sin(d),Math.cos(d));P.ang+=Math.max(-dt*2,Math.min(dt*2,d));
  const L=Math.hypot(tx-P.x,ty-P.y);if(L>P.size*.5){P.x+=Math.cos(P.ang)*Math.min(spd,L*2)*dt;P.y+=Math.sin(P.ang)*Math.min(spd,L*2)*dt}}
 const step=stepCombat;
 stepCombat=function(b,dt){
  const outcome=step.apply(this,arguments);
  if(!outcome&&!b.result)for(const pet of b.pets||[])stepPet(b,pet);
  return outcome;
 };
 const drawArena=drawBattleArena;
 drawBattleArena=function(c,b){
  const result=drawArena.apply(this,arguments);
  for(const P of b?.pets||[])LD().drawBeast(c,P.x,P.y,P.ang,P.size,P.sp,b.time,false,P.out?.6:1,b.time<P.rage?1.8:1);
  return result;
 };


})();
