
(()=>{
// ===== CSS: menu semitrasparenti + dispositivi + vista esterna =====
const css=document.createElement('style');css.textContent=`
#overlay{background:rgba(5,10,22,.62)!important;backdrop-filter:blur(1.5px)}
#panel{background:linear-gradient(180deg,rgba(18,26,48,.74),rgba(10,16,32,.78));border-radius:14px;box-shadow:0 0 0 1px rgba(140,190,255,.18),0 10px 40px rgba(0,0,0,.35)}
#panel .line,#panel section,#panel .card{background-color:rgba(20,30,56,.55)}
#devDash{position:fixed;left:0;right:0;bottom:0;z-index:3;display:none;flex-wrap:wrap;justify-content:center;gap:5px;padding:6px 6px 8px;background:linear-gradient(180deg,rgba(2,5,12,0),rgba(2,5,12,.82) 35%)}
body.fpv-on #devDash{display:flex}
.gad::before,.gad::after{display:none!important}.gad{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:50px;height:44px;color:#bfeeff;font:8px/1 monospace;text-align:center;background:#0b1424;border:2px solid #3a5878;border-radius:7px;box-shadow:inset 0 0 8px #000,0 0 0 1px #02040a}
.gad:active{transform:scale(.94)}
.gad i{font-style:normal;font-size:15px;width:30px;height:19px;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#123a50,#0a2030);border-radius:3px;box-shadow:inset 0 0 6px #4ff3,0 0 5px #3df4}
.gad.g-phone{border-radius:11px;width:40px;border-color:#6a7fa0}.gad.g-phone i{height:24px;width:26px}
.gad.g-tablet{border-radius:5px;border-color:#7a6aa0}
.gad.g-weapon{border-color:#a04a4a;background:#1a0c10}.gad.g-weapon i{background:linear-gradient(180deg,#501822,#2a0c14);box-shadow:inset 0 0 6px #f666,0 0 5px #f444}
.gad.g-nav{border-color:#3a9a7a}.gad.g-nav i{background:linear-gradient(180deg,#0f4a3c,#0a2a24)}
.gad.g-lab{border-color:#9a8a3a}.gad.g-lab i{background:linear-gradient(180deg,#4a4210,#2a250a)}
.devstrip{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.devstrip .gad{width:62px;height:56px}
#extView{position:fixed;inset:0;z-index:2;display:none;background:#02040a;touch-action:none}
body.ext-on #extView{display:block}
body.ext-on #mapQuick button:not(#quickCam){display:none!important}body.ext-on #mineWrap{display:none!important}
body.ext-on #quickCam{outline:2px solid #ffd27f}
#extView canvas{position:absolute;image-rendering:auto}
#extCv{inset:0;width:100%;height:100%}
#extPlan{left:8px;top:96px;width:min(42vw,170px);background:rgba(6,14,28,.78);border:1px solid #4a7aa8;border-radius:8px;cursor:pointer}
#extHud{position:absolute;left:8px;top:48px;color:#cfeaff;font:12px monospace;background:rgba(6,14,28,.7);padding:6px 8px;border-radius:8px;border:1px solid #3a5878}
#extHud button::before,#extHud button::after{display:none!important}#extHud button{all:unset;cursor:pointer;padding:2px 8px;margin:0 2px;border:1px solid #4a7aa8;border-radius:5px}
#extCrew{position:absolute;left:0;right:0;bottom:112px;display:flex;gap:6px;overflow-x:auto;padding:8px;background:linear-gradient(180deg,rgba(2,5,12,0),rgba(2,5,12,.9) 30%)}
.extm{flex:0 0 auto;width:84px;color:#cfeaff;font:10px/1.2 monospace;text-align:center;background:rgba(10,20,40,.8);border:1px solid #3a5878;border-radius:8px;padding:4px;cursor:pointer}
.extm img,.extm canvas{width:52px;height:52px;image-rendering:pixelated;border-radius:6px}
.extm.cap{opacity:.5;border-color:#a04a4a}
`;document.head.appendChild(css);

// ===== Sagoma dello scafo reale -> planimetria interna =====
const hullCache=new WeakMap();
function sil(ship){
 let sp;try{sp=spriteForShip(ship,Math.max(0,state.ships.indexOf(ship)))}catch(e){return null}
 if(!sp||!sp.width)return null;
 let h=hullCache.get(sp);if(h)return h;
 const w=sp.width,hh=sp.height,cv=document.createElement('canvas');cv.width=w;cv.height=hh;
 const x=cv.getContext('2d');x.drawImage(sp,0,0);let d;try{d=x.getImageData(0,0,w,hh).data}catch(e){return null}
 const ext=[];let ymin=-1,ymax=-1,gmin=1e9,gmax=-1;
 for(let y=0;y<hh;y++){let a=-1,b=-1;for(let xx=0;xx<w;xx++)if(d[(y*w+xx)*4+3]>40){if(a<0)a=xx;b=xx}
  ext.push(a<0?null:[a,b]);if(a>=0){if(ymin<0)ymin=y;ymax=y;gmin=Math.min(gmin,a);gmax=Math.max(gmax,b)}}
 if(ymin<0)return null;
 const mid=(gmin+gmax)/2,half=Math.max(8,(gmax-gmin)/2);
 const N=14,L=[],R=[];
 for(let t=0;t<=N;t++){const y=Math.round(ymin+(ymax-ymin)*t/N);let e=null;for(let k=0;k<4&&!e;k++)e=ext[Math.min(hh-1,y+k)]||ext[Math.max(0,y-k)];
  if(!e)e=[mid-half*.3,mid+half*.3];
  const u=t/N,fl=Math.min(1,Math.min(u,1-u)/.16),hw=Math.max((e[1]-e[0])/2/half*146,146*.74*fl);
  const cx=150+Math.max(-14,Math.min(14,((e[0]+e[1])/2-mid)/half*146*.5)),Y=3+u*335;
  L.push([cx-Math.min(146,hw),Y]);R.push([cx+Math.min(146,hw),Y])}
 h=[...L,...R.reverse()];h.sil={ext,ymin,ymax,gmin,gmax,w,hh,sp};hullCache.set(sp,h);return h;
}
window.shipHullPoly=sil;

// ===== Dispositivi di bordo che aprono i veri menù =====
const GADS=[
 ['📱','Telefono','g-phone',()=>crewComms()],
 ['⚔️','Tiro','g-weapon',()=>trafficMenu()],
 ['🗺️','Cartografia','g-nav',()=>{state.mode='galaxy';state.galaxyX=current().x;state.galaxyY=current().y;close()}],
 ['📦','Stiva','g-tablet',()=>systemTradeAtlas()],
 ['🧩','Moduli','',()=>shipWorkshop(0)],
 ['🔬','Microscopio','g-lab',()=>antidoteLab()],
 ['🏺','Reliquie','g-lab',()=>relicMenu()],
 ['📖','Enciclopedia','g-tablet',()=>showSpecies()],
 ['🤖','Autopilota','g-nav',()=>quickAutoPilot()],
 ['🛸','Droni','g-weapon',()=>quickLaunchDrones()],
 ['☠️','Pirati','g-weapon',()=>pirateBossMenu()],
 ['🚀','Flotta','g-tablet',()=>fleet()],
 ['🪖','Esercito','g-weapon',()=>armyMenu()],
 ['🚶','Cammina','g-nav',()=>window.walkShip&&walkShip(0)]
];
function gadgets(cls){const el=document.createElement('div');el.className=cls;
 for(const [ic,lb,k,fn] of GADS){const b=document.createElement('button');b.type='button';b.className='gad '+k;b.innerHTML='<i>'+ic+'</i>'+lb;b.addEventListener('click',e=>{e.stopPropagation();try{fn()}catch(err){console.error(err);toast('Dispositivo non disponibile')}});el.appendChild(b)}return el}
const dash=gadgets('');dash.id='devDash';document.body.appendChild(dash);
const _si=shipInterior;
shipInterior=function(index=0,sel='bridge'){_si(index,sel);
 const p=document.getElementById('panel');if(!p||p.querySelector('.devstrip'))return;
 const h=document.createElement('h3');h.textContent='Dispositivi di bordo';const g=gadgets('devstrip');
 const note=document.createElement('p');note.className='muted';note.textContent='Telefoni, tablet e postazioni collegati ai menù veri della nave.';
 p.appendChild(h);p.appendChild(g);p.appendChild(note)};

// ===== Vista esterna 3D + equipaggio + piantina =====
const ev=document.createElement('div');ev.id='extView';
ev.innerHTML='<canvas id="extCv"></canvas><div id="extHud"></div><canvas id="extPlan" width="170" height="200"></canvas><div id="extCrew"></div>';
document.body.insertBefore(ev,document.getElementById('game').nextSibling);
const cv=ev.querySelector('#extCv'),c=cv.getContext('2d'),plan=ev.querySelector('#extPlan'),pc=plan.getContext('2d'),hud=ev.querySelector('#extHud'),crewEl=ev.querySelector('#extCrew');
let cam=0,sel=0,yaw=0,drag=null,W=0,H=0,roomRects=[];
const rs=()=>{const k=Math.min(1,1100/Math.max(innerWidth,innerHeight));W=cv.width=Math.round(innerWidth*k);H=cv.height=Math.round(innerHeight*k)};rs();addEventListener('resize',rs);
const stars=Array.from({length:160},(_,i)=>[rand(i*5+1),rand(i*5+2),rand(i*5+3)]);
const darkC=new WeakMap();
function dk(sp,a){let m=darkC.get(sp);if(!m){m={};darkC.set(sp,m)}if(m[a])return m[a];const d=document.createElement('canvas');d.width=sp.width;d.height=sp.height;const x=d.getContext('2d');x.drawImage(sp,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(4,8,20,'+a+')';x.fillRect(0,0,d.width,d.height);return m[a]=d}
function hudSet(){const s=state.ships[sel];hud.innerHTML='<button id="exP">◀</button> '+escapeBattleText(s?.name||'—')+' <button id="exN">▶</button> <button id="exW">🚶</button>';hud.querySelector('#exW').onclick=()=>{setCam(0);window.walkShip(sel)};
 hud.querySelector('#exP').onclick=()=>{sel=(sel+state.ships.length-1)%state.ships.length;crewSet()};hud.querySelector('#exN').onclick=()=>{sel=(sel+1)%state.ships.length;crewSet()}}
function crewSet(){ensureCrew();const s=state.ships[sel];if(!s)return;hudSet();
 crewEl.innerHTML=s.crew.members.map((m,i)=>'<div class="extm'+(m.captive?' cap':'')+'" data-i="'+i+'">'+crewPortraitImage(m)+'<br><b>'+escapeBattleText(m.name)+'</b><br>'+escapeBattleText(m.role)+(m.captive?'<br>⛓ RAPITO':'')+'</div>').join('');
 crewEl.querySelectorAll('.extm').forEach(e=>e.onclick=()=>{setCam(0);crewMenu(sel)})}
function drawPlan(){const s=state.ships[sel];pc.clearRect(0,0,170,200);if(!s)return;
 const hull=sil(s)||[[85,6],[160,60],[160,190],[10,190],[10,60]],sx=170/300,sy=200/345;
 pc.fillStyle='rgba(30,60,90,.55)';pc.strokeStyle='#7fd7ff';pc.lineWidth=1.5;pc.beginPath();hull.forEach(([x,y],i)=>i?pc.lineTo(x*sx,y*sy):pc.moveTo(x*sx,y*sy));pc.closePath();pc.fill();pc.stroke();
 roomRects=[];for(const r of deckRooms){const lv=r.id==='bridge'?1:moduleLevel(s,r.id);const x=r.x*sx,y=r.y*sy,w=r.w*sx,h=r.h*sy;
  pc.fillStyle=lv?'rgba(80,220,190,.35)':'rgba(120,130,150,.18)';pc.strokeStyle=lv?'#7fffe1':'#5a6a80';pc.lineWidth=1;pc.fillRect(x,y,w,h);pc.strokeRect(x+.5,y+.5,w,h);
  pc.fillStyle='#dff';pc.font='8px monospace';pc.textAlign='center';pc.fillText((r.label||r.id).slice(0,8)+(lv?' '+lv:''),x+w/2,y+h/2+3);roomRects.push({x,y,w,h,id:r.id})}
 s.crew?.members.forEach((m,i)=>{if(m.captive)return;const r=roomRects[i%roomRects.length];pc.fillStyle='#ffd27f';pc.fillRect(r.x+4+i*3,r.y+4,3,3)})}
plan.addEventListener('click',e=>{const b=plan.getBoundingClientRect(),x=(e.clientX-b.left)*170/b.width,y=(e.clientY-b.top)*200/b.height;const r=roomRects.find(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);if(r){setCam(0);shipInterior(sel,r.id)}});
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,yaw}});addEventListener('pointerup',()=>drag=null);
cv.addEventListener('pointermove',e=>{if(drag)yaw=drag.yaw+(e.clientX-drag.x)*.012});
let lastT=0,planKey='';
function frame(now){requestAnimationFrame(frame);
 if(cam!==2)return;if(state.mode!=='system'){setCam(0);return}
 const t=now/1000;if(!drag)yaw+=.006;
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#02040a';c.fillRect(0,0,W,H);
 const g=c.createRadialGradient(W/2,H*.5,10,W/2,H*.5,H*.7);g.addColorStop(0,'#10203a');g.addColorStop(1,'#02040a');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(const [a,b,s] of stars){c.fillStyle='rgba(255,255,255,'+(.3+.6*s)+')';c.fillRect(((a*W+t*3*s)%W)|0,(b*H)|0,s>.85?2:1,s>.85?2:1)}
 const sh=state.ships[sel];if(!sh)return;let sp=null;try{sp=spriteForShip(sh,sel)}catch(e){}if(!sp)return;
 const sc=Math.min(W,H)*.5/Math.max(sp.width,sp.height)*1.5,N=22,pitch=.62,cx=W/2,cy=H*.46;
 c.save();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(cx,cy+sp.height*sc*.28,sp.width*sc*.42,sp.height*sc*.07,0,0,7);c.fill();c.restore();
 c.imageSmoothingEnabled=false;
 for(let k=0;k<=N;k++){const top=k===N,u=k/N,sk=1-.10*Math.abs(u-.45);
  c.save();c.translate(cx,cy-k*sc*.7);c.scale(1,pitch);c.rotate(yaw);c.scale(sc*sk,sc*sk);
  c.drawImage(top?sp:dk(sp,.62-.5*u),-sp.width/2,-sp.height/2);c.restore()}
 // bagliore motori
 c.save();c.globalCompositeOperation='lighter';c.rotate(0);const ex=cx-Math.sin(yaw)*sp.height*sc*.45*pitch*0,ey=cy+sp.height*sc*.0;c.restore();
 const key=sel+':'+state.ships.length+':'+(sh.modules?JSON.stringify(sh.modules):'')+Math.floor(now/2000);
 if(key!==planKey){planKey=key;drawPlan();}
}
requestAnimationFrame(frame);
function setCam(n){if(n===2&&!state.ships[sel])n=0;cam=n;document.body.classList.toggle('ext-on',n===2);if(n===2){sel=Math.min(sel,state.ships.length-1);crewSet();planKey='';toast('Vista esterna · trascina per ruotare la nave')}}
window.__camExt=setCam;window.__camState=()=>cam;
// ciclo telecamera: off -> cabina -> esterno -> off
const q=document.getElementById('mapQuick');
function cycle(e){
 if(cam===0){cam=1;return}               // lascia passare: il gestore originale apre la cabina
 if(cam===1){cam=2;setTimeout(()=>setCam(2),0);return} // l'originale chiude la cabina
 e.stopImmediatePropagation();e.preventDefault();setCam(0)}
q.addEventListener('click',e=>{if(e.target.closest('#quickCam'))cycle(e)},true);
document.addEventListener('keydown',e=>{if((e.key==='v'||e.key==='V')&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))cycle(e)},true);
setInterval(()=>{if(state.mode!=='system'&&cam)setCam(0);if(!document.body.classList.contains('fpv-on')&&cam===1)cam=0},400);

// ===== Pirati: Capo, rapimenti, riscatti =====
const PB=()=>{state.pb??={hostages:[],intel:0,ransoms:0,ark:0,pact:false,weak:false,defeated:false,stage:'',kidnaps:0,sabot:0};return state.pb};
const bossName='Ilvar «Corvo Rosso» Dethmark';
const hideoutSys=()=>{const b=pirateBases();return b.length?b[hash(SEED+77)%b.length]:null};
const civOf=()=>civs[hash(SEED+31)%civs.length]?.name||'una grande civiltà';
const LORE=()=>[
 [0,'Un nome sussurrato','Sulle rotte corre un nome: il Corvo Rosso. Nessuno ne ha visto il volto, ma ogni convoglio rapito porta lo stesso sigillo, una piuma rossa incisa sullo scafo.'],
 [20,'L’ufficiale tradito','Ilvar Dethmark comandava una squadra di '+civOf()+'. Quando il suo governo cedette l’equipaggio come merce di scambio in un trattato, giurò che nessuno sarebbe più stato venduto senza un prezzo… deciso da lui.'],
 [45,'La Flotta di Piume','I rapimenti non sono capricci: ogni riscatto mantiene una flotta di ex soldati abbandonati. Chi paga torna a bordo illeso e sullo scafo resta una piuma rossa, promessa di non essere toccato da altri pirati.'],
 [70,'L’Arca del Silenzio','Il Corvo cerca un relitto antico, l’Arca del Silenzio, che si dice custodisca i registri di tutte le civiltà scomparse. Con quelli proverebbe il tradimento subito, e pretenderebbe un posto tra i potenti. Per questo setaccia le fasce di relitti.'],
 [100,'La tana e la scelta','Ora conosci il suo rifugio. Può essere fermato con le armi, consegnato alla giustizia o convinto a servire la tua flotta. Ogni via lascia un segno nella galassia.']];
function freeMember(h,toastIt=true){const s=state.ships.find(x=>x.uid===h.shipUid),m=s?.crew.members.find(x=>x.seed===h.seed);
 if(m){m.captive=false;if(h.skill0)m.skill=h.skill0}h.status='freed';if(toastIt)toast('✅ '+h.name+' è tornato a bordo')}
function loseMember(h){const s=state.ships.find(x=>x.uid===h.shipUid),m=s?.crew.members.find(x=>x.seed===h.seed);
 if(m){const k=hash(m.seed+state.day*31+7);Object.assign(m,{seed:k,name:crewGiven[k%crewGiven.length]+' '+crewFamily[hash(k+39)%crewFamily.length],skill:38+k%20,xp:0,battles:0,captive:false})}
 h.status='lost';log('⛓ '+h.name+' è stato venduto dai pirati. Un nuovo ufficiale lo sostituisce.')}
// Rapimenti: avvengono SOLO quando una tua nave viene sconfitta in battaglia.
const isPirateBattle=b=>b.kind==='pirate'||b.kind==='base'||((b.kind==='contact'||b.kind==='frontierDefense')&&(!b.shipRole||b.shipRole==='Pirata'));
const KIDNAP_KINDS=['pirate','base','contact','orbital','frontierDefense','career'];
function kidnap(b){
 const pb=PB();if(!b||!KIDNAP_KINDS.includes(b.kind))return null;
 const pirate=isPirateBattle(b);
 if(pirate&&pb.pact)return null;                 // patto col Corvo: i pirati non rapiscono
 if(!pirate&&Math.random()>.35)return null;       // le altre civiltà prendono prigionieri più di rado
 if(pb.hostages.filter(h=>h.status==='open').length>=3)return null;
 ensureCrew();
 const fought=new Set((b.allies||[]).map(u=>u.shipUid).filter(x=>x!=null)),cand=[];
 for(const s of state.ships){
  if(s.escortLease||(fought.size&&!fought.has(s.uid)))continue;
  if(s.crew.members.filter(m=>!m.captive).length<2)continue;
  s.crew.members.forEach((m,i)=>{if(i>0&&!m.captive)cand.push([s,m])});
 }
 if(!cand.length)return null;
 const [s,m]=cand[Math.floor(Math.random()*cand.length)];
 const bases=pirateBases().filter(x=>!x.defeated);
 let where=b.system??state.system,holder;
 if(pirate){const base=(b.kind==='base'&&bases.find(x=>x.system===b.id))||bases[Math.floor(Math.random()*bases.length)];if(base)where=base.system;holder='pirati'}
 else holder=civs[b.enemy]?.name||b.name||'nemico';
 const mult=pirate?1+(pb.ark>=100?.5:0)+Math.min(.5,pb.ransoms/8000):1.2;
 const h={id:state.day+'-'+m.seed,name:m.name,role:m.role,shipUid:s.uid,seed:m.seed,skill0:m.skill,
  demand:Math.round((120+m.skill*3.2+(shipTypes[s.type]?.tier||0)*50)*mult),deadline:state.day+10,base:where,
  holder,pirate,faction:pirate?-1:(b.enemy??-1),status:'open',haggled:false,day:state.day};
 m.captive=true;m.skill=10;pb.hostages.push(h);pb.kidnaps++;
 toast('⛓ Sconfitta: '+m.name+' è stato rapito ('+holder+') · riscatto '+h.demand+' cr');
 log('⛓ Dopo la sconfitta, '+m.name+' ('+m.role+', '+s.name+') è prigioniero di '+holder+' nel '+(systems[where]?.name||'?')+'. Riscatto '+h.demand+' cr, scadenza giorno '+h.deadline+'.');
 return h;
}

// ===== I tuoi prigionieri: catturi ufficiali nemici e chiedi il riscatto =====
const prisoners=()=>{state.prisoners??=[];return state.prisoners};
const CAPTURE_KINDS=['pirate','contact','orbital','base','frontierDefense'];
const CELL_SIZE=4;
const heldPrisoners=()=>prisoners().filter(p=>p.status!=='done');
const pName=p=>escapeBattleText(p.name);
const factionLabel=p=>p.faction<0?'Pirati':(civs[p.faction]?.name||p.factionName||'?');
function offerCapture(b){
 if(!CAPTURE_KINDS.includes(b.kind))return;
 if(heldPrisoners().length>=CELL_SIZE){toast('⛓ Cella piena: riscatta o libera un prigioniero per catturarne altri');return}
 const k=hash((b.seed||0)+state.day*17+state.playtime%997+91),pirate=isPirateBattle(b);
 const contact=(b.kind==='contact'||b.kind==='pirate')&&b.system===state.system&&Number.isInteger(b.id)?traffic[b.id]:null;
 const officer=contact?nativeContactCaptain(contact):null;
 const seed=officer?.seed??k;
 state.pendingCapture={id:'P'+state.day+'-'+k,seed,
  name:officer?.name??crewGiven[k%crewGiven.length]+' '+crewFamily[hash(k+39)%crewFamily.length],
  role:b.kind==='orbital'||b.kind==='base'?'Comandante':'Capitano',
  species:officer?.species??civs[b.enemy]?.speciesId??hash(k+13)%species.length,
  skill:officer?.skill??40+k%45,trade:officer?.trade??35+hash(seed+107)%61,
  faction:pirate?-1:(b.enemy??-1),factionName:pirate?'Pirati':(civs[b.enemy]?.name||b.name||'?'),ship:b.name||'',
  system:b.system??state.system,value:Math.round(240+(b.reward||100)*1.1+k%140),day:state.day,status:'held'};
 setTimeout(captureOffer,950);
}
function captureOffer(){
 const c=state.pendingCapture;if(!c)return;
 const civ=c.faction>=0;
 openMenu('captureOffer',captureOffer,'<h2>⛓ Ufficiale nemico alla deriva</h2>'+
  '<div class="line personnel-card">'+crewPortraitImage(c)+'<span><b>'+pName(c)+'</b><small>'+c.role+' · '+escapeBattleText(c.factionName)+(c.ship?' · '+escapeBattleText(c.ship):'')+'</small></span></div>'+
  '<p>La sua nave è a pezzi. Puoi prenderlo a bordo come ostaggio e poi chiedere un riscatto (valore stimato <b>'+c.value+' cr</b>).</p>'+
  '<p class="muted">'+(civ?'Conseguenze: reputazione con '+escapeBattleText(c.factionName)+' −6 · ricercato +2.':'Catturare un pirata non ha conseguenze sulla tua reputazione.')+'</p>'+
  btn('⛓ Prendilo in ostaggio',()=>{
   state.pendingCapture=null;prisoners().push(c);
   if(civ){state.rep[c.faction]=(state.rep[c.faction]||0)-6;state.wanted=(state.wanted||0)+2}
   log('⛓ Hai catturato '+c.name+' ('+c.role+', '+c.factionName+'). Valore stimato '+c.value+' cr.');
   toast('⛓ '+c.name+' è stato portato alla Fortezza della Solitudine');save(0,false);prisonersMenu()})+
  btn('🕊️ Lascialo andare',()=>{state.pendingCapture=null;if(civ)state.rep[c.faction]=Math.min(100,(state.rep[c.faction]||0)+2);toast('🕊️ '+c.name+' torna dai suoi');close()}));
}
function requestPrisonerRansom(p){
 if(p.status!=='held')return false;
 p.status='asked';p.fortressLeft=true;p.answerDay=state.day+1+Math.floor(Math.random()*3);
 toast('📨 Richiesta inviata a '+factionLabel(p)+': risposta entro il giorno '+p.answerDay);
 save(0,false);return true;
}
function releasePrisoner(p){
 if(p.status!=='held'&&p.status!=='offer')return false;
 p.status='done';
 if(p.faction>=0)state.rep[p.faction]=Math.min(100,(state.rep[p.faction]||0)+5);
 toast('🕊️ '+p.name+' è libero'+(p.faction>=0?' · reputazione +5':''));
 save(0,false);return true;
}
function prisonerCard(p){
 const own=PB().hostages.filter(h=>h.status==='open'&&((h.pirate!==false?-1:h.faction)===p.faction));
 let state_='',acts='';
 if(p.status==='asked')state_='📨 In attesa di risposta · giorno '+p.answerDay;
 else if(p.status==='offer')state_='💬 Offrono <b>'+p.offer+' cr</b>';
 else state_='Valore stimato '+p.value+' cr';
 if(p.status==='held')acts+=btn('📨 Chiedi riscatto',()=>{requestPrisonerRansom(p);prisonersMenu()});
 if(p.status==='offer'){
  acts+=btn('✅ Accetta '+p.offer,()=>{state.credits+=p.offer;p.status='done';log('💰 Riscatto incassato per '+p.name+': '+p.offer+' cr');toast('💰 +'+p.offer+' cr · '+p.name+' è stato rilasciato');save(0,false);prisonersMenu()});
  if(!p.raised)acts+=btn('🗣️ Rilancia',()=>{p.raised=true;if(Math.random()<.5){p.offer=Math.round(p.offer*1.25);toast('Accettano: nuova offerta '+p.offer+' cr')}else{p.status='held';p.offer=0;toast('Offesi, ritirano l’offerta. Puoi chiedere di nuovo.')}prisonersMenu()});
  acts+=btn('❌ Rifiuta',()=>{p.status='held';p.offer=0;prisonersMenu()});
 }
 if(own.length&&p.status!=='asked')acts+=btn('🔁 Scambia con '+own[0].name,()=>{freeMember(own[0]);p.status='done';log('🔁 Scambio di prigionieri: '+p.name+' per '+own[0].name);save(0,false);prisonersMenu()});
 if(p.status!=='asked'){
  acts+=btn('🕊️ Libera',()=>{releasePrisoner(p);prisonersMenu()});
  if(p.faction>=0)acts+=btn('💀 Vendi ai pirati',()=>{const v=Math.round(p.value*.45);state.credits+=v;state.wanted=(state.wanted||0)+3;p.status='done';log('💀 Hai venduto '+p.name+' ai pirati per '+v+' cr');toast('💀 +'+v+' cr · ricercato +3');save(0,false);prisonersMenu()});
 }
 return '<div class="line personnel-card">'+crewPortraitImage(p)+'<span><b>⛓ '+pName(p)+'</b><small>'+p.role+' · '+escapeBattleText(factionLabel(p))+' · catturato il giorno '+p.day+'<br>'+state_+'</small></span></div><div class="chips" style="margin:-2px 0 14px">'+acts+'</div>';
}
function prisonersMenu(){
 const list=heldPrisoners();
 openMenu('prisoners',prisonersMenu,'<h2>⛓ I tuoi prigionieri</h2>'+
  '<p class="muted">Incontra gli ufficiali catturati nella Fortezza della Solitudine. La richiesta di riscatto li trasferisce fuori dalla Fortezza. Prigionieri: '+list.length+'/'+CELL_SIZE+'.</p>'+
  (list.length?list.map(prisonerCard).join(''):'<p>Nessun prigioniero della flotta.</p>')+
  '<div class="chips">'+btn('☠️ I tuoi ostaggi',pirateBossMenu)+'</div>');
}
function prisonersDaily(){
 for(const p of heldPrisoners()){
  if(p.status!=='asked'||state.day<p.answerDay)continue;
  const r=Math.random(),rep=p.faction>=0?(state.rep[p.faction]||0):0,refuse=.15+(rep<-40?.15:0);
  if(r<refuse){p.status='held';log('📨 '+factionLabel(p)+' rifiuta di pagare per '+p.name+'.');toast('📨 '+factionLabel(p)+' non paga per '+p.name);continue}
  p.status='offer';p.raised=false;
  p.offer=r<refuse+.45?p.value:Math.round(p.value*(.55+Math.random()*.25));
  log('📨 '+factionLabel(p)+' offre '+p.offer+' cr per riavere '+p.name+'.');toast('📨 Offerta di riscatto per '+p.name+': '+p.offer+' cr');
 }
}
window.prisonersMenu=prisonersMenu;
window.__prisonerSystem={held:heldPrisoners,factionLabel,requestRansom:requestPrisonerRansom,release:releasePrisoner};
function pirateDaily(){const pb=PB();
 for(const h of pb.hostages)if(h.status==='open'&&state.day>h.deadline)loseMember(h);
 if(!pb.defeated){pb.ark=Math.min(100,pb.ark+.3);pb.ransoms+=2;
  if(state.day%25===0&&!pb.pact){const t=['Il Corvo Rosso vi saluta: «Le piume non dimenticano.»','Un messaggio cifrato: «Ogni scafo ha un prezzo. Ogni uomo anche.»','Voci dal Vuoto: il Corvo Rosso ha frugato un’altra fascia di relitti.'];log('☠️ '+t[(state.day/25|0)%3])}}
 prisonersDaily()}
const _d=daily;daily=function(){_d();try{pirateDaily()}catch(e){console.error(e)}};
// sblocco informazioni dopo battaglie
const _fb=finishBattle;finishBattle=function(o){const b=battle,had=b&&!b.result;_fb(o);
 try{if(!had||!b?.result)return;
  if(o==='defeat'){const h=kidnap(b);if(h)b.result+=' · ⛓ '+h.name+' rapito';return}
  if(o!=='victory')return;const pb=PB(),hs=hideoutSys();let boss=false;
  if(b.kind==='base'){
   if(hs&&b.id===hs.system&&!pb.defeated){boss=true;pb.stage='captured';b.result+=' · Il Corvo Rosso è in tuo potere!';setTimeout(bossFate,900)}else pb.intel+=10;
   for(const h of pb.hostages)if(h.status==='open'&&h.base===b.id){freeMember(h,false);pb.intel+=10;toast('✅ Ostaggio liberato: '+h.name)}
  }else if(b.kind==='pirate'||b.kind==='contact')pb.intel+=2;
  if(!boss)offerCapture(b)}catch(e){console.error(e)}};
const _ap=attackPirateBase;attackPirateBase=function(id){const pb=PB(),hs=hideoutSys();
 if(hs&&id===hs.system&&!pb.defeated){
  if(pb.intel<100){toast('Il rifugio del Corvo è un fortino: servono più informazioni (100)');return}
  if(battle&&!battle.result)return;if(state.credits<40){toast('Servono 40 crediti');return}
  state.credits-=40;save(0,false);
  deployBattle({kind:'base',id,name:'Rifugio del Corvo Rosso',count:3,hull:120,shield:42,power:22,reward:900,threat:90});return}
 return _ap(id)};
// rapiti invisibili nell'interno
const _dc=drawDeckCrew;drawDeckCrew=function(c,pose,member,i,t){if(member?.captive)return;return _dc(c,pose,member,i,t)};

function fateDone(txt,fn){const pb=PB();pb.defeated=true;pb.stage='done';fn();toast(txt);log('☠️ '+txt);pirateBossMenu()}
function bossFate(){const pb=PB();openMenu('bossFate',bossFate,`<h2>☠️ Il Corvo Rosso è catturato</h2><p>Ilvar Dethmark ti guarda senza paura. «Ho cercato un’Arca per provare la verità. Fai ciò che devi.»</p>
 <div class="line"><span>⚖️ Consegnalo alla giustizia<small>+1800 cr, ricercato −20. Gli ostaggi vengono liberati. Le sue navi si disperdono.</small></span>${btn('Consegna',()=>fateDone('Il Corvo Rosso è in catene.',()=>{state.credits+=1800;state.wanted=Math.max(0,(state.wanted||0)-20);pb.pact=true;pb.hostages.forEach(h=>h.status==='open'&&freeMember(h,false))}))}</div>
 <div class="line"><span>🤝 Offrigli un patto<small>+900 cr. Smette di rapire i tuoi equipaggi e ti consegna le sue rotte.</small></span>${btn('Patto',()=>fateDone('Il Corvo Rosso giura fedeltà alla tua bandiera.',()=>{state.credits+=900;pb.pact=true;pb.hostages.forEach(h=>h.status==='open'&&freeMember(h,false))}))}</div>
 <div class="line"><span>🔥 Mettilo a tacere<small>+1200 cr. I suoi capitani continuano a rapire, ma con meno forza.</small></span>${btn('Giustizia sommaria',()=>fateDone('Il Corvo Rosso non vola più.',()=>{state.credits+=1200;pb.weak=true;pb.hostages.forEach(h=>h.status==='open'&&freeMember(h,false))}))}</div>`)}
window.bossFate=bossFate;

function hostageCard(h){const s=state.ships.find(x=>x.uid===h.shipUid),m=s?.crew.members.find(x=>x.seed===h.seed),left=h.deadline-state.day,bs=systems[h.base]?.name||'?';
 return `<div class="line personnel-card">${m?crewPortraitImage(m):''}<span><b>⛓ ${escapeBattleText(h.name)}</b><small>${escapeBattleText(h.role)} · ${escapeBattleText(s?.name||'')} · Prigioniero ${h.holder?'('+escapeBattleText(h.holder)+') ':''}nel ${bs}<br>Riscatto ${h.demand} cr · ${left} giorni rimasti</small></span><div class="chips">
  ${btn('💰 Paga '+h.demand,()=>{if(state.credits<h.demand){toast('Crediti insufficienti');return}state.credits-=h.demand;const pb=PB();if(h.pirate!==false){pb.ransoms+=h.demand;pb.intel+=8}freeMember(h);save(0,false);pirateBossMenu()})}
  ${h.haggled?'':btn('🗣️ Tratta',()=>{h.haggled=true;const r=Math.random();if(r<.5){h.demand=Math.round(h.demand*.7);toast('Il carceriere cede: nuovo prezzo '+h.demand+' cr')}else if(r<.8){toast('Nessuna concessione.')}else{h.demand=Math.round(h.demand*1.2);toast('Offeso, il carceriere alza il prezzo: '+h.demand+' cr')}pirateBossMenu()})}
  ${h.pirate!==false&&(pirateBases().find(b=>b.system===h.base&&!b.defeated))?btn('⚔️ Libera con la flotta',()=>attackPirateBase(h.base)):''}</div></div>`}

function pirateBossMenu(){const pb=PB(),hs=hideoutSys(),i=pb.intel;
 const ch=LORE().filter(l=>i>=l[0]);
 const member={seed:hash(SEED+909),role:crewPositions[0],name:bossName,species:hash(SEED+13)%species.length,skill:90};
 const bar=(v,m)=>`<div style="background:#0006;border-radius:4px;height:7px"><div style="width:${Math.min(100,100*v/m)}%;height:7px;background:#ff9d6a;border-radius:4px"></div></div>`;
 const open=pb.hostages.filter(h=>h.status==='open');
 let html=`<h2>☠️ Il Corvo Rosso</h2>`;
 html+=`<div class="line personnel-card">${crewPortraitImage(member)}<span><b>${bossName}</b><small>${pb.defeated?'Fuori gioco':'Capo della Flotta di Piume'} · Informazioni ${Math.min(100,i)}/100${pb.pact?' · Patto attivo':''}</small></span></div>`;
 html+=`<h3>Obiettivi del Corvo</h3><div class="line"><span>💰 Riscatti incassati ${Math.round(pb.ransoms)}/8000${bar(pb.ransoms,8000)}</span></div>
  <div class="line"><span>🔎 Ricerca dell’Arca del Silenzio ${Math.round(pb.ark)}%${pb.ark>=100?' — LA HA TROVATA: rapimenti più frequenti e riscatti più alti':''}${bar(pb.ark,100)}</span></div>`;
 html+=`<h3>Storia</h3>`+ch.map(l=>`<div class="line"><span><b>${l[1]}</b><small>${l[2]}</small></span></div>`).join('')+(ch.length<5?`<p class="muted">▒▒▒ Altri capitoli si sbloccano con informazioni: paga riscatti, libera ostaggi, distruggi rifugi, sconfiggi pirati.</p>`:'');
 html+=`<h3>Ostaggi (${open.length})</h3><p class="muted">Un membro dell’equipaggio può essere rapito solo se una tua nave viene sconfitta in battaglia.</p>`+(open.length?open.map(hostageCard).join(''):'<p class="muted">Nessun membro dell’equipaggio è prigioniero.</p>')+btn('⛓ I tuoi prigionieri ('+heldPrisoners().length+')',prisonersMenu);
 if(!pb.defeated){
  html+=`<h3>Azioni</h3><div class="chips">${btn('🕵️ Indaga (60 cr)',()=>{if(state.credits<60){toast('Servono 60 crediti');return}state.credits-=60;pb.intel+=5;toast('Informatori pagati: +5 informazioni');pirateBossMenu()})}
   ${btn('💣 Sabota la ricerca (150 cr)',()=>{if(state.credits<150){toast('Servono 150 crediti');return}state.credits-=150;pb.ark=Math.max(0,pb.ark-20);pb.intel+=3;toast('Falsi indizi piantati: ricerca −20%');pirateBossMenu()})}
   ${hs?btn(i>=100?'⚔️ Assalta il rifugio del Corvo':'🔒 Rifugio sconosciuto',()=>attackPirateBase(hs.system)):''}</div>`;
  if(i>=70&&hs)html+=`<p class="muted">Il suo rifugio si trova nel sistema ${systems[hs.system].name}.</p>`}
 else html+=`<p class="muted">Il Corvo Rosso è uscito di scena. Gli ostaggi aperti sono stati risolti.</p>`;
 if(pb.stage==='captured'&&!pb.defeated)html+=btn('⚖️ Decidi il suo destino',bossFate);
 openMenu('pirateBoss',pirateBossMenu,html)}
window.pirateBossMenu=pirateBossMenu;window.__pb=PB;window.__kidnap=kidnap;window.__pirateDaily=pirateDaily;
// voce nel menù pirati
const _pbm=pirateBaseMenu;pirateBaseMenu=function(){_pbm();const p=document.getElementById('panel');if(!p)return;const b=document.createElement('button');b.type='button';b.textContent='☠️ Il Corvo Rosso e gli ostaggi'+(PB().hostages.some(h=>h.status==='open')?' ⛓':'');b.onclick=()=>pirateBossMenu();p.appendChild(b)};
})();
