/* v6.50 · Passeggiate extraveicolari sulle carcasse e cingimondi che cadono.
   1) Le carcasse di leviatano non sono più un labirinto: esci dalla nave in tuta, legato a un cavo, e ti muovi attorno allo scheletro
      (spina, costole, cranio) con lo zaino a reazione: ossigeno, frammenti d'osso alla deriva, tesori lungo le ossa e il cuore nel cranio.
      Sostituisce __derelicts.startCustom per le carcasse (id «carc_…» o nome con «carcassa», anche quella della Storia 5) e manda lo
      stesso evento 'pu-derelict-open' quando prendi il cuore. API window.__eva.
   2) Un cingimondo che cinge un pianeta si può combattere (tocco → scheda); se lo batti precipita sul pianeta: strage, distruzione,
      e la sua carcassa resta sul pianeta. API window.__ringFall. */
(function(){
 const TAU=Math.PI*2,day=()=>Math.floor(state.day||0),fmt=n=>Math.round(n).toLocaleString('it-IT');
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rnd=s=>{let x=hs(s)||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)%100000)/100000}};
 const rgba=(h,a)=>{const n=parseInt(String(h).slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'};
 const LD=()=>window.__levDraw;
 const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 /* ═══════════ 1 · PASSEGGIATA EXTRAVEICOLARE ═══════════ */
 const LOGS=['«Giorno 3 sulla carcassa. Il cavo regge. Le costole cantano quando ci passa il vento solare. Non ne parlerò al capitano.»',
  '«Abbiamo preso l’ambra e siamo scappati. Qualcosa, dentro il cranio, ci ha seguiti con gli occhi che non aveva più.»',
  '«Se trovi questo diario: non toccare il cuore finché non hai l’ossigeno pieno. Fidati di uno che non l’ha fatto.»',
  '«Mio padre diceva che le carcasse sono le uniche chiese che abbiamo. Ci entro col casco in mano, per rispetto.»',
  '«Ho legato il mio nome a una costola. Se un giorno qualcuno lo legge, vuol dire che sono tornato a casa. O no.»'];
 let E=null;
 function speciesOf(d){const L=LD();if(!L)return null;const nm=String(d.name||'').toLowerCase();let sp=L.LEV.find(s=>nm.includes(s.n.toLowerCase()))||L.LEV.find(s=>nm.includes(s.k));return sp||L.SP.balena}
 function build(d){const R=rnd((d.seed||7)*31+7),sp=speciesOf(d),far=!!(sp&&sp.far),L=34+R()*40+(sp&&sp.max>400?20:0);
  // scheletro: la testa in (0,0), la spina verso -x; costole a coppie; il cranio aperto davanti
  const bones=[],ribs=[];const spine=[];for(let i=0;i<=24;i++){const u=i/24;spine.push([-u*L,Math.sin(u*5+R()*.3)*L*.04])}
  for(let i=1;i<spine.length-1;i++)bones.push([spine[i-1],spine[i],1.1-.5*i/24]);
  const nR=9+Math.floor(R()*4);for(let k=0;k<nR;k++){const u=.12+k/nR*.7,i=Math.round(u*24),[x0,y0]=spine[i],len=L*.32*Math.sin(Math.PI*Math.min(1,u*1.15+.05))*(1-u*.35)*(.85+R()*.3);
   for(const sd of [1,-1]){if(R()<.12)continue;// costola mancante: un varco per entrare
    const pts=[];for(let j=0;j<=8;j++){const v=j/8,bx=x0-v*len*.35-Math.sin(v*1.6)*len*.12,by=y0+sd*Math.sin(v*1.45)*len;pts.push([bx,by])}ribs.push({pts,sd,broken:R()<.25});for(let j=1;j<pts.length;j++)bones.push([pts[j-1],pts[j],.55])}}
  const skull=[[6,0],[-2,-L*.13],[-7,-L*.1],[-8,0],[-7,L*.1],[-2,L*.13]];for(let i=0;i<skull.length;i++)bones.push([skull[i],skull[(i+1)%skull.length],1.4]);
  // tesori lungo le ossa e il cuore nel cranio
  const items=[],kinds=['ambra','ghiandola','reliquia','diario','dente','ambra','ghiandola'];const nI=4+Math.floor(R()*2);
  for(let k=0;k<nI;k++){const rb=ribs[Math.floor(R()*ribs.length)]||{pts:[[-L*.5,0]]},p=rb.pts[Math.floor(R()*rb.pts.length)];items.push({x:p[0]+(R()-.5)*2,y:p[1]+(R()-.5)*2,k:kinds[k%kinds.length],got:false})}
  items.push({x:-3.2,y:0,k:'cuore',got:false});
  const shards=[];for(let k=0;k<7;k++)shards.push({x:-R()*L,y:(R()-.5)*L*.9,vx:(R()-.5)*.8,vy:(R()-.5)*.8,r:.5+R()*1.1,a:R()*TAU,w:(R()-.5)*.6});
  const stars=[];for(let k=0;k<160;k++)stars.push({x:R(),y:R(),z:.2+R()*.8});
  const ship={x:-L*.5,y:-L*.62-10};
  return {d,sp,far,L,spine,ribs,bones,skull,items,shards,stars,ship,glow:(sp&&sp.glow)||'#7fe9ff'}}
 function start(d,cb){if(E)return;const W0=build(d),cv=document.createElement('canvas'),dp=Math.min(2,devicePixelRatio||1);cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:9990;background:#02040a;touch-action:none';
  const hud=document.createElement('div');hud.style.cssText='position:fixed;left:0;right:0;top:calc(10px + env(safe-area-inset-top));z-index:9991;display:flex;gap:8px;justify-content:space-between;align-items:flex-start;padding:0 10px;pointer-events:none;font:12px system-ui,sans-serif;color:#dfefff;text-shadow:0 1px 2px #000';
  hud.innerHTML='<div style="background:rgba(8,14,24,.5);border:1px solid rgba(160,220,255,.35);border-radius:10px;padding:6px 10px;max-width:62%"><b id="evT"></b><div id="evO" style="margin-top:4px;height:7px;border-radius:4px;background:#1a2a36;overflow:hidden"><i style="display:block;height:100%;width:100%;background:#7fe9ff"></i></div><div id="evS" style="margin-top:4px"></div></div><div style="display:flex;flex-direction:column;gap:6px;pointer-events:auto"><button id="evIn">🚀 Rientra</button><button id="evQ">✖ Recupero d’emergenza</button></div>';
  const msg=document.createElement('div');msg.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(30px + env(safe-area-inset-bottom));z-index:9991;text-align:center;font:13px Georgia,serif;color:#ffe9c8;text-shadow:0 1px 3px #000;pointer-events:none;transition:opacity .4s';
  document.body.append(cv,hud,msg);const c=cv.getContext('2d');let w=0,h=0;const fit=()=>{w=innerWidth;h=innerHeight;cv.width=w*dp;cv.height=h*dp;c.setTransform(dp,0,0,dp,0,0)};fit();addEventListener('resize',fit);
  E={W:W0,cv,hud,msg,c,cb,a:{x:W0.ship.x,y:W0.ship.y+3,vx:0,vy:.6,ang:Math.PI/2,ox:120,grip:0},o2:1,t:0,last:performance.now(),inp:{x:0,y:0},touch:null,got:[],said:{},core:false,done:false,msgT:0,keys:{}};
  try{const n=document.getElementById('evT');n.textContent='🧑‍🚀 '+(d.name||'Carcassa')+(W0.far?' · da un’altra galassia':'')}catch(e){}
  say('Sei fuori. Il cavo è agganciato alla nave. Trascina sullo schermo per accendere lo zaino; il cuore è nel cranio.',6);
  const P=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
  cv.addEventListener('pointerdown',e=>{E.touch={...P(e),id:e.pointerId};E.inp.x=E.inp.y=0});
  cv.addEventListener('pointermove',e=>{if(!E.touch||E.touch.id!==e.pointerId)return;const p=P(e),dx=p.x-E.touch.x,dy=p.y-E.touch.y,L=Math.hypot(dx,dy);E.inp.x=L>8?dx/Math.max(L,60):0;E.inp.y=L>8?dy/Math.max(L,60):0;E.touch.cx=p.x;E.touch.cy=p.y});
  const up=e=>{if(E&&E.touch&&E.touch.id===e.pointerId){E.touch=null;E.inp.x=E.inp.y=0}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  E.kd=e=>{E.keys[e.key]=true};E.ku=e=>{E.keys[e.key]=false};addEventListener('keydown',E.kd);addEventListener('keyup',E.ku);
  document.getElementById('evIn').onclick=()=>{if(nearShip())finish(false);else say('Torna al portello della nave per rientrare (segui il cavo).',3)};
  document.getElementById('evQ').onclick=()=>{E.recall=true;say('Il verricello ti riporta a bordo.',3)};
  E.fit=fit;try{window.__menuHold=true}catch(e){}requestAnimationFrame(loop)}
 function say(t,s){if(!E)return;E.msg.textContent=t;E.msg.style.opacity=1;E.msgT=E.t+(s||4)}
 const nearShip=()=>E&&Math.hypot(E.a.x-E.W.ship.x,E.a.y-(E.W.ship.y+2.5))<4.5;
 function segDist(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((px-a[0])*dx+(py-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const x=a[0]+dx*t,y=a[1]+dy*t;return {d:Math.hypot(px-x,py-y),x,y}}
 function loop(now){if(!E||E.done)return;const dt=Math.min(.05,(now-E.last)/1000);E.last=now;E.t+=dt;step(dt);render();requestAnimationFrame(loop)}
 function step(dt){const a=E.a,W=E.W,K=E.keys;let ix=E.inp.x,iy=E.inp.y;if(K.ArrowLeft||K.a)ix=-1;if(K.ArrowRight||K.d)ix=1;if(K.ArrowUp||K.w)iy=-1;if(K.ArrowDown||K.s)iy=1;
  const thr=Math.hypot(ix,iy)>.1&&!E.recall;
  if(E.recall){const dx=W.ship.x-a.x,dy=W.ship.y+2.5-a.y,L=Math.hypot(dx,dy)||1;a.vx+=(dx/L*6-a.vx)*dt*2;a.vy+=(dy/L*6-a.vy)*dt*2;if(L<2){finish(true);return}}
  else if(thr){a.vx+=ix*6*dt;a.vy+=iy*6*dt;E.o2-=dt*.0035;a.ang+=Math.atan2(Math.sin(Math.atan2(iy,ix)-a.ang),Math.cos(Math.atan2(iy,ix)-a.ang))*Math.min(1,dt*6)}
  const damp=a.grip>0?3:.35;a.vx-=a.vx*damp*dt;a.vy-=a.vy*damp*dt;const sp=Math.hypot(a.vx,a.vy);if(sp>7){a.vx*=7/sp;a.vy*=7/sp}
  a.x+=a.vx*dt;a.y+=a.vy*dt;a.grip=Math.max(0,a.grip-dt);
  // le ossa sono solide: ci si appoggia e ci si aggrappa (rallenti), non si attraversano
  if(!E.recall)for(const [p,q,th] of W.bones){const r=segDist(a.x,a.y,p,q),min=.7+th*.5;if(r.d<min){const nx=(a.x-r.x)/(r.d||1),ny=(a.y-r.y)/(r.d||1);a.x=r.x+nx*min;a.y=r.y+ny*min;const vn=a.vx*nx+a.vy*ny;if(vn<0){a.vx-=vn*nx*1.3;a.vy-=vn*ny*1.3}a.grip=.35;if(!E.said.grip){E.said.grip=1;say('Ti aggrappi all’osso: è freddo come una montagna.',3)}}}
  // il cavo: non ci si allontana più di tanto dalla nave
  {const dx=a.x-W.ship.x,dy=a.y-W.ship.y,L=Math.hypot(dx,dy),max=W.L*1.25+20;if(L>max){a.x=W.ship.x+dx/L*max;a.y=W.ship.y+dy/L*max;const vn=(a.vx*dx+a.vy*dy)/L;if(vn>0){a.vx-=vn*dx/L;a.vy-=vn*dy/L}if(!E.said.cable){E.said.cable=1;say('Il cavo è teso: più in là non si va.',3)}}}
  // frammenti d'osso alla deriva
  for(const s of W.shards){s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.w*dt;if(s.x>10||s.x<-W.L-10)s.vx*=-1;if(Math.abs(s.y)>W.L*.6)s.vy*=-1;
   const d=Math.hypot(a.x-s.x,a.y-s.y);if(d<s.r+.7&&!E.recall){const nx=(a.x-s.x)/(d||1),ny=(a.y-s.y)/(d||1);a.vx+=nx*3;a.vy+=ny*3;s.vx-=nx*.6;s.vy-=ny*.6;E.o2-=.04;E.hitT=E.t;say('Un frammento d’osso ti colpisce il casco. Il vetro tiene.',2.5)}}
  // ossigeno: si consuma piano, si ricarica al portello
  E.o2-=dt/150;if(nearShip()&&!E.recall){E.o2=Math.min(1,E.o2+dt*.25);if(!E.said.ship&&E.t>4){E.said.ship=1;say('Al portello l’ossigeno si ricarica. «Rientra» per chiudere la passeggiata.',4)}}
  if(E.o2<=.25&&!E.said.low){E.said.low=1;say('Ossigeno al 25%: torna verso la nave.',4)}
  if(E.o2<=0&&!E.recall){E.recall=true;say('Ossigeno finito: il verricello ti trascina a bordo.',4)}
  // raccolta
  for(const it of W.items){if(it.got)continue;if(Math.hypot(a.x-it.x,a.y-it.y)<1.8){it.got=true;collect(it)}}
  const sEl=document.getElementById('evS');if(sEl)sEl.textContent=(E.core?'💗 cuore preso · ':'💗 il cuore è nel cranio · ')+'🎒 '+E.got.length+' · O₂ '+Math.max(0,Math.round(E.o2*100))+'%';
  const bar=document.querySelector('#evO i');if(bar){bar.style.width=Math.max(0,E.o2*100)+'%';bar.style.background=E.o2<.25?'#ff6a5a':'#7fe9ff'}
  if(E.msgT&&E.t>E.msgT){E.msg.style.opacity=0;E.msgT=0}}
 function collect(it){const d=E.W.d;let txt='';try{window.playSfx&&window.playSfx('chime')}catch(e){}
  switch(it.k){
   case 'ambra':state.levAmber=(state.levAmber||0)+1;txt='🟠 Ambra fossile, incastrata tra due vertebre.';break;
   case 'ghiandola':{const cr=300+Math.floor(Math.random()*600);state.credits+=cr;txt='✨ Una ghiandola luminosa ancora tiepida: i collezionisti la pagano '+fmt(cr)+' cr.';break}
   case 'reliquia':{let r='';try{r=window.relicLootRaw('ignota',[30,45,25],'art')}catch(e){}txt='📦 Una cassa legata a una costola da qualcuno venuto prima di te. '+r;break}
   case 'diario':txt='📓 '+LOGS[(d.seed||0)%LOGS.length];break;
   case 'dente':txt='🦷 Un dente lungo come un remo.';try{(state.levTeeth=(state.levTeeth||0)+1)}catch(e){}break;
   case 'cuore':E.core=true;txt='💗 Il cuore della carcassa: '+(String(d.id).startsWith('carc_')?'un nodo di cristallo che pulsa ancora. Lo porti via.':'dentro c’è chi stava cantando.');
    try{const S=state.derelictsDone??={};S[d.id]=day()}catch(e){}
    try{window.dispatchEvent(new CustomEvent('pu-derelict-open',{detail:{id:d.id,custom:!String(d.id).startsWith('carc_')}}))}catch(e){}
    if(String(d.id).startsWith('carc_')){const cr=800+Math.floor(Math.random()*900)+(E.W.far?1200:0);state.credits+=cr;txt+=' (+'+fmt(cr)+' cr)'}
    break}
  E.got.push(it.k);say(txt,5)}
 function finish(emergency){if(!E||E.done)return;E.done=true;const got=E.got.slice(),core=E.core,cb=E.cb;
  removeEventListener('keydown',E.kd);removeEventListener('keyup',E.ku);removeEventListener('resize',E.fit);E.cv.remove();E.hud.remove();E.msg.remove();E=null;try{window.__menuHold=false}catch(e){}
  try{save(0,false)}catch(e){}
  try{toast('🧑‍🚀 Passeggiata conclusa'+(emergency?' (recupero d’emergenza)':'')+' · '+got.length+' oggetti'+(core?' · cuore preso':''))}catch(e){}
  try{cb&&cb({got,core})}catch(e){}}
 // disegno
 function render(){const c=E.c,W=E.W,a=E.a,w=innerWidth,h=innerHeight,PX=Math.min(w,h)/26,cx=w/2-a.x*PX,cy=h/2-a.y*PX,t=E.t,P=(x,y)=>[cx+x*PX,cy+y*PX];
  c.fillStyle='#02040a';c.fillRect(0,0,w,h);
  // stelle con parallasse e una stella lontana
  for(const s of W.stars){const x=((s.x*w*1.6-a.x*PX*s.z*.08)%w+w)%w,y=((s.y*h*1.6-a.y*PX*s.z*.08)%h+h)%h;c.fillStyle='rgba(220,232,255,'+(.25+s.z*.6).toFixed(2)+')';c.fillRect(x,y,s.z>.75?2:1,s.z>.75?2:1)}
  {const g=c.createRadialGradient(w*.85,h*.15,0,w*.85,h*.15,h*.5);g.addColorStop(0,'rgba(255,225,170,.35)');g.addColorStop(1,'rgba(255,225,170,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}
  // la nave e il portello
  {const [sx,sy]=P(W.ship.x,W.ship.y);let img=null;try{img=spriteForShip(state.ships[0],0)}catch(e){}const S=PX*9;if(img){c.save();c.translate(sx,sy);c.rotate(Math.PI/2);c.drawImage(img,-S/2,-S*img.height/img.width/2,S,S*img.height/img.width);c.restore()}
   c.fillStyle='rgba(255,210,120,'+(.5+.3*Math.sin(t*3)).toFixed(2)+')';c.beginPath();c.arc(sx,sy+2.5*PX,PX*.5,0,TAU);c.fill()}
  // il cavo, con un po' di lasco
  {const [x0,y0]=P(W.ship.x,W.ship.y+2.5),[x1,y1]=P(a.x,a.y),mx=(x0+x1)/2,my=(y0+y1)/2+Math.min(90,Math.hypot(x1-x0,y1-y0)*.15)*(E.recall?.1:1);c.strokeStyle='rgba(255,230,180,.75)';c.lineWidth=1.5;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke()}
  // lo scheletro: ombra interna, ossa spesse con chiaroscuro, crepe; bioluminescenza residua
  const boneCol=W.far?'#d7e8e0':'#d8d0bc',sh='#6f6656';
  {const [hx,hy]=P(-W.L*.45,0),g=c.createRadialGradient(hx,hy,0,hx,hy,W.L*.45*PX);g.addColorStop(0,rgba(W.glow,.08));g.addColorStop(1,rgba(W.glow,0));c.fillStyle=g;c.fillRect(0,0,w,h)}
  c.lineCap='round';c.lineJoin='round';
  for(const pass of [0,1])for(const [p,q,th] of W.bones){const [x0,y0]=P(p[0],p[1]),[x1,y1]=P(q[0],q[1]);if(Math.max(x0,x1)<-50||Math.min(x0,x1)>w+50||Math.max(y0,y1)<-50||Math.min(y0,y1)>h+50)continue;
   c.strokeStyle=pass?boneCol:sh;c.lineWidth=Math.max(2,th*PX*(pass?1:1.25));c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
  if(W.far){c.save();c.shadowColor=W.glow;c.shadowBlur=10;c.fillStyle=rgba(W.glow,.7);for(let i=0;i<W.ribs.length;i+=2){const p=W.ribs[i].pts[5];if(!p)continue;const [x,y]=P(p[0],p[1]);c.beginPath();c.moveTo(x,y-PX*.9);c.lineTo(x+PX*.3,y);c.lineTo(x,y+PX*.4);c.lineTo(x-PX*.3,y);c.fill()}c.restore()}
  for(let i=0;i<W.ribs.length;i+=3){const p=W.ribs[i].pts[3];const [x,y]=P(p[0],p[1]);c.fillStyle=rgba(W.glow,.25+.2*Math.sin(t*2+i));c.beginPath();c.arc(x,y,PX*.35,0,TAU);c.fill()}
  // il cranio: orbita vuota che a volte si accende
  {const [x,y]=P(-2.2,-W.L*.05);c.fillStyle='#0a0a0c';c.beginPath();c.ellipse(x,y,PX*1.4,PX*1,0,0,TAU);c.fill();if(!E.core){c.fillStyle=rgba(W.glow,.15+.15*Math.sin(t*1.3));c.beginPath();c.ellipse(x,y,PX*.6,PX*.45,0,0,TAU);c.fill()}}
  // tesori
  for(const it of W.items){if(it.got)continue;const [x,y]=P(it.x,it.y),pul=.6+.4*Math.sin(t*3+it.x);const col=it.k==='cuore'?'#ff7ab0':it.k==='ambra'?'#ffb347':it.k==='ghiandola'?W.glow:it.k==='reliquia'?'#ffe08a':it.k==='dente'?'#f4efe2':'#c8d8ff';
   const g=c.createRadialGradient(x,y,0,x,y,PX*1.6);g.addColorStop(0,rgba(col,.55*pul));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,PX*1.6,0,TAU);c.fill();
   c.font=Math.round(PX*1.1)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText({ambra:'🟠',ghiandola:'✨',reliquia:'📦',diario:'📓',dente:'🦷',cuore:'💗'}[it.k],x,y)}
  // frammenti alla deriva
  for(const s of W.shards){const [x,y]=P(s.x,s.y);c.save();c.translate(x,y);c.rotate(s.a);c.fillStyle=boneCol;c.beginPath();c.moveTo(-s.r*PX,0);c.lineTo(0,-s.r*PX*.35);c.lineTo(s.r*PX,0);c.lineTo(0,s.r*PX*.3);c.fill();c.restore()}
  // l'astronauta: tuta, zaino, casco con visiera dorata, getti dello zaino
  {const [x,y]=P(a.x,a.y),S=PX*1.1;c.save();c.translate(x,y);c.rotate(a.ang+Math.PI/2);
   const thr=Math.hypot(E.inp.x,E.inp.y)>.1||E.keys.ArrowUp||E.keys.ArrowDown||E.keys.ArrowLeft||E.keys.ArrowRight;
   if(thr&&!E.recall){for(let k=0;k<3;k++){const l=S*(.6+Math.random()*.6);c.fillStyle='rgba(180,230,255,'+(.35+Math.random()*.3).toFixed(2)+')';c.beginPath();c.moveTo(-S*.25,S*.55);c.lineTo(0,S*.55+l);c.lineTo(S*.25,S*.55);c.fill()}}
   c.fillStyle='#9aa3ad';c.fillRect(-S*.45,-S*.15,S*.9,S*.7);c.fillStyle='#e9edf2';c.beginPath();c.ellipse(0,S*.1,S*.38,S*.55,0,0,TAU);c.fill();
   c.strokeStyle='#e9edf2';c.lineWidth=S*.22;c.beginPath();c.moveTo(-S*.35,0);c.lineTo(-S*.7,S*.35+Math.sin(E.t*2)*S*.1);c.moveTo(S*.35,0);c.lineTo(S*.7,S*.35-Math.sin(E.t*2)*S*.1);c.moveTo(-S*.15,S*.6);c.lineTo(-S*.25,S*1.05);c.moveTo(S*.15,S*.6);c.lineTo(S*.25,S*1.05);c.stroke();
   c.fillStyle='#f4f6f8';c.beginPath();c.arc(0,-S*.45,S*.38,0,TAU);c.fill();const vg=c.createLinearGradient(-S*.3,-S*.6,S*.3,-S*.3);vg.addColorStop(0,'#ffd36b');vg.addColorStop(1,'#7a5a1a');c.fillStyle=vg;c.beginPath();c.ellipse(0,-S*.5,S*.27,S*.2,0,0,TAU);c.fill();
   if(E.hitT&&E.t-E.hitT<.4){c.strokeStyle='rgba(255,120,100,.8)';c.lineWidth=2;c.beginPath();c.arc(0,-S*.45,S*.5,0,TAU);c.stroke()}
   c.restore();
   // il casco illumina un cono davanti a sé
   const g=c.createRadialGradient(x,y,0,x,y,PX*6);g.addColorStop(0,'rgba(255,250,230,.10)');g.addColorStop(1,'rgba(255,250,230,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,PX*6,0,TAU);c.fill()}
  // mirino del tocco
  if(E.touch&&E.touch.cx!=null){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();c.arc(E.touch.x,E.touch.y,40,0,TAU);c.stroke();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(E.touch.x+E.inp.x*40,E.touch.y+E.inp.y*40,14,0,TAU);c.fill()}
  // freccia verso il cuore o verso la nave quando sono fuori schermo
  const goal=E.core?{x:E.W.ship.x,y:E.W.ship.y+2.5,ic:'🚀'}:{x:-3.2,y:0,ic:'💗'};{const [gx,gy]=P(goal.x,goal.y);if(gx<20||gx>w-20||gy<90||gy>h-60){const an=Math.atan2(gy-h/2,gx-w/2),r=Math.min(w,h)*.42;c.font='20px sans-serif';c.textAlign='center';c.fillText(goal.ic,w/2+Math.cos(an)*r,h/2+Math.sin(an)*r)}}
  if(E.o2<.25){c.fillStyle='rgba(255,40,30,'+(.08+.06*Math.sin(t*6)).toFixed(3)+')';c.fillRect(0,0,w,h)}}
 window.__eva={start,active:()=>!!E,finish:()=>finish(true)};
 // le carcasse passano dal labirinto alla passeggiata
 const hook=()=>{const D=window.__derelicts;if(!D||D.__evaWrapped||!D.startCustom)return false;const _sc=D.startCustom;D.__evaWrapped=true;
  D.startCustom=function(d,squad){try{if(d&&(String(d.id).startsWith('carc_')||/carcassa/i.test(String(d.name||'')))){start(d);return}}catch(e){}return _sc.apply(this,arguments)};return true};
 if(!hook()){const iv=setInterval(()=>{if(hook())clearInterval(iv)},1000)}

 /* ═══════════ 2 · IL CINGIMONDO CHE CADE ═══════════ */
 const falls=[];
 function ringSprite(sp){const cv=document.createElement('canvas');cv.width=cv.height=200;const c=cv.getContext('2d');try{LD().drawBeast(c,100,40,Math.PI/2,26,{...sp,shape:'serpent'},1,true,1,1.4)}catch(e){}return cv}
 function fightRing(q){const m=q.m,P=q.P,sp=P.sp;if(battle&&!battle.result)return;try{close()}catch(e){}const age=m.age+day(),k=Math.min(3,1+age/4000);
  deployBattle({kind:'levRing',levId:m.id,levPj:P.pj,enemy:-1,shipRole:'Militare',npcSeed:hs(m.id.length)%97,color:sp.glow,count:1,hull:Math.round(420*k),shield:Math.round(70*k),power:Math.round(46*k),reward:Math.round(2500*k),name:(m.name||sp.n)});
  try{const b=battle;if(b&&b.kind==='levRing'){const u=b.enemies[0];u.sprite=ringSprite(sp);u.name=(m.name||sp.n)+' · cingimondo';u.size=240;u.radius=60;u.hull=u.maxHull=Math.round(u.maxHull*2.5);u.torpedoes=false;u.missiles=[];b.levName=m.name||sp.n}}catch(e){}}
 try{if(window.__enemyScale)window.__enemyScale.RATIO.levRing=.85}catch(e){}
 function fall(si,pj,id,name){const sys=systems[si],p=sys&&sys.planets[pj];if(!p)return;const before=p.population||0,dead=Math.floor(before*.9);p.population=Math.max(0,before-dead);p.ringFall=day();
  const key=si+':'+pj;try{const c=state.colonies&&state.colonies[key];if(c){c.mine=0;c.industry=0;c.ruins=(c.ruins||0)+1}}catch(e){}
  try{if(p.stock)for(const g in p.stock)p.stock[g]=Math.floor(p.stock[g]*.2)}catch(e){}
  try{if(p.owner>=0&&state.rep)state.rep[p.owner]=(state.rep[p.owner]||0)-25}catch(e){}
  let x=0,y=0;try{const q=planetPos(p);x=q.x;y=q.y}catch(e){}
  (state.levDead??={})[id]={si,k:'cingimondo',x,y,pj,ox:p.size*systemPlanetScale*.4,oy:-p.size*systemPlanetScale*.2,a:Math.random()*TAU,day:day(),by:'player',name,size:200};
  falls.push({si,pj,t0:performance.now()/1000});(state.ringFalls??=[]).push({si,pj,day:day(),dead});
  try{toast('💥 '+name+' precipita su '+p.name+': '+(dead?fmt(dead)+' morti, città e miniere distrutte':'il pianeta è devastato'))}catch(e){}
  try{log('💥 Il cingimondo '+name+' è caduto su '+p.name+' ('+sys.name+')'+(dead?' · '+fmt(dead)+' morti':''))}catch(e){}
  try{window.playSfx&&window.playSfx('boomBig')}catch(e){}try{save(0,false)}catch(e){}}
 const _fin=finishBattle;finishBattle=function(outcome){const b=battle,done=!b||b.result;const r=_fin.apply(this,arguments);
  try{if(!done&&b&&b.kind==='levRing'&&outcome==='victory')fall(b.system,b.levPj,b.levId,b.levName||'Il cingimondo')}catch(e){}return r};
 // tocco sul cingimondo: scheda e sfida
 const _tap=window.__levTapHook;window.__levTapHook=q=>{try{if(q&&!q.calf&&q.P&&q.P.attach==='planet'){const m=q.m,P=q.P,sp=P.sp,pl=systems[state.system].planets[P.pj],pm=window.__levPosMap.get(m.id),d=pm?Math.hypot(pm.x-state.x,pm.y-state.y):1e9;
    let h='<h2>🪐 '+esc(m.name||sp.n)+'</h2><p>'+esc(sp.n)+' · '+fmt(m.age+day())+' anni · cinge '+esc(pl?pl.name:'un pianeta')+'.</p><p>Dorme avvolto attorno al pianeta da secoli. Se lo combatti e lo batti, non scappa: perde la presa e <b>precipita sul pianeta</b>, con una strage e la distruzione di città e miniere.</p><div class="actions">';
    h+=d<1500?'<button id="rgF">⚔️ Combatti il cingimondo</button>':'<button disabled>⚔️ Avvicinati per combattere</button>';
    h+='</div>';openMenu('ring:'+m.id,()=>window.__levTapHook(q),h);const b=document.getElementById('rgF');if(b)b.onclick=()=>{try{if(typeof authorizeHostility==='function'&&pl&&pl.owner>=0&&!authorizeHostility(pl.owner,null,'Se cade, il pianeta '+pl.name+' sarà devastato. Combattere?'))return}catch(e){}fightRing(q)};return true}}catch(e){}
  return _tap?_tap(q):false};
 // la caduta in mappa: l'anello si stringe sul pianeta, lampi, polvere, poi cicatrici che restano
 if(typeof draw==='function'){const _d=draw;draw=function(){const r=_d.apply(this,arguments);try{if(state.mode!=='system')return r;const now=performance.now()/1000,z=state.zoom,cam=systemCameraCenter();
   const S=(x,y)=>({x:(x-cam.x)*z+W/2,y:(y-cam.y)*z+H/2});ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   for(const f of falls){if(f.si!==state.system)continue;const k=(now-f.t0)/9;if(k>1)continue;const p=systems[f.si].planets[f.pj];if(!p)continue;const q=planetPos(p),s=S(q.x,q.y),R=p.size*systemPlanetScale*z;
    const ring=R*(1.35-.35*Math.min(1,k*1.6));if(k<.6){ctx.strokeStyle='rgba(90,140,90,'+(1-k).toFixed(2)+')';ctx.lineWidth=Math.max(3,R*.18);ctx.beginPath();ctx.ellipse(s.x,s.y,ring,ring*.92,k*2,0,TAU);ctx.stroke()}
    for(let i=0;i<14;i++){const a=i/14*TAU+k*3,fl=Math.max(0,Math.sin((k*6+i*.37)*Math.PI));const x=s.x+Math.cos(a)*R*1.02,y=s.y+Math.sin(a)*R*1.02;const g=ctx.createRadialGradient(x,y,0,x,y,R*.35*fl+2);g.addColorStop(0,'rgba(255,220,150,'+(.9*fl).toFixed(2)+')');g.addColorStop(1,'rgba(255,90,30,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R*.35*fl+2,0,TAU);ctx.fill()}
    ctx.fillStyle='rgba(120,100,80,'+(.35*Math.sin(k*Math.PI)).toFixed(2)+')';ctx.beginPath();ctx.arc(s.x,s.y,R*(1.1+k*.6),0,TAU);ctx.fill()}
   for(const p of systems[state.system].planets){if(!p||p.gone||p.ringFall==null)continue;const q=planetPos(p),s=S(q.x,q.y),R=p.size*systemPlanetScale*z;if(R<3)continue;
    const rr=rnd(p.id*97+p.ringFall);ctx.fillStyle='rgba(30,18,10,.55)';for(let i=0;i<7;i++){const a=rr()*TAU,d=rr()*R*.75,cr=R*(.08+rr()*.14);ctx.beginPath();ctx.arc(s.x+Math.cos(a)*d,s.y+Math.sin(a)*d,cr,0,TAU);ctx.fill()}
    if(day()-p.ringFall<30){ctx.fillStyle='rgba(255,110,40,'+(.25+.1*Math.sin(now*2)).toFixed(2)+')';for(let i=0;i<4;i++){const a=rr()*TAU,d=rr()*R*.6;ctx.beginPath();ctx.arc(s.x+Math.cos(a)*d,s.y+Math.sin(a)*d,R*.05,0,TAU);ctx.fill()}}}
   ctx.restore()}catch(e){try{ctx.restore()}catch(_){}}return r}}
 window.__ringFall={fall,fightRing,falls};
 /* ═══════════ 3 · v6.52 · ARENE DEI LEVIATANI SEGNALATE ═══════════
    In mappa galassia un simbolo sui sistemi con un'arena (🏟️ le cinque leghe del Campionato, 💀 la Fossa di Vetro), con un anello dorato;
    nella scheda del sistema una riga che lo dice. */
 function arenasAt(si){const out=[];try{const C=window.__champ;if(C)C.TIERS.forEach((T,i)=>{if(C.system(i)===si)out.push({ic:'🏟️',n:T.name+' · lega '+(i+1)+(C.unlocked&&!C.unlocked(i)?' 🔒':'')})})}catch(e){}
  try{const F=window.__fossa;if(F&&F.arenaSystem()===si)out.push({ic:'💀',n:'La Fossa di Vetro · arena clandestina'})}catch(e){}return out}
 window.__arenasAt=arenasAt;
 if(typeof draw==='function'){const _d2=draw;draw=function(){const r=_d2.apply(this,arguments);try{if(state.mode!=='galaxy')return r;const zz=state.galaxyZoom,ox=W/2-state.galaxyX*zz,oy=H/2-state.galaxyY*zz,t=performance.now()/1000;
   const list=[];try{const C=window.__champ;if(C)for(let i=0;i<C.TIERS.length;i++)list.push(C.system(i))}catch(e){}try{const F=window.__fossa;if(F)list.push(F.arenaSystem())}catch(e){}
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);for(const si of new Set(list)){const s=systems[si];if(!s)continue;const x=ox+s.x*zz,y=oy+s.y*zz;if(x<-40||y<-40||x>W+40||y>H+40)continue;
    const a=arenasAt(si),pul=.55+.45*Math.sin(t*2.4+si);ctx.strokeStyle='rgba(255,210,120,'+(.55*pul+.2).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,11+3*pul,0,TAU);ctx.stroke();
    if(a.some(q=>q.ic==='💀')){const bx=x+(a.length>1?30:16),by=y-2;ctx.fillStyle='rgba(20,12,6,.85)';ctx.beginPath();ctx.arc(bx,by,10,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,180,80,.9)';ctx.lineWidth=1.5;ctx.stroke();ctx.font='13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText('💀',bx,by+1);ctx.textBaseline='alphabetic'}}
   ctx.restore()}catch(e){try{ctx.restore()}catch(_){}}return r}}
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(key,show,html){try{const m=/^showSystem:(\d+)$/.exec(String(key));if(m){const a=arenasAt(+m[1]);if(a.length){const line='<p>'+a.map(q=>q.ic+' <b>'+q.n.replace(/[<>&]/g,'')+'</b>').join('<br>')+'</p>';const i=html.indexOf('</h2>');html=i>=0?html.slice(0,i+5)+line+html.slice(i+5):line+html}}}catch(e){}return _om.call(this,key,show,html)}}
})();
