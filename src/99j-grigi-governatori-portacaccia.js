/* v6.59 · Tre ritocchi.
   1. Navi dei Grigi: sfere perfette viste dall'alto, metallo lucido fotorealistico. Lo sprite (npcSprite per la specie
      'grigi') è simmetrico per rotazione; sulla mappa la luce arriva dalla stella vera (riflesso, terminatore e
      riflesso del pianeta più vicino disegnati a ogni fotogramma in drawAlienShip).
   2. Colonie: il governatore assegnato costruisce da solo miniere, industrie e difese con le tasse della colonia.
      Ogni giorno mette da parte una quota delle tasse (di serie 50%, scelta in «Gestisci colonia»: 0/25/50/75/100%)
      nel fondo della colonia (c.govFund); quando basta avvia un cantiere (c.govBuild) che dura qualche giorno.
      La gestione automatica di src/62 non spende più i tuoi crediti per miniere/industrie/difese dove c'è un governatore.
   3. Portacaccia: metà della grandezza, in mappa (shipClassScale, npcRoleScale.Portaerei) e in battaglia (combatClassFrame). */
(function(){
 'use strict';
 /* ═══════════ 1 · sfere dei Grigi ═══════════ */
 const isGrey=f=>{try{const c=civs[f];if(!c)return false;const sp=species[c.speciesId];return c.frontierKey==='grigi'||(sp&&sp.key==='grigi')}catch(e){return false}};
 const sphereCache=new Map();
 function hsh(n){n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return ((n^n>>>16)>>>0)/4294967296}
 /* sfera di metallo vista dall'alto: niente luce direzionale cotta (la mette chi disegna), solo ciò che resta uguale ruotando */
 function sphereSprite(variant){
  const key=variant%6;if(sphereCache.has(key))return sphereCache.get(key);
  const Wd=104,Hd=120,cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;const c=cv.getContext('2d');
  const cx=Wd/2,cy=Hd/2,R=49;
  const tint=[[176,182,192],[168,174,186],[184,186,190],[160,170,182],[178,176,184],[170,178,188]][key];
  const rgb=(k,a=1)=>'rgba('+Math.round(tint[0]*k)+','+Math.round(tint[1]*k)+','+Math.round(tint[2]*k)+','+a+')';
  // corpo: il centro guarda la telecamera (più chiaro), il bordo sfugge (fresnel: scuro, poi un filo di riflesso del cielo)
  let g=c.createRadialGradient(cx,cy,0,cx,cy,R);
  g.addColorStop(0,rgb(.92));g.addColorStop(.45,rgb(.74));g.addColorStop(.78,rgb(.46));g.addColorStop(.93,rgb(.22));g.addColorStop(1,rgb(.12));
  c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fill();
  c.save();c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.clip();
  // riflesso dell'ambiente: anello chiaro sottile vicino al bordo (stelle e nebulose riflesse)
  g=c.createRadialGradient(cx,cy,R*.8,cx,cy,R);g.addColorStop(0,'rgba(150,180,230,0)');g.addColorStop(.72,'rgba(170,200,245,.22)');g.addColorStop(.86,'rgba(120,150,200,.05)');g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;c.fillRect(0,0,Wd,Hd);
  // giunture concentriche: incisione scura + filo di luce, larghe e morbide per non sfarfallare
  for(const k of [.30,.56,.80]){const r=R*k;c.lineWidth=1.6;c.strokeStyle='rgba(20,24,32,.42)';c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
   c.lineWidth=1;c.strokeStyle='rgba(235,240,250,.16)';c.beginPath();c.arc(cx,cy,r+1.3,0,Math.PI*2);c.stroke()}
  // micro graffi radiali del metallo spazzolato
  for(let i=0;i<220;i++){const a=hsh(i*7+key*131)*Math.PI*2,r0=R*(.08+hsh(i*13+key)*.86),l=2+hsh(i*5)*5;
   c.strokeStyle='rgba('+(hsh(i)>.5?'255,255,255,.05':'0,0,0,.06')+')';c.lineWidth=.6;c.beginPath();c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);c.lineTo(cx+Math.cos(a)*(r0+l),cy+Math.sin(a)*(r0+l));c.stroke()}
  // oblò centrale: lente scura con un bagliore freddo
  g=c.createRadialGradient(cx,cy,0,cx,cy,R*.17);g.addColorStop(0,'rgba(150,235,255,.95)');g.addColorStop(.35,'rgba(60,140,190,.85)');g.addColorStop(.8,'rgba(14,22,34,.95)');g.addColorStop(1,'rgba(40,46,56,1)');
  c.fillStyle=g;c.beginPath();c.arc(cx,cy,R*.17,0,Math.PI*2);c.fill();
  c.lineWidth=1.4;c.strokeStyle='rgba(225,232,242,.5)';c.beginPath();c.arc(cx,cy,R*.17,0,Math.PI*2);c.stroke();
  // fila di piccole luci di posizione sull'anello medio
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=cx+Math.cos(a)*R*.68,y=cy+Math.sin(a)*R*.68;const gg=c.createRadialGradient(x,y,0,x,y,3.2);gg.addColorStop(0,'rgba(190,240,255,.85)');gg.addColorStop(1,'rgba(190,240,255,0)');c.fillStyle=gg;c.fillRect(x-4,y-4,8,8)}
  c.restore();
  // contorno: occlusione sul bordo
  c.lineWidth=1.2;c.strokeStyle='rgba(6,8,12,.75)';c.beginPath();c.arc(cx,cy,R-.4,0,Math.PI*2);c.stroke();
  cv.exhausts=[];cv.exhaustColor='160,230,255';cv.greySphere=true;
  sphereCache.set(key,cv);return cv;
 }
 window.__greySphere=sphereSprite;
 if(typeof npcSprite==='function'){const _np=npcSprite;npcSprite=function(faction,color,role,variant){if(isGrey(faction)&&role!=='Pirata')return sphereSprite(variant|0);return _np.apply(this,arguments)}}
 // luce vera dalla stella del sistema: riflesso speculare, terminatore, alone di sollevamento
 function starScreen(){try{const cam=systemCameraCenter(),z=state.zoom;return {x:W/2-cam.x*z,y:H/2-cam.y*z}}catch(e){return null}}
 if(typeof drawAlienShip==='function'){const _da=drawAlienShip;drawAlienShip=function(x,y,color,faction,angle,role,id,thrust=.75,scale){
  if(!isGrey(faction)||role==='Pirata')return _da.apply(this,arguments);
  const sc=scale??(npcRoleScale[role]||1),D=26*sc*.94,R=D/2,spr=sphereSprite(id|0),st=starScreen();
  let lx=-.6,ly=-.6;if(st){const dx=st.x-x,dy=st.y-y,m=Math.hypot(dx,dy)||1;lx=dx/m;ly=dy/m}
  ctx.save();ctx.translate(x,y);
  // ombra portata morbida sul lato opposto alla stella
  let g=ctx.createRadialGradient(-lx*R*.5,-ly*R*.5,R*.2,-lx*R*.5,-ly*R*.5,R*1.45);g.addColorStop(0,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(-lx*R*.5,-ly*R*.5,R*1.45,0,Math.PI*2);ctx.fill();
  ctx.imageSmoothingEnabled=true;ctx.drawImage(spr,-R*104/98,-R*120/98,R*2*104/98,R*2*120/98);
  ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.clip();
  // terminatore: il lato lontano dalla stella si scurisce
  g=ctx.createLinearGradient(lx*R,ly*R,-lx*R,-ly*R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.08)');g.addColorStop(1,'rgba(2,4,10,.62)');ctx.fillStyle=g;ctx.fillRect(-R,-R,2*R,2*R);
  // luce calda diffusa e riflesso speculare stretto verso la stella
  ctx.globalCompositeOperation='lighter';
  g=ctx.createRadialGradient(lx*R*.38,ly*R*.38,0,lx*R*.38,ly*R*.38,R*.95);g.addColorStop(0,'rgba(255,236,205,.30)');g.addColorStop(1,'rgba(255,236,205,0)');ctx.fillStyle=g;ctx.fillRect(-R,-R,2*R,2*R);
  g=ctx.createRadialGradient(lx*R*.5,ly*R*.5,0,lx*R*.5,ly*R*.5,R*.2);g.addColorStop(0,'rgba(255,255,250,.95)');g.addColorStop(.4,'rgba(255,250,235,.45)');g.addColorStop(1,'rgba(255,250,235,0)');ctx.fillStyle=g;ctx.fillRect(-R,-R,2*R,2*R);
  // controluce: un filo di luce sul bordo opposto (la nebulosa dietro)
  ctx.globalCompositeOperation='source-over';ctx.restore();
  ctx.lineWidth=Math.max(.6,R*.05);ctx.strokeStyle='rgba(150,190,255,.28)';ctx.beginPath();ctx.arc(0,0,R*.97,Math.atan2(-ly,-lx)-.9,Math.atan2(-ly,-lx)+.9);ctx.stroke();
  ctx.restore();
 }}

 /* ═══════════ 2 · il governatore costruisce con le tasse ═══════════ */
 const KINDS={mine:'⛏️ Miniere',industry:'🏭 Industrie',defense:'🛡️ Difese'};
 const price=(c,k)=>180+(c[k]||0)*220;
 const gov=key=>{try{initGov();const g=state.governance,id=g.assignments[key];return id==null?null:g.staff.find(s=>s.id===id)||null}catch(e){return null}};
 window.__govBuilds=key=>!!gov(key);
 const shareOf=c=>c.govShare==null?.5:c.govShare;
 function pick(key,c){
  // difese: almeno metà del livello medio produttivo, di più con disordini o minacce vicine
  const occ=state.occupations&&state.occupations[key],unrest=occ?occ.unrest||0:0;
  const prod=((c.mine||0)+(c.industry||0))/2,wantDef=Math.ceil(prod*(unrest>40?.8:.5));
  if((c.defense||0)<wantDef)return 'defense';
  // industrie rendono di più per credito, ma il governatore non lascia indietro le miniere
  return (c.industry||0)<=(c.mine||0)+2?'industry':'mine';
 }
 function govDay(){
  if(!state.owned||!state.owned.length)return;state.colonies??={};
  for(const key of state.owned){const st=gov(key);if(!st)continue;
   const c=state.colonies[key]??={mine:0,industry:0,defense:0};
   const tax=Math.max(0,Math.round(colonyRevenue(c)*shareOf(c)));
   if(tax>0){const take=Math.min(tax,Math.max(0,state.credits||0));state.credits-=take;c.govFund=(c.govFund||0)+take}
   if(c.govBuild){c.govBuild.left--;if(c.govBuild.left<=0){const k=c.govBuild.k;c[k]=(c[k]||0)+1;
     const msg=st.name+' ha completato '+KINDS[k].slice(3)+' livello '+c[k]+' su '+govPlanetName(key);
     try{state.governance.lastReport.unshift('G'+state.day+': '+msg)}catch(e){}try{log('🏗️ '+msg)}catch(e){}c.govBuild=null}
    continue}
   const k=pick(key,c),cost=price(c,k);
   if((c.govFund||0)>=cost){
    // un governatore poco onesto gonfia i preventivi
    const graft=st.honesty<35?Math.round(cost*.12):0;
    c.govFund-=cost+graft;const days=1+Math.floor((c[k]||0)/8)+(st.skill<55?1:0);
    c.govBuild={k,left:days,total:days,cost,started:state.day};
   }
  }
 }
 let lastDay=-1;
 setInterval(()=>{try{if(!state||!state.ships)return;const d=state.day||0;if(d===lastDay)return;const first=lastDay<0;lastDay=d;if(!first)govDay()}catch(e){console.warn('governatori',e)}},2000);
 window.__govDay=govDay;
 window.__govShare=(key,v)=>{const c=(state.colonies??={})[key]??={mine:0,industry:0,defense:0};c.govShare=v;const [si,pi]=key.split(':').map(Number);try{showColony(si,pi)}catch(e){}};
 /* riquadro nel menu della colonia */
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(id,fn,html){
  try{if(typeof id==='string'&&id.startsWith('showColony:')&&typeof html==='string'){
   const key=id.slice(11),c=(state.colonies||{})[key]||{},st=gov(key),sh=shareOf(c),tax=colonyRevenue(c);
   let box='<div class="line" style="display:block"><b>🏗️ Cantieri del governatore</b>';
   if(!st)box+='<small>Nessun governatore: assegnane uno con «Delega a un governatore» e costruirà da solo miniere, industrie e difese con le tasse di questa colonia.</small>';
   else{
    const b=c.govBuild,next=b?null:pick(key,c),cost=next?price(c,next):0,fund=Math.round(c.govFund||0);
    box+='<small>'+st.name+' mette da parte il '+Math.round(sh*100)+'% delle tasse (≈'+Math.round(tax*sh)+' cr/giorno). Fondo: '+fund+' cr.</small>';
    box+=b?'<small>In costruzione: '+KINDS[b.k]+' livello '+((c[b.k]||0)+1)+' · '+b.left+' giorni</small>':'<small>Prossimo: '+KINDS[next]+' livello '+((c[next]||0)+1)+' · '+cost+' cr'+(fund<cost&&tax*sh>0?' · fra circa '+Math.ceil((cost-fund)/(tax*sh))+' giorni':'')+'</small>';
    box+='<div class="chips" style="margin-top:6px">'+[0,.25,.5,.75,1].map(v=>'<button onclick="__govShare(\''+key+'\','+v+')" style="'+(Math.abs(v-sh)<.01?'outline:2px solid #ffd36a':'opacity:.8')+'">'+Math.round(v*100)+'%</button>').join('')+'</div>';
   }
   box+='</div>';
   const i=html.indexOf('<div class="line"><span>⛏️');html=i>=0?html.slice(0,i)+box+html.slice(i):html+box;
  }}catch(e){}
  const a=[...arguments];a[2]=html;return _om.apply(this,a)}}

 /* ═══════════ 3 · portacaccia a metà ═══════════ */
 const HALF=.5;
 if(typeof shipClassScale==='function'){const _s=shipClassScale;shipClassScale=function(type){const r=_s.apply(this,arguments);try{if(shipTypes[type]&&shipTypes[type].family==='Portaerei')return r*HALF}catch(e){}return r}}
 if(typeof combatClassFrame==='function'){const _f=combatClassFrame;combatClassFrame=function(scale,carrier){const r=_f.apply(this,arguments);if(carrier&&r)return {...r,size:Math.round(r.size*HALF),radius:Math.round(r.radius*HALF)};return r}}
 try{npcRoleScale.Portaerei=npcRoleScale.Portaerei*HALF}catch(e){}
})();
