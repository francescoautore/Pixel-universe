/* Rotte civili fra mondi abitati, con più servizi nei sistemi popolosi. */
(function(){
 'use strict';
 const baseTraffic=createTraffic,baseTick=updateTraffic,basePosition=npcPosition;
 const baseContacts=systemTrafficContacts,baseDraw=drawTraffic;
 function portsIn(system){
  const planets=system.planets.filter(p=>!p.gone);
  const populated=planets.filter(p=>p.population>0);
  return {populated,stops:populated.length>1?populated:planets};
 }
 function nextPort(stops,from,seed){
  const other=stops.filter(port=>port.id!==from);
  return other.length?other[hash(seed)%other.length].id:from;
 }
 function makeRoute(n,system,stops){
  const from=system.planets[n.from],speed=n.role==='Pattuglia'?1.2:1;
  const to=system.planets[n.to];
  const distance=dist(planetPos(from),planetPos(to));
  n.legSeconds=Math.max(32,Math.min(96,32+distance/150))/speed;
  n.via=null;
  if(n.departures===0&&n.serviceIndex<4&&stops.length>1){
   // Le prime corse attraversano il corridoio d’ingresso appena oltre le orbite interne.
   n.via={x:(n.serviceIndex-1.5)*120,y:startingSystemY+(n.serviceIndex%2?95:-90)};
  }
 }
 createTraffic=function(si){
  const contacts=baseTraffic.apply(this,arguments),system=systems[si];
  if(!system||isDarkSystem(si))return contacts;
  const galaxy=galaxyOfSystem(si);
  if(galaxy!==-1&&['dark','reliquia'].includes(GX[galaxy]?.kind))return contacts;
  const {populated,stops}=portsIn(system);
  if(!populated.length||stops.length<2)return contacts;
  const population=populated.reduce((sum,p)=>sum+p.population,0);
  const extra=Math.min(24,5+populated.length*2+Math.floor(Math.log2(1+population/12000)));
  for(let i=0;i<extra;i++){
   const seed=si*17471+i*1979+367,from=stops[i%stops.length].id;
   const owner=system.planets[from]?.owner;
   const faction=civs[owner]?owner:civs[system.owner]?system.owner:3;
   const role=i%6===5?'Pattuglia':'Mercantile';
   const n={id:contacts.length,serviceIndex:i,departures:0,seed,role,faction,from,
    to:nextPort(stops,from,seed),progress:i<4?.5+(i-1.5)*.003:rand(seed+4),
    hp:role==='Pattuglia'?65:38,loot:15+Math.floor(rand(seed+5)*32),phase:'travel',cooldown:0};
   makeRoute(n,system,stops);contacts.push(n);
  }
  return contacts;
 };
 function servicePosition(n,t=n.progress){
  const a=npcPort(n.from,state.system),b=npcPort(n.to,state.system);
  t=Math.max(0,Math.min(1,t));
  if(!n.via)return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  const u=1-t,k=2*u*t,mid=n.via;
  return {x:u*u*a.x+t*t*b.x+k*(2*mid.x-(a.x+b.x)/2),
   y:u*u*a.y+t*t*b.y+k*(2*mid.y-(a.y+b.y)/2)};
 }
 npcPosition=function(n){
  if(n?.legSeconds&&!n.border&&!(state.tow?.kind==='npc'&&state.tow.sys===state.system&&state.tow.id===n.id)){
   return servicePosition(n);
  }
  return basePosition.apply(this,arguments);
 };
 updateTraffic=function(dt){
  syncTraffic();
  const system=current(),services=[];
  const towed=state.tow?.kind==='npc'&&state.tow.sys===state.system?state.tow.id:-1;
  for(const n of traffic){
   if(!n.legSeconds||n.border||!visibleTraffic(n)||n.id===towed||escortContractFor(n))continue;
   services.push([n,n.from,n.to,n.progress]);
   const baseline=2/systemScale*(n.role==='Pattuglia'?.029:.019);
   n.progress+=Math.max(0,1/n.legSeconds-baseline)*dt;
  }
  const result=baseTick.apply(this,arguments);
  if(current()!==system||!services.length)return result;
  let stops;
  for(const [n,from,to,progress] of services){
   if(traffic[n.id]!==n||n.border||!visibleTraffic(n))continue;
   if(n.from===from&&n.to===to&&n.progress>=progress)continue;
   stops??=portsIn(system).stops;
   // Una nave arrivata fa scalo in un altro porto realmente esistente.
   if(stops.length<2){n.hidden=true;continue}
   n.departures++;
   if(!stops.some(p=>p.id===n.from))n.from=stops[0].id;
   n.to=nextPort(stops,n.from,n.seed+n.departures*811);
   makeRoute(n,system,stops);
  }
  return result;
 };
 systemTrafficContacts=function(){
  return baseContacts.apply(this,arguments).map(contact=>{
   const n=contact.n;
   if(!n.legSeconds||n.border||state.tow?.kind==='npc'&&state.tow.sys===state.system&&state.tow.id===n.id)return contact;
   const pos=servicePosition(n),next=servicePosition(n,n.progress<.99?n.progress+.01:n.progress-.01);
   const angle=Math.atan2(next.y-pos.y,next.x-pos.x)+(n.progress<.99?0:Math.PI);
   return {...contact,...pos,angle};
  });
 };
 drawTraffic=function(contacts){
  const camera=systemCameraCenter(),z=state.zoom;
  const visible=contacts.filter(p=>Math.abs(p.x-camera.x)*z<=W/2+100&&Math.abs(p.y-camera.y)*z<=H/2+100);
  const result=baseDraw.call(this,visible);
  // A zoom ridotto i fanali mantengono leggibile direzione e movimento delle navette.
  if(z>.84)return result;
  ctx.save();ctx.lineWidth=1/z;ctx.lineCap='round';
  for(const {n,x,y,angle} of visible){
   if(!n.legSeconds||n.border)continue;
   ctx.strokeStyle=n.role==='Pattuglia'?'#86dce9':'#f0ca85';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-Math.cos(angle)*9/z,y-Math.sin(angle)*9/z);ctx.stroke();
  }
  ctx.restore();return result;
 };
 const oldMenu=openMenu;
 openMenu=function(id,show,html){
  if(id==='trafficMenu'){
   const count=traffic.filter(visibleTraffic).length;
   html=html.replace('</h2>','</h2><p><b>'+count+'</b> '+(count===1?'contatto attivo':'contatti attivi')+' sulle rotte locali.</p>');
  }
  return oldMenu.call(this,id,show,html);
 };
 trafficSystem=-1;
})();
