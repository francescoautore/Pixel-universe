
(function(){
 const RACES=window.lostRaces||[];const raceName=id=>(RACES.find(r=>r.id===id)||{name:'Origine ignota'}).name;const raceColor=id=>(RACES.find(r=>r.id===id)||{color:'#9fb4c8'}).color;
 // Tecnologie: acquisite per sempre, valgono per tutta la flotta. Ogni razza ha le sue esclusive.
 const T=(id,race,name,text,fx)=>({id,race,name,text,fx});
 const TECHS=[
  T('v1','veliari','Spore di risonanza','Scudi che respirano con la flotta.',{cap:{shield:1},mul:{shield:.08}}),
  T('v2','veliari','Canto dei motori','Gli scafi vibrano all’unisono.',{cap:{engine:1},mul:{speed:.08}}),
  T('v3','veliari','Semi d’armonia','Coltivazioni di bordo e scambi gentili.',{tok:3,income:15}),
  T('a1','aurelith','Lenti di cristallo','Sensori più lunghi e nitidi.',{cap:{sensor:1},mul:{sensor:.15}}),
  T('a2','aurelith','Prisma solare','Cannoni focalizzati dalla luce.',{cap:{weapon:1},mul:{weapon:.06}}),
  T('a3','aurelith','Camere d’oro','Stive più ampie e sigillate.',{cap:{cargo:1},mul:{cargo:.1}}),
  T('k1','korund','Lega di pietra viva','Corazze che si rimarginano.',{cap:{hangar:1},mul:{shield:.1}}),
  T('k2','korund','Fusione di pozzo','Estrattori che sciolgono la roccia.',{cap:{drill:1},mul:{mine:.25}}),
  T('k3','korund','Fucina profonda','Metallo più denso nei cannoni.',{mul:{weapon:.08},tok:2}),
  T('o1','oumi','Vele di nebbia','Rotte tra le nebbie, meno attrito dai pozzi gravitazionali.',{mul:{speed:.1},bh:.4}),
  T('o2','oumi','Mappe sussurrate','Segreti venduti a chi sa ascoltare.',{cap:{sensor:1},tok:2}),
  T('o3','oumi','Rotte silenziose','Salti più sicuri verso l’ignoto.',{cap:{warp:1},income:20}),
  T('n1','nyxari','Lame d’ombra','Colpi che nessun radar vede arrivare.',{cap:{weapon:1},mul:{weapon:.1}}),
  T('n2','nyxari','Motore del vuoto','Una curvatura rubata al buio.',{cap:{warp:1}}),
  T('n3','nyxari','Velo ribelle','Scudi d’ombra e fuga dagli orizzonti.',{mul:{shield:.1},bh:.3}),
  T('s1','skarn','Corazza ossea','Chitina cresciuta sugli scafi.',{cap:{shield:1},mul:{shield:.12}}),
  T('s2','skarn','Sciame vivo','Droni e laboratori che si riproducono.',{cap:{drones:1,biology:1}}),
  T('s3','skarn','Cuore pulsante','Più spinta, più furia.',{mul:{speed:.06,weapon:.06}}),
  T('u1','ignota','Stabilizzatore sconosciuto','Nessuno sa come funzioni, ma i motori rendono.',{cap:{engine:1}}),
  T('u2','ignota','Nucleo sconosciuto','Uno scudo di origine ignota.',{cap:{shield:1}}),
  T('u3','ignota','Lente aliena','Mostra ciò che non c’è.',{cap:{sensor:1}}),
  T('u4','ignota','Mandibola cinetica','Armi con un rinculo impossibile.',{cap:{weapon:1}}),
  T('u5','ignota','Matrice di stiva','Spazio che non dovrebbe esserci.',{cap:{cargo:1}}),
  T('u6','ignota','Ago del vuoto','Curvatura di scarto, ma funziona.',{cap:{warp:1}}),
  T('u7','ignota','Ripetitore anomalo','Moduli extra in più per l’intera flotta.',{tok:4})
 ];
 // Artefatti: rimovibili, montabili sull’intera flotta; gli slot crescono con la licenza.
 const A=(id,name,icon,rar,race,text,fx)=>({id,name,icon,rar,race,text,fx});
 const ARTS=[
  A('b1','Bussola di ossidiana','🧭','comune','ignota','Indica sempre la rotta più breve.',{mul:{speed:.05}}),
  A('b2','Fiala di nebbia stellare','🧪','comune','oumi','Amplia i sensori.',{mul:{sensor:.12}}),
  A('b3','Lente incrinata','🔍','comune','aurelith','Vede un po’ più lontano.',{mul:{sensor:.08}}),
  A('b4','Frammento di scafo antico','🛡️','comune','korund','Rinforzo per tutte le corazze.',{mul:{shield:.06}}),
  A('b5','Moneta di bronzo spaziale','🪙','comune','ignota','Piccola rendita giornaliera.',{income:20}),
  A('b6','Ingranaggio vivo','⚙️','comune','skarn','Estrattori più efficienti.',{mul:{mine:.12}}),
  A('b7','Spora luminosa','🍄','comune','veliari','Scudi e un token modulo.',{mul:{shield:.05},tok:1}),
  A('b8','Scheggia di stella','✨','comune','aurelith','Cannoni più incisivi.',{mul:{weapon:.05}}),
  A('b9','Sacca dimensionale','🎒','comune','ignota','Più spazio nelle stive.',{mul:{cargo:.08}}),
  A('b10','Cristallo cantante','💎','comune','aurelith','Vibra e attira clienti: rendita.',{income:25}),
  A('r1','Cuore di Korund','🪨','raro','korund','Scudi robusti, un posto in più per le truppe.',{mul:{shield:.12},cap:{hangar:1}}),
  A('r2','Occhio di Oumi','👁️','raro','oumi','Sensori eccellenti.',{mul:{sensor:.2},cap:{sensor:1}}),
  A('r3','Ancora del vuoto','⚓','raro','nyxari','Contrasta i buchi neri.',{bh:.6}),
  A('r4','Reattore a pulsar','⚡','raro','ignota','Più velocità, un potenziamento motore in più.',{mul:{speed:.1},cap:{engine:1}}),
  A('r5','Dente di Skarn','🦷','raro','skarn','Cannoni feroci.',{mul:{weapon:.12}}),
  A('r6','Mantello Nyxari','🧥','raro','nyxari','Scudi d’ombra e meno attrazione dai pozzi.',{mul:{shield:.1},bh:.3}),
  A('r7','Libro dei Veliari','📖','raro','veliari','Sapere condiviso: token e rendita.',{tok:3,income:30}),
  A('r8','Calice aurelio','🏆','raro','aurelith','Prestigio che frutta crediti.',{income:45}),
  A('r9','Estrattore sismico','⛏️','raro','korund','Estrazione potenziata.',{mul:{mine:.3},cap:{drill:1}}),
  A('r10','Mappa stellare','🗺️','raro','oumi','Rotte note: sensori e rendita.',{mul:{sensor:.1},income:25}),
  A('l1','Corona dei Primi','👑','leggendario','ignota','Un lascito imperiale: token e rendita.',{tok:6,income:80}),
  A('l2','Spada del Crepuscolo','🗡️','leggendario','nyxari','Armi devastanti.',{mul:{weapon:.2},cap:{weapon:1}}),
  A('l3','Egida di cristallo','🔰','leggendario','aurelith','Barriere quasi impenetrabili.',{mul:{shield:.25},cap:{shield:1}}),
  A('l4','Vela del Tempo','⛵','leggendario','oumi','Motori e curvatura oltre i limiti.',{mul:{speed:.2},cap:{warp:1}}),
  A('l5','Cornucopia infinita','🌽','leggendario','veliari','Stive enormi.',{mul:{cargo:.25},cap:{cargo:1}}),
  A('l6','Tessitrice di sciami','🕸️','leggendario','skarn','Droni, biologia e armi vive.',{cap:{drones:1,biology:1},mul:{weapon:.08}}),
  A('l7','Nucleo del Vuoto','🕳️','leggendario','nyxari','Curvatura, motori, nessun pozzo ti trattiene.',{cap:{warp:1,engine:1},bh:.8}),
  A('l8','Orologio di Ylem','⏳','leggendario','ignota','Il tempo lavora per te.',{income:150,mul:{speed:.1}})
 ];
 const techById=Object.fromEntries(TECHS.map(t=>[t.id,t])),artById=Object.fromEntries(ARTS.map(a=>[a.id,a]));
 window.relicData={TECHS,ARTS};
 const R=()=>{const r=state.rel=state.rel||{};r.techs=r.techs||{};r.inv=r.inv||[];r.eq=r.eq||[];r.done=r.done||{};return r};
 let FX=null;
 const compute=()=>{
  const f={cap:{},mul:{speed:0,shield:0,weapon:0,cargo:0,mine:0,sensor:0},tok:0,income:0,bh:0},r=R();
  const add=fx=>{if(!fx)return;for(const k in fx.cap||{})f.cap[k]=Math.min(2,(f.cap[k]||0)+fx.cap[k]);for(const k in fx.mul||{})f.mul[k]+=fx.mul[k];f.tok+=fx.tok||0;f.income+=fx.income||0;f.bh=Math.min(.9,f.bh+(fx.bh||0))};
  for(const id in r.techs)add(techById[id]?.fx);
  for(const id of r.eq)add(artById[id]?.fx);
  return f;
 };
 const fx=()=>FX||(FX=compute());
 const refresh=()=>{FX=null;try{shipCache.clear();syncCargoCapacity()}catch(e){}};
 window.relicFx=fx;
 const slots=()=>3+playerLicence();
 // ---------- Token moduli (v5.9: PER NAVE) ----------
 /* Ogni nave ha la sua dotazione di token: con 10 token puoi montare 10 moduli su OGNI nave, non 10 in tutto.
    Token di una nave = 10 di base
      + bonus di categoria (Esplorazione +0, Commercio/Mineraria +1, Coloniale +2, Militare +3, Portacaccia +5)
      + 2 per ogni classe dello scafo (tier 0…4)
      + 2 per ogni grado di licenza del comandante
      + 1 per ogni grado del capitano di quella nave (Capitano 0, veterano 1, Commodoro 2, Generale 3)
      + i token degli artefatti montati (valgono per ogni nave).
    I moduli di fabbrica e quelli delle navi usate/in scorta non consumano token. */
 const CAT_BONUS={Esplorazione:0,Commercio:1,Mineraria:1,Coloniale:2,Militare:3,Portaerei:5};
 const captainGrade=s=>{try{const c=s.crew?.members?.[0];if(!c)return 0;const r=serviceRank(c);return Math.max(0,captainRanks.findIndex(([n])=>n===r))}catch(e){return 0}};
 const tokenParts=s=>{const spec=shipTypes[s?.type]||{};return {base:10,cat:spec.starter?0:(CAT_BONUS[spec.family]||0),tier:2*(spec.tier||0),lic:2*playerLicence(),grade:captainGrade(s),relic:fx().tok||0}};
 const shipEarned=s=>{const p=tokenParts(s);return p.base+p.cat+p.tier+p.lic+p.grade+p.relic};
 const factoryMods=s=>{if(!Number.isFinite(s.factoryMods)){try{shipBlueprint(s,state.ships.indexOf(s))}catch(e){}s.factoryMods=modulesUsed(s)}return s.factoryMods};
 const free=s=>!!(s?.usedLocked||s?.escortLease);
 const shipUsed=s=>free(s)?0:Math.max(0,modulesUsed(s)-factoryMods(s));
 // partite vecchie: se una nave monta già più moduli di quanti ne preveda il nuovo calcolo, li conserva
 const shipLegacy=s=>{if(s.tokLegacy===undefined)s.tokLegacy=Math.max(0,shipUsed(s)-shipEarned(s));return s.tokLegacy};
 const shipLeft=s=>free(s)?Infinity:shipEarned(s)+shipLegacy(s)-shipUsed(s);
 const pick=x=>typeof x==='number'?state.ships[x]:x&&typeof x==='object'?x:state.ships[0];
 // compatibilità con il resto del gioco: senza argomento = nave ammiraglia
 window.relTokensLeft=x=>{const s=pick(x);return s?shipLeft(s):0};
 window.shipTokenInfo=x=>{const s=pick(x);if(!s)return null;return {...tokenParts(s),earned:shipEarned(s)+shipLegacy(s),legacy:shipLegacy(s),used:shipUsed(s),left:shipLeft(s),grade:captainGrade(s),free:free(s)}};
 window.relTokensLabel=x=>{
  if(x===undefined){const list=state.ships.filter(s=>!free(s));if(!list.length)return 'nessuna nave';
   const tot=list.reduce((a,s)=>a+Math.max(0,shipLeft(s)),0);return 'per nave · '+tot+' liberi su '+list.length+' navi (tocca una nave nel cantiere modulare per il dettaglio)'}
  const s=pick(x),t=window.shipTokenInfo(s);if(!t)return '';if(t.free)return 'moduli fissi, nessun token';
  return t.left+' liberi su '+t.earned+' di questa nave ('+t.used+' in uso)';
 };
 const used=()=>state.ships.reduce((n,s)=>n+shipUsed(s),0);
 window.tokenTableHtml=function(){
  const rows=state.ships.map((s,i)=>{const t=window.shipTokenInfo(s);if(!t)return '';
   if(t.free)return '<tr><td>'+s.name+'</td><td colspan="7" style="opacity:.7">moduli fissi (nave usata o in scorta)</td></tr>';
   const rk=['Capitano','Cap. veterano','Commodoro','Generale'][t.grade]||'';
   return '<tr><td>'+s.name+'</td><td>10</td><td>+'+t.cat+'</td><td>+'+t.tier+'</td><td>+'+t.lic+'</td><td title="'+rk+'">+'+t.grade+'</td><td>+'+(t.relic+t.legacy)+'</td><td><b>'+t.left+'</b>/'+t.earned+'</td></tr>'}).join('');
  return '<div style="overflow-x:auto"><table class="tok-table" style="width:100%;border-collapse:collapse;font-size:11px"><tr style="color:#ffe7a8"><th style="text-align:left">Nave</th><th>Base</th><th>Categ.</th><th>Classe</th><th>Licenza</th><th>Grado</th><th>Extra</th><th>Liberi</th></tr>'+rows+'</table></div>'+
   '<p class="muted" style="font-size:11px">Base 10 · Categoria: Esplorazione +0, Commercio e Mineraria +1, Coloniale +2, Militare +3, Portacaccia +5 · Classe: +2 per ogni classe dello scafo · Licenza: +2 per ogni grado di licenza · Grado: +1 per ogni promozione del capitano (Capitano veterano, Commodoro, Generale) · Extra: artefatti (valgono su ogni nave) e moduli già montati nelle partite vecchie.</p>';
 };
 const left=()=>{const s=state.ships[0];return s?shipLeft(s):0};
 const earned=()=>{const s=state.ships[0];return s?shipEarned(s):10};
 const legacy=()=>0;
 // limiti dei potenziamenti: +1 (max +2) dalle tecnologie e dagli artefatti
 const baseMax=moduleMax;
 moduleMax=function(ship,id){const b=baseMax(ship,id);if(ship?.usedLocked)return b;return b+(fx().cap[id]||0)};
 const baseQuote=moduleInstallQuote;
 moduleInstallQuote=function(entries,id){
  // ogni nave paga col proprio portafoglio di token
  const out={price:0,jobs:[],maxed:0,part:null,tokenShort:0};
  for(const e of entries){
   const q=baseQuote([e],id);out.part=out.part||q.part;out.maxed+=q.maxed||0;if(!q.part||!q.jobs.length)continue;
   if(shipLeft(e.ship)<1){out.tokenShort++;out.maxed++;continue}
   for(const j of q.jobs){out.jobs.push(j);out.price+=Math.round(q.part[2]*(j.level+1)*(1+j.bp.level*.18)*(1+.25*Math.max(0,j.level-1)))}
  }
  if(!out.part)return baseQuote(entries,id);
  return out;
 };
 const baseFit=fitStoredModule;
 fitStoredModule=function(index,id,fromStore){const sh=state.ships[index];if(sh&&shipLeft(sh)<1){toast('🪙 Token di '+sh.name+' esauriti: sali di licenza, promuovi il capitano o smonta un modulo');return}return baseFit.apply(this,arguments)};
 // ---------- Effetti sulla flotta ----------
 const oSpeed=shipSpeed;shipSpeed=function(s){const v=oSpeed(s);return s.type===planetWeaponType?v:Math.round(v*(1+fx().mul.speed))};
 const oShield=shipShields;shipShields=function(s){return Math.round(oShield(s)*(1+fx().mul.shield))};
 const oPower=shipPower;shipPower=function(s){return Math.round(oPower(s)*(1+fx().mul.weapon))};
 const oCargo=shipCargoCapacity;shipCargoCapacity=function(s){return Math.floor(oCargo(s)*(1+fx().mul.cargo))};
 const oMine=shipMiningBonus;shipMiningBonus=function(s){return Math.round(oMine(s)*(1+fx().mul.mine))};
 const oSens=shipSensorRange;shipSensorRange=function(s){return Math.round(oSens(s)*(1+fx().mul.sensor))};
 const oBh=blackHoleDrag;blackHoleDrag=function(){const v=oBh();return v>=1?1:1-(1-v)*(1-fx().bh)};
 const oDaily=daily;daily=function(){const r=oDaily.apply(this,arguments);try{
  const f=fx();if(f.income>0)state.credits+=f.income;
  const P=state.relPlanted||{};for(const k in P){const e=P[k],rc=RACES.find(x=>x.id===k);if(!rc||!civs[e.civ])continue;
   const gap=rc.tone==='malefica'?40:25;if(state.day-e.last<gap)continue;e.last=state.day;
   const t=TECHS.find(x=>x.race===k&&!R().techs[x.id]);if(t){grantTech(t,'I '+rc.name+' ti cedono la loro tecnologia'+(rc.tone==='malefica'?' (tributo forzato)':''))}}
 }catch(e){console.warn('relic daily',e)}return r};
 const oApply=applySave;applySave=function(){const r=oApply.apply(this,arguments);FX=null;try{shipCache.clear()}catch(e){}return r};
 // ---------- Ritrovamenti ----------
 const fxText=f=>{const o=[];for(const k in f.cap||{}){const m=moduleKinds.find(x=>x[1]===k);o.push('+'+f.cap[k]+' potenziamento '+(m?m[0]:k))}
  const lab={speed:'velocità',shield:'scudi',weapon:'potenza',cargo:'stive',mine:'estrazione',sensor:'sensori'};
  for(const k in f.mul||{})o.push('+'+Math.round(f.mul[k]*100)+'% '+lab[k]);
  if(f.tok)o.push('+'+f.tok+' token moduli');if(f.income)o.push('+'+f.income+' cr/giorno');if(f.bh)o.push('−'+Math.round(f.bh*100)+'% rallentamento buchi neri');return o.join(' · ')};
 function grantTech(t,pre){R().techs[t.id]=1;refresh();log('🔱 Tecnologia acquisita: '+t.name+' ('+raceName(t.race)+')');toast('🔱 '+(pre||'Tecnologia')+': '+t.name);try{save(0,false);updateUI()}catch(e){}}
 const pickRar=w=>{const x=Math.random()*(w[0]+w[1]+w[2]);return x<w[0]?'comune':x<w[0]+w[1]?'raro':'leggendario'};
 // Esito casuale di una ricerca. Restituisce il testo del risultato.
 function loot(origin,w,force){
  const r=R(),x=force==='art'?0:force==='tech'?.3:force==='ark'?.5:Math.random();
  const tech=()=>{const c=TECHS.filter(t=>t.race===origin&&!r.techs[t.id]);const g=c.length?c:TECHS.filter(t=>t.race==='ignota'&&!r.techs[t.id]);return g.length?g[Math.floor(Math.random()*g.length)]:null};
  const art=()=>{const rar=pickRar(w),owned=new Set([...r.inv,...r.eq]);let c=ARTS.filter(a=>a.rar===rar&&!owned.has(a.id));if(!c.length)c=ARTS.filter(a=>!owned.has(a.id));if(!c.length)return null;
   const pool=[];c.forEach(a=>{for(let i=0;i<(a.race===origin?3:1);i++)pool.push(a)});return pool[Math.floor(Math.random()*pool.length)]};
  const cred=()=>{const c=200+Math.floor(Math.random()*700);state.credits+=c;return 'Materiali recuperati: +'+c+' cr'};
  if(x<.28){const a=art();if(a){r.inv.push(a.id);log('Artefatto recuperato: '+a.name);return '🏺 Artefatto: '+a.icon+' '+a.name+' ('+a.rar+')'}return cred()}
  if(x<.46){const t=tech();if(t){grantTech(t,'Tecnologia '+(origin==='ignota'?'sconosciuta':'dei '+raceName(origin)));return '🔱 Tecnologia: '+t.name}return cred()}
  if(x<.58){state.arks=state.arks||[];const id=origin==='ignota'?RACES[Math.floor(Math.random()*RACES.length)].id:origin;state.arks.push(id);log('Arca recuperata');return '🛸 Arca di una razza dimenticata (portala su un pianeta vuoto)'}
  if(x<.9)return cred();
  const c=Math.min(state.credits,120+Math.floor(Math.random()*200));state.credits-=c;return 'Trappola antica: −'+c+' cr';
 }
 window.relicLootRaw=loot;
 window.relicLoot=function(src,seed,id){const o=['ignota',...RACES.map(r=>r.id)][Math.floor(rand(seed*13+7)*(RACES.length+1))];const chance=id==='ruins'?.45:id==='cache'?.2:.15;
  if(Math.random()>chance)return '';const t=loot(o,id==='ruins'?[70,26,4]:[85,14,1]);return ' · '+t};
 // ---------- Rottami e fenomeni alla deriva sulla mappa del sistema ----------
 const SUBS={derelict:[['Rottame alla deriva','🛰️','Uno scafo senza nome che orbita lento.'],['Nave dormiente','🚀','Sistemi spenti, forse ancora intatti.'],['Convoglio perduto','📦','Casse sparse nel vuoto.']],
  phen:[['Nube di plasma','☁️','Correnti cariche che nascondono qualcosa.'],['Fessura spaziale','🌀','Una crepa nello spazio che emette segnali.'],['Eco antico','📡','Un segnale che ripete se stesso da millenni.'],['Cometa di cristallo','☄️','Ghiaccio che contiene reperti.']]};
 function drifts(){
  const si=state.system,ep=Math.floor(state.day/20),r=k=>rand(si*977+ep*131+k*17+3),out=[];
  if(state.mode!=='system'||current().free&&r(0)<.3)return out;
  const n=r(1)<.5?(r(2)<.25?2:1):0;const radius=Math.max(2500,activePlanets(current()).reduce((m,q)=>Math.max(m,orbitRadius(q)),0)*1.05);
  for(let i=0;i<n;i++){
   const id=si+':'+ep+':'+i;if(R().done[id])continue;
   const kind=r(10+i)<.55?'derelict':'phen',list=SUBS[kind],sub=list[Math.floor(r(20+i)*list.length)];
   const origin=r(30+i)<.35?'ignota':RACES[Math.floor(r(40+i)*RACES.length)].id;
   const rad=radius*(.25+.7*r(50+i)),a=r(60+i)*2*Math.PI+state.playtime/1000*(.004+.01*r(70+i))*(i%2?1:-1)*(300/rad);
   out.push({id,kind,sub,origin,pos:{x:Math.cos(a)*rad,y:Math.sin(a)*rad},system:si,key:'drift',label:sub[1]+' '+sub[0],open:()=>driftMenu(id)});
  }
  return out;
 }
 const baseMapPoints=mapCareerPoints;mapCareerPoints=function(){return baseMapPoints.apply(this,arguments).concat(drifts())};
 // v5.9.15: i punti alla deriva si muovono lungo l'orbita. Prima «Raggiungi» puntava dove l'oggetto ERA: all'arrivo
 // era già altrove, fuori portata, e il menu offriva solo di nuovo «Raggiungi» → sembrava un punto che non dà nulla.
 // Ora il pilota automatico lo insegue e, appena a portata, si apre da solo il menu con «Esplora e recupera».
 let chase=null;
 const driftReach=()=>Math.max(150,shipSensorRange(state.ships[0])+40);
 setInterval(()=>{try{
  if(state.mode!=='system')return;
  const list=drifts();
  if(chase){const o=list.find(x=>x.id===chase.id);if(!o){chase=null;return}
   if(state.autopilot&&state.target&&state.target.kind==='waypoint'){state.target.x=o.pos.x;state.target.y=o.pos.y}
   if(dist(o.pos,state)<=driftReach()){chase=null;state.autopilot=false;state.target=null;if(!panelRoute||panelRoute.key!=='drift')driftMenu(o.id);return}
   if(!state.autopilot)chase=null;return}
  // passandoci accanto per caso: il menu si apre una volta sola
  if(!panelRoute)for(const o of list)if(!autoAsked[o.id]&&dist(o.pos,state)<=driftReach()*.7){autoAsked[o.id]=1;driftMenu(o.id);break}
 }catch(e){}},300);
 const autoAsked={};
 window.__drifts=()=>drifts();window.__driftMenu=id=>driftMenu(id);
 function driftMenu(id){
  const o=drifts().find(x=>x.id===id);
  if(!o){close();return}
  const near=dist(o.pos,state)<=driftReach();
  openMenu('drift',()=>driftMenu(id),'<h2>'+o.sub[1]+' '+o.sub[0]+'</h2><p>'+o.sub[2]+'</p><p>Tracce di origine: <b style="color:'+raceColor(o.origin)+'">'+(o.origin==='ignota'?'ignota':raceName(o.origin))+'</b> · Distanza '+Math.round(dist(o.pos,state))+' u</p>'+
   '<p class="muted">Può contenere artefatti, tecnologie sconosciute, arche di razze dimenticate o trappole.</p><div class="chips">'+
   (near?btn('🔦 Esplora e recupera',()=>{const o2=drifts().find(x=>x.id===id);if(!o2)return;R().done[id]=1;const w=o2.kind==='phen'?[45,40,15]:[60,32,8];const t=loot(o2.origin,w);save(0,false);toast(t);openMenu('drift',()=>close(),'<h2>Esito</h2><p>'+t+'</p>'+btn('🔱 Reliquie e tecnologie',relicMenu))}):
   btn('Raggiungi',()=>{setTarget(o.pos,'waypoint',null);chase={id,asked:false}}))+'</div>');
 }
 // fenomeni galattici e rottami di battaglia
 window.relicSearch=function(src,arg){
  const r=R();
  if(src==='phen'){const p=arg,key='ph'+p.id;
   if(r.done[key]){toast('Già esplorato');return}
   if(state.mode==='system'&&dist(current(),p)>discoveryRadius*1.3||state.mode==='galaxy'&&dist(current(),p)>discoveryRadius*1.3){toast('Avvicinati: serve un sistema vicino al fenomeno');return}
   r.done[key]=1;const o=['ignota',...RACES.map(x=>x.id)][Math.floor(rand(p.id*29+3)*(RACES.length+1))];
   const t=loot(o,p.kind==='Relitto antico'?[30,45,25]:[50,38,12]);save(0,false);toast(t);openMenu('relicFound',()=>close(),'<h2>Esplorazione · '+p.name+'</h2><p>'+t+'</p>'+btn('🔱 Reliquie e tecnologie',relicMenu))}
  else if(src==='wreck'){const f=wreckField();if(!f||f.wrecks<1)return;f.wrecks--;const o=['ignota',...RACES.map(x=>x.id)][Math.floor(Math.random()*(RACES.length+1))];
   const t=Math.random()<.5?loot(o,[75,22,3]):'Nessun reperto utile';save(0,false);toast(t);arg()}
 };
 // ---------- Schermata reliquie ----------
 function relicMenu(){
  const r=R(),f=fx(),sl=slots();
  const techHtml=RACES.concat([{id:'ignota',name:'Origine ignota',color:'#9fb4c8',tone:''}]).map(rc=>{
   const l=TECHS.filter(t=>t.race===rc.id);return '<div style="margin:4px 0"><b style="color:'+rc.color+'">'+rc.name+(rc.tone?' · '+rc.tone:'')+'</b>'+l.map(t=>r.techs[t.id]?'<div class="line"><span>✅ <b>'+t.name+'</b><small>'+t.text+'<br>'+fxText(t.fx)+'</small></span></div>':'<div style="opacity:.45;font-size:12px">🔒 tecnologia '+(rc.id==='ignota'?'sconosciuta':'esclusiva')+' non ancora trovata</div>').join('')+'</div>'}).join('');
  const eq=r.eq.map(id=>artById[id]).filter(Boolean),stock=r.inv.map(id=>artById[id]).filter(Boolean);
  const card=(a,act)=>'<div class="line"><span>'+a.icon+' <b>'+a.name+'</b> <small style="color:'+(a.rar==='leggendario'?'#ffcf5a':a.rar==='raro'?'#8fd0ff':'#b8c4d0')+'">'+a.rar+' · '+raceName(a.race)+'</small><small>'+a.text+'<br>'+fxText(a.fx)+'</small></span>'+act+'</div>';
  openMenu('relics',relicMenu,'<h2>🔱 Reliquie e tecnologie</h2>'+
   '<p>🪙 Token moduli <b>per nave</b>'+(fx().tok?' · gli artefatti aggiungono +'+fx().tok+' a ogni nave':'')+'</p>'+(window.tokenTableHtml?window.tokenTableHtml():'')+
   '<p>Effetti totali · '+(fxText(f)||'nessuno')+'</p>'+
   (state.arks?.length?'<p>🛸 Arche a bordo: '+state.arks.length+' (piantale su un pianeta vuoto: le razze buone o neutrali cedono tecnologie ogni 25 giorni, le malefiche ogni 40)</p>':'')+
   '<h3>Artefatti montati '+eq.length+'/'+sl+'</h3>'+(eq.length?eq.map(a=>card(a,btn('Smonta',()=>{r.eq.splice(r.eq.indexOf(a.id),1);r.inv.push(a.id);refresh();save(0,false);relicMenu()}))).join(''):'<p class="muted">Nessuno: gli artefatti valgono per tutta la flotta e si possono smontare quando vuoi.</p>')+
   '<h3>Nel deposito ('+stock.length+')</h3>'+(stock.length?stock.map(a=>card(a,eq.length<sl?btn('Monta',()=>{const i=r.inv.indexOf(a.id);if(i<0)return;r.inv.splice(i,1);r.eq.push(a.id);refresh();save(0,false);relicMenu()}):'<small>Slot pieni</small>')).join(''):'<p class="muted">Nessun artefatto. Esplora rottami alla deriva, fenomeni, rovine e relitti.</p>')+
   '<h3>Tecnologie acquisite</h3>'+techHtml);
 }
 window.relicMenu=relicMenu;
})();
