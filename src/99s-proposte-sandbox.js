/* Proposte Sandbox. Le finestre sono inviti, la partita cambia luogo su richiesta del giocatore. */
(function(){
 'use strict';
 const firstDelay=20000,nextDelay=55000,retryDelay=25000,offerLifetime=100000;
 const esc=escapeBattleText;
 const now=()=>Number(state.playtime)||0;
 const sandbox=()=>window.currentSaveMode?.()==='sandbox'&&state.gameMode!=='novel'&&!window.__menuHold;
 const viewAvailable=()=>['system','galaxy'].includes(state.mode)&&!(battle&&!battle.result)&&
  !surfaceEl.classList.contains('active')&&!encounter.classList.contains('show')&&!window.__screenCovered?.();
 function data(){
  return state.sandboxOffers??={next:now()+firstDelay,sequence:0,item:null};
 }
 function busy(item){
  const c=state.career, charter=state.charter;
  return !!(state.crisis||c?.active||(c?.contract&&!(item?.accepted&&item.kind==='cargo'&&isOurJob(item)))||
   state.planetEcology?.mission||(charter?.trailStarted&&!charter.councilReached)||
   Object.values(charter?.contracts||{}).some(record=>record&&!record.done&&record.phase));
 }
 function isOurJob(item){
  return state.career?.contract?.sandboxOffer===item.id;
 }
 function sameGalaxy(si){return !!systems[si]&&galaxyOfSystem(si)===galaxyOfSystem(state.system)}
 function point(item){
  if(item.kind==='cargo')return {
   system:item.accepted?item.job.destination:item.job.origin,pos:stationPos()
  };
  if(item.kind==='archive')return researchPoint();
  return pointFor('sandboxSurvey',item.si,item.id%1000,'Boa da calibrare');
 }
 function candidates(sequence){
  const options=[],c=careerState(),availableSpace=fleetCargoCapacity()-cargoTotal();
  const cargo=contractOffers().filter(job=>c.contractDay<job.day&&job.destination!==state.system&&
   sameGalaxy(job.destination)&&availableSpace>=job.size&&!contractRequirement(job));
  if(cargo.length){
   const job=cargo[sequence%cargo.length];
   options.push({kind:'cargo',job,name:sequence%2?'Mara Venn · Capoturno':'Ilar Soren · Spedizioniere',
    title:job.name,brief:'Carico da ritirare in orbita. Destinazione '+systems[job.destination].name+
     ' · '+job.size+' unità · Compenso '+fleetCredits(job.pay)+'.'});
  }
  const archive=researchPoint(),entry=researchChapters[c.research];
  if(archive&&sameGalaxy(archive.system)){
   options.push({kind:'archive',chapter:c.research,name:'Nerea Taal · Ricercatrice',title:entry.name,
    brief:'Ho isolato un segnale dell’Archivio Cavo. Puoi rilevarlo per recuperare un progetto tecnologico.'});
  }
  const close=nearbySystems(state.system).filter(s=>sameGalaxy(s.id)&&!hostileFaction(s.owner));
  const si=(close[sequence%Math.max(1,Math.min(close.length,4))]||current()).id;
  options.push({kind:'survey',si,pay:90,name:sequence%2?'Teo Varek · Cartografo':'Ada Neris · Tecnica orbitale',
   title:'Una boa fuori fase',brief:'La boa del corridoio invia dati incoerenti. Calibra il segnale sul posto · Compenso 90 cr.'});
  return options;
 }
 function clear(delay){
  const record=data();record.item=null;record.next=now()+delay;save(0,false);
 }
 function valid(item){
  if(!item||!Number.isInteger(item.id))return false;
  if(item.kind==='cargo'){
   const job=item.job;
   if(!job||!sameGalaxy(job.origin)||!sameGalaxy(job.destination))return false;
   return item.accepted?isOurJob(item):careerState().contractDay<job.day&&Math.floor(state.day/3)===job.day;
  }
  if(item.kind==='archive')return item.chapter===careerState().research&&sameGalaxy(researchPoint()?.system);
  return item.kind==='survey'&&sameGalaxy(item.si);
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
  if(!sandbox()||data().item!==item||busy(item)||!valid(item))return;
  if(!relocate(point(item))){toast('Torna alla mappa per raggiungere il contatto');return}
  save(0,false);eventPanel(item);
 }
 function visitMarket(si,pi,show){
  if(!sandbox())return showSystem(si);
  if(busy(null)||data().item?.accepted){toast('Concludi prima l’attività in corso');return}
  const planet=systems[si]?.planets[pi];
  if(!planet||planet.gone)return;
  // La posizione orbitale è calcolata per il sistema di arrivo.
  if(!relocate({system:si,pos:planetPos(planet)}))return;
  const pos=planetPos(planet);
  state.x=pos.x+planetDockRadius(planet);state.y=pos.y;
  save(0,false);show();
 }
 function reject(item){
  if(data().item!==item)return;
  if(item.accepted&&item.kind==='cargo'&&isOurJob(item))careerState().contract=null;
  clear(retryDelay);close();toast('Proposta archiviata');
 }
 function accept(item){
  if(data().item!==item||item.accepted||busy(item)||!valid(item)||!missionReach(point(item)))return;
  if(item.kind==='cargo'){
   if(contractRequirement(item.job)){toast('Libera la stiva per ritirare il carico');return}
   const c=careerState();
   c.contract={...item.job,sandboxOffer:item.id};c.contractDay=item.job.day;
  }
  item.accepted=true;save(0,false);eventPanel(item);
 }
 function complete(item){
  if(data().item!==item||!item.accepted||busy(item)||!valid(item)||!missionReach(point(item)))return;
  if(item.kind==='cargo'){
   const job=careerState().contract;
   deliverContract(job);
   if(isOurJob(item))return;
  }else if(item.kind==='archive'){
   scanResearch();
   if(careerState().research===item.chapter)return;
  }else{
   state.credits+=item.pay;
   log('Boa calibrata per '+item.name+' · +'+fleetCredits(item.pay));
   toast('Boa calibrata · +'+fleetCredits(item.pay));
  }
  clear(nextDelay);close();
 }
 function eventPanel(item){
  if(data().item!==item||!valid(item))return;
  const target=point(item),where=systems[target.system].name;
  const action=item.accepted?
   (missionReach(target)?btn(item.kind==='cargo'?'Consegna il carico':'Analizza il segnale',()=>complete(item)):
    btn(item.kind==='cargo'?'Vai alla consegna':'Vai al segnale',()=>follow(item))):
   (missionReach(target)?btn('Accetta la proposta',()=>accept(item)):btn('Vai sul posto',()=>follow(item)));
  openMenu('sandboxProposal',()=>eventPanel(item),'<h2>'+esc(item.name)+'</h2><h3>'+esc(item.title)+'</h3>'+
   '<p>'+esc(item.brief)+'</p><p>'+esc(where)+'</p><div class="chips">'+action+
   btn(item.accepted?'Rinuncia':'Declina',()=>reject(item))+btn('Torna al gioco',close)+'</div>');
 }
 function row(){
  if(!sandbox())return '';
  const item=data().item;
  if(!item||!valid(item)||busy(item))return '';
  return '<div class="line"><span><b>'+esc(item.name)+'</b><small>'+esc(item.title)+' · '+
   esc(systems[point(item).system].name)+'</small></span><div class="chips">'+
   btn('Vai sul posto',()=>follow(item))+btn(item.accepted?'Rinuncia':'Declina',()=>reject(item))+'</div></div>';
 }
 const popup=document.createElement('aside');popup.id='sandboxOfferPopup';popup.hidden=true;
 const headline=document.createElement('strong');headline.id='sandboxOfferSender';popup.append(headline);
 const summary=document.createElement('span');summary.id='sandboxOfferSummary';summary.setAttribute('aria-live','polite');popup.append(summary);
 const actions=document.createElement('div');actions.className='chips';popup.append(actions);
 const go=document.createElement('button');go.type='button';go.textContent='Vai sul posto';actions.append(go);
 const pass=document.createElement('button');pass.type='button';pass.textContent='Declina';actions.append(pass);
 document.body.append(popup);
 const css=document.createElement('style');css.textContent=`
 #sandboxOfferPopup{position:fixed;left:calc(8px + var(--safe-left,0px));right:calc(8px + var(--safe-right,0px));
  bottom:calc(var(--game-bottom,100px) + var(--safe-bottom,0px) + 56px);z-index:5;max-width:380px;
  padding:8px 11px;background:#101e31f5;border:1px solid #6b95b6;border-radius:9px;color:#f2f6ff;font-size:13px}
 #sandboxOfferSummary{display:block;color:#bbcfe2;margin:2px 0 5px}
 #sandboxOfferPopup button{padding:4px 8px;min-height:32px;font-size:12px}
 #sandboxOfferPopup .chips{margin:0}
 `;document.head.append(css);
 let shown=null;
 function render(item,visible){
  popup.hidden=!visible;
  if(!visible){shown=null;return}
  if(shown===item)return;
  shown=item;
  headline.textContent=item.name;
  summary.textContent=item.title+' · '+systems[point(item).system].name;
  go.onclick=()=>follow(item);pass.onclick=()=>reject(item);
 }
 function tick(){
  if(!sandbox()){render(null,false);return}
  const record=data();
  let item=record.item;
  if(item&&(!valid(item)||(!item.accepted&&now()>=item.expires))){
   clear(item.accepted?nextDelay:retryDelay);item=null;
  }
  const radio=$('pu-live');
  const free=viewAvailable()&&!overlay.classList.contains('show')&&!busy(item)&&radio?.style.opacity!=='1';
  if(free&&!item&&now()>=record.next){
   const sequence=record.sequence++;
   const available=candidates(sequence);
   item=record.item={...available[sequence%available.length],id:record.sequence,expires:now()+offerLifetime,accepted:false};
   save(0,false);
  }
  render(item,!!(free&&item&&!item.accepted));
 }
 setInterval(tick,1200);

 // Continui a poter consultare gli incarichi esistenti. L’avvio aspetta la conclusione della proposta accettata.
 const active=()=>sandbox()&&data().item?.accepted&&valid(data().item);
 const blocked=()=>{if(!active())return false;toast('Concludi o archivia prima la proposta in corso');return true};
 const oldStory=startStory,oldContract=acceptContract,oldLiberation=launchLiberation,oldTrail=shadowTrailMenu;
 startStory=function(){if(!blocked())return oldStory.apply(this,arguments)};
 acceptContract=function(){if(!blocked())return oldContract.apply(this,arguments)};
 launchLiberation=function(){if(!blocked())return oldLiberation.apply(this,arguments)};
 shadowTrailMenu=function(){if(state.charter?.trailStarted||!blocked())return oldTrail.apply(this,arguments)};
 window.__sandboxOffers={row,visitMarket,
  pending:()=>sandbox()&&data().item&&valid(data().item)&&!busy(data().item)?1:0};
})();
