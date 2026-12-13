/* ═══ v5.9.16 · La Sede galattica della Repubblica e i sistemi misteriosi ═══
   1) Nel Sistema Solare (sede della Repubblica Solare) una stazione enorme copre quasi tutta la stella, vista
      dall'alto, con decine di navi attraccate che ruotano con lei. Intorno: navi da guerra e portacaccia di guardia.
      Chi abbatte la guardia e conquista la Sede galattica comanda la Repubblica e la galassia (tributi, reputazione,
      niente più elezioni finché la tieni).
   2) Sette sistemi lontani dalle rotte delle storie diventano sistemi misteriosi: stelle di colori speciali
      (rosso sangue, sfera di Dyson, smeraldo, sole nero, ghiaccio, pulsar viola, stella d'oro antico), ciascuno con
      una missione speciale fatta con ciò che c'è già nel gioco (raggiungere, scandire, estrarre, combattere).
   ═══ */
(function(){
 if(typeof paintSystemSun!=='function')return;
 const TAU=Math.PI*2,SEAT=solarSystemId;
 const esc=s=>typeof escapeBattleText==='function'?escapeBattleText(String(s)):String(s);
 /* ─────────── 1 · CITTADELLA ─────────── */
 const GUARD_COUNT=30,STATION_HULL=1200;
 const CIT=()=>state.citadel??={guard:GUARD_COUNT,owner:'republic',wins:0};
 function restoreGarrison(){
  const c=CIT();
  if(c.owner==='player')return;
  c.guard=GUARD_COUNT;c.lost=[];delete c.readiness;
 }
 function checkDeparture(){
  const c=state.citadel;
  if(state.system!==SEAT&&c&&(c.readiness||c.guard<GUARD_COUNT))restoreGarrison();
 }
 const updateSeatTraffic=updateTraffic;
 updateTraffic=function(){checkDeparture();return updateSeatTraffic.apply(this,arguments)};
 const owner=()=>systems[SEAT]?.owner??3;
 const playerRules=()=>CIT().owner==='player';
 let citCache=null,citCacheKey='';
 function citadelArt(){
  const key=playerRules()?'p':'r';if(citCache&&citCacheKey===key)return citCache;
  const S=1024,R=S/2,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');c.translate(R,R);
  const hull='#59606e',dark='#2a2e38',light='#9aa3b4',accent=playerRules()?'#ffd36a':'#7fd6ff';
  const ring=(r0,r1,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r1,0,TAU);c.arc(0,0,r0,0,TAU,true);c.fill()};
  // anello esterno e pannelli
  ring(R*.78,R*.9,dark);ring(R*.8,R*.88,hull);
  for(let i=0;i<96;i++){const a=i/96*TAU;c.save();c.rotate(a);c.fillStyle=i%2?'#4a505d':'#646b7a';c.fillRect(R*.8,-R*.024,R*.08,R*.046);
   c.fillStyle=i%6?'#1d2129':accent;c.fillRect(R*.835,-2,R*.012,4);c.restore()}
  // anello interno e mozzo aperto sulla stella
  ring(R*.4,R*.5,dark);ring(R*.415,R*.485,hull);
  for(let i=0;i<48;i++){c.save();c.rotate(i/48*TAU);c.fillStyle=i%4?'#3b404b':accent;c.fillRect(R*.44,-3,R*.02,6);c.restore()}
  ring(R*.16,R*.2,dark);
  // raggi
  for(let i=0;i<8;i++){c.save();c.rotate(i/8*TAU);c.fillStyle=dark;c.fillRect(R*.2,-R*.03,R*.6,R*.06);c.fillStyle=hull;c.fillRect(R*.2,-R*.022,R*.6,R*.044);
   for(let k=0;k<9;k++){c.fillStyle=k%3?'#7d8596':accent;c.fillRect(R*(.24+k*.062),-2,R*.03,4)}c.restore()}
  // moduli a metà raggio
  for(let i=0;i<8;i++){c.save();c.rotate((i+.5)/8*TAU);c.fillStyle=dark;c.fillRect(R*.58,-R*.05,R*.12,R*.1);c.fillStyle=light;c.fillRect(R*.59,-R*.04,R*.1,R*.08);c.fillStyle=accent;c.fillRect(R*.6,-R*.005,R*.08,R*.01);c.restore()}
  // bracci d'attracco e navi attraccate (ruotano con la stazione perché fanno parte del disegno)
  const fac=owner(),col=(civs[fac]||{}).color||'#cfd7e6';
  for(let i=0;i<24;i++){const a=i/24*TAU;c.save();c.rotate(a);c.fillStyle=dark;c.fillRect(R*.9,-R*.012,R*.06,R*.024);c.fillStyle=light;c.fillRect(R*.9,-R*.006,R*.06,R*.012);
   try{const role=['Mercantile','Pattuglia','Militare','Mercantile'][i%4],sp=npcSprite(fac,col,role,900+i),w=R*.07,h=w*sp.height/sp.width;
    c.save();c.translate(R*.965+w*.55,0);c.rotate(Math.PI/2);c.drawImage(sp,-w/2,-h/2,w,h);window.seatShipShade(c,sp,Math.PI/2,w,h);c.restore()}catch(e){}
   c.restore()}
  // navi più piccole sull'anello interno
  for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;c.save();c.rotate(a);try{const sp=npcSprite(fac,col,i%2?'Mercantile':'Pattuglia',950+i),w=R*.045,h=w*sp.height/sp.width;c.translate(R*.62,R*.13);c.rotate(-Math.PI/2);c.drawImage(sp,-w/2,-h/2,w,h);window.seatShipShade(c,sp,Math.atan2(-.13,-.62)+Math.PI/2,w,h)}catch(e){}c.restore()}
  // luci di posizione
  for(let i=0;i<64;i++){c.save();c.rotate(i/64*TAU);c.fillStyle=i%2?'#ff5a5a':'#7cff9a';c.fillRect(R*.895,-1.5,3,3);c.restore()}
  citCache=cv;citCacheKey=key;return cv;
 }
 function guardShips(sunR,t){
  const out=[],c=CIT(),lost=new Set(c.lost||[]),n=Math.max(0,c.guard);
  if(playerRules()||(battle&&!battle.result&&battle.kind==='megastation'))return out;
  for(let i=0;i<GUARD_COUNT&&out.length<n;i++){
   const id=1200+i;if(lost.has(id)||c.readiness?.[id]?.hull===0)continue;
   const ring=i%3,carrier=i%5===0,r=sunR*(1.13+ring*.18+(carrier?.06:0));
   const a=i/GUARD_COUNT*TAU+t*.02;
   out.push({x:Math.cos(a)*r,y:Math.sin(a)*r,ang:a,role:carrier?'Portaerei':i%3?'Militare':'Pattuglia',id,carrier});
  }
  return out;
 }
 const _sun=paintSystemSun;
 paintSystemSun=function(context,system,radius){
  _sun.apply(this,arguments);
  try{
   if(system.id===SEAT){
    const t=(state.playtime||0)/1000,art=citadelArt(),R=radius*1.02;
    if(battle&&!battle.result&&battle.kind==='megastation')return;
    context.save();context.globalAlpha=CIT().readiness?.station?.hull===0&&!playerRules()?.28:1;context.rotate(t*.02);context.imageSmoothingEnabled=true;context.drawImage(art,-R,-R,2*R,2*R);context.restore();
    // lampeggi che girano con la stazione
    context.save();context.rotate(t*.02);for(let i=0;i<8;i++){const on=((t*2+i)%4)<.5;if(!on)continue;context.fillStyle='rgba(255,240,200,.9)';const a=i/8*TAU;context.beginPath();context.arc(Math.cos(a)*R*.9,Math.sin(a)*R*.9,R*.012,0,TAU);context.fill()}context.restore();
    const fac=owner(),col=(civs[fac]||{}).color||'#cfd7e6';
    for(const g of guardShips(radius,t)){try{const sc=g.carrier?npcRoleScale.Portaerei*(window.CARRIER_STRETCH||1):(npcRoleScale[g.role]||1),sp=npcSprite(fac,col,g.role,g.id),w=26*sc*1.4,h=30*sc*1.4;
     context.save();context.translate(g.x,g.y);context.rotate(g.ang);context.drawImage(sp,-w/2,-h/2,w,h);window.seatShipShade(context,sp,Math.atan2(-g.y,-g.x)-g.ang,w,h);context.restore()}catch(e){}}
   }
   const m=mysteryOf(system.id);if(m&&m.overlay)m.overlay(context,radius,(state.playtime||0)/1000);
  }catch(e){}
 };
 function citadelMenu(){
  const C=CIT(),f=owner(),civ=civs[f]||{name:'Repubblica'};
  let html='<h2>🏛️ Sede galattica della Repubblica</h2>';
  if(playerRules()){
   html+='<p>La Sede galattica è <b>tua</b> dal giorno '+C.day+'. Da qui comandi la Repubblica Solare e la galassia: ogni giorno le civiltà ti versano un tributo e nessuna elezione può toglierti il seggio finché la tieni.</p><p>Tributo di ieri: <b>'+(C.lastTribute||0)+' cr</b></p>';
  }else{
   html+='<p>La sede della '+esc(civ.name)+'. Una stazione protetta da <b>'+C.guard+' navi da guerra e portacaccia</b>. Scafo della Sede: <b>'+Math.ceil(C.readiness?.station?.hull??STATION_HULL)+' / '+STATION_HULL+'</b>.</p>'+
    '<p><b>Chi conquista la Sede galattica comanda la Repubblica e la galassia.</b> La guarnigione decolla al completo. La Sede conserva i danni e le perdite finché rimani nel Sistema Solare.</p>'+
    '<div class="chips">'+btn('⚔️ Assalta la Sede galattica',()=>assault())+(C.guard?btn('Intercetta una nave di guardia',()=>assault(true)):'')+'</div>';
  }
  openMenu('citadel',citadelMenu,html);
 }
 function assault(single=false,ship=null){
  if(playerRules()||(single&&!CIT().guard))return;
  if(state.system!==SEAT){toast('Devi essere nel Sistema Solare');return}
  if(typeof battle!=='undefined'&&battle&&!battle.result)return;
  const radius=sunRadiusFor(current());
  if(Math.hypot(state.x,state.y)>Math.min(1350,Math.max(800,radius*2))){
   toast('Avvicinati alla Sede galattica');return;
  }
  const f=owner(),color=(civs[f]||{}).color||'#9fd0ff',c=CIT();
  const guards=guardShips(radius,(state.playtime||0)/1000);
  const selected=single?[ship||guards[0]].filter(Boolean):guards;
  if(single&&!selected.length)return;
  if(!authorizeHostility(f,null,single?'Intercettare una nave di guardia?':'Assaltare la Sede galattica della Repubblica?'))return;
  improvePlayerStanding(f,-20);
  close();
  const health=(id,hull,shield)=>{
   const saved=c.readiness?.[id];
   return {hull:saved?.hull??hull,shield:saved?.shield??shield,originalHull:hull,originalShield:shield};
  };
  const enemyShips=selected.map(g=>({
   name:(g.carrier?'Portacaccia':g.role==='Pattuglia'?'Corvetta':'Fregata')+' della Repubblica '+(g.id-1199),
   seatId:g.id,worldStart:{x:g.x,y:g.y,angle:g.ang},
   ...combatClassFrame(g.carrier?3:npcRoleScale[g.role]||1,g.carrier,g.carrier?4:0,g.carrier?2:0),
   ...health(g.id,g.carrier?260:110,g.carrier?76:31),
   power:g.carrier?48:31,agility:g.carrier?.7:1.04,torpedoes:true,sprite:npcSprite(f,color,g.role,g.id)
  }));
  if(!single&&(c.readiness?.station?.hull??STATION_HULL)>0){
   enemyShips.push({
    name:'Sede galattica della Repubblica',seatId:'station',worldStart:{x:0,y:0,angle:(state.playtime||0)/50000},
    ...health('station',STATION_HULL,360),capital:true,installation:true,fighters:0,
    size:radius*2.15,radius:radius*.89,power:74,agility:0,sprite:citadelArt()
   });
  }
  deployBattle({kind:single?'seatGuard':'megastation',enemy:f,enemyShips,
   name:single?'Intercettazione · '+selected[0].role:'Assalto alla Sede galattica',color,
   reward:single?450:6500,guardId:single?selected[0].id:null});
  if(battle&&!battle.result){
   for(const u of battle.enemies){
    u.maxHull=u.originalHull;u.maxShield=u.originalShield;
    if(u.installation){u.maxSpeed=0;u.homeX=u.x;u.homeY=u.y}
   }
   if(!single)combatLog(battle,'🏛️ La guarnigione al completo lascia gli attracchi');
  }
 }

 function conquer(){
  const C=CIT();C.owner='player';C.guard=0;C.day=state.day;citCache=null;
  try{const r=state.republic;if(r){r.leader={kind:'player',civ:-1,name:(window.__heroTest?.hero?.().name)||'Tu'};r.nextVote=state.playtime+1e13}}catch(e){}
  try{for(let i=0;i<civs.length;i++)state.rep[i]=Math.max(state.rep[i]||0,30)}catch(e){}
  state.galaxyRuler=true;log('🏛️ Hai conquistato la Sede galattica: ora comandi la Repubblica e la galassia');
  toast('🏛️ La Sede galattica è tua: comandi la Repubblica e la galassia');try{save(0,false)}catch(e){}
 }
 window.__citadel={menu:citadelMenu,conquer,state:CIT};
 /* ─────────── 2 · SISTEMI MISTERIOSI ─────────── */
 const P0=solarPalettes.length;
 const NEW_PAL=[
  [[70,0,6],[170,8,22],[255,70,60]],        // rosso sangue
  [[110,70,10],[240,180,60],[255,250,210]], // stella della sfera di Dyson
  [[0,60,30],[20,190,90],[190,255,210]],    // smeraldo
  [[6,4,10],[40,30,30],[255,200,90]],       // sole nero (corona d'oro)
  [[150,200,230],[210,240,255],[255,255,255]], // ghiaccio
  [[50,0,90],[150,40,255],[245,210,255]],   // pulsar viola
  [[90,60,0],[200,150,30],[255,230,140]]    // oro antico
 ];
 NEW_PAL.forEach(p=>solarPalettes.push(p));
 ['#ff3030','#ffd58a','#3fff9a','#ffc860','#e8f8ff','#c080ff','#e6c060'].forEach(c=>stellarColors.push(c));
 [1.25,1.1,1,.8,.75,.7,1.3].forEach(v=>starClassScale.push(v));
 const DEFS=[
  {name:'Stella di Sangue',pal:0,icon:'🩸',lore:'Una stella rosso sangue che pulsa come un cuore. Il Culto della Vena vi celebra sacrifici di navi.',
   steps:[{t:'point',r:.42,label:'Raggiungi l’altare orbitale del Culto'},{t:'battle',label:'Abbatti la flotta del Culto della Vena',enemy:{name:'Culto della Vena',count:4,hull:85,shield:24,power:16,color:'#ff3a3a'}}],reward:{credits:7000,relic:'art'},
   overlay:(c,R,t)=>{const k=.5+.5*Math.sin(t*2.4);const g=c.createRadialGradient(0,0,R*.9,0,0,R*2.2);g.addColorStop(0,'rgba(255,20,30,'+(.25*k)+')');g.addColorStop(1,'rgba(120,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R*2.2,0,TAU);c.fill()}},
  {name:'Sfera di Dyson',pal:1,icon:'🔆',lore:'Qualcuno ha chiuso questa stella in un guscio. Dalle fessure filtra ancora luce, e qualcosa risponde ai sensori.',
   steps:[{t:'scan',r:.3,label:'Scandisci il primo nodo della sfera'},{t:'scan',r:.36,a:2.1,label:'Scandisci il secondo nodo'},{t:'scan',r:.33,a:4.2,label:'Scandisci il terzo nodo'},{t:'battle',label:'Respingi i custodi automatici della sfera',enemy:{name:'Custodi della Sfera',count:3,hull:110,shield:40,power:18,color:'#ffd27a'}}],reward:{credits:9000,relic:'tech'},
   overlay:(c,R,t)=>{const r=R*1.28;c.save();c.rotate(t*.01);c.strokeStyle='rgba(60,50,40,.95)';c.lineWidth=R*.07;c.fillStyle='rgba(28,24,20,.82)';
    c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.globalCompositeOperation='destination-out';
    for(let i=0;i<14;i++){const a=i*2.399,d=r*(.15+((i*37)%80)/100*.8);c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,r*.06+r*.04*((i*13)%3),0,TAU);c.fill()}
    c.globalCompositeOperation='source-over';for(let k=1;k<5;k++){c.beginPath();c.arc(0,0,r*k/5,0,TAU);c.stroke()}
    for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(i/12*TAU)*r,Math.sin(i/12*TAU)*r);c.stroke()}
    c.strokeStyle='rgba(255,200,90,'+(.35+.25*Math.sin(t*1.7))+')';c.lineWidth=R*.02;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.restore()}},
  {name:'Occhio di Smeraldo',pal:2,icon:'💚',lore:'Una stella verde dove gli asteroidi crescono cristalli che nessuno sa raffinare.',
   steps:[{t:'mine',n:3,label:'Estrai 3 asteroidi di cristallo verde'},{t:'point',r:.5,a:1,label:'Porta i campioni al Giardiniere silenzioso'}],reward:{credits:6000,relic:'ark'},
   overlay:(c,R,t)=>{c.save();c.rotate(-t*.05);c.strokeStyle='rgba(80,255,160,.35)';c.lineWidth=R*.03;for(let k=0;k<3;k++){c.beginPath();c.ellipse(0,0,R*(1.6+k*.3),R*(.5+k*.1),k,0,TAU);c.stroke()}c.restore()}},
  {name:'Sole Nero',pal:3,icon:'🌑',lore:'Una stella spenta, nera, con una corona d’oro. Le navi che entrano sentono voci nella radio.',
   steps:[{t:'scan',r:.22,label:'Ascolta la voce nella corona'},{t:'battle',label:'Affronta l’Eco del Sole Nero',enemy:{name:'L’Eco del Sole Nero',count:2,hull:140,shield:50,power:22,color:'#ffc860'}}],reward:{credits:8000,relic:'tech'},
   overlay:(c,R,t)=>{c.save();c.globalCompositeOperation='source-over';c.fillStyle='#050308';c.beginPath();c.arc(0,0,R*.98,0,TAU);c.fill();
    for(let i=0;i<24;i++){const a=i/24*TAU+t*.03,l=R*(1.15+.25*Math.sin(t*1.3+i*1.7));c.strokeStyle='rgba(255,200,90,.55)';c.lineWidth=R*.025;c.beginPath();c.moveTo(Math.cos(a)*R,Math.sin(a)*R);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.stroke()}c.restore()}},
  {name:'Stella di Ghiaccio',pal:4,icon:'❄️',lore:'Una nana bianca circondata da un anello di ghiaccio. Un convoglio è rimasto intrappolato dentro.',
   steps:[{t:'point',r:.55,label:'Raggiungi il convoglio intrappolato nel ghiaccio'},{t:'battle',label:'Difendi il convoglio dai predoni del ghiaccio',enemy:{name:'Predoni del Gelo',count:4,hull:70,shield:20,power:13,color:'#bfe8ff'}}],reward:{credits:6500,relic:'art'},
   overlay:(c,R,t)=>{c.save();c.rotate(t*.02);for(let i=0;i<220;i++){const a=i*2.399,d=R*(1.7+((i*53)%100)/100*.6);c.fillStyle='rgba(220,245,255,'+(.35+((i*7)%5)/10)+')';c.fillRect(Math.cos(a)*d,Math.sin(a)*d,R*.03,R*.03)}c.restore()}},
  {name:'Pulsar Viola',pal:5,icon:'🟣',lore:'Un faro che spazza il sistema ogni pochi secondi. Dentro i fasci si leggono coordinate.',
   steps:[{t:'scan',r:.4,a:.5,label:'Registra il primo fascio del faro'},{t:'scan',r:.4,a:3.6,label:'Registra il secondo fascio'},{t:'battle',label:'I guardiani del faro ti hanno visto',enemy:{name:'Guardiani del Faro',count:3,hull:95,shield:32,power:18,color:'#c080ff'}}],reward:{credits:7500,relic:'tech'},
   overlay:(c,R,t)=>{c.save();c.rotate(t*1.6);c.globalCompositeOperation='lighter';for(const s of [1,-1]){const g=c.createLinearGradient(0,0,s*R*9,0);g.addColorStop(0,'rgba(200,120,255,.55)');g.addColorStop(1,'rgba(200,120,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,-R*.2);c.lineTo(s*R*9,-R*.9);c.lineTo(s*R*9,R*.9);c.lineTo(0,R*.2);c.fill()}c.restore()}},
  {name:'Corona d’Oro Antico',pal:6,icon:'👑',lore:'La stella più vecchia della galassia. Intorno galleggiano i troni vuoti di una civiltà estinta.',
   steps:[{t:'point',r:.35,label:'Raggiungi il Trono vuoto'},{t:'scan',r:.35,label:'Leggi l’iscrizione del Trono'},{t:'mine',n:2,label:'Estrai l’oro antico da 2 asteroidi'}],reward:{credits:12000,relic:'art'},
   overlay:(c,R,t)=>{c.save();c.rotate(-t*.015);for(let i=0;i<7;i++){const a=i/7*TAU,d=R*2;c.fillStyle='rgba(230,190,90,.8)';c.fillRect(Math.cos(a)*d-R*.06,Math.sin(a)*d-R*.06,R*.12,R*.12)}c.restore()}}
 ];
 // sceglie sistemi lontani dalle rotte delle storie (che usano i sistemi vicini a quello di partenza)
 let MYST=null;
 function mysteries(){
  if(MYST)return MYST;MYST={};
  const base=systems[0];const cand=systems.slice(1,regularSystemCount).filter(s=>s&&s.id!==SEAT&&s.id!==charterSystemId&&!s.external&&!s.dark&&!isBlackHole(s)).sort((a,b)=>Math.hypot(a.x-base.x,a.y-base.y)-Math.hypot(b.x-base.x,b.y-base.y));
  const picks=[70,78,86,94,102,110,118].map(k=>cand[Math.min(cand.length-1,k)]).filter(Boolean);
  picks.forEach((s,i)=>{const d=DEFS[i];if(!d)return;MYST[s.id]={...d,si:s.id};s.star=P0+d.pal;s.name=d.name;s.mystery=d.icon});
  return MYST;
 }
 function mysteryOf(si){return mysteries()[si]}
 window.__mysteries=()=>Object.values(mysteries()).map(m=>({si:m.si,name:m.name}));
 function MS(si){state.mystery??={};return state.mystery[si]??={step:0,done:false,scan:0,mine0:null}}
 function stepPos(m,st){const sys=systems[m.si],R=sunRadiusFor(sys),a=(st.a??(m.si*.7))%TAU,r=st.r*16000+R*3;return {x:Math.cos(a)*r,y:Math.sin(a)*r}}
 function minedIn(si){let t=0;try{for(const [k,v] of Object.entries(state.asteroidMined||state.asteroidDepleted||{}))if(k.startsWith(si+':'))t+=Number(v)||0}catch(e){}return t}
 function missionMenu(si){
  const m=mysteryOf(si),s=MS(si);
  let html='<h2>'+m.icon+' '+esc(m.name)+'</h2><p>'+esc(m.lore)+'</p>';
  if(s.done){html+='<p>✅ Missione speciale completata.</p>';openMenu('myst:'+si,()=>missionMenu(si),html);return}
  html+='<h3>Missione speciale</h3>'+m.steps.map((st,i)=>'<div class="line"><span>'+(i<s.step?'✅':i===s.step?'▶️':'▫️')+' '+esc(st.label)+'</span></div>').join('');
  const st=m.steps[s.step];
  html+='<p class="muted">Ricompensa: '+m.reward.credits.toLocaleString('it-IT')+' cr e un reperto '+({art:'(artefatto)',tech:'(tecnologia)',ark:'(arca)'}[m.reward.relic]||'')+'</p>';
  const chips=[];
  if(state.system!==si)chips.push(btn('🌌 Vai al sistema',()=>{close();try{showSystem(si)}catch(e){}}));
  else if(st.t==='point'||st.t==='scan')chips.push(btn('🧭 Raggiungi',()=>{close();setTarget(stepPos(m,st),'waypoint',null)}));
  else if(st.t==='battle')chips.push(btn('⚔️ Combatti',()=>startBattle(si)));
  else if(st.t==='mine')chips.push(btn('⛏️ Vai agli asteroidi',()=>{close();try{const a=asteroids().filter(a=>asteroidRemaining(a.id)>0)[0];if(a)setTarget(a.pos,'asteroid',a.id)}catch(e){}}));
  if(st.t==='mine'){const got=Math.floor((minedIn(si)-(s.mine0??minedIn(si)))/20);html+='<p>Estratti: '+Math.min(st.n,got)+' / '+st.n+'</p>'}
  if(st.t==='scan')html+='<p class="muted">Resta vicino al punto qualche secondo: i sensori registrano da soli.</p>';
  openMenu('myst:'+si,()=>missionMenu(si),html+'<div class="chips">'+chips.join('')+'</div>');
 }
 function startBattle(si){const m=mysteryOf(si),s=MS(si),st=m.steps[s.step];if(st?.t!=='battle')return;if(typeof battle!=='undefined'&&battle&&!battle.result)return;close();
  deployBattle({kind:'mystery',id:7000+si,mysterySi:si,enemy:-1,shipRole:'Militare',npcSeed:si*7,name:st.enemy.name,color:st.enemy.color,count:st.enemy.count,hull:st.enemy.hull,shield:st.enemy.shield,power:st.enemy.power,reward:800})}
 function advance(si){const m=mysteryOf(si),s=MS(si);s.step++;s.scan=0;s.mine0=null;
  if(s.step>=m.steps.length){s.done=true;state.credits+=m.reward.credits;let r='';try{r=window.relicLootRaw('ignota',[30,45,25],m.reward.relic)}catch(e){}
   log(m.icon+' Missione speciale di '+m.name+' completata: +'+m.reward.credits+' cr'+(r?' · '+r:''));toast(m.icon+' '+m.name+': missione completata! +'+m.reward.credits.toLocaleString('it-IT')+' cr'+(r?' · '+r:''))}
  else toast(m.icon+' '+m.steps[s.step].label);
  try{save(0,false)}catch(e){}}
 // avanzamento dei passi «raggiungi», «scandisci», «estrai»
 setInterval(()=>{try{
  if(state.mode!=='system')return;const m=mysteryOf(state.system);if(!m)return;const s=MS(state.system);if(s.done)return;const st=m.steps[s.step];if(!st)return;
  if(st.t==='point'){const p=stepPos(m,st);if(Math.hypot(p.x-state.x,p.y-state.y)<260)advance(state.system)}
  else if(st.t==='scan'){const p=stepPos(m,st);if(Math.hypot(p.x-state.x,p.y-state.y)<320){s.scan+=.5;if(s.scan>=6)advance(state.system);else if(s.scan%2===0)toast('📡 Scansione '+Math.round(s.scan/6*100)+'%')}}
  else if(st.t==='mine'){if(s.mine0==null)s.mine0=minedIn(state.system);if(minedIn(state.system)-s.mine0>=st.n*20)advance(state.system)}
 }catch(e){}},500);
 // punti sulla mappa del sistema: la Sede galattica e il passo corrente delle missioni misteriose
 if(typeof mapCareerPoints==='function'){const _mp=mapCareerPoints;mapCareerPoints=function(){const pts=_mp.apply(this,arguments)||[];try{
  if(state.mode==='system'&&state.system===SEAT){const R=sunRadiusFor(current());pts.push({key:'citadel',label:'🏛️ Sede galattica della Repubblica',pos:{x:0,y:-R*1.08},open:citadelMenu,color:'#ffd36a'})}
  const m=mysteryOf(state.system);if(m){const s=MS(state.system),st=m.steps[s.step];
   if(!s.done&&st){const pos=(st.t==='point'||st.t==='scan')?stepPos(m,st):{x:0,y:-sunRadiusFor(current())*1.6};pts.push({key:'myst',label:m.icon+' '+st.label,pos,open:()=>missionMenu(state.system),color:'#ff9ad0'})}}
 }catch(e){}return pts}}
 const selectPoint=selectCareerPoint;
 selectCareerPoint=function(point){
  if(state.mode==='system'&&state.system===SEAT&&!playerRules()){
   const radius=sunRadiusFor(current()),t=(state.playtime||0)/1000;
   const hit=guardShips(radius,t).find(g=>dist(g,point)<Math.max(14/state.zoom,g.carrier?24:12));
   if(hit){assault(true,hit);return true}
   if(dist(point,{x:0,y:0})<=radius){citadelMenu();return true}
  }
  return selectPoint.apply(this,arguments);
 };
 function recordSiege(b){
  const c=CIT(),record=c.readiness??={},lost=new Set(c.lost||[]);
  for(const u of b.enemies){
   record[u.seatId]={hull:Math.max(0,u.hull),shield:Math.max(0,u.shield)};
   if(u.seatId!=='station'&&u.hull<=0)lost.add(u.seatId);
  }
  c.guard=Math.max(0,c.guard-(lost.size-(c.lost?.length||0)));
  c.lost=[...lost];
 }
 const beforeSnapshot=snapshot;
 snapshot=function(){
  if(battle&&!battle.result&&(battle.kind==='seatGuard'||battle.kind==='megastation'))recordSiege(battle);
  return beforeSnapshot.apply(this,arguments);
 };
 // esito delle battaglie speciali
 const _fb=finishBattle;
 finishBattle=function(outcome){const b=battle&&!battle.result?battle:null;const r=_fb.apply(this,arguments);try{
  if(b&&(b.kind==='seatGuard'||b.kind==='megastation')){
   recordSiege(b);
   const c=CIT();
   if(b.kind==='megastation'&&outcome==='victory'){c.wins++;conquer()}
   else save(0,false);
  }
  if(b&&outcome==='victory'&&b.kind==='mystery'){const s=MS(b.mysterySi),m=mysteryOf(b.mysterySi);if(m&&m.steps[s.step]?.t==='battle')advance(b.mysterySi)}
 }catch(e){}return r};
 // ogni giorno: tributi al signore della galassia, guardia che si ricostituisce
 const _daily=daily;
 daily=function(){const r=_daily.apply(this,arguments);try{const C=CIT();
  if(playerRules()){let t=0;for(const c of civs){if(c.darkKey)continue;const v=Math.round(Math.min(400,(c.wealth||0)*.02));t+=v;c.wealth=Math.max(0,(c.wealth||0)-v)}state.credits+=t;C.lastTribute=t;
   try{if(state.republic){state.republic.leader.kind='player';state.republic.nextVote=state.playtime+1e13}}catch(e){}}
 }catch(e){}return r};
 mysteries();
 // dopo il caricamento di un salvataggio i sistemi vanno ritrasformati (nomi e stelle)
 if(typeof applySave==='function'){const _as=applySave;applySave=function(){const r=_as.apply(this,arguments);try{MYST=null;mysteries();citCache=null;checkDeparture()}catch(e){}return r}}
})();
