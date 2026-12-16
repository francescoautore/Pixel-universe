/* Proposte Sandbox, incarichi del giocatore e trasporti delegati alla flotta. */
(function(){
 'use strict';
 const firstDelay=20000,nextDelay=55000,retryDelay=25000,offerLifetime=100000,spacing=600000;
 const esc=escapeBattleText;
 const now=()=>Number(state.playtime)||0;
 const sandbox=()=>window.currentSaveMode?.()==='sandbox'&&state.gameMode!=='novel'&&!window.__menuHold;
 const viewAvailable=()=>['system','galaxy'].includes(state.mode)&&!(battle&&!battle.result)&&
  !surfaceEl.classList.contains('active')&&!encounter.classList.contains('show')&&!window.__screenCovered?.();
 const category=job=>String(job.name).split(' · ')[0];
 function data(){
  const record=state.sandboxOffers??={next:now()+firstDelay,sequence:0,item:null};
  record.active??=[];record.completed??={};record.nativeStarts??={};
  if(record.item?.accepted){
   const item=record.item;
   item.started=now();
   record.active.push(item);record.item=null;record.lastStart=item.started;
   if(item.kind==='cargo'&&state.career?.contract?.sandboxOffer===item.id)state.career.contract=null;
  }
  return record;
 }
 function nativeActivities(){
  const c=state.career,charter=state.charter;
  return [
   c?.active&&'career:'+c.active.rank,
   c?.contract&&'cargo:'+c.contract.origin+':'+c.contract.day+':'+c.contract.id,
   state.planetEcology?.mission&&'liberation',
   charter?.trailStarted&&!charter.councilReached&&'trail',
   ...Object.entries(charter?.contracts||{}).filter(([,r])=>r&&!r.done&&r.phase).map(([id])=>'shadow:'+id)
  ].filter(Boolean);
 }
 function availability(){
  const record=data(),native=nativeActivities();
  for(const key of Object.keys(record.nativeStarts))if(!native.includes(key))delete record.nativeStarts[key];
  for(const key of native)if(!Number.isFinite(record.nativeStarts[key])){
   record.nativeStarts[key]=now();record.lastStart=now();
  }
  const count=record.active.length+native.length;
  const left=count?Math.max(0,spacing-(now()-(record.lastStart??now()))):0;
  if(count>=2)return 'Ci sono già due attività in corso.';
  if(left>0)return 'La prossima attività può iniziare tra '+Math.ceil(left/60000)+' min di gioco.';
  return '';
 }
 const available=()=>!availability()&&!state.crisis;
 const sameGalaxy=si=>!!systems[si]&&galaxyOfSystem(si)===galaxyOfSystem(state.system);
 const active=item=>data().active.includes(item);
 function point(item){
  if(item.kind==='cargo')return {system:active(item)?item.job.destination:item.job.origin,pos:stationPos()};
  if(item.kind==='archive')return researchPoint();
  return pointFor('sandboxSurvey',item.si,item.id%1000,'Boa da calibrare');
 }
 function repeated(job){
  if(data().completed[category(job)])return true;
  return (state.log||[]).some(line=>line.includes('Contratto completato · '+category(job)+' · '));
 }
 function tripFor(ship){
  return ship?.uid&&state.sandboxOffers?.active?.find(item=>item.trip?.uid===ship.uid)?.trip;
 }
 function freeHold(ship){
  const cargo=ship.tradeCargo;
  const extra=(cargo?.lots||[]).reduce((sum,lot)=>sum+(lot.qty||0),0);
  const stored=(ship.tradeCarry||[]).reduce((sum,lot)=>sum+(lot.qty||0),0);
  return shipCargoCapacity(ship)-(cargo?.qty||0)-extra-stored;
 }
 function shipStart(ship){
  if(ship.role==='Scorta')return state.system;
  const home=systems[ship.home]?ship.home:state.system,to=systems[ship.destination]?ship.destination:home;
  const length=Math.max(1,Math.ceil(routeDistance(home,to)/450));
  return (ship.progress||0)>=length/2?to:home;
 }
 function eligibleShips(job){
  return state.ships.slice(1).filter(ship=>{
   if(ship.escortLease||ship.escortFor||shipEscortFor(ship)||tripFor(ship)||!shipCanJump(ship)||
    ship.type===planetWeaponType||!shipLicensed(ship.type)||freeHold(ship)<job.size)return false;
   if(job.family&&shipTypes[ship.type].family!==job.family)return false;
   if(galaxyOfSystem(shipStart(ship))!==galaxyOfSystem(job.origin))return false;
   return ship.role!=='Scorta'||fleetCargoCapacity()-shipCargoCapacity(ship)>=cargoTotal();
  });
 }
 function candidates(sequence){
  const options=[],c=careerState();
  const cargo=contractOffers().filter(job=>c.contractDay<job.day&&job.destination!==state.system&&
   sameGalaxy(job.destination)&&(!contractRequirement(job)||(repeated(job)&&playerLicence()>=job.tier&&eligibleShips(job).length)));
  if(cargo.length){
   const job=cargo[sequence%cargo.length];
   options.push({kind:'cargo',job,name:sequence%2?'Mara Venn · Capoturno':'Ilar Soren · Spedizioniere',
    title:job.name,brief:'Carico da ritirare in orbita. Destinazione '+systems[job.destination].name+
     ' · '+job.size+' unità · Compenso '+fleetCredits(job.pay)+'.'});
  }
  const archive=researchPoint(),entry=researchChapters[c.research];
  if(archive&&sameGalaxy(archive.system)&&!data().active.some(item=>item.kind==='archive')){
   options.push({kind:'archive',chapter:c.research,name:'Nerea Taal · Ricercatrice',title:entry.name,
    brief:'Ho isolato un segnale dell’Archivio Cavo. Puoi rilevarlo per recuperare un progetto tecnologico.'});
  }
  const close=nearbySystems(state.system).filter(s=>sameGalaxy(s.id)&&!hostileFaction(s.owner));
  const si=(close[sequence%Math.max(1,Math.min(close.length,4))]||current()).id;
  options.push({kind:'survey',si,pay:90,name:sequence%2?'Teo Varek · Cartografo':'Ada Neris · Tecnica orbitale',
   title:'Una boa fuori fase',brief:'La boa del corridoio invia dati incoerenti. Calibra il segnale sul posto · Compenso 90 cr.'});
  return options;
 }
 function clear(item,delay){
  const record=data();
  if(record.item===item)record.item=null;
  else record.active=record.active.filter(other=>other!==item);
  // Un incarico terminato libera subito il posto di una proposta già ricevuta.
  record.next=now()+delay;save(0,false);
 }
 function valid(item){
  if(!item||!Number.isInteger(item.id))return false;
  if(item.kind==='cargo'){
   const job=item.job;
   if(!job||!systems[job.origin]||!systems[job.destination])return false;
   return active(item)||sameGalaxy(job.origin)&&sameGalaxy(job.destination)&&
    careerState().contractDay<job.day&&Math.floor(state.day/3)===job.day;
  }
  if(item.kind==='archive')return item.chapter===careerState().research&&!!researchPoint();
  return item.kind==='survey'&&!!systems[item.si];
 }
 function relocate(destination){
  if(!destination?.pos||!sameGalaxy(destination.system)||!viewAvailable())return false;
  const previous=state.system;
  leaveEncounter();state.docked=null;state.selected=null;state.target=null;state.autopilot=false;
  state.system=destination.system;state.mode='system';state.x=destination.pos.x;state.y=destination.pos.y;
  if(previous!==state.system)state.warpBoostUntil=0;
  resetSystemCamera();discoverSystem(state.system);
  if(!state.visited.includes(state.system))state.visited.push(state.system);
  if(previous!==state.system)syncTraffic();
  close();updateUI();return true;
 }
 function follow(item){
  if(!sandbox()||item.trip||(!active(item)&&data().item!==item)||!valid(item))return;
  if(!relocate(point(item))){toast('Raggiungi la galassia dell’evento o torna alla mappa');return}
  save(0,false);eventPanel(item);
 }
 function visitMarket(si,pi,show){
  if(!sandbox())return showSystem(si);
  const planet=systems[si]?.planets[pi];
  if(!planet||planet.gone)return;
  if(!relocate({system:si,pos:planetPos(planet)}))return;
  const pos=planetPos(planet);
  state.x=pos.x+planetDockRadius(planet);state.y=pos.y;
  save(0,false);show();
 }
 function reject(item){
  if(item.trip||(!active(item)&&data().item!==item))return;
  clear(item,retryDelay);close();toast('Proposta archiviata');
 }
 function ready(item){
  if(!sandbox()||data().item!==item||!valid(item))return false;
  const reason=availability()||(state.crisis?'Aspetta la conclusione della crisi.':'');
  if(reason){toast(reason);return false}
  return true;
 }
 function started(item){
  const record=data();item.started=now();record.lastStart=item.started;
  if(item.kind==='cargo')careerState().contractDay=item.job.day;
  record.active.push(item);record.item=null;record.next=now()+spacing;save(0,false);
 }
 function accept(item){
  if(!ready(item)||!missionReach(point(item)))return;
  if(item.kind==='cargo'){
   const issue=contractRequirement(item.job);
   if(issue){toast('Serve '+issue);return}
  }
  started(item);eventPanel(item);
 }
 function rewardCargo(item,ship){
  const {job}=item,c=careerState();
  data().completed[category(job)]=true;
  state.credits+=job.pay;
  if(c.path&&job.tier){c.trust=Math.min(100,c.trust+2);if(c.faction!==null)state.rep[c.faction]=Math.min(100,(state.rep[c.faction]||0)+2)}
  if(ship){ship.trips=(ship.trips||0)+1;ship.receipts=(ship.receipts||0)+job.pay;ship.earnings=(ship.earnings||0)+job.pay}
  log('Contratto completato · '+job.name+' · '+fleetCredits(job.pay)+(ship?' · '+ship.name:''));
  toast((ship?ship.name+' ha consegnato il carico':'Carico consegnato')+' · +'+fleetCredits(job.pay));
 }
 function complete(item){
  if(!active(item)||item.trip||!valid(item)||!missionReach(point(item)))return;
  if(item.kind==='cargo')rewardCargo(item);
  else if(item.kind==='archive'){
   scanResearch();
   if(careerState().research===item.chapter)return;
  }else{
   state.credits+=item.pay;
   log('Boa calibrata per '+item.name+' · +'+fleetCredits(item.pay));
   toast('Boa calibrata · +'+fleetCredits(item.pay));
  }
  clear(item,nextDelay);close();
 }

 function leg(from,to,ship,start=now()){
  const distance=routeDistance(from,to);
  return {from,to,start,end:start+(distance?Math.max(18000,Math.min(150000,distance/Math.max(1,shipSpeed(ship))*6000)):0)};
 }
 function send(item,ship){
  if(!ready(item)||item.kind!=='cargo'||!repeated(item.job)||playerLicence()<item.job.tier||!eligibleShips(item.job).includes(ship))return;
  ensureShipIds();
  const base=shipStart(ship);
  item.trip={uid:ship.uid,base,stage:'pickup',...leg(base,item.job.origin,ship)};
  started(item);updateUI();eventPanel(item);
 }
 function updateTrips(){
  for(const item of [...data().active]){
   const trip=item.trip;
   if(!trip)continue;
   const ship=state.ships.find(s=>s.uid===trip.uid);
   if(!ship){log('Trasporto interrotto · '+item.title);clear(item,retryDelay);continue}
   while(now()>=trip.end){
    if(trip.stage==='return'){
     log(ship.name+' ha ripreso il suo compito');
     clear(item,nextDelay);updateUI();break;
    }
    const delivered=trip.stage==='cargo';
    if(delivered)rewardCargo(item,ship);
    Object.assign(trip,{stage:delivered?'return':'cargo'},leg(trip.to,delivered?trip.base:item.job.destination,ship,trip.end));
    save(0,false);
   }
  }
 }
 function dispatchMenu(item){
  if(!ready(item))return;
  const ships=eligibleShips(item.job);
  openMenu('sandboxDispatch',()=>dispatchMenu(item),'<h2>Invia una nave</h2><p>'+esc(item.title)+' · '+item.job.size+' unità</p>'+
   (ships.length?ships.map(ship=>'<div class="line"><span><b>'+esc(ship.name)+'</b><small>'+esc(ship.role)+
    ' · Stiva libera '+freeHold(ship)+'</small></span>'+btn('Invia',()=>send(item,ship))+'</div>').join(''):
    '<p>Nessuna nave disponibile con licenza, rotta e stiva adatte.</p>')+
   btn('Torna alla proposta',()=>eventPanel(item)));
 }
 function dispatchButton(item){
  return item.kind==='cargo'&&!active(item)&&repeated(item.job)?btn('Invia una nave',()=>dispatchMenu(item)):'';
 }
 function tripText(item){
  const t=item.trip,ship=state.ships.find(s=>s.uid===t.uid),step={pickup:'Verso il ritiro',cargo:'In consegna',return:'Ritorno al compito'};
  return (ship?.name||'Nave di flotta')+' · '+step[t.stage]+' · '+systems[t.to]?.name;
 }
 function eventPanel(item){
  if((!active(item)&&data().item!==item)||!valid(item))return;
  const target=point(item);
  if(!target)return;
  const running=active(item);
  const action=item.trip?'<p>'+esc(tripText(item))+'</p>':running?
   (missionReach(target)?btn(item.kind==='cargo'?'Consegna il carico':'Analizza il segnale',()=>complete(item)):
    btn(item.kind==='cargo'?'Vai alla consegna':'Vai al segnale',()=>follow(item))):
   (missionReach(target)?btn('Accetta la proposta',()=>accept(item)):btn('Vai sul posto',()=>follow(item)));
  openMenu('sandboxProposal',()=>eventPanel(item),'<h2>'+esc(item.name)+'</h2><h3>'+esc(item.title)+'</h3>'+
   '<p>'+esc(item.brief)+'</p><p>'+esc(systems[target.system].name)+'</p><div class="chips">'+action+dispatchButton(item)+
   (item.trip?'':btn(running?'Rinuncia':'Declina',()=>reject(item)))+btn('Torna al gioco',close)+'</div>');
 }
 function row(){
  if(!sandbox())return '';
  const record=data();
  return [record.item,...record.active].filter(valid).map(item=>{
   const target=point(item);
   return '<div class="line"><span><b>'+esc(item.name)+'</b><small>'+esc(item.title)+' · '+
    esc(item.trip?tripText(item):systems[target.system].name)+'</small></span><div class="chips">'+
    (item.trip?btn('Dettagli',()=>eventPanel(item)):btn('Vai sul posto',()=>follow(item))+dispatchButton(item)+
     btn(active(item)?'Rinuncia':'Declina',()=>reject(item)))+'</div></div>';
  }).join('');
 }

 const popup=document.createElement('aside');popup.id='sandboxOfferPopup';popup.hidden=true;
 const headline=document.createElement('strong');headline.id='sandboxOfferSender';popup.append(headline);
 const summary=document.createElement('span');summary.id='sandboxOfferSummary';summary.setAttribute('aria-live','polite');popup.append(summary);
 const actions=document.createElement('div');actions.className='chips';popup.append(actions);
 const go=document.createElement('button');go.type='button';go.textContent='Vai sul posto';actions.append(go);
 const dispatch=document.createElement('button');dispatch.type='button';dispatch.textContent='Invia una nave';actions.append(dispatch);
 const pass=document.createElement('button');pass.type='button';pass.textContent='Declina';actions.append(pass);
 document.body.append(popup);
 const css=document.createElement('style');css.textContent=
 '#sandboxOfferPopup{position:fixed;left:calc(8px + var(--safe-left,0px));right:calc(8px + var(--safe-right,0px));'+
 'bottom:calc(var(--game-bottom,100px) + var(--safe-bottom,0px) + 56px);z-index:5;max-width:380px;'+
 'padding:8px 11px;background:#101e31f5;border:1px solid #6b95b6;border-radius:9px;color:#f2f6ff;font-size:13px}'+
 '#sandboxOfferSummary{display:block;color:#bbcfe2;margin:2px 0 5px}'+
 '#sandboxOfferPopup button{padding:4px 8px;min-height:32px;font-size:12px}#sandboxOfferPopup .chips{margin:0}';
 document.head.append(css);
 let shown=null;
 function render(item,visible){
  popup.hidden=!visible;
  if(!visible){shown=null;return}
  dispatch.hidden=item.kind!=='cargo'||!repeated(item.job);
  if(shown===item)return;
  shown=item;
  headline.textContent=item.name;
  summary.textContent=item.title+' · '+systems[point(item).system].name;
  go.onclick=()=>follow(item);pass.onclick=()=>reject(item);dispatch.onclick=()=>dispatchMenu(item);
 }
 function tick(){
  if(!sandbox()){render(null,false);return}
  const record=data();updateTrips();
  for(const item of [...record.active])if(!valid(item))clear(item,nextDelay);
  let item=record.item;
  if(item&&(!valid(item)||now()>=item.expires)){
   clear(item,retryDelay);item=null;
  }
  const radio=$('pu-live');
  const free=viewAvailable()&&!overlay.classList.contains('show')&&available()&&radio?.style.opacity!=='1';
  if(free&&!item&&now()>=record.next){
   const sequence=record.sequence++;
   const choices=candidates(sequence);
   item=record.item={...choices[sequence%choices.length],id:record.sequence,expires:now()+offerLifetime};
   save(0,false);
  }
  render(item,!!(free&&item));
 }
 setInterval(tick,1200);

 // Le attività delegate usano un itinerario separato. Gli ordini e il carico abituali restano sulla nave.
 const oldReserved=reservedCareerCargo,oldCapacity=fleetCargoCapacity,oldFormation=inPlayerFormation;
 reservedCareerCargo=function(){
  return oldReserved()+((state.sandboxOffers?.active||[]).reduce((n,i)=>n+(i.kind==='cargo'&&!i.trip?i.job.size:0),0));
 };
 fleetCargoCapacity=function(){
  return oldCapacity()-state.ships.slice(1).reduce((n,ship)=>n+(ship.role==='Scorta'&&tripFor(ship)?shipCargoCapacity(ship):0),0);
 };
 inPlayerFormation=function(ship){return !tripFor(ship)&&oldFormation(ship)};
 const advance=advanceShipMissions,takeSnapshot=snapshot;
 const suspended=new Map();
 advanceShipMissions=function(){
  try{
   for(const ship of state.ships)if(ship.role!=='Scorta'&&tripFor(ship)){
    suspended.set(ship,ship.role);ship.role='Scorta';
   }
   return advance.apply(this,arguments);
  }finally{
   for(const [ship,role] of suspended)ship.role=role;
   suspended.clear();
  }
 };
 snapshot=function(){
  for(const [ship,role] of suspended)ship.role=role;
  try{return takeSnapshot.apply(this,arguments)}
  finally{for(const ship of suspended.keys())ship.role='Scorta'}
 };
 const mapPositions=galaxyFleetPositions;
 galaxyFleetPositions=function(){
  const positions=mapPositions.apply(this,arguments);
  for(const [si,entries] of positions.stationed){
   const visible=entries.filter(entry=>!tripFor(entry.ship));
   if(visible.length)positions.stationed.set(si,visible);
   else positions.stationed.delete(si);
  }
  positions.moving=positions.moving.filter(entry=>!tripFor(entry.ship));
  state.ships.forEach((ship,index)=>{
   const trip=tripFor(ship);
   if(!trip)return;
   const from=systems[trip.from],to=systems[trip.to];
   if(!from||!to)return;
   if(from===to){
    const parked=positions.stationed.get(from.id)||[];
    parked.push({ship,index});positions.stationed.set(from.id,parked);return;
   }
   const key=Math.min(from.id,to.id)+':'+Math.max(from.id,to.id);
   const phase=Math.max(.015,Math.min(.985,(now()-trip.start)/Math.max(1,trip.end-trip.start)));
   positions.moving.push({ship,index,from,to,key,phase,lane:positions.moving.filter(entry=>entry.key===key).length});
  });
  return positions;
 };
 const oldSwitch=switchShip,changeRole=setShipRole,orders=shipOrders,card=fleetShipCard,protect=protectShip;
 function assigned(ship){return data().active.find(item=>item.trip?.uid===ship?.uid&&item.trip)};
 function locked(ship){if(!tripFor(ship))return false;toast('La nave è occupata con un trasporto delegato');return true}
 switchShip=function(index){if(!locked(state.ships[index]))return oldSwitch.apply(this,arguments)};
 setShipRole=function(index){if(!locked(state.ships[index]))return changeRole.apply(this,arguments)};
 protectShip=function(escort,target){if(!locked(escort)&&!locked(target))return protect.apply(this,arguments)};
 shipOrders=function(index){
  if(tripFor(state.ships[index]))return eventPanel(assigned(state.ships[index]));
  return orders.apply(this,arguments);
 };
 fleetShipCard=function(ship){
  if(tripFor(ship)){
   const item=assigned(ship);
   return '<div class="line"><span><b>'+esc(ship.name)+'</b><small>'+esc(tripText(item))+'</small></span>'+
    btn('Dettagli',()=>eventPanel(item))+'</div>';
  }
  return card.apply(this,arguments);
 };
 function mayStart(){const reason=sandbox()&&availability();if(reason)toast(reason);return !reason}
 const oldStory=startStory,oldContract=acceptContract,oldLiberation=launchLiberation,oldTrail=shadowTrailMenu,deliver=deliverContract;
 function nativeStart(fn,receiver,args){
  if(!mayStart())return;
  const result=fn.apply(receiver,args);
  if(sandbox())availability();
  return result;
 }
 startStory=function(){return nativeStart(oldStory,this,arguments)};
 acceptContract=function(){return nativeStart(oldContract,this,arguments)};
 launchLiberation=function(){return nativeStart(oldLiberation,this,arguments)};
 shadowTrailMenu=function(){
  if(state.charter?.trailStarted)return oldTrail.apply(this,arguments);
  return nativeStart(oldTrail,this,arguments);
 };
 deliverContract=function(job){
  if(sandbox()&&careerState().contract===job&&missionReach(contractPoint(job)))data().completed[category(job)]=true;
  return deliver.apply(this,arguments);
 };
 window.__sandboxOffers={row,visitMarket,
  pending:()=>sandbox()&&((data().item&&valid(data().item)?1:0)+data().active.filter(valid).length)||0};
})();
