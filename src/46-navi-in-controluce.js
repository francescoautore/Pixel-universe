
/* ═══ v5.6 · Navi in controluce: sopra il disco di una stella diventano sagome nere ═══ */
(function(){
 function starShade(x,y){
  if(state.mode!=='system')return 1;
  const sys=current();if(!sys||isBlackHole(sys))return 1;
  const sun=sunRadiusFor(sys)*(80/52),d=Math.hypot(x,y);
  if(d>sun*1.05)return 1;
  return Math.max(0,Math.min(1,(d-sun*.8)/(sun*.25)));   // 0 = nero pieno sul disco, sfumato al bordo
 }
 window.starShade=starShade;
 const withShade=(k,fn)=>{if(k>=1)return fn();ctx.save();ctx.filter='brightness('+k.toFixed(2)+')';try{return fn()}finally{ctx.restore()}};
 const _ship=drawSystemShip;
 drawSystemShip=function(contact){return withShade(starShade(contact.x,contact.y),()=>_ship.apply(this,arguments))};
 const _traffic=drawTraffic;
 drawTraffic=function(contacts){
  const lit=[],dark=[];
  for(const c of contacts){(starShade(c.x,c.y)<1?dark:lit).push(c)}
  const r=_traffic.call(this,lit);
  for(const c of dark)withShade(starShade(c.x,c.y),()=>_traffic.call(this,[c]));
  return r;
 };
 if(typeof drawLocalConvoys==='function'){const _cv=drawLocalConvoys;drawLocalConvoys=function(list){
  if(!Array.isArray(list))return _cv.apply(this,arguments);
  const lit=[],dark=[];for(const c of list)(starShade(c.x,c.y)<1?dark:lit).push(c);
  const r=_cv.call(this,lit);for(const c of dark)withShade(starShade(c.x,c.y),()=>_cv.call(this,[c]));return r}}
})();

/* ═══ v5.7 · Durante le battaglie le scritte non coprono lo scontro: compaiono sotto, semitrasparenti ═══ */
(function(){
 const el=document.getElementById('toast');if(!el)return;
 let on=false;
 function place(){
  requestAnimationFrame(place);
  try{
   const live=typeof battle!=='undefined'&&battle&&battle.view==='system'&&state.mode==='system'&&battle.system===state.system&&battle.anchor&&document.body.classList.contains('battle-live');
   if(!live){if(on){el.style.removeProperty('top');el.style.removeProperty('bottom');el.style.removeProperty('opacity');el.style.removeProperty('font-size');on=false}return}
   const C=document.getElementById('game'),r=C.getBoundingClientRect(),cam=systemCameraCenter();
   const arenaBottom=r.top+H/2+(battle.anchor.y+combatHeight/2-cam.y)*state.zoom;
   const hud=document.getElementById('battleHud'),hudTop=hud&&!hud.hidden?hud.getBoundingClientRect().top:innerHeight-120;
   const h=el.offsetHeight||30;let top=Math.min(arenaBottom+6,hudTop-h-6);top=Math.max(r.top+4,top);
   el.style.setProperty('top',Math.round(top)+'px','important');el.style.setProperty('bottom','auto','important');el.style.setProperty('opacity','.72','important');el.style.setProperty('font-size','11px','important');on=true;
  }catch(e){}
 }
 requestAnimationFrame(place);
})();

