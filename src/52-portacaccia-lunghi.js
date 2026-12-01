/* ═══ v5.9 · Portacaccia più lunghi (+59%) e caccia che decollano dalla rampa dorsale ═══
   - Lo scafo dei portacaccia è allungato del 59% lungo l'asse prua-poppa: sulla mappa, nelle anteprime e in battaglia.
   - In combattimento i caccia non compaiono più già in volo davanti alla prua: nascono a poppa sul dorso della nave,
     corrono lungo la rampa accelerando (luci di pista che si accendono) e solo a fine rampa entrano in combattimento. */
(function(){
 const STRETCH=1.59;
 window.CARRIER_STRETCH=STRETCH;
 /* ── mappa, anteprime, sagome per le ombre ── */
 const _pms=paintModularShip;
 paintModularShip=function(context,ship,x,y,angle=0,scale=1,i=0,thrust=.25){
  if(!ship||!isCarrierType(ship.type))return _pms.apply(this,arguments);
  let s=scale;
  if(context.canvas&&context.canvas.id==='shipPreview')s=scale/STRETCH; // nell'anteprima del cantiere deve starci tutta
  const sprite=spriteForShip(ship,i);
  context.save();context.translate(x,y);context.rotate(angle);context.imageSmoothingEnabled=false;
  context.drawImage(sprite,-24*s,-28*s*STRETCH,48*s,56*s*STRETCH);
  paintEngineGlow(context,sprite,48*s,56*s*STRETCH,state.playtime/85,thrust);
  context.restore();
 };
 /* ── battaglia: unità capitali dei portacaccia ── */
 const isCarrierUnit=u=>!!(u&&u.capital&&u.fighters!=null&&!u.drone);
 const _dcu=drawCombatUnit;
 drawCombatUnit=function(c,b,ship,reduced){
  if(!isCarrierUnit(ship)||ship.hull<=0)return _dcu.apply(this,arguments);
  const trail=ship.trail;ship.trail=[];
  c.save();c.translate(ship.x,ship.y);c.rotate(ship.angle);c.scale(STRETCH,1);c.rotate(-ship.angle);c.translate(-ship.x,-ship.y);
  try{_dcu.apply(this,arguments)}finally{c.restore();ship.trail=trail}
  try{drawRamp(c,b,ship,reduced)}catch(e){}
 };
 // geometria della rampa sul dorso: da poppa (−) a prua (+), lungo l'asse della nave
 function rampGeom(carrier){
  const L=carrier.size*.5*STRETCH*.82,a=carrier.angle,ux=Math.cos(a),uy=Math.sin(a);
  return {from:-L*.78,to:L*.96,ux,uy,nx:-uy,ny:ux};
 }
 function drawRamp(c,b,carrier,reduced){
  const g=rampGeom(carrier),busy=(b.friendlyDrones||[]).concat(b.enemyDrones||[]).some(f=>f.ramp&&f.mothership===carrier);
  const n=14,t=b.time;
  c.save();
  // linea della pista
  c.strokeStyle='rgba(20,26,34,.55)';c.lineWidth=5;c.beginPath();
  c.moveTo(carrier.x+g.ux*g.from,carrier.y+g.uy*g.from);c.lineTo(carrier.x+g.ux*g.to,carrier.y+g.uy*g.to);c.stroke();
  // luci di pista: in sequenza verso la prua quando un caccia sta decollando
  for(let k=0;k<n;k++){
   const u=g.from+(g.to-g.from)*k/(n-1);
   for(const side of [-1,1]){
    const x=carrier.x+g.ux*u+g.nx*side*3.2,y=carrier.y+g.uy*u+g.ny*side*3.2;
    const chase=busy&&!reduced?Math.max(0,1-Math.abs(((t*2.2)%1)-k/(n-1))*6):0;
    c.fillStyle=chase>0?'rgba(255,240,170,'+(.45+.55*chase).toFixed(2)+')':(busy?'rgba(255,190,90,.55)':'rgba(120,200,255,.28)');
    c.fillRect(x-.9,y-.9,1.8,1.8);
   }
  }
  c.restore();
 }
 /* ── lancio: i nuovi caccia partono da poppa sul dorso ── */
 const _lcf=launchCarrierFighters;
 launchCarrierFighters=function(b,carrier,count){
  const list=carrier.hostile?b.enemyDrones:b.friendlyDrones,before=new Set(list);
  const r=_lcf.apply(this,arguments);
  try{
   let k=0;
   for(const f of list){if(before.has(f)||f.mothership!==carrier)continue;
    f.ramp={t0:b.time+k*.28,dur:1.15,side:(k%2?1:-1)*2.2};f.cooldown=Math.max(f.cooldown||0,1.6+k*.28);
    placeOnRamp(b,f,0);k++}
  }catch(e){}
  return r;
 };
 function placeOnRamp(b,f,e){
  const cr=f.mothership,g=rampGeom(cr),u=g.from+(g.to-g.from)*e;
  f.x=cr.x+g.ux*u+g.nx*f.ramp.side;f.y=cr.y+g.uy*u+g.ny*f.ramp.side;f.angle=cr.angle;
 }
 const _step=stepCombat;
 stepCombat=function(b,dt){
  const r=_step.apply(this,arguments);
  try{
   for(const f of (b.friendlyDrones||[]).concat(b.enemyDrones||[])){
    if(!f.ramp)continue;
    const cr=f.mothership;
    if(!cr||!(cr.hull>0)){delete f.ramp;continue}
    const k=Math.max(0,(b.time-f.ramp.t0)/f.ramp.dur);
    if(k>=1){ // fine rampa: sgancio a piena spinta
     placeOnRamp(b,f,1);f.speed=170;f.vx=Math.cos(cr.angle)*170;f.vy=Math.sin(cr.angle)*170;delete f.ramp;
     if(typeof combatEffect==='function')try{combatEffect(b,f.x,f.y,cr.hostile?'#ffb48a':'#9fe7ff','hit')}catch(e){}
     continue;
    }
    const e=k*k*(1.4-.4*k);                    // accelerazione: parte piano, esce veloce
    placeOnRamp(b,f,e);f.speed=20+150*k;f.cooldown=Math.max(f.cooldown||0,.2);
   }
  }catch(e){}
  return r;
 };
})();
