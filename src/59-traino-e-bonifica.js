/* ═══ v5.9.9 · Gancio da traino, guerra ibrida e bonifica ═══
   - Qualunque nave del sistema (o una nave abbandonata) si aggancia con un cavo lungo il doppio della tua nave.
     La velocità è la somma dei due motori, uno contro l'altro: un relitto o una nave senza carburante pesano soltanto,
     una nave che non vuole essere trainata spinge nel verso opposto.
   - Una nave in avaria portata alla stazione orbitale conta come soccorsa.
   - Una nave abbandonata trainata si può scagliare su un pianeta: le sue creature sbarcano. Se le difese reggono le
     respingono, altrimenti proliferano (guerra ibrida, con il sistema biologico del globo).
   - Un pianeta infetto mostra nel menu il pulsante «Bonifica»: con i mezzi giusti si ripulisce. */
(function(){
 const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
 const bio=()=>window.__bio||null;
 function ropeLen(){let k=1;try{k=shipClassScale(state.ships[0].type)}catch(e){}return 2*56*systemShipScale*k}
 function npcOf(T){try{syncTraffic()}catch(e){}return traffic[T.id]}
 function towName(T){if(T.kind==='calf')return T.calf.name;if(T.kind==='derelict'){const d=window.__derById&&window.__derById(T.id);return d?d.name:'relitto'}const n=npcOf(T);if(!n)return 'nave';let c=null;try{c=contactCaptain?.(n)}catch(e){}const nm=c&&typeof c==='object'?(c.name||c.ship||''):c;return (nm?nm+' · ':'')+(n.role||'nave')}
 // resistenza dei motori della nave trainata (0 = inerte, 1 = spinge con tutta la sua forza contro di te)
 function resistOf(T){
  if(T.kind!=='npc')return 0;
  const n=npcOf(T);if(!n)return 0;
  if(T.distress)return 0;
  if(n.role==='Pirata'||n.faction<0)return .65;
  return (state.rep?.[n.faction]||0)>30?.15:.4;
 }
 // v5.9.15 · forza dei motori: la nave agganciata contro la tua ammiraglia
 function npcEngine(n){const base={Militare:330,Pattuglia:350,Pirata:345,Mercantile:262,'Mercante errante':285}[n.role]||300;let tech=3;try{tech=civs[n.faction]?.techLevel??3}catch(e){}
  return Math.round(base*(n.carrier?.82:1)*(1+.06*(tech-3))*(.9+.2*((n.id*9301+49297)%233280)/233280))}
 function myEngine(){try{return shipSpeed(state.ships[0])}catch(e){return 300}}
 window.__towEngines=()=>{const T=state.tow;if(!T||T.kind!=='npc')return null;const n=npcOf(T);return n?{their:npcEngine(n),mine:myEngine()}:null};
 // prima di un salto (curvatura o iperspazio): se i motori della nave agganciata sono più forti si oppone
 window.__towBlocks=(what)=>{
  const T=state.tow;if(!T||T.kind!=='npc'||T.distress)return false;
  const n=npcOf(T);if(!n)return false;const their=npcEngine(n),mine=myEngine();if(their<=mine)return false;
  window.__towRelease(true);
  const armed=n.role==='Pirata'||n.role==='Militare'||n.role==='Pattuglia';
  if(!armed){toast('🪝 '+towName(T)+' spinge i motori al massimo ('+their+' contro '+mine+'): il cavo si spezza e fugge');return true}
  toast('⚠️ '+towName(T)+' oppone i motori ('+their+' contro '+mine+'): il cavo si spezza e ti attacca!');
  try{log('🪝 La nave agganciata ha spezzato il cavo e ha attaccato')}catch(e){}
  setTimeout(()=>{try{if(typeof battle!=='undefined'&&battle&&!battle.result)return;const pirate=n.role==='Pirata';
   deployBattle({kind:pirate?'pirate':'contact',id:n.id,enemy:n.faction,shipRole:n.role,npcSeed:n.id,
    name:n.role+' #'+(n.id+1)+' · '+(pirate?'Fuorilegge':civs[n.faction].name),color:pirate?'#f4927b':civs[n.faction].color,
    count:n.carrier?3:1,hull:Math.max(15,n.carrier?Math.round(n.hp*.55):n.hp),carrier:!!n.carrier,carrierLevel:n.carrier?Math.min(4,civs[n.faction]?.techLevel>>1||1):0,
    shield:21,power:16,reward:n.loot})}catch(e){}},400);
  return true;
 };
 if(typeof jump==='function'){const _jump=jump;jump=function(id){
  const from=state.system;
  if(id!==from&&state.tow&&window.__towBlocks('jump'))return;
  const result=_jump.apply(this,arguments);
  if(state.system!==from&&state.tow?.kind==='calf')stepTow();
  return result;
 }}
 window.__towFactor=()=>{const T=state.tow;if(!T||T.sys!==state.system)return 1;const mass=T.kind==='calf'?.86:T.kind==='derelict'?.62:.72;return clamp((1-resistOf(T))*mass,.18,1)};
 /* ── aggancio ── */
 window.__towHook=(kind,id)=>{
  if(state.tow){toast('Il gancio sta già trainando qualcosa');return}
  if(state.mode!=='system'){toast('Il gancio funziona solo nel sistema');return}
  if(typeof battle!=='undefined'&&battle&&!battle.result){toast('Non durante una battaglia');return}
  let pos=null,distress=null;
  if(kind==='derelict'){pos=window.__derPos&&window.__derPos(id)}
  else{const n=traffic[+id];if(!n||!visibleTraffic(n)){toast('Contatto perso');return}pos=npcPosition(n);distress=typeof distressRequest==='function'?distressRequest(n):null;
   if(!distress){const fac=n.faction;if(fac>=0){state.rep[fac]=(state.rep[fac]||0)-4;try{log('🪝 Rimorchio forzato di una nave di '+civs[fac].name+' · relazioni −4')}catch(e){}}}}
  if(!pos)return;
  if(Math.hypot(pos.x-state.x,pos.y-state.y)>340){toast('Avvicinati: il cavo arriva a '+Math.round(ropeLen())+' di distanza');return}
  try{if(state.docked&&typeof undock==='function')undock()}catch(e){}
  state.tow={kind,id:kind==='derelict'?id:+id,sys:state.system,pos:{x:pos.x,y:pos.y},distress:!!distress,since:state.day};
  try{close()}catch(e){}
  toast('🪝 Gancio agganciato · '+(kind==='derelict'?'traini il relitto':distress?'traini la nave in avaria verso la stazione':'traini la nave (i suoi motori ti contrastano)'));
  hud();
 };
 window.__towCalf=(calf,pos)=>{
  if(state.tow||state.mode!=='system'||battle&&!battle.result||Math.hypot(pos.x-state.x,pos.y-state.y)>340)return false;
  if(state.docked)undock();
  state.tow={kind:'calf',id:calf.id,calf,sys:state.system,pos:{x:pos.x,y:pos.y},since:state.day};
  hud();return true;
 };
 window.__towRelease=(silent)=>{const T=state.tow;if(!T)return;
  if(T.kind==='derelict'&&T.pos){state.derelictPos??={};state.derelictPos[T.id]={si:T.sys,x:T.pos.x,y:T.pos.y}}
  if(T.kind==='calf')window.__releaseLeviathanCalf?.(T);
  state.tow=null;if(!silent)toast('🪝 Cavo sganciato');hud();try{save(0,false)}catch(e){}};
 /* ── fisica del cavo: rigido quando è teso, lasco quando ti avvicini ── */
 let lastT=0;
 function stepTow(){
  const T=state.tow;if(!T)return;
  if(T.sys!==state.system){ // v5.9.15: salto in un altro sistema: la nave agganciata viene con te
   T.sys=state.system;const L0=ropeLen()*.9,h=(state.heading||0)+Math.PI/2;T.pos={x:state.x+Math.cos(h)*L0,y:state.y+Math.sin(h)*L0};
   toast('🪝 '+towName(T)+' ti ha seguito nel salto');try{save(0,false)}catch(e){}}
  const L=ropeLen(),dx=T.pos.x-state.x,dy=T.pos.y-state.y,d=Math.hypot(dx,dy)||1;
  if(d>L){T.pos.x=state.x+dx/d*L;T.pos.y=state.y+dy/d*L}
  T.ang=Math.atan2(state.y-T.pos.y,state.x-T.pos.x);
  // consegna alla stazione orbitale
  if(T.kind==='npc'){try{const st=stationPos();if(Math.hypot(T.pos.x-st.x,T.pos.y-st.y)<240)deliver(T)}catch(e){}}
 }
 function deliver(T){
  const n=npcOf(T);state.tow=null;hud();
  if(!n){toast('Consegna completata');return}
  n.hidden=true; // attracca alla stazione
  if(T.distress){try{expansion().relief[distressKey(n)]=true;secretProgress&&secretProgress('aid')}catch(e){}
   let gain='';try{gain=gratitudeForAid(n.faction,12)}catch(e){}
   (state.helpedPeople??=[]).push({name:(typeof contactCaptain==='function'?contactCaptain(n):'Capitano'),species:n.faction>=0?civs[n.faction]?.speciesId:0,seed:n.id*977+state.day,role:'Capitano soccorso',day:state.day});
   toast('🤝 Nave in avaria rimorchiata alla stazione · risulta soccorsa · '+gain);try{log('🪝 Hai rimorchiato alla stazione una nave senza carburante')}catch(e){}}
  else toast('🪝 La nave è stata consegnata alla stazione orbitale');
  try{save(0,false);updateUI()}catch(e){}
 }
 /* ── trainare un relitto sopra un pianeta e scagliarlo ── */
 function nearPlanet(){
  const T=state.tow;if(!T||T.kind!=='derelict')return null;let best=null,bd=1e9;
  try{const sys=current();activePlanets(sys).forEach(p=>{const q=planetPos(p),r=p.size*systemPlanetScale,d=Math.hypot(q.x-T.pos.x,q.y-T.pos.y)-r;if(d<520&&d<bd){bd=d;best={p,pi:sys.planets.indexOf(p),q,r}}})}catch(e){}
  return best;
 }
 let hurl=null;
 window.__towHurl=()=>{
  const T=state.tow,P=nearPlanet();if(!T||!P)return;
  const key=state.system+':'+P.pi,B=bio();
  if(state.owned.includes(key)){toast('Non puoi scagliarla su un tuo pianeta');return}
  if(B&&B.record(key)){toast('Il pianeta è già infestato');return}
  if(P.p.owner>=0&&P.p.population>0&&typeof authorizeHostility==='function'&&!authorizeHostility(P.p.owner,null,'Scagliare la nave infestata su '+P.p.name+'?'))return;
  const d=window.__derById(T.id);
  hurl={d,from:{x:T.pos.x,y:T.pos.y},P,key,t0:performance.now()};
  state.tow=null;state.derelictGone??={};state.derelictGone[d.id]=state.day;hud();
  toast('☄️ Cavo sganciato in corsa: la '+d.name+' precipita su '+P.p.name);
 };
 function impact(H){
  const B=bio(),p=H.P.p,seed=(H.d.seed>>>0),[si,pi]=H.key.split(':').map(Number);
  const strain={id:'der'+seed,name:'Creature della '+H.d.name,kind:'invasive',spread:4+seed%4,lethal:4+(seed>>>4)%4,resist:3+(seed>>>8)%4,climate:-1,color:'#9a3cff',horde:true,
   creature:B?B.mkCreature(seed,3,'Orrore della '+H.d.name):null,origin:'derelict'};
  // difese: colonie e popolazione armate riescono a respingere lo sbarco?
  const civ=p.owner>=0?civs[p.owner]:null,def=(civ?20+civ.science*.6+(civ.fleetStrength||0)*.05:0)+Math.min(40,(p.population||0)*.02)+Math.random()*25,att=55+strain.lethal*5+strain.spread*3;
  if(civ){state.rep[p.owner]=(state.rep[p.owner]||0)-18;try{log('☣ Guerra ibrida: hai scagliato la '+H.d.name+' su '+p.name+' ('+civ.name+') · relazioni −18')}catch(e){}}
  if(def>att){toast('🛡️ Le difese di '+p.name+' respingono le creature della '+H.d.name);try{log('🛡️ '+p.name+' ha respinto lo sbarco delle creature')}catch(e){}save(0,false);return}
  if(!B){toast('☣ Le creature sbarcano su '+p.name);return}
  const rt=B.start(H.key,strain,'player'),plan=B.cityPlan(si,pi),city=plan.cities[0];
  const cell=city?B.cellOf(city.v):{i:10,j:20};B.seed(rt.inf,cell.i,cell.j,190,2);B.encode(rt);
  toast('☣ Le creature della '+H.d.name+' proliferano su '+p.name+'!');try{log('☣ Le creature si diffondono su '+p.name)}catch(e){}
  try{save(0,false);updateUI()}catch(e){}
 }
 /* ── disegno: cavo, gancio, relitto in volo verso il pianeta ── */
 const _draw=draw;
 draw=function(){
  try{if(state.mode==='system'&&!(battle&&!battle.result))stepTow()}catch(e){}
  _draw.apply(this,arguments);
  try{
   if(state.mode!=='system'||battle&&!battle.result)return;
   const cam=systemCameraCenter(),z=state.zoom,S=(x,y)=>[(x-cam.x)*z+W/2,(y-cam.y)*z+H/2];
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   const T=state.tow;
   if(T&&T.sys===state.system){
    const [ax,ay]=S(state.x,state.y),[bx,by]=S(T.pos.x,T.pos.y),L=ropeLen(),d=Math.hypot(T.pos.x-state.x,T.pos.y-state.y),slack=Math.max(0,L-d)/L;
    const mx=(ax+bx)/2,my=(ay+by)/2+slack*L*z*.45+3;
    ctx.strokeStyle='rgba(30,30,34,.9)';ctx.lineWidth=Math.max(2,2.6*z);ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mx,my,bx,by);ctx.stroke();
    ctx.strokeStyle='rgba(210,200,170,.85)';ctx.lineWidth=Math.max(1,1.2*z);ctx.setLineDash([3*z,2*z]);ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mx,my,bx,by);ctx.stroke();ctx.setLineDash([]);
    // gancio
    ctx.save();ctx.translate(bx,by);ctx.rotate(T.ang||0);ctx.strokeStyle='#c9c2b0';ctx.lineWidth=Math.max(1.5,2*z);ctx.beginPath();ctx.arc(0,0,4*Math.max(1,z),Math.PI*.3,Math.PI*1.7);ctx.stroke();ctx.restore();
    if(T.kind==='calf')window.__paintTowedCalf?.(T,bx,by,z);
    if(T.kind==='npc'){const n=npcOf(T);if(n){ctx.save();ctx.translate(bx,by);ctx.rotate((T.ang||0)+Math.PI/2+Math.PI);try{const sp=npcSprite(n.faction,n.color,n.role,n.id),sc=Math.max(.4,z);ctx.imageSmoothingEnabled=false;ctx.drawImage(sp,-13*sc,-15*sc,26*sc,30*sc)}catch(e){}ctx.restore()}}
   }
   if(hurl){const H=hurl,k=Math.min(1,(performance.now()-H.t0)/1800),e=k*k*k,q=H.P.q,dx=q.x-H.from.x,dy=q.y-H.from.y,dl=Math.hypot(dx,dy)||1,tx=q.x-dx/dl*H.P.r,ty=q.y-dy/dl*H.P.r;
    const x=H.from.x+(tx-H.from.x)*e,y=H.from.y+(ty-H.from.y)*e,[sx,sy]=S(x,y);
    if(k<1){const sp=window.__derSprite(H.d),sc=Math.max(.35,z)*1.25*(1-.4*e);ctx.save();ctx.translate(sx,sy);ctx.rotate(performance.now()/300);ctx.drawImage(sp.cv,-sp.W/2*sc,-sp.H/2*sc,sp.W*sc,sp.H*sc);ctx.restore();
     ctx.strokeStyle='rgba(255,140,80,'+(.5*e).toFixed(2)+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx,sy);const [fx,fy]=S(H.from.x,H.from.y);ctx.lineTo(sx+(fx-sx)*.2,sy+(fy-sy)*.2);ctx.stroke()}
    else{const kk=(performance.now()-H.t0-1800)/1600;if(!H.done){H.done=true;impact(H)}
     if(kk<1){const R=(10+kk*60)*Math.max(.5,z);const g=ctx.createRadialGradient(sx,sy,0,sx,sy,R);g.addColorStop(0,'rgba(255,240,200,'+(1-kk).toFixed(2)+')');g.addColorStop(.4,'rgba(190,80,255,'+(.7*(1-kk)).toFixed(2)+')');g.addColorStop(1,'rgba(80,0,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,R,0,TAU);ctx.fill()}else hurl=null}}
   ctx.restore();
  }catch(e){}
 };
 /* ── barra del traino ── */
 const bar=document.createElement('div');bar.id='towBar';
 bar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 250px);z-index:26;display:none;gap:6px;align-items:center;background:rgba(8,16,30,.85);border:2px solid #6a5a3a;border-radius:10px;padding:5px 8px;color:#f0e4c8;font:11px monospace;max-width:92vw;flex-wrap:wrap;justify-content:center';
 document.body.appendChild(bar);
 function hud(){
  const T=state.tow;if(!T||T.sys!==state.system||state.mode!=='system'||battle&&!battle.result){bar.style.display='none';return}
  const P=nearPlanet(),f=Math.round(window.__towFactor()*100);
  const key='h'+(T.kind)+T.id+':'+f+':'+(P?P.pi:'')+':'+(T.kind==='npc'&&T.distress);if(bar.dataset.k===key&&bar.style.display==='flex')return;bar.dataset.k=key;
  bar.innerHTML='<span>🪝 '+towName(T)+' · velocità '+f+'%'+(T.kind==='npc'?(T.distress?' · portala alla stazione orbitale':(()=>{const e=window.__towEngines();return e?' · motori '+e.mine+' contro '+e.their+(e.their>e.mine?' ⚠️ nei salti si libera':' · viene con te nei salti'):''})()):' · viene con te nei salti')+'</span>'+
   (P?'<button type="button" onclick="__towHurl()" style="all:unset;cursor:pointer;background:#5a1e2a;border:1px solid #ff8a70;border-radius:8px;padding:4px 8px">☄️ Scaglia su '+P.p.name+'</button>':'')+
   '<button type="button" onclick="__towRelease()" style="all:unset;cursor:pointer;background:#1e2c44;border:1px solid #7fa8d0;border-radius:8px;padding:4px 8px">Sgancia</button>';
  if(T.kind==='calf'){
   const button=document.createElement('button');button.type='button';button.textContent='Rifugio dei pirati';
   button.onclick=()=>window.__calfDeliveryRoute?.();bar.appendChild(button);
  }
  bar.style.display='flex';
 }
 setInterval(()=>{try{hud()}catch(e){}},400);
 /* ── aggancio di una nave dal suo menu ── */
 const _npc=npcMenu;
 npcMenu=function(id){
  const r=_npc.apply(this,arguments);
  try{
   const n=traffic[id];if(!n||!visibleTraffic(n)||n.border||state.mode!=='system')return r;
   const q=npcPosition(n),d=Math.hypot(q.x-state.x,q.y-state.y);
   const towing=state.tow&&state.tow.kind==='npc'&&state.tow.id===id,ds=typeof distressRequest==='function'?distressRequest(n):null;
   const html='<div class="actions" style="margin-top:6px">'+(towing?'<button onclick="__towRelease()">🪝 Sgancia il cavo</button>':
    d<340&&!state.tow?'<button onclick="__towHook(\'npc\','+id+')">🪝 Aggancia col cavo'+(ds&&ds.good===3?' (è senza carburante: trainala alla stazione)':'')+'</button>':'')+'</div>';
   if(html.length>60)panel.insertAdjacentHTML('beforeend',html);
  }catch(e){}
  return r;
 };
 // la nave trainata segue il cavo invece della sua rotta
 const _pos=npcPosition;
 npcPosition=function(n){const T=state.tow;if(T&&T.kind==='npc'&&traffic[T.id]===n&&T.sys===state.system)return {x:T.pos.x,y:T.pos.y};return _pos.apply(this,arguments)};
 const _stc=systemTrafficContacts;
 systemTrafficContacts=function(){const list=_stc.apply(this,arguments),T=state.tow;
  if(T&&T.kind==='npc'&&T.sys===state.system){const n=traffic[T.id];return list.filter(c=>c.n!==n)} // disegnata dal cavo
  return list};
 const _ut=updateTraffic;
 updateTraffic=function(dt){const T=state.tow,n=T&&T.kind==='npc'?traffic[T.id]:null,pr=n?n.progress:null;const r=_ut.apply(this,arguments);if(n&&traffic[T.id]===n)n.progress=pr;return r};

 /* ═════════ bonifica dei pianeti infetti ═════════ */
 function hasMeans(){
  try{if(state.ships.some(s=>moduleLevel(s,'biology')>0))return 'laboratorio biologico'}catch(e){}
  try{if((state.army||[]).some(n=>n>0))return 'truppe di terra'}catch(e){}
  return '';
 }
 const cleanCost=rec=>1200+Math.round((rec.cover||0)*6000);
 const _loc=showLocation;
 showLocation=function(loc){
  const r=_loc.apply(this,arguments);
  try{
   const B=bio();if(!B||!loc||loc.kind!=='planet'||!loc.p)return r;
   const pi=current().planets.indexOf(loc.p),key=state.system+':'+pi,rec=B.record(key);if(!rec)return r;
   const lost=(loc.p.population||0)<=0,means=hasMeans(),cost=cleanCost(rec);
   panel.insertAdjacentHTML('beforeend','<div class="card" style="border-color:#9a3cff"><b>☣ '+(lost?'Pianeta abbandonato per un’infezione':'Infezione in corso')+'</b><small>'+rec.strain.name+' · diffusione '+Math.round((rec.cover||0)*100)+'%'+(rec.killed?' · vittime '+rec.killed:'')+'</small>'+
    '<div class="actions"><button onclick="__cleanse(\''+key+'\')">🧪 Bonifica · '+cost+' cr</button></div><small class="muted">'+(means?'Mezzi disponibili: '+means:'Serve un laboratorio biologico a bordo o delle truppe di terra')+'</small></div>');
  }catch(e){}
  return r;
 };
 window.__cleanse=key=>{
  const B=bio(),rec=B&&B.record(key);if(!rec)return;
  const means=hasMeans();if(!means){toast('🧪 Per bonificare serve un laboratorio biologico a bordo o delle truppe di terra');return}
  const cost=cleanCost(rec);if(state.credits<cost){toast('Servono '+cost+' cr');return}
  state.credits-=cost;const [si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];
  B.end(key,'Pianeta bonificato');
  if(p&&p.owner>=0&&!state.owned.includes(key)){try{improvePlayerStanding(p.owner,10)}catch(e){}}
  toast('🧪 '+(p?p.name:'Pianeta')+' bonificato con '+means+((p&&(p.population||0)<=0)?' · ora è di nuovo abitabile':''));
  try{log('🧪 Bonifica completata su '+(p?p.name:key));save(0,false);updateUI();close()}catch(e){}
 };
})();
