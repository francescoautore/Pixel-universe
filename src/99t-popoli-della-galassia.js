/* Insediamenti delle specie della galassia iniziale, con migrazione dei salvataggi Sandbox. */
(function(){
 'use strict';
 const locals=species.filter(sp=>sp.id<96&&!sp.custom);
 const regular=systems.slice(0,regularSystemCount);
 function color(hue){
  return '#'+[0,8,4].map(n=>{
   const k=(n+hue/30)%12;
   return Math.round(255*(.57-.24*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
  }).join('');
 }
 const indexBySpecies=()=>new Map(civs.flatMap((c,i)=>!c.darkKey?[[c.speciesId,i]]:[]));
 function register(){
  const indices=indexBySpecies();
  for(const sp of locals){
   if(indices.has(sp.id))continue;
   indices.set(sp.id,civs.length);
   civs.push({speciesId:sp.id,localSpecies:true,name:'Comunità '+sp.name,color:color(sp.hue),
    capital:null,government:'Consiglio planetario',culture:sp.culture,aggression:sp.aggression,
    trade:sp.trade,science:sp.science,loyalty:sp.loyalty,wealth:600+sp.trade*10,
    stability:65+sp.loyalty*.25,techLevel:1+Math.floor(sp.science/20),fleetStrength:16+Math.floor(sp.aggression/4),
    population:0,state:'Pace',history:[],relations:[]});
  }
  for(const [i,c] of civs.entries()){
   c.relations??=[];
   while(c.relations.length<civs.length)c.relations.push(c.relations.length===i?100:0);
  }
  while(state.rep.length<civs.length)state.rep.push(0);
  return indices;
 }
 function settle(){
  if(state.localPeoplesVersion||window.currentSaveMode?.()!=='sandbox'||state.gameMode==='novel')return false;
  const indices=register(),counts=new Map(civs.map((_,i)=>[i,0]));
  const candidates=[],holdings=politicalHoldings();
  const reserved=new Set([0,...frontierCapitals,95,state.anunnaki?.home?.si,
   ...civs.filter(c=>!c.localSpecies&&!c.darkKey).map(c=>c.capital)]);
  const settled=[];
  for(const system of regular){
   for(const planet of system.planets){
    if(planet.gone||planet.population<=0)continue;
    const key=worldKey(system.id,planet),base=initialOwners[system.id].planets[planet.id],owner=civs[planet.owner];
    const protectedWorld=reserved.has(system.id)||owner?.frontierKey||holdings.personal.has(key)||
     holdings.title.has(key)||ownedPlanet(system.id,planet)||state.occupations?.[key]||
     expansion().worlds[key]||planet.owner!==base.owner||state.planetIdentity?.[key];
    if(protectedWorld){
     if(owner)counts.set(planet.owner,counts.get(planet.owner)+1);
    }else candidates.push({system,planet,key});
   }
  }
  // I mondi vicini formano gruppi, mentre l'assegnazione a turni limita la concentrazione.
  const pools=locals.map(sp=>({sp,id:indices.get(sp.id)}));
  for(const group of pools){
   const civ=civs[group.id],anchor=regular[hash(group.sp.seed+311)%regular.length];
   group.anchor=civ.localSpecies?anchor:systems[civ.capital]||anchor;
  }
  while(candidates.length){
   pools.sort((a,b)=>counts.get(a.id)-counts.get(b.id)||a.sp.id-b.sp.id);
   const group=pools[0],civ=civs[group.id];
   let best=0,distance=Infinity;
   for(const [i,world] of candidates.entries()){
    const habitat=world.planet.world==='ocean'?'Oceanico':world.planet.world==='gas'?'Gassoso':'';
    const score=dist(world.system,group.anchor)-(habitat===group.sp.habitat?250:0);
    if(score<distance){best=i;distance=score}
   }
   const [{system,planet,key}]=candidates.splice(best,1);
   const before=civs[planet.owner]?.speciesId;
   planet.owner=group.id;counts.set(group.id,counts.get(group.id)+1);
   civ.capital??=system.id;
   if(civ.localSpecies)civ.population+=planet.population;
   const people=state.demographics?.[key];
   if(people&&before!==group.sp.id){
    const groups=people.groups??={};
    const former=Number(groups[before]??groups[3])||0;
    if(former>0){
     const transferred=Math.round(former*.9);
     const old=groups[before]!=null?before:3;
     groups[old]-=transferred;
     groups[group.sp.id]=(groups[group.sp.id]||0)+transferred;
    }
   }
  }
  for(const system of regular){
   if(reserved.has(system.id)||civs[system.owner]?.frontierKey)continue;
   const owners=new Map();
   for(const planet of system.planets)if(planet.population>0&&civs[planet.owner]&&!planet.gone){
    owners.set(planet.owner,(owners.get(planet.owner)||0)+1);
   }
   const owner=[...owners].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]?.[0];
   if(owner!=null){system.owner=owner;system.free=false;settled.push(system.id)}
  }
  state.localPeoplesSettled=settled;
  state.localPeoplesVersion=1;
  territoryCells=null;borderSnapshot=null;trafficSystem=-1;
  return true;
 }
 const load=applySave;
 applySave=function(input){
  const result=load.apply(this,arguments);
  // beginNew imposta la modalità dopo applySave: qui si migrano solo le partite già esistenti.
  if((input.state?.saveMode==='sandbox'||input.state?.gameMode==='sandbox')&&settle())updateUI();
  for(const id of state.localPeoplesSettled||[])if(systems[id]&&civs[systems[id].owner])systems[id].free=false;
  return result;
 };
 // La modalità di una nuova partita viene assegnata dopo il ripristino dello stato iniziale.
 setInterval(()=>{
  if(!window.__menuHold&&state.gameMode==='sandbox'&&settle()){updateUI();save(0,false)}
 },500);
 const trafficFor=createTraffic;
 createTraffic=function(si){
  const contacts=trafficFor.apply(this,arguments),system=systems[si];
  if(!state.localPeoplesVersion||si>=regularSystemCount)return contacts;
  const local=[...new Set(system.planets.filter(p=>p.population>0&&!p.gone&&civs[p.owner]).map(p=>p.owner))];
  if(local.length){
   let i=0;
   for(const ship of contacts){
    if(ship.role==='Mercantile'||ship.role==='Pattuglia'||ship.role==='Militare'){
     // I civili e le pattuglie provengono dai mondi della zona. Le flotte in visita restano riconoscibili.
     if(i%4!==3)ship.faction=local[i%local.length];
     i++;
    }
   }
  }
  return contacts;
 };
})();
