/* ───────── v6.33 · Atto libero (codice «attolibero») e ordini delle navi ─────────
   · Nel menu «Nuova partita» c'è «🔑 Codice». Con «attolibero» si sblocca «🎬 Atto libero»: qualsiasi missione di qualsiasi
     storia si gioca subito. Le scelte dei capitoli precedenti le prende il sistema a caso (tratti, bandiere, legame).
     Si parte con 6 navi mercantili e 5 da guerra (l'ammiraglia è una nave da guerra con il motore a salto).
     Il salvataggio automatico della storia viene prima spostato in uno slot libero, come in «Nuova partita».
   · Le navi mercantili appena costruite partono con l'ordine «Commercio misto».
   · Cambiare ordine a una nave impegnata (in viaggio o con un carico) lo mette in coda: parte quando finisce l'ordine attuale
     (sh.orderQueue, visibile e modificabile nel menu Ordini). */
(function(){
 'use strict';
 const esc2=s=>String(s).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
 const B=(id,label,dis)=>'<button id="'+id+'" type="button"'+(dis?' disabled':'')+'>'+label+'</button>';
 const bind=m=>{for(const [id,fn] of Object.entries(m)){const el=document.getElementById(id);if(el)el.onclick=fn}};
 const unlocked=()=>{try{return localStorage.getItem('pu_attolibero')==='1'}catch(e){return false}};
 const STORIES=[
  {mode:'piega',name:'Storia 1 · La Piega di Solaria',chapters:()=>novelChaptersPiega,start:()=>startNovel()},
  {mode:'foresta',name:'Storia 2 · La Foresta Nera',chapters:()=>forestChapters,start:()=>window.startForesta()},
  {mode:'seme',name:'Storia 3 · Il Seme sotto la Montagna',chapters:()=>window.__seme&&window.__seme.chapters,start:()=>window.startSeme()},
  {mode:'figlio',name:'Storia 4 · Il Figlio delle Pieghe',chapters:()=>window.__figlio&&window.__figlio.chapters,start:()=>window.startFiglio()},
  {mode:'guscio',name:'Storia 5 · Quello che porti dentro',chapters:()=>window.__guscio&&window.__guscio.chapters,start:()=>window.startGuscio()}];
 const clean=s=>String(s||'').replace(/\{[a-z]+\}/g,'…');

 /* ── codice ── */
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(key,show,html){
  if(key==='newGame'&&typeof html==='string'){html+='<div class="chips" style="margin-top:10px">'+(unlocked()?'<button type="button" id="alOpen" style="border-color:#ffd777">🎬 Atto libero · gioca qualsiasi missione</button>':'')+'<button type="button" id="alCode">🔑 Codice</button></div>'}
  const r=_om.call(this,key,show,html);
  if(key==='newGame')bind({alOpen:storyList,alCode:codeMenu});
  return r}}
 function codeMenu(){openMenu('alCode',codeMenu,'<h2>🔑 Codice</h2><p>Scrivi un codice.</p><input id="alIn" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" style="width:100%;padding:10px;font-size:16px;border-radius:8px;border:1px solid #556;background:#0c1018;color:#eef"><div class="chips">'+B('alOk','✔ Conferma')+'</div>');
  const ok=()=>{const v=(document.getElementById('alIn').value||'').trim().toLowerCase().replace(/\s+/g,'');
   if(v==='attolibero'){try{localStorage.setItem('pu_attolibero','1')}catch(e){}toast('🎬 Atto libero sbloccato: ogni missione di ogni storia è a un tocco');storyList()}else toast('Codice non valido')};
  bind({alOk:ok});const inp=document.getElementById('alIn');if(inp){inp.focus();inp.onkeydown=e=>{if(e.key==='Enter')ok()}}}
 window.__atto={codeMenu,storyList,start:startAt,unlocked};

 /* ── scelta della missione ── */
 function storyList(){if(!unlocked()){codeMenu();return}
  let html='<h2>🎬 Atto libero</h2><p>Scegli una storia, poi il capitolo e la missione. Le decisioni prese prima le prende il sistema a caso. Parti con 6 navi mercantili e 5 da guerra.</p><div class="chips" style="flex-direction:column;align-items:stretch">';
  const binds={};STORIES.forEach((s,i)=>{const ch=s.chapters();const id='alS'+i;html+=B(id,esc2(s.name)+(ch?' · '+ch.length+' capitoli':''),!ch);binds[id]=()=>chapterList(i)});
  html+='</div>';openMenu('alStories',storyList,html);bind(binds)}
 function chapterList(si){const s=STORIES[si],chs=s.chapters()||[];let html='<h2>'+esc2(s.name)+'</h2><div class="chips" style="flex-direction:column;align-items:stretch">';const binds={};
  chs.forEach((c,i)=>{const id='alC'+i;html+=B(id,(i+1)+' · '+esc2(c.title)+' <small>('+(c.steps||[]).length+' missioni)</small>');binds[id]=()=>stepList(si,i)});
  html+='</div><div class="chips">'+B('alBack','← Storie')+'</div>';binds.alBack=storyList;openMenu('alCh',()=>chapterList(si),html);bind(binds)}
 function stepList(si,ci){const s=STORIES[si],c=s.chapters()[ci];let html='<h2>'+(ci+1)+' · '+esc2(c.title)+'</h2><div class="chips" style="flex-direction:column;align-items:stretch">';const binds={};
  binds.alS0=()=>confirmStart(si,ci,0);html+=B('alS0','▶ Dall’inizio del capitolo (con la scena d’apertura)');
  (c.steps||[]).forEach((st,i)=>{if(!i)return;const id='alT'+i;html+=B(id,'Missione '+(i+1)+' · '+esc2(clean(st.label||st.type)));binds[id]=()=>confirmStart(si,ci,i)});
  html+='</div><div class="chips">'+B('alBack','← Capitoli')+'</div>';binds.alBack=()=>chapterList(si);openMenu('alSt',()=>stepList(si,ci),html);bind(binds)}
 function confirmStart(si,ci,step){const s=STORIES[si],mode=s.mode,prev=localStorage.getItem('pu_auto_'+mode);
  if(prev){let free=0;for(let i=1;i<=4;i++)if(!localStorage.getItem('pu_'+mode+'_slot'+i)){free=i;break}
   if(free){localStorage.setItem('pu_'+mode+'_slot'+free,prev);toast('Partita precedente spostata nello slot '+free)}
   else if(!confirm('Gli slot di questa storia sono pieni: il salvataggio automatico verrà sostituito. Continuare?'))return}
  startAt(si,ci,step)}

 /* ── avvio ── */
 function randomPast(ci){const n=state.novel,chs=novelChapters;
  for(let k=0;k<ci;k++){const c=chs[k];if(!c)continue;
   if(c.choice&&c.choice.options&&c.choice.options.length){const opts=c.choice.options.map((o,i)=>({o,i})).filter(x=>!x.o.ending);if(opts.length){const {o,i}=opts[Math.floor(Math.random()*opts.length)];
    n.choices[k]=i;if(o.trait)n.traits[o.trait]=(n.traits[o.trait]||0)+1;if(o.flag)n[o.flag]=true;if(o.bond)n.bond=(n.bond||0)+o.bond;if(o.zeal)n.zeal=(n.zeal||0)+o.zeal}}
   const r=c.reward||{};if(r.title)n.title=r.title;
   n.diary.push({ch:k,title:c.title,text:'(Capitolo vissuto in un altro tempo: le scelte le ha prese il destino.)',day:state.day})}}
 function fleet(){try{
  const war=t=>modelIndex('Militare',t),merch=t=>modelIndex('Commercio',t);
  const f=state.ships[0];f.type=war(1);f.name='Libertà';try{shipBlueprint(f,0)}catch(e){}
  for(let i=0;i<4;i++){const s=addFleetShip(war(i<2?1:0));s.role='Scorta'}
  for(let i=0;i<6;i++){addFleetShip(merch(i<3?0:1))}
  state.credits=Math.max(state.credits,30000);try{syncCargoCapacity()}catch(e){}}catch(e){console.error(e)}}
 function startAt(si,ci,step){const s=STORIES[si];
  try{applySave({navigationScale:systemScale,state:JSON.parse(JSON.stringify(initialGameState)),civs:JSON.parse(initialCivilizations)})}catch(e){console.error(e);return}
  try{tick=0;last=performance.now();trafficClock=0}catch(e){}
  state.saveMode=s.mode;try{renameDark()}catch(e){}
  close();
  // la storia parte, ma senza la scena del capitolo 1
  const _sc=startChapter;startChapter=function(){};try{s.start()}finally{startChapter=_sc}
  try{window.novelCampaignSync()}catch(e){}
  const n=state.novel;if(!n){toast('Impossibile avviare la storia');return}
  state.gameMode='novel';n.atto=true;randomPast(ci);fleet();
  try{log('🎬 Atto libero · '+s.name+' · capitolo '+(ci+1)+', missione '+(step+1))}catch(e){}
  if(step===0){save(0,false);startChapter(ci)}
  else{n.ch=ci;n.step=step;n.phase='play';n.target=null;n.battleWon=false;try{novelBeginStep()}catch(e){console.error(e)}save(0,false);try{novelObjectiveToast()}catch(e){}}
  try{updateUI()}catch(e){}}

 /* ── mercantili nuovi: commercio misto ── */
 if(typeof addFleetShip==='function'){const _af=addFleetShip;addFleetShip=function(type){const s=_af.apply(this,arguments);
  try{const sp=shipTypes[type];if(sp&&sp.family==='Commercio'&&state.ships.length>1){const jump=shipCanJump(s);s.role='Commercio';s.tradeScope=jump?'mixed':'local';s.orderAssigned=true;s.destination=s.home;s.progress=0}}catch(e){}
  return s}}

 /* ── coda degli ordini ── */
 const busy=sh=>sh.role!=='Scorta'&&sh.orderAssigned&&(sh.tradeCargo||(sh.progress||0)>0);
 const label=o=>o.role==='Commercio'?({local:'Commercio locale',interstellar:'Commercio interstellare',mixed:'Commercio misto'}[o.scope]||'Commercio'):o.role;
 if(typeof setShipRole==='function'){const _sr=setShipRole;setShipRole=function(i,role,scope){const sh=state.ships[i];
  if(sh&&i>0&&!setShipRole.__apply&&busy(sh)&&!(sh.role===role&&(role!=='Commercio'||sh.tradeScope===scope))){
   const q=sh.orderQueue??=[];q.push({role,scope:scope||null,trips:sh.trips||0});save(0,false);toast('🗂️ In coda per '+sh.name+': '+label({role,scope})+' · parte quando finisce l’ordine attuale');try{shipOrders(i)}catch(e){}return}
  return _sr.apply(this,arguments)}}
 function applyQueues(){try{state.ships.forEach((sh,i)=>{const q=sh.orderQueue;if(!q||!q.length||i===0)return;if(busy(sh)&&(sh.trips||0)<=q[0].trips)return;
  const o=q.shift();setShipRole.__apply=true;try{setShipRole(i,o.role,o.scope||undefined)}finally{setShipRole.__apply=false}
  try{toast('🗂️ '+sh.name+' passa al prossimo ordine: '+label(o))}catch(e){}if(!q.length)delete sh.orderQueue})}catch(e){}}
 setInterval(()=>{if(state&&state.ships)applyQueues()},2500);
 if(typeof shipOrders==='function'){const _so=shipOrders;shipOrders=function(i){const r=_so.apply(this,arguments);
  try{const sh=state.ships[i],q=sh&&sh.orderQueue;const p=document.getElementById('panel');if(q&&q.length&&p){const box=document.createElement('div');box.className='pu-queue';
   box.innerHTML='<h3>🗂️ Ordini in coda</h3>'+q.map((o,k)=>'<p>'+(k+1)+'. '+label(o)+'</p>').join('')+'<div class="chips"><button type="button" class="qNow">⏩ Esegui subito il prossimo</button><button type="button" class="qClr">✖ Svuota la coda</button></div>';
   const h=p.querySelector('h2');(h&&h.nextSibling?h.parentNode.insertBefore(box,h.nextSibling.nextSibling):p.appendChild(box));
   box.querySelector('.qNow').onclick=()=>{if(sh.tradeCargo){toast('Attendi la consegna del carico');return}const o=q.shift();if(!q.length)delete sh.orderQueue;setShipRole.__apply=true;try{sh.progress=0;setShipRole(i,o.role,o.scope||undefined)}finally{setShipRole.__apply=false}shipOrders(i)};
   box.querySelector('.qClr').onclick=()=>{delete sh.orderQueue;save(0,false);shipOrders(i)}}}catch(e){}return r}}
})();
