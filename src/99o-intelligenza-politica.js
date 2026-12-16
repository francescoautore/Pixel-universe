/* Le personalità scelgono le azioni. La memoria conserva solo fatti di gioco e gli accordi recenti. */
(function(){
 'use strict';
 const PROFILES={
  commercial:{label:'Commerciale',trade:12,patience:4,risk:0,price:.29},
  diplomatic:{label:'Diplomatica',trade:17,patience:3,risk:1,price:.20},
  cautious:{label:'Prudente',trade:23,patience:5,risk:2,price:.22},
  proud:{label:'Orgogliosa',trade:27,patience:7,risk:3,price:.25}
 };
 const DAY_WEIGHT=.89;
 const esc=escapeBattleText;
 const db=()=>state.politicalAI??={actors:{},offers:{},ties:{},lastDay:-1};
 const journal=key=>db().actors[key]??={trust:0,anger:0,last:state.day,events:[],contact:false,next:0};
 const civKey=id=>'civ:'+id,houseKey=id=>'npc:'+id,businessKey=id=>'company:'+id;

 function memory(key){
  const m=journal(key),elapsed=Math.max(0,state.day-m.last);
  if(elapsed){
   m.trust*=.99**elapsed;m.anger*=DAY_WEIGHT**elapsed;m.last=state.day;
  }
  return m;
 }
 const EVENTS={
  attack:'Hai attaccato la sua flotta o proprietà',
  trade:'Hai concluso uno scambio',
  refusal:'Hai rifiutato la sua proposta',
  peace:'Avete firmato una tregua',
  goodwill:'Hai collaborato con il capitano'
 };
 function observe(key,event,amount=1){
  const m=memory(key);
  m.contact=true;
  if(event==='attack'){
   m.anger=Math.min(100,m.anger+32);m.trust=Math.max(-40,m.trust-16);m.attacked=state.day;
   delete db().offers[key];
  }else if(event==='peace'){
   m.anger*=.25;m.trust=Math.max(0,m.trust)+8;delete db().offers[key];
  }else if(event==='refusal')m.trust=Math.max(-40,m.trust-3);
  else m.trust=Math.min(65,m.trust+Math.min(11,2+Math.sqrt(amount)*2));
  if(m.events[0]?.[0]!==state.day||m.events[0]?.[1]!==event)m.events.unshift([state.day,event]);
  if(m.events.length>5)m.events.length=5;
 }

 function actor(key){
  const [type,id]=key.split(':');
  if(type==='civ'){
   const c=civs[id];
   if(!c||c.darkKey||['eclisse','plasmoidi','silenzio'].includes(c.frontierKey))return null;
   const style=c.aggression>=72?'proud':c.trade>=62?'commercial':c.loyalty>=67?'diplomatic':'cautious';
   return {key,type,id:Number(id),name:c.name,home:c.capital,style,
    reputation:state.rep[id]||0,bank:c,account:'wealth',war:!!expansion().playerWars?.[id]};
  }
  if(type==='company'){
   const info=companyCatalog.find(row=>row[0]===id),c=info&&companyState(id);
   if(!c)return null;
   const [si,pi]=(c.world||'').split(':').map(Number);
   return {key,type,id,name:info[1],home:c.world?si:info[4],planet:c.world?pi:null,
    style:c.wars.length?'cautious':'commercial',reputation:c.rep,bank:c,account:'treasury',war:c.playerWar};
  }
  if(type==='npc'){
   const p=window.dynastyPeople()[Number(id)];
   if(!p)return null;
   const rival=state.live?.rivals?.find(r=>r.id===p.id&&r.alive);
   const style=(rival?['diplomatic','cautious','proud'][rival.pers]:
    ['commercial','cautious','diplomatic','proud'][p.kind])||'cautious';
   return {key,type,id:p.id,name:rival?.name||p.name,home:p.home,planet:window.dynastyEnterpriseWorld(p)?.id,
    style,reputation:rival?.rel||0,bank:p,account:'cash',war:!!window.__military.campaign(key)};
  }
  return null;
 }
 function trust(a,m){return Math.max(-100,Math.min(100,Math.round(a.reputation*.62+m.trust-m.anger)))}
 function marketWorld(a){
  const planets=systems[a.home]?.planets;
  const valid=p=>p&&p.population>0&&!p.gone&&!ownedPlanet(a.home,p);
  if(!planets)return null;
  if(a.planet!=null)return valid(planets[a.planet])?planets[a.planet]:null;
  return planets.find(valid)||null;
 }
 function requisition(a,profile,m){
  const p=marketWorld(a);
  if(!p||a.war||trust(a,m)<profile.trade)return null;
  const options=goods.map((_,g)=>g).filter(g=>p.stock[g]<95);
  if(!options.length)return null;
  const good=options.sort((a,b)=>p.stock[a]-p.stock[b])[0];
  const qty=Math.min(9,Math.max(4,Math.floor((100-p.stock[good])/15)));
  const unit=Math.max(commodityValues[good],Math.ceil(marketUnitPrice(p,good,a.home).sell*(1+profile.price)));
  if(a.bank[a.account]<unit*qty*1.25)return null;
  return {kind:'order',si:a.home,pi:p.id,good,qty,credits:qty*unit};
 }
 function proposal(a,m){
  const profile=PROFILES[a.style],war=window.__military.campaign(a.key);
  if(war){
   const elapsed=state.day-(m.attacked??(m.warObserved??=state.day));
   // Perdite e costi accorciano l'attesa, ma un attacco ripetuto fa ripartire il conteggio.
   const pressure=war.defeats*2+Number(war.ships<6)*2+Number(a.bank[a.account]<(a.type==='civ'?350:1200))*2;
   if(elapsed<Math.max(2,profile.patience+profile.risk-pressure))return null;
   const credits=Math.max(0,(a.type==='civ'?100:260)+profile.risk*50-war.defeats*105);
   return {kind:'peace',credits};
  }
  delete m.warObserved;
  return requisition(a,profile,m);
 }
 function offerFor(key){
  const offer=db().offers[key];
  return offer&&offer.until>=state.day?offer:null;
 }
 function label(offer){
  if(offer.kind==='peace')return 'Tregua '+(offer.credits?'· contributo '+fleetCredits(offer.credits):'· gratuita');
  return 'Richiesta di '+offer.qty+' unità di '+goods[offer.good]+' · '+fleetCredits(offer.credits);
 }
 function respond(key,offer,accept){
  const a=actor(key),m=memory(key);
  if(!a||offerFor(key)!==offer){mailbox();return}
  if(!accept){
   delete db().offers[key];observe(key,'refusal');m.next=state.day+8;save(0,false);mailbox();return;
  }
  if(offer.kind==='peace'){
   if(!window.__military.acceptTruce(key,offer.credits)){toast('Tregua non disponibile o crediti insufficienti');return}
   observe(key,'peace');
   log('🤝 Tregua con '+a.name);
  }else{
   const p=marketWorld(a),{si,pi,good,qty,credits}=offer;
   if(a.war||!p||a.home!==si||p.id!==pi){delete db().offers[key];toast('Richiesta ritirata');mailbox();return}
   if(state.system!==si||state.mode!=='system'||!inRange(p)){toast('Raggiungi il mercato di '+p.name);return}
   if(state.cargo[good]<qty){toast('Servono '+qty+' unità di '+goods[good]+' in stiva');return}
   if(a.bank[a.account]<credits){toast(a.name+' non dispone più dei fondi necessari');return}
   state.cargo[good]-=qty;p.stock[good]+=qty;state.credits+=credits;a.bank[a.account]-=credits;
   observe(key,'trade',qty);
   log('📦 '+a.name+' ha acquistato '+qty+' unità di '+goods[good]+' dalla tua flotta');
  }
  delete db().offers[key];m.next=state.day+9;save(0,false);mailbox();
 }
 function offerRow(key,offer){
  const a=actor(key);
  if(!a)return '';
  const p=offer.kind==='order'?systems[offer.si]?.planets[offer.pi]:null;
  return '<div class="line"><span><b>'+esc(a.name)+'</b><small>'+esc(label(offer))+
   (p?' · '+esc(p.name)+' ('+esc(systems[offer.si].name)+')':'')+' · fino al giorno '+offer.until+'</small></span>'+
   '<div class="chips">'+btn('Accetta',()=>respond(key,offer,true))+
   (p?btn('Vai sul posto',()=>{
    if(offerFor(key)!==offer)return mailbox();
    if(window.__sandboxOffers)window.__sandboxOffers.visitMarket(offer.si,offer.pi,mailbox);
    else showSystem(offer.si);
   }):'')+btn('Rifiuta',()=>respond(key,offer,false))+'</div></div>';
 }
 function mailbox(){
  const rows=Object.entries(db().offers).filter(([key])=>offerFor(key));
  const recent=Object.values(db().ties).sort((a,b)=>b.day-a.day).slice(0,5);
  const notices=(state.log||[]).slice(0,20);
  const sandboxRow=window.__sandboxOffers?.row()||'';
  openMenu('politicalAI',mailbox,'<h2>Notifiche</h2><h3>Proposte e offerte</h3>'+sandboxRow+
   (rows.length?rows.map(([key,offer])=>offerRow(key,offer)).join(''):sandboxRow?'':'<p>Nessuna proposta in attesa.</p>')+
   (recent.length?'<h3>Scambi tra fazioni</h3>'+recent.map(t=>'<p>'+esc(t.message)+'</p>').join(''):'')+
   '<h3>Registro recente</h3>'+(notices.length?notices.map(notice=>'<p>'+esc(notice)+'</p>').join(''):'<p>Nessuna notifica recente.</p>'));
 }

 function knownActors(){
  const keys=new Set(Object.keys(db().actors).filter(key=>db().actors[key].contact));
  const here=current();
  if(here.owner>=0)keys.add(civKey(here.owner));
  for(const p of here.planets){
   if(p.population>0&&p.owner>=0)keys.add(civKey(p.owner));
  }
  for(const [id] of companyCatalog)if(companyState(id).world?.startsWith(here.id+':'))keys.add(businessKey(id));
  for(const rival of state.live?.rivals||[])if(rival.alive&&rival.si===here.id)keys.add(houseKey(rival.id));
  for(const key of Object.keys(state.military?.fronts||{}))if(window.__military.campaign(key))keys.add(key);
  return [...keys].map(actor).filter(Boolean);
 }
 function softTrade(list){
  if(state.day%4||list.length<2)return;
  // Registra scambi effettivi nei mercati. I conflitti e le alleanze seguono il simulatore esistente.
  const source=list.filter(a=>!a.war).sort((a,b)=>a.key.localeCompare(b.key));
  if(source.length<2)return;
  const from=source[Math.floor(state.day/4)%source.length],p=marketWorld(from);
  if(!p)return;
  const pair=to=>[from.key,to.key].sort().join('|');
  const ranking=to=>dist(systems[from.home],systems[to.home])-(db().ties[pair(to)]?.volume||0)*8;
  const candidates=source.filter(a=>a.key!==from.key&&a.home!==from.home&&systems[a.home]&&dist(systems[from.home],systems[a.home])<2800)
   .sort((a,b)=>ranking(a)-ranking(b));
  for(const to of candidates){
   if(from.type==='civ'&&to.type==='civ'&&(expansion().relations[relationKey(from.id,to.id)]==='guerra'||
     Math.min(civs[from.id].relations[to.id]||0,civs[to.id].relations[from.id]||0)<-20))continue;
   if(from.type==='company'&&to.type==='company'&&from.bank.wars.includes(to.id))continue;
   const dest=marketWorld(to);
   if(!dest||dest===p)continue;
   const good=goods.findIndex((_,g)=>p.stock[g]>64&&dest.stock[g]<45);
   if(good<0)continue;
   const qty=3,price=qty*commodityValues[good];
   if(to.bank[to.account]<price*2)continue;
   p.stock[good]-=qty;dest.stock[good]+=qty;from.bank[from.account]+=price;to.bank[to.account]-=price;
   const key=pair(to),volume=Math.min(48,(db().ties[key]?.volume||0)+qty);
   db().ties[key]={day:state.day,volume,message:from.name+' ha venduto '+qty+' unità di '+goods[good]+' a '+to.name};
   if(from.type==='civ'&&to.type==='civ'){
    for(const [a,b] of [[from.id,to.id],[to.id,from.id]]){
     const score=civs[a].relations[b]||0;
     if(score<35)civs[a].relations[b]=score+1;
    }
   }
   const ties=Object.entries(db().ties).sort((a,b)=>a[1].day-b[1].day);
   if(ties.length>32)delete db().ties[ties[0][0]];
   break;
  }
 }
 function decide(){
  const d=db();
  if(d.lastDay===state.day)return;
  d.lastDay=state.day;
  for(const [key,offer] of Object.entries(d.offers)){
   const a=actor(key);
   if(!a||offer.until<state.day||(offer.kind==='order'&&a.war)||
      (offer.kind==='peace'&&!window.__military.campaign(key)))delete d.offers[key];
  }
  const agents=knownActors();
  if(state.day%4===0){
   const keys=[...civs.map((_,i)=>civKey(i)),...companyCatalog.map(([id])=>businessKey(id)),
    ...window.dynastyPeople().map(p=>houseKey(p.id))];
   softTrade(keys.map(actor).filter(Boolean));
  }
  if(Object.keys(d.offers).length>=5||!agents.length)return;
  const start=state.day%agents.length;
  for(let i=0;i<agents.length;i++){
   const a=agents[(i+start)%agents.length],m=memory(a.key);
   if(d.offers[a.key]||m.next>state.day)continue;
   const offer=proposal(a,m);
   if(!offer)continue;
   d.offers[a.key]={...offer,until:state.day+6};
   m.next=state.day+8;
   toast('📨 Nuova proposta da '+a.name+' · Contatti e proposte');
   break;
  }
 }
 const dayTick=daily;
 daily=function(){const result=dayTick.apply(this,arguments);decide();return result};
 const transact=trade;
 trade=function(g,qty,p){
  const before=state.cargo[g],si=state.system;
  const result=transact.apply(this,arguments),volume=Math.abs(state.cargo[g]-before);
  if(volume>0){
   const owner=p?p.owner:systems[si].owner,business=p&&worldCompany(si,p);
   if(owner>=0)observe(civKey(owner),'trade',volume);
   if(business)observe(businessKey(business),'trade',volume);
  }
  return result;
 };
 const supply=supplyCompany;
 supplyCompany=function(id){
  const before=state.cargo[0],result=supply.apply(this,arguments);
  if(state.cargo[0]<before)observe(businessKey(id),'trade',before-state.cargo[0]);
  return result;
 };
 const purchase=buyCompanyProduct;
 buyCompanyProduct=function(id){
  const before=companyState(id)?.stock,result=purchase.apply(this,arguments);
  if(companyState(id)?.stock<before)observe(businessKey(id),'trade');
  return result;
 };
 function section(key){
  const a=actor(key);
  if(!a)return '';
  const m=memory(key),score=trust(a,m),offer=offerFor(key);
  m.contact=true;
  return '<h3>Relazione con te</h3><p>Personalità '+PROFILES[a.style].label+' · Fiducia '+score+'/100</p>'+
   (m.events.length?'<details><summary>Memoria delle interazioni</summary><ul>'+m.events.map(([day,event])=>
    '<li>Giorno '+day+' · '+EVENTS[event]+'</li>').join('')+'</ul></details>':'')+
   (offer?offerRow(key,offer):'')+btn('Contatti e proposte',mailbox);
 }
 const open=openMenu;
 openMenu=function(id,show,html){
  if(typeof id==='string'){
   const [kind,key]=id.split(':');
   if(kind==='showSociety')html+=section(civKey(key));
   if(kind==='dynasty'||kind==='rival')html+=section(houseKey(key));
   if(kind==='company')html+=section(businessKey(key));
   if(id==='galacticDiplomacy'||id==='companies'||id==='dynasties'){
    const pending=Object.keys(db().offers).filter(offerFor).length;
    const action=btn('📨 Contatti e proposte'+(pending?' ('+pending+')':''),mailbox);
    html=html.replace('</h2>','</h2>'+action);
   }
  }
  return open.call(this,id,show,html);
 };
 window.__politicalAI={observe,mailbox,pending:()=>Object.keys(db().offers).filter(offerFor).length+(window.__sandboxOffers?.pending()||0)};
})();
