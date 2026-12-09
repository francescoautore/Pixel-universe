/* ═══ v5.9.16 · Hangar sotto la montagna ═══
   Dalla galleria della Fortezza un ascensore scende nella roccia fino a un hangar enorme dove è ormeggiata la tua
   nave. Toccandola il tetto dell'hangar si apre, la nave sale verso il cielo e si esce sulla mappa del sistema.
   Alla prima partita si comincia dentro la Fortezza. ═══ */
(function(){
 'use strict';
 const TAU=Math.PI*2,R=Math.random;
 let el,cv,c,cvF,cF,raf=0,last=0,H=null,actx=null,noise=null;
 const LH=320;let LW=180;
 function snd(kind){try{
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  let mix=1;try{if(typeof audioMix==='function')mix=audioMix().sfx}catch(e){}
  if(!noise){noise=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=actx.currentTime,src=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();src.buffer=noise;src.loop=true;
  const D={rumble:[120,3.2,.22],door:[900,.7,.08],hatch:[200,2.6,.25],launch:[260,4.2,.4]}[kind]||[300,1,.1];
  f.type='lowpass';f.frequency.setValueAtTime(D[0],t);if(kind==='launch')f.frequency.linearRampToValueAtTime(1400,t+2.2);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(D[2]*mix,t+.15);g.gain.linearRampToValueAtTime(0,t+D[1]);
  src.connect(f);f.connect(g);g.connect(actx.destination);src.start(t);src.stop(t+D[1]+.05);
  if(kind==='door'||kind==='hatch'){const o=actx.createOscillator(),og=actx.createGain();o.type='triangle';o.frequency.setValueAtTime(kind==='door'?660:220,t);o.frequency.linearRampToValueAtTime(kind==='door'?440:180,t+.4);og.gain.setValueAtTime(.05*mix,t);og.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(og);og.connect(actx.destination);o.start(t);o.stop(t+.55)}
 }catch(e){}}
 function shipSprite(){try{return spriteForShip(state.ships[0],0)}catch(e){return null}}
 function sky(){try{const S=window.fortressScene&&window.fortressScene();const p=S&&S.env&&S.env.pal;if(p&&p.sky)return p.sky}catch(e){}return null}
 function build(){
  const st=document.createElement('style');st.textContent='#fzHangar{position:fixed;inset:0;z-index:125;display:none;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}#fzHangar.on{display:block}#fzHangar canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}#fzHangar .hx{position:absolute;top:10px;left:10px;padding:6px 12px;border:1px solid #556;border-radius:8px;background:#14161cdd;color:#eee;font:13px monospace;cursor:pointer}#fzHangar .hy{position:absolute;top:10px;right:10px;padding:6px 12px;border:1px solid #556;border-radius:8px;background:#14161cdd;color:#eee;font:13px monospace;cursor:pointer;display:none}#fzHangar .hc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;gap:10px;min-width:220px;padding:14px;border:1px solid #6a5a44;border-radius:12px;background:#121014ee;color:#ffd890;font:14px monospace;text-align:center}#fzHangar .hc.on{display:flex}#fzHangar .hc button{padding:12px;border:1px solid #806a4a;border-radius:8px;background:#2a2218;color:#ffe2b0;font:14px monospace;cursor:pointer}#fzHangar .hm{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#ffd890;font:13px monospace;text-shadow:0 1px 2px #000;pointer-events:none}';
  document.head.appendChild(st);
  el=document.createElement('div');el.id='fzHangar';el.innerHTML='<canvas></canvas><div class="hx">⬆ Torna su</div><div class="hy"></div><div class="hm"></div><div class="hc"><b>ASCENSORE</b><button data-f="pool">−6 · 🏊 Piscina</button><button data-f="void">−9 · 🌌 Sala del vuoto</button><button data-f="hangar">−12 · 🚀 Hangar</button><button data-f="stay">✕ Resta nella galleria</button></div>';document.body.appendChild(el);
  cv=el.querySelector('canvas');c=cv.getContext('2d');
  // v6.13: volti dei personaggi a piena risoluzione (come nei ritratti della mappa) sopra la scena in pixel
  cvF=document.createElement('canvas');cvF.className='hf';cvF.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';cv.after(cvF);cF=cvF.getContext('2d');
  el.querySelector('.hx').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(!H)return;if(H.ph==='pool'&&window.__fzPool&&window.__fzPool.swim()){window.__fzPool.leaveWater();return}if(H.ph==='hangar'||H.ph==='pool')goUp()});
  el.querySelector('.hy').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(!H)return;if(H.ph==='hangar')ride('pool');else if(H.ph==='pool')ride('hangar')});
  el.querySelectorAll('.hc button').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(!H||H.ph!=='choose')return;el.querySelector('.hc').classList.remove('on');const f=b.dataset.f;if(f==='stay'){close();return}ride(f)}));
  window.__fzPoolUi=()=>ui();
  el.addEventListener('pointerdown',e=>{if(e.target.classList.contains('hx')||!H)return;e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*LW/r.width,y=(e.clientY-r.top)*LH/r.height;tap(x,y)});
  addEventListener('resize',fit);
 }
 function fit(){if(!el)return;try{const dp=window.devicePixelRatio||1;cvF.width=Math.round(innerWidth*dp);cvF.height=Math.round(innerHeight*dp)}catch(e){}LW=Math.max(180,Math.min(640,Math.round(LH*innerWidth/Math.max(1,innerHeight))));cv.width=LW;cv.height=LH;c.imageSmoothingEnabled=false}
 function msg(t){el.querySelector('.hm').textContent=t||''}
 function open(){
  if(!el)build();el.classList.add('on');fit();
  H={ph:'choose',from:0,to:-12,dest:'hangar',t:0,dir:1,crew:[...Array(7)].map((_,i)=>({x:R()*LW,y:250+R()*50,v:(R()<.5?-1:1)*(8+R()*10),c:['#ffd35a','#ff8a3a','#5ad7ff','#9cff7a'][i%4]})),dust:[],sparks:[],shipY:0,shipS:1,hatch:0};
  el.querySelector('.hx').style.display='none';el.querySelector('.hy').style.display='none';msg('');el.querySelector('.hc').classList.add('on');
  try{window.__fzDuck&&window.__fzDuck(true)}catch(e){}
  last=0;if(!raf)raf=requestAnimationFrame(frame);
 }
 const FLOOR={pool:-6,void:-9,hangar:-12};
 // corsa dell'ascensore verso un piano (dal piano in cui sei)
 function ride(dest){const from=H.ph==='pool'?-6:H.ph==='hangar'?-12:0;if(H.ph==='pool'&&window.__fzPool)window.__fzPool.stop();
  H.from=from;H.to=FLOOR[dest];H.dest=dest;H.ph='elev';H.t=0;H.off=0;ui(true);msg('');snd('door');setTimeout(()=>snd('rumble'),650)}
 function goUp(){if(H.ph==='pool'&&window.__fzPool)window.__fzPool.stop();H.from=H.ph==='pool'?-6:-12;H.to=0;H.ph='elevUp';H.t=0;ui(true);msg('');snd('door');setTimeout(()=>snd('rumble'),600)}
 function ui(hide){const hx=el.querySelector('.hx'),hy=el.querySelector('.hy');if(hide||!H||H.venue){hx.style.display='none';hy.style.display='none';return}
  if(H.ph==='pool'){const sw=window.__fzPool&&window.__fzPool.swim();hx.style.display='';hx.textContent=sw?'🧍 Esci dall’acqua':'⬆ Torna su';hy.style.display=sw?'none':'';hy.textContent='⬇ Hangar';msg(window.__fzPool?window.__fzPool.hint():'')}
  else if(H.ph==='hangar'){hx.style.display='';hx.textContent='⬆ Torna su';hy.style.display='';hy.textContent='⬆ Piscina'}
  else{hx.style.display='none';hy.style.display='none'}}
 function close(){if(!el)return;HS.actors=[];try{window.__fzPool&&window.__fzPool.stop()}catch(e){}try{window.__fzDuck&&window.__fzDuck(false)}catch(e){}el.querySelector('.hc').classList.remove('on');el.classList.remove('on');if(raf)cancelAnimationFrame(raf);raf=0;H=null}
 function shipRect(){const sp=shipSprite();const w=LW*.42,h=sp?w*sp.height/sp.width:w*1.15;return {x:LW/2-w/2,y:200-h/2+H.shipY,w,h,sp}}
 function tap(x,y){
  if(H.venue)return;
  if(H.ph==='pool'){if(window.__fzPool&&window.__fzPool.tap(x,y))ui();return}
  if(H.ph!=='hangar')return;const r=shipRect();
  if(x>r.x-10&&x<r.x+r.w+10&&y>r.y-10&&y<r.y+r.h+10){H.ph='open';H.t=0;el.querySelector('.hx').style.display='none';msg('Apertura del tetto dell’hangar…');snd('hatch')}
 }
 function launchOut(){
  try{state.hangarLaunches=(state.hangarLaunches||0)+1}catch(e){}
  const S=window.fortressScene&&window.fortressScene(),si=S?S.si:state.system,pi=S?S.pi:0;
  close();try{window.closeFortress&&window.closeFortress()}catch(e){}
  try{if(typeof surfacePlanet!=='undefined'&&surfacePlanet!==null)leaveSurface(true)}catch(e){}
  try{
   state.mode='system';if(state.system!==si){state.system=si}
   const p=systems[si].planets[pi],pos=planetPos(p),r=p.size*systemPlanetScale+80;state.x=pos.x+r;state.y=pos.y;state.heading=-Math.PI/2;state.target=null;state.autopilot=false;
   if(typeof resetSystemCamera==='function')resetSystemCamera();
  }catch(e){}
  try{toast('🚀 Decollo dall’hangar della Fortezza')}catch(e){}
  try{save(0,false)}catch(e){}
 }
 function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!H)return;H.t+=dt;
  const W=LW;c.setTransform(1,0,0,1,0,0);try{cF.clearRect(0,0,cvF.width,cvF.height)}catch(e){}
  if(H.ph==='choose'){drawElevator(0,false);return}
  if(H.ph==='pool'){window.__fzPool.draw(c,W,LH,dt);if(((H.t*2)|0)!==H.lastUi){H.lastUi=(H.t*2)|0;ui()}return}
  if(H.ph==='elev'||H.ph==='elevUp'){drawElevator(H.t,H.to>H.from);
   if(H.t>3.6){if(H.ph==='elev'){if(H.dest==='void'&&window.__fzVoid){snd('door');close();window.__fzVoid.enter();return}if(H.dest==='pool'&&window.__fzPool3D){snd('door');close();window.__fzPool3D.enter();return}else if(H.dest==='pool'&&window.__fzPool){H.ph='pool';H.t=0;snd('door');window.__fzPool.start();ui()}else{H.ph='arrive';H.t=0;snd('door')}}else{close();return}}}
  else{
   // v6.20 · il set di una scena resta aperto senza scena in corso (la regia non l'ha richiuso): diventa l'hangar vero,
   // così si può toccare la nave o tornare su invece di restare bloccati
   if(H.venue){const busy=(()=>{try{return !!novelSceneRun}catch(e){return false}})();H.idle=busy?0:(H.idle||0)+dt;
    if(H.idle>2.5&&(H.theme||'home')==='home'){H.venue=false;H.ph='hangar';H.t=0;try{state.hangarVisits=(state.hangarVisits||0)+1}catch(e){}ui();msg('Tocca la nave per decollare')}}
   drawHangar(dt);
   if(H.ph==='arrive'){if(!H.counted){H.counted=1;try{state.hangarVisits=(state.hangarVisits||0)+1}catch(e){}}if(H.t>1){H.ph='hangar';H.t=0;ui();msg('Tocca la nave per decollare')}}
   else if(H.ph==='open'){H.hatch=Math.min(1,H.t/2.4);if(H.t>2.6){H.ph='launch';H.t=0;msg('');snd('launch')}}
   else if(H.ph==='launch'){const k=H.t;H.shipY=-Math.pow(Math.max(0,k-.6),2)*70;H.shipS=Math.max(.05,1-Math.max(0,k-.6)*.32);if(k>3.4){H.ph='out';H.t=0}}
   else if(H.ph==='out'){c.fillStyle='rgba(255,255,255,'+Math.min(1,H.t/.6)+')';c.fillRect(0,0,W,LH);if(H.t>.8){launchOut();return}}
  }
 }
 // cabina dell'ascensore: porte che si chiudono, la roccia scorre, porte che si aprono
 function drawElevator(t,up){
  const W=LW;c.fillStyle='#0b0c10';c.fillRect(0,0,W,LH);
  // pozzo con strati di roccia che scorrono
  const sp=(t<.8?0:t>3.1?0:1)*(up?-1:1);H.off=(H.off||0)+sp*160*(1/60);
  for(let y=-40;y<LH+40;y+=20){const yy=((y+H.off)%(LH+40)+LH+40)%(LH+40)-20;c.fillStyle=((Math.floor((y+H.off)/20))%2)?'#3a3430':'#2e2926';c.fillRect(W*.2,yy,W*.6,20);
   c.fillStyle='rgba(255,200,120,.5)';if(Math.floor((y+H.off)/20)%7===0)c.fillRect(W*.2,yy+8,W*.6,2)}
  // vetro della cabina e telaio
  c.fillStyle='rgba(120,160,200,.08)';c.fillRect(W*.2,40,W*.6,LH-80);c.strokeStyle='#666c78';c.lineWidth=3;c.strokeRect(W*.2,40,W*.6,LH-80);
  // porte: chiuse durante la corsa
  const closed=t<.7?t/.7:t>3.0?Math.max(0,1-(t-3.0)/.6):1,dw=W*.3*closed;
  c.fillStyle='#9aa2ae';c.fillRect(W*.2,40,dw,LH-80);c.fillRect(W*.8-dw,40,dw,LH-80);c.fillStyle='#6b7280';c.fillRect(W*.2+dw-2,40,2,LH-80);c.fillRect(W*.8-dw,40,2,LH-80);
  // indicatore di piano
  const fr=H.from??0,to=H.to??-12,floor=Math.round(fr+(to-fr)*Math.min(1,t/3));
  c.fillStyle='#000';c.fillRect(W/2-24,12,48,20);c.fillStyle='#ff9a3a';c.font='bold 12px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText((up?'▲ ':'▼ ')+(floor===0?'T':floor),W/2,22);
  if(sp){const sh=(R()-.5)*1.5;c.translate(sh,0)}
 }
 // l'hangar scavato nella montagna
 function drawHangar(dt){
  const W=LW,h=LH,o=H.hatch||0;
  // cielo visibile dal tetto che si apre
  const skyCol=sky();
  const g=c.createLinearGradient(0,0,0,90);g.addColorStop(0,skyCol?'rgb('+skyCol.join(',')+')':'#3a6ea8');g.addColorStop(1,'#9cc4e8');c.fillStyle=g;c.fillRect(W*.15,0,W*.7,70);
  // pareti di roccia in prospettiva
  c.fillStyle='#24201e';c.fillRect(0,0,W,h);
  c.fillStyle='#2f2a27';c.beginPath();c.moveTo(0,0);c.lineTo(W*.15,70);c.lineTo(W*.15,230);c.lineTo(0,h);c.fill();c.beginPath();c.moveTo(W,0);c.lineTo(W*.85,70);c.lineTo(W*.85,230);c.lineTo(W,h);c.fill();
  c.fillStyle='#3a3431';c.fillRect(W*.15,70,W*.7,160);
  for(let i=0;i<18;i++){c.fillStyle='rgba(0,0,0,.18)';c.fillRect((i*53)%W,(i*37)%230,6+(i%4)*5,3)}
  // pavimento con segnaletica
  c.fillStyle='#4a4d52';c.beginPath();c.moveTo(W*.15,230);c.lineTo(W*.85,230);c.lineTo(W,h);c.lineTo(0,h);c.fill();
  c.strokeStyle='#e6c040';c.lineWidth=2;c.beginPath();c.ellipse(W/2,255,W*.28,22,0,0,TAU);c.stroke();
  for(let i=0;i<8;i++){c.fillStyle=i%2?'#e6c040':'#222';c.fillRect(W*.15+i*W*.0875,228,W*.0875,4)}
  // tetto: due ante che scorrono
  const hw=W*.35*(1-o);c.fillStyle='#55504b';c.fillRect(W*.15,0,hw,70);c.fillRect(W*.85-hw,0,hw,70);
  c.fillStyle='#e6c040';for(let i=0;i<6;i++){c.fillRect(W*.15+hw-6,i*12,6,6);c.fillRect(W*.85-hw,i*12+6,6,6)}
  c.fillStyle='#1b1816';c.fillRect(0,66,W,6);
  // fari e lampeggianti
  for(const lx of [W*.22,W*.5,W*.78]){const gr=c.createRadialGradient(lx,74,1,lx,200,120);gr.addColorStop(0,'rgba(255,240,200,.35)');gr.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=gr;c.beginPath();c.moveTo(lx-4,74);c.lineTo(lx-50,h);c.lineTo(lx+50,h);c.lineTo(lx+4,74);c.fill()}
  if(H.ph==='open'||H.ph==='launch'){const a=H.t*6;for(const lx of [W*.17,W*.83]){c.fillStyle='rgba(255,150,40,'+(.5+.5*Math.sin(a))+')';c.beginPath();c.arc(lx,80,5,0,TAU);c.fill()}
   if(R()<.6)H.dust.push({x:W*.15+R()*W*.7,y:70,v:20+R()*40})}
  for(const d of H.dust){d.y+=d.v*dt}H.dust=H.dust.filter(d=>d.y<h);c.fillStyle='rgba(200,190,170,.6)';for(const d of H.dust)c.fillRect(d.x|0,d.y|0,1,2);
  // gru e piattaforme laterali
  c.fillStyle='#6b5a2a';c.fillRect(W*.18,120,4,110);c.fillRect(W*.18,120,W*.18,4);c.fillStyle='#333';c.fillRect(W*.34,124,1,24);
  c.fillStyle='#3d4047';c.fillRect(W*.7,190,W*.12,40);c.fillStyle='#ffd35a';c.fillRect(W*.72,196,6,4);c.fillRect(W*.76,196,6,4);
  // equipaggio che cammina
  for(const p of H.crew){p.x+=p.v*dt;if(p.x<W*.1||p.x>W*.9)p.v*=-1;c.fillStyle='#1a1a1a';c.fillRect(p.x|0,(p.y-6)|0,3,6);c.fillStyle=p.c;c.fillRect(p.x|0,(p.y-5)|0,3,3);c.fillStyle='#e8c8a0';c.fillRect(p.x|0,(p.y-8)|0,3,2)}
  // la nave ormeggiata
  const r=shipRect(),s=H.shipS||1,cx=r.x+r.w/2,cy=r.y+r.h/2;
  if(H.ph==='launch'){const k=Math.min(1,H.t);for(let i=0;i<6;i++)H.sparks.push({x:cx+(R()-.5)*r.w*.3*s,y:cy+r.h*.45*s,vx:(R()-.5)*40,vy:40+R()*60,t:.6});
   c.translate((R()-.5)*2*k,(R()-.5)*2*k)}
  for(const p of H.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}H.sparks=H.sparks.filter(p=>p.t>0);for(const p of H.sparks){c.fillStyle='rgba(255,'+(150+Math.round(p.t*150))+',80,'+Math.min(1,p.t*2)+')';c.fillRect(p.x|0,p.y|0,2,2)}
  c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(W/2,255,r.w*.42*Math.max(.3,s),10*Math.max(.3,s),0,0,TAU);c.fill();
  if(r.sp){c.save();c.imageSmoothingEnabled=false;c.drawImage(r.sp,cx-r.w*s/2,cy-r.h*s/2,r.w*s,r.h*s);c.restore()}
  else{c.fillStyle='#ccd';c.fillRect(cx-r.w*s/4,cy-r.h*s/2,r.w*s/2,r.h*s)}
  if(H.theme==='citadel')try{drawCitadel()}catch(e){}
  try{drawActors()}catch(e){}
  if(H.ph==='hangar'&&((H.t*2)|0)%2){c.strokeStyle='rgba(255,220,120,.8)';c.lineWidth=1;c.strokeRect(r.x-4,r.y-4,r.w+8,r.h+8)}
  c.setTransform(1,0,0,1,0,0);
 }
 /* ── v6.6 · persone nell'hangar e in piscina: figure in pixel coi colori dei loro volti (src/68) ── */
 const HS={actors:[]};
 function lookOf(key){
  const m=key&&typeof key==='object'?key:typeof novelCast!=='undefined'&&novelCast[key];let L={skin:'#d8a283',hair:'#3a2418',top:'#354452',legs:'#262832',f:false,lip:'#b86a60'};
  try{if(m&&(m.species??3)===3&&window.__faceSpec){const sp=window.__faceSpec(m);if(sp){const f=sp.g==='f'||!!sp.nara;L={skin:sp.nara?'#e2b090':sp.skin[2],hair:sp.nara?'#28161a':sp.hair[1],top:sp.nara?'#462c60':(sp.uniform||['#354452'])[0],legs:'#262832',f,lip:sp.nara?'#de6b84':sp.lip||'#b86a60',beard:sp.beard?sp.hair[0]:null}}}
   else if(m){const a=crewAppearance({species:m.species,seed:m.seed,role:m.role||'Pilota',name:m.name,skill:50,xp:0,battles:0});L={skin:Array.isArray(a.skin)?a.skin[2]:a.skin,hair:Array.isArray(a.skin)?a.skin[0]:'#444',top:(a.uniform||['#354452'])[0],legs:'#262832',f:false,lip:'#6a3a3a',alien:true}}}catch(e){}
  L.child=!!(m&&m.child);return L;
 }
 // figura frontale: y = piedi, h = altezza in pixel; o.lie distesa a terra, o.talk bocca che parla, o.clip taglia sotto una linea (in acqua)
 function pxPerson(c,x,y,h,L,o){
  o=o||{};const u=h/16,t=performance.now()/1000,bob=o.lie?0:Math.round(Math.sin(t*2+x)*u*.15);
  c.save();c.translate(Math.round(x),Math.round(y));if(o.lie){c.rotate(-Math.PI/2)}
  if(o.clip!=null){c.beginPath();c.rect(-h,-h*2,h*2,o.clip+h*2);c.clip()}
  const R=(col,x0,y0,x1,y1)=>{c.fillStyle=col;c.fillRect(Math.round(x0*u),Math.round(y0*u)+bob,Math.max(1,Math.round((x1-x0)*u)),Math.max(1,Math.round((y1-y0)*u)))};
  if(!o.lie&&!o.noShadow){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,0,4*u,1.1*u,0,0,Math.PI*2);c.fill()}
  if(o.swim){ // v6.18: in costume da bagno
   const sk=L.skin,su=L.top;R(sk,-2,-6,-.4,0);R(sk,.4,-6,2,0);R(sk,-2.6,-11.2,2.6,-5.6);R(sk,-3.6,-11,-2.6,-5.8);R(sk,2.6,-11,3.6,-5.8);
   if(L.f){R(su,-2.4,-10.2,2.4,-8.8);R(su,-2.4,-6.6,2.4,-5.2)}else R(su,-2.5,-6.8,2.5,-4.6);
  }else{
  R(L.legs,-2,-6,-.4,0);R(L.legs,.4,-6,2,0);R('#18140f',-2.2,-1,-.3,0);R('#18140f',.3,-1,2.2,0);
  R(L.top,-2.6,-11.2,2.6,-5.6);R(L.top,-3.6,-11,-2.6,-6.4);R(L.top,2.6,-11,3.6,-6.4);R(L.skin,-3.6,-6.6,-2.6,-5.8);R(L.skin,2.6,-6.6,3.6,-5.8);
  if(L.f)R(L.top,-2.8,-7.2,2.8,-5.4);}
  if(!o.face){R(L.skin,-.7,-12.2,.7,-11.2);R(L.skin,-2,-16,2,-12);
  R(L.hair,-2.3,-16.7,2.3,-15.1);R(L.hair,-2.4,-16,-1.7,L.f?-10.8:-13.6);R(L.hair,1.7,-16,2.4,L.f?-10.8:-13.6);}
  if(o.face&&o.faceOut){o.faceOut(o.face,c.getTransform(),Math.round(-3.9*u),Math.round(-18.3*u)+bob,Math.round(7.8*u),Math.round(8.1*u));c.restore();return drawBubble(c,x,y,h,u,o,t)}
  if(o.face){c.imageSmoothingEnabled=false;c.drawImage(o.face,Math.round(-3.9*u),Math.round(-18.3*u)+bob,Math.round(7.8*u),Math.round(8.1*u));c.restore();if(o.talk&&o.bubble!==false){}return drawBubble(c,x,y,h,u,o,t)}
  if(L.beard)R(L.beard,-1.6,-12.9,1.6,-12);
  const blink=(t*1.3+x*.01)%4<.12;R(blink?L.skin:'#1a1012',-1.3,-14.4,-.6,-13.8);R(blink?L.skin:'#1a1012',.6,-14.4,1.3,-13.8);
  const open=o.talk?Math.abs(Math.sin(t*12))*.7:0;R(L.lip,-.7,-12.9,.7,-12.5+open);if(open>.25)R('#3a1414',-.4,-12.6,.4,-12.5+open);
  if(L.f)R(L.lip,-.7,-12.9,.7,-12.6);
  c.restore();
  drawBubble(c,x,y,h,u,o,t);
 }
 function drawBubble(c,x,y,h,u,o,t){
  if(o.talk&&o.bubble!==false){const by=o.lie?y-4*u:y-h-10,bx=o.lie?x-h*.4:x;c.fillStyle='rgba(255,248,236,.9)';c.beginPath();c.ellipse(bx,by,9,6,0,0,Math.PI*2);c.fill();c.fillStyle='#2a1d14';const k=((t*3)|0)%3;for(let i=0;i<3;i++)c.fillRect(bx-5+i*4,by-(i===k?1:0),2,2)}
 }
 // hangar della Cittadella: metallo chiaro, stendardi della Repubblica, guardie in fila, la stella dal tetto
 const GUARD={skin:'#d8b090',hair:'#1c1c22',top:'#e8eef6',legs:'#2a3a5a',f:false,lip:'#9a6a5a'};
 function drawCitadel(){const W=LW,t=performance.now()/1000;
  c.fillStyle='rgba(40,70,120,.35)';c.fillRect(0,0,W,LH);
  const g=c.createRadialGradient(W/2,20,4,W/2,20,W*.5);g.addColorStop(0,'rgba(255,200,120,.55)');g.addColorStop(1,'rgba(255,160,80,0)');c.fillStyle=g;c.fillRect(W*.15,0,W*.7,70);
  for(const bx of [W*.2,W*.8]){c.fillStyle='#1f4a96';c.fillRect(bx-9,80,18,90);c.beginPath();c.moveTo(bx-9,170);c.lineTo(bx,180);c.lineTo(bx+9,170);c.fill();c.fillStyle='#e8c050';c.beginPath();c.arc(bx,110,6,0,TAU);c.fill();for(let k=0;k<8;k++){const a=k/8*TAU+t*.2;c.fillRect(bx+Math.cos(a)*9-1,110+Math.sin(a)*9-1,2,2)}}
  c.fillStyle='#e8eef6';c.font='bold 9px monospace';c.textAlign='center';c.fillText('CITTADELLA DELLA REPUBBLICA',W/2,84);
  for(let i=0;i<6;i++){const x=W*(.24+i*.104);pxPerson(c,x,262,22,GUARD,{bubble:false})}
 }
 window.__pxPerson=pxPerson;window.__pxLook=lookOf;
 function hiFace(img,m,x,y,w,h){try{const kx=cvF.width/LW,ky=cvF.height/LH;cF.save();cF.setTransform(kx*m.a,ky*m.b,kx*m.c,ky*m.d,kx*m.e,ky*m.f);cF.imageSmoothingEnabled=false;cF.drawImage(img,x,y,w,h);cF.restore()}catch(e){}}
 function drawActors(){
  const W=LW,list=HS.actors.filter(a=>a.where==='hangar');let i=0;
  for(const a of list){const L=a.look||(a.look=lookOf(a.key)),h=(L.child?36:46),xf=a.xf??[.74,.28,.86,.16][i++%4];
   const tk=performance.now()<a.talkUntil,m=typeof novelCast!=='undefined'&&novelCast[a.key];pxPerson(c,W*xf,a.lie?296:302,h,L,{lie:a.lie,talk:tk,faceOut:hiFace,face:m&&window.__faceHead?window.__faceHead(m,tk&&Math.floor(performance.now()/130)%2?'open':null,!tk&&(performance.now()/1000+xf*7)%4<.12):null})}
 }
 window.__hangarStage={
  active:()=>!!H&&['arrive','hangar','pool'].includes(H.ph),where:()=>H&&(H.ph==='pool'?'pool':'hangar'),
  actor(key,o){o=o||{};const where=H&&H.ph==='pool'?'pool':'hangar';let a=HS.actors.find(q=>q.key===key&&q.where===where);if(!a){a={key,where,talkUntil:0};HS.actors.push(a)}Object.assign(a,o);return a},
  talk(key,sec){const a=HS.actors.find(q=>q.key===key);if(a)a.talkUntil=performance.now()+(sec||3)*1000},
  remove(key){HS.actors=HS.actors.filter(q=>q.key!==key)},clear(){HS.actors=[]},list:where=>HS.actors.filter(a=>!where||a.where===where),
  // v6.7 · l'hangar come set: si apre direttamente (senza ascensore né decollo) per le scene delle storie; tema 'citadel' = hangar della Cittadella
  venue(theme){if(!el)build();el.classList.add('on');fit();el.querySelector('.hc').classList.remove('on');
   H={ph:'hangar',t:1,venue:true,theme:theme||'home',from:-12,to:-12,crew:[...Array(theme==='citadel'?10:7)].map((_,i)=>({x:R()*LW,y:250+R()*50,v:(R()<.5?-1:1)*(8+R()*10),c:theme==='citadel'?['#e8eef6','#9fc4ff'][i%2]:['#ffd35a','#ff8a3a','#5ad7ff','#9cff7a'][i%4]})),dust:[],sparks:[],shipY:0,shipS:1,hatch:0};
   HS.actors=[];ui();msg('');try{window.__fzDuck&&window.__fzDuck(true)}catch(e){}last=0;if(!raf)raf=requestAnimationFrame(frame);snd('door')},
  isVenue:()=>!!(H&&H.venue),theme:()=>H&&H.theme,closeVenue(){if(H&&H.venue)close()},closeAny(){if(H)close()}
 };
 window.__fzHangar=open;window.__fzHangarGo=d=>{open();el.querySelector('.hc').classList.remove('on');ride(d)};window.__fzHangarDbg=()=>H&&{ph:H.ph,t:H.t,LW};window.__fzHangarSkip=ph=>{if(H){el.querySelector(".hc").classList.remove("on");if(ph==="pool"){H.ph="pool";H.t=0;window.__fzPool&&window.__fzPool.start();ui();return}H.ph=ph;H.t=0;if(ph==="hangar")ui()}};
 // alla prima partita si comincia dalla Fortezza
 setInterval(()=>{try{
  if(typeof state==='undefined'||!state||state.fortressIntro)return;
  if(state.gameMode!=='sandbox'&&state.gameMode!=='novel')return;
  if((state.day||0)>2||(state.playtime||0)>120000){state.fortressIntro=true;return}
  if(document.querySelector('#fortress.on'))return;
  if(typeof panelRoute!=='undefined'&&panelRoute)return; // aspetta che il benvenuto sia chiuso
  try{if(document.getElementById('panel')&&!document.getElementById('panel').classList.contains('hidden')&&document.getElementById('panel').offsetParent&&document.querySelector('#panel button'))return}catch(e){}
  state.fortressIntro=true;
  const sys=systems[state.system];const list=(sys.planets||[]).map((p,i)=>({p,i})).filter(o=>!o.p.gone&&o.p.population>0);
  for(const o of list){try{window.openFortress(state.system,o.i,{classic:true});if(window.fortressScene&&window.fortressScene()){state.fortressHome??=state.system+':'+o.i;toast('🏔️ La tua Fortezza della solitudine · scendi con l’ascensore della galleria fino all’hangar per partire');break}}catch(e){}}
  try{save(0,false)}catch(e){}
 }catch(e){}},1500);
})();
