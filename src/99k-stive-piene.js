/* Le rotte tengono conto della domanda e dei convogli già in arrivo. */
(function(){
 'use strict';
 const CHUNK=40,num=v=>Number(v)||0;
 const tradable=sh=>{
  const p=Number.isInteger(sh.tradePreference)&&tradePreferences[sh.tradePreference]?sh.tradePreference:0;
  return goods.map((_,g)=>g).filter(g=>p===1?g<establishedGoods:p<2||p-2===g);
 };
 const ports=s=>(s?activePlanets(s):[]).filter(p=>p.population>0&&p.stock&&!p.atmosphereOnly);
 const key=(si,pi,g)=>si+':'+pi+':'+g;
 function room(s,p,g){
  const limit=s.production===g?205:150;
  return Math.max(0,Math.floor(limit-num(p.stock[g])));
 }
 function allowed(sh,s){
  const local=s.id===sh.home;
  if(sh.tradeScope==='local'&&!local||sh.tradeScope==='interstellar'&&local)return false;
  return local||(shipCanJump(sh)&&galaxyOfSystem(s.id)===galaxyOfSystem(sh.home)&&!((state.captainAvoid?.[s.id]||0)>state.day)&&!isDarkSystem(s.id));
 }
 function reservations(except){
  const reserved={ports:new Map(),systems:new Map(),traffic:new Map()};
  const add=(m,k,n)=>m.set(k,(m.get(k)||0)+n);
  for(const ship of state.ships){
   const c=ship.tradeCargo;
   if(ship===except||ship.role!=='Commercio'||!c)continue;
   const dest=ship.destination;
   add(reserved.traffic,dest,1);
   for(const lot of [c,...(c.lots||[])]){
    if(lot.target!=null)add(reserved.ports,key(dest,lot.target,lot.good),num(lot.qty));
    add(reserved.systems,dest+':'+lot.good,num(lot.qty));
   }
  }
  return reserved;
 }
 function slots(s,g,inbound){
  const all=ports(s).map(p=>({p,price:marketUnitPrice(p,g,s.id).sell,room:room(s,p,g)}));
  const total=all.reduce((sum,o)=>sum+o.room,0)-(inbound.systems.get(s.id+':'+g)||0);
  if(total<=0)return [];
  return all.map(o=>({...o,room:Math.min(total,o.room-(inbound.ports.get(key(s.id,o.p.id,g))||0))})).filter(o=>o.room>0);
 }
 function score(s,sh,qty,price,margin,inbound){
  const congestion=inbound.traffic.get(s.id)||0;
  const time=Math.max(1,Math.ceil(routeDistance(sh.home,s.id)/450));
  return (qty*margin+price*.08)/(1+congestion*.7+(time-1)*.025);
 }
 chooseTrade=function(sh){
  const from=systems[sh.home],inbound=reservations(sh),capacity=shipCargoCapacity(sh);
  if(!from||!capacity)return null;
  const sources=ports(from),goodsForShip=tradable(sh),supply=sources.flatMap(a=>goodsForShip.map(g=>({
   a,g,buy:marketUnitPrice(a,g,from.id).buy
  })).filter(o=>o.a.stock[o.g]>0&&o.buy>0));
  let best=null;
  for(const to of systems){
   if(!allowed(sh,to))continue;
   const local=to.id===from.id,market=new Map(goodsForShip.map(g=>[g,slots(to,g,inbound)]));
   for(const {a,g,buy} of supply){
    for(const o of market.get(g)){
     if(local&&a===o.p)continue;
     const qty=Math.floor(Math.min(capacity,a.stock[g],state.credits/buy,o.room)),profit=qty*(o.price-buy);
     if(qty<=0||profit<=0)continue;
     const rank=score(to,sh,qty,o.price,o.price-buy,inbound);
     if(!best||rank>best.rank||(rank===best.rank&&local&&!best.local)){
      best={destination:to.id,source:a.id,target:o.p.id,good:g,qty,buy,sell:o.price,profit,rank,local};
     }
    }
   }
  }
  return best;
 };
 function reserve(inbound,si,pi,g,qty){
  const k=key(si,pi,g),all=si+':'+g;
  inbound.ports.set(k,(inbound.ports.get(k)||0)+qty);
  inbound.systems.set(all,(inbound.systems.get(all)||0)+qty);
 }
 function fill(sh){
  const cargo=sh.tradeCargo,from=systems[sh.home],dest=systems[sh.destination];
  if(!cargo||cargo.lots||!from||!dest)return;
  cargo.lots=[];
  let capacity=Math.max(0,shipCargoCapacity(sh)-cargo.qty);
  if(!capacity)return;
  const inbound=reservations(sh),local=from===dest,choices=[];
  reserve(inbound,dest.id,cargo.target,cargo.good,cargo.qty);
  for(const a of ports(from)){
   for(const g of tradable(sh)){
    if(a.stock[g]<=0)continue;
    const buy=marketUnitPrice(a,g,from.id).buy;
    for(const o of slots(dest,g,inbound)){
     if(local&&a===o.p||o.price<=buy*1.04)continue;
     choices.push({a,g,buy,target:o.p.id,margin:o.price-buy});
    }
   }
  }
  choices.sort((a,b)=>b.margin-a.margin);
  for(const o of choices){
   if(capacity<=0)break;
   const target=slots(dest,o.g,inbound).find(q=>q.p.id===o.target);
   if(!target)continue;
   const qty=Math.floor(Math.min(capacity,o.a.stock[o.g],state.credits/o.buy,target.room));
   if(qty<1)continue;
   const cost=qty*o.buy;
   state.credits-=cost;sh.expenses=num(sh.expenses)+cost;o.a.stock[o.g]-=qty;
   cargo.lots.push({good:o.g,qty,cost,source:o.a.id,target:o.target});capacity-=qty;
   reserve(inbound,dest.id,o.target,o.g,qty);
  }
 }
 function keep(sh,g,qty,cost){
  if(qty>0)(sh.tradeCarry??=[]).push({good:g,qty,cost});
 }
 function resumeCargo(sh){
  const carry=sh.tradeCarry;
  if(!carry?.length)return false;
  const item=carry[0],inbound=reservations(sh);
  let best=null;
  for(const dest of systems){
   // La merce già comprata può essere scaricata anche nel porto di arrivo.
   if(dest.id!==sh.home&&!allowed(sh,dest))continue;
   for(const o of slots(dest,item.good,inbound)){
    const qty=Math.min(item.qty,o.room),rank=score(dest,sh,qty,o.price,o.price,inbound);
    if(!best||rank>best.rank)best={dest,o,qty,rank};
   }
  }
  if(!best)return false;
  const cost=Math.round(item.cost*best.qty/item.qty);
  sh.destination=best.dest.id;sh.progress=0;
  sh.tradeCargo={good:item.good,qty:best.qty,target:best.o.p.id,cost,lots:[]};
  item.qty-=best.qty;item.cost-=cost;
  if(!item.qty)carry.shift();
  return true;
 }
 const load=loadMerchant;
 loadMerchant=function(sh){
  if(sh.tradeCarry?.length)return resumeCargo(sh);
  const loaded=load.apply(this,arguments);
  if(loaded)fill(sh);
  return loaded;
 };
 // Il motore invoca questa funzione al momento esatto dello scarico del lotto principale.
 const piracy=merchantPirateLoss;
 merchantPirateLoss=function(sh,index,c){
  const lost=piracy.apply(this,arguments),dest=systems[sh.destination];
  const active=dest?activePlanets(dest):[];
  const p=active.find(p=>p.id===c.target&&p.population)||active.find(p=>p.population);
  if(p){
   const held=Math.max(0,c.qty-lost-room(dest,p,c.good));
   const cost=held?Math.round(num(c.cost)*held/c.qty):0;
   keep(sh,c.good,held,cost);
   c.cost=num(c.cost)-cost;c.qty-=held;
  }
  return lost;
 };
 function sellLots(sh,lots,destId,from){
  const dest=systems[destId],available=ports(dest),bonus=destId===solarSystemId&&from===destId?.85:.6;
  let revenue=0,cost=0,units=0;
  for(const l of lots){
   let left=l.qty,r=0;
   while(left>0){
    const choices=available.map(p=>({p,room:room(dest,p,l.good),price:marketUnitPrice(p,l.good,destId).sell}))
     .filter(o=>o.room>0).sort((a,b)=>b.price-a.price);
    const o=choices[0];
    if(!o)break;
    const qty=Math.min(left,CHUNK,o.room);
    o.p.stock[l.good]+=qty;r+=qty*o.price;units+=qty;left-=qty;
   }
   const paid=Math.round(l.cost*(l.qty-left)/l.qty);
   keep(sh,l.good,left,l.cost-paid);
   revenue+=r>paid?Math.round(paid+(r-paid)*bonus):r;cost+=paid;
  }
  return {rev:revenue,cost,units};
 }
 const advance=advanceShipMissions;
 advanceShipMissions=function(){
  const pending=state.ships.slice(1).filter(sh=>sh.role==='Commercio'&&sh.tradeCargo?.lots?.length)
   .map(sh=>({sh,trips:sh.trips,lots:sh.tradeCargo.lots,dest:sh.destination,from:sh.home}));
  const result=advance.apply(this,arguments);
  for(const {sh,trips,lots,dest,from} of pending){
   if(sh.trips===trips||sh.tradeCargo?.lots===lots)continue;
   if(!ports(systems[dest]).length){sh.earnings=num(sh.earnings)-lots.reduce((sum,l)=>sum+l.cost,0);continue}
   const sale=sellLots(sh,lots,dest,from);
   state.credits+=sale.rev;sh.receipts=num(sh.receipts)+sale.rev;sh.earnings=num(sh.earnings)+sale.rev-sale.cost;
   if(sale.units)log('💱 '+sh.name+' vende '+sale.units+' unità supplementari a '+systems[dest].name);
  }
  return result;
 };
 const changeRole=setShipRole;
 setShipRole=function(i,role){
  const sh=state.ships[i];
  if(sh?.role==='Commercio'&&role!=='Commercio'&&sh.tradeCarry?.length){
   toast('Attendi lo scarico delle merci in attesa prima di cambiare missione');return;
  }
  return changeRole.apply(this,arguments);
 };
})();
