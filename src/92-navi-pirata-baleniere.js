/* ───────── v6.34 · Navi pirata spaziali e baleniere per ogni civiltà ─────────
   Sprite disegnati a mano dal codice (vista dall'alto, 96×112 come gli altri): pirati in tre classi (sloop, brigantino, galeone:
   vele solari per le civiltà «miste», vele-membrana per le biologiche, pannelli solari per le corazzate; cannoni laser sui fianchi,
   teschio sulla vela maestra, bandiera nera) e baleniere in tre classi (cacciatrice, baleniera, nave-fattoria: fiocina a prua,
   argani, gru, rampa di poppa, strisce di pericolo). Colore e stile dalla civiltà del sistema in cui la nave è nata (ship.civ).
   Nuovi modelli al cantiere: Sloop/Brigantino/Galeone pirata (Militare, livelli 0-2), Cacciatrice di leviatani e Nave-fattoria
   baleniera (fiocina come la Baleniera cosmica). Anche i pirati del traffico, delle battaglie e dei bulli usano i galeoni
   (npcSprite con ruolo 'Pirata'), i bracconieri di src/82 le baleniere (window.__whalerSprite). */
(function(){
 'use strict';
// Navi pirata spaziali per civiltà: vista dall'alto, prua in su. pirateSprite(civ,style,cls) → canvas 96×128
function pirateSprite(color,style,cls,seed){
 const W=96,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const TAU=Math.PI*2,R=(()=>{let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}})();
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=(a,k=1,al=1)=>'rgba('+a.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+','+al+')';
 const col=hex(color),dark=[28,22,26],wood=style==='bio'?[52,40,30]:style==='brute'?[44,46,52]:[58,40,30];
 // proporzioni per classe
 const P={sloop:{L:.62,Wd:.30,masts:1},brig:{L:.78,Wd:.36,masts:2},galleon:{L:.92,Wd:.44,masts:3}}[cls];
 const cx=W/2,top=H*(1-P.L)/2+2,bot=top+H*P.L-4,half=W*P.Wd/2;
 // scafo: prua appuntita, fianchi bombati, poppa squadrata con castello
 const hull=()=>{c.beginPath();c.moveTo(cx,top);c.bezierCurveTo(cx+half*.9,top+H*.12,cx+half*1.05,bot-H*.2,cx+half*.8,bot);c.lineTo(cx-half*.8,bot);c.bezierCurveTo(cx-half*1.05,bot-H*.2,cx-half*.9,top+H*.12,cx,top);c.closePath()};
 // scia dei motori a poppa
 const g0=c.createLinearGradient(0,bot,0,bot+14);g0.addColorStop(0,rgb(col,1.2,.9));g0.addColorStop(1,rgb(col,1,0));c.fillStyle=g0;
 for(const dx of P.masts>1?[-half*.45,0,half*.45]:[-half*.3,half*.3]){c.beginPath();c.moveTo(cx+dx-3,bot);c.lineTo(cx+dx,bot+14);c.lineTo(cx+dx+3,bot);c.fill()}
 // cannoni laser laterali (sporgono dai portelli)
 const guns=P.masts*2+1;for(let k=0;k<guns;k++){const y=top+H*P.L*(.3+.55*k/(guns-1||1));for(const sd of [-1,1]){const xw=cx+sd*half*(.95-.1*Math.abs(k/(guns-1||1)-.5));
  c.fillStyle='#2a2d33';c.fillRect(sd>0?xw-1:xw-7,y-1.5,8,3);c.fillStyle='#ff4a3a';c.fillRect(sd>0?xw+6:xw-8,y-1,2,2)}}
 // scafo con tavolato e bordo dorato
 hull();const g=c.createLinearGradient(cx-half,0,cx+half,0);g.addColorStop(0,rgb(wood,.7));g.addColorStop(.5,rgb(wood,1.35));g.addColorStop(1,rgb(wood,.6));c.fillStyle=g;c.fill();
 c.save();hull();c.clip();c.strokeStyle=rgb(wood,.55);c.lineWidth=1;
 if(style==='brute'){for(let y=top;y<bot;y+=6){c.beginPath();c.moveTo(cx-half,y);c.lineTo(cx+half,y);c.stroke()}for(let x=cx-half;x<cx+half;x+=8){c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke()}}
 else if(style==='bio'){for(let k=0;k<7;k++){c.beginPath();c.moveTo(cx,top+4);c.quadraticCurveTo(cx+(k-3)*half*.5,top+H*.3,cx+(k-3)*half*.28,bot);c.stroke()}}
 else{for(let x=cx-half;x<cx+half;x+=3.2){c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke()}}
 // ponte centrale e boccaporti
 c.fillStyle=rgb(wood,.45);c.fillRect(cx-half*.35,top+H*.1,half*.7,bot-top-H*.16);c.restore();
 hull();c.strokeStyle=style==='bio'?rgb(col,.9,.8):'#c9a24a';c.lineWidth=1.6;c.stroke();
 // castello di poppa con finestre accese
 const sh=H*.1;c.fillStyle=rgb(wood,.9);c.fillRect(cx-half*.75,bot-sh,half*1.5,sh);c.strokeStyle='#c9a24a';c.lineWidth=1;c.strokeRect(cx-half*.75,bot-sh,half*1.5,sh);
 for(let k=0;k<5;k++){c.fillStyle='rgba(255,200,110,.9)';c.fillRect(cx-half*.6+k*half*.3,bot-sh*.55,half*.16,sh*.3)}
 // bompresso e fiocco
 c.strokeStyle='#8a7350';c.lineWidth=1.4;c.beginPath();c.moveTo(cx,top);c.lineTo(cx,top-10);c.stroke();
 c.fillStyle=rgb(col,1,.55);c.beginPath();c.moveTo(cx,top-9);c.lineTo(cx+half*.6,top+8);c.lineTo(cx,top+4);c.fill();
 // alberi con vele solari (viste dall'alto: barre larghe e curve) o pannelli
 for(let m=0;m<P.masts;m++){const y=top+H*P.L*(P.masts===1?.42:.25+.5*m/(P.masts-1)),sw=W*(.36+.06*(m===Math.floor(P.masts/2)))*(cls==='sloop'?1.15:1),sd=H*.06;
  if(style==='brute'){ // pannelli solari a griglia
   c.fillStyle='#1b2740';c.fillRect(cx-sw,y-sd/2,sw*2,sd);c.strokeStyle=rgb(col,.9,.9);c.lineWidth=.6;for(let x=-sw;x<=sw;x+=sw/5){c.beginPath();c.moveTo(cx+x,y-sd/2);c.lineTo(cx+x,y+sd/2);c.stroke()}c.beginPath();c.moveTo(cx-sw,y);c.lineTo(cx+sw,y);c.stroke();
   c.strokeStyle='#c9a24a';c.lineWidth=1;c.strokeRect(cx-sw,y-sd/2,sw*2,sd)}
  else if(style==='bio'){ // vele-membrana con nervature
   for(const s2 of [-1,1]){c.fillStyle=rgb(col,.9,.55);c.beginPath();c.moveTo(cx,y);c.quadraticCurveTo(cx+s2*sw*.6,y-sd*1.6,cx+s2*sw,y-sd*.2);c.quadraticCurveTo(cx+s2*sw*.6,y+sd*.9,cx,y+sd*.3);c.fill();
    c.strokeStyle=rgb(col,1.3,.8);c.lineWidth=.6;for(let k=1;k<4;k++){c.beginPath();c.moveTo(cx,y);c.lineTo(cx+s2*sw*k/4,y-sd*(.9-.2*k));c.stroke()}}}
  else{ // vele solari quadre, gonfie e luminose
   const gg=c.createLinearGradient(0,y-sd,0,y+sd);gg.addColorStop(0,rgb(col,1.5,.9));gg.addColorStop(1,rgb(col,.8,.7));c.fillStyle=gg;
   c.beginPath();c.moveTo(cx-sw,y-sd*.3);c.quadraticCurveTo(cx,y-sd*1.6,cx+sw,y-sd*.3);c.lineTo(cx+sw,y+sd*.4);c.quadraticCurveTo(cx,y-sd*.5,cx-sw,y+sd*.4);c.closePath();c.fill();
   c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=.5;c.stroke()}
  // pennone e albero
  c.strokeStyle='#8a7350';c.lineWidth=1.2;c.beginPath();c.moveTo(cx-sw,y);c.lineTo(cx+sw,y);c.stroke();c.fillStyle='#d8c08a';c.beginPath();c.arc(cx,y,2.2,0,TAU);c.fill();
  // teschio sulla vela maestra
  if(m===Math.floor(P.masts/2)&&cls!=='sloop'){c.fillStyle='rgba(20,14,16,.85)';c.beginPath();c.arc(cx,y-sd*.55,3.3,0,TAU);c.fill();c.fillRect(cx-2,y-sd*.55+1.5,4,3);c.fillStyle=rgb(col,1.6,1);c.fillRect(cx-2,y-sd*.6,1.3,1.3);c.fillRect(cx+.7,y-sd*.6,1.3,1.3)}}
 // bandiera nera a poppa
 c.fillStyle='#111';c.fillRect(cx-1,bot-sh-8,8,5);c.fillStyle='#ddd';c.fillRect(cx+2,bot-sh-6.5,2,2);
 return cv}

// Baleniere cosmiche per civiltà: vista dall'alto, prua in su. whalerSprite2(color,style,cls,seed) → canvas 96×128
function whalerSprite2(color,style,cls,seed){
 const W=96,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');const TAU=Math.PI*2;
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=(a,k=1,al=1)=>'rgba('+a.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+','+al+')';
 const col=hex(color),steel=style==='bio'?[70,62,52]:style==='brute'?[58,62,70]:[78,72,64];
 const P={hunter:{L:.6,Wd:.32,cranes:0,reels:1},whaler:{L:.8,Wd:.42,cranes:1,reels:2},factory:{L:.94,Wd:.56,cranes:2,reels:3}}[cls];
 const cx=W/2,top=H*(1-P.L)/2+6,bot=top+H*P.L-6,half=W*P.Wd/2;
 // motori
 const eg=c.createLinearGradient(0,bot,0,bot+12);eg.addColorStop(0,rgb(col,1.2,.9));eg.addColorStop(1,rgb(col,1,0));c.fillStyle=eg;
 for(const dx of cls==='hunter'?[-half*.35,half*.35]:[-half*.6,-half*.2,half*.2,half*.6]){c.beginPath();c.moveTo(cx+dx-3,bot);c.lineTo(cx+dx,bot+12);c.lineTo(cx+dx+3,bot);c.fill()}
 // scafo tozzo da rimorchiatore: prua smussata, poppa larga con rampa di scuoiatura
 const hull=()=>{c.beginPath();c.moveTo(cx-half*.45,top);c.lineTo(cx+half*.45,top);c.quadraticCurveTo(cx+half,top+H*.06,cx+half,top+H*.2);c.lineTo(cx+half,bot);c.lineTo(cx-half,bot);c.lineTo(cx-half,top+H*.2);c.quadraticCurveTo(cx-half,top+H*.06,cx-half*.45,top);c.closePath()};
 hull();const g=c.createLinearGradient(cx-half,0,cx+half,0);g.addColorStop(0,rgb(steel,.6));g.addColorStop(.5,rgb(steel,1.4));g.addColorStop(1,rgb(steel,.55));c.fillStyle=g;c.fill();
 c.save();hull();c.clip();
 // rivetti e lamiere
 c.strokeStyle=rgb(steel,.5);c.lineWidth=.8;for(let y=top+6;y<bot;y+=7){c.beginPath();c.moveTo(cx-half,y);c.lineTo(cx+half,y);c.stroke()}
 // strisce di pericolo gialle e nere sui bordi
 for(const sd of [-1,1]){for(let y=top;y<bot;y+=6){c.fillStyle=((y-top)/6|0)%2?'#1a1a1a':'#e2b23a';c.fillRect(sd<0?cx-half:cx+half-4,y,4,6)}}
 // rampa di poppa (scivolo) con le catene
 const rw=half*.7;c.fillStyle='rgba(20,22,26,.9)';c.fillRect(cx-rw/2,bot-H*.22,rw,H*.22);c.strokeStyle='#777';c.lineWidth=.8;for(let y=bot-H*.21;y<bot;y+=3){c.beginPath();c.moveTo(cx-rw/2+2,y);c.lineTo(cx+rw/2-2,y);c.stroke()}
 c.fillStyle=rgb(col,1,.25);c.fillRect(cx-rw/2,bot-H*.22,rw,H*.22);c.restore();
 hull();c.strokeStyle=style==='bio'?rgb(col,.9):'#2a2a2a';c.lineWidth=1.4;c.stroke();
 // ponte di comando
 const bw=half*.8,by=top+H*P.L*.32;c.fillStyle=rgb(steel,.8);c.fillRect(cx-bw/2,by,bw,H*.09);c.strokeStyle='#222';c.strokeRect(cx-bw/2,by,bw,H*.09);
 for(let k=0;k<4;k++){c.fillStyle='rgba(150,220,255,.85)';c.fillRect(cx-bw/2+3+k*(bw-6)/4,by+2,(bw-6)/4-2,3)}
 // fumaiolo con la tinta della civiltà
 c.fillStyle=rgb(col,.9);c.beginPath();c.arc(cx,by+H*.07,3.4,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.arc(cx,by+H*.07,1.6,0,TAU);c.fill();
 // rocchetti del cavo (argani)
 for(let k=0;k<P.reels;k++){const y=top+H*P.L*(.52+.14*k);for(const sd of P.reels>1?[-1,1]:[0]){const x=cx+sd*half*.45;c.fillStyle='#3a3a3a';c.beginPath();c.arc(x,y,5,0,TAU);c.fill();c.strokeStyle='#c9a36a';c.lineWidth=1;for(let r=1.5;r<5;r+=1.2){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}}}
 // gru laterali con bracci sporgenti
 for(let k=0;k<P.cranes;k++)for(const sd of [-1,1]){const y=top+H*P.L*(.45+.2*k),x=cx+sd*half*.8;c.strokeStyle='#e2b23a';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+sd*half*.55,y-6);c.stroke();c.fillStyle='#e2b23a';c.beginPath();c.arc(x,y,2.5,0,TAU);c.fill();
  c.strokeStyle='#999';c.lineWidth=.6;c.beginPath();c.moveTo(x+sd*half*.55,y-6);c.lineTo(x+sd*half*.55,y+4);c.stroke();c.fillStyle='#bbb';c.fillRect(x+sd*half*.55-1.5,y+4,3,2)}
 // cannone-fiocina a prua, con la fiocina caricata e il cavo
 const gy=top+6;c.fillStyle='#2b2b2b';c.beginPath();c.arc(cx,gy+4,5.5,0,TAU);c.fill();c.fillStyle='#555';c.fillRect(cx-1.8,gy-12,3.6,14);
 c.strokeStyle='#d8d8d8';c.lineWidth=1.2;c.beginPath();c.moveTo(cx,gy-12);c.lineTo(cx,gy-20);c.stroke();c.fillStyle='#e8e8e8';c.beginPath();c.moveTo(cx,gy-23);c.lineTo(cx+3,gy-17);c.lineTo(cx-3,gy-17);c.fill();
 c.strokeStyle='rgba(201,163,106,.8)';c.lineWidth=.7;c.beginPath();c.moveTo(cx,gy+2);c.quadraticCurveTo(cx+half*.4,gy+20,cx+half*.45,top+H*P.L*.52);c.stroke();
 if(cls!=='hunter'){for(const sd of [-1,1]){c.fillStyle='#2b2b2b';c.beginPath();c.arc(cx+sd*half*.62,top+H*.13,3.5,0,TAU);c.fill();c.fillStyle='#555';c.fillRect(cx+sd*half*.62-1.2,top+H*.13-9,2.4,9)}}
 // luci di lavoro
 c.fillStyle='rgba(255,230,150,.9)';for(const sd of [-1,1]){c.beginPath();c.arc(cx+sd*half*.9,top+H*.2,1.4,0,TAU);c.fill()}
 return cv}

 const CL=['sloop','brig','galleon'],WCL=['hunter','whaler','factory'];
 const T0=shipTypes.length;
 shipTypes.push({name:'Sloop pirata',family:'Militare',style:'Militare',tier:0,price:7000,capacity:20,speed:178,power:16,troops:4,variety:91,pcls:'sloop'});
 shipTypes.push({name:'Brigantino pirata',family:'Militare',style:'Militare',tier:1,price:15000,capacity:34,speed:162,power:30,troops:8,variety:92,pcls:'brig'});
 shipTypes.push({name:'Galeone pirata',family:'Militare',style:'Militare',tier:2,price:32000,capacity:60,speed:140,power:52,troops:16,variety:93,pcls:'galleon'});
 shipTypes.push({name:'Cacciatrice di leviatani',family:'Militare',style:'Industriale',tier:0,price:9000,capacity:30,speed:170,power:14,troops:4,variety:94,whaler:true,wcls:'hunter'});
 shipTypes.push({name:'Nave-fattoria baleniera',family:'Militare',style:'Industriale',tier:2,price:38000,capacity:140,speed:115,power:30,troops:10,variety:95,whaler:true,wcls:'factory'});
 try{const w=window.__whaler&&shipTypes[window.__whaler.type];if(w)w.wcls='whaler'}catch(e){}
 // stile e colore di una civiltà
 const styleOf=i=>{try{return window.civStyle?window.civStyle(i):'mixed'}catch(e){return 'mixed'}};
 const colorOf=i=>(civs[i]&&civs[i].color)||'#c9a36a';
 // da 96×128 a 96×112 come gli sprite del gioco, con le posizioni degli scarichi
 function fit(src,cls,whaler,color){const cv=document.createElement('canvas');cv.width=96;cv.height=112;const c=cv.getContext('2d');const k=.875,ox=(96-96*k)/2;c.drawImage(src,ox,0,96*k,128*k);
  const L=whaler?{hunter:.6,whaler:.8,factory:.94}[cls]:{sloop:.62,brig:.78,galleon:.92}[cls],top=128*(1-L)/2+(whaler?6:2),bot=top+128*L-(whaler?6:4);
  cv.exhausts=[-14,-5,5,14].slice(cls==='sloop'||cls==='hunter'?1:0,cls==='sloop'||cls==='hunter'?3:4).map(d=>[ox+(48+d)*k,bot*k+1]);
  const h=color.replace('#','');cv.exhaustColor=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).join(',');return cv}
 const cache=new Map();
 function pirate(color,style,cls,seed){const key='p|'+color+style+cls+seed;if(!cache.has(key))cache.set(key,fit(pirateSprite(color,style,cls,seed),cls,false,color));return cache.get(key)}
 function whal(color,style,cls,seed){const key='w|'+color+style+cls+seed;if(!cache.has(key))cache.set(key,fit(whalerSprite2(color,style,cls,seed),cls,true,color));return cache.get(key)}
 window.__pirateSprite=pirate;window.__whalerSprite=whal;
 // la civiltà della nave: quella del sistema dove è nata
 if(typeof addFleetShip==='function'){const _af=addFleetShip;addFleetShip=function(type){const s=_af.apply(this,arguments);try{const sp=shipTypes[type];if(sp&&(sp.pcls||sp.wcls)){const o=systems[state.system]&&systems[state.system].owner;s.civ=o>=0?o:(s.uid||state.ships.length)%civs.length}}catch(e){}return s}}
 if(typeof spriteForShip==='function'){const _sf=spriteForShip;spriteForShip=function(ship,i){try{const sp=ship&&shipTypes[ship.type];if(sp&&(sp.pcls||sp.wcls)){const ci=ship.civ??((ship.name||'').length%civs.length),col=ship.identity&&typeof identityColor==='function'&&identityColor(ship.identity.color)||colorOf(ci),st=styleOf(ci);
   return sp.pcls?pirate(col,st,sp.pcls,ci+1):whal(col,st,sp.wcls,ci+1)}}catch(e){}return _sf.apply(this,arguments)}}
 // i pirati del traffico e delle battaglie
 if(typeof npcSprite==='function'){const _np=npcSprite;npcSprite=function(faction,color,role,variant){try{if(role==='Pirata'&&!window.__noPirateGalleon){const v=variant|0,ci=civs.findIndex(c=>c.color===color),st=ci>=0?styleOf(ci):['mixed','bio','brute'][v%3];return pirate(color||'#c0392b',st,CL[v%3],v+1)}}catch(e){}return _np.apply(this,arguments)}}

 // ── vele solari: più spinta vicino alla stella (fino a +40% entro ~1500, nulla oltre ~7500)
 if(typeof shipSpeed==='function'){const _ss=shipSpeed;shipSpeed=function(ship){const v=_ss.apply(this,arguments);try{const sp=ship&&shipTypes[ship.type];if(sp&&sp.pcls&&state.mode==='system'){const d=Math.hypot(state.x,state.y);return Math.round(v*(1+.4*Math.max(0,Math.min(1,1-(d-1500)/6000))))}}catch(e){}return v}}
 window.__solarSail=()=>{const d=Math.hypot(state.x||0,state.y||0);return 1+.4*Math.max(0,Math.min(1,1-(d-1500)/6000))};
 // ── bordata: quando un nemico è sul fianco, i cannoni laterali sparano tutti insieme
 const BROAD={sloop:{n:3,cd:5},brig:{n:5,cd:6},galleon:{n:7,cd:7}};
 if(typeof stepCombat==='function'){const _sc=stepCombat;stepCombat=function(b,dt){const r=_sc.apply(this,arguments);
  try{if(!b||b.result)return r;for(const u of b.units||[]){if(!(u.hull>0))continue;const sp=u.deckShip&&shipTypes[u.deckShip.type],pirateNpc=u.hostile&&u.pirateCls;const cls=sp&&sp.pcls||pirateNpc;if(!cls)continue;
   if((u.__broad||0)>b.time)continue;const foes=(u.hostile?b.allies:b.enemies)||[];let best=null,bd=1e9;for(const e of foes){if(!(e.hull>0))continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e}}
   if(!best||bd>600)continue;const rel=Math.atan2(Math.sin(Math.atan2(best.y-u.y,best.x-u.x)-u.angle),Math.cos(Math.atan2(best.y-u.y,best.x-u.x)-u.angle));if(Math.abs(Math.abs(rel)-Math.PI/2)>.65)continue;
   const B=BROAD[cls],side=Math.sign(rel),out=u.power<=24?u.power:24+4*Math.sqrt(u.power-24),len=u.size||u.radius*2||30;
   for(let k=0;k<B.n;k++){const off=(k/(B.n-1||1)-.5)*len*.7,px=u.x+Math.cos(u.angle)*off-Math.sin(u.angle)*side*u.radius*.8,py=u.y+Math.sin(u.angle)*off+Math.cos(u.angle)*side*u.radius*.8,a=Math.atan2(best.y-py,best.x-px)+(Math.random()-.5)*.08;
    b.bolts.push({x:px,y:py,angle:a,speed:380,ttl:1.2,hostile:u.hostile,damage:Math.max(4,Math.round(3+out*.32)),torpedo:false,target:best,shooter:u,tint:'#ff5a3a'})}
   u.__broad=b.time+B.cd;try{window.playSfx&&window.playSfx('cannon')}catch(e){}}}catch(e){}return r}}
 // i pirati nemici dei galeoni sparano bordate anche loro
 if(typeof deployBattle==='function'){const _db=deployBattle;deployBattle=function(cfg){const r=_db.apply(this,arguments);try{if(battle&&cfg&&!cfg.enemyShips&&(cfg.kind==='pirate'||cfg.bullyId!=null)){battle.enemies.forEach((e,i)=>{e.pirateCls=['sloop','brig','galleon'][i%3]})}}catch(e){}return r}}
})();
