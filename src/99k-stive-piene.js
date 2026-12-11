/* v6.60 · Stive piene: i mercantili grandi guadagnano in proporzione alla stiva.
   Prima ogni viaggio caricava UNA merce da UN pianeta (al massimo ~180 unità), quindi una stiva da 1.438 restava quasi vuota.
   Ora, dopo che il gioco ha scelto il carico principale (loadMerchant/chooseTrade, invariati), lo spazio che resta si riempie
   con altre merci comprate su tutti i pianeti del sistema di partenza, scegliendo quelle col margine migliore verso il
   sistema d'arrivo. All'arrivo ogni lotto si vende a pezzi (40 unità per volta) sul pianeta che paga di più in quel momento:
   la merce venduta entra nelle scorte e il prezzo scende, così i carichi enormi non svuotano un solo mercato.
   Stessa regola di guadagno del carico principale (si tiene il 60% del margine, 85% nel Sistema Solare in casa).
   I lotti stanno in sh.tradeCargo.lots; incassi in sh.receipts/sh.earnings, spese in sh.expenses come prima. */
(function(){
 'use strict';
 if(typeof loadMerchant!=='function'||typeof advanceShipMissions!=='function')return;
 const CHUNK=40,num=v=>Number(v)||0;
 function tradableFor(sh){const pref=Number.isInteger(sh.tradePreference)&&tradePreferences[sh.tradePreference]?sh.tradePreference:0;
  return goods.map((_,g)=>g).filter(g=>pref===1?g<establishedGoods:pref<2||g===pref-2)}
 function bestSell(dest,g,except){let best=0;for(const b of activePlanets(dest)){if(!b.population||b===except)continue;const s=num(marketUnitPrice(b,g,dest.id).sell);if(s>best)best=s}return best}
 function fill(sh){
  const C=sh.tradeCargo;if(!C||C.lots)return;C.lots=[];
  let room=Math.max(0,shipCargoCapacity(sh)-num(C.qty));if(room<10)return;
  const from=systems[sh.home],dest=systems[sh.destination];if(!from||!dest)return;
  const local=sh.home===sh.destination,opts=[];
  for(const a of activePlanets(from)){if(!a.population||!a.stock)continue;
   for(const g of tradableFor(sh)){const stock=num(a.stock[g]);if(stock<1)continue;
    const buy=num(marketUnitPrice(a,g,from.id).buy);if(!(buy>0))continue;
    const sell=bestSell(dest,g,local?a:null);if(sell<=buy*1.04)continue;
    opts.push({a,g,buy,unit:sell-buy,stock})}}
  opts.sort((x,y)=>y.unit-x.unit);
  for(const o of opts){if(room<1)break;
   const qty=Math.floor(Math.min(room,o.stock,num(o.a.stock[o.g]),num(state.credits)/o.buy));if(qty<1)continue;
   const cost=qty*o.buy;state.credits-=cost;sh.expenses=num(sh.expenses)+cost;o.a.stock[o.g]=num(o.a.stock[o.g])-qty;
   C.lots.push({good:o.g,qty,cost,source:o.a.id});room-=qty}
  if(C.lots.length){const n=C.lots.reduce((s,l)=>s+l.qty,0);try{log('📦 '+sh.name+' riempie la stiva con altre '+n+' unità ('+C.lots.length+' merci)')}catch(e){}}
 }
 const _lm=loadMerchant;loadMerchant=function(sh){const r=_lm.apply(this,arguments);try{if(r&&sh&&sh.tradeCargo)fill(sh)}catch(e){}return r};
 function sellLots(sh,lots,destId,lostFrac){
  const dest=systems[destId];if(!dest)return {rev:0,cost:0};let rev=0,cost=0,units=0;
  const home=destId===solarSystemId&&sh.__from===destId;
  for(const l of lots){let left=Math.round(l.qty*(1-lostFrac)),got=0;
   while(left>0){const q=Math.min(CHUNK,left);let best=null,bp=0;
    for(const b of activePlanets(dest)){if(!b.population||!b.stock)continue;const s=num(marketUnitPrice(b,l.good,dest.id).sell);if(s>bp){bp=s;best=b}}
    if(!best)break;got+=q*bp;best.stock[l.good]=num(best.stock[l.good])+q;left-=q;units+=q}
   let r=got;if(r>l.cost)r=Math.round(l.cost+(r-l.cost)*(home?.85:.6));rev+=r;cost+=l.cost}
  return {rev:Math.round(rev),cost,units};
 }
 const _adv=advanceShipMissions;advanceShipMissions=function(){
  const pend=[];
  try{(state.ships||[]).forEach((sh,i)=>{if(i>0&&sh&&sh.role==='Commercio'&&sh.tradeCargo&&sh.tradeCargo.lots&&sh.tradeCargo.lots.length)pend.push({sh,trips:sh.trips,lots:sh.tradeCargo.lots,qty:num(sh.tradeCargo.qty),dest:sh.destination,from:sh.home})})}catch(e){}
  const r=_adv.apply(this,arguments);
  for(const p of pend){try{const sh=p.sh;if(sh.trips===p.trips)continue; // non è ancora arrivata
    if(sh.tradeCargo&&sh.tradeCargo.lots===p.lots)continue;
    sh.__from=p.from;
    // se il porto d'arrivo non c'era più, il gioco ha già perso il carico principale: si perdono anche i lotti
    const noPort=!activePlanets(systems[p.dest]).some(q=>q.population);
    if(noPort){const lost=p.lots.reduce((s,l)=>s+l.cost,0);sh.earnings=num(sh.earnings)-lost;continue}
    const out=sellLots(sh,p.lots,p.dest,0);
    state.credits+=out.rev;sh.receipts=num(sh.receipts)+out.rev;const gain=out.rev-out.cost;sh.earnings=num(sh.earnings)+gain;
    try{log('💱 '+sh.name+' vende anche '+out.units+' unità di altre merci a '+systems[p.dest].name+' • '+(gain>=0?'+':'')+gain+' cr')}catch(e){}
   }catch(e){console.warn('stive',e)}}
  return r;
 };
 window.__holds={fill,sellLots};
})();
