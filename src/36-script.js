
(function(){
 const RACES=window.lostRaces||[];const tint=o=>(RACES.find(r=>r.id===o)||{color:'#9fb4c8'}).color;
 const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'};
 const strHash=s=>{let h=7;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h};
 // ================= Fasce di relitti =================
 const WARS=['la Guerra dei Cento Soli','la Caduta degli Anelli','lo Scisma di Veth','la Guerra del Vetro','l’Esodo dei Mille','la Notte dei Cacciatori'];
 const cache=new Map();
 function beltsOf(si){
  if(cache.has(si))return cache.get(si);
  const s=systems[si],out=[];
  if(s&&si!==0&&!s.external){
   const r=k=>rand(si*3011+k*19+7),n=r(1)<.34?(r(2)<.2?2:1):0;
   const orbits=activePlanets(s).map(p=>orbitRadius(p)),outer=Math.max(2500,...orbits)*1.05;
   for(let i=0;i<n;i++){
    const rad=350+r(10+i)*200;let best=null;
    for(let t=0;t<12&&!best;t++){
     const R=outer*(.2+.8*r(20+i*13+t)),A=r(40+i*17+t)*2*Math.PI,x=Math.cos(A)*R,y=Math.sin(A)*R;
     if(orbits.every(o=>Math.abs(o-R)>rad+120)&&Math.hypot(x,y)>1500&&(!out.length||Math.hypot(out[0].x-x,out[0].y-y)>3000))best={x,y};
    }
    if(!best){const A=r(45+i)*6.283,R=outer+rad+300+i*900;best={x:Math.cos(A)*R,y:Math.sin(A)*R}}
    if(!best)continue;
    const origin=r(60+i)<.4?'ignota':RACES[Math.floor(r(70+i)*RACES.length)].id,seed=Math.floor(r(80+i)*1e6);
    const specks=Array.from({length:150},(_,k)=>{const a=rand(seed+k*3)*6.283,d=Math.pow(rand(seed+k*3+1),.7)*rad;return {dx:Math.cos(a)*d,dy:Math.sin(a)*d,s:1+rand(seed+k*3+2)*2.4,k}});
    out.push({id:si+':b'+i,si,x:best.x,y:best.y,r:rad,seed,origin,specks,war:WARS[Math.floor(r(90+i)*WARS.length)],name:'Fascia di relitti '+s.name+(i?' II':'')});
   }
  }
  cache.set(si,out);return out;
 }
 window.beltsOf=beltsOf;
 // Fasce strette e lunghe, tangenziali alla stella (arco d'orbita), alone ridotto del 79%, scintille dei frammenti che ruotano
 function beltGeom(b){return b.geom||(b.geom={R0:Math.hypot(b.x,b.y),A0:Math.atan2(b.y,b.x),L:b.r*3.6,T:b.r*.34})}
 function beltDist(b,p){const g=beltGeom(b),R=Math.hypot(p.x,p.y);let da=Math.atan2(p.y,p.x)-g.A0;da=Math.atan2(Math.sin(da),Math.cos(da));
  return Math.hypot(da*g.R0/(g.L/2),(R-g.R0)/(g.T/2))*b.r}
 window.beltDist=beltDist;
 function drawBelts(){
  if(state.mode!=='system')return;
  const bs=beltsOf(state.system);if(!bs.length)return;
  const z=state.zoom,cam=systemCameraCenter(),t=state.playtime/1000;
  for(const b of bs){
   const g=beltGeom(b);
   if(Math.abs(b.x-cam.x)>W/2/z+g.L&&Math.abs(b.y-cam.y)>H/2/z+g.L)continue;
   const col=tint(b.origin);
   if(window.paintDebrisBand)window.paintDebrisBand(ctx,{key:'belt'+b.id,seed:b.seed,R0:g.R0,A0:g.A0,L:g.L,T:g.T,n:240,color:col,halo:.17*.21,corpses:0,junk:true},t,z);
   ctx.save();ctx.fillStyle='rgba(215,228,245,.85)';ctx.textAlign='center';ctx.font=(11/z)+'px monospace';ctx.fillText('🌌 '+b.name,b.x,b.y+g.T/2+18/z);ctx.restore();
  }
 }
 const baseDrawPoints=drawCareerPoints;drawCareerPoints=function(){try{drawBelts()}catch(e){}return baseDrawPoints.apply(this,arguments)};
 const baseSelect=selectCareerPoint;
 selectCareerPoint=function(pt){if(baseSelect.apply(this,arguments))return true;
  if(state.mode==='system'){for(const b of beltsOf(state.system))if(beltDist(b,pt)<b.r){beltMenu(b.id);return true}}return false};
 const findBelt=id=>{const si=Number(String(id).split(':')[0]);return beltsOf(si).find(b=>b.id===id)};
 const drillOf=ship=>moduleLevel(ship,'drill')+(ship===state.ships[0]?(state.drillOwned?state.drillLevel+1:0):0);
 // bottino: minerali + merci vendibili (mai cibo) + artefatti/tecnologie
 const GOODS=[0,2,3,4,5];
 function haul(ship,flag){
  const lv=drillOf(ship),base=4+lv*3+shipMiningBonus(ship),items=[];
  const pick=()=>GOODS[Math.floor(Math.random()*GOODS.length)];
  items.push({g:0,q:base+(ship===state.ships[0]?window.mineBonus():0)});
  for(let i=0;i<2;i++)items.push({g:pick(),q:2+lv+Math.floor(Math.random()*4)});
  const prize=Math.random();let found='';
  return {items,prize:prize<.16?'art':prize<.24?'tech':prize<.27?'ark':null};
 }
 function beltHaul(ship,sys,b){ // navi mandate: vendono in loco
  const h=haul(ship,false);let total=0,txt=[];
  for(const it of h.items){const q=marketDelivery(sys,it.g,Math.min(it.q,shipCargoCapacity(ship)));if(q&&q.qty){total+=deliverGoods(q,it.g);txt.push(q.qty+' '+goods[it.g].toLowerCase())}}
  state.credits+=total;ship.earnings=(ship.earnings||0)+total;
  let extra='';if(h.prize)extra=' · '+window.relicLootRaw(b.origin,[50,38,12],h.prize);
  log(ship.name+' setaccia '+b.name+': '+txt.join(', ')+' · '+total+' cr'+extra);
 }
 const baseMining=miningOrder;
 miningOrder=function(ship){const sys=systems[ship.destination],bs=sys?beltsOf(sys.id):[];if(bs.length&&Math.random()<.7){beltHaul(ship,sys,bs[0]);return}return baseMining.apply(this,arguments)};
 let run=null;
 function startExtract(id){
  const b=findBelt(id),ship=state.ships[0];if(!b||run||miningRun)return;
  if(drillOf(ship)<1){toast('Serve un estrattore sull’ammiraglia');return}
  if(state.mode!=='system'||beltDist(b,state)>b.r){toast('Entra nella fascia per estrarre');return}
  if(fleetCargoCapacity()<=cargoTotal()){toast('Stiva piena');return}
  const ms=window.mineMs();
  run={id,t0:performance.now(),ship,ms,drones:droneLevel(ship),system:state.system};
  if(panelRoute?.key==='belt')close();
  run.timer=setTimeout(()=>finishExtract(id),ms);
 }
 function finishExtract(id){
  const b=findBelt(id),ship=state.ships[0];if(!run||run.id!==id)return;const dr=run.drones;run=null;
  if(!b||state.ships[0]!==ship||state.mode!=='system'||beltDist(b,state)>b.r*1.15){toast('Estrazione interrotta');return}
  const h=haul(ship,true);let space=Math.max(0,fleetCargoCapacity()-cargoTotal()),txt=[];
  for(const it of h.items){const q=Math.min(space,it.q);if(q>0){state.cargo[it.g]+=q;space-=q;txt.push(q+' '+goods[it.g].toLowerCase())}}
  let extra='';if(h.prize)extra=window.relicLootRaw(b.origin,[50,38,12],h.prize);
  log('Estrazione in '+b.name+': '+txt.join(', ')+(extra?' · '+extra:''));save(0,false);updateUI();
  toast('⛏️ '+(txt.join(', ')||'nulla (stiva piena)')+(extra?' · '+extra:'')+(dr?' · '+dr+' droni':''));
 }
 window.beltExtract=startExtract;window.beltRun=()=>run;window.beltCancel=()=>{if(run){clearTimeout(run.timer);run=null}};
 function sendShip(id,i){
  const b=findBelt(id),sh=state.ships[i];if(!b||!sh||i===0)return;
  if(sh.role==='Commercio'&&sh.tradeCargo){toast('Attendi la consegna del carico');return}
  if(b.si!==sh.home&&!shipCanJump(sh)){toast(sh.name+' non ha motore a salto');return}
  setShipRole(i,'Estrazione');
  sh.destination=b.si;sh.progress=0;if(b.si===sh.home)sh.destination=sh.home;
  save(0,false);toast(sh.name+' parte verso '+b.name);beltMenu(id);
 }
 function beltMenu(id){
  const b=findBelt(id);if(!b){close();return}
  const inside=state.mode==='system'&&state.system===b.si&&beltDist(b,state)<=b.r;
  const miners=state.ships.map((s,i)=>({s,i})).filter(({s,i})=>i>0&&!s.escortLease&&s.type!==planetWeaponType&&(moduleLevel(s,'drill')>0||shipTypes[s.type]?.family==='Mineraria'));
  const here=state.system===b.si;
  openMenu('belt',()=>beltMenu(id),'<h2>🌌 '+b.name+'</h2>'+
   '<p>Una nube di cimeli rimasti dopo '+b.war+', combattuta tra civiltà scomparse o fuggite dalla galassia. Tracce di origine: <b style="color:'+tint(b.origin)+'">'+(b.origin==='ignota'?'ignota':(RACES.find(r=>r.id===b.origin)||{}).name)+'</b>.</p>'+
   '<p class="muted">Gli estrattori recuperano minerali e merci di ogni genere (mai cibo), più artefatti e tecnologie.</p>'+
   (here?'<p>Distanza '+Math.round(dist(b,state))+' u'+(inside?' · sei dentro la fascia':'')+'</p>':'')+
   '<div class="chips">'+(here?btn('✦ Raggiungi',()=>setTarget({x:b.x,y:b.y},'waypoint',null)):'')+
   (here&&inside?btn('⛏️ Estrai con l’ammiraglia',()=>startExtract(id)):'')+'</div>'+
   '<h3>Navi estrattrici</h3>'+(miners.length?miners.map(({s,i})=>'<div class="line"><span><b>'+escapeBattleText(s.name)+'</b><small>'+(s.role==='Estrazione'&&s.destination===b.si?'Già al lavoro qui':s.role+' · Estrattore liv. '+moduleLevel(s,'drill'))+'</small></span>'+(s.role==='Estrazione'&&s.destination===b.si?'<b>✓</b>':btn('Invia',()=>sendShip(id,i)))+'</div>').join(''):'<p class="muted">Nessuna nave con estrattore: montane uno dal menu Flotta (modulo Estrattore).</p>'));
 }
 window.beltMenu=beltMenu;
 // fasce anche nella galassia, come fenomeni
 try{const n=galacticPhenomena.length;for(let i=0;i<8;i++){const sys=systems[Math.floor(rand(i*131+9)*Math.min(48,systems.length))],a=rand(i*17+5)*6.283,d=70+rand(i*19)*120;
  galacticPhenomena.push({id:200+i,x:sys.x+Math.cos(a)*d,y:sys.y+Math.sin(a)*d,kind:'Fascia di relitti',name:'Fascia dei Caduti '+(i+1)})}}catch(e){console.warn(e)}
 // ================= Specializzazione delle specie =================
 const STY={bio:['🧪','Guerra biologica','virus e creature, poche navi'],brute:['🪓','Forza bruta','flotte e truppe corazzate'],mixed:['⚖️','Tattica mista','un po’ di tutto']};
 window.civStyle=function(i){const c=civs[i];if(!c)return 'mixed';const F={vegetale:'bio',grigi:'bio',eclisse:'bio',sintetica:'brute',plasmoidi:'brute',energetica:'mixed'};const k=c.frontierKey||c.darkKey;if(k)return F[k]||'bio';const d=(c.aggression||0)-(c.science||0)+(strHash('s'+i+c.name)%25-12);return d<-28?'bio':d>10?'brute':'mixed'};
 window.civStyleInfo=i=>STY[window.civStyle(i)];
 const baseDaily=daily;daily=function(){const r=baseDaily.apply(this,arguments);try{civs.forEach((c,i)=>{if(typeof c.fleetStrength!=='number'||c.frontierKey)return;const s=window.civStyle(i);if(s==='brute')c.fleetStrength=Math.min(95,c.fleetStrength+.3)})}catch(e){}return r};
 // ================= Microscopio e antidoti =================
 const SYM=[{n:'Rombo',ch:'◆',c:'#ff6b8b'},{n:'Triangolo',ch:'▲',c:'#ffb347'},{n:'Cerchio',ch:'●',c:'#ffe66d'},{n:'Quadrato',ch:'■',c:'#7be07b'},{n:'Stella',ch:'★',c:'#5fd7ff'},{n:'Croce',ch:'✚',c:'#7b9bff'},{n:'Esagono',ch:'⬢',c:'#c77bff'},{n:'Rombo vuoto',ch:'◇',c:'#ff7bd5'}];
 const REFVIRUS=[{id:'vΣ',name:'Virus di riferimento Σ',prof:[0,1,2],color:'#ff9a8a'},{id:'vΨ',name:'Virus di riferimento Ψ',prof:[3,4,5],color:'#9be03c'},{id:'vΩ',name:'Virus di riferimento Ω',prof:[6,7,1],color:'#e6e04a'}];
 const profile=id=>{const out=[];let h=strHash(String(id));while(out.length<4){h=Math.imul(h^h>>>13,0x5bd1e995)>>>0;h=(h^(h>>>15))>>>0;const k=h%8;if(!out.includes(k))out.push(k)}return out};
 const L=()=>{const l=state.lab=state.lab||{};l.samples=l.samples||[];l.known=l.known||{};l.sel=l.sel||[];l.cur=l.cur||null;l.tests=l.tests||0;return l};
 const reagents=()=>{
  const ab=SYM.map((s,k)=>({id:'ab'+k,type:'ab',k,name:'Anticorpo '+s.ch+' '+s.n,color:s.c}));
  const vs=REFVIRUS.map(v=>({id:v.id,type:'v',prof:v.prof,name:v.name,color:v.color}));
  const own=(state.bioStrains||[]).filter(s=>s.kind==='invasive').map(s=>({id:'o'+s.id,type:'v',prof:profile(s.id).slice(0,3),name:'Il tuo ceppo: '+s.name,color:s.color}));
  return ab.concat(vs,own);
 };
 const cov=(re,k)=>re.type==='ab'?(re.k===k?1:(Math.abs(re.k-k)===1||Math.abs(re.k-k)===7?.35:0)):(re.prof.includes(k)?.7:0);
 const mix=(list,sample)=>profile(sample.id).map(k=>Math.max(0,...list.map(re=>cov(re,k))));
 const bioLevel=()=>Math.max(0,...state.ships.map(s=>moduleLevel(s,'biology')));
 const testCost=()=>Math.max(8,30-8*bioLevel());
 let anim=null;
 function drawScope(cv){
  if(!cv||!document.contains(cv)){anim=null;return}
  const c=cv.getContext('2d'),w=cv.width,h=cv.height,t=performance.now()/1000,l=L(),sm=l.samples.find(x=>x.id===l.cur);
  c.clearRect(0,0,w,h);c.fillStyle='#050b12';c.fillRect(0,0,w,h);
  c.save();c.beginPath();c.arc(w/2,h/2,h/2-4,0,6.283);c.clip();
  const bg=c.createRadialGradient(w/2,h/2,10,w/2,h/2,h/2);bg.addColorStop(0,'#16384a');bg.addColorStop(1,'#07131c');c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){c.fillStyle='rgba(160,220,240,.12)';c.beginPath();c.arc((rand(i*5)*w+t*(4+i%5))%w,(rand(i*7+1)*h+Math.sin(t+i)*6),1+rand(i)*2.5,0,6.283);c.fill()}
  if(sm){
   const prof=profile(sm.id),cx=w/2,cy=h/2,k=l.known[sm.id]||{},A=anim&&performance.now()-anim.t0<2600?(performance.now()-anim.t0)/2600:anim?1:0;
   c.save();c.translate(cx,cy);
   const R=34+Math.sin(t*2)*1.5;
   prof.forEach((kk,j)=>{const a=-Math.PI/2+j*Math.PI/2+Math.PI/4+Math.sin(t*1.3+j)*.04,bx=Math.cos(a)*R,by=Math.sin(a)*R,ex=Math.cos(a)*(R+26),ey=Math.sin(a)*(R+26);
    c.strokeStyle=sm.color;c.lineWidth=3;c.beginPath();c.moveTo(bx,by);c.lineTo(ex,ey);c.stroke();
    const rv=(k[kk]||0)>=.99,sy=SYM[kk];c.fillStyle='#0b1a24';c.beginPath();c.arc(ex,ey,10,0,6.283);c.fill();c.strokeStyle=rv?sy.c:'#5f7f92';c.lineWidth=2;c.stroke();
    c.fillStyle=rv?sy.c:'#7e98a8';c.font='12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(rv?sy.ch:((k[kk]||0)>0?'~':'?'),ex,ey+1);
    c.fillStyle='#8fb3c4';c.font='9px monospace';c.fillText(String(j+1),Math.cos(a)*(R+44),Math.sin(a)*(R+44));
    // reazione animata
    if(anim&&anim.cov[j]>0){const m=anim.cov[j],p=Math.min(1,A*1.3),ax=ex+Math.cos(a)*(46*(1-p)),ay=ey+Math.sin(a)*(46*(1-p));
     c.fillStyle=anim.color;c.globalAlpha=.9;c.font=(m>=.99?16:12)+'px sans-serif';c.fillText(anim.re.type==='ab'?'Y':'✺',ax,ay);c.globalAlpha=1;
     if(p>=1){c.strokeStyle=anim.color;c.globalAlpha=.35+.35*Math.sin(t*8);c.lineWidth=2+m*4;c.beginPath();c.arc(ex,ey,13+m*4,0,6.283);c.stroke();c.globalAlpha=1}}
    else if(anim){const p=Math.min(1,A*1.3),ax=ex+Math.cos(a+1)*(46*(1-p)+p*60),ay=ey+Math.sin(a+1)*(46*(1-p)+p*60);c.fillStyle=anim.color;c.globalAlpha=.35*(1-p);c.font='11px sans-serif';c.fillText(anim.re.type==='ab'?'Y':'✺',ax,ay);c.globalAlpha=1}
   });
   c.fillStyle=sm.color;c.globalAlpha=.9;c.beginPath();
   for(let i=0;i<=48;i++){const a=i/48*6.283,r=R+Math.sin(a*5+t*3)*2;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();
   c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.arc(-9,-9,10,0,6.283);c.fill();c.globalAlpha=1;
   c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(8,6,5,0,6.283);c.fill();c.beginPath();c.arc(-6,10,3,0,6.283);c.fill();
   c.restore();
  }else{c.fillStyle='#6f8fa0';c.font='12px monospace';c.textAlign='center';c.fillText('Scegli un campione',w/2,h/2)}
  c.restore();c.strokeStyle='#3f6e84';c.lineWidth=3;c.beginPath();c.arc(w/2,h/2,h/2-4,0,6.283);c.stroke();
  requestAnimationFrame(()=>drawScope(cv));
 }
 function collect(){
  const l=L();let n=0;
  for(const [key,rec] of Object.entries(state.bioWar||{})){const s=rec.strain;if(!s||s.kind!=='invasive'||l.samples.some(x=>x.id===s.id))continue;
   const [si,pi]=key.split(':').map(Number),pl=systems[si]?.planets[pi];
   l.samples.push({id:s.id,name:s.name,color:s.color||'#ff4f7a',where:pl?pl.name:'—',origin:s.origin,horde:!!s.horde,spread:s.spread,lethal:s.lethal});n++}
  return n;
 }
 function revealByLevel(sm){const l=L(),k=l.known[sm.id]=l.known[sm.id]||{};if(k._lv)return;k._lv=1;const n=Math.min(3,bioLevel());profile(sm.id).slice(0,n).forEach(kk=>k[kk]=1)}
 function runTest(list,label){
  const l=L(),sm=l.samples.find(x=>x.id===l.cur);if(!sm)return null;
  const c=mix(list,sm),k=l.known[sm.id]=l.known[sm.id]||{};
  profile(sm.id).forEach((kk,j)=>{if(c[j]>0){const exact=list.some(re=>re.type==='ab'&&re.k===kk);k[kk]=Math.max(k[kk]||0,exact?1:.5)}});
  l.tests++;return c;
 }
 function antidoteLab(){
  const l=L();collect();
  if(l.cur&&!l.samples.some(x=>x.id===l.cur))l.cur=null;
  const sm=l.samples.find(x=>x.id===l.cur),R=reagents(),sel=l.sel.map(id=>R.find(r=>r.id===id)).filter(Boolean);
  const kn=sm?l.known[sm.id]||{}:{};
  const sampleHtml=l.samples.length?l.samples.map(s=>'<div class="line"><span><b style="color:'+s.color+'">'+(s.horde?'🐾 ':'🦠 ')+escapeBattleText(s.name)+'</b><small>'+(s.origin!==undefined&&civs[s.origin]?civs[s.origin].name+' · ':'')+'prelevato su '+escapeBattleText(s.where)+(state.bioStrains?.some(x=>x.antidoteFor===s.id)?' · ✅ antidoto pronto':'')+'</small></span>'+(l.cur===s.id?'<b>✓ al microscopio</b>':btn('Analizza',()=>{l.cur=s.id;l.sel=[];anim=null;const x=l.samples.find(z=>z.id===s.id);revealByLevel(x);antidoteLab()}))+'</div>').join(''):'<p class="muted">Nessun campione. Quando un’epidemia o un’orda colpisce una tua colonia, il campione compare qui da solo. Atterra sul pianeta infetto o attendi un focolaio.</p>';
  const rea=R.map(re=>{const on=l.sel.includes(re.id);return '<div class="line"><span><b style="color:'+re.color+'">'+(re.type==='ab'?'Y ':'🦠 ')+escapeBattleText(re.name)+'</b></span>'+(sm?btn('🔬 Prova · '+testCost()+' cr',()=>testReagent(re.id))+btn(on?'− Miscela':'+ Miscela',()=>toggleMix(re.id)):'')+'</div>'}).join('');
  openMenu('antidoteLab',antidoteLab,'<h2>🔬 Microscopio · antidoti</h2>'+
   '<p class="muted">Un virus ha 4 recettori nascosti. Prova anticorpi e altri virus: dove reagiscono, il recettore si illumina. Poi mescola fino a 4 reagenti e crea l’antidoto. Un anticorpo esatto copre il 100%, uno vicino il 35%, un altro virus il 70%. Laboratorio biologico a bordo: prove meno care e recettori già visibili ('+Math.min(3,bioLevel())+' su 3).</p>'+
   '<canvas id="scope" width="290" height="190" style="display:block;margin:6px auto;max-width:100%"></canvas>'+
   '<p id="scopeNote" style="min-height:1.4em" aria-live="polite">'+(sm?'Campione: <b>'+escapeBattleText(sm.name)+'</b> · Recettori noti '+profile(sm.id).filter(k=>(kn[k]||0)>=.99).length+'/4':'')+'</p>'+
   '<h3>Campioni</h3>'+sampleHtml+
   (sm?'<h3>Miscela ('+sel.length+'/4)</h3><div class="chips">'+(sel.length?sel.map(re=>'<span>'+(re.type==='ab'?'Y ':'🦠 ')+escapeBattleText(re.name.replace('Anticorpo ','').replace('Virus di riferimento ','V '))+'</span>').join(' · '):'<span class="muted">vuota</span>')+'</div>'+
    '<div class="chips">'+btn('🧪 Prova la miscela · '+testCost()+' cr',testMix)+btn('💉 Sintetizza antidoto · '+(150+60*sel.length)+' cr',synth)+btn('Svuota',()=>{l.sel=[];antidoteLab()})+'</div>'+
    '<h3>Reagenti</h3>'+rea:'')+
   '<div class="chips">'+btn('☣ Laboratorio ceppi',()=>{try{bioLabMenu()}catch(e){toast('Il laboratorio ceppi è disponibile dalla superficie')}})+'</div>');
  const cv=$('scope');if(cv)drawScope(cv);
 }
 function note(t){const e=$('scopeNote');if(e)e.innerHTML=t}
 function pay(){const c=testCost();if(state.credits<c){toast('Servono '+c+' cr');return false}state.credits-=c;updateUI();return true}
 function showRes(label,list,cvs){
  const sm=L().samples.find(x=>x.id===L().cur),m=cvs.reduce((a,b)=>a+b,0)/4;
  anim={t0:performance.now(),re:list[0]||{type:'v'},color:list.length===1?list[0].color:'#9fe8ff',cov:cvs};
  if(!document.getElementById('scope'))return;
  drawScope($('scope'));
  setTimeout(()=>note('<b>'+label+'</b> → reazione '+Math.round(m*100)+'% · '+cvs.map((v,j)=>'R'+(j+1)+' '+Math.round(v*100)+'%').join(' · ')+'<br>Recettori noti '+profile(sm.id).filter(k=>((L().known[sm.id]||{})[k]||0)>=.99).length+'/4'),1500);
 }
 function testReagent(id){
  const re=reagents().find(r=>r.id===id);if(!re||!pay())return;
  const c=runTest([re]);if(!c)return;save(0,false);showRes(re.name,[re],c);
 }
 function toggleMix(id){const l=L();const i=l.sel.indexOf(id);if(i>=0)l.sel.splice(i,1);else if(l.sel.length<4)l.sel.push(id);else toast('Massimo 4 reagenti');antidoteLab()}
 function testMix(){
  const l=L(),R=reagents(),list=l.sel.map(id=>R.find(r=>r.id===id)).filter(Boolean);
  if(!list.length){toast('Aggiungi reagenti alla miscela');return}if(!pay())return;
  const c=runTest(list);if(!c)return;save(0,false);showRes('Miscela',list,c);
 }
 function synth(){
  const l=L(),R=reagents(),list=l.sel.map(id=>R.find(r=>r.id===id)).filter(Boolean),sm=l.samples.find(x=>x.id===l.cur);
  if(!sm||!list.length){toast('Prepara una miscela');return}
  const cost=150+60*list.length;if(state.credits<cost){toast('Servono '+cost+' cr');return}
  const eff=mix(list,sm).reduce((a,b)=>a+b,0)/4;
  if(eff<.2){toast('La miscela non reagisce: nessun antidoto utile');note('Nessuna reazione utile: cambia reagenti.');return}
  state.credits-=cost;state.bioStrains=state.bioStrains||[];
  state.bioStrains=state.bioStrains.filter(x=>x.antidoteFor!==sm.id);
  state.bioStrains.push({id:'ad'+sm.id,name:'Antidoto '+sm.name+(eff>=.99?' (perfetto)':''),kind:'counter',spread:Math.round(3+eff*4),lethal:Math.max(2,Math.round(3+eff*7)),resist:Math.round(3+eff*4),climate:-1,color:'#4fe6ff',doses:3,antidoteFor:sm.id,eff});
  log('💉 Antidoto contro '+sm.name+' · efficacia '+Math.round(eff*100)+'%');save(0,false);updateUI();
  toast('💉 Antidoto pronto · efficacia '+Math.round(eff*100)+'% · 3 dosi nel laboratorio ceppi');
  antidoteLab();note('💉 Antidoto sintetizzato · efficacia <b>'+Math.round(eff*100)+'%</b>. Rilascialo dal laboratorio ceppi sul pianeta infetto.');
 }
 window.antidoteLab=antidoteLab;window.__lab={profile,mix,reagents,testReagent,synth,toggleMix,testMix};
})();
