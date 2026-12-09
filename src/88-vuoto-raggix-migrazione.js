/* ───────── v6.31 · Fortezza: Sala del vuoto (−9), vetri a raggi X, la montagna che migra ─────────
   · −9 · 🌌 Sala del vuoto (ascensore di src/65): stanza di cemento con il pavimento di vetro; sotto non c'è la montagna
     ma lo spazio del sistema dove si trova l'ammiraglia (stella, pianeti, le tue navi). Trascina per guardare,
     tocca il vetro per sdraiarti a pancia in giù. API window.__fzVoid.
   · 🩻 vetri a raggi X (pulsante nella Fortezza, solo dentro): ciò che si vede dalle vetrate diventa una lastra:
     lo scheletro del gigante (ossa da drawGiant in src/49, S.xrayGiant), scheletri di leviatani in cielo, le ossa della montagna.
     window.__fzXray è chiamato da src/49 tra esterno e interno, così l'effetto resta nelle vetrate.
   · Migrazione: una volta per stagione (90 giorni), di notte, se possiedi un altro pianeta abitabile, la montagna si stacca e vola
     sotto l'orbita fino a lì; si assiste dal tetto (cinematica) e la Fortezza si riancora con la vista nuova (state.fortressHome). */
(function(){
 'use strict';
 const TAU=Math.PI*2,hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rgb=a=>'rgb('+a.map(v=>Math.round(v)).join(',')+')';
 const starCol=si=>{try{return stellarColors[systems[si].star%stellarColors.length]}catch(e){return '#ffe0a0'}};
 const planetCol=p=>{try{const row=biomeColors[(p.type||0)%biomeColors.length];return [row[1],row[3],row[5]]}catch(e){return [[80,90,120],[140,150,170],[200,210,220]]}};
 const full=()=>{const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:9700;background:#000;touch-action:none';const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block';el.appendChild(cv);document.body.appendChild(el);return {el,cv}};
 const btnCss='position:absolute;padding:9px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.3);background:rgba(10,12,18,.7);color:#e8eef7;font:bold 13px system-ui,sans-serif';

 /* ═════ Sala del vuoto ═════ */
 let V=null;
 function voidEnter(){if(V)return;const {el,cv}=full(),c=cv.getContext('2d');
  const up=document.createElement('button');up.textContent='⬆ Torna su';up.style.cssText=btnCss+';left:12px;bottom:24px';el.appendChild(up);
  const lie=document.createElement('button');lie.textContent='🛌 Sdraiati sul vetro';lie.style.cssText=btnCss+';right:12px;bottom:24px';el.appendChild(lie);
  const cap=document.createElement('div');cap.style.cssText='position:absolute;left:12px;right:12px;top:16px;text-align:center;color:#cfd8e8;font:12px/1.4 system-ui,sans-serif;text-shadow:0 1px 3px #000';el.appendChild(cap);
  const si=state.system,sys=systems[si],stars=Array.from({length:420},(_,i)=>({a:(hs(i*7+1)%6283)/1000,r:Math.sqrt((hs(i*13+5)%1000)/1000),s:.4+(hs(i*3)%100)/60,tw:(hs(i)%100)/16}));
  cap.textContent='Piano −9 · Sotto il vetro: '+(sys?sys.name:'lo spazio')+' · trascina per guardare';
  V={el,cv,c,yaw:0,pitch:.55,lie:0,lieT:0,t0:performance.now(),stars,si};
  let drag=null;el.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;drag={x:e.clientX,y:e.clientY,moved:0}});
  el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);V.yaw+=dx*.005;V.pitch=Math.max(.15,Math.min(1.2,V.pitch+dy*.004))});
  el.addEventListener('pointerup',e=>{if(drag&&drag.moved<8&&e.target.tagName!=='BUTTON')toggleLie();drag=null});
  const toggleLie=()=>{V.lieT=V.lieT?0:1;lie.textContent=V.lieT?'🧍 Alzati':'🛌 Sdraiati sul vetro'};
  lie.onclick=e=>{e.stopPropagation();toggleLie()};up.onclick=e=>{e.stopPropagation();voidExit()};
  try{window.__fzDuck&&window.__fzDuck(true)}catch(e){}
  const loop=()=>{if(!V)return;drawVoid();requestAnimationFrame(loop)};requestAnimationFrame(loop)}
 function voidExit(){if(!V)return;V.el.remove();V=null;try{window.__fzDuck&&window.__fzDuck(false)}catch(e){}}
 function drawVoid(){const {cv,c}=V,dpr2=Math.min(2,devicePixelRatio||1),Wd=cv.clientWidth,Hd=cv.clientHeight;if(cv.width!==Wd*dpr2){cv.width=Wd*dpr2;cv.height=Hd*dpr2}
  c.setTransform(dpr2,0,0,dpr2,0,0);const t=(performance.now()-V.t0)/1000;V.lie+=(V.lieT-V.lie)*.05;const L=V.lie;
  // prospettiva: il pavimento è un'ellisse di vetro; più guardi giù (pitch) più si apre
  const pitch=V.pitch+(1.45-V.pitch)*L,cx=Wd/2,cy=Hd*(.62-.12*pitch-.1*L),rx=Wd*(.42+.55*L),ry=rx*Math.sin(pitch)*(1-.25*L);
  // cemento della stanza
  c.fillStyle='#1b1c1f';c.fillRect(0,0,Wd,Hd);
  const g=c.createLinearGradient(0,0,0,Hd);g.addColorStop(0,'#2a2b2e');g.addColorStop(1,'#141517');c.fillStyle=g;c.globalAlpha=1-L;c.fillRect(0,0,Wd,Hd);c.globalAlpha=1;
  // casseforme sulle pareti
  c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let k=-6;k<=6;k++){const x=cx+k*Wd*.12+Math.sin(V.yaw)*30;c.beginPath();c.moveTo(x,0);c.lineTo(x+(x-cx)*.3,cy-ry);c.stroke()}
  // il vetro: dentro c'è lo spazio
  c.save();c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.clip();
  c.fillStyle='#02030a';c.fillRect(0,0,Wd,Hd);
  const rot=V.yaw+t*.004;
  for(const s of V.stars){const a=s.a+rot,x=cx+Math.cos(a)*s.r*rx*1.3,y=cy+Math.sin(a)*s.r*ry*1.3;c.globalAlpha=.4+.4*Math.sin(t*1.5+s.tw);c.fillStyle='#e8f0ff';c.fillRect(x,y,s.s,s.s)}c.globalAlpha=1;
  // la stella del sistema e i pianeti in orbita, visti dall'alto
  const sys=systems[V.si];if(sys){const sc=starCol(V.si),sx=cx+Math.cos(rot)*rx*.05,sy=cy+Math.sin(rot)*ry*.05,sr=Math.max(6,rx*.06);
   const halo=c.createRadialGradient(sx,sy,0,sx,sy,sr*7);halo.addColorStop(0,sc);halo.addColorStop(.2,sc+'88');halo.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=halo;c.beginPath();c.arc(sx,sy,sr*7,0,TAU);c.fill();
   c.fillStyle='#fff';c.beginPath();c.arc(sx,sy,sr,0,TAU);c.fill();
   const ps=(sys.planets||[]).filter(p=>!p.gone);const maxO=Math.max(1,...ps.map(p=>p.orbit||1));
   ps.forEach((p,i)=>{const o=(p.orbit||i+1)/maxO*.88,a=rot*2+(hs(p.id*31+V.si)%628)/100+t*.02/(o+.2),px=sx+Math.cos(a)*rx*o,py=sy+Math.sin(a)*ry*o,pr=Math.max(2,(p.size||8)*rx/420);
    c.strokeStyle='rgba(160,180,220,.12)';c.beginPath();c.ellipse(sx,sy,rx*o,ry*o,0,0,TAU);c.stroke();
    const [d,m,l]=planetCol(p),gp=c.createRadialGradient(px-pr*.4,py-pr*.4,pr*.1,px,py,pr);gp.addColorStop(0,rgb(l));gp.addColorStop(.5,rgb(m));gp.addColorStop(1,rgb(d.map(v=>v*.5)));c.fillStyle=gp;c.beginPath();c.arc(px,py,pr,0,TAU);c.fill();
    if(pr>5){c.fillStyle='rgba(220,230,255,.75)';c.font='10px system-ui';c.textAlign='center';c.fillText(p.name,px,py+pr+11)}});
   // l'ammiraglia, un puntino che si muove davvero
   try{const R0=Math.max(...ps.map(p=>{const q=planetPos(p);return Math.hypot(q.x,q.y)}),1)/.88,fx=sx+Math.cos(rot)*(state.x/R0)*rx-Math.sin(rot)*(state.y/R0)*rx,fy=sy+Math.sin(rot)*(state.x/R0)*ry+Math.cos(rot)*(state.y/R0)*ry;
    c.fillStyle='#7fffd4';c.beginPath();c.arc(fx,fy,2.5,0,TAU);c.fill();c.strokeStyle='rgba(127,255,212,.5)';c.beginPath();c.arc(fx,fy,6+2*Math.sin(t*3),0,TAU);c.stroke()}catch(e){}}
  // riflessi sul vetro
  const rf=c.createLinearGradient(cx-rx,cy-ry,cx+rx,cy+ry);rf.addColorStop(0,'rgba(255,255,255,.07)');rf.addColorStop(.5,'rgba(255,255,255,0)');rf.addColorStop(1,'rgba(255,255,255,.04)');c.fillStyle=rf;c.fillRect(0,0,Wd,Hd);
  c.restore();
  // telaio d'acciaio e bordo di cemento
  c.strokeStyle='#4a4d52';c.lineWidth=Math.max(3,rx*.025);c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.stroke();
  c.strokeStyle='rgba(255,220,160,.25)';c.lineWidth=1;c.beginPath();c.ellipse(cx,cy,rx+6,ry+4,0,0,TAU);c.stroke();
  // i tuoi piedi, se stai in piedi; le mani sul vetro, se sei sdraiato
  if(L<.5){c.fillStyle='rgba(20,18,16,'+(.9-L).toFixed(2)+')';for(const sg of [-1,1]){c.beginPath();c.ellipse(cx+sg*24,Hd-30,16,30,sg*.1,0,TAU);c.fill()}}
  else{c.fillStyle='rgba(230,200,180,'+((L-.5)*.5).toFixed(2)+')';for(const sg of [-1,1]){c.beginPath();c.ellipse(cx+sg*Wd*.32,Hd*.82,22,30,sg*.4,0,TAU);c.fill()}}}
 window.__fzVoid={enter:voidEnter,exit:voidExit};

 /* ═════ Vetri a raggi X ═════ */
 function xray(c,S,o){const {RW,RH,F,cam}=o,t=performance.now()/1000;
  c.save();
  // la lastra: niente colore, tutto scuro e azzurrino
  c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,RW,RH);
  c.globalCompositeOperation='multiply';c.fillStyle='#2b4766';c.fillRect(0,0,RW,RH);
  c.globalCompositeOperation='source-over';
  const bone=a=>'rgba(225,240,255,'+a+')';c.lineCap='round';c.lineJoin='round';
  // le ossa della montagna: costole fossili enormi sotto l'orizzonte
  const hy=RH/2+Math.tan(cam.pitch||0)*F,off=-((cam.yaw||0)%TAU)*F*.6;
  c.strokeStyle=bone(.22);c.lineWidth=Math.max(2,F*.03);
  for(let k=-6;k<=6;k++){const x=((k*F*.55+off)%(F*7)+F*7)%(F*7)-F*1.5;c.beginPath();c.moveTo(x,hy+F*.05);c.quadraticCurveTo(x+F*.35,hy+F*.45,x+F*.08,RH+20);c.stroke()}
  c.lineWidth=Math.max(3,F*.05);c.beginPath();for(let x=-20;x<=RW+20;x+=8){const y=hy+F*.12+Math.sin((x-off)*.01)*F*.03;x===-20?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
  c.fillStyle=bone(.18);for(let x=((off%40)+40)%40-40;x<RW+40;x+=40){c.beginPath();c.ellipse(x,hy+F*.12,F*.04,F*.025,0,0,TAU);c.fill()}
  // scheletri di leviatani che nuotano in cielo
  for(let k=0;k<3;k++){const ph=t*.015+k*2.1,ax=((ph*F*1.4+k*F*2.3+off*.5)%(RW+F*2))-F,ay=hy-F*(.45+.22*k)+Math.sin(t*.2+k)*F*.04,len=F*(.7+.25*k),dir=k%2?-1:1;
   c.strokeStyle=bone(.32);c.lineWidth=Math.max(1,F*.012);const pts=[];for(let i=0;i<=16;i++){const u=i/16,x=ax+dir*u*len,y=ay+Math.sin(u*5+t*.8+k)*F*.02;pts.push([x,y,u])}
   c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
   for(const [x,y,u] of pts){const rh=Math.sin(Math.PI*Math.min(1,u*1.3))*F*.07*(u<.15?.4:1);if(u>.12&&u<.8){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-dir*F*.02,y-rh*.6,x-dir*F*.01,y-rh);c.moveTo(x,y);c.quadraticCurveTo(x-dir*F*.02,y+rh*.6,x-dir*F*.01,y+rh);c.stroke()}c.fillStyle=bone(.35);c.beginPath();c.arc(x,y,Math.max(1,F*.006),0,TAU);c.fill()}
   const [hx,hy2]=pts[0];c.strokeStyle=bone(.4);c.beginPath();c.ellipse(hx-dir*F*.04,hy2,F*.06,F*.03,0,0,TAU);c.stroke();c.beginPath();c.arc(hx-dir*F*.05,hy2-F*.008,F*.008,0,TAU);c.stroke()}
  // il gigante: ossa dentro la sagoma
  const G=o.giant;if(G){c.strokeStyle=bone(.85);
   for(const it of G.items){const w=Math.max(1,it.w*F/it.z*.22);c.lineWidth=w;c.beginPath();c.moveTo(it.q0.x,it.q0.y);c.lineTo(it.q1.x,it.q1.y);c.stroke();c.fillStyle=bone(.9);for(const q of [it.q0,it.q1]){c.beginPath();c.arc(q.x,q.y,w*.9,0,TAU);c.fill()}}
   const sp=G.spine;if(sp.length>2){c.lineWidth=Math.max(1,F/sp[0].z*1.2);for(let i=1;i<sp.length-1;i++){const q=sp[i],r=F/q.z*(i<6?9:5);c.strokeStyle=bone(.7);c.beginPath();c.ellipse(q.x,q.y,r,r*.18,0,0,TAU);c.stroke()}}
   const h=G.head;if(h){const R=9*F/h.z;c.strokeStyle=bone(.9);c.lineWidth=Math.max(1,R*.08);c.beginPath();c.ellipse(h.x,h.y,R*1.4,R*.95,0,0,TAU);c.stroke();c.fillStyle='rgba(0,0,0,.7)';for(const sg of [-1,1]){c.beginPath();c.ellipse(h.x+sg*R*.45,h.y-R*.05,R*.26,R*.2,0,0,TAU);c.fill()}
    c.strokeStyle=bone(.8);c.beginPath();for(let k=-4;k<=4;k++){c.moveTo(h.x+k*R*.12,h.y+R*.45);c.lineTo(h.x+k*R*.12,h.y+R*.62)}c.stroke()}}
  // grana della lastra
  c.fillStyle='rgba(200,230,255,.035)';for(let i=0;i<120;i++){c.fillRect((hs(i*7+((t*12)|0))%1000)/1000*RW,(hs(i*13+((t*12)|0))%1000)/1000*RH,1,1)}
  c.restore()}
 window.__fzXray=xray;
 // il pulsante
 let xbtn=null;setInterval(()=>{try{const root=document.getElementById('fortress');if(!root)return;
  if(!xbtn){const ref=root.querySelector('#fzphoto');if(!ref)return;xbtn=document.createElement('button');xbtn.id='fzxray';xbtn.title='Vetri a raggi X';xbtn.textContent='🩻';ref.after(xbtn);
   xbtn.addEventListener('click',e=>{e.stopPropagation();const S=window.fortressScene&&window.fortressScene();if(!S)return;S.xray=!S.xray;xbtn.style.filter=S.xray?'drop-shadow(0 0 6px #8cf)':'';try{toast(S.xray?'🩻 Le vetrate mostrano le ossa di ciò che c’è fuori':'🩻 Vetri normali')}catch(err){}})}
  const S=window.fortressScene&&window.fortressScene(),inside=!!S&&!S.outside&&!S.pool&&!S.modules&&!root.classList.contains('landscape');xbtn.style.display=inside?'':'none'}catch(e){}},700);

 /* ═════ La montagna migra ═════ */
 const season=()=>Math.floor((state.day||0)/90);
 function candidates(){const cur=state.fortressHome;return (state.owned||[]).filter(k=>{if(k===cur)return false;const [si,pi]=k.split(':').map(Number),p=systems[si]&&systems[si].planets[pi];return p&&!p.gone&&!p.atmosphereOnly&&p.world!=='gas'})}
 let flying=false;
 setInterval(()=>{try{if(flying||!state||!state.ships)return;const S=window.fortressScene&&window.fortressScene();if(!S||S.pool||S.modules)return;
  const M=state.fzMigr??={season:season()};if(season()<=M.season)return;
  const sky=window.__fzSky&&window.__fzSky();if(!sky||sky.sun.dayL>.15)return; // solo di notte
  const C=candidates();if(!C.length){M.season=season();return}
  const key=C[hs(season()*31+C.length)%C.length];M.season=season();migrate(key)}catch(e){}},5000);
 function migrate(key){flying=true;const [si,pi]=key.split(':').map(Number),p=systems[si].planets[pi],from=state.fortressHome,fromP=(()=>{try{const [a,b]=from.split(':').map(Number);return systems[a].planets[b]}catch(e){return null}})();
  const {el,cv}=full(),c=cv.getContext('2d'),cap=document.createElement('div');cap.style.cssText='position:absolute;left:14px;right:14px;bottom:40px;text-align:center;color:#e8eef7;font:14px/1.5 system-ui,sans-serif;text-shadow:0 1px 4px #000;transition:opacity 1s';el.appendChild(cap);
  const lines=['Un tremito sale dalla roccia. Il cemento geme.','La montagna si stacca dal suolo.','Sali sul tetto. Il vento è freddo e sa di ferro.','Sotto, tra le nuvole, scorre il mondo che lasci.','Davanti si allarga '+p.name+'.','La Fortezza si riancora. Nuova vista, stessa casa.'];
  const T0=performance.now(),DUR=16000,clouds=Array.from({length:70},(_,i)=>({x:(hs(i*7)%1000)/1000,y:(hs(i*11)%1000)/1000,s:.4+(hs(i*3)%100)/100,l:i%3}));
  const [d1,m1,l1]=fromP?planetCol(fromP):planetCol(p),[d2,m2,l2]=planetCol(p);
  try{window.__fzDuck&&window.__fzDuck(true)}catch(e){}try{toast('🏔️ La Fortezza della solitudine migra verso '+p.name)}catch(e){}
  const loop=()=>{const now=performance.now(),k=Math.min(1,(now-T0)/DUR),dpr2=Math.min(2,devicePixelRatio||1),Wd=cv.clientWidth,Hd=cv.clientHeight;if(cv.width!==Wd*dpr2){cv.width=Wd*dpr2;cv.height=Hd*dpr2}c.setTransform(dpr2,0,0,dpr2,0,0);
   const t=(now-T0)/1000,mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),u=Math.max(0,Math.min(1,(k-.35)/.4));
   // cielo notturno, stelle
   const g=c.createLinearGradient(0,0,0,Hd);g.addColorStop(0,'#03050d');g.addColorStop(.6,'#0b1326');g.addColorStop(1,rgb(mix(d1,d2,u).map(v=>v*.35)));c.fillStyle=g;c.fillRect(0,0,Wd,Hd);
   for(let i=0;i<160;i++){c.fillStyle='rgba(230,240,255,'+(.3+.3*Math.sin(t*2+i)).toFixed(2)+')';c.fillRect((hs(i*5)%1000)/1000*Wd,(hs(i*9)%1000)/1000*Hd*.6,1,1)}
   // il pianeta sotto: curvatura all'orizzonte, i colori cambiano a metà viaggio
   const R=Wd*3.2,pcx=Wd/2,pcy=Hd*.78+R-k*Hd*.08,gp=c.createRadialGradient(pcx,pcy-R*.98,R*.05,pcx,pcy,R);gp.addColorStop(0,rgb(mix(l1,l2,u)));gp.addColorStop(.3,rgb(mix(m1,m2,u)));gp.addColorStop(1,rgb(mix(d1,d2,u).map(v=>v*.4)));
   c.fillStyle=gp;c.beginPath();c.arc(pcx,pcy,R,0,TAU);c.fill();c.strokeStyle='rgba(140,190,255,.35)';c.lineWidth=6;c.beginPath();c.arc(pcx,pcy,R+3,0,TAU);c.stroke();
   // nuvole che scorrono sotto e attorno
   for(const cl of clouds){const sp=(cl.l+1)*.06,x=((cl.x-t*sp)%1+1)%1*Wd*1.4-Wd*.2,y=Hd*(.55+cl.y*.45),w=Wd*.25*cl.s*(cl.l+1)*.6;c.fillStyle='rgba(200,210,230,'+(.05+cl.l*.05).toFixed(2)+')';c.beginPath();c.ellipse(x,y,w,w*.22,0,0,TAU);c.fill()}
   // il bordo del tetto, in primo piano
   c.fillStyle='#16171a';c.beginPath();c.moveTo(0,Hd);c.lineTo(0,Hd*.9);c.lineTo(Wd*.3,Hd*.86);c.lineTo(Wd,Hd*.88);c.lineTo(Wd,Hd);c.fill();c.fillStyle='#2a2c30';c.fillRect(0,Hd*.86-2,Wd,3);
   // tremolio all'inizio e all'arrivo
   const shake=(k<.08||k>.92)?Math.sin(t*40)*2:0;el.style.transform='translateY('+shake.toFixed(1)+'px)';
   const li=Math.min(lines.length-1,Math.floor(k*lines.length));if(cap.textContent!==lines[li])cap.textContent=lines[li];
   if(k<1)requestAnimationFrame(loop);else finish()};
  const finish=()=>{el.remove();flying=false;try{window.__fzDuck&&window.__fzDuck(false)}catch(e){}
   state.fortressHome=key;try{window.closeFortress();window.openFortress(si,pi,{classic:true});if(!(window.fortressScene&&window.fortressScene())){throw 0}}catch(e){state.fortressHome=from;try{const [a,b]=from.split(':').map(Number);window.openFortress(a,b,{classic:true})}catch(e2){}}
   try{log('🏔️ La Fortezza della solitudine si è spostata su '+p.name)}catch(e){}try{window.__live&&window.__live.deed('fortress','ha visto la sua Fortezza volare fino a '+p.name)}catch(e){}try{save(0,false)}catch(e){}};
  el.addEventListener('pointerdown',()=>{},{passive:true});requestAnimationFrame(loop)}
 window.__fzMigrate=k=>migrate(k||candidates()[0]);
})();
