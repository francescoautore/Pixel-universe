
(()=>{
const SC=5,POP_T=[0,2,4]; // 1 unità = 5 soldati
const ICON=['🪖','🤖','👽','🦾','🧪','🐾'];
const ROLE=['Fanteria di linea: economica, equilibrata','Droidi senza equipaggio: non consumano popolazione né mantenimento','Soldati alieni: robusti, richiedono mantenimento','Mezzi corazzati: forza d’urto, costosi','Soldati potenziati dal laboratorio biologico','Creature mutanti: forza enorme, vivono nelle celle'];
const ARTY=[
 {id:'mortar',n:'Mortai a plasma',ic:'💥',price:260,p:.04,up:2,d:'Fuoco indiretto a corto raggio. Economico e affidabile.'},
 {id:'rail',n:'Cannoni a rotaia',ic:'🔫',price:540,p:.08,up:3,d:'Proiettili ipersonici: precisi, perfetti contro bunker e scudi planetari.'},
 {id:'missile',n:'Batterie missilistiche',ic:'🚀',price:780,p:.11,up:4,d:'Salve guidate a lungo raggio, anche con testate speciali.'},
 {id:'ion',n:'Cannoni orbitali a ioni',ic:'⚡',price:1400,p:.15,up:6,d:'Fuoco dall’orbita: spegne l’elettronica e le difese attive.'}];
const BOMB=[
 {id:'sur',n:'Bombardamento chirurgico',ic:'🎯',ammo:40,red:.12,cas:.003,w:0,need:{rail:1},d:'Colpisce solo bunker e batterie. Quasi nessuna vittima civile.'},
 {id:'sat',n:'Fuoco di saturazione',ic:'🌋',ammo:60,red:.18,cas:.02,w:2,need:{mortar:1},d:'Pioggia continua sulle linee nemiche. Qualche vittima civile.'},
 {id:'emp',n:'Impulso elettromagnetico',ic:'📡',ammo:70,red:.22,cas:0,w:0,need:{ion:1},d:'Fonde sensori e comunicazioni: difesa ridotta senza morti.'},
 {id:'inc',n:'Ordigni incendiari',ic:'🔥',ammo:90,red:.28,cas:.06,w:6,need:{missile:1},d:'Incendi su larga scala. Pesanti perdite civili e cattiva fama.'},
 {id:'nuk',n:'Testate nucleari tattiche',ic:'☢️',ammo:200,red:.5,cas:.22,w:20,need:{missile:2},d:'Difese quasi annientate. Strage di civili e condanna della galassia.'}];
const M=()=>{const m=state.mil??={};m.merc??=Array(6).fill(0);m.ext??=Array(6).fill(0);m.draft??={};m.last??=null;m.arty??={};m.ammo??=0;m.bomb??={};m.logs??=[];m.dead??=0;m.tab??='ov';m.mode??='draft';return m};
const ownKeys=()=>state.owned.filter(k=>{const [a,b]=k.split(':').map(Number);const p=systems[a]?.planets[b];return p&&!p.gone});
const planetOfKey=k=>{const [a,b]=k.split(':').map(Number);return systems[a]?.planets[b]};
const ownPop=()=>ownKeys().reduce((s,k)=>s+(planetOfKey(k).population||0),0);
const unitsFrom=k=>M().draft[k]||0;
const draftedTotal=()=>Object.values(M().draft).reduce((a,b)=>a+b,0);
const capPlanet=k=>Math.floor(.4*(planetOfKey(k)?.population||0)/SC);
function reserved(i){return state.planetEcology?.mission?.units?.[i]||0}
function cur(i){return (state.army[i]||0)+reserved(i)}
function milLog(t){const m=M();m.logs.unshift('G'+state.day+' · '+t);m.logs.length=Math.min(m.logs.length,10);log(t)}
function takePop(total,why){ // sottrae persone dai pianeti in modo distribuito
 const m=M(),keys=ownKeys();if(!keys.length||total<=0)return;
 let w=keys.map(k=>m.draft[k]||0);if(!w.some(x=>x>0))w=keys.map(k=>planetOfKey(k).population||0);
 const S=w.reduce((a,b)=>a+b,0)||1,rep=[];let left=total;
 keys.forEach((k,j)=>{const p=planetOfKey(k);const q=j===keys.length-1?left:Math.min(left,Math.round(total*w[j]/S));left-=q;const lost=Math.min(p.population,q);p.population-=lost;
  const d=state.demographics?.[k];if(d){const before=d.population||1;d.population=Math.max(0,(d.population||0)-lost);for(const g of Object.keys(d.groups||{}))d.groups[g]=Math.max(0,Math.round(d.groups[g]*d.population/before))}
  m.draft[k]=Math.max(0,(m.draft[k]||0)-Math.round(lost/SC));if(lost)rep.push(p.name+' −'+lost)});
 milLog('☠️ '+why+': popolazione sottratta in modo distribuito ('+rep.join(', ')+')')}
function sync(){
 groundInit();const m=M();if(!m.last){m.last=state.army.map((n,i)=>cur(i));return}
 while(m.last.length<state.army.length)m.last.push(0);
 let ownDeadPeople=0,dead=0;
 for(let i=0;i<state.army.length;i++){const c=cur(i),l=m.last[i];
  if(c<l){const d=l-c;dead+=d;const nm=m.merc[i]+m.ext[i];
   const dm=Math.min(m.merc[i],Math.round(d*m.merc[i]/Math.max(1,l))),de=Math.min(m.ext[i],Math.round(d*m.ext[i]/Math.max(1,l)));
   m.merc[i]-=dm;m.ext[i]-=de;const own=Math.max(0,d-dm-de);if(POP_T.includes(i))ownDeadPeople+=own*SC}
  m.last[i]=c;if(m.merc[i]>c)m.merc[i]=c;if(m.ext[i]>c)m.ext[i]=c}
 if(dead){m.dead+=dead;if(ownDeadPeople)takePop(ownDeadPeople,'Caduti in battaglia ('+dead+' unità)');else milLog('⚔️ Perdite: '+dead+' unità (mercenari/volontari/macchine: nessun pianeta colpito)')}
}
window.milSync=sync;
function ownCount(i){const m=M();return Math.max(0,(state.army[i]||0)-m.merc[i]-m.ext[i])}
function transport(){return state.ships.reduce((a,s)=>a+shipTroopCapacity(s),0)}
function freeSlots(){return transport()-state.army.reduce((a,b)=>a+b,0)-expeditionReservedTroops()}
const price=(i,mode)=>Math.ceil(groundTypes[i].price*(mode==='ext'?1.5:mode==='merc'?1.9:1));
function recruit(i,n,mode,key){
 groundInit();sync();const m=M(),t=groundTypes[i];
 if(!t||t.lab)return;const free=freeSlots();if(free<=0){toast('Trasporti pieni: servono navi con posti truppa');return}
 n=Math.min(n,free);const pr=price(i,mode);
 if(mode==='draft'){
  if(!POP_T.includes(i)||!key){toast('Scegli un pianeta di leva');return}
  const room=capPlanet(key)-unitsFrom(key);if(room<=0){toast('Limite del 40% della popolazione raggiunto su questo pianeta');return}n=Math.min(n,room)}
 else if(mode==='ext'){
  const p=key&&(()=>{const [a,b]=key.split(':').map(Number);return systems[a]?.planets[b]})();
  if(!p||!POP_T.includes(i)){toast('Scegli un pianeta straniero');return}
  const lim=Math.floor(.01*p.population/SC);if(lim<=0){toast('Pianeta troppo piccolo per volontari');return}n=Math.min(n,lim)}
 if(state.credits<pr)return toast('Crediti insufficienti');n=Math.min(n,Math.floor(state.credits/pr));if(n<=0)return;
 state.credits-=pr*n;state.army[i]+=n;m.last[i]=cur(i);
 if(mode==='draft')m.draft[key]=(m.draft[key]||0)+n;
 else if(mode==='ext'){const [a,b]=key.split(':').map(Number),p=systems[a].planets[b];p.population=Math.max(0,p.population-n*SC);m.ext[i]+=n;milLog('🌍 '+n+' volontari arruolati su '+p.name+' (−'+n*SC+' abitanti)')}
 else if(mode==='merc'){m.merc[i]+=n;milLog('🗡️ Ingaggiati '+n+' mercenari ('+t.name+')')}
 save(0,false);toast(t.name+' · +'+n);militaryCommand()}
// ----- bonus artiglieria / bombardamenti -----
const artyBonus=()=>{const a=M().arty;return Math.min(.6,ARTY.reduce((s,r)=>s+(a[r.id]||0)*r.p,0))};
const _gs=groundStrength;groundStrength=function(){return _gs.apply(this,arguments)*(1+artyBonus())};
const _gd=groundDefense;groundDefense=function(si,pi,d){let v=_gd.apply(this,arguments);const b=M().bomb[si+':'+pi];if(b&&b.until>=state.day)v=Math.round(v*(1-b.red));return v};
function buyArty(id){const r=ARTY.find(x=>x.id===id),a=M().arty;if((a[id]||0)>=8)return toast('Massimo 8 per tipo');if(state.credits<r.price)return toast('Crediti insufficienti');state.credits-=r.price;a[id]=(a[id]||0)+1;save(0,false);toast(r.n+' schierati');militaryCommand()}
function buyAmmo(){if(state.credits<90)return toast('Servono 90 crediti');state.credits-=90;M().ammo+=100;save(0,false);militaryCommand()}
function bombard(bid,key){
 const b=BOMB.find(x=>x.id===bid),m=M();if(!b)return;
 for(const [k,n] of Object.entries(b.need))if((m.arty[k]||0)<n)return toast('Servono: '+ARTY.find(x=>x.id===k).n+' ×'+n);
 if(m.ammo<b.ammo)return toast('Munizioni insufficienti ('+b.ammo+' cariche)');
 const [si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];if(!p)return;
 if(si!==state.system)return toast('Devi trovarti nel sistema del bersaglio');
 m.ammo-=b.ammo;const old=m.bomb[key];const red=Math.min(.6,b.red+(old&&old.until>=state.day?old.red*.5:0));m.bomb[key]={until:state.day+5,red};
 const lost=Math.round(p.population*b.cas);p.population=Math.max(0,p.population-lost);
 const d=state.demographics?.[key];if(d){const before=d.population||1;d.population=Math.max(0,d.population-lost);for(const g of Object.keys(d.groups||{}))d.groups[g]=Math.max(0,Math.round(d.groups[g]*d.population/before))}
 state.wanted=(state.wanted||0)+b.w;
 milLog(b.ic+' '+b.n+' su '+p.name+': difese −'+Math.round(red*100)+'% per 5 giorni'+(lost?' · '+lost+' civili uccisi':'')+(b.w?' · ricercato +'+b.w:''));
 save(0,false);militaryCommand()}
// ----- manutenzione giornaliera -----
const _d=daily;daily=function(){_d();try{groundInit();sync();const m=M();
 const mercN=m.merc.reduce((a,b)=>a+b,0),upA=ARTY.reduce((s,r)=>s+(m.arty[r.id]||0)*r.up,0);
 state.credits=Math.max(0,state.credits-mercN*2-upA);
 if(mercN&&state.credits<10&&Math.random()<.5){let n=0;for(let i=0;i<6;i++){const q=Math.ceil(m.merc[i]*.15);const d=Math.min(q,state.army[i]);state.army[i]-=d;m.merc[i]-=d;m.last[i]=cur(i);n+=d}if(n)milLog('🏃 '+n+' mercenari hanno disertato: paga non ricevuta')}
 for(const k of Object.keys(m.bomb))if(m.bomb[k].until<state.day-2)delete m.bomb[k]}catch(e){console.error(e)}};
// ----- menu -----
function bar(v,mx,col='#ff9d6a'){return `<div style="background:#0006;border-radius:4px;height:7px"><div style="width:${Math.min(100,100*v/Math.max(1,mx))}%;height:7px;background:${col};border-radius:4px"></div></div>`}
function tabs(){const m=M();const T=[['ov','📊 Quadro'],['tr','🪖 Arruolamento'],['cr','🐾 Creature'],['ar','💥 Artiglieria'],['bo','🌋 Bombardamenti']];return '<div class="chips">'+T.map(([k,l])=>btn((m.tab===k?'▶ ':'')+l,()=>{m.tab=k;militaryCommand()})).join('')+'</div>'}
function militaryCommand(){
 groundInit();sync();const m=M();
 const tot=state.army.reduce((a,b)=>a+b,0),tr=transport(),keys=ownKeys(),pop=ownPop();
 let h=`<h2>🪖 Comando militare</h2><p>Forza terrestre <b>${Math.round(groundStrength())}</b> · Truppe ${tot}/${tr} posti · 💰 ${Math.floor(state.credits)} cr · 1 unità = ${SC} soldati</p>`+tabs();
 if(m.tab==='ov'){
  h+=`<h3>Popolazione e leva (massimo 40%)</h3>`;
  if(!keys.length)h+='<p class="muted">Non possiedi pianeti: la leva è disponibile solo sui tuoi mondi. Puoi usare volontari stranieri, mercenari e fabbriche.</p>';
  for(const k of keys){const p=planetOfKey(k),u=unitsFrom(k),c=capPlanet(k);h+=`<div class="line"><span><b>${p.name}</b><small>Abitanti ${p.population} · Leva ${u*SC}/${c*SC} soldati (40% = ${Math.floor(.4*p.population)})</small>${bar(u,c)}</span></div>`}
  if(keys.length)h+=`<p class="muted">Popolazione totale posseduta ${pop}. I caduti vengono sottratti dai pianeti che hanno fornito le truppe, in proporzione al contributo.</p>`;
  const mercN=m.merc.reduce((a,b)=>a+b,0),extN=m.ext.reduce((a,b)=>a+b,0);
  h+=`<h3>Composizione</h3><div class="line"><span>Leva propria ${tot-mercN-extN} · Volontari stranieri ${extN} · Mercenari ${mercN} (−${mercN*2} cr/giorno)<small>Artiglieria: bonus +${Math.round(artyBonus()*100)}% alla forza terrestre · Munizioni ${m.ammo} · Caduti totali ${m.dead}</small></span></div>`;
  const act=Object.entries(m.bomb).filter(([k,b])=>b.until>=state.day);
  if(act.length)h+='<h3>Bombardamenti in corso</h3>'+act.map(([k,b])=>{const [a,c]=k.split(':').map(Number);return `<p>${systems[a].planets[c].name}: difese −${Math.round(b.red*100)}% (fino al giorno ${b.until})</p>`}).join('');
  h+=`<h3>Registro</h3>`+(m.logs.map(l=>`<p class="muted">${l}</p>`).join('')||'<p class="muted">Nessun evento.</p>');
  h+=`<div class="line"><span>🔧 Tecnologia terrestre Lv. ${state.groundTech}<small>+16% potenza per livello</small></span>${btn('Migliora '+(300+state.groundTech*240)+' cr',()=>{upgradeGround();militaryCommand()})}</div>`;
 }
 if(m.tab==='tr'){
  const MODES=[['draft','🏠 Leva sui miei pianeti'],['ext','🌍 Volontari di altri pianeti'],['merc','🗡️ Mercenari'],['fac','🏭 Fabbriche']];
  h+='<div class="chips">'+MODES.map(([k,l])=>btn((m.mode===k?'▶ ':'')+l,()=>{m.mode=k;militaryCommand()})).join('')+'</div>';
  let sel='';
  if(m.mode==='draft'){sel=keys.length?`<label>Pianeta di leva <select id="milSrc">${keys.map(k=>`<option value="${k}">${planetOfKey(k).name} · disponibili ${Math.max(0,capPlanet(k)-unitsFrom(k))} unità</option>`).join('')}</select></label>`:'<p class="muted">Nessun pianeta posseduto.</p>'}
  if(m.mode==='ext'){const fs=current().planets.filter(p=>!p.gone&&p.population>0&&!state.owned.includes(state.system+':'+p.id));sel=fs.length?`<label>Pianeta straniero <select id="milSrc">${fs.map(p=>`<option value="${state.system+':'+p.id}">${p.name} · ${ownerLabel(p)} · max ${Math.floor(.01*p.population/SC)} unità</option>`).join('')}</select></label><p class="muted">Costo +50%. I volontari lasciano il loro pianeta (−${SC} abitanti per unità) e non gravano sul tuo 40%.</p>`:'<p class="muted">Nessun pianeta abitato in questo sistema.</p>'}
  if(m.mode==='merc')sel='<p class="muted">Compagnie di ventura: costo ×1,9 e 2 cr/giorno a unità. Se finiscono i crediti disertano. Le loro perdite non colpiscono i tuoi pianeti.</p>';
  if(m.mode==='fac')sel='<p class="muted">Macchine prodotte in fabbrica: nessun impatto sulla popolazione.</p>';
  h+=sel;
  const allowed={draft:[0,2],ext:[0,2],merc:[0,1,2,3],fac:[1,3]}[m.mode];
  const src=()=>document.getElementById('milSrc')?.value||null;
  groundTypes.forEach((t,i)=>{const xp=groundExperience()[i];
   h+=`<div class="line"><span>${ICON[i]} ${t.name}<small>${ROLE[i]}<br>Posseduti ${state.army[i]} (propri ${ownCount(i)}, merc. ${m.merc[i]}, volont. ${m.ext[i]}) · ${earnedRank(xp,groundRanks)} · Forza ${t.power} · Mant. ${t.upkeep}</small></span>`+
   (t.lab?btn('Laboratorio',()=>biologyRoomMenu(state.ships[0].uid)):allowed.includes(i)?btn('×1 · '+price(i,m.mode==='fac'?'draft':m.mode)+' cr',()=>recruit(i,1,m.mode==='fac'?'fac':m.mode,src()))+btn('×5',()=>recruit(i,5,m.mode==='fac'?'fac':m.mode,src())):'<small class="muted">Non disponibile</small>')+'</div>'});
 }
 if(m.tab==='cr'){
  h+=`<p class="muted">Le creature combattono come truppe di sbarco (forza ${groundTypes[5].power}). Prendile dalle celle di contenimento: occupano un posto truppa.</p>`;
  const inArmy=state.mutantTroops||[];
  h+=`<h3>Nell’esercito (${inArmy.length})</h3>`+(inArmy.map((c,j)=>`<div class="line"><span><b>${escapeBattleText(c.name)}</b><small>${creatureStatsText(c)}</small></span>${btn('Riporta in cella',()=>recallCreature(j))}</div>`).join('')||'<p class="muted">Nessuna creatura assegnata.</p>');
  h+='<h3>Nelle celle delle navi</h3>';let any=false;
  for(const s of state.ships){if(s.escortLease)continue;const bio=biologicalStorage(s);for(const c of bio.creatures){if(c.roaming)continue;any=true;h+=`<div class="line"><span><b>${escapeBattleText(c.name)}</b><small>${escapeBattleText(s.name)} · ${creatureStatsText(c)}</small></span>${btn('Assegna',()=>assignCreature(s.uid,c.id))}</div>`}}
  if(!any)h+='<p class="muted">Nessuna creatura nelle celle. Creane una dal laboratorio biologico.</p>';
  h+=btn('🔬 Laboratorio biologico',()=>biologyRoomMenu(state.ships[0].uid));
 }
 if(m.tab==='ar'){
  h+=`<p class="muted">Le batterie balistiche aumentano la forza dell’esercito e abilitano i bombardamenti. Mantenimento giornaliero indicato. Munizioni: <b>${m.ammo}</b> ${btn('+100 cariche · 90 cr',buyAmmo)}</p>`;
  for(const r of ARTY)h+=`<div class="line"><span>${r.ic} ${r.n}<small>${r.d}<br>In servizio ${m.arty[r.id]||0}/8 · +${Math.round(r.p*100)}% forza ciascuna · mant. ${r.up} cr/g</small></span>${btn('Schiera · '+r.price+' cr',()=>buyArty(r.id))}</div>`;
 }
 if(m.tab==='bo'){
  const targets=current().planets.filter(p=>!p.gone&&p.population>0&&!state.owned.includes(state.system+':'+p.id));
  h+=`<p class="muted">Scegli il bersaglio e il tipo di bombardamento. L’effetto riduce le difese terrestri per 5 giorni, utile prima dello sbarco. Munizioni: <b>${m.ammo}</b></p>`;
  if(!targets.length)h+='<p class="muted">Nessun bersaglio in questo sistema.</p>';
  else{h+=`<label>Bersaglio <select id="milTgt">${targets.map(p=>`<option value="${state.system+':'+p.id}">${p.name} · ${ownerLabel(p)} · ab. ${p.population}</option>`).join('')}</select></label>`;
   for(const b of BOMB){const ok=Object.entries(b.need).every(([k,n])=>(m.arty[k]||0)>=n);h+=`<div class="line"><span>${b.ic} ${b.n}<small>${b.d}<br>Difese −${Math.round(b.red*100)}% · Civili −${(b.cas*100).toFixed(1)}% · Ricercato +${b.w} · ${b.ammo} cariche${ok?'':' · Richiede: '+Object.entries(b.need).map(([k,n])=>ARTY.find(x=>x.id===k).n+' ×'+n).join(', ')}</small></span>${btn('Fuoco',()=>bombard(b.id,document.getElementById('milTgt').value))}</div>`}}
 }
 openMenu('military',militaryCommand,h)}
function ownerLabel(p){try{return p.owner<0?'Indipendente':civs[p.owner].name}catch(e){return '?'}}
function assignCreature(uid,id){groundInit();const s=state.ships.find(x=>x.uid===uid),bio=biologicalStorage(s),c=bio.creatures.find(x=>x.id===id);if(!c)return;
 if(freeSlots()<1)return toast('Serve un posto truppa libero');
 state.army[5]++;(state.mutantTroops??=[]).push({...c,roaming:false});bio.creatures=bio.creatures.filter(x=>x!==c);M().last[5]=cur(5);save(0,false);milLog('🐾 '+c.name+' assegnata all’esercito');militaryCommand()}
function recallCreature(j){const c=(state.mutantTroops||[])[j];if(!c)return;
 const ship=state.ships.find(s=>!s.escortLease&&biologicalStorage(s).creatures.length<creatureCapacity(s));if(!ship)return toast('Nessuna cella libera sulle navi');
 state.mutantTroops.splice(j,1);state.army[5]=Math.max(0,state.army[5]-1);M().last[5]=cur(5);biologicalStorage(ship).creatures.push({...c});save(0,false);milLog('🐾 '+c.name+' riportata in cella');militaryCommand()}
armyMenu=function(){militaryCommand()};
window.militaryCommand=militaryCommand;window.__mil={M,sync,recruit,bombard,buyArty,buyAmmo,takePop};
})();
