/* v6.55 · Mappa della galassia in 3D.
   La mappa piatta si disegna come prima, ma su una canvas più grande (C, invisibile);
   una seconda canvas (V) la proietta in prospettiva su un piano inclinato.
   Due dita su/giù = inclinazione, pizzico = zoom, un dito = spostamento.
   I tocchi su V vengono riportati sulla mappa piatta, così tutti i tocchi di prima funzionano. */
(function(){
 const MAXT=65,KW=1.7,KH=2;
 const G=()=>{state.g3d??={tilt:48,last:48};return state.g3d};
 let V=null,vc=null,active=false,W0=1,H0=1,Wc=1,Hc=1,dispatching=false,btn=null,btnShown=null;
 const rad=d=>d*Math.PI/180;
 const tiltOn=()=>state.mode==='galaxy'&&(G().tilt||0)>0.5;
 function cam(){
  const t=rad(Math.min(MAXT,G().tilt)),s=Math.sin(t),c=Math.cos(t),D=1.25*Math.max(H0,W0);
  const vBot=(H0/2)*D/(D*c+(H0/2)*s);
  const v0=Math.max(0,Math.min(0.4*H0*Math.min(1,G().tilt/60),Hc/2-28-vBot));
  return {s,c,D,v0};
 }
 function project(u,v,P){const den=P.D-v*P.s;if(den<P.D*.06)return null;const k=P.D/den;return {x:W0/2+u*k,y:H0/2+v*P.c*k,k}}
 function unproject(xs,ys,P){const Y=ys-H0/2,q=P.D*P.c+Y*P.s;if(q<=1e-3)return null;const v=Y*P.D/q;return {u:(xs-W0/2)*(P.D-v*P.s)/P.D,v}}
 function makeV(){
  V=document.createElement('canvas');V.id='galaxy3d';
  V.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:0;touch-action:none;display:none';
  C.after(V);vc=V.getContext('2d');
  for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])V.addEventListener(t,onV,{passive:false});
  V.addEventListener('wheel',e=>{e.preventDefault();if(e.shiftKey){setTilt(G().tilt+(e.deltaY>0?-4:4));return}fwdWheel(e)},{passive:false});
  V.addEventListener('contextmenu',e=>e.preventDefault());
 }
 function sizes(){
  const r=V.getBoundingClientRect();W0=Math.max(1,r.width||innerWidth);H0=Math.max(1,r.height||innerHeight);
  Wc=Math.round(W0*KW);Hc=Math.round(H0*KH);
  const d=Math.min(devicePixelRatio||1,2);if(V.width!==Math.round(W0*d)||V.height!==Math.round(H0*d)){V.width=Math.round(W0*d);V.height=Math.round(H0*d)}
 }
 function activate(){
  if(!V)makeV();V.style.display='block';sizes();
  const st=C.style;for(const [k,v] of [['inset','auto'],['left','0px'],['top','0px'],['right','auto'],['bottom','auto'],['width',Wc+'px'],['height',Hc+'px'],['opacity','0'],['pointer-events','none']])st.setProperty(k,v,'important');
  active=true;try{resize()}catch(e){}
 }
 function deactivate(){
  if(V)V.style.display='none';
  for(const k of ['inset','left','top','right','bottom','width','height','opacity','pointer-events'])C.style.removeProperty(k);
  active=false;try{resize()}catch(e){}
 }
 addEventListener('resize',()=>{if(active){activate()}});
 /* rimappa i tocchi sulla mappa piatta */
 const _spc=C.setPointerCapture.bind(C);C.setPointerCapture=function(id){if(dispatching)return;try{return _spc(id)}catch(e){}};
 function toFlat(cx,cy){const P=cam(),p=unproject(cx,cy,P);if(!p)return {x:Wc/2,y:-1e5};return {x:Wc/2+p.u,y:Hc/2+P.v0+p.v}}
 function fwd(e){
  const f=toFlat(e.clientX,e.clientY),r=C.getBoundingClientRect();
  const ev=new PointerEvent(e.type,{bubbles:true,cancelable:true,composed:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,button:e.button,buttons:e.buttons,clientX:r.left+f.x,clientY:r.top+f.y});
  dispatching=true;try{C.dispatchEvent(ev)}finally{dispatching=false}
 }
 function fwdWheel(e){const f=toFlat(e.clientX,e.clientY),r=C.getBoundingClientRect();dispatching=true;try{C.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:e.deltaY,deltaX:e.deltaX,clientX:r.left+f.x,clientY:r.top+f.y}))}finally{dispatching=false}}
 /* gesto a due dita: su/giù insieme = inclinazione */
 const T=new Map();let gm=null,g0=null;
 function avg(){const a=[...T.values()];return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}}
 function detect(e){/* true = il gesto è nostro, non inoltrarlo */
  if(e.type==='pointerdown'){T.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});if(T.size===2){gm=null;const a=avg();g0={...a,tilt:G().tilt};[...T.values()].forEach(p=>{p.sx=p.x;p.sy=p.y})}return false}
  const p=T.get(e.pointerId);
  if(e.type==='pointermove'){
   if(!p)return false;p.x=e.clientX;p.y=e.clientY;
   if(T.size!==2||!g0||state.mode!=='galaxy')return false;
   const a=avg(),ps=[...T.values()],d1=ps[0].y-ps[0].sy,d2=ps[1].y-ps[1].sy;
   if(!gm){
    const dd=Math.abs(a.d-g0.d);
    if(Math.abs(d1)>12&&Math.abs(d2)>12&&Math.sign(d1)===Math.sign(d2)&&dd<.6*Math.min(Math.abs(d1),Math.abs(d2))){gm='tilt';g0.y=a.y;g0.tilt=G().tilt}
    else if(dd>22)gm='pinch';
   }
   if(gm==='tilt'){setTilt(g0.tilt+(g0.y-a.y)*.28);return true}
   return false;
  }
  T.delete(e.pointerId);if(T.size<2){gm=null;g0=null}return false;
 }
 function setTilt(t){const g=G();g.tilt=Math.max(0,Math.min(MAXT,t));if(g.tilt>3)g.last=g.tilt;if(g.tilt<=.5)g.tilt=0}
 function onV(e){
  e.preventDefault();
  if(e.type==='pointerdown'){try{V.setPointerCapture(e.pointerId)}catch(_){}}
  if(detect(e)&&e.type==='pointermove')return;
  fwd(e);
 }
 /* mappa piatta: osserva i tocchi veri sulla canvas per riconoscere il gesto */
 for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(t,e=>{
  if(dispatching||e.target!==C)return;
  if(detect(e)&&e.type==='pointermove'){e.stopImmediatePropagation();e.stopPropagation()}
 },{capture:true,passive:true});
 /* cielo stellato */
 const SKY=Array.from({length:260},(_,i)=>({x:rand(i*7+1),y:rand(i*13+5),a:.25+rand(i*3+2)*.6,r:rand(i*11+4)<.1?1.6:1}));
 const glowC=new Map();
 function glow(col){let g=glowC.get(col);if(g)return g;g=document.createElement('canvas');g.width=g.height=64;const x=g.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffffff');r.addColorStop(.18,col);r.addColorStop(.5,col+'55');r.addColorStop(1,col+'00');x.fillStyle=r;x.fillRect(0,0,64,64);glowC.set(col,g);return g}
 function hash(n){return rand(n*97+31)}
 function render(){
  const P=cam(),d=V.width/W0,q=C.width/Wc,c=vc,tk=Math.min(1,G().tilt/MAXT);
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingEnabled=true;
  c.fillStyle='#03050d';c.fillRect(0,0,W0,H0);
  for(const s of SKY){c.fillStyle=`rgba(225,232,255,${s.a})`;c.fillRect(s.x*W0,s.y*H0*.8,s.r,s.r)}
  /* bordo lontano del piano */
  const top=project(0,-(Hc/2+P.v0),P),yTop=top?top.y:0;
  const hg=c.createLinearGradient(0,yTop-60,0,yTop+20);hg.addColorStop(0,'#4a6fb000');hg.addColorStop(1,'#4a6fb033');c.fillStyle=hg;c.fillRect(0,yTop-60,W0,80);
  const step=2;
  for(let ys=Math.max(0,Math.floor(yTop));ys<H0;ys+=step){
   const a=unproject(W0/2,ys,P),b=unproject(W0/2,ys+step,P);if(!a||!b)continue;
   const ty=Hc/2+P.v0+a.v;if(ty<0||ty>Hc-27)continue;
   const k=P.D/(P.D-a.v*P.s);
   let tx0=Wc/2-(W0/2)/k,tx1=Wc/2+(W0/2)/k;const cx0=Math.max(0,tx0),cx1=Math.min(Wc,tx1);if(cx1<=cx0)continue;
   const dx0=W0/2+(cx0-Wc/2)*k,dx1=W0/2+(cx1-Wc/2)*k,sh=Math.max(1/q,Math.min(Hc-27-ty,b.v-a.v));
   c.drawImage(C,cx0*q,ty*q,(cx1-cx0)*q,sh*q,dx0,ys,dx1-dx0,step+.6);
  }
  /* nebbia della distanza */
  const fg=c.createLinearGradient(0,yTop,0,H0*.62);fg.addColorStop(0,`rgba(3,5,13,${.85*tk})`);fg.addColorStop(1,'rgba(3,5,13,0)');c.fillStyle=fg;c.fillRect(0,yTop,W0,H0*.62-yTop);
  /* stelle in rilievo: un bagliore sopra il piano con lo stelo */
  try{
   const z=state.galaxyZoom,lift=Math.sin(rad(G().tilt));
   c.globalCompositeOperation='screen';
   for(const s of systems){
    if(!(systemKnown(s.id)||s.id===state.system))continue;
    const u=(s.x-state.galaxyX)*z,v=(s.y-state.galaxyY)*z-P.v0;
    if(Math.abs(u)>Wc/2||v<-(Hc/2+P.v0)||v>Hc/2-P.v0-27)continue;
    const p=project(u,v,P);if(!p||p.x<-30||p.x>W0+30||p.y<yTop-30||p.y>H0+30)continue;
    const here=s.id===state.system,col=isBlackHole(s)?'#8f6bff':(stellarColors[s.star]||stellarColors[0]);
    const h=(6+hash(s.id)*16)*lift*p.k*Math.min(1.6,.6+z*3),r=(here?9:5)*p.k*(.55+tk*.6)*Math.min(1.4,.5+z*4);
    c.globalAlpha=.35*tk;c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x,p.y-h);c.stroke();
    c.globalAlpha=.9*tk;c.drawImage(glow(col),p.x-r,p.y-h-r,r*2,r*2);
    if(here){c.globalAlpha=.25*tk;const bg=c.createLinearGradient(0,p.y-80*p.k,0,p.y);bg.addColorStop(0,'#9fe8ff00');bg.addColorStop(1,'#9fe8ff');c.fillStyle=bg;c.fillRect(p.x-1.5,p.y-80*p.k,3,80*p.k)}
   }
  }catch(e){}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  /* barra in basso della mappa piatta, riportata sullo schermo */
  const bw=Math.min(Wc,Math.round(W0*.6));
  c.drawImage(C,0,(Hc-26)*q,bw*q,26*q,0,H0-26,bw,26);
  const rw=Math.min(Wc,Math.round(W0*.42));
  c.drawImage(C,(Wc-rw)*q,(Hc-26)*q,rw*q,26*q,W0-rw,H0-26,rw,26);
 }
 /* pulsante 3D/2D */
 function makeBtn(){
  btn=document.createElement('button');btn.id='g3dBtn';btn.type='button';
  btn.style.cssText='position:fixed;right:calc(8px + var(--safe-right,0px));top:160px;z-index:3;background:#14283c;border-color:#517b94;min-height:32px;display:none';
  btn.onclick=()=>{const g=G();if(g.tilt>0.5){g.last=g.tilt;g.tilt=0}else g.tilt=g.last||48;btn.textContent=g.tilt>0.5?'🗺️ 2D':'🧭 3D'};
  document.body.appendChild(btn);
 }
 function hint(){state.hintSeen??={};if(state.hintSeen.g3d)return;state.hintSeen.g3d=1;try{toast('🧭 Mappa in 3D: due dita su o giù inclinano il piano, pizzica per lo zoom')}catch(e){}}
 const _draw=draw;
 draw=function(){
  const gal=state.mode==='galaxy';
  if(!btn)makeBtn();
  if(btnShown!==gal){btnShown=gal;btn.style.display=gal?'block':'none';if(gal)hint()}
  if(gal)btn.textContent=(G().tilt>0.5)?'🗺️ 2D':'🧭 3D';
  if(!tiltOn()){if(active)deactivate();return _draw.apply(this,arguments)}
  if(!active)activate();
  const r=_draw.apply(this,arguments);
  try{render()}catch(e){}
  return r;
 };
 /* «Centra nave» mette la nave al centro dello schermo anche in 3D */
 const mc=document.getElementById('mapCenter');if(mc){const _oc=mc.onclick;mc.onclick=function(){_oc&&_oc.apply(this,arguments);if(active&&state.mode==='galaxy'){state.galaxyY-=cam().v0/state.galaxyZoom}}}
 window.__g3d={tilt:t=>{if(t!=null)setTilt(t);return G().tilt},toFlat,project:(u,v)=>project(u,v,cam()),get active(){return active}};
})();
