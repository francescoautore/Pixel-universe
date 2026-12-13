/* Aelia Varo difende il proprio rifugio con i leviatani dei cataloghi esistenti. */
(function(){
 'use strict';
 const NAME='Aelia Varo',HOME=solarSystemId;
 const position=()=>{
  const radius=sunRadiusFor(systems[HOME]);
  return {x:Math.max(620,radius*2.7),y:-Math.max(230,radius*.7)};
 };
 function leviathanPool(){
  const {LEV}=window.__levDraw,pool=new Map(LEV.map(sp=>[sp.k,{sp}]));
  // Una specie ha lo stesso peso anche se è comune in molti sistemi.
  const seen=new Map();
  for(const system of systems){
   for(const pod of window.__levPods(system.id)){
    for(const member of window.__levAlive(pod)){
     const k=pod.sp.k,n=(seen.get(k)||0)+1;
     seen.set(k,n);
     if(Math.random()<1/n)pool.set(k,{sp:pod.sp,member,system:system.id});
    }
   }
  }
  const evil=window.__evil;
  for(const [k,sp] of Object.entries(evil.EV))pool.set('evil:'+k,{sp,evil:k});
  return [...pool.values()];
 }
 function defenders(origin){
  const pool=leviathanPool(),units=[];
  for(let i=0;i<4;i++){
   const j=Math.floor(Math.random()*pool.length);
   const {sp,member,system,evil}=pool.splice(j,1)[0];
   const grown=evil?104:window.__levDraw.sizeAt(sp,member?member.age+state.day:sp.life*.58);
   const size=Math.max(40,Math.min(122,grown*.65)),angle=i*Math.PI/2+.5;
   const source=system==null?(sp.far?' · galassia esterna':''):' · '+systems[system].name;
   units.push({
    name:(member?.name?member.name+' · ':'')+sp.n+source,leviathan:sp,evil,
    hull:Math.round(75+size*2),shield:0,power:Math.round(23+size*.22),
    size:size*1.5,beastSize:size,radius:size*.52,agility:1.13,
    worldStart:{x:origin.x+Math.cos(angle)*210,y:origin.y+Math.sin(angle)*210,angle:angle+Math.PI}
   });
  }
  return units;
 }
 function defend(){
  if(state.system!==HOME||state.mode!=='system'||battle&&!battle.result)return;
  const origin=position();
  if(dist(origin,state)>740){toast('Avvicinati al rifugio di '+NAME);return}
  if(!confirm('Attaccare il rifugio di '+NAME+'?'))return;
  close();
  deployBattle({kind:'leviathanGuardian',leviathanGuardian:true,enemy:-1,
   enemyShips:defenders(origin),name:'Leviatani di '+NAME,color:'#a8d7ce',reward:2400});
  combatLog(battle,'🐋 '+NAME+' richiama quattro leviatani a difesa del rifugio');
 }
 function menu(){
  const actions=state.system===HOME&&state.mode==='system'?
   btn('Raggiungi il rifugio',()=>{close();setTarget(position(),'waypoint',null)})+btn('Attacca il rifugio',defend):
   btn('Mostra il Sistema Solare',()=>showSystem(HOME));
  openMenu('leviathanGuardian',menu,'<h2>'+NAME+'</h2><p>Custode dei leviatani · '+systems[HOME].name+'</p>'+
   '<p>La custode ospita esemplari di questa galassia e di quelle oltre i varchi. Se minacci il suo rifugio, quattro leviatani lo difendono.</p>'+
   '<div class="chips">'+actions+'</div>');
 }
 const map=mapCareerPoints;
 mapCareerPoints=function(){
  const points=map.apply(this,arguments);
  if(state.mode==='system'&&state.system===HOME&&(!battle||battle.result)){
   points.push({key:'leviathanGuardian',label:'🐋 Rifugio di '+NAME,pos:position(),open:menu,color:'#a8d7ce'});
  }
  return points;
 };
 const move=flyCombatShip;
 flyCombatShip=function(b,u,dt){
  if(!u.leviathan)return move.apply(this,arguments);
  const target=chooseCombatTarget(b,u,b.friendlyTargets);
  if(!target||u.disabledUntil>b.time)return;
  u.target=target;
  const distance=dist(u,target),a=Math.atan2(target.y-u.y,target.x-u.x),turn=angleDelta(u.angle,a);
  u.angle+=Math.max(-2.2*dt,Math.min(2.2*dt,turn));
  const reach=u.radius+target.radius+18;
  u.speed+=(Math.min(116,Math.max(0,distance-reach*.7)*3)-u.speed)*Math.min(1,dt*3);
  u.x=Math.max(14,Math.min(combatWidth-14,u.x+Math.cos(u.angle)*u.speed*dt));
  u.y=Math.max(14,Math.min(combatHeight-14,u.y+Math.sin(u.angle)*u.speed*dt));
  if(distance<=reach&&b.time>=(u.biteAt||0)){
   u.biteAt=b.time+1.15;
   damageCombatShip(b,target,{damage:u.power,torpedo:false,x:target.x,y:target.y,angle:a,tint:u.leviathan.glow,shooter:u});
  }
 };
 const drawUnit=drawCombatUnit;
 drawCombatUnit=function(c,b,u){
  if(!u.leviathan)return drawUnit.apply(this,arguments);
  if(u.hull<=0)return;
  c.save();
  if(u.evil){
   c.translate(u.x,u.y);c.rotate(u.angle+Math.PI/2);
   const size=u.beastSize*2;
   c.drawImage(window.__evil.sprite(u.evil),-size/2,-size/2,size,size);
   c.restore();c.save();
  }else window.__levDraw.drawBeast(c,u.x,u.y,u.angle,u.beastSize,u.leviathan,b.time,true,1,1);
  c.fillStyle='#19273c';c.fillRect(u.x-24,u.y-u.radius-12,48,4);
  c.fillStyle=b.focus===u?'#ffd17f':'#ff8581';c.fillRect(u.x-24,u.y-u.radius-12,48*u.hull/u.maxHull,4);
  c.restore();
 };
 window.__leviathanGuardianMenu=menu;
})();
