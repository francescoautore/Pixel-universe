
(function(){
 const lvl=()=>Math.max(state.drillOwned?state.drillLevel+1:0,moduleLevel(state.ships[0],'drill'));
 const dLv=()=>droneLevel(state.ships[0]);
 // più alto il livello dell'estrattore, più breve l'estrazione: base 5 s (liv. 1) fino a 1,25 s; mai oltre 5 s (v5.9.15)
 window.mineMs=()=>Math.round(Math.min(5000,Math.max(1250,(5000-(Math.max(1,lvl())-1)*750)*(1-.07*dLv()))));
 window.mineBonus=()=>dLv()*2;
 const sync=()=>{miningDuration=window.mineMs();miningSeconds=miningDuration/1000};
 const bShow=showAsteroid;showAsteroid=function(){sync();return bShow.apply(this,arguments)};
 const bShop=drillShop;drillShop=function(){sync();return bShop.apply(this,arguments)};
 // ---- bersaglio estraibile vicino alla nave ----
 function target(){
  if(state.mode!=='system'||!state.ships.length)return null;
  if(miningRun&&miningRun.system===state.system){const a=asteroids()[miningRun.id];if(a)return {kind:'ast',id:a.id,pos:a.pos,size:a.size,running:true,t0:miningRun.start,ms:miningDuration,drones:miningRun.drones||0}}
  const br=window.beltRun&&window.beltRun();
  if(br){const b=window.beltsOf(state.system).find(x=>x.id===br.id);if(b)return {kind:'belt',id:b.id,pos:b,size:b.r*.15,running:true,t0:br.t0,ms:br.ms,drones:br.drones||0,r:b.r}}
  let best=null,bd=1e9;
  for(const a of asteroids()){if(asteroidRemaining(a.id)>0&&asteroidWithinReach(a)){const d=dist(a.pos,state);if(d<bd){bd=d;best={kind:'ast',id:a.id,pos:a.pos,size:a.size}}}}
  if(best)return best;
  for(const b of window.beltsOf(state.system)){if(window.beltDist(b,state)<=b.r){const d=window.beltDist(b,state);if(d<bd){bd=d;best={kind:'belt',id:b.id,pos:b,size:b.r*.15,r:b.r}}}}
  return best;
 }
 // ---- pulsante sotto il bersaglio ----
 const css=document.createElement('style');css.textContent='#mineWrap{position:fixed;z-index:4;display:none;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;padding:4px;box-sizing:border-box;background:conic-gradient(#7fffe1 0%,#0c2230 0);filter:drop-shadow(0 0 8px #3fe0ff88)}#mineWrap button{all:unset;display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:#0c2230;cursor:pointer;touch-action:manipulation}#mineWrap button:active{transform:scale(.93)}#mineWrap.run{animation:mineP .9s ease-in-out infinite alternate}#mineWrap small{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:3px;white-space:nowrap;font:11px monospace;color:#bfeeff;text-shadow:0 1px 3px #000}@keyframes mineP{to{filter:drop-shadow(0 0 14px #7fffe1)}}';document.head.appendChild(css);
 const wrap=document.createElement('div');wrap.id='mineWrap';
 wrap.innerHTML='<button type="button" aria-label="Estrai" style="border-radius:50%;overflow:hidden"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><g fill="none" stroke="#9fefff" stroke-width="2" stroke-linejoin="round"><path d="M10 3h14v8H10z" fill="#17475a"/><path d="M12 11h10l-2 4h-6z" fill="#245f78"/><path d="M13 15h8l-4 17z" fill="#d7f6ff"/><path d="M14.2 19l5.4 2M15.2 23.5l3.8 1.4M16 27.5l2.2.8" stroke="#2b8aa8"/><path d="M5 7h5M24 7h5" stroke="#ffd36e"/></g></svg></button><small></small>';
 document.body.appendChild(wrap);
 const bt=wrap.querySelector('button'),lab=wrap.querySelector('small');
 ['pointerdown','pointerup','click'].forEach(ev=>bt.addEventListener(ev,e=>e.stopPropagation()));
 bt.addEventListener('click',()=>{
  const t=target();if(!t)return;
  if(t.running){if(t.kind==='ast')stopMining();else window.beltCancel();toast('Estrazione annullata');return}
  if(t.kind==='ast')startMining(t.id);else window.beltExtract(t.id);
 });
 const menuOpen=()=>{try{return !!panelRoute&&getComputedStyle(overlay).display!=='none'&&overlay.classList.length>0&&overlay.offsetHeight>0}catch(e){return false}};
 function loop(){
  requestAnimationFrame(loop);
  let t=null;try{t=(battle&&battle.id!=null&&!battleOnMap())?null:target()}catch(e){}
  if(!t||menuOpen()||document.getElementById('titleBg')&&document.body.classList.contains('title-bg')){wrap.style.display='none';return}
  const cam=systemCameraCenter(),z=state.zoom,rect=C.getBoundingClientRect();
  let x=rect.left+W/2+(t.pos.x-cam.x)*z,y=rect.top+H/2+(t.pos.y-cam.y)*z+(t.size*z+34);
  if(t.kind==='belt')y=rect.top+H/2+(t.pos.y-cam.y)*z+Math.min(t.r*z*.6,110)+46;
  if(x<rect.left-40||x>rect.right+40||y<rect.top-40||y>rect.bottom+40){wrap.style.display='none';return}
  x=Math.max(rect.left+36,Math.min(rect.right-36,x));y=Math.max(rect.top+40,Math.min(rect.top+rect.height*.62,y));
  wrap.style.display='block';wrap.style.left=x+'px';wrap.style.top=y+'px';
  if(t.running){
   const p=Math.min(1,(performance.now()-t.t0)/t.ms);wrap.classList.add('run');
   wrap.style.background='conic-gradient(#7fffe1 '+(p*100)+'%,#0c2230 0)';
   lab.textContent=((t.ms*(1-p))/1000).toFixed(1).replace('.',',')+' s';
   const ship=state.ships[0],inReach=t.kind==='ast'?asteroidWithinReach(asteroids()[t.id]):dist(t.pos,state)<=t.r*1.1;
   if(!inReach){if(t.kind==='ast')stopMining();else window.beltCancel();toast('Estrazione interrotta: ti sei allontanato')}
  }else{
   wrap.classList.remove('run');wrap.style.background='conic-gradient(#7fffe1 0%,#0c2230 0)';
   lab.textContent=(hasMiningDrill()?'Estrai · '+(window.mineMs()/1000).toFixed(1).replace('.',',')+' s':'Serve estrattore')+(dLv()?' · '+dLv()+' 🛸':'');
  }
 }
 requestAnimationFrame(loop);
 // ---- i droni rovistano tra le macerie ----
 const bDraw=drawCareerPoints;
 drawCareerPoints=function(){
  try{rummage()}catch(e){}
  return bDraw.apply(this,arguments);
 };
 function rummage(){
  if(state.mode!=='system')return;
  const t=target();if(!t||!t.running)return;
  const u=1/state.zoom,now=performance.now(),el=(now-t.t0)/1000,tot=t.ms/1000,ship=state,R=t.kind==='belt'?t.r*.8:Math.max(t.size*1.2,14*u);
  ctx.save();
  // raggio dell'estrattore dalla nave
  ctx.strokeStyle='rgba(127,255,225,'+(.35+.25*Math.sin(el*14))+')';ctx.lineWidth=2*u;ctx.setLineDash([6*u,5*u]);ctx.lineDashOffset=-el*60*u;
  ctx.beginPath();ctx.moveTo(ship.x,ship.y);ctx.lineTo(t.pos.x,t.pos.y);ctx.stroke();ctx.setLineDash([]);
  // onde d’estrazione
  for(let k=0;k<2;k++){const f=((el*.9+k*.5)%1);ctx.strokeStyle='rgba(127,255,225,'+(.5*(1-f))+')';ctx.lineWidth=1.5*u;ctx.beginPath();ctx.arc(t.pos.x,t.pos.y,(t.kind==='belt'?t.r*.25:t.size)*(.6+f*.8),0,6.283);ctx.stroke()}
  const n=t.drones;
  for(let k=0;k<n;k++){
   const seg=Math.floor(el/1.1+k*.37),f=el/1.1+k*.37-seg,e=f*f*(3-2*f);
   const pa=rand(seg*7+k*31+t.pos.x%97),pb=rand(seg*13+k*17+3),pc=rand((seg+1)*7+k*31+t.pos.x%97),pd=rand((seg+1)*13+k*17+3);
   const ax=t.pos.x+Math.cos(pa*6.283)*R*(.25+.75*pb),ay=t.pos.y+Math.sin(pa*6.283)*R*(.25+.75*pb);
   const bx=t.pos.x+Math.cos(pc*6.283)*R*(.25+.75*pd),by=t.pos.y+Math.sin(pc*6.283)*R*(.25+.75*pd);
   let x=ax+(bx-ax)*e,y=ay+(by-ay)*e+Math.sin(el*9+k)*1.5*u;
   // uscita dalla nave e rientro
   const out=Math.min(1,el/.7),back=Math.max(0,(el-(tot-.7))/.7);
   if(out<1){x=ship.x+(x-ship.x)*out;y=ship.y+(y-ship.y)*out}
   if(back>0){x=x+(ship.x-x)*back;y=y+(ship.y-y)*back}
   const dr=9*u,ang=Math.atan2(by-ay,bx-ax);
   // fascio che scansiona e scintille quando sosta
   if(out>=1&&back===0&&f>.45&&f<.95){
    ctx.strokeStyle='rgba(255,226,140,'+(.5+.4*Math.sin(el*30+k))+')';ctx.lineWidth=1.2*u;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(el*5+k)*9*u,y+Math.sin(el*5+k)*9*u+7*u);ctx.stroke();
    for(let s=0;s<3;s++){const q=(el*3+s*.33+k*.2)%1;ctx.fillStyle='rgba(255,210,120,'+(1-q)+')';ctx.fillRect(x+Math.cos(s*2.1+k)*q*10*u,y+7*u-q*12*u,2*u,2*u)}
    // un detrito sollevato
    ctx.fillStyle='#c9ced6';ctx.fillRect(x-1.5*u,y+8*u-Math.sin(f*3.14)*5*u,3*u,3*u);
   }
   ctx.save();ctx.translate(x,y);ctx.rotate(ang);
   ctx.fillStyle='#16485c';ctx.strokeStyle='#8cf2ff';ctx.lineWidth=1*u;ctx.beginPath();ctx.moveTo(dr,0);ctx.lineTo(-dr*.7,dr*.6);ctx.lineTo(-dr*.4,0);ctx.lineTo(-dr*.7,-dr*.6);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffd36e';ctx.fillRect(dr*.1,-dr*.12,dr*.35,dr*.24);
   ctx.restore();
  }
  ctx.restore();
 }
})();
