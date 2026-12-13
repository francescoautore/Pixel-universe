/* Layout dei menu: il salvataggio contiene riferimenti alle voci, mai codice o callback. */
(function(){
 'use strict';
 const EDITOR='menuLayoutEditor',STORAGE='pixelUniverse.menuLayout.v1',DIRECTORY='pixelUniverse.menuDirectory.v1';
 const MAX_RULES=1200,MAX_MENUS=100,PAGE_SIZE=12;
 const esc=escapeBattleText;
 const clean=s=>String(s??'').replace(/\s+/gu,' ').trim();
 const safe=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n;
 const identity=(route,label,n=0)=>JSON.stringify([route,label,n]);
 const published=window.__menuCatalog||[],groups=new Map(),index=new Map(),memory=new Map(),renderers=new Map(),routeTitles=new Map();
 const chrome=[
  ['menuBtn','Sistema stellare','Centro di comando'],
  ['nearBtn','Pianeti','Pianeti del sistema'],
  ['fleetBtn','Flotta','Gestione flotta'],
  ['mapBtn','Galassia / sistema','Cambia mappa'],
  ['autoBtn','Pilota automatico','Imposta la rotta verso il bersaglio'],
  ['saveBtn','Salvataggi','Salva e carica'],
  ['quickAuto','Pilota auto rapido','Pilota automatico dell’ammiraglia'],
  ['quickFortress','Fortezza della Solitudine','Entra nella Fortezza'],
  ['quickMission','Obiettivo della missione','Missioni in corso'],
  ['quickNovel','Storia','Missioni della storia'],
  ['quickMarket','Mercato del sistema','Atlante commerciale'],
  ['phenomenaBtn','Scoperte','Fenomeni e scoperte'],
  ['mapCenter','Centra nave','Centra la visuale'],
  ['galaxyLegendButton','Legenda','Legenda galattica']
 ];
 const titles={'@hud':'Plancia di volo','@battle':'Comandi di battaglia','@fortress':'Fortezza della Solitudine',
  'showSystem:*':'Scheda del sistema','showLocation:planet:*':'Scheda del pianeta','dynasty:*':'Profilo di una dinastia',
  'company:*':'Scheda di una società','command:*':'Sezione del centro di comando'};
 function titleText(route,name){
  return titles[route]||(!name||/[+]|\$\{/.test(name)?route.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[:_*]+/g,' ').trim():name);
 }
 for(const [route,title,entries] of published){
  groups.set(route,titleText(route,title));
  for(const [label,dest,action] of entries){
   index.set(identity(route,label),{route,label,n:0,dest,action});
  }
 }
 for(const [route,title] of Object.entries(titles))groups.set(route,title);
 for(const [id,label,action] of chrome){
  index.set(identity('@hud',label),{route:'@hud',label,n:0,dest:'',action,id,protected:id==='menuBtn'});
 }
 const patterns=[...groups.keys()].filter(k=>k.endsWith('*')).sort((a,b)=>b.length-a.length);
 const scope=route=>{
  if(groups.has(route))return route;
  return patterns.find(k=>route.startsWith(k.slice(0,-1)))||route;
 };
 const matches=(target,route)=>target===route||target===scope(route);
 const persistent=(key,fallback)=>{
  try{return JSON.parse(localStorage.getItem(key))||fallback}catch(e){return fallback}
 };
 function validRef(r){
  return r&&safe(r.route,160)&&r.route!==EDITOR&&safe(r.label,250)&&Number.isInteger(r.n)&&r.n>=0&&r.n<=199;
 }
 function parse(json){
  if(json?.format!=='pixel-universe-menu-layout'||json.version!==1||!Array.isArray(json.rules)||json.rules.length>MAX_RULES)return null;
  const result=new Map();
  for(const rule of json.rules){
   if(!validRef(rule)||(rule.mode!=='hide'&&rule.mode!=='move')||
      (rule.mode==='move'&&(!safe(rule.to,160)||rule.to.startsWith('@')||rule.to===EDITOR||matches(rule.route,rule.to))))return null;
   const source=index.get(identity(rule.route,rule.label,rule.n));
   if(source?.protected)continue;
   result.set(identity(rule.route,rule.label,rule.n),{route:rule.route,label:rule.label,n:rule.n,mode:rule.mode,to:rule.mode==='move'?rule.to:''});
  }
  return result;
 }
 const serialize=map=>({format:'pixel-universe-menu-layout',version:1,rules:[...map.values()]});
 const stored=persistent(DIRECTORY,[]);
 for(const row of (Array.isArray(stored)?stored:[]).slice(-1800)){
  if(validRef(row)&&typeof row.dest==='string'&&row.dest.length<=160&&typeof row.title==='string'&&row.title.length<=160){
   const k=identity(row.route,row.label,row.n);
   const ref={...index.get(k),route:row.route,label:row.label,n:row.n,dest:row.dest,title:row.title};
   if(!index.has(k)||row.dest)memory.set(k,ref);
   if(row.title)routeTitles.set(row.route,row.title);
  }
 }
 let layout=parse(persistent(STORAGE,null))||new Map(),draft=null,returnRoute=null;
 let query='',filter='*',page=0,message='',directoryTimer=null,dispatching=false;
 const wired=new WeakSet(),activeActions=new Map(),templateToLast=new Map();
 const savedElement=new WeakMap();

 function routeTitle(route){
  if(!route)return '';
  const live=renderers.get(route)?.title;
  if(live)return live;
  return routeTitles.get(route)||groups.get(route)||groups.get(scope(route))||titleText(route);
 }
 function record(entry){
  const k=identity(entry.route,entry.label,entry.n),old=memory.get(k);
  if(old&&old.title===entry.title&&old.dest===entry.dest)return;
  memory.delete(k);memory.set(k,entry);
  if(entry.title)routeTitles.set(entry.route,entry.title);
  while(memory.size>1700)memory.delete(memory.keys().next().value);
  if(directoryTimer===null)directoryTimer=setTimeout(()=>{
   directoryTimer=null;
   try{localStorage.setItem(DIRECTORY,JSON.stringify([...memory.values()]))}catch(e){}
  },450);
 }
 function rememberRoute(route,title,show){
  if(typeof show!=='function')return;
  renderers.delete(route);renderers.set(route,{title,show,world:state.system,save:state});
  templateToLast.set(scope(route),route);
  if(renderers.size>MAX_MENUS)renderers.delete(renderers.keys().next().value);
 }
 const ruleFor=entry=>layout.get(identity(entry.route,entry.label,entry.n))||
  layout.get(identity(scope(entry.route),entry.label,entry.n));
 function track(button,entry){
  savedElement.set(button,entry);
  if(wired.has(button))return;
  wired.add(button);
  button.addEventListener('click',()=>{
   const ref=savedElement.get(button);
   if(!ref)return;
   const before=panelRoute?.key;
   setTimeout(()=>{
    const dest=overlay.classList.contains('show')?panelRoute?.key:null;
    if(dest&&dest!==before&&dest!==EDITOR)record({...ref,dest});
   },0);
  },true);
 }
 function buttonLabel(b){
  if(!b.querySelector('br'))return clean(b.textContent);
  const copy=b.cloneNode(true);
  for(const br of copy.querySelectorAll('br'))br.replaceWith(' ');
  return clean(copy.textContent);
 }
 function captureButtons(root,route,title){
  const counts=new Map();
  for(const b of root.querySelectorAll('button')){
   if(b.closest('.panel-tools,[data-layout-moved],.menu-editor,.menu-layout-launcher'))continue;
   // Alcuni pulsanti fissi vengono rappresentati nel gruppo Plancia.
   if(route!=='@hud'&&chrome.some(([id])=>id===b.id))continue;
   const label=buttonLabel(b)||clean(b.getAttribute('aria-label'))||clean(b.title);
   if(!label||label.length>250)continue;
   const n=counts.get(label)||0;counts.set(label,n+1);
   const id=identity(route,label,n),known=index.get(identity(scope(route),label,n)),old=memory.get(id);
   const ref={route,label,n,title,dest:old?.dest||known?.dest||''};
   activeActions.set(id,b);
   track(b,ref);
   if(!known||route!==scope(route))record(ref);
   b.classList.toggle('menu-layout-hidden',!!ruleFor(ref));
  }
 }
 function hud(){
  for(const [id,label] of chrome){
   const b=document.getElementById(id);
   if(!b)continue;
   const ref=index.get(identity('@hud',label));
   track(b,ref);
   b.classList.toggle('menu-layout-hidden',!ref.protected&&!!ruleFor(ref));
  }
 }

 // Questi ingressi aprono schermate. I comandi che cambiano la partita vengono eseguiti solo dal pulsante originale.
 const openers=new Map([
  ['universe',()=>universe()],['fleet',()=>fleet()],['showSaves',()=>showSaves()],
  ['routeHub',()=>routeHub()],['shipyard',()=>shipyard()],['companies',()=>companiesMenu()],
  ['galacticDiplomacy',()=>galacticDiplomacy()],['tradeAtlas',()=>tradeAtlas(current().production)],
  ['systemTradeAtlas',()=>systemTradeAtlas()],['showCivs',()=>showCivs()],['showSpecies',()=>showSpecies()],
  ['showOwned',()=>showOwned()],['armyMenu',()=>armyMenu()],['showLog',()=>showLog()],
  ['prisoners',()=>window.prisonersMenu()],['dynasties',()=>window.dynastyMenu()],
  ['pirateBaseMenu',()=>pirateBaseMenu()],['options',()=>window.showOptions()],
  ['battleHub',()=>battleHub()],['contracts',()=>contractsMenu()],['careerLicences',()=>licenceMenu()],
  ['frontierDossier',()=>frontierDossier()],['showWrecks',()=>showWrecks()],
  ['galaxyLegend',()=>document.getElementById('galaxyLegendButton')?.click()]
 ]);
 function commandMenuRoute(route,show=false){
  if(!/^command:(Navigazione|Flotta|Commercio|Colonie|Diplomazia e guerra|Missioni e carriera)$/u.test(route))return false;
  if(!show)return true;
  universe();
  const title=route.slice(8);
  const section=[...panel.querySelectorAll('.command-home button:not([data-layout-moved])')]
   .find(b=>clean(b.textContent).endsWith(' '+title));
  if(!section)return false;
  section.click();return panelRoute?.key===route;
 }
 function observed(route){
  const r=renderers.get(route);
  if(!r||r.save!==state)return null;
  if(/:/.test(route)&&r.world!==state.system&&!route.startsWith('command:'))return null;
  return r.show;
 }
 function knownOpener(route){
  if(openers.has(route))return openers.get(route);
  const m=/^showSystem:(\d+)$/u.exec(route);
  if(m&&systems[Number(m[1])])return ()=>showSystem(Number(m[1]));
  return null;
 }
 function sourceRoute(route){
  if(!route.endsWith('*'))return route;
  const previous=templateToLast.get(route);
  return previous&&(knownOpener(previous)||observed(previous))?previous:route;
 }
 function liveButton(route,label,n){
  const button=activeActions.get(identity(route,label,n));
  return button?.isConnected?button:null;
 }
 function canMove(rule){
  if(rule.route==='@hud')return !!document.getElementById(index.get(identity(rule.route,rule.label,rule.n))?.id);
  if(rule.route==='@battle')return !!battle&&!battle.result&&typeof showBattle==='function';
  if(rule.route==='@fortress')return !!window.fortressScene?.();
  const from=sourceRoute(rule.route);
  return !!(knownOpener(from)||observed(from)||commandMenuRoute(from));
 }
 function runMoved(rule){
  if(dispatching)return;
  dispatching=true;
  const last=panelRoute;
  try{
   if(rule.route==='@hud'){
    const id=index.get(identity(rule.route,rule.label,rule.n))?.id,b=document.getElementById(id);
    if(b&&!b.disabled)b.click();else toast('Questo comando non è disponibile qui');
    return;
   }
   const from=sourceRoute(rule.route);
   if(from==='@battle'&&battle&&!battle.result)showBattle();
   else if(from==='@fortress'&&window.fortressScene?.()){
    captureButtons(document.getElementById('fortress'),from,titles[from]);
   }else if(panelRoute?.key!==from){
    const show=knownOpener(from)||observed(from);
    if(show)show();
    else if(!commandMenuRoute(from,true)){
     toast('Apri prima il menu originale per rendere disponibile il pulsante');return;
    }
   }
   const rightScreen=from==='@battle'?!!battle&&!battle.result:
    from==='@fortress'?!!window.fortressScene?.():panelRoute?.key===from;
   const b=rightScreen&&liveButton(from,rule.label,rule.n);
   if(!b||b.disabled){
    if(last?.key&&last.key!==from&&panelRoute?.key!==last.key)last.show();
    toast('La voce non è disponibile nella situazione attuale');return;
   }
   b.click();
  }finally{dispatching=false}
 }
 function appendMoved(route){
  panel.querySelector('[data-layout-moved]')?.remove();
  if(route===EDITOR)return;
  const moved=[...layout.values()].filter(r=>r.mode==='move'&&matches(r.to,route));
  if(!moved.length)return;
  const section=document.createElement('section');
  section.dataset.layoutMoved='1';
  const heading=document.createElement('h3');
  heading.textContent='Comandi spostati';section.append(heading);
  const row=document.createElement('div');row.className='chips';
  for(const rule of moved){
   const b=document.createElement('button');b.type='button';b.textContent=rule.label;
   if(!canMove(rule)){
    b.disabled=true;b.textContent+=' · Apri il menu originale';
   }
   b.onclick=()=>runMoved(rule);row.append(b);
  }
  section.append(row);panel.append(section);
 }
 const css=document.createElement('style');css.textContent=`
.menu-layout-hidden{display:none!important}
.menu-editor .menu-fields{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0}
.menu-editor .menu-fields label{min-width:145px;flex:1}
.menu-editor input,.menu-editor select{max-width:100%;margin-top:4px;width:100%;min-height:36px}
.menu-editor .menu-entry{border-bottom:1px solid #53667f66;padding:10px 0}
.menu-editor .menu-entry small{display:block;color:#b9c9de;margin-top:3px}
.menu-editor h2{margin-bottom:5px}
.menu-editor .menu-entry .chips{margin-top:6px;display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.menu-editor .menu-entry select{width:auto;min-width:170px;max-width:100%;margin:0}
.menu-editor .menu-state{color:#ffdc91}
.menu-editor .menu-status{min-height:1.35em;color:#a6e9d8}
.menu-editor .menu-actions{position:sticky;bottom:0;background:#111b2bf5;padding:8px;border-top:1px solid #526b87;z-index:1}
.menu-layout-launcher{white-space:nowrap}
`;document.head.append(css);

 function routeOptions(includeNative){
  const options=new Map(groups);
  for(const [route,r] of renderers)options.set(route,r.title);
  for(const m of memory.values())if(m.title&&!options.has(m.route))options.set(m.route,m.title);
  return [...options].filter(([r])=>r!==EDITOR&&(includeNative||!r.startsWith('@'))).sort((a,b)=>a[1].localeCompare(b[1],'it'));
 }
 function listEntries(){
  const all=new Map([...index,...memory]);
  for(const r of draft.values()){
   const id=identity(r.route,r.label,r.n);
   if(!all.has(id))all.set(id,r);
  }
  const terms=query.toLocaleLowerCase('it').split(/\s+/u).filter(Boolean);
  return [...all.values()].filter(v=>{
   if(filter!=='*'&&v.route!==filter&&scope(v.route)!==filter)return false;
   const line=[v.label,routeTitle(v.route),routeTitle(v.dest),v.action].join(' ').toLocaleLowerCase('it');
   return terms.every(q=>line.includes(q));
  }).sort((a,b)=>routeTitle(a.route).localeCompare(routeTitle(b.route),'it')||a.label.localeCompare(b.label,'it')||a.n-b.n);
 }
 function statusFor(e){
  const r=draft.get(identity(e.route,e.label,e.n))||draft.get(identity(scope(e.route),e.label,e.n));
  if(!r)return '';
  return r.mode==='hide'?'Rimossa':'Spostata in '+routeTitle(r.to);
 }
 function tagDestination(e){
  const byStatic=index.get(identity(scope(e.route),e.label,e.n));
  const dest=e.dest||byStatic?.dest;
  if(dest)return 'Porta a '+routeTitle(dest);
  const a=e.action||byStatic?.action;
  if(a&&e.route==='@hud')return a;
  return a?'Azione: '+titleText(a):'Azione o schermata contestuale';
 }
 function editRows(){
  const view=document.getElementById('layoutRows');
  if(!view||!draft)return;
  view.replaceChildren();
  const entries=listEntries();
  page=Math.min(page,Math.max(0,Math.ceil(entries.length/PAGE_SIZE)-1));
  panel.querySelector('#layoutCount').textContent=entries.length+' voci · pagina '+(page+1)+' di '+Math.max(1,Math.ceil(entries.length/PAGE_SIZE));
  panel.querySelector('#layoutPrev').disabled=page===0;
  panel.querySelector('#layoutNext').disabled=(page+1)*PAGE_SIZE>=entries.length;
  panel.querySelector('#layoutStatus').textContent=message;
  const destinations=routeOptions(false);
  for(const e of entries.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)){
   const id=identity(e.route,e.label,e.n),row=document.createElement('div');
   row.className='menu-entry';
   const label=document.createElement('b'),from=document.createElement('small'),stateLine=document.createElement('small');
   label.textContent=e.label+(e.n?' ('+(e.n+1)+')':'');from.textContent=routeTitle(e.route)+' · '+tagDestination(e);
   stateLine.className='menu-state';stateLine.textContent=statusFor(e)||(e.protected?'Accesso fisso al centro di comando':'');
   row.append(label,from,stateLine);
   if(!e.protected){
    const chips=document.createElement('div'),select=document.createElement('select');
    chips.className='chips';select.setAttribute('aria-label','Destinazione di '+e.label);
    select.append(new Option('Scegli menu di destinazione',''));
    for(const [route,title] of destinations){
     if(matches(e.route,route)||matches(route,e.route))continue;
     select.append(new Option(title,route));
    }
    const add=(text,action)=>{
     const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;chips.append(b);return b;
    };
    add('Rimuovi',()=>change(e,'hide',''));
    chips.append(select);
    const move=add('Sposta',()=>change(e,'move',select.value));move.disabled=true;
    select.onchange=()=>{move.disabled=!select.value};
    if(statusFor(e))add('Ripristina',()=>{
     draft.delete(id);draft.delete(identity(scope(e.route),e.label,e.n));message='Voce ripristinata nella bozza.';editRows();
    });
    row.append(chips);
   }
   view.append(row);
  }
 }
 function change(e,mode,to){
  if(mode==='move'&&(!to||matches(to,e.route)))return;
  draft.set(identity(e.route,e.label,e.n),{route:e.route,label:e.label,n:e.n,mode,to});
  message='Bozza modificata. Premi «Applica al gioco» per aggiornare i menu.';editRows();
 }
 function downloadLayout(){
  const blob=new Blob([JSON.stringify(serialize(draft),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='Pixel-Universe-Layout-Menu.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 }
 function applyLayout(){
  const data=serialize(draft);
  try{localStorage.setItem(STORAGE,JSON.stringify(data))}catch(e){
   message='Il dispositivo non ha salvato il layout. Puoi esportare la bozza.';editRows();return;
  }
  layout=new Map(draft);hud();
  const bHud=document.getElementById('battleHud');
  if(bHud&&!bHud.hidden)captureButtons(bHud,'@battle',titles['@battle']);
  const fortress=document.getElementById('fortress');
  if(fortress?.classList.contains('on'))captureButtons(fortress,'@fortress',titles['@fortress']);
  message='Layout applicato. Le modifiche restano anche quando riapri il gioco.';editRows();
 }
 function editor(){
  if(panelRoute?.key!==EDITOR&&pendingPanelScroll===null){
   returnRoute=panelRoute;draft=new Map(layout);message='';page=0;query='';filter='*';
  }
  draft??=new Map(layout);
  openMenu(EDITOR,editor,`<div class="menu-editor"><h2>Editor dei menu</h2>
   <p>Scegli una voce, rimuovila oppure spostala. I pulsanti contestuali compaiono nell’elenco quando apri i loro menu. Apri il menu di partenza se una scorciatoia spostata appare inattiva.</p>
   <div class="menu-fields"><label>Menu<select id="layoutMenu"><option value="*">Tutti i menu</option></select></label>
   <label>Cerca voce o destinazione<input id="layoutQuery" type="search"></label></div>
   <div class="chips"><button id="layoutPrev">Precedente</button><span id="layoutCount"></span><button id="layoutNext">Successiva</button></div>
   <div id="layoutRows"></div>
   <div class="menu-actions"><p id="layoutStatus" class="menu-status" role="status"></p><div class="chips">
   <button id="layoutApply">Applica al gioco</button><button id="layoutExport">Esporta layout</button>
   <button id="layoutImport">Importa layout</button><button id="layoutClear">Ripristina tutto</button>
   <button id="layoutExit">Torna al gioco</button><input id="layoutFile" type="file" accept=".json,application/json" hidden></div></div></div>`);
  const select=document.getElementById('layoutMenu'),search=document.getElementById('layoutQuery');
  if(!select)return;
  for(const [route,title] of routeOptions(true))select.append(new Option(title,route));
  select.value=filter;search.value=query;
  select.onchange=()=>{filter=select.value;page=0;editRows()};
  search.oninput=()=>{query=search.value;page=0;editRows()};
  panel.querySelector('#layoutPrev').onclick=()=>{page--;editRows()};
  panel.querySelector('#layoutNext').onclick=()=>{page++;editRows()};
  panel.querySelector('#layoutApply').onclick=applyLayout;
  panel.querySelector('#layoutExport').onclick=downloadLayout;
  const file=panel.querySelector('#layoutFile');
  panel.querySelector('#layoutImport').onclick=()=>file.click();
  file.onchange=async()=>{
   try{
    if(!file.files[0]||file.files[0].size>800000)throw Error();
    const imported=parse(JSON.parse(await file.files[0].text()));
    if(!imported)throw Error();
    draft=imported;message='Layout importato nella bozza. Premi «Applica al gioco».';
   }catch(e){message='File non riconosciuto. La bozza precedente è ancora disponibile.'}
   file.value='';editRows();
  };
  panel.querySelector('#layoutClear').onclick=()=>{draft.clear();message='Bozza ripristinata. Premi «Applica al gioco».';editRows()};
  panel.querySelector('#layoutExit').onclick=()=>{if(returnRoute?.show)returnRoute.show();else escToMap()};
  editRows();
 }

 const render=renderPanel;
 renderPanel=function(){
  const result=render.apply(this,arguments),route=panelRoute?.key;
  if(typeof route!=='string'||route===EDITOR)return result;
  const title=clean(panel.querySelector('h2')?.textContent)||groups.get(scope(route))||titleText(route);
  rememberRoute(route,title,panelRoute.show);
  for(const [id,button] of activeActions){if(!button.isConnected)activeActions.delete(id)}
  captureButtons(panel,route,title);
  const toolbar=panel.querySelector('.panel-tools');
  if(toolbar){
   const button=document.createElement('button');button.type='button';
   button.className='menu-layout-launcher';button.textContent='Editor menu';button.onclick=editor;
   toolbar.append(button);
  }
  appendMoved(route);hud();
  return result;
 };
 const observe=new MutationObserver(changes=>{
  if(!changes.some(change=>[...change.addedNodes].some(n=>n.nodeType===1&&
     !n.closest('[data-layout-moved],.menu-editor,.menu-layout-launcher')&&(n.matches('button')||n.querySelector('button')))))return;
  if(panelRoute?.key&&panelRoute.key!==EDITOR&&overlay.classList.contains('show')){
   captureButtons(panel,panelRoute.key,routeTitle(panelRoute.key));
  }
  const fortress=document.getElementById('fortress');
  if(fortress?.classList.contains('on'))captureButtons(fortress,'@fortress',titles['@fortress']);
 });
 observe.observe(panel,{subtree:true,childList:true});
 const fortress=document.getElementById('fortress');
 if(fortress){
  observe.observe(fortress,{subtree:true,childList:true});
  new MutationObserver(()=>{
   if(fortress.classList.contains('on'))captureButtons(fortress,'@fortress',titles['@fortress']);
  }).observe(fortress,{attributes:true,attributeFilter:['class']});
 }
 const drawBattle=renderBattleHud;
 renderBattleHud=function(){
  const result=drawBattle.apply(this,arguments);
  const root=document.getElementById('battleHud');
  if(root)captureButtons(root,'@battle',titles['@battle']);
  return result;
 };
 window.openMenuLayout=editor;
 hud();
})();
