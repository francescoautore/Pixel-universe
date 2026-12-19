/* ═══ v5.9.15 · Il pianeta si gestisce tutto dall'orbita ═══
   - «Gestisci colonia» mostra in cima i BISOGNI del pianeta (cibo, energia, case, danni, ordine, difese, governatore),
     cosa serve per risolverli, e il bilancio giornaliero ENTRATE / USCITE.
   - Da lì si aprono senza sbarcare: città e infrastrutture, cantiere navale, fabbriche, stazione orbitale, ricostruzione.
   - Gestione automatica per pianeta (attiva di serie): ogni giorno ripara, bilancia energia e cibo, costruisce case,
     difese quando serve e investe nel reddito, tenendo una riserva di crediti. Si può sempre costruire a mano. ═══ */
(function(){
 if(typeof showColony!=='function')return;
 const cr=n=>(Math.round(n)).toLocaleString('it-IT')+' cr';
 const keyOf=(si,pi)=>si+':'+pi;
 const levels=['Poco','Media','Forte'],shares=[.10,.30,.60],interval=[5,2,1];
 function level(key){return state.colonyBudget?.[key]??1}
 function autoOn(key){state.autoColony??={};return state.autoColony[key]!==false}
 function autoLog(key,t){state.autoColonyLog??={};const l=state.autoColonyLog[key]??=[];l.unshift('G'+state.day+' · '+t);l.length=Math.min(l.length,6)}
 function spentAdd(key,v){state.autoColonySpent??={};const s=state.autoColonySpent[key]??={};s[state.day]=(s[state.day]||0)+v;for(const d in s)if(+d<state.day-7)delete s[d]}
 function spentWeek(key){const s=(state.autoColonySpent||{})[key]||{};let t=0;for(const d in s)if(+d>state.day-7)t+=s[d];return t}
 function infraPrice(d,kind){const it=infraDefs[kind],lv=d.infra[kind];return it.cost+lv*Math.round(it.cost*.65)}
 function colPrice(c,type){return 180+(c[type]||0)*220}
 // ---- quadro del pianeta ----
 function report(si,pi){
  const key=keyOf(si,pi),p=systems[si].planets[pi],d=infraData(si,pi),a=d.infra,prod=infraProduction(d);
  state.colonies??={};const c=state.colonies[key]??={mine:0,industry:0,defense:0};
  const needFarm=Math.ceil(Math.max(0,Math.ceil(p.population/25000))/2),occ=state.occupations?.[key];
  let threat=false;try{threat=!!activeStarFrontier(si)}catch(e){}
  initGov();const g=state.governance,st=g.staff.find(x=>x.id===g.assignments[key]);
  const needs=[];
  const N=(ok,icon,title,detail,fix)=>needs.push({ok,icon,title,detail,fix});
  N(a.farm>=needFarm,'🌾','Cibo',a.farm+' fattorie · ne servono '+needFarm+' per '+p.population.toLocaleString('it-IT')+' abitanti',a.farm<needFarm?'Costruire fattorie':'');
  N(prod.energy>=0,'⚡','Energia','Prodotta '+prod.supply+' UE · fabbisogno '+prod.need+' UE'+(prod.energy<0?' · industrie al '+Math.round(prod.active*100)+'%':''),prod.energy<0?'Costruire centrali':'');
  N(a.housing>0,'🏠','Case',a.housing?'Quartieri liv. '+a.housing+' · la popolazione cresce ogni 5 giorni':'Nessun quartiere: la popolazione non cresce',a.housing?'':'Costruire quartieri');
  N(d.damage<=20,'🏗️','Danni',d.damage?'Città danneggiata al '+d.damage+'% · reddito ridotto':'Nessun danno',d.damage>20?'Ricostruire':'');
  if(occ)N(occ.unrest<50&&occ.loyalty>=40,'🗳️','Ordine pubblico','Lealtà '+Math.round(occ.loyalty)+' · Disordini '+Math.round(occ.unrest),occ.unrest>=50?'Governatore o politica «Sicurezza»':'');
  N(!threat||c.defense+(d.fort||0)>=3,'🛡️','Difese','Livello '+(c.defense+(d.fort||0))+(threat?' · l’Eclisse è al confine del sistema':''),threat&&c.defense+(d.fort||0)<3?'Migliorare le difese':'');
  N(!!st||!g.enabled,'🏛️','Governatore',st?st.name+(g.enabled?'':' (consiglio spento)'):'Nessuno',g.enabled&&!st?'Assegnare un governatore':'');
  N(d.prosperity>=40,'✨','Prosperità',Math.round(d.prosperity)+'%',d.prosperity<40?'Cibo ed energia in pari la fanno risalire':'');
  // bilancio giornaliero
  const inc=[],out=[];
  inc.push(['Miniere e industrie della colonia',colonyRevenue(c)]);
    for(const [caption,revenue] of [['Fabbriche cittadine',prod.factoryIncome],['Miniere cittadine',prod.mineIncome],['Spazioporti',prod.portIncome]]){
   if(revenue)inc.push([caption,revenue]);
  }
  const port=state.colonyPortTrade?.[key];
  if(a.port)inc.push(['Mercantili degli spazioporti · '+a.port+' · ultimo giorno',port?.last||0]);
  if(g.enabled&&st){const policy=govPolicies[g.policy]||govPolicies[0],overload=Math.max(0,govAssignedCount(st.id)-3),eff=Math.max(.25,(.55+st.skill/130)*(1-overload*.13)),base=colonyRevenue(c),b=Math.round(base*(policy.income*eff-1));
   if(b>=0)inc.push(['Governo di '+st.name,b]);else out.push(['Politica del governo',-b]);
   out.push(['Stipendio del governatore (quota)',Math.round(st.wage/Math.max(1,govAssignedCount(st.id)))])}
  const auto=spentWeek(key)/7;if(auto>0)out.push(['Gestione automatica (media 7 giorni)',auto]);
  const tin=inc.reduce((s,x)=>s+x[1],0),tout=out.reduce((s,x)=>s+x[1],0);
  let yard=null;try{const y=(state.yards||{})[key];if(y)yard=y}catch(e){}
  return {key,p,d,a,c,prod,needs,inc,out,tin,tout,yard,threat,occ};
 }
 function sectionHtml(si,pi){
  const r=report(si,pi),on=autoOn(r.key),lg=(state.autoColonyLog||{})[r.key]||[];
  const bad=r.needs.filter(n=>!n.ok);
  let h='<div class="colony-orbit" style="border:1px solid #3d5872;border-radius:6px;padding:6px 8px;margin:6px 0;background:#0e1a2a">';
  h+='<h3 style="margin:2px 0">🤖 Gestione automatica · '+(on?'<span style="color:#7fe9a8">attiva</span>':'<span style="color:#ffb08a">spenta</span>')+'</h3>';
  h+='<small class="muted">'+(on?'Ogni giorno ripara, porta in pari cibo ed energia, costruisce case e difese quando servono e investe nel reddito, tenendo sempre una riserva di crediti. Puoi comunque costruire a mano.':'Il pianeta resta com’è: costruisci tu dalle voci qui sotto.')+'</small>';
  h+='<div class="chips">'+btn(on?'⏸ Spegni gestione automatica':'▶ Attiva gestione automatica',()=>{state.autoColony??={};state.autoColony[r.key]=!on;save(0,false);showColony(si,pi)})+'</div>';
  const lev=level(r.key);
  h+='<label>Spesa automatica · '+levels[lev]+'<input aria-label="Spesa automatica" type="range" min="0" max="2" step="1" value="'+lev+'" onchange="setPlanetBudget('+si+','+pi+',this.value)"></label><small>Fino al '+Math.round(shares[lev]*100)+'% della cassa disponibile oltre la riserva, un intervento ogni '+interval[lev]+' giorni per pianeta.</small>';
  if(lg.length)h+='<small class="muted">'+lg.slice(0,3).join('<br>')+'</small>';
  h+='<h3 style="margin:8px 0 2px">📋 Bisogni del pianeta '+(bad.length?'<span style="color:#ffb08a">· '+bad.length+' da risolvere</span>':'<span style="color:#7fe9a8">· tutto in ordine</span>')+'</h3>';
  for(const n of r.needs)h+='<div class="line"><span>'+(n.ok?'✅':'⚠️')+' '+n.icon+' <b>'+n.title+'</b><small>'+n.detail+(n.fix?' · <b style="color:#ffd28a">Serve: '+n.fix+'</b>':'')+'</small></span></div>';
  h+='<h3 style="margin:8px 0 2px">💰 Entrate e spese al giorno</h3>';
  for(const [t,v] of r.inc)h+='<div class="line"><span>➕ '+t+'</span><b style="color:#7fe9a8">+'+cr(v)+'</b></div>';
  for(const [t,v] of r.out)h+='<div class="line"><span>➖ '+t+'</span><b style="color:#ffb08a">−'+cr(v)+'</b></div>';
  const net=r.tin-r.tout;h+='<div class="line"><span><b>Saldo</b></span><b style="color:'+(net>=0?'#7fe9a8':'#ff8a8a')+'">'+(net>=0?'+':'−')+cr(Math.abs(net))+'/giorno</b></div>';
  if(r.yard)h+='<small class="muted">🏭 Il cantiere ha incassato in tutto '+cr(r.yard.earned||0)+' vendendo '+(r.yard.sold||0)+' navi.</small>';
  h+='<h3 style="margin:8px 0 2px">🛰️ Gestisci dall’orbita</h3><div class="chips">'+
   btn('🏙️ Città e infrastrutture',()=>orbitInfra(si,pi))+
   btn('🏭 Cantiere navale',()=>{if(r.yard&&window.openYard){close();window.openYard(si,pi)}else industryMenu(si,pi)})+
   btn('⚙️ Fabbriche',()=>industryMenu(si,pi))+
   (window.orbitalStationMenu?btn('🛰️ Stazione orbitale',()=>window.orbitalStationMenu(r.key)):'')+
   (r.d.damage>0?btn('🔧 Ricostruisci · 120 cr',()=>{if(state.credits<120){toast('Crediti insufficienti');return}state.credits-=120;r.d.damage=Math.max(0,r.d.damage-30);r.d.buildings=(r.d.buildings||0)+1;save(0,false);updateUI();showColony(si,pi);toast('Ricostruzione completata • −120 cr')}):'')+
   '</div></div>';
  return h;
 }
 // città e infrastrutture senza sbarcare (stesso menu della superficie)
 function orbitInfra(si,pi){
  const key=keyOf(si,pi),p=systems[si].planets[pi],d=infraData(si,pi),prod=infraProduction(d);
  let html='<h2>🏙️ Sviluppo di '+p.name+'</h2><p>Prosperità '+Math.round(d.prosperity)+'% • Danni '+d.damage+'%<br>Produzione '+prod.income+' cr/giorno • Cibo '+prod.food+'</p>'+
   '<div class="infra-energy-summary"><h3>⚡ Energia del pianeta</h3><p>Prodotta <b>'+prod.supply+' UE</b> • Fabbisogno <b>'+prod.need+' UE</b><br>'+infraEnergyStatus(prod.energy)+'<br>Attività industriale '+Math.round(prod.active*100)+'%</p></div>';
  for(const [kind,item] of Object.entries(infraDefs)){const level=d.infra[kind],price=infraPrice(d,kind);
   const s=item.energySupply||0,n=item.energyNeed||0,ed=s?'Produce '+s*level+' UE ('+s+' per livello)':n?'Fabbisogno '+n*level+' UE ('+n+' per livello)':'Fabbisogno 0 UE';
   html+='<div class="line district-line"><img alt="" width="56" height="49" src="'+districtThumbnail(kind)+'"><span><b>'+item.label+' · Liv. '+level+'</b>'+(item.desc?'<small>'+item.desc+'</small>':'')+'<small class="infra-energy-detail">'+ed+'</small>'+((s||n)?'<small class="infra-energy-forecast">Dopo la costruzione<br>'+infraEnergyStatus(prod.energy+s-n)+'</small>':'')+'</span>'+
    btn('Costruisci '+price+' cr',()=>{if(state.credits<price){toast('Crediti insufficienti');return}state.credits-=price;d.infra[kind]++;d.prosperity=Math.min(100,d.prosperity+2);log('🏗️ '+item.label+' costruiti su '+p.name);save(0,false);updateUI();toast(item.label+' • Livello '+d.infra[kind]+' • −'+price+' cr');orbitInfra(si,pi)})+'</div>'}
  const c=state.colonies?.[key]||{defense:0};
  html+='<div class="line district-line"><img alt="" width="56" height="49" src="'+districtThumbnail('defense')+'"><span><b>🛡️ Fortificazioni · Liv. '+((d.fort||0)+(c.defense||0))+'</b><small>Mura e postazioni ai varchi della città</small></span></div>';
  html+='<div class="chips">'+btn('← Colonia',()=>showColony(si,pi))+'</div>';
  openMenu('orbitInfra:'+key,()=>orbitInfra(si,pi),html);
 }
 window.orbitInfra=orbitInfra;
 // inserisce la sezione in cima al menu della colonia
 const _sc=showColony;
 showColony=function(si,pi){
  const _om=openMenu;
  openMenu=function(key,show,html){
   if(String(key).startsWith('showColony:')){try{const sec=sectionHtml(si,pi),i=html.indexOf('</p>');html=i>=0?html.slice(0,i+4)+sec+html.slice(i+4):sec+html}catch(e){}}
   return _om.call(this,key,show,html);
  };
  try{return _sc.apply(this,arguments)}finally{openMenu=_om}
 };
 // ---- gestione automatica giornaliera ----
 window.setPlanetBudget=(si,pi,v)=>{
  const key=keyOf(si,pi),n=Number(v);
  if(!state.owned.includes(key)||!Number.isInteger(n)||n<0||n>2)return;
  (state.colonyBudget??={})[key]=n;save(0,false);showColony(si,pi);
 };
 function available(key){
  if(!autoOn(key)||state.day-(state.autoColonyT?.[key]??-9)<interval[level(key)])return 0;
  return Math.max(0,state.credits-Math.max(800,state.credits*.25))*shares[level(key)];
 }
 window.colonyAutoAllowance=available;
 window.noteGovernorInvestment=(key,cost,kind)=>{
  (state.autoColonyT??={})[key]=state.day;spentAdd(key,cost);
  autoLog(key,(kind==='mine'?'Miniera':'Industria')+' migliorata dal governatore −'+cost+' cr');
 };
 function autoStep(key){
  const [si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];if(!p||p.gone)return;
  state.autoColonyT??={};if(state.day-(state.autoColonyT[key]??-9)<interval[level(key)])return;
  const r=report(si,pi),d=r.d,a=r.a,c=r.c,budget=available(key);if(budget<110)return;
  const doInfra=(kind,why)=>{const pr=infraPrice(d,kind);if(pr>budget)return false;state.credits-=pr;a[kind]++;d.prosperity=Math.min(100,d.prosperity+2);spentAdd(key,pr);autoLog(key,infraDefs[kind].label+' liv. '+a[kind]+' ('+why+') −'+pr+' cr');return true};
  const doCol=(type,label,why)=>{if(window.__govBuilds&&window.__govBuilds(key))return false;/* v6.59: ci pensa il governatore con le tasse */const pr=colPrice(c,type);if(pr>budget)return false;state.credits-=pr;c[type]=(c[type]||0)+1;spentAdd(key,pr);autoLog(key,label+' liv. '+c[type]+' ('+why+') −'+pr+' cr');return true};
  let done=false;
  if(d.damage>20&&budget>=120){state.credits-=120;d.damage=Math.max(0,d.damage-30);d.buildings=(d.buildings||0)+1;spentAdd(key,120);autoLog(key,'🔧 Ricostruzione −120 cr');done=true}
  else if(r.prod.energy<0)done=doInfra('power','mancava energia');
  else if(r.needs.find(n=>n.icon==='🌾'&&!n.ok))done=doInfra('farm','mancava cibo');
  else if(!a.housing)done=doInfra('housing','la popolazione non cresceva');
  else if(r.threat&&c.defense+(d.fort||0)<3)done=doCol('defense','🛡️ Difese','minaccia al confine');
  else if(r.occ&&r.occ.unrest>=60&&c.defense<4)done=doCol('defense','🛡️ Difese','disordini');
  else{
   // investimento: la voce con il miglior rapporto reddito/costo
   const opts=[];
   if(r.prod.energy>=2&&a.factory<12)opts.push({v:14/infraPrice(d,'factory'),f:()=>doInfra('factory','reddito')});
   if(r.prod.energy>=1&&a.mine<12)opts.push({v:9/infraPrice(d,'mine'),f:()=>doInfra('mine','reddito')});
   if(r.prod.energy<2&&a.power<14)opts.push({v:10/infraPrice(d,'power'),f:()=>doInfra('power','energia per crescere')});
   if(a.port<6)opts.push({v:7/infraPrice(d,'port'),f:()=>doInfra('port','reddito')});
   if((c.mine||0)<10)opts.push({v:9/colPrice(c,'mine'),f:()=>doCol('mine','⛏️ Miniere','reddito')});
   if((c.industry||0)<10)opts.push({v:14/colPrice(c,'industry'),f:()=>doCol('industry','🏭 Industrie','reddito')});
   if(a.housing<Math.ceil(a.farm/2)+1&&a.housing<10)opts.push({v:12/infraPrice(d,'housing'),f:()=>doInfra('housing','crescita')});
   opts.sort((x,y)=>y.v-x.v);for(const o of opts){if(o.f()){done=true;break}}
  }
  if(done)state.autoColonyT[key]=state.day;
 }
 function tradeFromPort(key){
  const [si,pi]=key.split(':').map(Number),sys=systems[si],source=sys?.planets[pi];
  const count=state.surfaceWorlds?.[key]?.infra?.port||0;
  if(!count||!source||source.gone||!source.population)return;
  const trade=(state.colonyPortTrade??={})[key]??={last:0,total:0,trips:0};
  trade.last=0;
  for(let i=0;i<count;i++){
   let best=null,margin=0;
   for(const target of activePlanets(sys)){
    if(target===source||!target.population)continue;
    for(let g=0;g<goods.length;g++){
     const qty=Math.floor(Math.min(16*cargoCapacityFactor('Commercio'),source.stock[g]||0,Math.max(0,200-(target.stock[g]||0))));
     const profit=qty*(marketUnitPrice(target,g,si).sell-marketUnitPrice(source,g,si).buy);
     if(profit>margin){best={target,g,qty};margin=profit}
    }
   }
   if(!best||margin<2)break;
   source.stock[best.g]-=best.qty;best.target.stock[best.g]+=best.qty;
   const credited=Math.floor(margin/2);
   state.credits+=credited;trade.last+=credited;trade.total+=credited;trade.trips++;
  }
 }
 const _daily=daily;
 daily=function(){
  const r=_daily.apply(this,arguments);
  try{for(const key of state.owned||[]){tradeFromPort(key);if(autoOn(key))autoStep(key)}}catch(e){}
  try{if(panelRoute&&/^showColony:|^orbitInfra:/.test(panelRoute.key))panelRoute.show()}catch(e){}
  return r;
 };
})();
