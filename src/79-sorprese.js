/* ───────── v6.21 · Sorprese ─────────
   Micu sulla console (salti deviati, molto di rado), diplomazia del ping pong, libri che dicono il vero,
   la tua vecchia nave tra i relitti, lettere in bottiglia da un'altra piega, modellino spezzato se perdi l'ammiraglia.
   Nessun menu nuovo: tutto accade dentro le meccaniche che ci sono già. */
(function(){
 'use strict';
 const ok=f=>{try{return f()}catch(e){return undefined}};
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const sysOk=i=>systems[i]&&systems[i].planets&&systems[i].planets.length;

 /* 1 · Micu cammina sulla console: molto di rado il salto finisce in un sistema mai visitato vicino alla meta */
 if(typeof jump==='function'){const _j=jump;jump=function(id,cost){
  try{if(id!==state.system&&!state.tow&&Math.random()<.02&&systems[id]){const t=systems[id];
   const cand=systems.map((s,i)=>({i,d:Math.hypot(s.x-t.x,s.y-t.y)})).filter(o=>o.i!==id&&o.i!==state.system&&sysOk(o.i)&&!(state.visited||[]).includes(o.i)).sort((a,b)=>a.d-b.d).slice(0,4);
   if(cand.length){id=pick(cand).i;toast('🐈 Micu ha camminato sulla console');try{log('🐈 Micu ha cambiato la rotta del salto: '+systems[id].name)}catch(e){}}}}catch(e){}
  return _j.call(this,id,cost)}}

 /* 2 · diplomazia del ping pong: quando l'ambasciatore rifiuterebbe l'accordo commerciale, ti sfida al tavolo */
 if(typeof diplomacy==='function'){const _d=diplomacy;diplomacy=function(id,kind){
  try{if(kind==='trade'&&window.__fzArcadeMatch&&!playerDiplomacyBlock(id,kind)){const price=playerAgreementPrices[kind],c=civs[id];
   if(c&&state.credits>=price){const chance=Math.max(.1,Math.min(.95,(c.trade+(state.rep[id]||0)+50)/200));
    if(!(rand(state.day*71+id*41)<chance)){
     state.credits-=price;const pact=playerTreatyRecord(id);
     window.__fzArcadeMatch({name:'Ambasciata · '+c.name,short:String(c.name).split(/\s+/).pop()},(won,ps,as)=>{
      try{if(won){pact.trade=pact.peace=true;if(!pact.tradeRewarded){improvePlayerStanding(id,14);pact.tradeRewarded=true;c.wealth+=180}
        const bonus=80+Math.max(0,ps-as)*45;state.credits+=bonus;log('🏓 Accordo commerciale con '+c.name+' vinto al tavolo ('+ps+'-'+as+')');toast('🤝 Accordo con '+c.name+' · +'+bonus+' cr')}
       else{pact.tradeRetryAt=state.day+4;improvePlayerStanding(id,as-ps<=2?6:3);log('🏓 '+c.name+' vince al tavolo ('+ps+'-'+as+') e se ne ricorda con simpatia');toast('Accordo rifiutato · Riprova dal giorno '+pact.tradeRetryAt)}
       save(0,false);showSociety(id)}catch(e){}});
     return}}}}catch(e){}
  return _d.apply(this,arguments)}}

 /* cache nascoste (libri veri e lettere): quando arrivi nel sistema, trovi quello che c'era scritto */
 const caches=()=>(state.bookCaches??={});
 function hide(si,from){const C=caches();if(C[si]&&!C[si].taken)return;C[si]={from,day:state.day}}
 window.__bookSecret=b=>{const si=b.secret&&b.secret.si;if(!sysOk(si))return;const C=caches();if(C[si])return;hide(si,b.title);if(!systemKnown(si))discoverSystem(si)};
 function checkCache(){const C=state.bookCaches;if(!C||state.mode!=='system')return;const c=C[state.system];if(!c||c.taken)return;
  if(window.fortressScene&&window.fortressScene())return;c.taken=state.day;const out=[];
  try{out.push(window.relicLootRaw('ignota',[30,45,25],Math.random()<.5?'art':'tech'))}catch(e){}
  const cr=700+Math.floor(Math.random()*1100);state.credits+=cr;out.push('+'+cr+' cr');
  toast('📖 '+(c.from?'«'+c.from+'» aveva ragione: ':'Era tutto vero: ')+out.join(' · '));try{log('📖 Trovato in '+current().name+': '+out.join(' · '));save(0,false)}catch(e){}}

 /* 6 · navi perdute in battaglia: la ritrovi fra le navi abbandonate, col tuo vecchio diario nel baule */
 let snapB=null,snap=null;
 function watchBattle(){const b=ok(()=>battle);
  if(b&&!b.result&&b!==snapB){snapB=b;snap=(state.ships||[]).map((s,i)=>({uid:s.uid,name:s.name,type:s.type,flag:i===0,lease:!!s.escortLease}));return}
  if(snapB&&(!b||b.result||b!==snapB)){const was=snap,si=state.system;snapB=null;snap=null;
   setTimeout(()=>{try{const lost=was.filter(x=>!x.lease&&x.uid!=null&&!state.ships.some(s=>s.uid===x.uid));if(!lost.length)return;
    const L=state.lostShips??=[];for(const x of lost){L.push({name:x.name,type:x.type,day:state.day,si});if(x.flag)state.modelBroken={name:x.name,day:state.day}}
    if(L.length>12)L.splice(0,L.length-12);applyLost()}catch(e){}},1500)}}
 function applyLost(){const L=state.lostShips;if(!L||!L.length||!window.__derelicts)return;const all=ok(()=>window.__derelicts.all())||[];if(!all.length)return;
  const gone=state.derelictGone||{},done=state.derelictsDone||{},used=new Set(L.map(x=>x.d).filter(Boolean));
  for(const x of L){let d=x.d&&all.find(q=>q.id===x.d);
   if(!d){const free=all.filter(q=>!used.has(q.id)&&!gone[q.id]&&!done[q.id]);if(!free.length)break;
    const src=systems[x.si]||systems[state.system];free.sort((a,b)=>Math.hypot(systems[a.si].x-src.x,systems[a.si].y-src.y)-Math.hypot(systems[b.si].x-src.x,systems[b.si].y-src.y));
    d=free[0];x.d=d.id;used.add(d.id)}
   d.name=x.name;d.mine=1}}
 addEventListener('pu-derelict-open',e=>{try{const L=state.lostShips||[],x=L.find(q=>q.d===e.detail.id);if(!x||x.found)return;x.found=state.day;
  const out=[];try{out.push(window.relicLootRaw('ignota',[50,38,12],'art'))}catch(err){}const cr=900+Math.floor(Math.random()*600);state.credits+=cr;out.push('+'+cr+' cr');
  setTimeout(()=>{toast('📔 Il tuo vecchio diario di bordo della '+x.name+' · '+out.join(' · '))},2200);log('📔 Ritrovata la '+x.name+': '+out.join(' · '))}catch(err){}});

 /* 9 · lettere in bottiglia da un'altra piega: consigli veri, mezze verità e bugie, sempre con la tua firma */
 window.__bottleLetter=()=>{
  const here=systems[state.system],near=systems.map((s,i)=>i).filter(i=>i!==state.system&&sysOk(i)).sort((a,b)=>Math.hypot(systems[a].x-here.x,systems[a].y-here.y)-Math.hypot(systems[b].x-here.x,systems[b].y-here.y)).slice(0,12);
  if(!near.length)return null;const tips=[];
  ok(()=>{const ds=window.__derelicts.all().filter(d=>!(state.derelictsDone||{})[d.id]&&!(state.derelictGone||{})[d.id]);if(ds.length){const d=pick(ds);
   tips.push(()=>{if(!systemKnown(d.si))discoverSystem(d.si);return 'Ai margini di '+systems[d.si].name+' galleggia la '+d.name+'. Dentro c’è un baule. Non scendere da solo: io l’ho fatto.'})}});
  {const si=pick(near);tips.push(()=>{hide(si,'');if(!systemKnown(si))discoverSystem(si);return 'In '+systems[si].name+' qualcuno ha nascosto una cassa. Da me c’era ancora. Da te non lo so.'})}
  {const si=pick(near);tips.push(()=>{if(!systemKnown(si))discoverSystem(si);return 'Vai a '+systems[si].name+' prima che lo faccia qualcun altro. Lì ho cominciato a vincere.'})}
  const lies=[si=>'In '+systems[si].name+' c’è un tesoro sotto la terza luna. Fidati.',si=>'Il gatto sa la strada per '+systems[si].name+'. Seguilo, se ti capita.',si=>'Non andare mai a '+systems[si].name+'. Mai. (O forse sì.)'];
  const lie=Math.random()<.35,body=lie?(()=>{const si=pick(near);if(!systemKnown(si))discoverSystem(si);return pick(lies)(si)})():pick(tips)();
  const open=pick(['Se stai leggendo, la bottiglia ha passato la piega.','Ho buttato questa bottiglia dove il mare si piega. Spero arrivi a te e non a un altro me.','Ti scrivo da un giorno che per te non è ancora successo.']);
  const close=pick(['Non fidarti di tutto quello che ti scrivo. Io non mi fiderei.','Saluta Micu. Il mio non c’è più.','Ci siamo già incontrati. Non te lo ricordi, ed è meglio così.']);
  state.bottles=(state.bottles||0)+1;
  return {title:'Lettera in una bottiglia n. '+state.bottles,author:'Tu, da un’altra piega',col:[60,96,90],letter:1,pages:[open,body,close+'\n\n— Tu']};
 };

 setInterval(()=>{try{if(typeof state==='undefined'||!state)return;watchBattle();checkCache();if(state.lostShips&&state.lostShips.length)applyLost()}catch(e){}},1000);
})();
