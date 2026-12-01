
/* Pixel Universe · le navi puntano sempre la prua nella direzione di marcia (propulsori dietro). */
(function(){
'use strict';
const memo=new Map();
function steer(key,x,y,fallback){
 // fallback: angolo di marcia (0 = verso destra). Restituisce l'angolo di marcia stimato dal movimento reale.
 let m=memo.get(key);
 const now=performance.now();
 if(!m||now-m.t>1500){m={x,y,a:fallback,t:now};memo.set(key,m);return fallback}
 const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);
 m.t=now;
 if(d>40){m.x=x;m.y=y;m.a=fallback;return fallback}       // salto (cambio di vista o di sistema)
 if(d>.06){
  const target=Math.atan2(dy,dx);
  let diff=target-m.a;diff=Math.atan2(Math.sin(diff),Math.cos(diff));
  m.a+=diff*Math.min(1,.18+d*.05);m.x=x;m.y=y;
 }
 return m.a;
}
if(typeof drawSystemShip==='function'){
 const _draw=drawSystemShip;
 drawSystemShip=function(contact){
  if(!contact||contact.i===0)return _draw(contact);          // l'ammiraglia usa già la rotta del pilota
  const heading=steer('own:'+contact.i+':'+state.system,contact.x,contact.y,(contact.angle||0)-Math.PI/2);
  return _draw({...contact,angle:heading+Math.PI/2});
 };
}
if(typeof drawAlienShip==='function'){
 const _alien=drawAlienShip;
 drawAlienShip=function(x,y,color,faction,angle,role,id,...rest){
  const heading=id==null?angle:steer('npc:'+id+':'+state.system+':'+state.mode,x,y,angle);
  window.__alienHeading=heading;
  return _alien(x,y,color,faction,heading,role,id,...rest);
 };
}
setInterval(()=>{const t=performance.now();for(const [k,m] of memo)if(t-m.t>5000)memo.delete(k)},5000);
})();
