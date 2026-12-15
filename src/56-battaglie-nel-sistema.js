/* ═══ v5.9.2 · Battaglie nel sistema stellare reale ═══
   - Niente arena a parte: lo scontro avviene nello spazio del sistema (arena invisibile di 3600 unità attorno
     al punto d'incontro). Telecamera e zoom restano liberi; la visuale segue l'ammiraglia finché non trascini.
   - I nemici partono fuori dallo schermo e arrivano in circa dieci secondi (frecce ai bordi dello schermo).
   - Pianeti, stella, asteroidi e stazione fermano i colpi con un'animazione d'impatto: sono coperture vere.
   - Le navi schivano i colpi in arrivo, aggirano gli ostacoli, non sparano se un corpo celeste copre il bersaglio,
     ripiegano dietro una copertura quando sono gravemente danneggiate e poi rientrano. I nemici a pezzi possono
     fuggire dal sistema: contano come sconfitti. */
(function(){
 const MIN_ARENA=3600,TAU=Math.PI*2;
 const sysBattle=b=>!!b&&b.view==='system';
 const off=b=>({x:b.anchor.x-combatWidth/2,y:b.anchor.y-combatHeight/2});
 const toWorld=(b,u)=>{const o=off(b);return {x:o.x+u.x,y:o.y+u.y}};
 /* ── ostacoli del sistema in coordinate dell'arena ── */
 function obstacles(b){
  if(b.obsAt!=null&&b.time-b.obsAt<.25)return b.obs;
  const o=off(b),list=[],sys=current(),near=(x,y,r)=>Math.abs(x-b.anchor.x)<combatWidth/2+r&&Math.abs(y-b.anchor.y)<combatHeight/2+r;
  try{const r=sunRadiusFor(sys)*(80/52);if(b.kind!=='megastation'&&near(0,0,r))list.push({x:-o.x,y:-o.y,r,kind:'star'})}catch(e){}
  try{for(const p of activePlanets(sys)){const q=planetPos(p),r=p.size*systemPlanetScale;if(near(q.x,q.y,r))list.push({x:q.x-o.x,y:q.y-o.y,r,kind:'planet',col:p.color||null})}}catch(e){}
  try{for(const a of asteroids())if(a&&a.pos&&near(a.pos.x,a.pos.y,a.size))list.push({x:a.pos.x-o.x,y:a.pos.y-o.y,r:a.size*.9,kind:'rock'})}catch(e){}
  try{const st=stationPos();if(near(st.x,st.y,40))list.push({x:st.x-o.x,y:st.y-o.y,r:36,kind:'station'})}catch(e){}
  b.obs=list;b.obsAt=b.time;return list;
 }
 function blocked(b,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1;
  for(const o of obstacles(b)){const t=Math.max(0,Math.min(1,((o.x-ax)*dx+(o.y-ay)*dy)/L2)),px=ax+dx*t-o.x,py=ay+dy*t-o.y;if(px*px+py*py<o.r*o.r*.9)return o}
  return null;
 }
 /* ── schieramento: arena grande, nemici fuori schermo ── */
 const _deploy=deployBattle;
 deployBattle=function(config){
  if(battle&&!battle.result)return _deploy.apply(this,arguments);
  const remote=config.kind==='base'&&config.id!==state.system&&systems[config.id];
  const spread=(config.enemyShips||[]).reduce((max,u)=>{
   const p=u.worldStart;
   return p?Math.max(max,Math.abs(p.x-state.x),Math.abs(p.y-state.y)):max;
  },0);
  const size=Math.max(MIN_ARENA,Math.ceil(spread*2+640));
  combatWidth=remote?576:size;combatHeight=remote?304:size;
  const r=_deploy.apply(this,arguments);
  try{if(battle&&sysBattle(battle)&&!battle.placed)place(battle,config)}catch(e){console.error(e)}
  return r;
 };
 function place(b,config){
  b.placed=true;
  const C=combatWidth/2,z=state.zoom||1,half=Math.hypot(W,H)/2/z,D=Math.max(650,Math.min(1150,half+140));
  let th=rand(b.seed*7+3)*TAU;
  try{const p=config.planetId!=null?current().planets[config.planetId]:null;if(p){const q=planetPos(p);th=Math.atan2(q.y-b.anchor.y,q.x-b.anchor.x)}}catch(e){}
  const c=Math.cos(th),s=Math.sin(th),rot=(x,y)=>({x:C+x*c-y*s,y:C+x*s+y*c});
  for(const u of b.allies){const q=rot(u.x-122,u.y-152);u.x=q.x;u.y=q.y;u.angle=(u.angle||0)+th;if(u.capital){u.homeX=u.x;u.homeY=u.y}}
  for(const u of b.enemies){
   if(u.worldStart){
    u.x=u.worldStart.x-b.anchor.x+C;u.y=u.worldStart.y-b.anchor.y+C;
    u.angle=u.worldStart.angle;u.speed=0;
    if(u.capital){u.homeX=u.x;u.homeY=u.y}
    continue;
   }
   const ex=u.capital?u.x-(combatWidth-66)+41:u.x-469,q=rot(ex+D,u.y-152);u.x=q.x;u.y=q.y;u.angle=(u.angle||Math.PI)+th;u.speed=40;if(u.capital){const h=rot(D*.45,0);u.homeX=h.x;u.homeY=h.y}}
  b.approach=th;
  if(!config.enemyShips)toast('⚠️ Contatti ostili in avvicinamento · ⚔ '+(b.name||'battaglia'));
 }
 /* ── la vecchia "ammiraglia ferma dietro la scorta" vale solo per l'arena di lato (galassia) ── */
 const _hold=flagshipHold;
 flagshipHold=function(b){return sysBattle(b)?1:_hold.apply(this,arguments)};
 /* ── telecamera libera: segue l'ammiraglia finché il giocatore non trascina la mappa ── */
 let follow=null,followT=0;
 function flagUnit(b){return b.allies.find(u=>u.flagship&&u.hull>0)||b.allies.find(u=>u.hull>0&&!u.drone)||null}
 const _cam=systemCameraCenter;
 systemCameraCenter=function(){
  const b=battle;
  if(!manualSystemCamera&&b&&sysBattle(b)&&!b.result&&b.system===state.system&&state.mode==='system'){
   const u=flagUnit(b);if(u){const w=toWorld(b,u),now=performance.now(),k=follow?Math.min(1,(now-followT)/1000*3):1;followT=now;
    follow=follow?{x:follow.x+(w.x-follow.x)*k,y:follow.y+(w.y-follow.y)*k}:w;return follow}
  }
  follow=null;return _cam.apply(this,arguments);
 };
 const _focus=focusBattleCamera;
 focusBattleCamera=function(b){if(sysBattle(b)){state.mode='system';resetSystemCamera();return}return _focus.apply(this,arguments)};
 /* a fine scontro la flotta riappare dove si trova l'ammiraglia */
 const _finish=finishBattle;
 finishBattle=function(outcome){
  const b=battle,u=b&&sysBattle(b)?flagUnit(b):null,w=u?toWorld(b,u):null;
  const r=_finish.apply(this,arguments);
  if(w&&b.system===state.system){state.x=w.x;state.y=w.y}
  return r;
 };
 /* ── colpi contro pianeti, stella, asteroidi e stazione ── */
 const _shot=advanceCombatShot;
 advanceCombatShot=function(b,shot,dt){
  const alive=_shot.apply(this,arguments);
  if(!alive||!sysBattle(b))return alive;
  for(const o of obstacles(b)){const dx=shot.x-o.x,dy=shot.y-o.y,d=Math.hypot(dx,dy);
   if(d<o.r){const nx=dx/(d||1),ny=dy/(d||1);
    (b.surfaceHits??=[]).push({x:o.x+nx*o.r,y:o.y+ny*o.r,nx,ny,t:b.time,big:!!(shot.torpedo||shot.missile),tint:shot.tint,kind:o.kind,seed:(Math.random()*1e4)|0});
    if(b.surfaceHits.length>60)b.surfaceHits.shift();
    if(typeof playSfx==='function'&&shot.torpedo)try{playSfx('hit')}catch(e){}
    return false}}
  return alive;
 };
 function drawSurfaceHits(c,b){
  const list=b.surfaceHits;if(!list||!list.length)return;
  b.surfaceHits=list.filter(h=>b.time-h.t<1.6);
  c.save();
  for(const h of b.surfaceHits){
   const k=(b.time-h.t)/1.6,big=h.big?1.8:1,a=Math.atan2(h.ny,h.nx);
   // bruciatura sulla superficie
   c.globalCompositeOperation='source-over';c.globalAlpha=(1-k)*.55;c.fillStyle='#120804';
   c.beginPath();c.ellipse(h.x-h.nx*2,h.y-h.ny*2,4*big,2.4*big,a+Math.PI/2,0,TAU);c.fill();
   // lampo
   c.globalCompositeOperation='lighter';
   if(k<.35){const f=1-k/.35,g=c.createRadialGradient(h.x,h.y,0,h.x,h.y,14*big);g.addColorStop(0,'rgba(255,245,210,'+(.95*f).toFixed(3)+')');g.addColorStop(.4,'rgba(255,170,80,'+(.55*f).toFixed(3)+')');g.addColorStop(1,'rgba(255,90,30,0)');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(h.x,h.y,14*big,0,TAU);c.fill()}
   // schegge e polvere sollevate verso l'esterno
   for(let i=0;i<(h.big?14:8);i++){const r=rand(h.seed+i*13),sp=(.4+r)*26*big,ang=a+(rand(h.seed+i*7)-.5)*1.9,d=sp*Math.min(1,k*2.4),x=h.x+Math.cos(ang)*d,y=h.y+Math.sin(ang)*d;
    c.globalAlpha=(1-k)*(i%3?.9:.5);c.fillStyle=i%3?(h.kind==='rock'?'#c9b49a':'#ffcf8a'):'#9a8a7a';c.fillRect(x-.8,y-.8,i%3?1.6:2.4,i%3?1.6:2.4)}
   // anello d'urto
   if(k<.6){c.globalAlpha=(1-k/.6)*.5;c.strokeStyle=h.tint||'#ffd9a0';c.lineWidth=1;c.beginPath();c.ellipse(h.x,h.y,(4+k*26)*big,(2+k*12)*big,a+Math.PI/2,0,TAU);c.stroke()}
  }
  c.restore();
 }
 const _arena=drawBattleArena;
 drawBattleArena=function(c,b){const r=_arena.apply(this,arguments);if(sysBattle(b))try{drawSurfaceHits(c,b)}catch(e){}return r};
 const _unit=drawCombatUnit;
 drawCombatUnit=function(c,b,ship){if(ship.fled)return;return _unit.apply(this,arguments)};
 /* ── manovre: coperture, schivate, aggiramento degli ostacoli, fuga ── */
 const centroid=list=>{let x=0,y=0,n=0;for(const u of list)if(u.hull>0&&!u.fled){x+=u.x;y+=u.y;n++}return n?{x:x/n,y:y/n}:null};
 function coverPoint(b,ship,threat){
  let best=null,bd=Infinity;
  const pool=obstacles(b).filter(o=>o.kind!=='star').map(o=>({x:o.x,y:o.y,r:o.r}));
  for(const u of ship.hostile?b.enemies:b.allies)if(u!==ship&&u.capital&&u.hull>0)pool.push({x:u.x,y:u.y,r:u.radius+8});
  for(const o of pool){const vx=o.x-threat.x,vy=o.y-threat.y,L=Math.hypot(vx,vy)||1,hx=o.x+vx/L*(o.r+ship.radius+18),hy=o.y+vy/L*(o.r+ship.radius+18),d=Math.hypot(hx-ship.x,hy-ship.y);
   if(d<700&&d<bd){bd=d;best={x:hx,y:hy}}}
  if(!best){const vx=ship.x-threat.x,vy=ship.y-threat.y,L=Math.hypot(vx,vy)||1;best={x:ship.x+vx/L*320,y:ship.y+vy/L*320}}
  best.x=Math.max(40,Math.min(combatWidth-40,best.x));best.y=Math.max(40,Math.min(combatHeight-40,best.y));return best;
 }
 function steerTo(ship,tx,ty,dt,throttle){
  const want=Math.atan2(ty-ship.y,tx-ship.x),turn=angleDelta(ship.angle,want),lim=ship.turnRate*dt;
  ship.angle+=Math.max(-lim,Math.min(lim,turn));
  const d=Math.hypot(tx-ship.x,ty-ship.y),desired=ship.maxSpeed*throttle*Math.min(1,d/60);
  ship.speed+=(desired-ship.speed)*Math.min(1,dt*2.6);
  ship.x=Math.max(14,Math.min(combatWidth-14,ship.x+Math.cos(ship.angle)*ship.speed*dt));
  ship.y=Math.max(14,Math.min(combatHeight-14,ship.y+Math.sin(ship.angle)*ship.speed*dt));
 }
 function regenShield(b,ship,dt){
  if(b.time-ship.hitAt>4.1&&ship.shield<ship.maxShield){ship.reserve??=ship.maxShield*.65;const r=Math.min(ship.reserve,dt*3.6,ship.maxShield-ship.shield);ship.shield+=r;ship.reserve-=r}
 }
 const _fly=flyCombatShip;
 flyCombatShip=function(b,ship,dt){
  if(!sysBattle(b))return _fly.apply(this,arguments);
  if(ship.fled)return;
  if(ship.installation)return _fly.apply(this,arguments);
  const foes=ship.hostile?b.friendlyTargets:b.hostileTargets,small=!ship.capital&&!ship.drone;
  const threat=centroid(foes);
  // fuga dei nemici distrutti a metà: escono dal sistema e contano come sconfitti
  if(small&&ship.hostile&&!ship.fleeing&&ship.hull<ship.maxHull*.25&&rand(ship.seed+77)<.5){ship.fleeing=true;combatLog(b,ship.name+' tenta la fuga')}
  if(ship.fleeing&&threat){
   const vx=ship.x-threat.x,vy=ship.y-threat.y,L=Math.hypot(vx,vy)||1;
   steerTo(ship,ship.x+vx/L*400,ship.y+vy/L*400,dt,1.05);ship.cooldown-=dt;
   const C=combatWidth/2;if(Math.hypot(ship.x-C,ship.y-C)>C-60||Math.hypot(vx,vy)>1250){ship.fled=true;ship.hull=0;if(b.focus===ship)b.focus=null;combatLog(b,ship.name+' è fuggita dal sistema');try{toast('💨 '+ship.name+' fugge')}catch(e){}}
   avoid(b,ship,dt);return;
  }
  // ripiegamento dietro una copertura, poi rientro
  if(small&&threat){
   if(!ship.covering&&(ship.coverUses||0)<2&&ship.hull<ship.maxHull*.35){ship.covering=b.time;ship.coverUses=(ship.coverUses||0)+1;combatLog(b,ship.name+' ripiega dietro una copertura')}
   if(ship.covering&&(b.time-ship.covering>7||(b.time-ship.covering>3&&ship.shield>=ship.maxShield*.8)))ship.covering=0;
   if(ship.covering){const p=coverPoint(b,ship,threat);steerTo(ship,p.x,p.y,dt,.95);ship.cooldown-=dt;ship.missileLock-=dt;regenShield(b,ship,dt);avoid(b,ship,dt);return}
  }
  // non sprecare colpi contro un pianeta che copre il bersaglio
  const tg=ship.target;let held=false;
  if(tg&&tg.hull>0&&blocked(b,ship.x,ship.y,tg.x,tg.y)){held=true;ship.cooldown=Math.max(ship.cooldown,.12);if(ship.missiles)for(const m of ship.missiles)m.ready=Math.max(m.ready,.12)}
  _fly.apply(this,arguments);
  // aggira il bersaglio coperto invece di restare fermo
  if(held&&tg&&small){const o=blocked(b,ship.x,ship.y,tg.x,tg.y);if(o){const side=ship.bias||1,ax=tg.x-o.x,ay=tg.y-o.y,L=Math.hypot(ax,ay)||1,px=-ay/L*side,py=ax/L*side;ship.x+=px*ship.maxSpeed*.35*dt;ship.y+=py*ship.maxSpeed*.35*dt}}
  if(small)dodge(b,ship,dt);
  avoid(b,ship,dt);
 };
 // schivata laterale quando un colpo sta arrivando
 function dodge(b,ship,dt){
  if(b.time<(ship.jinkUntil||0)){const k=ship.jinkDir*ship.maxSpeed*.85*dt;ship.x+=-Math.sin(ship.angle)*k;ship.y+=Math.cos(ship.angle)*k;return}
  if(b.time<(ship.nextJink||0))return;
  for(const s of b.bolts){
   if(s.hostile===ship.hostile||s.ttl<=0)continue;
   const dx=ship.x-s.x,dy=ship.y-s.y,d=Math.hypot(dx,dy);if(d>90||d<4)continue;
   if((Math.cos(s.angle)*dx+Math.sin(s.angle)*dy)/d<.93)continue;
   ship.jinkUntil=b.time+.38;ship.jinkDir=rand(ship.seed+Math.floor(b.time*3))<.5?-1:1;ship.nextJink=b.time+1.1+rand(ship.seed+Math.floor(b.time))*.9;
   // le navi agili schivano meglio
   if(rand(ship.seed*3+Math.floor(b.time*5))>.35+.4*Math.min(1,ship.agility||1))ship.jinkUntil=b.time+.05;
   return;
  }
 }
 // non attraversare pianeti e asteroidi: devia lungo il bordo
 function avoid(b,ship,dt){
  for(const o of obstacles(b)){
   const dx=ship.x-o.x,dy=ship.y-o.y,d=Math.hypot(dx,dy)||1,R=o.r+ship.radius+6;
   if(d<R){ship.x=o.x+dx/d*R;ship.y=o.y+dy/d*R}
   const lx=ship.x+Math.cos(ship.angle)*80-o.x,ly=ship.y+Math.sin(ship.angle)*80-o.y;
   if(Math.hypot(lx,ly)<R+10){const t1=Math.atan2(dy,dx)+Math.PI/2,t2=t1-Math.PI,t=Math.abs(angleDelta(ship.angle,t1))<Math.abs(angleDelta(ship.angle,t2))?t1:t2,lim=ship.turnRate*dt*1.2,turn=angleDelta(ship.angle,t);ship.angle+=Math.max(-lim,Math.min(lim,turn))}
  }
 }
 /* ── frecce ai bordi per i nemici fuori schermo ── */
 const _draw=draw;
 draw=function(){
  _draw.apply(this,arguments);
  try{
   const b=battle;if(!b||!sysBattle(b)||b.result||!battleOnMap(b))return;
   const cam=systemCameraCenter(),z=state.zoom,o=off(b),top=60,bot=H-Math.max(120,battleHudHeight()+20);
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   for(const u of b.enemies){if(u.hull<=0||u.fled||u.drone)continue;
    const sx=(o.x+u.x-cam.x)*z+W/2,sy=(o.y+u.y-cam.y)*z+H/2;if(sx>0&&sx<W&&sy>top&&sy<bot)continue;
    const cx=W/2,cy=(top+bot)/2,a=Math.atan2(sy-cy,sx-cx),kx=Math.abs(Math.cos(a))>1e-6?(W/2-16)/Math.abs(Math.cos(a)):1e9,ky=Math.abs(Math.sin(a))>1e-6?((bot-top)/2-16)/Math.abs(Math.sin(a)):1e9,k=Math.min(kx,ky);
    const x=cx+Math.cos(a)*k,y=cy+Math.sin(a)*k,pulse=.6+.4*Math.sin(performance.now()/180);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=pulse;ctx.fillStyle='#ff6f61';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.restore();
   }
   ctx.restore();
  }catch(e){}
 };
 /* ── barra comandi compatta ── */
 const css=document.createElement('style');
 css.textContent='body.battle-free #battleHud{max-height:30dvh!important;padding-top:14px!important;font-size:10px}'+
  'body.battle-free #battleHud .bh-targets,body.battle-free #battleHud .combat-intent,body.battle-free #battleHud .muted{display:none!important}'+
  'body.battle-free #battleHud .bh-actions{display:flex!important;flex-wrap:nowrap;overflow-x:auto;margin-top:3px}'+
  'body.battle-free #battleHud .bh-actions button{min-height:28px!important;min-width:64px}'+
  'body.battle-free #battleHud .combat-stat{margin:1px 0}';
 document.head.appendChild(css);
 const _show=showBattle;
 showBattle=function(){const r=_show.apply(this,arguments);try{document.body.classList.toggle('battle-free',!!battle&&sysBattle(battle)&&!battle.result)}catch(e){}return r};
 const _dismiss=dismissBattle;
 dismissBattle=function(){document.body.classList.remove('battle-free');return _dismiss.apply(this,arguments)};
})();
