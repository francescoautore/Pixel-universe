/* ───────── v6.29 · Pirati bulli ─────────
   Tre flottiglie di una decina di navi pirata vagano di sistema in sistema (state.bullies). Quando sono nel tuo sistema:
   · reputazione sotto l'80% → ti si stringono attorno, ti colpiscono un paio di volte (usura della nave) e rubano il 59% del carico,
     sempre con frasi sarcastiche e umilianti su di te, la tua casata, le tue navi e i tuoi pianeti;
   · se ne hai già battute almeno due → ti evitano, ma ti guardano in cagnesco;
   · se la taglia sulla tua testa è altissima → ti stimano e ti lodano.
   Tocco sulla flottiglia → la affronti. Vittoria: la flottiglia si disperde per 15 giorni e poi torna con navi nuove. */
(function(){
 'use strict';
 const TAU=Math.PI*2,hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const day=()=>state.day||0,pick=a=>a[Math.floor(Math.random()*a.length)];
 const sysName=si=>(systems[si]&&systems[si].name)||'questo buco';
 const esc2=s=>String(s).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
 const GANGS=[{name:'La Banda del Sogghigno',boss:'Grasso Okko',color:'#c0392b'},{name:'Le Iene di Velluto',boss:'Madame Ruggine',color:'#b0598f'},{name:'I Ridanciani di Kor',boss:'Kor il Breve',color:'#d4802a'}];
 const N=10,INFAMY=60;
 function gangs(){const S=state.bullies??={list:null,wins:0};if(!S.list){const real=systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&systems[i].planets.length);
   S.list=GANGS.map((g,k)=>({k,si:real[hs(k*77+5)%real.length],next:day()+2,gone:0,beaten:0,hitDay:-1,ships:N,gen:0}))}return S}
 // reputazione in percentuale (media delle reputazioni con le civiltà), infamia = taglia
 function repPct(){try{const v=Object.values(state.rep||{}).filter(x=>typeof x==='number');if(!v.length)return 50;const a=v.reduce((s,x)=>s+x,0)/v.length;return Math.max(0,Math.min(100,50+a/2))}catch(e){return 50}}
 const infamous=()=>(state.wanted||0)>=INFAMY;
 const feared=()=>gangs().wins>=2;
 const mood=g=>infamous()?'esteem':feared()||(g&&g.beaten>0)?'avoid':repPct()<80?'bully':'ignore';
 // chi sei, per prenderti in giro bene
 function you(){let hero='Comandante',house=null;try{const h=window.__heroTest.hero();hero=h.name||hero}catch(e){try{hero=state.ships[0].crew.members[0].name||hero}catch(e2){}}try{house=state.family&&state.family.house}catch(e){}
  const ship=state.ships[0]||{},type=(shipTypes[ship.type]||{}).name||'barattolo',owned=(state.owned||[]).map(k=>{const [si,pi]=k.split(':').map(Number);return systems[si]&&systems[si].planets[pi]&&systems[si].planets[pi].name}).filter(Boolean);
  return {hero,house,ship:ship.name||'la tua nave',type,fleet:state.ships.length,planet:owned[0]||null,planets:owned.length,credits:state.credits||0,cargo:(state.cargo||[]).reduce((a,b)=>a+b,0)}}
 function insult(){const y=you();const L=[
  'Guardate chi c’è: '+y.hero+'! Pensavo fossi un rottame alla deriva.',
  'La «'+y.ship+'»? Sembra una lattina che qualcuno ha preso a calci fin qui.',
  'Una '+y.type+'? Mia nonna ci teneva le conserve, in una così.',
  y.house?'Casa '+y.house+'? Mai sentita. Neanche al bar, e al bar si sente di tutto.':'Niente casata, eh? Neanche i tuoi ti vogliono.',
  y.planet?'Abbiamo visto '+y.planet+'. Bella colonia. Per i topi.':'Neanche un pianeta tuo? Nemmeno un sasso?',
  y.planets>3?y.planets+' pianeti e ancora voli come un mercante ubriaco.':'Con '+y.fleet+(y.fleet===1?' nave sola':' navi')+' pensi di fare paura a qualcuno?',
  'Con '+Math.round(y.credits).toLocaleString('it-IT')+' crediti in tasca? Ti offriamo noi da bere. Anzi no.',
  'Tranquillo, ti alleggeriamo un po’ la stiva. Così voli più veloce. Ringrazia.',
  'Ehi, '+y.hero+'! Salutaci la mamma. Ah già, ti ha venduto ai pirati per un pieno di carburante.',
  'Sei così lento che ti abbiamo superato due volte e ti abbiamo pure fatto le foto.'];return pick(L)}
 function grumble(){const y=you();return pick(['Lasciatelo stare. È quello che ci ha fatto saltare i motori. Per ora.','Guardalo, '+y.hero+'. Un giorno, '+y.hero+', un giorno…','Si gira largo, ragazzi. Largo. Ma non abbassate lo sguardo.','Non è finita, «'+y.ship+'». Non è finita.'])}
 function praise(){const y=you();return pick(['È '+y.hero+'! Inchinatevi, idioti: ha una taglia più grossa di tutta la nostra flotta.','Capo, posso avere un autografo sulla stiva?','Con una taglia così, '+y.hero+', tu sei leggenda. Noi siamo solo rumore.','Se mai cerchi ciurma, '+(y.house?'Casa '+y.house:y.hero)+', noi ci siamo. Senza paga, quasi.','Salve, maestro. Oggi la galassia trema per te, non per noi.'])}
 // ── vita delle flottiglie
 function stepDay(){const S=gangs(),real=systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&systems[i].planets.length);
  for(const g of S.list){if(g.gone&&day()>=g.gone){g.gone=0;g.ships=N;g.gen++;g.si=real[hs(day()*13+g.k)%real.length]}
   if(!g.gone&&day()>=g.next){const here=systems[g.si],near=real.filter(i=>i!==g.si&&Math.hypot(systems[i].x-here.x,systems[i].y-here.y)<2400);g.si=(near.length?near:real)[Math.floor(Math.random()*(near.length||real.length))];g.next=day()+1+Math.floor(Math.random()*3)}}}
 // ── posizione nel sistema: arrivano dal bordo e si comportano secondo l'umore
 const P={};
 function posOf(g,dt){const t=performance.now()/1000,m=mood(g);let p=P[g.k];
  if(!p||p.si!==state.system){const a=(hs(g.k*31+day())%628)/100,R=2600;p=P[g.k]={si:state.system,x:state.x+Math.cos(a)*R,y:state.y+Math.sin(a)*R,shots:[]}}
  const dx=state.x-p.x,dy=state.y-p.y,d=Math.hypot(dx,dy)||1,want=m==='bully'?320:m==='esteem'?700:m==='avoid'?2600:1800,sp=(m==="bully"?420:220)*dt;
  if(d>want+60){p.x+=dx/d*Math.min(sp,d-want);p.y+=dy/d*Math.min(sp,d-want)}else if(d<want-60){p.x-=dx/d*sp*.7;p.y-=dy/d*sp*.7}
  p.a=Math.atan2(dy,dx);p.d=d;return p}
 // ── molestie
 let lastSay=0;function say(g,txt){const box=document.getElementById('pu-bully')||(()=>{const e=document.createElement('div');e.id='pu-bully';e.style.cssText='position:fixed;left:10px;right:10px;top:96px;max-width:420px;margin:0 auto;z-index:9500;background:rgba(40,8,8,.88);border:1px solid rgba(255,120,90,.5);border-radius:12px;padding:8px 12px;color:#ffe0d6;font:12px/1.4 system-ui,sans-serif;transition:opacity .5s;opacity:0';e.onclick=()=>{e.style.opacity=0;e.style.pointerEvents='none'};document.body.appendChild(e);return e})();
  box.innerHTML='<b style="color:'+GANGS[g.k].color+'">🏴‍☠️ '+esc2(GANGS[g.k].boss)+' · '+esc2(GANGS[g.k].name)+'</b><br>«'+esc2(txt)+'»';box.style.opacity=1;box.style.pointerEvents='auto';clearTimeout(box._t);box._t=setTimeout(()=>{box.style.opacity=0;box.style.pointerEvents='none'},9000);lastSay=Date.now()}
 function harass(g,p){g.hitDay=day();
  // due colpi sulla nave (animazione + usura)
  for(let k=0;k<2;k++)setTimeout(()=>{p.shots.push({t:performance.now(),k});try{const s=state.ships[0];s.crew.condition=Math.max(35,(s.crew.condition??100)-9)}catch(e){}try{playSfx&&playSfx('hit')}catch(e){}},k*600);
  // rubano il 59% del carico
  let stolen=0;try{for(let i=0;i<state.cargo.length;i++){const q=Math.floor(state.cargo[i]*.59);state.cargo[i]-=q;stolen+=q}}catch(e){}
  say(g,insult());setTimeout(()=>{try{toast('🏴‍☠️ '+GANGS[g.k].name+(stolen?': rubate '+stolen+' unità di carico':': la stiva era vuota, ti hanno preso in giro e basta')+' · nave danneggiata')}catch(e){}},1400);
  try{log('🏴‍☠️ '+GANGS[g.k].name+' ti ha colpito a '+sysName(state.system)+(stolen?' e rubato '+stolen+' unità':''))}catch(e){}
  try{window.__live&&window.__live.deed('bullied','è stato umiliato da '+GANGS[g.k].name+' a '+sysName(state.system))}catch(e){}
  try{save(0,false)}catch(e){}}
 function shipPosition(p,i,t){
  const ring=i<1?0:i<4?1:2,a=p.a+i*2.399+t*.25*(ring%2?1:-1),r=ring*110+(i%3)*25;
  return {x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,angle:p.a+Math.sin(t*2+i)*.15};
 }
 function fight(g){
  if(g.gone||g.si!==state.system||battle&&!battle.result)return;
  if(!authorizeHostility(-1,null,'Attaccare la flottiglia?'))return;
  const p=P[g.k],G=GANGS[g.k],t=performance.now()/1000;
  if(!p)return;
  const enemyShips=Array.from({length:g.ships},(_,i)=>{
   const variant=(g.k*7+i)%8,k=variant%3;
   return {
    worldStart:shipPosition(p,i,t),pirateCls:['sloop','brig','galleon'][k],
    name:['Sloop pirata','Brigantino pirata','Galeone pirata'][k],
    hull:46+k*27+g.gen*6,shield:14+k*7+g.gen*3,power:16+k*10+g.gen,
    agility:1.15-k*.1,sprite:npcSprite(-1,G.color,'Pirata',variant),
    ...combatClassFrame(1+k*.22,false,0,k)
   };
  });
  close();
  deployBattle({kind:'pirate',enemyShips,reward:2600+g.gen*600,enemy:-1,name:G.name,color:G.color,bullyId:g.k});
 }
 function gangMenu(g){const m=mood(g),G=GANGS[g.k];
  const line=m==='bully'?insult():m==='avoid'?grumble():m==='esteem'?praise():'Gira al largo, '+you().hero+'. Oggi siamo di buon umore.';
  let html='<h2>🏴‍☠️ '+esc2(G.name)+'</h2><p>'+g.ships+' navi · capo: '+esc2(G.boss)+(g.beaten?' · le hai battute '+g.beaten+(g.beaten>1?' volte':' volta'):'')+'</p><p>«'+esc2(line)+'»</p><div class="actions"><button id="bgFight">⚔️ Affrontali</button></div>';
  openMenu('bully:'+g.k,()=>gangMenu(g),html);const b=document.getElementById('bgFight');if(b)b.onclick=()=>fight(g)}
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){const b=battle;const r=_f.apply(this,arguments);
  try{if(b&&b.bullyId!=null&&!b.__bullyDone){b.__bullyDone=1;const S=gangs(),g=S.list[b.bullyId];
   if(outcome==='victory'){g.beaten++;S.wins++;g.gone=day()+15;delete P[g.k];toast('🏴‍☠️ '+GANGS[g.k].name+' si disperde · relitti con doppio bottino'+(S.wins===2?' · ora tutte le flottiglie ti girano alla larga':' · loro non ti daranno più fastidio'));try{window.__live&&window.__live.deed('win','ha disperso '+GANGS[g.k].name+' a '+sysName(state.system),state.system,{n:N,foe:GANGS[g.k].name})}catch(e){}}
   else{g.hitDay=day();setTimeout(()=>say(g,pick(['Torna quando avrai imparato a pilotare.','Ahahah! Guardatelo scappare!','La prossima volta porta più navi. O una mamma.'])),1500)}}}catch(e){}return r}}
 // ── i loro relitti valgono il doppio: minerali, crediti e merci recuperabili
 if(typeof registerWrecks==='function'){const _rw=registerWrecks;registerWrecks=function(b){const bully=b&&b.bullyId!=null;let before=null;
  if(bully){const f=state.wreckFields&&state.wreckFields[b.system];before=f?{s:f.scrap,c:f.credits,g:f.cargo.slice()}:{s:0,c:0,g:goods.map(()=>0)}}
  const n=_rw.apply(this,arguments);
  try{if(bully&&n){const f=state.wreckFields[b.system];f.scrap+=f.scrap-before.s;f.credits+=f.credits-before.c;f.cargo=f.cargo.map((v,i)=>v+(v-(before.g[i]||0)));b.bullyLoot=1}}catch(e){}
  return n}}
 // ── disegno e ritmo
 const marks=[];let last=performance.now(),lastDay=-1;
 if(typeof draw==='function'){const _d=draw;draw=function(){_d.apply(this,arguments);marks.length=0;
  try{const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;if(state.mode!=='system'||(battle&&!battle.result))return;
   const cam=systemCameraCenter(),z=state.zoom,t=now/1000;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   for(const g of gangs().list){if(g.gone||g.si!==state.system)continue;const p=posOf(g,dt),G=GANGS[g.k];
    for(let i=0;i<g.ships;i++){const q=shipPosition(p,i,t),sx=(q.x-cam.x)*z+W/2,sy=(q.y-cam.y)*z+H/2,s=Math.max(7,(i?34:46)*z);
     if(sx<-40||sy<-40||sx>W+40||sy>H+40)continue;let spr=null;try{spr=npcSprite(-1,G.color,'Pirata',(g.k*7+i)%8)}catch(e){}
     ctx.save();ctx.translate(sx,sy);ctx.rotate(q.angle+Math.PI/2);if(spr)ctx.drawImage(spr,-s/2,-s/2,s,s);else{ctx.fillStyle=G.color;ctx.beginPath();ctx.moveTo(0,-s/2);ctx.lineTo(s/3,s/2);ctx.lineTo(-s/3,s/2);ctx.fill()}ctx.restore();
     // i colpi
     for(const sh of p.shots){const age=(now-sh.t)/1000;if(age>.5||(i%5)!==sh.k*2)continue;const tx=(state.x-cam.x)*z+W/2,ty=(state.y-cam.y)*z+H/2;ctx.strokeStyle='rgba(255,90,60,'+(1-age*2).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(tx,ty);ctx.stroke();ctx.fillStyle='rgba(255,200,120,'+(1-age*2).toFixed(2)+')';ctx.beginPath();ctx.arc(tx,ty,8*(1-age),0,TAU);ctx.fill()}}
    p.shots=p.shots.filter(sh=>now-sh.t<600);
    const c=(p.x-cam.x)*z+W/2,cy=(p.y-cam.y)*z+H/2,m=mood(g);ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle=m==='bully'?'rgba(255,130,100,.95)':m==='esteem'?'rgba(255,215,120,.95)':'rgba(220,200,190,.85)';
    ctx.fillText('🏴‍☠️ '+G.name+' ('+g.ships+')',c,cy-Math.max(30,260*z));marks.push({g,x:c,y:cy,r:Math.max(40,280*z)});
    // umore
    const busy=window.__screenCovered?.()||(()=>{const q=document.getElementById('panel');return !!(q&&q.offsetParent&&!q.classList.contains('hidden')&&q.innerText.length>60)})()||(state.day||0)<2;
    if(busy){}else if(p.d<1300&&g.hitDay!==day()&&m==='bully')harass(g,p);
    else if(p.d<1500&&Date.now()-lastSay>45000&&(m==='avoid'||m==='esteem'))say(g,m==='avoid'?grumble():praise())}
   ctx.restore()}catch(e){}}}
 setInterval(()=>{try{if(!state||!systems)return;gangs();if(day()!==lastDay){if(lastDay>=0)stepDay();lastDay=day()}}catch(e){}},2000);
 try{let dn=null;C.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY}},true);C.addEventListener('pointerup',e=>{const d0=dn;dn=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system'||(battle&&!battle.result))return;
  const b=C.getBoundingClientRect(),sx=e.clientX-b.left,sy=e.clientY-b.top;for(const m of marks)if(Math.hypot(m.x-sx,m.y-sy)<m.r){e.stopImmediatePropagation();gangMenu(m.g);return}},true)}catch(e){}
 window.__bullies={gangs,mood,repPct,insult,praise,grumble,fight,gangMenu,stepDay,harass,P};
})();
