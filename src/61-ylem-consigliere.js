/* ═══ v5.9.15 · Ylem fuori dalla Storia 1: non ripete più la sua storia (pieghe, padre, caricamenti),
   ma guarda davvero la tua partita. Osserva ciò che ti sfugge nel sistema (oggetti alla deriva, navi abbandonate,
   asteroidi ancora pieni, pirati che ti seguono, l'Eclisse, stelle ignote) e lo dice in modo enigmatico ma esatto,
   senza ripetersi. Le domande portano a qualcosa di concreto: una rotta, un bersaglio, una scoperta.
   Nella Storia 1 (La Piega di Solaria) resta com'era. ═══ */
(function(){
 if(typeof ylemMenu!=='function')return;
 const story1=()=>{try{return novelActive()&&state.novel.campaign!=='foresta'&&state.novel.campaign!=='seme'&&state.novel.campaign!=='figlio'}catch(e){return false}};
 const esc=s=>typeof escapeBattleText==='function'?escapeBattleText(String(s)):String(s);
 const ad=n=>(/^[AEIOUaeiou]/.test(n)?'ad ':'a ')+n;
 const pick=(a,k)=>a[((k%a.length)+a.length)%a.length];
 function dirWord(dx,dy){const a=Math.atan2(-dy,dx),i=Math.round(a/(Math.PI/4));return ['a est','a nord-est','a nord','a nord-ovest','a ovest','a sud-ovest','a sud','a sud-est'][((i%8)+8)%8]}
 function far(d){return Math.round(d)+' u'}
 // ---- tutto ciò che Ylem può vedere adesso, in ordine di importanza ----
 function sightings(){
  const out=[],me={x:state.x,y:state.y},y=ylemState();
  const add=(key,prio,text,act)=>out.push({key,prio,text,act});
  // pirati vicini
  try{for(const c of systemTrafficContacts()){const n=c.n;if(!n||n.role!=='Pirata')continue;const d=Math.hypot(c.x-me.x,c.y-me.y);if(d>1100)continue;
   add('pir'+n.id,95,pick(['Il pirata '+dirWord(c.x-me.x,c.y-me.y)+', a '+far(d)+', ha già scelto te. In quasi tutte le versioni di oggi ti raggiunge: decidi tu dove.',
    'A '+far(d)+' c’è chi conta i tuoi motori. Non è curiosità.'],n.id),{label:'🎯 Seguilo tu',fn:()=>{try{setTarget({...npcPosition(n)},'traffic',n.id)}catch(e){}}});break}}catch(e){}
  // oggetti alla deriva nel sistema
  try{for(const o of (window.__drifts?window.__drifts():[])){const d=Math.hypot(o.pos.x-me.x,o.pos.y-me.y);
   add('dr'+o.id,80,pick(['Nove volte su dieci passi accanto a quel segnale ('+o.sub[1]+' '+o.sub[0]+') senza guardarlo. È a '+far(d)+', '+dirWord(o.pos.x-me.x,o.pos.y-me.y)+', e si muove: non aspettarlo dove lo vedi.',
    'Qualcosa scivola '+dirWord(o.pos.x-me.x,o.pos.y-me.y)+', a '+far(d)+': '+o.sub[1]+' '+o.sub[0]+'. Chi l’ha perso lo cerca ancora.'],d|0),{label:o.sub[1]+' '+o.sub[0],fn:()=>window.__driftMenu&&window.__driftMenu(o.id)})}}catch(e){}
  // navi abbandonate
  try{const D=window.__derelicts;if(D){const here=D.here();
   for(const d of here){const p=window.__derPos(d.id);if(!p)continue;const dd=Math.hypot(p.x-me.x,p.y-me.y);
    add('der'+d.id,85,pick(['Al margine di questo sistema c’è una nave che nessuno ha chiuso. È a '+far(dd)+', '+dirWord(p.x-me.x,p.y-me.y)+'. Dentro qualcosa respira, e non sei tu.',
     'Una nave morta '+dirWord(p.x-me.x,p.y-me.y)+'. Ha ancora un baule. Ha anche chi lo sorveglia.'],d.id|0),{label:'☠ Raggiungi la nave',fn:()=>window.__derGo(d.id)})}
   if(!here.length){const gone=state.derelictGone||{},cur=current();let best=null,bd=1e18;
    for(const d of D.all()){if(gone[d.id])continue;const s=systems[(state.derelictPos||{})[d.id]?.si??d.si];if(!s||s===cur)continue;const dd=Math.hypot(s.x-cur.x,s.y-cur.y);if(dd<bd){bd=dd;best={d,s}}}
    if(best)add('derx'+best.d.id,40,'La nave abbandonata più vicina dorme '+ad(best.s.name)+'. Nessuno l’ha ancora aperta in questa versione.',{label:'🗺️ Dov’è',fn:()=>toast('◇ '+best.s.name,{system:best.s.id})})}}}catch(e){}
  // asteroidi ancora pieni
  try{const full=asteroids().filter(a=>asteroidRemaining(a.id)>0);if(full.length){let best=null,bd=1e18;for(const a of full){const d=Math.hypot(a.pos.x-me.x,a.pos.y-me.y);if(d<bd){bd=d;best=a}}
   const poor=state.credits<400;
   add('ast'+state.system,poor?70:30,(poor?'Hai '+Math.floor(state.credits)+' crediti. Nelle versioni in cui ti è andata meglio, a quest’ora stavi estraendo. ':'')+full.length+(full.length===1?' asteroide qui è':' asteroidi qui sono')+' ancora pieni; il più vicino è a '+far(bd)+'.',
    {label:'⛏️ Al più vicino',fn:()=>{try{setTarget(best.pos,'asteroid',best.id)}catch(e){}}})}}catch(e){}
  // l'Eclisse
  try{const next=eclipseNextSystem();if(next!==undefined){const f=frontierStatus(),left=f.nextDay-state.day;
   add('ecl'+next,left<15?90:25,'L’Eclisse toccherà '+systems[next].name+(left<=0?' oggi. ':left===1?' domani. ':' fra '+left+' giorni. ')+(next===state.system?'Cioè qui.':'Non è qui. Non ancora.'),null)}}catch(e){}
  // stelle ignote
  try{const m=systems.length-state.discovered.length,t=nearestUnexplored(state.system);if(m>0&&t!==undefined)
   add('unx'+t,35,'Ti mancano '+m+' stelle. La più vicina che non conosci è '+systems[t].name+'. Ha già un nome: gliel’hai dato tu, in un’altra versione.',{label:'🧭 Mostrala',fn:()=>ylemDirection()})}catch(e){}
  // creature e specie ancora segrete
  try{const left=inventedSpecies.filter(x=>!y.revealed.includes(x.id)).length;if(left)add('sp'+left,15,'Ci sono ancora '+left+' popoli di cui non conosci il segreto. Uno te lo mostro ogni volta che mi trovi.',null)}catch(e){}
  return out.sort((a,b)=>b.prio-a.prio);
 }
 function smartRemarks(){
  const y=ylemState();y.said=y.said||{};const all=sightings();
  // non ripete le stesse osservazioni negli incontri successivi (salvo le urgenti)
  const fresh=all.filter(s=>s.prio>=85||!y.said[s.key]||state.day-y.said[s.key]>12);
  const chosen=(fresh.length?fresh:all).slice(0,3);
  for(const s of chosen)y.said[s.key]=state.day;
  if(!chosen.length)chosen.push({text:'Oggi non ti sfugge niente. È raro, e non durerà.',act:null});
  return chosen;
 }
 const _menu=ylemMenu;
 ylemMenu=function(fresh=false){
  if(story1())return _menu.apply(this,arguments);
  const y=ylemState();
  if(fresh&&y.lastDay!==state.day){y.met++;y.lastDay=state.day;log('◇ Incontro con Ylem')}
  let reveal='';
  if(fresh&&y.revealedDay!==state.day){const next=inventedSpecies.find(x=>!y.revealed.includes(x.id));if(next){y.revealed.push(next.id);y.revealedDay=state.day;y.lastReveal=next.id}}
  const shown=species[y.lastReveal];
  if(shown)reveal='<p class="biohazard"><b>Ylem ti mostra un segreto dei '+esc(shown.name)+'</b><br>'+shown.secret+'</p>';
  const rem=smartRemarks();window.__ylemActs=rem.map(r=>r.act);
  save(0,false);
  openMenu('ylem',()=>ylemMenu(false),'<h2>◇ Ylem</h2>'+
   '<canvas class="ylem-live" width="220" height="220" style="display:block;margin:6px auto;width:150px;height:150px;background:#05030c;border:1px solid #5b4a7a"></canvas>'+
   '<p class="muted">Vede tutte le versioni di questo momento, e ti dice quello che in quasi tutte ti sfugge.</p>'+
   rem.map(r=>'<p>«'+esc(r.text)+'»</p>'+(r.act?'<div class="chips">'+btn(r.act.label,()=>{close();r.act.fn()})+'</div>':'')).join('')+reveal+
   '<div class="chips">'+btn('🔭 Cosa mi sfugge qui',ylemScan)+btn('🧭 Una direzione',ylemDirection)+btn('🧬 Enciclopedia',showSpecies)+
   btn('Congedati',()=>{ylemState().goneWindow=ylemWindow();close();toast('Ylem si ripiega su se stesso e scompare')})+'</div>');
  const canvas=panel.querySelector('canvas.ylem-live');
  if(canvas){const c=canvas.getContext('2d');const frame=now=>{if(!canvas.isConnected)return;c.clearRect(0,0,220,220);paintYlem(c,110,110,95,now);if(!reducedBattleMotion.matches)requestAnimationFrame(frame)};requestAnimationFrame(frame)}
 };
 // elenco completo di ciò che c'è da trovare nel sistema, con un pulsante per ognuno
 function ylemScan(){
  const list=sightings();
  openMenu('ylemScan',ylemScan,'<h2>🔭 Ciò che Ylem vede qui</h2>'+(list.length?list.map(s=>'<div class="line"><span>'+esc(s.text)+'</span>'+(s.act?btn(s.act.label,()=>{close();s.act.fn()}):'')+'</div>').join(''):'<p>«Niente. Ed è la cosa più strana che ti dirò oggi.»</p>')+
   '<div class="chips">'+btn('◇ Torna da Ylem',()=>ylemMenu(false))+'</div>');
 }
 window.ylemScan=ylemScan;
 // anche le frasi sulla mappa e altrove non parlano più di caricamenti e pieghe fuori dalla Storia 1
 if(typeof ylemRemarks==='function'){const _r=ylemRemarks;ylemRemarks=function(){if(story1())return _r.apply(this,arguments);return smartRemarks().map(r=>r.text)}}
})();
