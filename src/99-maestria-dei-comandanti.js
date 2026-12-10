/* v6.47 · Maestria dei comandanti: il capitano migliora nel compito che gli dai.
   Ogni viaggio completato con un ordine (Commercio, Estrazione, Pattuglia, Pirateria, Esplorazione) e ogni battaglia combattuta
   danno esperienza in quel campo al capitano della nave (crew.members[0].mastery). Il livello (0-10) aumenta i guadagni dei viaggi
   di quel tipo (+4% per livello) e, per le battaglie, potenza di fuoco, precisione e scafo della nave in combattimento. */
(function(){
 if(typeof advanceShipMissions!=='function')return;
 const AREAS={Commercio:['commercio','💰','Commercio'],Estrazione:['estrazione','⛏️','Estrazione'],Pattuglia:['pattuglia','🛡️','Pattuglia'],
  Pirateria:['pirateria','☠️','Pirateria'],Esplorazione:['esplorazione','🔭','Esplorazione'],battaglia:['battaglia','⚔️','Battaglie']};
 const TITLES=[[0,'Novizio'],[1,'Pratico'],[3,'Esperto'],[5,'Maestro'],[8,'Leggenda']];
 const cap=sh=>{try{ensureCrew();return sh&&sh.crew&&sh.crew.members&&sh.crew.members[0]}catch(e){return null}};
 const lvOf=xp=>Math.min(10,Math.floor(Math.sqrt((xp||0)/5)));
 const title=lv=>{let t=TITLES[0][1];for(const [n,s] of TITLES)if(lv>=n)t=s;return t};
 const mastery=(sh,area)=>{const c=cap(sh);return c?lvOf((c.mastery||{})[area]):0};
 const bonusOf=(sh,area)=>mastery(sh,area)*.04;
 function gain(sh,area,n){const c=cap(sh);if(!c||!area)return;const M=c.mastery??={};const before=lvOf(M[area]);M[area]=(M[area]||0)+n;const after=lvOf(M[area]);
  if(after>before){const A=Object.values(AREAS).find(a=>a[0]===area)||['', '📈',area];
   const msg=A[1]+' '+c.name+' ('+sh.name+') migliora in '+A[2]+': livello '+after+' · '+title(after)+' (+'+after*4+'%)';
   try{captainReport(sh,'Sto migliorando in '+A[2].toLowerCase()+': livello '+after+'.',false)}catch(e){}try{toast(msg)}catch(e){}try{log(msg)}catch(e){}}}
 // viaggi con un ordine: esperienza nel compito e guadagni più alti secondo il livello
 const _adv=advanceShipMissions;
 advanceShipMissions=function(){
  const snap=new Map();for(let i=1;i<state.ships.length;i++){const s=state.ships[i];snap.set(s,{trips:s.trips||0,earn:s.earnings||0,role:s.role})}
  const r=_adv.apply(this,arguments);
  try{for(const [s,o] of snap){if(!state.ships.includes(s)||(s.trips||0)<=o.trips)continue;const A=AREAS[o.role];if(!A)continue;
   const area=A[0],delta=(s.earnings||0)-o.earn,b=bonusOf(s,area);
   if(delta>0&&b>0){const extra=Math.round(delta*b);state.credits+=extra;s.earnings=(s.earnings||0)+extra;s.masteryBonus=(s.masteryBonus||0)+extra}
   gain(s,area,(s.trips-o.trips)*(delta>0?2:1))}}catch(e){}
  return r};
 // battaglie: il capitano esperto combatte meglio
 if(typeof deployBattle==='function'){const _d=deployBattle;deployBattle=function(){const r=_d.apply(this,arguments);
  try{const b=battle;if(b&&!b.masteryApplied){b.masteryApplied=true;for(const u of b.allies||[]){if(u.shipUid==null)continue;const s=state.ships.find(x=>x.uid===u.shipUid);const k=bonusOf(s,'battaglia');if(!k)continue;
    if(u.power)u.power=Math.round(u.power*(1+k));if(u.accuracy)u.accuracy=Math.min(.98,u.accuracy*(1+k*.5));
    if(u.hull){const h=Math.round(u.hull*(1+k*.5));if(u.maxHull)u.maxHull=Math.round(u.maxHull*(1+k*.5));u.hull=h}}}}catch(e){}return r}}
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){const b=battle,done=b&&b.result;const r=_f.apply(this,arguments);
  try{if(b&&!done&&!b.masteryGiven){b.masteryGiven=true;const seen=new Set();for(const u of b.allies||[]){if(u.shipUid==null||seen.has(u.shipUid))continue;seen.add(u.shipUid);const s=state.ships.find(x=>x.uid===u.shipUid);if(s)gain(s,'battaglia',outcome==='victory'?2:1)}}}catch(e){}return r}}
 // nel menu Ordini: la maestria del capitano
 function card(sh){const c=cap(sh);if(!c)return '';const M=c.mastery||{};
  const rows=Object.entries(AREAS).map(([role,[k,ic,label]])=>{const xp=M[k]||0,lv=lvOf(xp),next=lv>=10?null:5*(lv+1)*(lv+1),cur=sh.role===role||(role==='battaglia'&&sh.role==='Scorta');
   return '<div class="line"><span>'+(cur?'<b>':'')+ic+' '+label+(cur?'</b> · ordine attuale':'')+'<small>Livello '+lv+' · '+title(lv)+(lv?' · +'+lv*4+'%':'')+(next?' · '+xp+'/'+next+' esp.':' · massimo')+'</small></span></div>'}).join('');
  return '<h3>🎖️ Maestria di '+c.name.replace(/[<>&]/g,'')+'</h3><p class="muted">Il capitano migliora nel compito che gli affidi: ogni viaggio completato in quel compito gli dà esperienza, e ogni livello aumenta i guadagni del 4%. Nelle battaglie, la maestria aumenta potenza di fuoco, precisione e resistenza della nave.</p>'+rows+(sh.masteryBonus?'<p class="muted">Guadagno extra dovuto alla maestria finora: '+Math.round(sh.masteryBonus).toLocaleString('it-IT')+' cr</p>':'')}
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(key,show,html){try{const m=/^shipOrders:(\d+)$/.exec(String(key));if(m){const sh=state.ships[+m[1]];if(sh&&+m[1]>0&&!sh.escortLease)html+=card(sh)}}catch(e){}return _om.call(this,key,show,html)}}
 window.__mastery={cap,lvOf,mastery,bonusOf,gain,card};
})();
