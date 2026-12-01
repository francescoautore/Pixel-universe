
(function(){
 const TIERS={eco:{n:'Economico',cost:.7,q:.7,e:.75},std:{n:'Standard',cost:1,q:1,e:1},pro:{n:'Premium',cost:1.65,q:1.35,e:1.3}};
 const TIER_COL={eco:'#9aa5b1',std:'#5fa8ff',pro:'#ffcf5a'};
 const GROUPS=[['Motori','⚙️','#ffb35f',['engine','cargo']],['Difesa','🛡️','#ff6f6f',['shield','weapon','msl1','msl2','msl3','msl4','msl5']],['Sistemi','📡','#6fe0b0',['sensor','drill','biology']],['Hangar','🛠️','#c79bff',['hangar','drones']]];
 const MISSILE_LEVEL={msl1:1,msl2:2,msl3:3,msl4:4,msl5:5};
 const CAP=3;
 const yards=()=>(state.yards??={});
 const lost=()=>(state.yardLost??={});
 const money=n=>typeof fleetCredits==='function'?fleetCredits(n):Math.round(n)+' cr';
 const cat=id=>moduleKinds.find(k=>k[1]===id);
 const hullOk=()=>shipTypes.map((m,i)=>({m,i})).filter(({m,i})=>i!==planetWeaponType&&shipLicensed(i)&&!m.starter&&!m.retired);
 // ───────── dati ─────────
 function worksOf(key){const e=expansion();e.production??={};return e.production[key]};
 function yardLevel(key){const y=yards()[key],w=worksOf(key);return Math.max(y?.level||0,w?.lines?.ships||0)}
 function yardOf(si,pi,create){
  const key=si+':'+pi;if(!state.owned.includes(key))return null;
  let y=yards()[key];const lv=worksOf(key)?.lines?.ships||0;
  if(!y&&(lv>0||create)){y=yards()[key]={name:'Cantiere '+systems[si].planets[pi].name,level:Math.max(1,lv),paint:'#5fa8ff',models:[],order:null,ad:{days:0,model:null},fame:0,sold:0,earned:0,inherited:false,msg:''}}
  if(y)y.level=Math.max(y.level,lv);
  return y||null;
 }
 function design(model){ // calcolo costi/qualità
  const spec=shipTypes[model.type];if(!spec)return null;
  const ft=TIERS[model.frame||'std'];
  let cost=Math.round((500+Math.sqrt(Math.max(0,spec.price||0))*11)*ft.cost),qs=ft.q*3,es=ft.e*3,w=3,count=0;
  for(const [id,n] of Object.entries(model.mods||{})){if(!n)continue;const t=TIERS[model.tiers?.[id]||'std'],k=cat(id);if(!k)continue;
   cost+=Math.round(n*k[2]*.55*t.cost);qs+=n*t.q;es+=n*t.e;w+=n;count+=n}
  return {cost,q:qs/w,e:es/w,count};
 }
 // v5.9.2: ogni postazione richiede il suo tempo; nessuna nave esce dalla linea in meno di 25 giorni (5 minuti)
 const MIN_DAYS=25,TIER_TIME={eco:.85,std:1,pro:1.25};
 function stationDays(model,st){
  if(st.k==='frame')return 8*(TIER_TIME[model.frame||'std']||1);
  if(st.k==='paint')return 2;if(st.k==='test')return 3;if(st.k==='add')return 0;
  const n=(model.mods||{})[st.id]||0;return 1.6*n*(TIER_TIME[(model.tiers||{})[st.id]||'std']||1);
 }
 function lineDays(y,model){
  const S=stationsFor(model,false);let raw=0;for(const st of S)raw+=stationDays(model,st);
  const L=y.level||1,k=1-.05*(L-1);return Math.max(MIN_DAYS,Math.round(raw*k*1.6));
 }
 function stats(y,model){
  const d=design(model);if(!d)return null;const L=y.level||1;
  const q=d.q*(.85+.03*L),e=d.e,price=Math.round(d.cost*(1.32+.28*q*Math.sqrt(e)));
  const days=lineDays(y,model),step=1/days;
  return {cost:d.cost,q,e,price,step,days,count:d.count};
 }
 function draft(model,only){
  const d={type:model.type,name:'bozza'};shipBlueprint(d,0);
  const zero=Object.fromEntries(moduleKinds.map(([,id])=>[id,0]));
  const m={};for(const [id,n] of Object.entries(model.mods||{}))if(!only||only.has(id))m[id]=n;
  d.blueprint.modules=Object.assign({},d.blueprint.modules,zero,m);return d;
 }
 function sprite(model,only){try{return spriteForShip(draft(model,only),0)}catch(e){return null}}
 // ───────── mercato / concorrenza (leggero) ─────────
 function market(){
  const e=expansion();const m=e.yardMarket??={day:-99,scores:{}};
  if(state.day-m.day<7)return m;
  m.day=state.day;
  for(const [id,c] of Object.entries(e.companies||{})){
   if(!c||!c.world||!(c.product==='ships'||c.product==='modules'))continue;
   c.q=Math.max(.7,Math.min(1.5,(c.q??1)+(rand(state.day*13+id.length*7)-.5)*.16+(c.treasury>9000?.02:-.01)));
   c.p=Math.max(.8,Math.min(1.35,(c.p??1)+(rand(state.day*29+id.length*5)-.5)*.14));
   m.scores[id]=Math.round(100*c.q/c.p*(c.product==='ships'?1:.55)*Math.min(1.4,.7+c.fleet/70));
  }
  return m;
 }
 function playerScore(y){let best=0;for(const m of y.models){const s=stats(y,m);if(!s)continue;best=Math.max(best,s.q*Math.sqrt(s.e)/(m.price/Math.max(1,s.cost*1.55)))}return Math.round(best*100)}
 function rivalPressure(si){
  const m=market(),e=expansion();let sum=0;
  for(const [id,sc] of Object.entries(m.scores)){const c=e.companies[id];if(!c?.world)continue;const sys=systems[Number(c.world.split(':')[0])];if(sys&&dist(sys,systems[si])<1400)sum+=sc}
  return sum;
 }
 function demandFactor(y,si){const me=playerScore(y),riv=rivalPressure(si);if(!me)return .3;return Math.max(.3,Math.min(1.8,me/(me+riv*.5+1)*2))}
 // ───────── produzione e clienti (giornaliero, leggero) ─────────
 let lastDay=performance.now();
 function yardsDaily(){
  lastDay=performance.now();
  try{market()}catch(e){}
  // eredità: fabbriche di civiltà conquistate passano a te; quelle delle aziende no
  for(const key of state.owned){
   if(yards()[key]||lost()[key]||(state.yardSeen??={})[key])continue;
   state.yardSeen[key]=1;
   const [si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];
   if(p&&p.population>=2500&&!worksOf(key)?.lines?.ships){const y=yardOf(si,pi,true);y.inherited=true;y.level=p.population>20000?2:1;y.name='Cantiere ereditato di '+p.name;toast('🏭 Hai preso possesso della fabbrica di '+p.name)}
  }
  for(const [key,y] of Object.entries(yards())){
   if(!state.owned.includes(key)){continue}
   const [si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];if(!p||p.gone)continue;
   const works=worksOf(key)||(expansion().production[key]={lines:{},stock:{},builds:[],produced:0});
   y.level=Math.max(y.level,works.lines?.ships||0);
   // produzione
   const o=y.order;
   if(o){
    const model=y.models.find(m=>m.id===o.model),s=model&&stats(y,model);
    if(!s){y.order=null}
    else{
     if(!o.running){if(state.credits>=s.cost){state.credits-=s.cost;o.running=true;o.prog=0;o.prev=0;y.msg=''}else{y.msg='Fondi insufficienti per avviare l’unità';o.prev=o.prog||0}}
     if(o.running){o.prev=o.prog;o.prog+=s.step;o.step=s.step;
      if(o.prog>=1){works.builds.push({type:model.type,modules:{...Object.fromEntries(moduleKinds.map(([,id])=>[id,0])),...model.mods},model:model.id,quality:s.q,price:s.price,mname:model.name});
       o.done++;o.running=false;o.prog=0;o.prev=0;if(o.done>=o.qty){y.order=null;toast('🏭 '+y.name+': ordine completato ('+model.name+')')}
       else if(state.credits>=s.cost){state.credits-=s.cost;o.running=true;o.prog=0;o.prev=0}}}
    }
   }
   // clienti
   const stock=works.builds.filter(b=>b.model);
   const adOn=y.ad.days>0;if(adOn)y.ad.days--;
   const visitors=(adOn?2+Math.floor(y.fame/12):0)+(y.fame>=4?1:0)+(rand(state.day*7+si)<.25?1:0);
   y.visitors=visitors;
   const f=demandFactor(y,si);
   for(let i=0;i<visitors&&stock.length;i++){
    const b=stock.reduce((a,c)=>c.quality>a.quality?c:a,stock[0]);
    const boost=adOn&&y.ad.model===b.model?1.5:1;
    if(Math.random()<.22*f*boost*(.7+b.quality*.3)){
     const price=Math.round(b.price*(.92+Math.random()*.16)),idx=works.builds.indexOf(b);
     if(idx>=0){works.builds.splice(idx,1);stock.splice(stock.indexOf(b),1)}
     state.credits+=price;y.sold++;y.earned+=price;y.fame=Math.min(60,y.fame+.7);
     const m=y.models.find(x=>x.id===b.model);if(m)m.sold=(m.sold||0)+1;
     if(typeof log==='function')log('🏭 '+y.name+': cliente acquista '+(b.mname||'una nave')+' · +'+price+' cr');
    }
   }
   y.fame=Math.max(0,y.fame-.05);
  }
 }
 // ───────── marcatori discreti ─────────
 let idx=new Map(),idxAt=0;
 function index(){
  const now=performance.now();if(now-idxAt<4000)return idx;idxAt=now;idx=new Map();
  try{const e=expansion();
   for(const [id,c] of Object.entries(e.companies||{}))if(c?.world&&(c.product==='ships'||c.product==='modules'))idx.set(c.world,'co');
   for(const key of state.owned)if(yards()[key]||worksOf(key)?.lines?.ships>0)idx.set(key,'own');
  }catch(e){}
  return idx;
 }
 window.yardKind=(si,pi)=>index().get(si+':'+pi)||null;
 const basePaint=paintPlanet;
 paintPlanet=function(context,system,p,x,y,r){
  basePaint.apply(this,arguments);
  try{const sid=typeof system==='object'?system.id:system,k=index().get(sid+':'+p.id);if(!k||r<9)return;
   const t=performance.now()/1000,a=t*.45+p.id*1.7,rr=r*1.42;
   const px=Math.round(x+Math.cos(a)*rr),py=Math.round(y+Math.sin(a)*rr*.55),on=Math.floor(t*2+p.id)%3!==0;
   context.save();context.fillStyle=k==='own'?'#7fe9ff':'#ffc46b';context.globalAlpha=.85;
   context.fillRect(px-1,py-1,3,2);if(on){context.globalAlpha=.9;context.fillRect(px,py-3,1,1)}
   context.restore();
  }catch(e){}
 };
 // ───────── clic sulla fabbrica dal pianeta ─────────
 window.yardClick=function(si,pi,tile){
  const key=si+':'+pi,p=systems[si].planets[pi];
  if(state.owned.includes(key)){
   const y=yardOf(si,pi,false);
   if(!y){
    openMenu('yardNone:'+key,()=>window.yardClick(si,pi,tile),'<h2>🏭 Fabbrica di '+p.name+'</h2><p>Qui non esiste ancora un cantiere navale tuo. Acquista la linea «Navicelle» nel menu Industria per aprire catena di montaggio, progetti e clienti.</p>'+btn('Apri Industria',()=>industryMenu(si,pi)));
    return true;
   }
   openYard(si,pi);return true;
  }
  const co=typeof worldCompany==='function'?worldCompany(si,p):null;
  if(co){const rec=companyCatalog.find(r=>r[0]===co),c=expansion().companies[co]||{};toast('🏭 Fabbrica di '+(rec?rec[1]:'un’azienda')+' · qualità ×'+(c.q??1).toFixed(2)+' · non conquistabile come bene della civiltà')}
  else toast('🏭 Fabbrica di '+(civs[p.owner]?.name||'una civiltà')+' · se conquisti il pianeta ne prendi possesso');
  return true;
 };
 // ───────── interfaccia ─────────
 let ov=null,raf=0,ui={tab:'line',design:{type:null,frame:'std',mods:{},tiers:{},name:''},key:null,si:0,pi:0};
 function closeYard(){cancelAnimationFrame(raf);ov?.remove();ov=null}
 function openYard(si,pi){
  closeYard();const key=si+':'+pi,y=yardOf(si,pi,true);if(!y)return;
  ui.key=key;ui.si=si;ui.pi=pi;
  if(ui.design.type===null||!shipTypes[ui.design.type]){const h=hullOk();ui.design.type=(h[0]||{i:0}).i}
  ov=document.createElement('div');ov.id='yardOverlay';
  ov.innerHTML='<header><b id="yardTitle"></b><button type="button" id="yardX">✕ Chiudi</button></header><div id="yardScroll" style="overflow-x:auto;overflow-y:hidden;flex:none;-webkit-overflow-scrolling:touch"><canvas id="yardCv" width="420" height="230" style="width:auto;max-width:none"></canvas></div><div id="yardTabs"></div><div id="yardBody"></div>';
  document.body.appendChild(ov);
  $('yardX').onclick=()=>{closeYard();try{updateUI()}catch(e){}};
  $('yardScroll').addEventListener('scroll',()=>{userScrollAt=performance.now()},{passive:true});
  $('yardCv').addEventListener('click',ev=>{ // tocco su una postazione: macchinario + operai
   const y=yards()[ui.key];if(!y)return;const cv=$('yardCv'),r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*cv.width,yy=(ev.clientY-r.top)/r.height*cv.height;
   const model=curModel(y),g=lineGeom(model,ui.view==='design'||!y.order),sp=(g.W-LEFT-RIGHT)/g.n,i=Math.floor((x-LEFT)/sp);
   if(yy<30||i<0||i>=g.n){ui.station=null;return renderUI()}
   ui.station=ui.station===i?null:i;renderUI();$('yardBody').scrollTop=0;
  });
  renderUI();loop();
 }
 function curModel(y){if(ui.view==='design'||!y.order&&!ui.sel)return {...ui.design,name:ui.design.name||'Anteprima'};
  if(ui.sel){const m=y.models.find(x=>x.id===ui.sel);if(m)return m}
  if(y.order){const m=y.models.find(x=>x.id===y.order.model);if(m)return m}
  return {...ui.design,name:ui.design.name||'Anteprima'}}
 function renderUI(){
  if(!ov)return;const y=yards()[ui.key];if(!y)return closeYard();
  $('yardTitle').textContent='🏭 '+y.name+' · Livello '+y.level;
  $('yardTabs').innerHTML=[['line','Catena'],['design','Progetta'],['market','Mercato'],['plant','Impianto']].map(([k,l])=>'<button type="button" data-t="'+k+'" class="'+(ui.tab===k?'on':'')+'">'+l+'</button>').join('');
  $('yardTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{ui.tab=b.dataset.t;renderUI()});
  const body=$('yardBody');body.innerHTML=stationEditor(y)+({line:tabLine,design:tabDesign,market:tabMarket,plant:tabPlant})[ui.tab](y);
  body.querySelectorAll('[data-a]').forEach(b=>{b.onclick=()=>act(b.dataset.a,b.dataset.v,b)});
  body.querySelectorAll('select[data-s],input[data-s]').forEach(s=>s.onchange=()=>act(s.dataset.s,s.value,s));
 }
 // scheda della postazione toccata: tipo di modulo, quantità e qualità
 function stationEditor(y){
  if(ui.station==null)return '';
  const edit=ui.view==='design'||!y.order,model=curModel(y),S=stationsFor(model,edit),st=S[ui.station];
  if(!st){ui.station=null;return ''}
  const d=ui.design,days=Math.round(stationDays(model,st)*10)/10;
  let h='<div class="card" style="border-color:#ffe08a"><div class="row"><b>'+st.ic+' Postazione '+(ui.station+1)+' · '+st.n+'</b><button type="button" data-a="sclose">✕</button></div>';
  if(!edit)return h+'<small>Sulla linea c’è un ordine in corso: le postazioni lavorano su «'+(model.name||'')+'». Per cambiarle prepara una copia del progetto.</small><div class="row"><button type="button" data-a="editcopy">✏️ Modifica una copia</button>'+(y.order?'':'')+'</div></div>';
  const tierSel=(id,v)=>'<select data-s="tier:'+id+'">'+Object.entries(TIERS).map(([k,t])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+t.n+'</option>').join('')+'</select>';
  if(st.k==='frame')h+='<small>Saldatura del telaio · '+days+' g</small><div class="row"><select data-s="hull" style="flex:1">'+hullOk().map(({m,i})=>'<option value="'+i+'"'+(i===d.type?' selected':'')+'>'+m.name+'</option>').join('')+'</select>'+tierSel('frame',d.frame||'std')+'</div>';
  else if(st.k==='mod'||st.k==='add'){
   const used=new Set(Object.entries(d.mods).filter(([,n])=>n>0).map(([k])=>k));
   const opts=moduleKinds.filter(([,id])=>!(MISSILE_LEVEL[id]>y.level)&&(id===st.id||!used.has(id)));
   h+='<small>'+(st.k==='add'?'Scegli il modulo che questo macchinario monterà':'Montaggio · '+days+' g · ≈ '+money(Math.round((cat(st.id)?.[2]||0)*.55*TIERS[d.tiers[st.id]||'std'].cost))+' cad.')+'</small>';
   h+='<div class="row"><select data-s="stype" style="flex:1">'+(st.k==='add'?'<option value="">Tipo di modulo…</option>':'')+opts.map(([label,id])=>'<option value="'+id+'"'+(id===st.id?' selected':'')+'>'+label+'</option>').join('')+'</select></div>';
   if(st.k==='mod')h+='<div class="row"><span>Quantità</span><button type="button" data-a="sdec">−</button><b>'+(d.mods[st.id]||0)+'</b><button type="button" data-a="sinc">+</button><span>Qualità</span>'+tierSel(st.id,d.tiers[st.id]||'std')+'<button type="button" data-a="srem">🗑️ Rimuovi</button></div>';
  }else if(st.k==='paint')h+='<small>Verniciatura con la livrea di fabbrica · '+days+' g</small><div>'+['#5fa8ff','#ff6f6f','#6fe0b0','#ffcf5a','#c79bff','#e8eef5','#ff9f43'].map(c=>'<span class="sw'+(y.paint===c?' on':'')+'" data-a="paint" data-v="'+c+'" style="background:'+c+'"></span>').join('')+'</div>';
  else h+='<small>Collaudo finale · '+days+' g. Tempo totale del progetto: '+(stats(y,model)?.days||MIN_DAYS)+' giorni (minimo '+MIN_DAYS+', cioè 5 minuti di gioco).</small>';
  return h+'</div>';
 }
 function statsLine(s){return s?'Costo '+money(s.cost)+' · Qualità '+Math.round(s.q*100)+' · Efficienza '+Math.round(s.e*100)+' · Prezzo clienti ~'+money(s.price)+' · '+s.days+' g/unità':''}
 function tabLine(y){
  const o=y.order,m=o&&y.models.find(x=>x.id===o.model),w=worksOf(ui.key);
  let h=(o&&ui.view==='design'?'<div class="card"><small>Stai guardando il progetto, non l’ordine.</small><div class="row"><button type="button" data-a="view" data-v="order">↩ Torna all’ordine in corso</button></div></div>':'')+'<div class="card">'+(o&&m?'<b>In produzione: '+m.name+'</b> · unità '+Math.min(o.qty,o.done+1)+'/'+o.qty+'<small>'+(y.msg||statsLine(stats(y,m)))+'</small>'+'<div class="row">'+'<button type="button" data-a="cancel">Annulla ordine</button>'+'</div>':'<b>Linea ferma</b><small>La linea mostra il progetto che stai preparando: tocca una postazione (macchinario e operai) per sceglierne modulo, quantità e qualità, oppure usa la scheda «Progetta». Ogni nave richiede almeno '+MIN_DAYS+' giorni di lavoro (5 minuti di gioco).</small>')+'</div>';
  h+='<div class="card"><b>Magazzino: '+(w.builds.filter(b=>b.model).length)+' navi pronte</b><small>I clienti le comprano da soli; più fama e pubblicità, più visitatori. Visitatori oggi: '+(y.visitors||0)+' · Fama '+Math.round(y.fame)+'</small></div>';
  return h;
 }
 function tabDesign(y){
  const d=ui.design,hulls=hullOk(),cur=d.type,spec=shipTypes[cur];
  const temp={type:cur,frame:d.frame,mods:d.mods,tiers:d.tiers},s=stats(y,temp),slots=Math.min(moduleSlots({type:cur}),99);
  const used=Object.values(d.mods).reduce((a,b)=>a+b,0);
  const tierSel=(id,v)=>'<select data-s="tier:'+id+'">'+Object.entries(TIERS).map(([k,t])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+t.n+'</option>').join('')+'</select>';
  let h=(y.models.length?'':'<div class="card"><b>Come si mette in produzione una nave</b><small>1 · scegli il telaio e la qualità · 2 · aggiungi i moduli con + (massimo '+CAP+' per tipo) oppure tocca le postazioni sulla linea · 3 · in fondo dai un nome e tocca «💾 Salva modello» · 4 · sotto al modello tocca «Produci ×1» o «×5»: ogni unità costa il prezzo indicato e la vedi avanzare nella «Catena» · 5 · le navi finite vanno nel magazzino: i clienti le comprano da soli, oppure in «Mercato» scegli «Tieni» (entra in flotta) o «Vendi ora».</small></div>')+'<div class="card"><div class="row"><span><b>Telaio</b><select data-s="hull" style="width:100%">'+hulls.map(({m,i})=>'<option value="'+i+'"'+(i===cur?' selected':'')+'>'+m.name+' ('+m.family+')</option>').join('')+'</select></span>'+tierSel('frame',d.frame)+'</div>';
  h+='<small>'+statsLine(s)+'</small><small>Moduli '+used+'/'+slots+' · massimo '+CAP+' per tipo</small></div>';
  h+=moduleKinds.map(([label,id,price])=>{const lock=MISSILE_LEVEL[id]&&MISSILE_LEVEL[id]>y.level,n=d.mods[id]||0;
   return '<div class="row"><span>'+label+'<small>'+(lock?'Richiede cantiere livello '+MISSILE_LEVEL[id]:'≈ '+money(Math.round(price*.55*TIERS[d.tiers[id]||'std'].cost))+' cad.')+'</small></span>'+(lock?'':'<button type="button" data-a="dec" data-v="'+id+'">−</button><b>'+n+'</b><button type="button" data-a="inc" data-v="'+id+'">+</button>'+tierSel(id,d.tiers[id]||'std'))+'</div>'}).join('');
  h+='<div class="card"><input type="text" data-s="mname" placeholder="Nome del modello" value="'+(d.name||'').replace(/"/g,'')+'"><div class="row"><button type="button" data-a="save">💾 Salva modello</button></div></div>';
  h+=y.models.map(m=>{const st=stats(y,m);return '<div class="card"><b>'+m.name+'</b> · '+shipTypes[m.type].name+'<small>'+statsLine(st)+' · Venduti '+(m.sold||0)+'</small><div class="row">'+
   ['1','5'].map(q=>'<button type="button" data-a="order" data-v="'+m.id+':'+q+'">Produci ×'+q+'</button>').join('')+
   '<button type="button" data-a="load" data-v="'+m.id+'">Modifica</button><button type="button" data-a="del" data-v="'+m.id+'">Elimina</button></div></div>'}).join('');
  return h;
 }
 function tabMarket(y){
  const w=worksOf(ui.key),mk=market(),e=expansion();
  let h='<div class="card"><b>Pubblicità</b><small>Un modello pubblicizzato attira più clienti (10 giorni) e aumenta la fama del cantiere. Costo '+money(600*y.level)+'.</small>'+(y.ad.days>0?'<small>In corso: '+y.ad.days+' g · '+(y.models.find(m=>m.id===y.ad.model)?.name||'')+'</small>':'')+
   '<div class="row">'+y.models.map(m=>'<button type="button" data-a="ad" data-v="'+m.id+'">📣 '+m.name+'</button>').join('')+(y.models.length?'':'<small>Crea prima un modello.</small>')+'</div></div>';
  const stock=w.builds.map((b,i)=>({b,i}));
  h+='<div class="card"><b>Magazzino navi</b>'+(stock.length?stock.map(({b,i})=>'<div class="row"><span>'+(b.mname||shipTypes[b.type].name)+'<small>'+(b.quality?'Qualità '+Math.round(b.quality*100)+' · ':'')+'Valore ~'+money(b.price||600)+'</small></span><button type="button" data-a="keep" data-v="'+i+'">Tieni</button><button type="button" data-a="sell" data-v="'+i+'">Vendi ora</button></div>').join(''):'<small>Vuoto.</small>')+'</div>';
  h+='<div class="card"><b>Concorrenza</b><small>Fattore domanda per te: ×'+demandFactor(y,ui.si).toFixed(2)+' (tuo punteggio '+playerScore(y)+')</small>'+
   Object.entries(mk.scores).map(([id,sc])=>{const rec=companyCatalog.find(r=>r[0]===id),c=e.companies[id];return '<div class="row"><span>'+(rec?rec[1]:id)+'<small>Qualità ×'+(c.q??1).toFixed(2)+' · prezzi ×'+(c.p??1).toFixed(2)+'</small></span><b>'+sc+'</b></div>'}).join('')+'</div>';
  return h;
 }
 function tabPlant(y){
  const up=4350*y.level;
  return '<div class="card"><b>Livello '+y.level+'/6</b><small>Più livelli = linea più veloce, qualità maggiore e missili avanzati.'+(y.inherited?' Fabbrica ereditata dalla conquista.':'')+'</small>'+(y.level<6?'<div class="row"><button type="button" data-a="up">⬆️ Potenzia · '+money(up)+'</button></div>':'')+'</div>'+
   '<div class="card"><b>Nome</b><input type="text" data-s="yname" value="'+y.name.replace(/"/g,'')+'"></div>'+
   '<div class="card"><b>Livrea di fabbrica</b><div>'+['#5fa8ff','#ff6f6f','#6fe0b0','#ffcf5a','#c79bff','#e8eef5','#ff9f43'].map(c=>'<span class="sw'+(y.paint===c?' on':'')+'" data-a="paint" data-v="'+c+'" style="background:'+c+'"></span>').join('')+'</div></div>'+
   '<div class="card"><small>Vendite totali '+y.sold+' · Incassi '+money(y.earned)+'</small><div class="row"><button type="button" data-a="ind">Industria generale</button></div></div>';
 }
 function act(a,v,el){
  const y=yards()[ui.key];if(!y)return;const d=ui.design;
  if(a==='hull'){d.type=Number(v);d.mods={};d.tiers={};d.order=[];ui.view='design';return renderUI()}
  if(a==='sclose'){ui.station=null;return renderUI()}
  if(a==='editcopy'){const m=curModel(y);ui.design={type:m.type,frame:m.frame,mods:{...m.mods},tiers:{...m.tiers},order:[...(m.order||[])],name:(m.name||'')+' bis'};ui.view='design';ui.sel=null;return renderUI()}
  if(a==='stype'||a==='sinc'||a==='sdec'||a==='srem'){
   const S=stationsFor(curModel(y),true),st=S[ui.station];if(!st)return;ui.view='design';ui.sel=null;d.order=d.order&&d.order.length?d.order:S.filter(x=>x.k==='mod').map(x=>x.id);
   const slots=moduleSlots({type:d.type}),used=Object.values(d.mods).reduce((x,z)=>x+z,0);
   if(a==='stype'&&v){
    if(st.k==='add'){if(used>=slots){toast('Slot dei moduli esauriti per questo telaio');return renderUI()}d.mods[v]=1;d.order.push(v)}
    else if(v!==st.id){const n=Math.min(d.mods[st.id]||1,moduleMax({type:d.type},v));d.mods[v]=n;d.tiers[v]=d.tiers[st.id]||'std';d.mods[st.id]=0;d.order=d.order.map(x=>x===st.id?v:x)}
   }
   if(a==='sinc'){const n=d.mods[st.id]||0;if(n>=moduleMax({type:d.type},st.id)||used>=slots){toast('Limite di moduli raggiunto');return}d.mods[st.id]=n+1}
   if(a==='sdec'){const n=d.mods[st.id]||0;d.mods[st.id]=Math.max(0,n-1);if(!d.mods[st.id]){d.order=d.order.filter(x=>x!==st.id);ui.station=null}}
   if(a==='srem'){d.mods[st.id]=0;d.order=d.order.filter(x=>x!==st.id);ui.station=null}
   return renderUI();
  }
  if(a.startsWith('tier:')){const id=a.slice(5);if(id==='frame')d.frame=v;else d.tiers[id]=v;ui.view='design';return renderUI()}
  if(a==='mname'){d.name=v;return}
  if(a==='yname'){y.name=String(v).slice(0,28)||y.name;$('yardTitle').textContent='🏭 '+y.name+' · Livello '+y.level;return}
  if(a==='inc'||a==='dec'){const n=d.mods[v]||0,slots=moduleSlots({type:d.type}),used=Object.values(d.mods).reduce((x,z)=>x+z,0);
   ui.view='design';ui.sel=null;d.order??=[];
   if(a==='inc'){if(n>=moduleMax({type:d.type},v)||used>=slots){toast('Limite di moduli raggiunto');return}d.mods[v]=n+1;if(!d.order.includes(v))d.order.push(v)}else if(n>0){d.mods[v]=n-1;if(!d.mods[v])d.order=d.order.filter(x=>x!==v)}return renderUI()}
  if(a==='save'){if(y.models.length>=3+y.level){toast('Troppi modelli: eliminane uno');return}
   const used=Object.values(d.mods).reduce((x,z)=>x+z,0);if(!used){toast('Aggiungi almeno un modulo');return}
   const id='m'+Date.now().toString(36);y.models.push({id,name:(d.name||shipTypes[d.type].name+' '+(y.models.length+1)).slice(0,24),type:d.type,frame:d.frame,mods:{...d.mods},tiers:{...d.tiers},order:[...(d.order||[])],sold:0});d.name='';toast('Modello salvato');return renderUI()}
  if(a==='load'){const m=y.models.find(x=>x.id===v);if(m){ui.design={type:m.type,frame:m.frame,mods:{...m.mods},tiers:{...m.tiers},order:[...(m.order||[])],name:m.name};ui.view='design';y.models=y.models.filter(x=>x!==m);renderUI()}return}
  if(a==='del'){y.models=y.models.filter(x=>x.id!==v);if(y.order?.model===v)y.order=null;return renderUI()}
  if(a==='order'){const [id,q]=v.split(':'),m=y.models.find(x=>x.id===id);if(!m)return;if(y.order){toast('C’è già un ordine in corso');return}
   y.order={model:id,qty:Number(q),done:0,prog:0,prev:0,running:false};ui.tab='line';ui.sel=id;ui.view='order';ui.station=null;toast('Ordine avviato: '+m.name+' ×'+q);return renderUI()}
  if(a==='cancel'){y.order=null;return renderUI()}
  if(a==='ad'){const cost=600*y.level;if(state.credits<cost){toast('Crediti insufficienti');return}state.credits-=cost;y.ad={days:10,model:v};y.fame=Math.min(60,y.fame+3);toast('📣 Campagna avviata');updateUI();return renderUI()}
  if(a==='keep'||a==='sell'){const w=worksOf(ui.key),b=w.builds[Number(v)];if(!b)return;
   if(a==='keep'){const vessel=addFleetShip(b.type);Object.assign(shipBlueprint(vessel).modules,b.modules)}else{state.credits+=Math.round((b.price||600)*.85);toast('Venduta a prezzo di magazzino')}
   w.builds.splice(Number(v),1);save(0,false);updateUI();return renderUI()}
  if(a==='up'){const cost=4350*y.level;if(y.level>=6||state.credits<cost){toast('Livello massimo o crediti insufficienti');return}state.credits-=cost;y.level++;updateUI();return renderUI()}
  if(a==='paint'){y.paint=v;return renderUI()}
  if(a==='view'){ui.view=v;ui.station=null;return renderUI()}
  if(a==='ind'){closeYard();industryMenu(ui.si,ui.pi);return}
 }
 // ───────── animazione catena di montaggio ─────────
 // v5.9.2: una postazione (macchinario + operai) per ogni tipo di modulo, nell'ordine in cui li monta
 function stationsFor(model,withAdd){
  const mods=model.mods||{},S=[{k:'frame',n:'Telaio',ic:'🔩',col:'#8fb4d0',ids:[]}];
  const order=model.order&&model.order.length?model.order.filter(id=>mods[id]>0):[];
  for(const [,id] of moduleKinds)if(mods[id]>0&&!order.includes(id))order.push(id);
  for(const id of order){const g=GROUPS.find(G=>G[3].includes(id))||GROUPS[2],k=cat(id);
   S.push({k:'mod',id,n:(k?k[0]:id).split(' ')[0].slice(0,9)+' ×'+mods[id],ic:g[1],col:TIER_COL[(model.tiers||{})[id]||'std'],gcol:g[2],ids:[id]})}
  if(withAdd)S.push({k:'add',n:'+ Postazione',ic:'➕',col:'#5c7290',ids:[]});
  S.push({k:'paint',n:'Vernice',ic:'🎨',col:'#ff9f43',ids:[]},{k:'test',n:'Collaudo',ic:'✅',col:'#6fe08a',ids:[]});
  return S;
 }
 const off=document.createElement('canvas');off.width=120;off.height=100;
 const SPACING=92,LEFT=70,RIGHT=80,LH=230;
 function lineGeom(model,withAdd){const S=stationsFor(model,withAdd),n=S.length,W=Math.max(420,LEFT+RIGHT+n*SPACING);return {S,n,W}}
 // avanzamento lungo la linea: ogni postazione occupa una quota proporzionale al suo tempo di lavoro
 function lineMap(model,S){const w=S.map(st=>st.k==='add'?0:Math.max(.6,stationDays(model,st)));const tot=w.reduce((a,b)=>a+b,0)||1;let acc=0;return S.map((st,i)=>{const a=acc/tot;acc+=w[i];return {a,b:acc/tot}})}
 function stationAt(map,p){for(let i=0;i<map.length;i++)if(p<map[i].b||i===map.length-1)return {i,u:Math.max(0,Math.min(1,(p-map[i].a)/Math.max(1e-6,map[i].b-map[i].a)))};return {i:0,u:0}}
 let userScrollAt=0;
 function loop(){
  raf=requestAnimationFrame(loop);const cv=$('yardCv');if(!cv)return;
  const y=yards()[ui.key];if(!y)return;
  const model=curModel(y),edit=ui.view==='design'||!y.order,g=lineGeom(model,edit);
  if(cv.width!==g.W){cv.width=g.W;cv.height=LH}
  const box=$('yardScroll');if(box){const k=box.clientWidth/420;cv.style.width=Math.round(g.W*k)+'px';cv.style.height=Math.round(LH*k)+'px'}
  drawLine(cv.getContext('2d'),performance.now()/1000,y,model,g,edit);
 }
 function drawLine(c,t,y,model,g,edit){
  const {S,n,W}=g,H=LH;c.imageSmoothingEnabled=false;
  const o=(!edit&&y.order)?y.order:null,map=lineMap(model,S);
  // sfondo del capannone, lungo quanto la linea
  let gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#101a2e');gr.addColorStop(.62,'#18263d');gr.addColorStop(.63,'#222c3a');gr.addColorStop(1,'#151b26');c.fillStyle=gr;c.fillRect(0,0,W,H);
  c.fillStyle='#1b2a44';for(let x=0;x<W;x+=42)c.fillRect(x,22,2,100);
  for(let x=14;x<W;x+=42){c.fillStyle=(Math.floor(t*.7+x)%7)?'#294a74':'#0f1b2e';c.fillRect(x,34,22,12);c.fillRect(x,54,22,12)}
  c.fillStyle='#2b3b57';c.fillRect(0,14,W,7);c.fillStyle='#46618a';c.fillRect(0,14,W,1);
  for(let x=24;x<W;x+=70){c.fillStyle='#3a4a66';c.fillRect(x,21,2,6);const fl=.7+.3*Math.sin(t*3+x);c.fillStyle='rgba(255,240,190,'+fl.toFixed(2)+')';c.fillRect(x-3,27,8,3);c.fillStyle='rgba(255,240,190,.07)';c.beginPath();c.moveTo(x-3,30);c.lineTo(x+5,30);c.lineTo(x+22,120);c.lineTo(x-20,120);c.fill()}
  c.fillStyle='#202b3d';c.fillRect(0,100,W,6);c.fillStyle='#d8b030';for(let x=0;x<W;x+=16)c.fillRect(x,104,8,2);
  for(let i=0;i<Math.max(4,n/2|0);i++){const wx=((t*14*(i%2?1:-1)+i*113)%(W+30)+W+30)%(W+30)-15,dir=i%2?1:-1;worker(c,wx,98,t*5+i,['#ffd24a','#ff7a5c','#7ad0ff','#a0e07a'][i%4],dir,true)}
  // nastro trasportatore
  const x0=LEFT,L=W-LEFT-RIGHT,by=150;
  c.fillStyle='#10161f';c.fillRect(x0-18,by+12,L+44,4);
  c.fillStyle='#2a3342';c.fillRect(x0-40,by,L+68,14);c.fillStyle='#3d4a60';c.fillRect(x0-40,by,L+68,2);
  c.fillStyle='#1b222d';const off2=(t*26)%12;for(let x=x0-40-12+off2;x<x0+L+28;x+=12){if(x>x0-42)c.fillRect(Math.round(x),by+3,2,9)}
  for(let x=x0-30;x<x0+L+20;x+=40){c.fillStyle='#232b38';c.fillRect(x,by+16,5,28);c.fillStyle='#2f3a4c';c.fillRect(x-3,by+42,11,3)}
  // avanzamento: la linea parte da zero
  let p;
  if(o&&o.running){const f=Math.min(1,(performance.now()-lastDay)/12000);p=Math.min(.999,(o.prev||0)+((o.prog||0)-(o.prev||0))*f)}
  else if(!o)p=(t/40)%1;else p=0;
  const at=stationAt(map,p),sp=L/n;
  // ingresso: pila di lamiere grezze da cui nasce il telaio
  c.fillStyle='#4a5566';for(let k=0;k<3;k++)c.fillRect(x0-56+k*2,by-6-k*4,22,3);c.fillStyle='#6d7a8e';c.fillRect(x0-56,by-18,22,1);
  S.forEach((st,i)=>{
   const sx=x0+(i+.5)*sp,active=(!o||o.running)&&at.i===i&&st.k!=='add',u=at.i===i?at.u:0,sel=ui.station===i;
   if(st.k==='add'){c.strokeStyle='#5c7290';c.setLineDash([4,4]);c.strokeRect(sx-24,60,48,90);c.setLineDash([]);c.font='18px monospace';c.textAlign='center';c.fillStyle='#8fb4d0';c.fillText('+',sx,112);c.font='8px monospace';c.fillText('Postazione',sx,53);return}
   c.fillStyle='#34445f';c.fillRect(sx-24,60,4,92);c.fillRect(sx+20,60,4,92);c.fillStyle=st.gcol||st.col;c.fillRect(sx-26,56,52,5);c.fillStyle='#0c1322';c.fillRect(sx-24,61,48,3);
   c.fillStyle='rgba(255,255,255,.12)';c.fillRect(sx-26,56,52,1);
   c.font='8px monospace';c.textAlign='center';c.fillStyle=sel?'#2a4a72':'#0c1322';c.fillRect(sx-30,44,60,11);c.fillStyle=st.col;c.fillText(st.n,sx,52);
   if(sel){c.strokeStyle='#ffe08a';c.lineWidth=1;c.strokeRect(sx-29.5,43.5,59,12)}
   // macchinario dedicato: fornitore del modulo dall'alto
   c.fillStyle='#3a4a66';c.fillRect(sx-3,26,6,30);
   if(st.k==='mod'&&active){const ph=(t*.8+i*.3)%1;c.fillStyle=st.col;c.fillRect(sx-3,Math.round(30+ph*22),6,5);c.fillStyle='#fff';c.fillRect(sx-3,Math.round(30+ph*22),6,1)}
   const swing=active?Math.sin(t*5+i)*.5+.5:0,tipX=sx+(active?Math.sin(t*3+i)*6:0),tipY=by-36+(active?swing*14:-8);
   c.strokeStyle='#8c9bb5';c.lineWidth=3;c.beginPath();c.moveTo(sx-8,64);c.lineTo(sx-8+(tipX-sx+8)*.5,64+(tipY-64)*.35-6);c.lineTo(tipX,tipY);c.stroke();
   c.fillStyle='#bcc8de';c.fillRect(Math.round(tipX)-2,Math.round(tipY),4,4);
   if(active&&u>.1&&u<.9){for(let k=0;k<5;k++){const a=Math.random()*6.28,r=Math.random()*9;c.fillStyle=k%2?'#fff3a0':'#ffb030';c.fillRect(Math.round(tipX+Math.cos(a)*r),Math.round(tipY+3+Math.sin(a)*r*.6),1+(k%2),1)}c.fillStyle='rgba(255,230,140,.25)';c.beginPath();c.arc(tipX,tipY+4,10,0,6.28);c.fill()}
   worker(c,sx-18,188,t*6+i*2,st.gcol||st.col,1,active);worker(c,sx+16,188,t*5.3+i*3+1,'#ffd24a',-1,active);
   if(active){c.fillStyle='rgba(120,220,255,.16)';c.fillRect(sx-14,64,28,16);c.fillStyle='#8fe9ff';c.fillRect(sx-12,66,Math.round(24*u),2);c.fillRect(sx-12,70,14,1);c.fillRect(sx-12,73,18,1)}
  });
  if(o){c.fillStyle='#4a5a74';for(let k=0;k<Math.min(3,o.qty-o.done-1);k++)c.fillRect(x0-60-k*5,by-30,12,8);c.font='8px monospace';c.textAlign='left';c.fillStyle='#8fb4d0';if(o.qty-o.done-1>0)c.fillText('×'+(o.qty-o.done-1),x0-62,by-34)}
  // l'unità: niente all'inizio, poi il telaio cresce, ogni postazione aggiunge il suo modulo
  const use=new Set();for(let i=0;i<at.i;i++)for(const id of S[i].ids)use.add(id);
  if(S[at.i].k==='mod'&&at.u>.6)for(const id of S[at.i].ids)use.add(id);
  const spr=sprite(model,use),unitX=x0+(at.i+at.u)*sp;
  if(spr){
   const oc=off.getContext('2d');oc.clearRect(0,0,120,100);oc.save();oc.translate(60,50);oc.rotate(Math.PI/2);oc.imageSmoothingEnabled=false;
   const frameStage=at.i===0;
   if(frameStage){oc.filter='grayscale(1) brightness(.75)';oc.beginPath();oc.rect(-40,-40,80,80*at.u);oc.clip()} // il telaio viene saldato a partire dalla prua
   else if(!use.size){oc.filter='grayscale(1) brightness(.8)'}
   oc.drawImage(spr,-34,-40,68,80);oc.restore();oc.filter='none';
   const pIdx=S.findIndex(st=>st.k==='paint');if(at.i>=pIdx&&pIdx>=0){const pd=at.i>pIdx?1:at.u;oc.globalCompositeOperation='source-atop';oc.fillStyle=y.paint;oc.globalAlpha=Math.min(.5,pd*.6);oc.fillRect(0,0,120,100);oc.globalAlpha=1;oc.globalCompositeOperation='source-over'}
   if(frameStage&&at.u>.05){for(let k=0;k<4;k++){c.fillStyle=k%2?'#fff3a0':'#ffb030';c.fillRect(Math.round(unitX+40-80*at.u+Math.random()*3),by-26+Math.round(Math.random()*18),2,1)}}
   c.drawImage(off,0,0,120,100,Math.round(unitX-60),by-68,120,100);
   if(S[at.i].k==='test'&&at.u>.5){c.fillStyle='rgba(120,255,160,'+(.4+.3*Math.sin(t*8)).toFixed(2)+')';c.font='bold 12px monospace';c.textAlign='center';c.fillText('✔',unitX,by-56)}
  }
  if(o&&o.done>0){for(let k=0;k<Math.min(3,o.done);k++){const m=sprite(model,new Set(Object.keys(model.mods||{})));if(m){c.save();c.translate(x0+L+34+k*3,by-10-k*13);c.rotate(Math.PI/2);c.drawImage(m,-14,-16,28,32);c.restore()}}}
  // etichetta fissa sul bordo visibile
  const box=$('yardScroll'),sl=box?box.scrollLeft/(box.clientWidth/420):0;
  c.fillStyle='rgba(8,14,26,.82)';c.fillRect(0,0,W,12);c.font='9px monospace';c.textAlign='left';c.fillStyle='#bfe0ff';
  const days=stats(y,model)?.days||MIN_DAYS;
  const lbl=o?(o.running?'Produzione '+Math.round(p*100)+'% · '+S[at.i].n+' · '+days+' g/unità':'In attesa di fondi'):(edit?'Progetto · tocca una postazione per cambiarla · '+days+' g/unità':'Anteprima');
  c.fillText(lbl,4+sl,9);
  c.fillStyle='#1d2c47';c.fillRect(sl+330,3,84,6);c.fillStyle=y.paint;c.fillRect(sl+330,3,Math.round(84*p),6);
  // durante la produzione la vista segue l'unità, se non stai scorrendo tu
  if(box&&o&&o.running&&performance.now()-userScrollAt>4000){const k=box.clientWidth/420,want=Math.max(0,unitX*k-box.clientWidth/2);if(Math.abs(box.scrollLeft-want)>4)box.scrollLeft+=(want-box.scrollLeft)*.08}
 }
 function worker(c,x,y,ph,col,dir,busy){
  x=Math.round(x);const b=busy?Math.round(Math.sin(ph)*1.4):0;
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x-3,y+9,8,2);
  c.fillStyle='#2b3550';c.fillRect(x-2,y+5,2,5);c.fillRect(x+1,y+5,2,5);
  c.fillStyle=col;c.fillRect(x-3,y-1+b,6,7);
  c.fillStyle='#f0c7a0';c.fillRect(x-2,y-5+b,4,4);
  c.fillStyle=col;c.fillRect(x-3,y-7+b,6,3);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x-2,y-7+b,2,1);
  const arm=busy?Math.round(Math.sin(ph*1.7)*2):0;c.fillStyle='#f0c7a0';c.fillRect(x+(dir>0?3:-5),y+1+arm,2,3);
 }
 // ───────── wrapper: daily, perdita fabbriche delle aziende, hangar sulla superficie ─────────
 const _pl=plotFactoryOwnerLoss;
 plotFactoryOwnerLoss=function(id,key){if(id)lost()[key]=1;return _pl.apply(this,arguments)};
 const prevDaily=window.daily;
 window.daily=function(){prevDaily.apply(this,arguments);try{yardsDaily()}catch(e){console.error('yard',e)}};
 window.openYard=openYard;window.yardsDaily=yardsDaily;window.yardStats=stats;
 // clienti che atterrano sulla superficie (disegnati nel globo)
 const _marks=window.__surfaceMarks;
 window.__surfaceMarks=function(proj,c,t,F){
  if(_marks)_marks.apply(this,arguments);
  try{const P=window.__yardPos;if(!P||performance.now()-P.at>400||surfacePlanet===null)return;
   const key=surfaceSystem+':'+surfacePlanet,y=yards()[key];if(!y||!state.owned.includes(key))return;
   const k=Math.min(4,(y.visitors||0)+(y.ad?.days>0?1:0)+(y.fame>=4?1:0));if(!k)return;
   const now=performance.now()/1000;
   for(let i=0;i<k;i++){const ph=((now/7)+i/k)%1,side=i%2?1:-1,s=P.s;
    const sx=P.x+side*s*(3-ph*2.6),sy=P.y-s*(5-ph*5.2)-s*.2,sc=1-ph*.5;
    c.save();c.translate(sx,sy);c.rotate(side*(.5-ph*.5));c.globalAlpha=ph>.93?(1-ph)/.07:1;
    const z=Math.max(F(2),s*.22*sc);c.fillStyle='#cfd8e6';c.beginPath();c.moveTo(0,-z*1.6);c.lineTo(z,z);c.lineTo(0,z*.5);c.lineTo(-z,z);c.closePath();c.fill();
    c.fillStyle='#ffb35f';c.fillRect(-z*.3,z*.6,z*.6,z*.8*(1-ph*.8));c.restore()}
  }catch(e){}
 };
})();
