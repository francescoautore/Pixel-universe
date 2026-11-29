
(function(){
 const cv=document.createElement('canvas');cv.id='fpv';cv.setAttribute('aria-label','Vista dalla cabina');
 const css=document.createElement('style');css.textContent='#fpv{position:fixed;inset:0;width:100vw;height:100dvh;z-index:1;display:none;image-rendering:auto;background:#02040a}body.fpv-on #fpv{display:block}body.fpv-on #quickCam{outline:2px solid #7fffe1}body.fpv-on #mapQuick button:not(#quickCam){display:none!important}body.fpv-on #mineWrap{display:none!important}';document.head.appendChild(css);
 document.body.insertBefore(cv,document.getElementById('game').nextSibling);
 const c2=cv.getContext('2d');let W=0,H=0,on=false,camH=0,last=performance.now(),lastPos=null,speed=0;
 const rs=()=>{const k=Math.min(1,1100/Math.max(innerWidth,innerHeight));W=cv.width=Math.round(innerWidth*k);H=cv.height=Math.round(innerHeight*k)};rs();addEventListener('resize',rs);
 // pulsante nella barra rapida
 const q=document.getElementById('mapQuick'),btn=document.createElement('button');btn.id='quickCam';btn.type='button';btn.title='Telecamera in prima persona';btn.setAttribute('aria-label','Telecamera in prima persona');btn.innerHTML='<span class="mission-symbol">🎥</span>';
 q.appendChild(btn);
 const toggle=()=>{on=!on;document.body.classList.toggle('fpv-on',on);if(on)toast('Cabina di pilotaggio · tocca di nuovo 🎥 per tornare alla mappa')};
 btn.addEventListener('click',toggle);addEventListener('keydown',e=>{if((e.key==='v'||e.key==='V')&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))toggle()});
 // stelle fisse nella sfera celeste
 const stars=Array.from({length:620},(_,i)=>({a:rand(i*3+1)*6.283,e:Math.pow(rand(i*3+2),.8),s:rand(i*3+3),c:i%5}));
  const STC=[[255,255,255],[170,205,255],[255,225,170],[255,170,150],[190,255,235]];
  const starSpr=STC.map(col=>{const k=document.createElement('canvas');k.width=k.height=32;const x=k.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba('+col+',.95)');g.addColorStop(.4,'rgba('+col+',.25)');g.addColorStop(1,'rgba('+col+',0)');x.fillStyle=g;x.fillRect(0,0,32,32);x.strokeStyle='rgba('+col+',.45)';x.lineWidth=1;x.beginPath();x.moveTo(1,16);x.lineTo(31,16);x.moveTo(16,1);x.lineTo(16,31);x.stroke();return k});
  const NEB=[0,1,2,3,4,5,6].map(i=>({a:rand(i*11+500)*6.283,e:.15+rand(i*11+501)*.7,r:.18+rand(i*11+502)*.32,col:[[90,60,170],[40,110,170],[150,60,120],[50,150,140]][i%4],al:.10+rand(i*11+503)*.10}));
 // cache sprite
 const caches={planet:new Map(),sun:new Map(),ast:new Map(),dark:new WeakMap(),station:null};
 const mkc=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c};
 const dark=sp=>{let d=caches.dark.get(sp);if(d)return d;d=document.createElement('canvas');d.width=sp.width;d.height=sp.height;const x=d.getContext('2d');x.drawImage(sp,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(6,10,22,.58)';x.fillRect(0,0,d.width,d.height);caches.dark.set(sp,d);return d};
 const planetSpr=(sys,p,la)=>{const q=Math.round(la/(Math.PI/12)),k=sys.id+':'+p.id+':'+q;let s=caches.planet.get(k);if(s)return s;s=mkc(384);try{paintPlanet(s.getContext('2d'),sys.id,p,192,192,140,0,q*Math.PI/12)}catch(e){}caches.planet.set(k,s);return s};
 const sunSpr=sys=>{let s=caches.sun.get(sys.id);if(s)return s;s=mkc(512);const x=s.getContext('2d');x.save();x.translate(256,256);try{if(isBlackHole(sys)&&window.skyBlackHole)window.skyBlackHole(x,0,0,50,3,300,sys.id);else paintSystemSun(x,sys,46)}catch(e){}x.restore();caches.sun.set(sys.id,s);return s};
 const astSpr=a=>{let s=caches.ast.get(state.system+':'+a.id);if(s)return s;s=mkc(96);try{paintAsteroid(s.getContext('2d'),a,48,48,38,a.id*.7)}catch(e){}caches.ast.set(state.system+':'+a.id,s);return s};
 const stationSpr=()=>{if(caches.station)return caches.station;const s=mkc(192);try{paintOrbital(s.getContext('2d'),96,96,60,0)}catch(e){}return caches.station=s};
 const FOV=.95,HC=75;
 function frame(now){
  requestAnimationFrame(frame);
  btn.hidden=state.mode!=='system';
  if(!on||state.mode!=='system'){if(on&&state.mode!=='system'){on=false;document.body.classList.remove('fpv-on')}return}
  const dt=Math.min(.1,(now-last)/1000);last=now;
  camH+=angleDelta(camH,state.heading||0)*Math.min(1,dt*7);
  if(lastPos){speed+=((Math.hypot(state.x-lastPos.x,state.y-lastPos.y)/Math.max(dt,.001))-speed)*.2}lastPos={x:state.x,y:state.y};
  render(now/1000);
 }
 requestAnimationFrame(frame);
 window.fpvShot=function(off){const sv=camH;camH+=angleDelta(camH,state.heading||0)*.5;const keep=camH;camH+=off||0;try{render(performance.now()/1000)}finally{camH=keep}return cv};
 function render(t){
  const c=c2,f=W*FOV,hz=H*.40,fw={x:Math.sin(camH),y:-Math.cos(camH)},rt={x:Math.cos(camH),y:Math.sin(camH)},sys=current();
  const P=(x,y)=>{const dx=x-state.x,dy=y-state.y;return {d:dx*fw.x+dy*fw.y,l:dx*rt.x+dy*rt.y}};
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  // cielo e piano dell'eclittica
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#010208');g.addColorStop(hz/H*.7,'#070d20');g.addColorStop(hz/H,'#14213f');g.addColorStop(hz/H+.01,'#0a1124');g.addColorStop(1,'#03050b');c.fillStyle=g;c.fillRect(0,0,W,H);
   c.save();c.globalCompositeOperation='lighter';for(const nb of NEB){let da=((nb.a-camH+9.4248)%6.2832)-3.1416;if(Math.abs(da)>1.5)continue;const x=W/2+Math.tan(da)*f*.5,y=hz-nb.e*H*.5,R=nb.r*W*1.2,gg=c.createRadialGradient(x,y,0,x,y,R);gg.addColorStop(0,'rgba('+nb.col+','+nb.al+')');gg.addColorStop(.55,'rgba('+nb.col+','+nb.al*.4+')');gg.addColorStop(1,'rgba('+nb.col+',0)');c.fillStyle=gg;c.fillRect(x-R,y-R,R*2,R*2)}c.restore();
  for(const s of stars){let da=((s.a-camH+9.4248)%6.2832)-3.1416;if(Math.abs(da)>1.1)continue;const x=W/2+Math.tan(da)*f*.5+0,y=hz-s.e*H*.5;const tw=.75+.25*Math.sin(t*(1.5+s.s*3)+s.a*40);c.globalAlpha=(.3+.6*s.s)*tw;const z=s.s>.93?15:s.s>.75?8:3.2;c.drawImage(starSpr[s.c],x-z/2,y-z/2,z,z)}c.globalAlpha=1;
  c.lineWidth=1;
  for(let d=60,i=0;d<5000;d*=1.28,i++){const y=hz+f*HC/d;if(y>H)continue;c.strokeStyle='rgba(110,160,230,'+(Math.min(.5,.12+f*HC/d/H*1.1)*.7)+')';c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  const step=420,l0=Math.floor((state.x*rt.x+state.y*rt.y)/step);
  for(let i=-14;i<=14;i++){const lw=(l0+i)*step-(state.x*rt.x+state.y*rt.y);const xn=W/2+f*lw/60,yn=hz+f*HC/60,xf=W/2+f*lw/5000,yf=hz+f*HC/5000;c.strokeStyle='rgba(110,160,230,.16)';c.beginPath();c.moveTo(xn,yn);c.lineTo(xf,yf);c.stroke()}
  // oggetti
  const objs=[];
  const sunR=sunRadiusFor(sys),bh=isBlackHole(sys);{const p=P(0,0);if(p.d>10)objs.push({d:p.d,l:p.l,draw:()=>{const s=f/p.d,R=sunR*s,x=W/2+p.l*s,y=hz+HC*s-R*.1;
    c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(x,y,R*.8,x,y,R*4);gg.addColorStop(0,bh?'rgba(120,150,255,.10)':'rgba(255,215,150,.28)');gg.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=gg;c.fillRect(x-R*4,y-R*4,R*8,R*8);c.restore();
    const sz=(bh?10.2:11.1)*R;c.drawImage(sunSpr(sys),x-sz/2,y-sz/2,sz,sz);
     if(!bh){c.save();c.globalCompositeOperation='lighter';const g3=c.createRadialGradient(x,y,R*.3,x,y,R*9);g3.addColorStop(0,'rgba(255,240,200,.22)');g3.addColorStop(.25,'rgba(255,190,110,.08)');g3.addColorStop(1,'rgba(255,160,80,0)');c.fillStyle=g3;c.fillRect(x-R*9,y-R*9,R*18,R*18);const st=c.createLinearGradient(x-R*7,0,x+R*7,0);st.addColorStop(0,'rgba(255,220,160,0)');st.addColorStop(.5,'rgba(255,235,190,.16)');st.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=st;c.fillRect(x-R*7,y-R*.06,R*14,R*.12);c.restore()}},label:['Stella',0,0]})}
  for(const p of activePlanets(sys)){const pp=planetPos(p),q2=P(pp.x,pp.y);if(q2.d<20)continue;const rad=p.size*systemPlanetScale*1.1;
   objs.push({d:q2.d,l:q2.l,label:[p.name,pp.x,pp.y],draw:()=>{const s=f/q2.d,R=rad*s,x=W/2+q2.l*s,y=hz+HC*s-R*.15;if(x<-R||x>W+R)return;
    c.save();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,hz+HC*s,R*.9,Math.max(2,R*.12),0,0,6.283);c.fill();c.restore();
    const sl=P(0,0),pl=P(pp.x,pp.y),la=Math.atan2(-(sl.d-pl.d)*.35,sl.l-pl.l);c.save();c.globalCompositeOperation='lighter';const ah=c.createRadialGradient(x,y,R*.92,x,y,R*1.35);ah.addColorStop(0,'rgba(120,180,255,.28)');ah.addColorStop(.35,'rgba(90,150,255,.10)');ah.addColorStop(1,'rgba(60,110,255,0)');c.fillStyle=ah;c.fillRect(x-R*1.4,y-R*1.4,R*2.8,R*2.8);c.restore();
     c.drawImage(planetSpr(sys,p,la),x-R*1.4,y-R*1.4,R*2.8,R*2.8);
     c.save();c.beginPath();c.arc(x,y,R*.99,0,6.283);c.clip();const tm=c.createRadialGradient(x,y-R*.2,R*.2,x,y,R*1.05);tm.addColorStop(0,'rgba(0,0,0,0)');tm.addColorStop(.7,'rgba(0,0,10,.12)');tm.addColorStop(1,'rgba(0,0,12,.45)');c.fillStyle=tm;c.fillRect(x-R,y-R,R*2,R*2);c.restore()}})}
  {const st=stationPos(),q2=P(st.x,st.y);if(q2.d>20)objs.push({d:q2.d,l:q2.l,label:['Stazione',st.x,st.y],draw:()=>{const s=f/q2.d,R=120*s,x=W/2+q2.l*s,y=hz+HC*s-R*.2;if(x<-R||x>W+R)return;c.drawImage(stationSpr(),x-R*1.4,y-R*1.4,R*2.8,R*2.8)}})}
  for(const a of asteroids()){const q2=P(a.pos.x,a.pos.y);if(q2.d<15)continue;objs.push({d:q2.d,l:q2.l,label:['Ast. '+(a.id+1),a.pos.x,a.pos.y],draw:()=>{const s=f/q2.d,R=a.size*1.5*s,x=W/2+q2.l*s,y=hz+HC*s-R*.5;if(x<-R||x>W+R)return;c.drawImage(astSpr(a),x-R,y-R,R*2,R*2)}})}
  // fasce di relitti: nuvola di frammenti in prospettiva
  if(window.beltsOf)for(const b of window.beltsOf(state.system)){const q2=P(b.x,b.y);if(q2.d<-b.r)continue;
   objs.push({d:Math.max(30,q2.d),l:q2.l,label:[b.name,b.x,b.y],draw:()=>{for(const sp of b.specks){const w=P(b.x+sp.dx,b.y+sp.dy);if(w.d<14)continue;const s=f/w.d,x=W/2+w.l*s,y=hz+HC*s-(sp.k%9)*4*s;if(x<0||x>W||y<0||y>H)continue;const z=Math.max(1,sp.s*1.8*s*3);c.fillStyle=sp.k%7===0?'rgba(255,214,150,.9)':'rgba(190,205,225,.8)';c.fillRect(x,y,z,z)}}})}
  // navi: sprite 2D reale impilato a strati per dare spessore
  const ships=[];
  for(const ct of systemTrafficContacts()){const n=ct.n,color=isWandering(n)?'#ffe197':n.role==='Pirata'?'#e6a0a9':n.role==='Mercantile'?'#d8c59d':n.role==='Pattuglia'?'#a4e4ce':civs[n.faction].color,role=n.carrier?'Portaerei':n.role,sc=npcRoleScale[role]||1;
   let spr=null;try{spr=npcSprite(n.faction,color,role,n.id)}catch(e){}if(spr)ships.push({spr,x:ct.x,y:ct.y,psi:ct.angle+Math.PI/2,w:26*sc,h:30*sc,th:7*sc,label:n.role==='Pirata'?'Pirata':n.role==='Mercantile'?'Cargo':n.role==='Pattuglia'?'Guardia':n.carrier?'Portacaccia':'Militare',hostile:n.role==='Pirata'})}
  for(const ct of formationContacts()){if(ct.i===0)continue;const sh=state.ships[ct.i],cs=shipClassScale(sh.type),sc=ct.scale*systemShipScale*cs;let spr=null;try{spr=spriteForShip(sh,ct.i)}catch(e){}if(spr)ships.push({spr,x:ct.x,y:ct.y,psi:ct.angle,w:48*sc,h:56*sc,th:9*sc,label:sh.name,own:true})}
  for(const sh of ships){const q2=P(sh.x,sh.y);if(q2.d<12)continue;
   objs.push({d:q2.d,l:q2.l,label:[sh.label,sh.x,sh.y,sh.hostile],draw:()=>stack(sh,q2,f,hz)})}
  objs.sort((a,b)=>b.d-a.d);
  const marks=[];
  for(const o of objs){o.draw();if(o.label&&o.d>0){const s=f/o.d,x=W/2+o.l*s,y=hz+HC*s;if(x>20&&x<W-20&&y>hz-80&&y<H)marks.push({x,y:Math.max(hz+6,y)-(o.label[0]==='Stella'?0:0),n:o.label[0],d:o.d,h:o.label[3]})}}
  // etichette
  c.font=Math.round(H*.016)+'px monospace';c.textAlign='center';
  const placed=[];marks.sort((p,q)=>p.d-q.d);
  for(const m of marks){if(placed.length>=9)break;const lx=m.x,ly=m.y-(H*.03)-(m.n==='Stella'?H*.16:m.d<400?H*.03:0);
   if(m.d>7000&&!/^Stella|^Solaria|^Stazione/.test(m.n)&&!m.big)continue;
   if(placed.some(q=>Math.abs(q.x-lx)<m.n.length*3.2+q.w*.5+8&&Math.abs(q.y-ly)<H*.02))continue;
   const txt=m.n+' · '+Math.round(m.d);c.fillStyle=m.h?'#ff9d9d':'#cfeaff';c.globalAlpha=.85;c.fillText(txt,lx,ly);placed.push({x:lx,y:ly,w:txt.length*6.5})}
  c.globalAlpha=1;
  cockpit(c,t,marks);
 }
 function stack(sh,q2,f,hz){
  const c=c2,s=f/q2.d,x=W/2+q2.l*s;if(x<-sh.w*s*2||x>W+sh.w*s*2)return;
  const rel=sh.psi-camH,el=Math.hypot(q2.d,HC),k=Math.max(.12,HC/el),cosE=q2.d/el,sy=hz+HC*s;
  const n=Math.max(2,Math.min(9,Math.round(sh.th*s*.55)+2)),stepY=sh.th*s*cosE/n;
  c.save();c.globalAlpha=.3;c.fillStyle='#000';c.beginPath();c.ellipse(x,sy+1,sh.w*s*.55,Math.max(2,sh.h*s*.5*k),0,0,6.283);c.fill();c.restore();
  const dk=dark(sh.spr);
  for(let i=0;i<n;i++){
   c.setTransform(1,0,0,1,0,0);c.translate(x,sy-i*stepY);c.scale(1,k);c.rotate(rel);c.scale(s,s);
   c.drawImage(i===n-1?sh.spr:dk,-sh.w/2,-sh.h/2,sh.w,sh.h);
  }
  c.setTransform(1,0,0,1,0,0);
  // fiamma dei motori sul retro
  const rx=x+s*(-Math.sin(rel))*(sh.h*.5)*(-1)*(-1),ry=sy-(n-1)*stepY+s*k*(sh.h*.5)*Math.cos(rel);
  c.save();c.globalCompositeOperation='lighter';const gr=c.createRadialGradient(rx,ry,0,rx,ry,sh.w*s*.35+2);gr.addColorStop(0,'rgba(140,220,255,.75)');gr.addColorStop(1,'rgba(80,140,255,0)');c.fillStyle=gr;c.fillRect(rx-sh.w*s,ry-sh.w*s,sh.w*s*2,sh.w*s*2);c.restore();
 }
 // ---- cabina: montanti, plancia, mirino e strumenti ----
 function cockpit(c,t,marks){
  const f=W,sh=state.ships[0];
  // mirino
  c.strokeStyle='rgba(127,255,225,.65)';c.lineWidth=1.5;const cx=W/2,cy=H*.40;c.beginPath();c.arc(cx,cy,H*.03,0,6.283);c.moveTo(cx-H*.06,cy);c.lineTo(cx-H*.034,cy);c.moveTo(cx+H*.034,cy);c.lineTo(cx+H*.06,cy);c.moveTo(cx,cy-H*.06);c.lineTo(cx,cy-H*.034);c.stroke();
  // indicatore del bersaglio fuori campo
  const tg=state.target;if(tg&&Number.isFinite(tg.x)){const dx=tg.x-state.x,dy=tg.y-state.y,a=Math.atan2(dx*(-Math.cos(camH)*-1)+0,1);const ang=Math.atan2(dx*Math.cos(camH)+dy*Math.sin(camH),-dx*Math.sin(camH)*-1*0+(dx*Math.sin(camH)-dy*Math.cos(camH)));const l=dx*Math.cos(camH)+dy*Math.sin(camH),d=dx*Math.sin(camH)-dy*Math.cos(camH);const sx=W/2+Math.max(-1,Math.min(1,Math.atan2(l,d)/1.1))*W*.45;c.fillStyle='rgba(127,255,225,.9)';c.beginPath();c.moveTo(sx,H*.12);c.lineTo(sx-8,H*.12-14);c.lineTo(sx+8,H*.12-14);c.fill();c.font=Math.round(H*.015)+'px monospace';c.textAlign='center';c.fillText(Math.round(Math.hypot(dx,dy))+' u',sx,H*.12+14)}
  {const vg=c.createRadialGradient(W/2,H*.42,Math.min(W,H)*.35,W/2,H*.45,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,3,10,.55)');c.fillStyle=vg;c.fillRect(0,0,W,H)}
   // montanti della cabina
   c.fillStyle='#0a1320';
  c.beginPath();c.moveTo(0,0);c.lineTo(W*.13,0);c.lineTo(W*.045,H*.74);c.lineTo(0,H*.84);c.closePath();c.fill();
  c.beginPath();c.moveTo(W,0);c.lineTo(W*.87,0);c.lineTo(W*.955,H*.74);c.lineTo(W,H*.84);c.closePath();c.fill();
  c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,H*.05);c.quadraticCurveTo(W/2,H*.085,0,H*.05);c.closePath();c.fill();
  c.strokeStyle='#27415d';c.lineWidth=2;c.beginPath();c.moveTo(W*.13,0);c.lineTo(W*.045,H*.74);c.moveTo(W*.87,0);c.lineTo(W*.955,H*.74);c.moveTo(0,H*.05);c.quadraticCurveTo(W/2,H*.085,W,H*.05);c.stroke();
  // rivetti sui montanti
  c.fillStyle='#31506f';for(let i=0;i<9;i++){const y=H*(.06+i*.085),x=W*(.1-i*.0075);c.fillRect(x,y,3,3);c.fillRect(W-x-3,y,3,3)}
  // plancia
  const dy=H*.7;const dg=c.createLinearGradient(0,dy,0,H);dg.addColorStop(0,'#0f1a2a');dg.addColorStop(1,'#05080f');c.fillStyle=dg;
  c.beginPath();c.moveTo(0,H*.84);c.lineTo(W*.045,H*.74);c.quadraticCurveTo(W/2,H*.68,W*.955,H*.74);c.lineTo(W,H*.84);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
  c.strokeStyle='#3b6a90';c.lineWidth=2;c.beginPath();c.moveTo(W*.045,H*.74);c.quadraticCurveTo(W/2,H*.68,W*.955,H*.74);c.stroke();
  // strumenti
  const t0=H*.72;c.font=Math.round(H*.018)+'px monospace';c.textAlign='left';c.fillStyle='#7fffe1';
  const hd=((camH*180/Math.PI)%360+360)%360;
  c.fillText('NAVE  '+(sh?.name||''),W*.1,t0+H*.05);c.fillStyle='#bfeeff';
  c.fillText('VEL   '+Math.round(speed)+' u/s',W*.1,t0+H*.08);c.fillText('ROTTA '+Math.round(hd)+'°',W*.1,t0+H*.11);
  const near=marks.filter(m=>m.n!=='Stella').sort((a,b)=>a.d-b.d)[0];c.fillStyle='#ffe197';c.fillText(near?'PIÙ VICINO  '+near.n+' · '+Math.round(near.d)+' u':'SPAZIO LIBERO',W*.1,t0+H*.14);
  // bussola
  c.save();c.translate(W*.82,t0+H*.085);c.strokeStyle='#3b6a90';c.beginPath();c.arc(0,0,H*.05,0,6.283);c.stroke();c.rotate(-camH);c.fillStyle='#ff6b6b';c.beginPath();c.moveTo(0,-H*.045);c.lineTo(-5,0);c.lineTo(5,0);c.fill();c.fillStyle='#bfeeff';c.beginPath();c.moveTo(0,H*.045);c.lineTo(-5,0);c.lineTo(5,0);c.fill();c.restore();
  // spie lampeggianti
  for(let i=0;i<6;i++){c.fillStyle=(Math.floor(t*2+i)%3===0)?'#ffd36e':'#3a2f17';c.fillRect(W*.4+i*W*.04,t0+H*.15,W*.02,5)}
  // riflesso sul vetro
  const gl=c.createLinearGradient(0,0,W,H*.5);gl.addColorStop(0,'rgba(180,220,255,.06)');gl.addColorStop(.4,'rgba(180,220,255,0)');c.fillStyle=gl;c.fillRect(0,0,W,H*.7);
 }
})();
