
/* Repubblica Solare: voto ogni 90 minuti reali di gioco, tassa del 5%, brogli possibili. */
(function(){
const VOTE_MS=90*60*1000,TAX=.05,esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const home=()=>systems[solarSystemId]?.owner??0;
const heroName=()=>{try{return window.__heroTest.hero().name}catch(e){return 'Tu'}};
function personName(i,term){return names[hash(i*977+term*131)%names.length]+' '+names[hash(i*389+term*71+5)%names.length]}
function R(){
 if(state.republic)return state.republic;
 return state.republic={leader:{kind:'npc',civ:home(),name:personName(home(),0)},term:0,treasury:1200,army:600,fleet:12,
  nextVote:state.playtime+VOTE_MS,campaign:0,bribe:0,last:null,history:[],lastCredits:state.credits,unseen:false,taxPaid:0,withdrawnTerm:-1};
}
function isLeader(){return R().leader.kind==='player'}
function runElection(){
 const r=R(),h=home(),cnt=civs.map(()=>0);
 for(const sy of systems)for(const p of sy.planets)if(p.owner>=0&&p.owner<cnt.length)cnt[p.owner]++;
 const voters=civs.map((c,i)=>({i,w:c.darkKey?0:1+cnt[i]})).filter(v=>v.w>0);
 const top=voters.slice().sort((a,b)=>b.w-a.w).slice(0,4).map(v=>v.i);
 if(!top.includes(h))top[top.length-1]=h;
 const cands=top.map(i=>({id:'c'+i,civ:i,name:r.leader.civ===i&&r.leader.kind==='npc'?r.leader.name:personName(i,r.term+1),bonus:r.leader.civ===i&&r.leader.kind==='npc'?12:0,votes:0}));
 const eligible=(state.owned?.length||0)>=2;
 if(eligible)cands.push({id:'p',civ:-1,name:heroName(),bonus:Math.min(25,r.campaign/40)+Math.min(60,r.bribe/60)+(r.leader.kind==='player'?12:0),votes:0,bribed:r.bribe>0});
 const news=[];
 // brogli dei governi ricchi e senza scrupoli
 for(const v of voters){
  const c=civs[v.i];
  if(c.wealth>=600&&c.aggression>=70&&rand(state.day*53+v.i*17+r.term)<.45){
   const t=cands.find(x=>x.civ===v.i);if(!t)continue;
   const cost=Math.min(c.wealth*.3,900);c.wealth-=cost;t.bonus+=Math.min(55,cost/14);t.rigged=true;t.rigger=v.i;
   t.exposed=rand(state.day*71+v.i*29+r.term)<.3;
  }
 }
 const pc=cands.find(x=>x.id==='p');if(pc&&r.bribe>0)pc.exposed=rand(state.day*37+r.term*11)<.35;
 const rel=(a,b)=>20-Math.abs(civs[a].aggression-civs[b].aggression)/3;
 for(const v of voters){
  let best=null,bs=-1e9;
  for(const t of cands){
   const base=t.civ===v.i?70:t.id==='p'?.5*(state.rep?.[v.i]||0)+(v.i===h?20:0):.3*rel(v.i,t.civ)+(t.civ===h?6:0);
   const sc=base+rand(r.term*997+v.i*31+(t.civ+2)*7+state.day)*30+t.bonus;
   if(sc>bs){bs=sc;best=t}
  }
  best.votes+=v.w;
 }
 cands.sort((a,b)=>b.votes-a.votes);
 const total=cands.reduce((a,t)=>a+t.votes,0)||1;
 let winner=null;
 for(const t of cands){
  if(t.exposed&&(t.rigged||t.bribed)){
   t.disqualified=true;
   if(t.id==='p'){news.push('🚨 Compravendita di voti scoperta: la tua candidatura è annullata');civs.forEach((c,i)=>state.rep[i]=Math.max(-100,(state.rep[i]||0)-15))}
   else news.push('🚨 Brogli scoperti: '+t.name+' ('+civs[t.rigger].name+') è squalificato');
   continue;
  }
  if(!winner)winner=t;
  if(t.rigged&&t!==winner)news.push('🕵️ Voci di brogli a favore di '+t.name);
 }
 if(winner.rigged&&!winner.disqualified)news.push('🕵️ Sospetti di brogli a favore del vincitore, ma nessuna prova');
 const was=r.leader.kind;
 r.term++;
 r.leader=winner.id==='p'?{kind:'player',civ:-1,name:winner.name}:{kind:'npc',civ:winner.civ,name:winner.name};
 if(was==='player'&&r.leader.kind!=='player'){
  const n0=state.ships.length;state.ships=state.ships.filter((sh,i)=>i===0||!sh.republic);
  if(state.ships.length<n0)news.push('Le navi repubblicane vengono richiamate');
 }
 r.last={day:state.day,winner:winner.name,player:winner.id==='p',rows:cands.map(t=>({name:t.name,civ:t.civ,pct:Math.round(t.votes/total*100),dq:!!t.disqualified,me:t.id==='p'})),news,eligible};
 r.history.unshift({day:state.day,winner:winner.name,player:winner.id==='p'});r.history.length=Math.min(r.history.length,6);
 r.campaign=0;r.bribe=0;r.nextVote=state.playtime+VOTE_MS;r.unseen=true;
 log('🗳️ Elezioni della Repubblica Solare: vince '+winner.name+(winner.id==='p'?' (TU!)':''));
 toast(winner.id==='p'?'🗳️ Sei il nuovo leader della Repubblica!':'🗳️ Elezioni: vince '+winner.name);
 try{save(0,false)}catch(e){}
}
function republicDailyStep(){
 const r=R();
 const gain=state.credits-(r.lastCredits??state.credits);
 if(!isLeader()&&gain>0){const tax=Math.floor(gain*TAX);if(tax>0){state.credits-=tax;r.treasury+=tax;r.taxPaid=(r.taxPaid||0)+tax}}
 r.lastCredits=state.credits;
 r.treasury+=70+(state.owned?.length||0)*2;r.army+=2;
}
function fmtMin(ms){const m=Math.max(0,Math.ceil(ms/60000));return m>=60?Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min':m+' min'}
function menu(){
 const r=R(),lead=isLeader(),left=r.nextVote-state.playtime;
 const eligible=(state.owned?.length||0)>=2;
 let h='<h2>🗳️ Repubblica Solare</h2><p>Leader: <b>'+esc(r.leader.name)+'</b>'+(lead?' · <b>sei tu</b>':r.leader.civ>=0?' · '+esc(civs[r.leader.civ]?.name||''):'')+' · Mandato '+r.term+'</p>'+
  '<p>Prossimo voto tra <b>'+fmtMin(left)+'</b> di gioco · Cassa <b>'+Math.round(r.treasury)+' cr</b> · Flotta '+r.fleet+' · Truppe '+Math.round(r.army)+'</p>'+
  (lead?'<p class="muted">Controlli esercito e casse. Non paghi la tassa.</p>':'<p class="muted">Tassa del 5% sui tuoi guadagni giornalieri · versata finora '+(r.taxPaid||0)+' cr.</p>');
 if(r.last){
  h+='<h3>Ultimo voto · giorno '+r.last.day+'</h3>'+r.last.rows.map(x=>'<div class="line"><span>'+(x.me?'⭐ ':'')+esc(x.name)+(x.dq?' · squalificato':'')+'</span><b>'+x.pct+'%</b></div>').join('')+r.last.news.map(n=>'<p>'+esc(n)+'</p>').join('');
  if(!r.last.eligible)h+='<p class="muted">Per candidarti servono almeno 2 pianeti.</p>';
 }
 h+='<h3>Campagna elettorale</h3>';
 if(!eligible)h+='<p class="muted">Per candidarti servono almeno 2 pianeti colonizzati.</p>';
 else h+='<p>Fondi campagna: '+r.campaign+' cr · Voti comprati: '+r.bribe+' cr</p><div class="chips">'+
  btn('Finanzia campagna · 500 cr',()=>{if(state.credits<500){toast('Crediti insufficienti');return}state.credits-=500;r.campaign+=500;save(0,false);menu()})+
  btn('🕵️ Compra voti · 1000 cr',()=>{if(state.credits<1000){toast('Crediti insufficienti');return}state.credits-=1000;r.bribe+=1000;save(0,false);menu()})+'</div>'+
  '<p class="muted">Comprare voti è illegale: se scoperto vieni squalificato e perdi reputazione.</p>';
 if(lead){
  const loaned=state.ships.filter(s=>s.republic).length,transport=state.ships.reduce((a,s)=>a+shipTroopCapacity(s),0),total=(state.army||[]).reduce((a,b)=>a+b,0);
  h+='<h3>Poteri del leader</h3><div class="chips">'+
   btn(r.withdrawnTerm===r.term?'Cassa già prelevata':'Preleva 25% della cassa',()=>{if(r.withdrawnTerm===r.term)return;const v=Math.floor(r.treasury*.25);r.treasury-=v;state.credits+=v;r.withdrawnTerm=r.term;log('🏛️ Prelevati '+v+' cr dalla cassa repubblicana');save(0,false);menu()})+
   btn('Navi repubblicane ('+loaned+'/4)',()=>{
    if(loaned>=4||state.ships.length>=12){toast('Flotta al completo');return}
    const type=shipTypes.map((t,i)=>({t,i})).filter(x=>x.t.family==='Militare').sort((a,b)=>(a.t.tier||0)-(b.t.tier||0))[0]?.i;
    if(type===undefined)return;const cost=Math.round(shipBuildPrice(type)*.5);
    if(r.treasury<cost){toast('Cassa insufficiente: '+cost+' cr');return}
    r.treasury-=cost;const sh=addFleetShip(type);if(sh){sh.republic=true;sh.role='Scorta';sh.name='Guardia Repubblicana '+(loaned+1)}
    syncCargoCapacity();save(0,false);menu()})+
   btn('Assegna 100 truppe',()=>{
    groundInit();const free=transport-total-expeditionReservedTroops(),n=Math.min(100,Math.floor(r.army),free);
    if(n<=0){toast('Nessun posto truppa libero o nessuna truppa');return}
    state.army[0]+=n;r.army-=n;save(0,false);menu()})+'</div>';
 }
 r.unseen=false;
 openMenu('republicSolar',menu,h);
}
window.republicSolar=menu;
const prevDaily=window.daily;
window.daily=function(){prevDaily.apply(this,arguments);try{republicDailyStep()}catch(e){console.error(e)}};
setInterval(()=>{
 try{
  if(window.__menuHold===true||!state||!state.ships)return;
  const r=R();
  if(state.playtime>=r.nextVote&&!battle)runElection();
  if(r.unseen&&!battle&&!overlay.classList.contains('show')&&state.mode==='system')menu();
 }catch(e){console.error(e)}
},3000);
})();
