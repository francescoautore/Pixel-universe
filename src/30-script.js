
(function(){
 // v5.9.2: la flotta in formazione salta insieme se almeno una delle sue navi ha il motore a curvatura
 const flagLevel=()=>{let L=moduleLevel(state.ships[0],'warp');try{for(const s of formation())L=Math.max(L,moduleLevel(s,'warp'))}catch(e){}return L};
 const COOL=[0,40,25,12];
 let W0=null,readyAt=0;
 function wormhole(c,x,y,r,t,a,ang){
  if(a<=0||r<=1)return;
  c.save();c.translate(x,y);c.rotate(ang||0);c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,a);
  let g=c.createRadialGradient(0,0,r*.2,0,0,r*1.9);g.addColorStop(0,'rgba(120,200,255,.55)');g.addColorStop(.45,'rgba(150,90,255,.28)');g.addColorStop(1,'rgba(80,60,200,0)');
  c.fillStyle=g;c.beginPath();c.arc(0,0,r*1.9,0,Math.PI*2);c.fill();
  c.scale(1,.62);
  for(let k=0;k<6;k++){const rr=r*(1-k*.13);c.strokeStyle='hsla('+(190+k*22)+',100%,'+(70-k*4)+'%,'+(.9-k*.1)+')';c.lineWidth=Math.max(1,r*.07*(1-k*.1));
   c.beginPath();c.setLineDash([rr*.9,rr*.35]);c.lineDashOffset=-t*(40+k*25)*(k%2?-1:1);c.arc(0,0,rr,0,Math.PI*2);c.stroke()}
  c.setLineDash([]);const core=c.createRadialGradient(0,0,0,0,0,r*.5);core.addColorStop(0,'rgba(255,255,255,.95)');core.addColorStop(.5,'rgba(190,230,255,.5)');core.addColorStop(1,'rgba(120,160,255,0)');
  c.fillStyle=core;c.beginPath();c.arc(0,0,r*.5,0,Math.PI*2);c.fill();
  c.restore();
 }
 function streaks(c,cx,cy,k,len,hue){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<46;i++){const a=i*2.399+.3,d0=20+((i*37)%90),L=len*(.4+((i*53)%100)/100);
   c.strokeStyle='hsla('+hue+',90%,'+(70+((i*7)%25))+'%,'+(.55*k)+')';c.lineWidth=1+((i*11)%3);
   c.beginPath();c.moveTo(cx+Math.cos(a)*d0,cy+Math.sin(a)*d0*.9);c.lineTo(cx+Math.cos(a)*(d0+L),cy+Math.sin(a)*(d0+L)*.9);c.stroke()}
  c.restore();
 }
 function startWarp(pos){
  const L=flagLevel();if(!L||W0||state.mode!=='system'||state.docked)return;
  if(typeof battle!=='undefined'&&battle&&!battle.result){toast('🌀 Curvatura bloccata durante la battaglia');return}
  if(window.__towBlocks&&window.__towBlocks('warp'))return; // v5.9.15: la nave agganciata può opporsi
  const now=performance.now(),dx=pos.x-state.x,dy=pos.y-state.y,d=Math.hypot(dx,dy);if(d<450)return; // troppo vicino: si vola normalmente
  if(now<readyAt){toast('🌀 Curvatura in ricarica · ancora '+Math.ceil((readyAt-now)/1000)+' s: volo normale');return}
  const ux=dx/d,uy=dy/d,stop=Math.min(150,d*.25);
  window.__warpBusyUntil=now+2000+1500;
  W0={t0:now,dur:2000,from:{x:state.x,y:state.y},to:{x:pos.x-ux*stop,y:pos.y-uy*stop},ux,uy,done:false,ang:Math.atan2(uy,ux)};
  readyAt=now+COOL[Math.min(3,L)]*1000;
  state.warpBoostUntil=state.playtime+700;
  toast('🌀 Curvatura '+L+': apertura wormhole · ricarica '+COOL[Math.min(3,L)]+' s');
  if(typeof playSfx==='function')playSfx('jump');
 }
 const _st=setTarget;
 setTarget=function(pos,kind,id){_st.apply(this,arguments);try{if(kind!=='waypoint'||true)startWarp(pos)}catch(e){}};
 const _draw=draw;
 draw=function(){
  _draw();
  try{
   const t=performance.now()/1000;
   // salto del giocatore
   if(W0&&state.mode==='system'){
    const e=performance.now()-W0.t0,cam=systemCameraCenter(),z=state.zoom;
    const scr=(x,y)=>[(x-cam.x)*z+W/2,(y-cam.y)*z+H/2];
    ctx.save();ctx.setTransform(dpr*.7,0,0,dpr*.7,dpr*W*.15,dpr*H*.15); /* v5.9.5: animazione del salto ridotta del 30% attorno al centro dello schermo */
    if(e<700){const k=e/700;const [wx,wy]=scr(W0.from.x+W0.ux*110,W0.from.y+W0.uy*110);wormhole(ctx,wx,wy,10+k*34,t,Math.min(1,k*2),W0.ang+Math.PI/2);
     if(e>420)streaks(ctx,W/2,H/2,(e-420)/280,40+(e-420)*.5,200)}
    if(e>=700&&!W0.done){W0.done=true;state.x=W0.to.x;state.y=W0.to.y;state.warpBoostUntil=state.playtime+1500;if(manualSystemCamera)resetSystemCamera()}
    if(e>=700){const k2=(e-700)/1300,cam2=systemCameraCenter(),[wx,wy]=[(W0.to.x-cam2.x)*z+W/2,(W0.to.y-cam2.y)*z+H/2];
     wormhole(ctx,wx,wy,44*(1-Math.max(0,k2-.55)/.45*.8),t,k2<.6?1:(1-k2)/.4,W0.ang+Math.PI/2);
     if(k2<.5)streaks(ctx,W/2,H/2,1-k2*2,130*(1-k2*2)+10,205);
     const back=70*(1-k2);if(back>2){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(150,220,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(W/2-W0.ux*back*1.6,H/2-W0.uy*back*1.6);ctx.stroke();ctx.restore()}}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // lampo bianco al passaggio (più tenue, la scena è più piccola)
    const fl=e<700?Math.max(0,(e-560)/140):Math.max(0,1-(e-700)/350);
    if(fl>0){ctx.fillStyle='rgba(235,245,255,'+Math.min(1,fl)*.6+')';ctx.fillRect(0,0,W,H)}
    ctx.restore();
    if(e>=W0.dur){W0=null}
   }
   // rinforzi SOS dal wormhole
   const run=window.__sosRun&&window.__sosRun();
   if(run&&run.warp&&state.mode==='system'){
    const cam=systemCameraCenter(),px=(state.x-cam.x)*state.zoom+W/2,py=(state.y-cam.y)*state.zoom+H/2,far=Math.max(W,H)*.55;
    const k=Math.min(1,(performance.now()-run.t0)/run.dur);
    ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    run.angles.forEach((a,i)=>{
     if(!run.warp[i])return;
     const sx=px+Math.cos(a)*far,sy=py+Math.sin(a)*far;
     const open=Math.min(1,k/.22),close=k>.7?Math.max(0,1-(k-.7)/.25):1;
     wormhole(ctx,sx,sy,34*open,t+i,open*close,a);
     if(k>.2){const m=Math.min(1,(k-.2)/.8),ease=1-Math.pow(1-m,3),x=sx+(px+Math.cos(a)*38-sx)*ease,y=sy+(py+Math.sin(a)*38-sy)*ease,speed=(1-m)*110;
      ctx.save();ctx.globalCompositeOperation='lighter';
      const g=ctx.createLinearGradient(x,y,x+Math.cos(a)*speed,y+Math.sin(a)*speed);g.addColorStop(0,'rgba(190,235,255,.9)');g.addColorStop(1,'rgba(120,160,255,0)');
      ctx.strokeStyle=g;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*speed,y+Math.sin(a)*speed);ctx.stroke();ctx.restore();
      ctx.fillStyle='#e8f4ff';ctx.beginPath();ctx.moveTo(x-Math.cos(a)*9,y-Math.sin(a)*9);ctx.lineTo(x+Math.cos(a+2.6)*7,y+Math.sin(a+2.6)*7);ctx.lineTo(x+Math.cos(a-2.6)*7,y+Math.sin(a-2.6)*7);ctx.fill()}
    });
    ctx.restore();
   }
  }catch(e){}
 };
})();
