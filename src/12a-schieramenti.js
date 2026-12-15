/* Le battaglie possono schierare le unità fornite da una guarnigione o da un contatto. */
(function(){
 'use strict';
 let explicitShips;
 const squad=combatSquad;
 combatSquad=function(specs,hostile,seed){
  return squad(hostile&&explicitShips?explicitShips:specs,hostile,seed);
 };
 const deploy=deployBattle;
 deployBattle=function(config){
  if(!config.enemyShips)return deploy.apply(this,arguments);
  // Il motore genera le posizioni iniziali, gli equipaggi e i bersagli per la stessa lista.
  explicitShips=config.enemyShips;
  try{return deploy.call(this,{...config,count:0,carrier:false})}
  finally{explicitShips=undefined}
 };
 const drones=launchBattleDrones;
 launchBattleDrones=function(b,hostile){
  if(hostile&&b.enemyShips){b.enemyDeployed=true;return}
  return drones.apply(this,arguments);
 };
 const carrier=carrierManeuver;
 carrierManeuver=function(b,u,target,dt){
  const x=u.x,y=u.y;
  if(u.installation){
   carrier.apply(this,arguments);
   u.x=x;u.y=y;u.speed=0;
   return;
  }
  const fleet=u.hostile?b.enemies:b.allies,distance=dist(u,target);
  const charge=!fleet.some(ship=>ship.hull>0&&!ship.capital&&!ship.drone&&!ship.installation);
  if(charge&&!u.charging){
   u.charging=true;combatLog(b,u.name+' avanza con le batterie di bordo');
  }
  carrier.apply(this,arguments);
  if(charge&&distance>155){
   const push=Math.min(Math.max(35,u.maxSpeed*.65),distance-155)*dt/distance;
   u.x+=push*(target.x-x);u.y+=push*(target.y-y);
  }
 };
 const draw=drawTraffic;
 drawTraffic=function(contacts){
  if(!battle||battle.result)return draw.apply(this,arguments);
  const engaged=new Set(battle.enemies.map(u=>u.trafficId));
  return draw.call(this,contacts.filter(c=>!engaged.has(c.n.id)));
 };
 function contactShip(contact){
  const {n,x,y,angle}=contact,variant=n.id%3;
  return {
   name:['Sloop pirata','Brigantino pirata','Galeone pirata'][variant],
   pirateCls:['sloop','brig','galleon'][variant],trafficId:n.id,worldStart:{x,y,angle},
   hull:Math.max(1,n.hp)+variant*22,shield:12+variant*6,power:16+variant*10,
   agility:1.15-variant*.1,sprite:npcSprite(-1,'#e6a0a9','Pirata',n.id),
   ...combatClassFrame(npcRoleScale.Pirata||1,false,0,0)
  };
 }
 window.pirateContactShip=contactShip;
 const npc=npcCombat;
 npcCombat=function(id){
  if(traffic[id]?.role!=='Pirata')return npc.apply(this,arguments);
  return withNearbyContact(id,n=>{
   if(battle&&!battle.result)return;
   if(n.engageCooldown>0||n.cooldown>0){toast('La nave si sta allontanando');return}
   const contact=systemTrafficContacts().find(c=>c.n===n);
   if(!contact)return;
   deployBattle({kind:'pirate',id,enemy:-1,shipRole:'Pirata',name:'Pirata #'+(id+1)+' · Fuorilegge',
    color:'#e6a0a9',enemyShips:[contactShip(contact)],reward:n.loot});
  });
 };
 const finish=finishBattle;
 finishBattle=function(){
  if(battle&&!battle.result&&battle.system===state.system){
   for(const u of battle.enemies){
    if(u.trafficId==null||!traffic[u.trafficId])continue;
    if(u.hull<=0&&!u.fled){traffic[u.trafficId].hidden=true;traffic[u.trafficId].destroyed=true}
   }
  }
  return finish.apply(this,arguments);
 };
})();
