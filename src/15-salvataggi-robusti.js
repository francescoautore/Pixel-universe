
/* Pixel Universe · salvataggi robusti, stazioni orbitali realistiche, SOS e pattuglie di guardia. */
(function(){
'use strict';
// I pulsanti aggiunti dopo l'apertura di un menu ricevono comunque il loro comando.
const bindMenu=()=>{for(const b of panel.querySelectorAll('button[data-menu-action]'))if(!b.onclick){const f=panelCallbacks.get(b.dataset.menuAction);if(f)b.onclick=f}};
new MutationObserver(bindMenu).observe(panel,{childList:true,subtree:true});
window.bindMenuButtons=bindMenu;
const esc3=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ═════════ 1. Salvataggi: spazio pieno ═════════ */
// I vecchi salvataggi (prima della divisione per modalità) restavano in memoria accanto alle copie nuove
// e riempivano lo spazio del browser. Dopo la migrazione vengono eliminati.
const LEGACY=['pixelUniverse01',...Array.from({length:6},(_,i)=>'pixelUniverseSlot'+(i+1))];
function purgeLegacy(){let n=0;if(!localStorage.getItem('pu_migrated'))return 0;for(const k of LEGACY)if(localStorage.getItem(k)!==null){localStorage.removeItem(k);n++}return n}
try{purgeLegacy()}catch(e){}
const isQuota=e=>e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014||/quota|exceed/i.test(String(e.message)));
const _save=save;
save=function(slot=0,notify=true){
 let ok=false;
 try{ok=_save(slot,false)}catch(e){ok=false}
 if(!ok){
  try{purgeLegacy();ok=_save(slot,false)}catch(e){ok=false}
 }
 if(!ok&&isQuotaText(lastSaveError)){
  // Ultima risorsa: libera i salvataggi automatici delle ALTRE modalità solo se esiste anche una copia in uno slot.
  try{
   const mode=currentSaveMode();
   for(const m of ['sandbox','piega','foresta']){if(m===mode)continue;
    const hasSlot=[1,2,3,4].some(i=>localStorage.getItem('pu_'+m+'_slot'+i));
    if(hasSlot&&localStorage.getItem('pu_auto_'+m)){localStorage.removeItem('pu_auto_'+m)}}
   ok=_save(slot,false);
  }catch(e){ok=false}
 }
 if(notify){
  if(ok)toast(slot?'💾 Salvato nello slot '+slot:'💾 Partita salvata');
  else toast(isQuotaText(lastSaveError)?'Memoria piena: elimina uno slot (🗑) o esporta la partita':'Salvataggio non riuscito: '+lastSaveError.slice(0,60));
 }
 return ok;
};
function isQuotaText(t){return /quota|exceed|QuotaExceeded/i.test(String(t||''))}
function usedKB(){let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(k?.length||0)+(localStorage.getItem(k)?.length||0)}return Math.round(n*2/1024)}
// Pulsante 🗑 per ogni slot pieno e spazio occupato.
const _showSaves=showSaves;
showSaves=function(){
 _showSaves();
 try{
  for(const card of panel.querySelectorAll('.save-card')){
   const label=card.querySelector('b')?.textContent||'',desc=card.querySelector('small')?.textContent||'';
   if(/Vuoto/.test(desc))continue;
   const sec=card.style.borderLeft||'';const mode=/99, 224, 180|63e0b4/i.test(sec)?'sandbox':/255, 215, 119|ffd777/i.test(sec)?'piega':'foresta';
   const slot=(label.match(/Slot (\d)/)||[])[1];
   const key=slot?'pu_'+mode+'_slot'+slot:'pu_auto_'+mode;
   const b=document.createElement('button');b.type='button';b.textContent='🗑';b.title='Elimina';
   b.onclick=()=>{if(!confirm('Eliminare questo salvataggio?'))return;localStorage.removeItem(key);showSaves()};
   card.querySelector('.trade-actions')?.appendChild(b);
  }
  const p=document.createElement('p');p.className='muted';p.textContent='Memoria usata: circa '+usedKB()+' KB (il browser ne concede di solito 5000).';
  panel.querySelector('h2')?.after(p);
 }catch(e){}
};

/* ═════════ 2. Stazione orbitale realistica (3 volte più grande) ═════════ */
// Stazione orbitale in 3D: toro abitato, mozzo, raggi e pannelli solari, ruota su se stessa ed è illuminata dalla stella.
const station3D=(()=>{
 const faces=[],R=104,TR=15,SEG=40,SIDES=10;
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]};
 const add=(v,col,ref,opt={})=>{
  let n=norm(cross(sub(v[1],v[0]),sub(v[2],v[0])));
  const c=v.reduce((m,p)=>[m[0]+p[0]/v.length,m[1]+p[1]/v.length,m[2]+p[2]/v.length],[0,0,0]);
  if(ref&&n[0]*(c[0]-ref[0])+n[1]*(c[1]-ref[1])+n[2]*(c[2]-ref[2])<0)n=[-n[0],-n[1],-n[2]];
  faces.push({v,n,col,...opt});
 };
 const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 // anello abitato (toro), asse verticale Y (verso il basso positivo)
 const tp=(i,j)=>{const u=i/SEG*Math.PI*2,v=j/SIDES*Math.PI*2,rr=R+TR*Math.cos(v);return [rr*Math.cos(u),TR*Math.sin(v),rr*Math.sin(u)]};
 for(let i=0;i<SEG;i++)for(let j=0;j<SIDES;j++){
  const u=(i+.5)/SEG*Math.PI*2,ref=[R*Math.cos(u),0,R*Math.sin(u)];
  const win=(j===0||j===SIDES-1)&&i%5!==4,lit=win&&rnd(i*7+j)>.18;
  const shade=i%2?[150,160,172]:[160,170,182];
  add([tp(i,j),tp(i+1,j),tp(i+1,j+1),tp(i,j+1)],j===SIDES/2||j===SIDES/2-1?[98,108,122]:shade,ref,win?{win:lit?[255,216,140]:[90,110,130]}:{});
 }
 // cilindro generico lungo Y
 const cyl=(r,y0,y1,n,col,band)=>{
  for(let i=0;i<n;i++){
   const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,p=(a,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
   add([p(a0,y0),p(a1,y0),p(a1,y1),p(a0,y1)],band&&i%2?band:col,[0,(y0+y1)/2,0]);
  }
  for(const y of [y0,y1]){const cap=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;cap.push([r*Math.cos(a),y,r*Math.sin(a)])}add(cap,col,[0,(y0+y1)/2,0])}
 };
 // mozzo centrale a sezioni
 cyl(22,-62,-30,16,[178,186,194],[160,168,178]);
 cyl(26,-30,30,16,[190,196,202],[170,178,186]);
 cyl(22,30,62,16,[166,174,184],[150,158,168]);
 cyl(9,62,84,10,[160,168,176]);           // modulo di attracco
 cyl(5,-62,-104,8,[190,196,202]);         // albero dei pannelli
 cyl(3,-104,-128,6,[230,234,238]);        // antenna
 // scatola generica
 const box=(x0,x1,y0,y1,z0,z1,col,rot=0)=>{
  const c=Math.cos(rot),sn=Math.sin(rot),P=(x,y,z)=>[x*c-z*sn,y,x*sn+z*c],ref=P((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const V=[P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0),P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)];
  for(const f of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]])add(f.map(k=>V[k]),col,ref);
 };
 // raggi verso l’anello + moduli lungo il toro
 for(let k=0;k<4;k++){
  const rot=k*Math.PI/2+Math.PI/4;
  box(24,R-TR+3,-4,4,-4,4,[150,160,170],rot);
  box(R-6,R+6,-TR-8,-TR+2,-9,9,[214,206,180],rot); // moduli sul dorso dell’anello
 }
 // pannelli solari (bifacciali) in cima all’albero, suddivisi in celle
 const panels=[];
 for(const side of [-1,1]){
  box(side*6,side*150,-95,-91,-2,2,[170,176,184]);
  for(let c=0;c<6;c++)for(const zr of [[-28,-3],[3,28]]){
   const x0=side*(14+c*22.5),x1=side*(14+(c+1)*22.5-2);
   panels.push(faces.length);
   add([[x0,-93,zr[0]],[x1,-93,zr[0]],[x1,-93,zr[1]],[x0,-93,zr[1]]],[34,74,158],null,{twoSided:true,panel:true});
  }
 }
 // radiatori sotto l’anello
 for(const side of [-1,1]){
  add([[side*30,40,-3],[side*30,40,3],[side*78,52,3],[side*78,52,-3]],[232,236,240],null,{twoSided:true});
 }
 const navLights=[[-150,-93,0,'#ff4a3a'],[150,-93,0,'#3aff7a'],[0,-128,0,'#ffffff']];
 const W=360,H=310,cx=W/2,cy=H/2+34,tilt=.42;
 let canvas=null,lastKey='';
 function render(rot,lightAngle,blink){
  const key=Math.round(rot*600)+'|'+Math.round(lightAngle*24)+'|'+blink;
  if(canvas&&key===lastKey)return canvas;
  lastKey=key;
  if(!canvas){canvas=document.createElement('canvas');canvas.width=W;canvas.height=H}
  const c=canvas.getContext('2d');c.clearRect(0,0,W,H);
  const cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt);
  const T=p=>{const x=p[0]*cr-p[2]*sr,z1=p[0]*sr+p[2]*cr;return [x,p[1]*ct-z1*st,p[1]*st+z1*ct]};
  const TN=n=>{const x=n[0]*cr-n[2]*sr,z1=n[0]*sr+n[2]*cr;return [x,n[1]*ct-z1*st,n[1]*st+z1*ct]};
  const L=norm([Math.cos(lightAngle)*.78,Math.sin(lightAngle)*.78,-.5]),Hv=norm([L[0],L[1],L[2]-1]);
  const list=[];
  for(const f of faces){
   let n=TN(f.n);
   if(n[2]>0){if(!f.twoSided)continue;n=[-n[0],-n[1],-n[2]]}
   const pts=f.v.map(T);let depth=0;for(const q of pts)depth+=q[2];
   list.push({f,n,pts,depth:depth/pts.length});
  }
  list.sort((a,b)=>b.depth-a.depth);
  for(const {f,n,pts} of list){
   const dif=Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]);
   const spec=Math.pow(Math.max(0,n[0]*Hv[0]+n[1]*Hv[1]+n[2]*Hv[2]),f.panel?18:30)*(f.panel?210:90);
   const amb=f.panel?.32:.18;
   const col=f.col.map(v=>Math.min(255,v*(amb+.95*dif)+spec));
   const fill='rgb('+(col[0]|0)+','+(col[1]|0)+','+(col[2]|0)+')';
   c.fillStyle=fill;c.strokeStyle=f.panel?'rgba(8,16,34,.9)':fill;c.lineWidth=f.panel?1.1:.7;
   c.beginPath();c.moveTo(cx+pts[0][0],cy+pts[0][1]);for(let k=1;k<pts.length;k++)c.lineTo(cx+pts[k][0],cy+pts[k][1]);c.closePath();c.fill();c.stroke();
   if(f.win){
    // fila di oblò: striscia luminosa sottile al centro della sezione, accesa anche sul lato in ombra
    const m0=[(pts[0][0]+pts[3][0])/2,(pts[0][1]+pts[3][1])/2],m1=[(pts[1][0]+pts[2][0])/2,(pts[1][1]+pts[2][1])/2];
    const lit=f.win[0]>200,w=f.win.map(v=>Math.min(255,v*(lit?.85+.2*dif:.4+.6*dif)));
    c.strokeStyle='rgb('+(w[0]|0)+','+(w[1]|0)+','+(w[2]|0)+')';c.lineWidth=1.8;
    c.beginPath();c.moveTo(cx+m0[0]+(m1[0]-m0[0])*.2,cy+m0[1]+(m1[1]-m0[1])*.2);c.lineTo(cx+m0[0]+(m1[0]-m0[0])*.8,cy+m0[1]+(m1[1]-m0[1])*.8);c.stroke();
   }
  }
  // luci di navigazione
  for(const [x,y,z,color] of navLights){
   const q=T([x,y,z]),on=color==='#ffffff'?blink%4===0:blink%2===0;
   c.fillStyle=on?color:'rgba(80,40,40,.5)';c.beginPath();c.arc(cx+q[0],cy+q[1],on?3.2:2,0,7);c.fill();
   if(on){c.fillStyle=color+'44';c.beginPath();c.arc(cx+q[0],cy+q[1],8,0,7);c.fill()}
  }
  return canvas;
 }
 return {render};
})();
// Compatibilità: fotogramma statico (k su 120 per giro completo).
function stationFrame(k,lightAngle=-2.3){return station3D.render(k/120*Math.PI*2,lightAngle,Math.floor(k/3))}
paintOrbital=function(context,x,y,r,frame,lightAngle=-2.3){
 const sprite=stationFrame(frame%120,lightAngle),width=r*2.6,height=width*sprite.height/sprite.width;
 const prev=context.imageSmoothingEnabled;context.imageSmoothingEnabled=true;
 context.drawImage(sprite,x-width/2,y-height/2,width,height);
 context.imageSmoothingEnabled=prev;
};

/* ═════════ 3. SOS e Dividi flotta ═════════ */
const isWarship=sh=>sh&&shipTypes[sh.type]&&['Militare','Portaerei'].includes(shipTypes[sh.type].family)&&sh.type!==planetWeaponType&&!sh.escortLease;
function sosCandidates(){
 const here=current();
 return state.ships.map((sh,i)=>({sh,i})).filter(({sh,i})=>i>0&&isWarship(sh)&&sh.role!=='Scorta'&&!sh.sosPrev&&shipCanJump(sh))
  .sort((a,b)=>dist(systems[a.sh.home??state.system]||here,here)-dist(systems[b.sh.home??state.system]||here,here)).slice(0,8);
}
let sosRun=null;
function sos(){
 if(sosRun){toast('🆘 Rinforzi già in arrivo');return}
 const list=sosCandidates();
 if(!list.length){toast('🆘 Nessuna nave da guerra disponibile: costruiscine al cantiere o richiamale dalle missioni');return}
 const sys=state.system;
 const warp=list.map(x=>moduleLevel(x.sh,'warp')>0),dur=warp.every(Boolean)?2600:5000;
 sosRun={t0:performance.now(),dur,warp,ships:list.map(x=>x.sh),sys,angles:list.map((_,k)=>k/list.length*Math.PI*2+Math.random()*.5)};
 toast('🆘 SOS lanciato: '+list.length+' navi da guerra in arrivo '+(dur<5000?'via wormhole tra '+(dur/1000).toFixed(1)+' secondi':'tra 5 secondi'));
 if(typeof playSfx==='function')playSfx('alarm');
 log('🆘 SOS da '+current().name+': '+list.map(x=>x.sh.name).join(', '));
 updateSosUI();
 setTimeout(()=>{
  const run=sosRun;sosRun=null;
  if(!run)return;
  const joined=[];
  for(const sh of run.ships){
   if(!state.ships.includes(sh))continue;
   sh.sosPrev={role:sh.role,home:sh.home,destination:sh.destination,progress:sh.progress,escortFor:sh.escortFor,guard:sh.guard,tradeScope:sh.tradeScope};
   sh.role='Scorta';sh.home=state.system;sh.destination=state.system;sh.progress=0;delete sh.escortFor;
   joined.push(sh);
  }
  if(battle&&!battle.result)reinforceBattle(joined);
  if(typeof syncCargoCapacity==='function')syncCargoCapacity();
  if(typeof playSfx==='function')playSfx('jump');
  toast('🆘 '+joined.length+' navi si sono unite alla tua flotta · premi «Sciogli flotta» per rimandarle ai loro incarichi');
  log('🆘 Flotta riunita: '+joined.map(s=>s.name).join(', '));
  save(0,false);updateSosUI();
 },sosRun.dur);
}
function reinforceBattle(ships){
 try{
  const b=battle,seed=hash(state.day*77+ships.length*13+Math.floor(b.time*10));
  const specs=ships.map((ship,i)=>{
   const profile=crewCombatProfile(ship),power=Math.round(shipPower(ship)*profile.power);
   return {name:ship.name,deckShip:ship,badge:ownShipBadge(ship),shipUid:ship.uid,captainName:ship.crew?.members?.[0]?.name||ship.name,
    accuracy:profile.accuracy,leaderUid:profile.leaderUid,coordination:profile.coordination,
    hull:Math.round((58+shipPower(ship)*.65)*(isCarrierType(ship.type)?2.2:1)),shield:Math.round((19+profile.shield)*(1+bonus('Scudi')))+shipShields(ship),
    power,agility:Math.max(.55,Math.min(1.5,shipSpeed(ship)/328*profile.agility)),torpedoes:true,sprite:spriteForShip(ship,state.ships.indexOf(ship)),
    ...combatClassFrame(shipClassScale(ship.type),isCarrierType(ship.type),isCarrierType(ship.type)?carrierFighters(ship):0,shipTypes[ship.type].tier||0),
    missiles:missileLoadout(ship).map(({id,spec,count},k)=>({...spec,id,count,ready:1+k*.5}))};
  });
  const units=combatSquad(specs,false,seed);
  b.allies.push(...units);b.units.push(...units);b.friendlyTargets.push(...units);
  combatLog(b,'🆘 Rinforzi: '+units.length+' navi entrano in battaglia');
 }catch(e){console.error(e)}
}
function splitFleet(){
 const list=state.ships.filter(sh=>sh.sosPrev);
 if(!list.length){toast('Nessuna nave da dividere');return}
 if(battle&&!battle.result){toast('Non puoi sciogliere la flotta durante una battaglia');return}
 for(const sh of list){
  const p=sh.sosPrev;delete sh.sosPrev;
  sh.role=p.role;sh.home=p.home??state.system;sh.destination=p.destination??sh.home;sh.progress=p.progress||0;
  if(p.escortFor)sh.escortFor=p.escortFor;if(p.guard)sh.guard=p.guard;if(p.tradeScope)sh.tradeScope=p.tradeScope;
  if(sh.guard){sh.home=sh.guard.system;sh.destination=sh.guard.system}
 }
 if(typeof syncCargoCapacity==='function')syncCargoCapacity();
 toast('✂️ Flotta sciolta: '+list.length+' navi tornano ai loro incarichi');log('✂️ Flotta sciolta: '+list.map(s=>s.name).join(', '));
 save(0,false);updateSosUI();
}
window.__sosRun=()=>sosRun;window.fleetSOS=sos;window.fleetSplit=splitFleet;window.fleetSosCount=()=>sosCandidates().length;
const sosBtn=document.createElement('button');sosBtn.id='quickSOS';sosBtn.type='button';sosBtn.title='SOS: richiama le navi da guerra';sosBtn.setAttribute('aria-label','SOS');sosBtn.innerHTML='<span class="sos-symbol">SOS</span>';sosBtn.onclick=()=>state.ships.some(sh=>sh.sosPrev)?splitFleet():sos();
const battleSos=document.createElement('button');battleSos.id='battleSOS';battleSos.type='button';battleSos.textContent='🆘 SOS';battleSos.onclick=()=>state.ships.some(sh=>sh.sosPrev)?splitFleet():sos();document.body.appendChild(battleSos);
const quick=document.getElementById('mapQuick');if(quick)quick.prepend(sosBtn);
function updateSosUI(){
 const merged=state.ships.some(sh=>sh.sosPrev);
 const label=merged?'Sciogli flotta':'SOS';
 if(sosBtn.dataset.label!==label){sosBtn.dataset.label=label;sosBtn.innerHTML='<span class="sos-symbol">'+(merged?'SCIOGLI<br>FLOTTA':'SOS')+'</span>';sosBtn.title=merged?'Sciogli flotta: le navi tornano ai loro incarichi':'SOS: richiama le navi da guerra';sosBtn.setAttribute('aria-label',label);battleSos.textContent=merged?'✂️ Sciogli flotta':'🆘 SOS'}
 sosBtn.classList.toggle('sos-merged',merged);
 sosBtn.classList.toggle('sos-wait',!!sosRun);battleSos.classList.toggle('sos-wait',!!sosRun);
}
setInterval(updateSosUI,1000);
// Navi in arrivo: scie che convergono sulla tua posizione per 5 secondi.
const _drawSos=draw;
draw=function(){
 _drawSos();
 try{
  if(sosRun&&state.mode==='system'){
   const k=Math.min(1,(performance.now()-sosRun.t0)/sosRun.dur),cam=systemCameraCenter();
   const px=(state.x-cam.x)*state.zoom+W/2,py=(state.y-cam.y)*state.zoom+H/2,far=Math.max(W,H)*.7;
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   sosRun.angles.forEach((a,i)=>{
    if(sosRun.warp&&sosRun.warp[i])return;
    const d=far*(1-k*k*(3-2*k))+28,x=px+Math.cos(a)*d,y=py+Math.sin(a)*d;
    ctx.strokeStyle='rgba(255,120,90,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*40,y+Math.sin(a)*40);ctx.stroke();
    ctx.fillStyle='#ffd0b0';ctx.beginPath();ctx.moveTo(x-Math.cos(a)*7,y-Math.sin(a)*7);ctx.lineTo(x+Math.cos(a+2.5)*6,y+Math.sin(a+2.5)*6);ctx.lineTo(x+Math.cos(a-2.5)*6,y+Math.sin(a-2.5)*6);ctx.fill();
   });
   ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.fillStyle='#ff8a7a';ctx.fillText('🆘 Rinforzi tra '+Math.ceil(sosRun.dur/1000*(1-k))+' s',px,py-46);
   ctx.restore();
  }
  drawGuards();
 }catch(e){}
};

/* ═════════ 4. Pattuglia di guardia su un sistema o un pianeta ═════════ */
const guards=()=>state.ships.filter(sh=>sh.role==='Pattuglia'&&sh.guard&&!sh.sosPrev);
function guardsFor(si,pi=null){return guards().filter(sh=>sh.guard.system===si&&(sh.guard.planet==null||pi==null||sh.guard.planet===pi))}
function guardPower(si,pi=null){return guardsFor(si,pi).reduce((a,sh)=>a+shipPower(sh)*(1+moduleLevel(sh,'shield')*.1),0)}
window.guardPower=guardPower;window.setGuard=(...a)=>setGuard(...a);
function setGuard(i,si,pi=null){
 const sh=state.ships[i];if(!sh)return;
 if(sh.role!=='Pattuglia')setShipRole(i,'Pattuglia');
 if(sh.role!=='Pattuglia')return;
 delete sh.escortFor;
 sh.guard={system:si,planet:pi};sh.home=si;sh.destination=si;sh.progress=0;
 const what=pi==null?'il sistema '+systems[si].name:systems[si].planets[pi]?.name;
 toast('🛡️ '+sh.name+' protegge '+what);log('🛡️ '+sh.name+' di guardia: '+what);
 save(0,false);shipOrders(i);
}
function clearGuard(i){const sh=state.ships[i];if(!sh)return;delete sh.guard;save(0,false);toast('Guardia revocata');shipOrders(i)}
const _orders=shipOrders;
shipOrders=function(i){
 _orders(i);
 const sh=state.ships[i];
 if(!sh||i===0||sh.escortLease||!isWarship(sh)&&sh.role!=='Pattuglia')return;
 try{
  const here=current();
  const owned=state.owned.map(k=>k.split(':').map(Number)).filter(([si])=>systemKnown(si));
  const sysList=systems.filter(s=>systemKnown(s.id)&&!(typeof isDarkSystem==='function'&&isDarkSystem(s.id))).sort((a,b)=>dist(a,here)-dist(b,here)).slice(0,10);
  let html='<h3>🛡️ Pattuglia di guardia</h3>';
  html+=sh.guard?'<p>Protegge <b>'+esc3(sh.guard.planet==null?'il sistema '+systems[sh.guard.system].name:systems[sh.guard.system].planets[sh.guard.planet]?.name+' ('+systems[sh.guard.system].name+')')+'</b>. Respinge incursioni, pirati e attacchi ai pianeti; se sei lì, combatte al tuo fianco.</p><div class="chips">'+btn('✖ Revoca la guardia',()=>clearGuard(i))+'</div>':
   '<p class="muted">Scegli un sistema o un pianeta: la nave resta lì e lo protegge automaticamente dai nemici.</p>';
  if(owned.length)html+='<p><b>I tuoi pianeti</b></p><div class="chips">'+owned.slice(0,12).map(([si,pi])=>btn('🪐 '+esc3(systems[si].planets[pi]?.name||'?'),()=>setGuard(i,si,pi))).join('')+'</div>';
  html+='<p><b>Pianeti di '+esc3(here.name)+'</b></p><div class="chips">'+here.planets.filter(p=>!p.gone).map(p=>btn('🪐 '+esc3(p.name),()=>setGuard(i,here.id,p.id))).join('')+'</div>';
  html+='<p><b>Sistemi</b></p><div class="chips">'+sysList.map(s=>btn('⭐ '+esc3(s.name),()=>setGuard(i,s.id,null))).join('')+'</div>';
  const box=document.createElement('div');box.innerHTML=html;
  const back=[...panel.querySelectorAll('button')].find(b=>/Torna alla flotta/.test(b.textContent));
  if(back)back.before(...box.childNodes);else panel.append(...box.childNodes);
 }catch(e){console.error(e)}
};
// la nave di guardia resta ferma sul posto
const _adv=advanceShipMissions;
advanceShipMissions=function(){
 for(const sh of guards()){sh.home=sh.guard.system;sh.destination=sh.guard.system;sh.progress=0}
 _adv();
 for(const sh of guards()){sh.home=sh.guard.system;sh.destination=sh.guard.system}
};
// difesa dei pianeti: la potenza della guardia si somma alle difese
if(typeof defenseNeed==='function'){const _dn=defenseNeed;defenseNeed=function(key){const n=_dn(key);if(!n)return n;const extra=guardPower(n.si,n.p.id);if(extra>0)n.existing=(n.existing||0)+extra;return n}}
// pirati scoraggiati dove c'è una guardia
if(typeof attemptNpcPiracy==='function'){const _pir=attemptNpcPiracy;attemptNpcPiracy=function(){
 const gp=guardPower(state.system);
 if(gp>0){const g=guardsFor(state.system)[0],t=performance.now();if(g&&t-(window.__guardToast||0)>180000&&traffic.some(n=>visibleTraffic(n)&&n.role==='Pirata')){window.__guardToast=t;toast('🛡️ '+g.name+' tiene a distanza i pirati')}return}
 return _pir()}}
// se sei nel sistema protetto, la guardia entra in ogni battaglia
let guardJoin=false;
const _ipf=inPlayerFormation;
inPlayerFormation=function(ship){
 if(guardJoin&&ship?.role==='Pattuglia'&&ship.guard?.system===state.system&&escortLeaseActive(ship))return true;
 return _ipf(ship);
};
const _deploy=deployBattle;
deployBattle=function(config){
 guardJoin=true;
 try{return _deploy(config)}finally{guardJoin=false;
  try{if(battle&&!battle.result){const g=guardsFor(state.system);if(g.length)combatLog(battle,'🛡️ La pattuglia di guardia entra in battaglia: '+g.map(s=>s.name).join(', '))}}catch(e){}}
};
// disegno: le navi di guardia orbitano intorno al pianeta o alla stella
function drawGuards(){
 if(state.mode!=='system'||battle&&!battle.result)return;
 const list=guardsFor(state.system);if(!list.length)return;
 const cam=systemCameraCenter(),t=performance.now()/1000;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.font='10px monospace';ctx.textAlign='center';
 list.forEach((sh,k)=>{
  const p=sh.guard.planet!=null?current().planets[sh.guard.planet]:null;
  const c=p&&!p.gone?planetPos(p):{x:0,y:0};
  const rr=(p?p.size*systemPlanetScale*1.9:520)*state.zoom+14,a=t*.35+k*2.1;
  const x=(c.x-cam.x)*state.zoom+W/2+Math.cos(a)*rr,y=(c.y-cam.y)*state.zoom+H/2+Math.sin(a)*rr*.8;
  ctx.fillStyle='rgba(120,220,255,.16)';ctx.beginPath();ctx.arc(x,y,11,0,7);ctx.fill();
  ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.fillStyle='#bfe9ff';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.fill();ctx.restore();
  ctx.fillStyle='#9fe4ff';ctx.fillText('🛡 '+sh.name,x,y+20);
 });
 ctx.restore();
}

/* ═════════ 5. Stili ═════════ */
const css=document.createElement('style');css.id='fleetStyles';
css.textContent=`
#mapQuick button{padding:0!important;display:grid!important;place-items:center!important;overflow:hidden}
#mapQuick button::before,#mapQuick button::after{display:none!important;content:none!important}
#mapQuick button>*{margin:0!important;position:static!important;transform:none!important;line-height:1!important;display:block}
#mapQuick .mission-symbol,#mapQuick .drone-symbol{font-size:20px!important;width:auto;height:auto;text-align:center}
#mapQuick img{width:30px!important;height:30px!important;margin:0!important}
#mapQuick #quickSOS{background:#5a1414ee;border-color:#ff7a6a}
#mapQuick #quickSOS .sos-symbol{font:bold 11px monospace;color:#ffd8d0;letter-spacing:.5px}
#mapQuick #quickSOS.sos-merged{width:auto!important;min-width:60px;padding:0 4px!important;background:#5a3a14ee;border-color:#ffc06a}
#mapQuick #quickSOS.sos-merged .sos-symbol{font-size:9px;line-height:1.05!important;color:#ffe7c0;text-align:center}
#mapQuick #quickSOS.sos-wait,#battleSOS.sos-wait{animation:sosPulse .6s steps(2) infinite}
#battleSOS{display:none;position:fixed;left:calc(8px + var(--safe-left,0px));top:calc(96px + var(--safe-top,0px));z-index:6;background:#5a1414ee;border:2px solid #ff7a6a;color:#ffe0d8;font:bold 13px monospace;padding:6px 10px}
body.battle-live #battleSOS{display:block}
@keyframes sosPulse{50%{background:#a02a1a}}
#quickHero{display:none!important}
`;
document.head.appendChild(css);
})();
/* ═══ v6.1 · Salvataggi più leggeri ═══
   Il salvataggio non contiene la galassia (si rigenera dal seme: solo le differenze), quindi togliere sistemi
   alleggerirebbe pochissimo. Pesano invece i numeri con troppi decimali (posizioni, nubi di rottami, contatori)
   e le cronache che crescono senza fine. Qui: arrotondamento intelligente dei decimali, cronache tagliate,
   compressione al massimo livello. Il contenuto di gioco non cambia. */
(function(){
 if(typeof snapshot!=='function')return;
 const rnd=v=>{if(!Number.isFinite(v)||Number.isInteger(v))return v;const a=Math.abs(v);return a>=1000?Math.round(v):a>=100?Math.round(v*10)/10:a>=1?Math.round(v*1000)/1000:Math.round(v*1e5)/1e5};
 function walk(o){if(Array.isArray(o)){for(let i=0;i<o.length;i++){const v=o[i];if(typeof v==='number')o[i]=rnd(v);else if(v&&typeof v==='object')walk(v)}return}
  for(const k in o){const v=o[k];if(typeof v==='number')o[k]=rnd(v);else if(v&&typeof v==='object')walk(v)}}
 const CAP={migrationLog:30,crewComms:30,groundExperience:40,journal:40,battleLog:30};
 const _snap=snapshot;
 snapshot=function(){
  const json=_snap.apply(this,arguments);
  try{const d=JSON.parse(json);
   for(const c of d.civs||[])if(Array.isArray(c.history)&&c.history.length>10)c.history=c.history.slice(0,10);
   const st=d.state||{};for(const k in CAP)if(Array.isArray(st[k])&&st[k].length>CAP[k])st[k]=st[k].slice(-CAP[k]);
   walk(d);return JSON.stringify(d)}catch(e){return json}
 };
 if(typeof encodeGameSave==='function'&&typeof pako!=='undefined'){
  encodeGameSave=function(json){const bytes=pako.deflate(json,{level:9,memLevel:9});let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return SAVE_PREFIX+btoa(binary)};
 }
 // per curiosità: window.saveReport() mostra in console cosa pesa di più nel salvataggio
 window.saveReport=function(){try{const d=JSON.parse(snapshot()),out={};for(const k in d.state)out['state.'+k]=JSON.stringify(d.state[k]).length;for(const k in d)if(k!=='state')out[k]=JSON.stringify(d[k]).length;return Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,20)}catch(e){return String(e)}};
})();
