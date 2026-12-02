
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
 /* v5.9 · Sopra il disco della stella una nave non proietta un cono ma FASCI d'ombra: raggi scuri sottili
    che partono dalla sagoma e corrono verso l'esterno, radialmente rispetto al centro della stella
    (come i raggi crepuscolari tagliati da un oggetto davanti al Sole). */
 function shadowRays(x,y,size,angle,k){
  return; // v5.9.15: niente più fasci staccati dalla nave: anche sul disco della stella l'ombra è la sagoma estrusa (src/55)
  const d=Math.hypot(x,y);if(d<1)return;
  const sys=current(),sun=sunRadiusFor(sys)*(80/52),dx=x/d,dy=y/d,nx=-dy,ny=dx;
  const strength=1-k;                         // 1 = nave in pieno disco
  const reach=Math.max(size*6,(sun*1.18-d)+size*4)*.1; // v5.9.1: fasci accorciati del 90%
  const across=Math.abs(Math.sin(angle-Math.atan2(y,x)))*.5+.5; // sagoma vista di fianco = fascio più largo
  const half=size*.75*across*1.5,N=6,t=performance.now()/1000;
  ctx.save();
  for(let i=0;i<N;i++){
   const u=(i/(N-1)-.5)*2,off=u*half,w=size*(.022+.018*((i*37)%3))*1.5,flick=.85+.15*Math.sin(t*1.7+i*2.1);
   const L=reach*(.55+.45*Math.abs(Math.sin(i*12.9898)))*flick,sx=x+nx*off,sy=y+ny*off,spread=1+L/Math.max(40,d)*.35;
   const ex=sx+dx*L+nx*off*(spread-1),ey=sy+dy*L+ny*off*(spread-1);
   const g=ctx.createLinearGradient(sx,sy,ex,ey);
   g.addColorStop(0,'rgba(0,0,6,'+(.6*strength).toFixed(3)+')');g.addColorStop(.35,'rgba(0,0,6,'+(.28*strength).toFixed(3)+')');g.addColorStop(1,'rgba(0,0,6,0)');
   ctx.fillStyle=g;ctx.beginPath();
   ctx.moveTo(sx+nx*w,sy+ny*w);ctx.lineTo(ex+nx*w*spread*1.6,ey+ny*w*spread*1.6);ctx.lineTo(ex-nx*w*spread*1.6,ey-ny*w*spread*1.6);ctx.lineTo(sx-nx*w,sy-ny*w);ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 window.shadowRays=shadowRays;
 const withShade=(k,fn)=>{if(k>=1)return fn();ctx.save();ctx.filter='brightness('+k.toFixed(2)+')';try{return fn()}finally{ctx.restore()}};
 const _ship=drawSystemShip;
 drawSystemShip=function(contact){
  const k=starShade(contact.x,contact.y);
  if(k<1)try{const sc=(contact.scale||1)*(typeof systemShipScale!=='undefined'?systemShipScale:1)*(typeof shipClassScale==='function'&&state.ships[contact.i]?shipClassScale(state.ships[contact.i].type):1);shadowRays(contact.x,contact.y,40*sc,contact.angle||0,k)}catch(e){}
  return withShade(k,()=>_ship.apply(this,arguments))};
 const _traffic=drawTraffic;
 drawTraffic=function(contacts){
  const lit=[],dark=[];
  for(const c of contacts){(starShade(c.x,c.y)<1?dark:lit).push(c)}
  const r=_traffic.call(this,lit);
  for(const c of dark){const k=starShade(c.x,c.y);try{shadowRays(c.x,c.y,c.n&&c.n.carrier?40:22,(c.angle||0)+Math.PI/2,k)}catch(e){}withShade(k,()=>_traffic.call(this,[c]))}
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

