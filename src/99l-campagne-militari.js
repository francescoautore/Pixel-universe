/* Guarnigioni orbitali, cantieri ed offensive delle civiltà e delle casate. */
(function(){
 'use strict';
 const CLASSES=[
  {name:'Corvetta',hull:78,shield:18,power:21,cost:22,points:10},
  {name:'Fregata',hull:112,shield:32,power:33,cost:35,points:17},
  {name:'Cacciatorpediniere',hull:164,shield:44,power:50,cost:56,points:27},
  {name:'Incrociatore',hull:245,shield:70,power:80,cost:88,points:43},
  {name:'Corazzata',hull:390,shield:102,power:135,cost:141,points:68},
  {name:'Portacaccia',hull:330,shield:90,power:93,cost:165,points:78}
 ];
 const VASSAL_DAYS=14;
 const record=()=>state.military??={fronts:{},orbital:{},protectorates:{},subjugated:{}};
 const keyFor=(id,house=false)=>(house?'npc:':'civ:')+id;
 const civId=key=>Number(key.split(':')[1]);
 const houseKey=key=>key.startsWith('npc:');
 const companyKey=key=>key.startsWith('company:');
 const privateKey=key=>houseKey(key)||companyKey(key);
 const companyId=key=>key.slice(8);
 const company=key=>companyState(companyId(key));
 const person=key=>window.dynastyPeople()[civId(key)];
 const power=types=>types.reduce((sum,tier)=>sum+CLASSES[tier].points,0);
 const fmt=n=>Math.round(n).toLocaleString('it-IT');
 const active=key=>state.military?.fronts[key]?.retaliating===true&&
  (houseKey(key)|| (companyKey(key)?company(key)?.playerWar:expansion().playerWars?.[civId(key)]===true));
 function homeOf(key){
  if(companyKey(key))return companyCatalog.find(row=>row[0]===companyId(key))[4];
  return houseKey(key)?person(key).home:civs[civId(key)].capital;
 }
 function faction(key){return privateKey(key)?systems[homeOf(key)]?.owner??-1:civId(key)}
 function militaryName(key){
  if(companyKey(key))return companyCatalog.find(row=>row[0]===companyId(key))[1];
  return houseKey(key)?person(key).org:civs[civId(key)].name;
 }
 function wealthOf(key){
  return Math.max(0,companyKey(key)?company(key).treasury:houseKey(key)?person(key).cash:civs[civId(key)].wealth);
 }
 function fund(key,amount){
  if(companyKey(key))company(key).treasury+=amount;
  else if(houseKey(key))person(key).cash+=amount;
  else civs[civId(key)].wealth+=amount;
 }
 function changeFleet(key,amount){
  if(privateKey(key)){
   const owner=companyKey(key)?company(key):person(key);
   owner.fleet=Math.max(0,owner.fleet+amount);
  }else{
   const civ=civs[civId(key)];
   civ.fleetStrength=Math.max(0,civ.fleetStrength+amount*(amount<0?2:1));
  }
 }
 function ceiling(key){
  const wealth=wealthOf(key);
  const thresholds=companyKey(key)?[1500,3500,7500,15000,30000]:
   houseKey(key)?[150000,1000000,5000000,25000000,65000000]:[260,480,780,1350,2300];
  return thresholds.filter(value=>wealth>=value).length;
 }
 function shipTier(top,index){
  if(top>=5&&index%7===0)return 5;
  return Math.max(0,Math.min(4,top)-(index%4===0?0:index%2===0?1:2));
 }
 function roster(count,quality){
  return Array.from({length:count},(_,i)=>shipTier(quality,i));
 }
 function initialCount(key){
  if(privateKey(key))return Math.min(96,Math.max(0,(companyKey(key)?company(key):person(key)).fleet));
  return Math.max(8,Math.min(48,Math.round((civs[civId(key)].fleetStrength||0)*.46)));
 }
 function front(key){
  return record().fronts[key]??={ships:roster(initialCount(key),ceiling(key)),next:state.day+2,sorties:0};
 }
 function privateRoster(key){
  const f=front(key);
  const available=Math.max(0,initialCount(key)-(f.wave?.ships.length||0));
  while(f.ships.length<available)f.ships.push(shipTier(ceiling(key),f.ships.length));
  if(f.ships.length>available)f.ships.length=available;
  return f.ships;
 }
 function shipOf(tier,fac,index){
  const c=CLASSES[tier],carrier=tier===5,role=carrier?'Portaerei':tier?'Militare':'Pattuglia',color=civs[fac]?.color||'#b9dbfb';
  return {
   name:c.name+' '+(index+1),tier,hull:c.hull,shield:c.shield,power:c.power,
   agility:carrier?.67:1.13-tier*.09,torpedoes:tier>=2,
   sprite:npcSprite(fac,color,role,index),
   ...combatClassFrame(1+tier*.27,carrier,carrier?5:0,tier)
  };
 }
 function formationOf(types,fac){return types.map((tier,index)=>shipOf(tier,fac,index))}
 function orbitalFleet(p){
  const enemy=p?p.owner:current().owner;
  if((p&&(p.gone||p.population<=0||ownedPlanet(state.system,p)))||!civs[enemy])return null;
  const key=state.system+':'+(p?.id??'station'),c=civs[enemy],ledger=record().orbital;
  // La guarnigione dipende dalla popolazione e dal ruolo del pianeta o dello scalo.
  const count=p?8+Number(p.population>=15000)*3+Number(p.population>=40000)*3+Number(c.capital===state.system)*2:6;
  if(ledger[key]?.owner!==enemy)ledger[key]={owner:enemy,ships:roster(count,ceiling(keyFor(enemy)))};
  const ships=ledger[key].ships,center=p?planetPos(p):stationPos();
  const radius=p?p.size*systemPlanetScale:36;
  const enemyShips=formationOf(ships,enemy).map((ship,index)=>{
   const angle=index*2.399+state.playtime*.00003,d=radius+104+index%3*53;
   return {...ship,worldStart:{x:center.x+Math.cos(angle)*d,y:center.y+Math.sin(angle)*d,angle:angle+Math.PI/2}};
  });
  return {enemy,name:c.name,color:c.color,count:ships.length,
   reward:Math.round(power(ships)*1.5),garrisonKey:key,enemyShips};
 }
 orbitalDefenseProfile=orbitalFleet;
 const startOrbit=startBattle;
 startBattle=function(p){
  if(state.system===charterSystemId||battle&&!battle.result)return startOrbit.apply(this,arguments);
  const defense=orbitalDefenseProfile(p);
  if(defense&&!defense.enemyShips.length&&inRange(p)){
   if(p){groundInit();state.orbitalWins[state.system+':'+p.id]=true;save(0,false)}
   toast('Orbita libera · nessuna nave di difesa operativa');return;
  }
  return startOrbit.apply(this,arguments);
 };
 // L'Eclisse conserva l'avanguardia della storia. Le altre civiltà inviano flotte radunate.
 refreshBorderReinforcements=function(){
  const eclipse=frontierArm.includes(state.system)&&eclipseNextSystem()===state.system?frontierFaction():null;
  const add=(fac,detail)=>traffic.push({id:traffic.length,role:'Militare',faction:fac,...detail,
   from:0,to:0,progress:0,hp:95,loot:45,cooldown:0});
  if(eclipse!=null&&!traffic.some(n=>n.frontierDispatch===eclipse))add(eclipse,{frontierDispatch:eclipse});
 };

 const notify=msg=>{log(msg);toast(msg)};
 function beginRetaliation(key){
  window.__politicalAI?.observe(key,'attack');
  if(active(key))return;
  endHostilities(key);
  const f=front(key);
  if(companyKey(key))company(key).playerWar=true;
  f.retaliating=true;f.defeats=0;
  f.next=state.day+2;
  notify('⚔️ '+militaryName(key)+' mobilita la flotta in risposta al tuo attacco');
  save(0,false);
 }
 // Il solo stato diplomatico di guerra non costituisce un attacco.
 const assaultKinds=new Set(['orbital','contact','seatGuard','megastation']);
 const deploy=deployBattle;
 deployBattle=function(config){
  const before=battle,result=deploy.apply(this,arguments),b=battle;
  if(b&&b!==before&&!b.result&&assaultKinds.has(b.kind)){
   if(civs[b.enemy]&&expansion().playerWars?.[b.enemy])beginRetaliation(keyFor(b.enemy));
   const planet=b.kind==='orbital'&&systems[b.system]?.planets[b.planetId];
   const business=planet&&worldCompany(b.system,planet);
   if(business)beginRetaliation('company:'+business);
  }
  return result;
 };
 const fire=firePlanetWeapon;
 firePlanetWeapon=function(p){
  const owner=p?.owner,population=p?.population,gone=p?.gone;
  const business=p&&worldCompany(state.system,p);
  const result=fire.apply(this,arguments);
  if(p&&p.owner===-1&&p.population===0&&(owner!==p.owner||population!==p.population||gone!==p.gone)){
   if(civs[owner]&&expansion().playerWars?.[owner])beginRetaliation(keyFor(owner));
   if(business)beginRetaliation('company:'+business);
  }
  return result;
 };
 const raid=raidCompany;
 raidCompany=function(id){
  const target=companyState(id),stock=target?.stock;
  const result=raid.apply(this,arguments);
  if(target?.stock<stock){beginRetaliation('company:'+id);companyMenu(id)}
  return result;
 };
 const ceasefire=companyPeace;
 companyPeace=function(id){
  const result=ceasefire.apply(this,arguments),key='company:'+id;
  if(!active(key)&&state.military?.fronts[key]?.retaliating){
   endHostilities(key);save(0,false);companyMenu(id);
  }
  return result;
 };
 const borderEnemy=frontierEnemy;
 frontierEnemy=function(si,fac,company){
  if(company)return active('company:'+company)&&borderEnemy.apply(this,arguments);
  if(fac===-1||(fac===frontierFaction()&&frontierArm.includes(si)&&eclipseNextSystem()===si)){
   return borderEnemy.apply(this,arguments);
  }
  return active(keyFor(fac))&&borderEnemy.apply(this,arguments);
 };
 // Le incursioni di pirati e storia usano ancora la difesa passiva. Le spedizioni si risolvono qui.
 const needs=defenseNeed;
 defenseNeed=function(key){
  const report=needs.apply(this,arguments);
  if(!report)return report;
  const navy='Flotta '+civs[systems[report.si].owner]?.name;
  report.reports=report.reports.filter(([name])=>name!==navy&&!companyCatalog.some(row=>row[1]===name));
  report.threat=Math.ceil(report.reports.reduce((sum,[,power])=>sum+power,0));
  report.request=Math.max(0,report.threat-report.existing)*18;
  return report;
 };
 function build(key,f){
  const rich=ceiling(key),cash=wealthOf(key),house=houseKey(key),business=companyKey(key);
  let budget=Math.min(cash,Math.max(house?0:CLASSES[0].cost,Math.floor(cash*(house?.025:.18))));
  const cap=house?96:business?60:54;
  const rate=house?2+rich:1+Math.ceil(rich/2);
  let built=0;
  for(let i=0;i<rate&&f.ships.length+(f.wave?.ships.length||0)<cap;i++){
   const tier=shipTier(rich,state.day+i),cost=CLASSES[tier].cost*(house?160:business?12:1);
   if(cost>budget)break;
   fund(key,-cost);budget-=cost;f.ships.push(tier);built++;
  }
  changeFleet(key,built);
 }
 function coloniesAt(si){
  return state.owned.filter(key=>{
   const [system,planet]=key.split(':').map(Number),p=systems[system]?.planets[planet];
   return system===si&&p&&!p.gone&&p.population>0;
  });
 }
 function defenses(keys){
  const expansionFunds=expansion().defenses||{};
  return keys.reduce((sum,key)=>sum+24+(state.colonies?.[key]?.defense||0)*9+(expansionFunds[key]||0)*3,0);
 }
 function targetOf(key,f){
  const candidate=[...new Set(state.owned.map(planet=>Number(planet.split(':')[0])))];
  const home=systems[homeOf(key)]||current();
  const options=candidate.map(si=>{
   const keys=coloniesAt(si).filter(planet=>!record().protectorates[planet]);
   const distance=dist(home,systems[si]),yearsSince=state.day-(f.repulsed?.[si]??-100);
   return {si,keys,score:keys.length*90-defenses(keys)*.55-distance/300-(yearsSince<6?100:0)};
  }).filter(c=>c.keys.length&&c.si!==charterSystemId);
  options.sort((a,b)=>b.score-a.score||a.si-b.si);
  return options[0]||{si:state.system,keys:[]};
 }
 function dispatch(key,f){
  const min=6;
  if(f.ships.length<min||state.day<f.next||record().subjugated[key])return;
  const {si,keys}=targetOf(key,f);
  if(si===charterSystemId)return;
  const rich=ceiling(key),target=Math.min(19,Math.max(min,7+rich+keys.length,Math.ceil(defenses(keys)/70)));
  if(f.ships.length<target&&state.day<f.next+3)return;
  f.ships.sort((a,b)=>b-a);
  const ships=f.ships.splice(0,target);
  f.wave={si,ships,arrives:state.day+2,deadline:state.day+5,colony:keys.length>0};
  f.sorties++;
  notify('🚨 '+militaryName(key)+' ha radunato '+ships.length+' navi dirette a '+systems[si].name+' · arrivo tra 2 giorni');
 }
 function impose(key,wave){
  const keys=coloniesAt(wave.si).filter(planet=>!record().protectorates[planet]);
  const rich=ceiling(key),rate=Math.min(.48,.16+rich*.06);
  for(const planet of keys){
   record().protectorates[planet]={key,rate};
   const [si,pi]=planet.split(':').map(Number),p=systems[si].planets[pi];
   const ground=surfaceData(si,pi);
   ground.damage=Math.min(95,(ground.damage||0)+Math.round(rate*60));
   notify('⚑ '+p.name+' è sotto il controllo di '+militaryName(key)+' · tributo '+Math.round(rate*100)+'%');
  }
  const remaining=state.owned.some(planet=>!record().protectorates[planet]);
  if(!remaining){
   record().subjugated[key]={rate,until:state.day+VASSAL_DAYS};
   notify('⚑ Sei stato assoggettato da '+militaryName(key)+' · puoi trattare la pace o riprendere la guerra dopo 14 giorni');
  }
 }
 function resolve(key,f,ships,outcome){
  const wave=f.wave;
  const losses=wave.ships.length-ships.length;
  changeFleet(key,-losses);
  f.ships.push(...ships);
  delete f.wave;
  f.next=state.day+2;
  if(outcome==='victory'){
   f.defeats=(f.defeats||0)+1;
   (f.repulsed??={})[wave.si]=state.day;
   for(const p of coloniesAt(wave.si)){
    if(record().protectorates[p]?.key===key)delete record().protectorates[p];
   }
   if(f.defeats>=3&&f.ships.length<6){
    if(companyKey(key)){company(key).playerWar=false;company(key).rep=-8}
    else if(!houseKey(key)){
     delete expansion().playerWars[civId(key)];
     playerTreatyRecord(civId(key)).peace=true;
    }
    endHostilities(key);
    f.defeats=0;
    notify('🏳️ '+militaryName(key)+' accetta la tregua dopo aver perso la flotta offensiva');
   }
  }else if(outcome==='defeat'||outcome==='surrender'){f.defeats=0;impose(key,wave)}
 }
 function resolveRemote(key,f){
  const wave=f.wave,keys=coloniesAt(wave.si);
  if(!keys.length){resolve(key,f,wave.ships,'withdrawn');return}
  const defense=defenses(keys),attack=power(wave.ships);
  const losses=Math.min(wave.ships.length,Math.floor(wave.ships.length*defense/(attack*1.35)));
  resolve(key,f,wave.ships.slice(0,wave.ships.length-losses),defense>=attack?'victory':'defeat');
  if(defense>=attack)notify('🛡️ Le difese di '+systems[wave.si].name+' respingono '+militaryName(key));
 }
 function endHostilities(key){
  const f=record().fronts[key];
  if(f){
   if(f.wave){f.ships.push(...f.wave.ships);delete f.wave}
   delete f.hostile;
   delete f.retaliating;
  }
  for(const [planet,v] of Object.entries(record().protectorates)){
   if(v.key===key)delete record().protectorates[planet];
  }
  delete record().subjugated[key];
 }
 function tributes(){
  for(const [planet,v] of Object.entries(record().protectorates)){
   if(!state.owned.includes(planet)||!active(v.key)){delete record().protectorates[planet];continue}
   const paid=Math.min(state.credits,Math.round(colonyRevenue(state.colonies?.[planet])*v.rate));
   state.credits-=paid;fund(v.key,paid);
  }
  for(const [key,v] of Object.entries(record().subjugated)){
   if(!active(key)){delete record().subjugated[key];continue}
   const paid=Math.min(state.credits,Math.max(1,Math.floor(state.credits*v.rate*.05)));
   state.credits-=paid;fund(key,paid);
  }
 }
 function campaignDay(){
  for(const [key,f] of Object.entries(record().fronts)){
   if(!active(key)){if(f.hostile||f.retaliating||f.wave)endHostilities(key);continue}
   if(privateKey(key))privateRoster(key);
   build(key,f);
   if(f.wave&&state.day>=f.wave.deadline){
    if(f.wave.colony)resolveRemote(key,f);
    else {
     const next=targetOf(key,f);
     f.wave.si=next.si;f.wave.colony=next.keys.length>0;f.wave.deadline=state.day+3;
    }
   }
   if(!f.wave&&!record().subjugated[key])dispatch(key,f);
  }
  tributes();
 }
 const dayTick=daily;
 daily=function(){const r=dayTick.apply(this,arguments);campaignDay();return r};
 function battleForWave(key){
  const f=front(key),wave=f.wave;
  if(!active(key)||!wave||state.day<wave.arrives||state.system!==wave.si||battle&&!battle.result)return;
  const fac=faction(key);
  deployBattle({kind:'warOffensive',militaryKey:key,enemy:fac,enemyShips:formationOf(wave.ships,fac),
   name:'Offensiva · '+militaryName(key),reward:Math.round(power(wave.ships)*1.5)});
 }
 let nextCheck=0;
 const update=updateTraffic;
 updateTraffic=function(){
  const r=update.apply(this,arguments);
  if(state.playtime<nextCheck&&state.playtime>=nextCheck-1000)return r;
  nextCheck=state.playtime+1000;
  if(state.mode!=='system'||window.__menuHold||overlay.classList.contains('show')||surfaceEl.classList.contains('active')||
     battle||state.system===charterSystemId)return r;
  const hero=window.__heroTest?.hero?.();
  if(hero&&(hero.adrift||hero.cloning||!hero.alive))return r;
  for(const [key,f] of Object.entries(record().fronts)){
   if(active(key)&&f.wave?.si===state.system&&state.day>=f.wave.arrives){battleForWave(key);break}
  }
  return r;
 };
 const finish=finishBattle;
 finishBattle=function(outcome){
  const b=battle;
  if(!b||b.result)return finish.apply(this,arguments);
  if(b.garrisonKey){
   record().orbital[b.garrisonKey].ships=b.enemies.filter(u=>u.hull>0).map(u=>u.tier);
  }
  if(b.militaryKey&&b.kind==='warOffensive'){
   const f=front(b.militaryKey);
   if(f.wave){
    const survivors=b.enemies.filter(u=>u.hull>0||u.fled).map(u=>u.tier);
    if(outcome==='retreat'&&survivors.length){
     f.wave.ships=survivors;f.wave.arrives=state.day+1;
     const lost=b.enemies.length-survivors.length;
     changeFleet(b.militaryKey,-lost);
    }else resolve(b.militaryKey,f,survivors,outcome==='retreat'?'victory':outcome);
   }
  }
  return finish.apply(this,arguments);
 };
 function describe(key){
  const f=front(key),ships=privateKey(key)?privateRoster(key):f.ships;
  const dispatched=f.wave?.ships||[],all=[...ships,...dispatched];
  return all.length+' navi militari · '+fmt(power(all))+' punti flotta';
 }
 function status(key){
  const f=front(key),wave=f.wave,v=record().subjugated[key];
  if(v)return '<p>Protettorato · tributo '+Math.round(v.rate*100)+'%</p>'+
   (state.day>=v.until?btn('Riprendi la guerra',()=>{
    for(const [planet,protector] of Object.entries(record().protectorates)){
     if(protector.key===key)delete record().protectorates[planet];
    }
    delete record().subjugated[key];f.next=state.day+2;save(0,false);
    if(companyKey(key))companyMenu(companyId(key));
    else if(houseKey(key))window.dynastyMenu(true);
    else showSociety(civId(key));
   }):'');
  if(!active(key))return '';
  return wave?'<p>Offensiva verso '+escapeBattleText(systems[wave.si].name)+' · '+wave.ships.length+' navi · giorno '+wave.arrives+'</p>'+
   (wave.si===state.system&&state.day>=wave.arrives?btn('Intercetta la flotta',()=>{close();battleForWave(key)}):''):
   '<p>Mobilitazione in corso · '+f.ships.length+' navi disponibili</p>';
 }
 function attackHouse(id,starts){
  if(battle&&!battle.result)return;
  const key=keyFor(id,true),p=person(key);
  const ships=privateRoster(key);
  if(!ships.length){toast('La casata non ha navi operative');return}
  const before=battle;
  close();
  const fac=faction(key),enemyShips=formationOf(ships.slice(0,18),fac);
  if(starts){
   enemyShips.forEach((u,i)=>{u.worldStart={x:starts.x-Math.cos(starts.a)*i*25,y:starts.y-Math.sin(starts.a)*i*25,angle:starts.a}});
  }
  deployBattle({kind:'dynasty',dynastyId:id,id:17000+id,enemy:fac,enemyShips,
   militaryKey:key,name:p.org,reward:0,color:civs[fac]?.color||'#b9dbfb'});
  if(battle&&battle!==before&&battle.kind==='dynasty')beginRetaliation(key);
 }
 function houseLoss(id,losses){
  const f=front(keyFor(id,true));
  for(const slot of losses.sort((a,b)=>b-a))f.ships.splice(slot,1);
 }
 const diplomacyMenu=diplomacy;
 diplomacy=function(id,kind){
  const r=diplomacyMenu.apply(this,arguments),key=keyFor(id);
  if(kind==='peace'&&!active(key)&&record().fronts[key]?.retaliating){endHostilities(key);save(0,false);showSociety(id)}
  return r;
 };
 const open=openMenu;
 openMenu=function(id,fn,html){
  if(typeof id==='string'&&id.startsWith('showSociety:')){
   const key=keyFor(Number(id.slice(12)));
   html+='<h3>Forze militari</h3><p>'+describe(key)+'</p>'+status(key);
  }
  if(typeof id==='string'&&id.startsWith('company:')){
   html+='<h3>Forze militari</h3><p>'+describe(id)+'</p>'+status(id);
  }
  if(typeof id==='string'&&id.startsWith('showColony:')){
   const p=record().protectorates[id.slice(11)];
   if(p)html+='<p>⚑ Protettorato di '+escapeBattleText(militaryName(p.key))+' · tributo '+Math.round(p.rate*100)+'% del reddito</p>';
  }
  return open.call(this,id,fn,html);
 };
 const show=showBattle;
 showBattle=function(){
  const r=show.apply(this,arguments),b=battle;
  if(b?.kind==='warOffensive'&&!b.result){
   const actions=battleHud().querySelector('.bh-actions');
   if(actions&&!actions.querySelector('.war-surrender')){
    const button=document.createElement('button');
    button.className='war-surrender';button.textContent='Arrenditi';
    button.onclick=()=>{
     if(battle!==b||b.result||b.ending||!confirm('Accettare il protettorato di '+militaryName(b.militaryKey)+'?'))return;
     const f=front(b.militaryKey);
     if(!f.wave)return;
     resolve(b.militaryKey,f,b.enemies.filter(u=>u.hull>0||u.fled).map(u=>u.tier),'surrender');
     finishBattle('retreat');b.result='Resa · protettorato accettato';showBattle();
    };
    actions.appendChild(button);
   }
  }
  return r;
 };
 window.__military={
  describeHouse:id=>describe(keyFor(id,true)),
  houseStatus:id=>status(keyFor(id,true)),
  attackHouse,houseLoss,
  peaceHouse(id){
   const key=keyFor(id,true),p=person(key),cost=Math.max(250,Math.min(3500,Math.round(p.cash*.0001)));
   if(!active(key)||state.credits<cost){toast('Servono '+fmt(cost)+' cr per la tregua');return}
   if(!confirm('Firmare una tregua con '+p.org+' per '+fmt(cost)+' cr?'))return;
   state.credits-=cost;p.cash+=cost;endHostilities(key);save(0,false);return true;
  },
  campaign:key=>{
   const f=state.military?.fronts[key];
   return active(key)&&f?{defeats:f.defeats||0,ships:f.ships.length+(f.wave?.ships.length||0)}:null;
  },
  acceptTruce(key,price){
   if(!active(key)||state.credits<price)return false;
   state.credits-=price;fund(key,price);
   if(companyKey(key)){company(key).playerWar=false;company(key).rep=Math.max(-10,company(key).rep)}
   else if(!houseKey(key)){
    delete expansion().playerWars[civId(key)];
    playerTreatyRecord(civId(key)).peace=true;
    improvePlayerStanding(civId(key),8);
   }
   endHostilities(key);
   return true;
  },
  houseHostile:id=>active(keyFor(id,true)),
  companyHostile:id=>active('company:'+id),
  civHostile:id=>active(keyFor(id)),
  occupying:key=>{
   const occupation=state.military?.protectorates[key];
   return !!occupation&&active(occupation.key);
  }
 };
})();
