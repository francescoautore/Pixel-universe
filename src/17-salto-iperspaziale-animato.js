
/* Pixel Universe · salto iperspaziale animato (1,5 s) a ogni salto tra sistemi e tra galassie. */
(function(){
'use strict';
const DUR=1500;
const cv=document.createElement('canvas');cv.id='warpFx';document.body.appendChild(cv);
const css=document.createElement('style');
css.textContent='#warpFx{position:fixed;inset:0;width:100vw;height:100vh;z-index:55;pointer-events:none;display:none}#warpFx.on{display:block}';
document.head.appendChild(css);
let run=null;
function galaxyName(id){if(galaxyOfSystem(id)===galaxyOfSystem(run0))return systems[id]?.name||'sistema';const gi=galaxyOfSystem(id);return gi===-1?'Via Lattea':(GX[gi]?.name||'galassia lontana')}
let run0=0;
function start(fromId,toId){run0=fromId;
 const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);
 const n=260,stars=Array.from({length:n},(_,i)=>({a:Math.random()*Math.PI*2,r:Math.random()*.12+.01,s:.6+Math.random()*1.6,h:Math.random()<.25?200+Math.random()*60:Math.random()<.5?40:280}));
 const dark=galaxyOfSystem(toId)===2;
 run={t0:performance.now(),stars,d,label:'Salto iperspaziale → '+galaxyName(toId),dark};
 cv.classList.add('on');
 requestAnimationFrame(frame);
}
function frame(t){
 if(!run)return;
 const k=Math.min(1,(t-run.t0)/DUR),c=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H/2,R=Math.hypot(W,H)/2;
 c.setTransform(1,0,0,1,0,0);
 // fasi: 0-0.2 carica, 0.2-0.8 tunnel, 0.8-1 uscita con lampo
 const charge=Math.min(1,k/.2),tunnel=k<.2?0:k>.8?1:(k-.2)/.6,exit=k<.8?0:(k-.8)/.2;
 const fade=k<.08?k/.08:k>.9?1-(k-.9)/.1:1;
 c.globalCompositeOperation='source-over';
 c.fillStyle=`rgba(2,4,14,${.55*fade+.35*tunnel*(1-exit)})`;c.fillRect(0,0,W,H);
 c.globalCompositeOperation='lighter';
 // anello di carica intorno alla nave
 if(k<.3){const rr=40*run.d*(1+charge*2);c.strokeStyle=`rgba(140,220,255,${.9*(1-charge*.6)})`;c.lineWidth=3*run.d;c.beginPath();c.arc(cx,cy,rr,0,Math.PI*2);c.stroke()}
 // scie delle stelle
 const speed=Math.pow(tunnel,1.6);
 for(const s of run.stars){
  const r0=(s.r+speed*s.s*.9)*R,len=R*(.02+speed*.55*s.s)*(1-exit*.7);
  const x0=cx+Math.cos(s.a)*r0,y0=cy+Math.sin(s.a)*r0,x1=cx+Math.cos(s.a)*(r0+len),y1=cy+Math.sin(s.a)*(r0+len);
  const g=c.createLinearGradient(x0,y0,x1,y1);
  const col=run.dark&&s.h>250?'190,160,255':s.h>180&&s.h<270?'150,210,255':s.h===40?'255,230,180':'235,240,255';
  g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${.9*fade})`);
  c.strokeStyle=g;c.lineWidth=(1+speed*2.2)*run.d;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
 }
 // bagliore del tunnel
 if(tunnel>0){const g=c.createRadialGradient(cx,cy,0,cx,cy,R*.6);g.addColorStop(0,`rgba(200,230,255,${.35*tunnel*(1-exit)})`);g.addColorStop(.3,`rgba(90,120,255,${.15*tunnel})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 // lampo di uscita
 if(exit>0){c.fillStyle=`rgba(255,255,255,${Math.sin(exit*Math.PI)*.85})`;c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='source-over';
 c.font=`bold ${13*run.d}px monospace`;c.textAlign='center';c.fillStyle=`rgba(220,240,255,${fade})`;c.fillText(run.label,cx,cy+80*run.d);
 if(k<1)requestAnimationFrame(frame);else{run=null;cv.classList.remove('on');c.clearRect(0,0,W,H)}
}
window.playWarp=start;
const _jump=jump;
jump=function(id,cost){
 const from=state.system,ga=galaxyOfSystem(from);
 const r=_jump(id,cost);
 try{if(state.system!==from)start(from,state.system)}catch(e){console.error('warp',e)}
 return r;
};

/* ── Missione «nave interstellare»: cantiere semplificato e comando automatico ── */
const inJumpStep=()=>{try{return novelActive()&&novel().phase==='play'&&novelChapters[novel().ch]?.steps[novel().step]?.type==='jumpShip'}catch(e){return false}};
const missionType=()=>modelIndex('Esplorazione',0);
const _yard=shipyard;
shipyard=function(...a){
 if(!inJumpStep())return _yard(...a);
 const t=missionType(),m=shipTypes[t],price=shipBuildPrice(t),ok=state.credits>=price;
 openMenu('shipyard',()=>shipyard(),'<h2>🚀 Cantiere navale · missione</h2><p>Per questa missione il cantiere prepara una sola nave: il <b>'+m.name+'</b>, la nave interstellare più economica. Appena è pronta ne prendi il comando automaticamente.</p>'+
  shipyardQueueHtml()+'<div class="line ship-model"><span><b>'+m.name+'</b><small>'+fleetCredits(price)+' · Motore a salto · Velocità '+m.speed+' · Stiva '+Math.floor(m.capacity*cargoCapacityFactor(m.family))+'</small>'+(ok?'':'<small>Servono '+fleetCredits(price)+': estrai minerali e vendili al mercato del sistema.</small>')+'</span>'+
  (ok?btn('Costruisci',()=>{buyShip(t,1);shipyard()}):'<button disabled>Crediti insufficienti</button>')+'</div>'+
  '<p class="muted">Il catalogo completo torna disponibile appena la missione è completata.</p>');
};
const _addShip=addFleetShip;
addFleetShip=function(type){
 const ship=_addShip(type);
 try{if(inJumpStep()&&shipCanJump(ship)&&!shipTypes[type]?.starter){
  setTimeout(()=>{const i=state.ships.indexOf(ship);if(i>0){ship.role='Scorta';switchShip(i);close();toast('🚀 Sei al comando del '+ship.name+': il motore a salto è pronto');updateUI()}},50);
 }}catch(e){}
 return ship;
};
})();
