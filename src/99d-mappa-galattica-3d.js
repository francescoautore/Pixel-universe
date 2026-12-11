/* v6.55-6.56 · Mappe in 3D (galassia e sistema stellare).
   La mappa piatta si disegna come prima, ma su una canvas più grande (C, invisibile);
   una seconda canvas (V) la proietta in prospettiva su un piano inclinato.
   Galassia: due dita su/giù = inclinazione, pizzico = zoom, un dito = spostamento.
   Sistema: in più due dita che ruotano = rotazione della visuale; toccando il joystick la
   telecamera si mette dietro la nave nel senso di marcia (si può comunque cambiare con le dita).
   Nel sistema la rotazione si ottiene disegnando la mappa in un riquadro logico S×S ruotato:
   ctx.setTransform viene composto con la matrice di base durante il disegno.
   I tocchi su V vengono riportati sulla mappa piatta, così tutti i tocchi di prima funzionano. */
(function(){
 const MAXT=65,KW=1.7,KH=2,CHASE_T=55;
 const G=()=>{state.g3d??={tilt:48,last:48};return state.g3d};
 const SG=()=>{state.g3dSys??={tilt:0,yaw:0,last:CHASE_T,off:false,off2:0};return state.g3dSys};
 const cur=()=>state.mode==='galaxy'?G():SG();
 let V=null,vc=null,amode=null,W0=1,H0=1,Wc=1,Hc=1,dispatching=false,btn=null,btnMode=null;
 let S=1,Mcss=null,Minv=null,Mdev=null,chase=false,tiltGoal=null,lastT=performance.now();
 const rad=d=>d*Math.PI/180;
 const angN=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
 const want=()=>{
  if(!(window.__opt?window.__opt('map3d'):true))return null;
  if(state.mode==='galaxy')return (G().tilt||0)>0.5?'galaxy':null;
  if(state.mode!=='system')return null;
  const g=SG();return (g.tilt>0.5||Math.abs(angN(g.yaw||0))>.004)?'system':null;
 };
 function cam(){
  const g=cur(),t=rad(Math.min(MAXT,g.tilt||0)),s=Math.sin(t),c=Math.cos(t),D=1.25*Math.max(H0,W0);
  const vBot=(H0/2)*D/(D*c+(H0/2)*s);
  const v0=Math.max(0,Math.min(0.4*H0*Math.min(1,(g.tilt||0)/60),Hc/2-28-vBot));
  return {s,c,D,v0};
 }
 function project(u,v,P){const den=P.D-v*P.s;if(den<P.D*.06)return null;const k=P.D/den;return {x:W0/2+u*k,y:H0/2+v*P.c*k,k}}
 function unproject(xs,ys,P){const Y=ys-H0/2,q=P.D*P.c+Y*P.s;if(q<=1e-3)return null;const v=Y*P.D/q;return {u:(xs-W0/2)*(P.D-v*P.s)/P.D,v}}
 function makeV(){
  V=document.createElement('canvas');V.id='galaxy3d';
  V.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100dvh;z-index:0;touch-action:none;display:none';
  C.after(V);vc=V.getContext('2d');
  for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])V.addEventListener(t,onV,{passive:false});
  V.addEventListener('wheel',e=>{e.preventDefault();if(e.shiftKey){setTilt(cur().tilt+(e.deltaY>0?-4:4));return}if(e.altKey){setYaw((cur().yaw||0)+(e.deltaY>0?-.08:.08));return}fwdWheel(e)},{passive:false});
  V.addEventListener('contextmenu',e=>e.preventDefault());
 }
 function sizes(){
  const r=V.getBoundingClientRect();W0=Math.max(1,r.width||innerWidth);H0=Math.max(1,r.height||innerHeight);
  Wc=Math.round(W0*KW);Hc=Math.round(H0*KH);
  const d=Math.min(devicePixelRatio||1,2);if(V.width!==Math.round(W0*d)||V.height!==Math.round(H0*d)){V.width=Math.round(W0*d);V.height=Math.round(H0*d)}
 }
 function activate(m){
  if(!V)makeV();V.style.display='block';sizes();
  const st=C.style;for(const [k,v] of [['inset','auto'],['left','0px'],['top','0px'],['right','auto'],['bottom','auto'],['width',Wc+'px'],['height',Hc+'px'],['min-height','0px'],['opacity','0'],['pointer-events','none']])st.setProperty(k,v,'important');
  amode=m;window.__galaxyMode=true;/* stessa risoluzione ridotta della galassia: la canvas grande costa meno */
  try{resize()}catch(e){}
 }
 function deactivate(){
  if(V)V.style.display='none';
  for(const k of ['inset','left','top','right','bottom','width','height','min-height','opacity','pointer-events'])C.style.removeProperty(k);
  amode=null;Mdev=null;window.__galaxyMode=state.mode==='galaxy';try{resize()}catch(e){}
 }
 addEventListener('resize',()=>{if(amode)activate(amode)});
 /* matrice del sistema: la nave (centro logico) sta un po' sotto il centro dello schermo */
 function sysFrame(){
  const g=SG(),P=cam(),tk=Math.min(1,(g.tilt||0)/45),Ys=.22*H0*tk;
  const vShip=Ys*P.D/(P.D*P.c+Ys*P.s),shift=P.v0+vShip;
  S=Math.ceil(2*Math.hypot(Wc/2,Hc/2+Math.abs(shift)))+4;
  Mcss=new DOMMatrix().translate(Wc/2,Hc/2+shift).rotate(-(g.yaw||0)*180/Math.PI).translate(-S/2,-S/2);
  Minv=Mcss.inverse();
  const d=C.width/Wc;Mdev=new DOMMatrix().scale(d,d).multiply(Mcss).scale(1/d,1/d);
  return P;
 }
 /* setTransform composto con la matrice di base mentre si disegna il sistema in 3D */
 const _st=ctx.setTransform.bind(ctx);
 ctx.setTransform=function(a,b,c,d,e,f){
  if(!Mdev)return _st.apply(ctx,arguments);
  const m=(a&&typeof a==='object')?DOMMatrix.fromMatrix(a):new DOMMatrix([a,b,c,d,e,f]);
  return _st(Mdev.multiply(m));
 };
 if(ctx.resetTransform){ctx.resetTransform=function(){return ctx.setTransform(1,0,0,1,0,0)}}

 /* pianeti e stella in piedi: nel disegno 3D del sistema i loro sprite vengono allungati in verticale
    quanto la prospettiva li schiaccerebbe, così restano tondi invece di sembrare dischi sdraiati */
 const ROUND=new WeakSet();let sysP=null;
 for(const fn of ['planetSprite','solarSprite','solarBloom']){try{const f=window[fn];if(typeof f!=='function')continue;
  const w=function(){const r=f.apply(this,arguments);try{if(r&&typeof r==='object')ROUND.add(r)}catch(e){}return r};
  if(fn==='planetSprite')planetSprite=w;else if(fn==='solarSprite')solarSprite=w;else solarBloom=w}catch(e){}}
 const _di=ctx.drawImage;
 ctx.drawImage=function(img){
  if(!Mdev||!sysP||!ROUND.has(img))return _di.apply(ctx,arguments);
  const a=arguments,n=a.length;let dx,dy,dw,dh;
  if(n>=9){dx=a[5];dy=a[6];dw=a[7];dh=a[8]}else if(n>=5){dx=a[1];dy=a[2];dw=a[3];dh=a[4]}else{dx=a[1];dy=a[2];dw=img.width;dh=img.height}
  const m=ctx.getTransform(),pt=m.transformPoint(new DOMPoint(dx+dw/2,dy+dh/2)),q=C.width/Wc,P=sysP;
  const v=pt.y/q-(Hc/2+P.v0),den=P.D-v*P.s;if(den<=P.D*.06)return _di.apply(ctx,arguments);
  const f=Math.min(3,1/Math.max(.2,P.c*P.D/den));
  _st(new DOMMatrix().translate(pt.x,pt.y).scale(1,f).translate(-pt.x,-pt.y).multiply(m));
  try{return _di.apply(ctx,arguments)}finally{_st(m)}
 };
 /* rimappa i tocchi sulla mappa piatta */
 const _spc=C.setPointerCapture.bind(C);C.setPointerCapture=function(id){if(dispatching)return;try{return _spc(id)}catch(e){}};
 function toFlat(cx,cy){
  const sys=amode==='system',P=sys?sysFrame():cam(),p=unproject(cx,cy,P);
  if(sys)Mdev=null;
  let x=p?Wc/2+p.u:Wc/2,y=p?Hc/2+P.v0+p.v:-1e5;
  if(sys&&Minv){const q=Minv.transformPoint(new DOMPoint(x,y));x=q.x;y=q.y;W=S;H=S}
  return {x,y};
 }
 function fwd(e){
  const f=toFlat(e.clientX,e.clientY),r=C.getBoundingClientRect();
  const ev=new PointerEvent(e.type,{bubbles:true,cancelable:true,composed:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,button:e.button,buttons:e.buttons,clientX:r.left+f.x,clientY:r.top+f.y});
  dispatching=true;try{C.dispatchEvent(ev)}finally{dispatching=false}
 }
 function fwdWheel(e){const f=toFlat(e.clientX,e.clientY),r=C.getBoundingClientRect();dispatching=true;try{C.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:e.deltaY,deltaX:e.deltaX,clientX:r.left+f.x,clientY:r.top+f.y}))}finally{dispatching=false}}
 /* gesti a due dita: su/giù insieme = inclinazione, rotazione = gira la visuale (solo nel sistema) */
 const T=new Map();let gm=null,g0=null;
 function avg(){const a=[...T.values()];return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),a:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)}}
 function detect(e){/* true = il gesto è nostro, non inoltrarlo */
  if(e.type==='pointerdown'){T.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});if(T.size===2){gm=null;const a=avg();g0={...a,tilt:cur().tilt,yaw:cur().yaw||0};[...T.values()].forEach(p=>{p.sx=p.x;p.sy=p.y})}return false}
  const p=T.get(e.pointerId);
  if(e.type==='pointermove'){
   if(!p)return false;p.x=e.clientX;p.y=e.clientY;
   if(T.size!==2||!g0||(state.mode!=='galaxy'&&state.mode!=='system'))return false;
   const a=avg(),ps=[...T.values()],d1=ps[0].y-ps[0].sy,d2=ps[1].y-ps[1].sy,da=angN(a.a-g0.a);
   if(!gm){
    const dd=Math.abs(a.d-g0.d);
    if(state.mode==='system'&&Math.abs(da)>.17&&dd<a.d*.25){gm='rot';g0.a=a.a;g0.yaw=cur().yaw||0}
    else if(Math.abs(d1)>12&&Math.abs(d2)>12&&Math.sign(d1)===Math.sign(d2)&&dd<.6*Math.min(Math.abs(d1),Math.abs(d2))){gm='tilt';g0.y=a.y;g0.tilt=cur().tilt}
    else if(dd>22)gm='pinch';
   }
   if(gm==='tilt'){tiltGoal=null;setTilt(g0.tilt+(g0.y-a.y)*.28);return true}
   if(gm==='rot'){const g=SG(),ny=angN(g0.yaw-angN(a.a-g0.a));if(chase)g.off2=angN((g.off2||0)+angN(ny-(g.yaw||0)));setYaw(ny);return true}
   return false;
  }
  T.delete(e.pointerId);if(T.size<2){gm=null;g0=null}return false;
 }
 function setTilt(t){const g=cur();g.tilt=Math.max(0,Math.min(MAXT,t));if(g.tilt>3)g.last=g.tilt;if(g.tilt<=.5)g.tilt=0;if(state.mode==='system'&&g.tilt>.5)g.off=false}
 function setYaw(y){if(state.mode!=='system')return;SG().yaw=angN(y);SG().off=false}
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
 /* joystick: nel sistema ruotato la spinta segue la visuale; toccarlo porta la telecamera dietro la nave */
 const RAW=window.__padJoy;
 if(RAW){
  const rot=()=>amode==='system'?(SG().yaw||0):0;
  window.__padJoy={get x(){const a=rot();return RAW.x*Math.cos(a)-RAW.y*Math.sin(a)},get y(){const a=rot();return RAW.x*Math.sin(a)+RAW.y*Math.cos(a)},raw:RAW};
  const pad=document.getElementById('pad');
  if(pad)pad.addEventListener('pointerdown',()=>{
   if(state.mode!=='system'||SG().off||!(window.__opt?window.__opt('chase'):true)||!(window.__opt?window.__opt('map3d'):true))return;
   const g=SG(),was=!!want();
   chase=true;g.off2=0;tiltGoal=Math.max(g.tilt||0,CHASE_T);
   try{resetSystemCamera()}catch(_){}
   /* prima volta: la visuale parte già allineata alla prua */
   if(!was){g.yaw=angN((state.heading||0)+1e-3);g.tilt=Math.max(g.tilt,1)}
  },true);
 }
 function chaseStep(){
  const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;
  if(state.mode!=='system')return;
  const g=SG();
  if(tiltGoal!=null){g.tilt+=(tiltGoal-g.tilt)*Math.min(1,dt*4);if(Math.abs(tiltGoal-g.tilt)<.3){g.tilt=tiltGoal;tiltGoal=null}}
  const joy=RAW&&(RAW.x||RAW.y);
  if(chase&&joy&&!g.off){
   /* sterzo: la visuale gira verso la prua; la spinta di lato fa curvare la nave */
   const diff=angN((state.heading||0)+(g.off2||0)-(g.yaw||0));
   g.yaw=angN((g.yaw||0)+Math.sin(diff)*1.7*dt+(Math.abs(diff)<1.2?diff*.8*dt:0));
  }
 }
 /* cielo stellato */
 const SKY=Array.from({length:260},(_,i)=>({x:rand(i*7+1),y:rand(i*13+5),a:.25+rand(i*3+2)*.6,r:rand(i*11+4)<.1?1.6:1}));
 const glowC=new Map();
 function glow(col){let g=glowC.get(col);if(g)return g;g=document.createElement('canvas');g.width=g.height=64;const x=g.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffffff');r.addColorStop(.18,col);r.addColorStop(.5,col+'55');r.addColorStop(1,col+'00');x.fillStyle=r;x.fillRect(0,0,64,64);glowC.set(col,g);return g}
 function hash(n){return rand(n*97+31)}
 function render(P){
  const g=cur(),d=V.width/W0,q=C.width/Wc,c=vc,tk=Math.min(1,(g.tilt||0)/MAXT),gal=amode==='galaxy',cut=gal?27:0;
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingEnabled=true;
  c.fillStyle='#03050d';c.fillRect(0,0,W0,H0);
  for(const s of SKY){c.fillStyle=`rgba(225,232,255,${s.a})`;c.fillRect(s.x*W0,s.y*H0*.8,s.r,s.r)}
  const top=project(0,-(Hc/2+P.v0),P),yTop=top?Math.max(0,top.y):0;
  if(tk>0){const hg=c.createLinearGradient(0,yTop-60,0,yTop+20);hg.addColorStop(0,'#4a6fb000');hg.addColorStop(1,'#4a6fb033');c.fillStyle=hg;c.fillRect(0,yTop-60,W0,80)}
  if(tk<=0){c.drawImage(C,(Wc/2-W0/2)*q,(Hc/2+P.v0-H0/2)*q,W0*q,H0*q,0,0,W0,H0)}
  else for(let ys=Math.floor(yTop);ys<H0;ys+=2){
   const a=unproject(W0/2,ys,P),b=unproject(W0/2,ys+2,P);if(!a||!b)continue;
   const ty=Hc/2+P.v0+a.v;if(ty<0||ty>Hc-cut)continue;
   const k=P.D/(P.D-a.v*P.s);
   const tx0=Wc/2-(W0/2)/k,tx1=Wc/2+(W0/2)/k,cx0=Math.max(0,tx0),cx1=Math.min(Wc,tx1);if(cx1<=cx0)continue;
   const dx0=W0/2+(cx0-Wc/2)*k,dx1=W0/2+(cx1-Wc/2)*k,sh=Math.max(1/q,Math.min(Hc-cut-ty,b.v-a.v));
   c.drawImage(C,cx0*q,ty*q,(cx1-cx0)*q,sh*q,dx0,ys,dx1-dx0,2.6);
  }
  if(!gal&&tk>0){c.globalAlpha=.55*tk;for(const s of SKY){if(s.y*H0*.8>yTop+40)c.fillStyle='#dfe6ff',c.fillRect(s.x*W0,s.y*H0*.8+(1-s.a)*H0*.2,s.r,s.r)}c.globalAlpha=1}
  if(tk>0){const fg=c.createLinearGradient(0,yTop,0,H0*.62);fg.addColorStop(0,`rgba(3,5,13,${.85*tk})`);fg.addColorStop(1,'rgba(3,5,13,0)');c.fillStyle=fg;c.fillRect(0,yTop,W0,Math.max(0,H0*.62-yTop))}
  if(gal){
   /* stelle in rilievo: un bagliore sopra il piano con lo stelo */
   try{
    const z=state.galaxyZoom,lift=Math.sin(rad(g.tilt));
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
  }else{
   /* bussola: dov'è il nord della mappa */
   const y=SG().yaw||0;if(Math.abs(angN(y))>.02){c.save();c.translate(W0-26,H0*.5);c.globalAlpha=.75;c.fillStyle='#0a1426cc';c.beginPath();c.arc(0,0,15,0,7);c.fill();c.rotate(-y);c.fillStyle='#ff7a6a';c.beginPath();c.moveTo(0,-11);c.lineTo(4,0);c.lineTo(-4,0);c.fill();c.fillStyle='#cfe0ff';c.beginPath();c.moveTo(0,11);c.lineTo(4,0);c.lineTo(-4,0);c.fill();c.restore()}
  }
 }
 /* pulsante 3D/2D */
 function makeBtn(){
  btn=document.createElement('button');btn.id='g3dBtn';btn.type='button';
  btn.style.cssText='position:fixed;right:calc(8px + var(--safe-right,0px));top:160px;z-index:3;background:#14283c;border-color:#517b94;min-height:32px;display:none';
  btn.onclick=()=>{
   if(state.mode==='galaxy'){const g=G();if(g.tilt>0.5){g.last=g.tilt;g.tilt=0}else g.tilt=g.last||48}
   else{const g=SG();if(want()){if(g.tilt>3)g.last=g.tilt;g.tilt=0;g.yaw=0;g.off=true;chase=false;tiltGoal=null}else{g.off=false;tiltGoal=g.last||CHASE_T;g.tilt=Math.max(g.tilt,1)}}
   label();
  };
  document.body.appendChild(btn);
 }
 function label(){if(btn){const t=want()?'🗺️ 2D':'🧭 3D';if(btn.textContent!==t)btn.textContent=t}}
 function hint(m){state.hintSeen??={};const k=m==='galaxy'?'g3d':'g3dSys';if(state.hintSeen[k])return;state.hintSeen[k]=1;
  try{toast(m==='galaxy'?'🧭 Mappa in 3D: due dita su o giù inclinano il piano, pizzica per lo zoom':'🧭 Tocca il joystick: la telecamera va dietro la nave · due dita su/giù inclinano, due dita che girano ruotano la visuale')}catch(e){}}
 const _draw=draw;
 draw=function(){
  const m0=state.mode==='galaxy'||state.mode==='system'?state.mode:null;
  if(!btn)makeBtn();
  if(btnMode!==m0){btnMode=m0;btn.style.display=m0?'block':'none';if(m0)hint(m0);if(m0!=='system')chase=false}
  chaseStep();
  const m=want();label();
  if(!m){if(amode)deactivate();return _draw.apply(this,arguments)}
  if(amode!==m){if(amode)deactivate();activate(m)}
  if(m==='galaxy'){const r=_draw.apply(this,arguments);try{render(cam())}catch(e){}return r}
  /* sistema: riquadro logico ruotato */
  const P=sysFrame();sysP=P;W=S;H=S;
  _st(1,0,0,1,0,0);ctx.clearRect(0,0,C.width,C.height);ctx.fillStyle='#151629';ctx.fillRect(0,0,C.width,C.height);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  let r;try{r=_draw.apply(this,arguments)}finally{Mdev=null;sysP=null;_st(dpr,0,0,dpr,0,0)}
  try{render(P)}catch(e){}
  return r;
 };
 /* «Centra nave» mette la nave al centro dello schermo anche in 3D */
 const mc=document.getElementById('mapCenter');if(mc){const _oc=mc.onclick;mc.onclick=function(){_oc&&_oc.apply(this,arguments);if(amode==='galaxy'&&state.mode==='galaxy'){state.galaxyY-=cam().v0/state.galaxyZoom}}}
 window.__g3d={tilt:t=>{if(t!=null)setTilt(t);return cur().tilt},yaw:y=>{if(y!=null)setYaw(y);return SG().yaw},toFlat,
  toScreen:(lx,ly)=>{const sys=amode==='system',P=sys?sysFrame():cam();if(sys)Mdev=null;let x=lx,y=ly;if(sys){const q=Mcss.transformPoint(new DOMPoint(lx,ly));x=q.x;y=q.y}return project(x-Wc/2,y-Hc/2-P.v0,P)},
  project:(u,v)=>project(u,v,cam()),get active(){return amode},get chase(){return chase}};
})();
