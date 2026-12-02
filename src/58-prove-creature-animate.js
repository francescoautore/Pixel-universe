/* ═══ v5.9.8 · Prove delle creature animate ═══
   Nel laboratorio biologico ogni prova (osservazione, visita con un umano, compagnia, combattimento di prova)
   si vede in una piccola scena animata nella cella, con lo stesso esito che il diario descrive. */
(function(){
 if(typeof creatureTrial!=='function'||typeof creatureDetailMenu!=='function')return;
 const TAU=Math.PI*2,ease=t=>t<0?0:t>1?1:t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
 let pending=null,anim=null;
 const _trial=creatureTrial;
 creatureTrial=function(uid,id,kind,peerId){
  const {creature}=findShipCreature(uid,id);
  const before=creature?JSON.stringify([creature.observedDay,creature.observations?.[kind]?.day]):'';
  pending={uid,id,kind,peerId,before};
  try{return _trial.apply(this,arguments)}finally{pending=null}
 };
 const _menu=creatureDetailMenu;
 creatureDetailMenu=function(uid,id){
  const p=pending;pending=null;
  const r=_menu.apply(this,arguments);
  try{
   if(!p||p.uid!==uid||p.id!==id)return r;
   const {creature}=findShipCreature(uid,id);if(!creature)return r;
   const now=JSON.stringify([creature.observedDay,creature.observations?.[p.kind]?.day]);if(now===p.before)return r;
   const cv=document.getElementById('creaturePortrait');if(!cv)return r;
   const peer=p.peerId!=null?findShipCreature(uid,p.peerId).creature:null;
   const obs=p.kind==='observe'?null:creature.observations[p.kind];
   play(cv,{kind:p.kind,creature,peer,obs,trust:creature.trust||0});
  }catch(e){console.warn('creature anim',e)}
  return r;
 };
 /* ── disegno ── */
 function cell(c,t,shake){
  const g=c.createRadialGradient(160,65,5,160,70,168);g.addColorStop(0,'#304f5d');g.addColorStop(1,'#091524');
  c.fillStyle=g;c.fillRect(-10,-10,340,170);
  c.strokeStyle='#658a9280';c.lineWidth=1;for(let i=0;i<7;i++){const x=24+i*45;c.beginPath();c.moveTo(x,13);c.lineTo(x,104);c.stroke()}
  c.fillStyle='#1b343f';c.fillRect(-10,110,340,50);
  c.fillStyle='#22404c';for(let x=0;x<320;x+=20)c.fillRect(x,110,1,38);
  // luce di servizio che pulsa
  c.fillStyle='rgba(120,220,255,'+(.05+.03*Math.sin(t*2)).toFixed(3)+')';c.fillRect(0,0,320,110);
 }
 function person(c,x,y,flinch,face,lab){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);if(flinch)c.rotate(-.12*flinch);
  c.fillStyle='#1c1f26';c.fillRect(-4,-12,3,12);c.fillRect(1,-12,3,12);
  c.fillStyle=lab?'#e4ecf0':'#3a5578';c.fillRect(-6,-28,12,17);
  c.fillStyle=lab?'#c8d4da':'#2c4460';c.fillRect(-8,-27,3,12);c.fillRect(5,-27,3,12);
  c.fillStyle='#e2b996';c.fillRect(-4,-37,8,9);c.fillStyle='#3b2a20';c.fillRect(-4,-38,8,3);c.fillStyle='#1a1a1a';c.fillRect(1,-34,2,1);
  if(lab){c.fillStyle='#7a5a3a';c.fillRect(6,-24,6,8);c.fillStyle='#f4f0e0';c.fillRect(7,-23,4,6)}
  c.restore();
 }
 function glass(c,x,crack,flash){
  c.fillStyle='rgba(170,220,240,'+(.12+flash*.4).toFixed(3)+')';c.fillRect(x-3,14,6,96);
  c.fillStyle='rgba(220,245,255,.35)';c.fillRect(x-3,14,1,96);
  c.fillStyle='#2b4654';c.fillRect(x-5,10,10,5);c.fillRect(x-5,108,10,4);
  if(crack>0){c.strokeStyle='rgba(235,250,255,'+(.6*crack).toFixed(2)+')';c.lineWidth=1;c.beginPath();
   for(const [a,l] of [[-.6,14],[.3,18],[1.2,12],[2.4,16],[3.4,10]]){c.moveTo(x,70);c.lineTo(x+Math.cos(a)*l*.35,70+Math.sin(a)*l)}c.stroke()}
 }
 function float(c,x,y,txt,a,col){c.globalAlpha=Math.max(0,a);c.fillStyle=col||'#ffd2e0';c.font='bold 11px monospace';c.textAlign='center';c.fillText(txt,x,y);c.globalAlpha=1}
 function dust(c,x,y,k,seed){for(let i=0;i<8;i++){const a=(i/8)*Math.PI+Math.PI,r=6+k*20*(.6+((seed*7+i*13)%10)/20);c.fillStyle='rgba(190,200,190,'+(.5*(1-k)).toFixed(2)+')';c.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r*.4,2,2)}}
 function caption(c,txt){c.fillStyle='rgba(5,12,20,.7)';c.fillRect(0,132,320,16);c.fillStyle='#cfe9f2';c.font='9px monospace';c.textAlign='center';c.font='8px monospace';c.fillText(txt.length>66?txt.slice(0,65)+'…':txt,160,143)}
 const crt=(c,cr,x,y,s,f,st)=>{try{drawArenaCreature(c,cr,x,y,s,f,st)}catch(e){}};
 /* ── scene ── */
 function scene(c,A,t){
  const k=A.kind,cr=A.creature,pe=A.peer,o=A.obs||{},calm=!!o.calm;let shake=0;
  if(k==='observe'){
   cell(c,t);glass(c,232,0,0);person(c,276,113,0,-1,true);
   // gira per la cella, si ferma, guarda lo scienziato, poi si avvicina al vetro
   const x=t<2.4?110+Math.sin(t*1.6)*55:lerp(110+Math.sin(2.4*1.6)*55,196,ease((t-2.4)/1.4)),f=t<2.4?(Math.cos(t*1.6)>0?1:-1):1;
   crt(c,cr,x,113,1.5,f,t<3.8?t*7:0);
   if(t>2.6&&t<3.6)float(c,x,60,'?',1,'#cfe9f2');
   if(t>4)float(c,x,70-(t-4)*14,'♥ fiducia '+A.trust+'/5',1-(t-4)/1.6);
   caption(c,'Osservazione · la creatura ti studia attraverso il vetro');return;
  }
  if(k==='human'){
   const fl=!calm&&t>2.9&&t<3.4?1:0;
   cell(c,t);
   const px=t<1.2?lerp(340,262,ease(t/1.2)):(!calm&&t>2.9?lerp(262,280,ease((t-2.9)/.4)):262);
   const crack=!calm&&t>2.95?1:0,flash=!calm?Math.max(0,1-Math.abs(t-3)/.15):0;
   if(!calm&&t>2.9&&t<3.3)shake=(Math.random()-.5)*5;
   c.save();c.translate(shake,0);glass(c,214,crack,flash);person(c,px,113,fl,-1,false);
   let x,st=0,f=1;
   if(calm){x=t<1.4?90:lerp(90,186,ease((t-1.4)/2));st=t<3.4?t*6:0}
   else if(t<1.8){x=lerp(110,60,ease((t-1.2)/.6));f=1;st=t*9}           // si ritrae
   else if(t<2.95){x=lerp(60,196,ease((t-1.8)/1.15)**2);st=t*14}        // carica
   else{x=lerp(196,150,ease((t-2.95)/.6));st=0}                         // rimbalza sul divisorio
   crt(c,cr,x,113-(calm&&t>3.4?0:Math.abs(Math.sin(st*.5))*1.5),1.5,f,st);
   if(calm&&t>3.6){float(c,x,62-(t-3.6)*10,'♥',1-(t-3.6)/1.6);float(c,px,58-(t-3.8)*8,'♥',1-(t-3.8)/1.6,'#ffe7a8')}
   if(!calm&&t>1.2&&t<2)float(c,x,64,'!',1,'#ff8a70');
   if(!calm&&t>3)float(c,px,58,'!!',1.2-(t-3),'#ffd0a0');
   c.restore();caption(c,o.text||'Visita con un umano');return;
  }
  if(k==='company'){
   cell(c,t);const door=t<1.3?ease(t/.5):1;c.fillStyle='#0c1a22';c.fillRect(296,40,24,70*door);
   let x=96,y=113,px=lerp(330,226,ease((t-.4)/1.2)),pf=-1,s=1.5,ps=1.5,st=t*6,pst=t<1.6?t*6:0;
   if(calm){if(t>1.8){x=lerp(96,140,ease((t-1.8)/1));px=lerp(226,184,ease((t-1.8)/1))}st=t>2.8?0:st}
   else{if(t>1.7&&t<2.2)s=1.5+(t-1.7)*.4;else if(t>=2.2)s=1.7;
    if(t>2.2){x=lerp(96,170,ease((t-2.2)/.5));px=t<2.6?226:lerp(226,282,ease((t-2.6)/.8));pst=t*10}
    if(t>2.4&&t<2.9)shake=(Math.random()-.5)*3}
   c.save();c.translate(shake,0);
   crt(c,pe,px,y,ps,pf,pst);crt(c,cr,x,y,s,1,st);
   if(calm&&t>3){float(c,(x+px)/2,58-(t-3)*9,'♥',1-(t-3)/1.8)}
   if(!calm&&t>1.7)float(c,x,52,'grr',Math.min(1,(t-1.7)*3),'#ff8a70');
   if(!calm&&t>3)float(c,px,56,'…',1,'#cfe9f2');
   c.restore();caption(c,o.text||'Prova di compagnia');return;
  }
  if(k==='spar'){
   cell(c,t);const won=/^Vince/.test(o.text||'');
   let x=88,px=232,ly=113,lr=0,wy=113;
   const hits=[1.1,2.1,3.1];let flash=0,dk=-1;
   for(const h of hits){const d=t-h;if(d>-.35&&d<.25){const q=d<0?ease((d+.35)/.35):1-ease(d/.25);x=lerp(88,146,q);px=lerp(232,174,q)}if(Math.abs(d)<.08)flash=1-Math.abs(d)/.08;if(d>0&&d<.6)dk=d/.6}
   if(t>3.6){const q=ease((t-3.6)/.6);lr=q*Math.PI/2*(won?-1:1)}
   if(flash>0)shake=(Math.random()-.5)*4;
   c.save();c.translate(shake,0);
   if(t>3.6)wy=113-Math.abs(Math.sin((t-3.6)*7))*6*Math.max(0,1-(t-4.4));
   // chi perde si accascia
   const drawF=(cr0,xx,face,loser)=>{c.save();if(loser&&t>3.6){const q=ease((t-3.6)/.6);c.translate(xx,113-26*q);c.scale(1,1-2*q);c.translate(-xx,-113)}crt(c,cr0,xx,loser?113:wy,1.45,face,t<3.6?t*12:0);c.restore()}; // chi perde finisce a pancia all'aria
   drawF(cr,x,1,!won);drawF(pe,px,-1,won);
   if(dk>=0)dust(c,160,112,dk,Math.floor(t*10));
   if(flash>0){c.fillStyle='rgba(255,240,200,'+(flash*.8).toFixed(2)+')';c.beginPath();c.arc(160,86,16*flash+4,0,TAU);c.fill()}
   if(t>4){const lx=won?px:x;for(let i=0;i<3;i++){const a=t*4+i*2.1;float(c,lx+Math.cos(a)*10,88+Math.sin(a)*3,'✦',1,'#ffe06a')}
    c.fillStyle='rgba(5,12,20,.75)';c.fillRect(110,18,100,18);c.fillStyle=won?'#9dff9a':'#ffb0a0';c.font='bold 11px monospace';c.textAlign='center';c.fillText(won?'VITTORIA':'SCONFITTA',160,31)}
   c.restore();caption(c,o.text||'Combattimento di prova');return;
  }
 }
 function play(cv,A){
  if(anim)cancelAnimationFrame(anim);const c=cv.getContext('2d'),t0=performance.now(),DUR=A.kind==='spar'?5.6:5.4;
  const tick=now=>{if(!cv.isConnected){anim=null;return}const t=(now-t0)/1000;c.save();c.imageSmoothingEnabled=false;scene(c,A,Math.min(t,DUR));c.restore();
   if(t<DUR)anim=requestAnimationFrame(tick);else{anim=null;c.fillStyle='rgba(5,12,20,.6)';c.fillRect(266,4,50,14);c.fillStyle='#cfe9f2';c.font='9px monospace';c.textAlign='center';c.fillText('↻ rivedi',291,14);
    cv.onclick=()=>{cv.onclick=null;play(cv,A)};cv.style.cursor='pointer'}};
  anim=requestAnimationFrame(tick);
 }
})();
