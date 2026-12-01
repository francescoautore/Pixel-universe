/* ═══ v5.9.1 · Luce della stella sugli scafi + cono d'ombra per tutte le navi ═══
   - Ogni scafo sulla mappa del sistema riceve un chiaroscuro: il fianco rivolto alla stella è leggermente più caldo
     e chiaro, quello opposto scuro. La maschera è lo sprite stesso, calcolata una volta per 16 direzioni di luce.
   - Le navi disegnate fuori dal traffico normale (pattuglie delle stazioni, nemesi, scorte…) proiettano anch'esse
     il loro cono d'ombra, come le altre. */
(function(){
 const TAU=Math.PI*2,BUCKETS=16;
 const shadeCache=new WeakMap();
 // sovrapposizione di luce/ombra mascherata dallo sprite, per una direzione di luce locale (bucket)
 function shadeFor(sprite,bucket){
  let m=shadeCache.get(sprite);if(!m){m=new Map();shadeCache.set(sprite,m)}
  let cv=m.get(bucket);if(cv)return cv;
  const w=sprite.width,h=sprite.height;if(!w||!h)return null;
  cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
  c.drawImage(sprite,0,0);c.globalCompositeOperation='source-in';
  const a=bucket/BUCKETS*TAU,R=Math.hypot(w,h)/2,cx=w/2,cy=h/2,lx=Math.cos(a),ly=Math.sin(a);
  const g=c.createLinearGradient(cx+lx*R,cy+ly*R,cx-lx*R,cy-ly*R);
  g.addColorStop(0,'rgba(255,236,200,.26)');   // lato illuminato: un velo di luce calda
  g.addColorStop(.38,'rgba(255,236,200,0)');
  g.addColorStop(.55,'rgba(0,2,12,.12)');
  g.addColorStop(1,'rgba(0,2,12,.55)');        // lato in ombra
  c.fillStyle=g;c.fillRect(0,0,w,h);
  m.set(bucket,cv);return cv;
 }
 function lightOK(x,y){
  if(state.mode!=='system')return 0;
  const sys=current();if(!sys||isBlackHole(sys))return 0;
  if(Math.hypot(x,y)<1)return 0;
  const k=typeof starShade==='function'?starShade(x,y):1;
  return k; // 0 = sagoma nera sul disco: niente chiaroscuro
 }
 // disegna il chiaroscuro sopra uno sprite già disegnato nel rettangolo (-w/2..w/2, oy..oy+h) ruotato di rot attorno a (x,y)
 function overlay(sprite,x,y,rot,left,top,w,h,k){
  const local=Math.atan2(-y,-x)-rot; // direzione della stella nel riferimento dello sprite
  const bucket=((Math.round(local/TAU*BUCKETS)%BUCKETS)+BUCKETS)%BUCKETS;
  const sh=shadeFor(sprite,bucket);if(!sh)return;
  ctx.save();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.translate(x,y);ctx.rotate(rot);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.max(0,Math.min(1,k));
  ctx.drawImage(sh,left,top,w,h);ctx.restore();
 }
 /* ── navi della flotta ── */
 let litOwn=false;
 const _dss=drawSystemShip;
 drawSystemShip=function(contact){litOwn=true;try{return _dss.apply(this,arguments)}finally{litOwn=false}};
 const _pms=paintModularShip;
 paintModularShip=function(context,ship,x,y,angle=0,scale=1,i=0,thrust=.25){
  const r=_pms.apply(this,arguments);
  if(litOwn&&context===ctx&&ship)try{
   const k=lightOK(x,y);
   if(k>0){const sprite=spriteForShip(ship,i),st=typeof isCarrierType==='function'&&isCarrierType(ship.type)?(window.CARRIER_STRETCH||1):1;
    overlay(sprite,x,y,angle,-24*scale,-28*scale*st,48*scale,56*scale*st,k)}
  }catch(e){}
  return r;
 };
 /* ── navi aliene e traffico ── */
 let inTraffic=false;
 const _dt=drawTraffic;
 drawTraffic=function(){inTraffic=true;try{return _dt.apply(this,arguments)}finally{inTraffic=false}};
 function viewRect(){const cam=systemCameraCenter(),z=state.zoom;return {left:cam.x-W/2/z,right:cam.x+W/2/z,top:cam.y-H/2/z,bottom:cam.y+H/2/z}}
 const _das=drawAlienShip;
 drawAlienShip=function(x,y,color,faction,angle,role,id,thrust=.75,scale){
  const sc=scale??(npcRoleScale[role]||1);
  const k=lightOK(x,y);
  // il traffico normale ha già l'ombra nel livello delle ombre; tutte le altre navi la proiettano qui
  if(!inTraffic&&k>=1&&typeof drawShipShadow==='function')try{drawShipShadow(x,y,angle+Math.PI/2,26*sc,30*sc,viewRect())}catch(e){}
  window.__alienHeading=angle;
  const r=_das.apply(this,arguments),heading=window.__alienHeading??angle; // la prua può essere stata corretta dal modulo 23
  if(k>0)try{const sprite=npcSprite(faction,color,role,id),w=26*sc,h=30*sc;overlay(sprite,x,y,heading+Math.PI/2,-w/2,-h/2,w,h,k)}catch(e){}
  return r;
 };
})();
