/* Le imprese lontane simulano i bilanci a turni. Le flotte vengono create in battaglia solo al contatto. */
(function(){
 const houses='Aster Falco Orien Talassa Meridiana Ithra Corallo Veyr Oltremare Serica Eridano Carena Sidera Solco Levante Brina Forgia Astrea Ninfea Varco'.split(' ');
 const names='Iria Teren Nael Edda Varo Liora Keir Runa Ivo Sera'.split(' ');
 const trades=['Cantieri','Estrattori','Convogli','Dominio'];
 const population=100,founders=50;
 const fmt=n=>Math.floor(n).toLocaleString('it-IT');
 function ledger(){
  if(state.dynasties)return state.dynasties;
  const people=Array.from({length:population},(_,i)=>{
   const corp=companyCatalog[i],home=corp?corp[4]:(i*37+11)%systems.length;
   const house=houses[i%houses.length],name=corp?corp[2]:names[Math.floor(i/20)*2+(i%2)]+' '+house;
   return {id:i,house,name,home,kind:i%4,org:corp?corp[1]:trades[i%4]+' '+house+' di '+systems[home].name,
    cash:i<founders?500000+Math.round(((i*19)%50)/49*99500000):40000+((i*137)%100)*3600,
    fleet:i<founders?12+(i*13)%70:2+i%13,army:i<founders?80+(i*41)%360:8+i%17,
    assets:2+i%7,sales:0,losses:0,alert:0};
  });
  for(const p of people.slice(0,founders))p.cash-=wealth(p)-p.cash;
  return state.dynasties={people,last:state.day-1,events:[]};
 }
 function strength(p){return p.fleet*12+p.army*2+p.assets*3}
 function wealth(p){return p.cash+p.fleet*6400+p.army*110+p.assets*4800}
 function record(t){const e=ledger().events;e.unshift('G'+state.day+' · '+t);e.length=Math.min(12,e.length)}
 function world(p){return systems[p.home]?.planets.find(q=>!q.gone&&q.stock&&q.population>0)}
 function invest(p,risk){
  const price=risk?6400:4800; // v6.40: le navi costano il doppio
  if(p.cash<price*3)return;
  p.cash-=price;
  if(risk){p.fleet++;p.army+=4}else p.assets++;
 }
 function operate(p){
  const planet=world(p);if(!planet)return;
  const stock=planet.stock,n=Math.min(p.assets,16);
  if(p.id<companyCatalog.length){
   const c=companyState(companyCatalog[p.id][0]);
   // Il dirigente finanzia direttamente la flotta dell’impresa esistente.
   if(c.world&&c.fleet<60&&p.cash>=6000){p.cash-=6000;c.treasury+=2800;c.fleet+=2}
   p.alert=Math.max(p.alert,c.playerWar?7:0,c.wars.length?3:0);
  }
  if(p.kind===0){
   if(stock[0]<5||stock[5]<2||p.cash<900)return;
   stock[0]-=5;stock[5]-=2;p.cash-=900;p.fleet++;p.sales++;
  }else if(p.kind===1){
   if(p.cash<n*12||stock[0]>=180)return;
   const units=Math.min(n,180-stock[0]);p.cash-=units*12;stock[0]+=units;p.sales+=units;
   p.cash+=units*marketUnitPrice(planet,0,p.home).sell;
  }else if(p.kind===2){
   const dest=ledger().people[(p.id+17)%population],target=world(dest);
   if(!target||target===planet)return;
   const good=(p.id+state.day)%goods.length,price=Math.max(1,marketUnitPrice(planet,good,p.home).buy);
   const qty=Math.max(0,Math.min(n,p.fleet,stock[good],Math.floor(p.cash/price)));
   const sale=marketUnitPrice(target,good,dest.home).sell;
   if(sale<=price||qty<1)return;
   stock[good]-=qty;target.stock[good]+=qty;p.cash+=qty*(sale-price);p.sales+=qty;
  }else{
   if(p.cash>=220&&p.army<1000){p.cash-=220;p.army+=2}
  }
 }
 function conflict(a,b){
  if(!a.fleet||!b.fleet||a.house===b.house)return;
  const winner=strength(a)*(0.8+rand(state.day+a.id)*.4)>strength(b)?a:b,loser=winner===a?b:a;
  const loot=Math.min(loser.cash,2400+winner.army*4);
  loser.cash-=loot;winner.cash+=loot;loser.fleet=Math.max(0,loser.fleet-2);loser.army=Math.max(0,loser.army-6);
  loser.losses++;winner.fleet=Math.max(0,winner.fleet-1);loser.alert=9;
  record(winner.org+' ha preso un convoglio di '+loser.org+' ('+fmt(loot)+' cr).');
 }
 window.dynastyPeople=()=>ledger().people;
 window.dynastyEnterpriseWorld=p=>world(p);
 const priorDaily=daily;
 daily=function(){
  const result=priorDaily.apply(this,arguments),d=ledger();
  if(d.last>=state.day)return result;
  d.last=state.day;
  const day=state.day;
  for(let i=day%5;i<population;i+=5){
   const p=d.people[i],retaliating=window.__military?.houseHostile(p.id);
   operate(p);
   if(p.alert||retaliating){invest(p,true);p.alert=Math.max(0,p.alert-1)}
   else if(day%7===i%7&&p.assets<24)invest(p,false);
  }
  if(day%8===0){const a=d.people[Math.floor(rand(day*31)*population)],b=d.people[(a.id+1+day%91)%population];conflict(a,b)}
  return result;
 };
 const relics=['la campana senza batacchio','il registro cucito nella vela','la moneta col foro quadrato','la lente annerita','il biglietto di sola andata','la tuta troppo piccola','la chiave del pozzo','il remo di vetro','la cassetta di lettere','il bicchiere scheggiato'];
 const episodes=[
  ['La nave che tornò vuota','Un rimorchiatore rientrò con tutte le cabine aperte. A tavola c’erano ancora le scodelle calde.','Il registro diceva diserzione. Sul retro, in grafia infantile, qualcuno aveva contato i respiri disponibili.','Fece tagliare il doppio scafo davanti agli assicuratori. Ne uscirono quarantadue profughi. Il rimorchiatore andò ai creditori. I quarantadue tornarono per costruirne un altro.'],
  ['L’asta del silenzio','Alla vendita della miniera nessuno alzò la mano. Dal pozzo, chiuso da diciannove anni, arrivavano tre colpi ogni notte.','Calò una lampada su un filo e ricevette in cambio la fotografia della propria nonna. Sul bordo c’era scritto: abbiamo finito i nomi per i bambini.','Comprò soltanto l’ascensore. Quando il venditore reclamò il minerale, centoundici persone erano già salite alla luce.'],
  ['Il prezzo di una coordinata','Una corriera seguì per undici inverni un faro spento. Portava posta per una luna che tutte le carte davano per distrutta.','Il postino ammise di aver falsificato le ricevute. Poi arrivò una risposta, scritta con una mano che nessuno dei due conosceva.','Dietro la luna c’era un ospedale clandestino. La rotta rimase segreta. Da allora la casa paga un postino e nel bilancio registra una stella in meno.'],
  ['Il processo delle maree','La flotta era pronta a sparare. Al processo per ammutinamento il solo testimone era un registratore pieno del rumore del mare.','La custode riconobbe tra due onde il fischio del bollitore di suo padre. Il messaggio era stato inciso in una cucina, non sulla nave ribelle.','L’ordine di fuoco era falso. Il tribunale consegnò il registratore alle famiglie. Ogni anniversario, i cantieri si fermano per il tempo necessario a far bollire l’acqua.'],
  ['Un debito di luce','Alla morte del fondatore arrivò una fattura per un minuto di sole. Il creditore era un quartiere che viveva da sempre nell’ombra degli anelli.','Spostare lo specchio avrebbe bruciato un raccolto. Lasciarlo fermo significava confessare che la firma del fondatore non valeva niente.','La casa vendette il palco al Senato per comprare uno specchio più piccolo. Alle sei del mattino la luce entrò in una sola finestra. Il giorno dopo gli abitanti lo girarono verso la casa accanto.']
 ];
 window.dynastyBook=function(id){
  const p=ledger().people[id],e=episodes[id%episodes.length],object=relics[Math.floor(id/5)%10];
  return {g:'racconti',m:'quill',title:e[0]+' · '+p.name,author:'Archivio della casa '+p.house,pages:[
   systems[p.home].name+'. Quando '+p.name+' assunse il comando di '+p.org+', chiese di conservare un solo oggetto della casa '+p.house+': '+object+'.',...e.slice(1),
   'Inventario di successione, voce '+(id+1)+'. «'+object+'». Sotto la firma di '+p.name+' resta lo spazio per la prossima mano.']};
 };
 function battleFor(p){
  if(state.system!==p.home||battle&&!battle.result)return;
  if(!confirm('Attaccare gli interessi di '+p.name+'? La casata reagirà.'))return;
  window.__military.attackHouse(p.id);
 }

 const priorFinish=finishBattle;
 finishBattle=function(outcome){
  const b=battle;
  if(b&&!b.result&&b.kind==='dynasty'){
   const p=ledger().people[b.dynastyId],losses=b.enemies.filter(u=>u.hull<=0).map(u=>u.slot);
   p.fleet=Math.max(0,p.fleet-losses.length);
   window.__military.houseLoss(p.id,losses);
   if(outcome==='victory'){
    b.reward=Math.min(p.cash,5000+p.assets*200);p.cash-=b.reward;
    p.army=Math.max(0,p.army-12);p.assets=Math.max(1,p.assets-1);p.losses++;
    record('Hai sconfitto '+p.org+' nel sistema '+systems[b.system].name+'.');
   }
  }
  return priorFinish.apply(this,arguments);
 };
 function profile(p){
  const book=p.id<50?window.dynastyBook(p.id):null;
  const site=world(p),captain=window.__live?.rivals().find(r=>r.id===p.id&&r.alive);
  openMenu('dynasty:'+p.id,()=>profile(p),'<h2>'+p.name+'</h2><p>Casa '+p.house+' · '+p.org+' · '+systems[p.home].name+'</p>'+
   '<p>Cassa '+fmt(p.cash)+' cr · '+window.__military.describeHouse(p.id)+' · '+p.army+' soldati · '+p.assets+' impianti · '+p.sales+' unità prodotte o consegnate</p>'+
   (site?'<p>Impresa: '+escapeBattleText(site.name)+' · '+escapeBattleText(systems[p.home].name)+'</p>'+btn('Mostra sede',()=>showSystem(p.home)):'')+
   (captain?'<p>Nave di '+escapeBattleText(captain.name)+' · '+escapeBattleText(systems[captain.si].name)+'</p>'+
    (systemKnown(captain.si)||captain.si===state.system?btn('Mostra posizione',()=>showSystem(captain.si)):''):'')+
   (state.system===p.home?btn('Attacca gli interessi locali',()=>battleFor(p)):'')+
   window.__military.houseStatus(p.id)+(window.__military.houseHostile(p.id)?btn('Tratta la pace',()=>{if(window.__military.peaceHouse(p.id))profile(p)}):'')+
   (window.familyCourtButton?.(p)||'')+(p.id<50?'<h3>'+book.title+'</h3>'+book.pages.map(t=>'<p>'+t+'</p>').join(''):'')+btn('Classifiche',()=>window.dynastyMenu()));
 }
 window.dynastyMenu=function(military=false,page=0){
  const d=ledger(),score=military?strength:wealth,rank=d.people.slice().sort((a,b)=>score(b)-score(a)||a.id-b.id);
  const rows=rank.slice(page*10,page*10+10).map((p,i)=>'<div class="line"><span>'+ (page*10+i+1)+'. '+p.name+'<small>'+p.org+' · '+fmt(score(p))+(military?' punti':' cr')+' · '+window.__military.describeHouse(p.id)+'</small></span>'+btn('Profilo',()=>profile(p))+'</div>').join('');
  openMenu('dynasties',()=>window.dynastyMenu(military,page),'<h2>Top 100 · '+(military?'Potenza militare':'Patrimonio')+'</h2>'+
   btn('La mia famiglia',()=>window.familyMenu())+btn('Più ricchi',()=>window.dynastyMenu(false))+btn('Più potenti',()=>window.dynastyMenu(true))+btn('Custode dei leviatani',window.__leviathanGuardianMenu)+rows+
   (page?btn('Precedenti',()=>window.dynastyMenu(military,page-1)):'')+(page<9?btn('Successivi',()=>window.dynastyMenu(military,page+1)):'')+
   '<h3>Cronache recenti</h3>'+d.events.map(t=>'<p>'+t+'</p>').join(''));
 };
})();
