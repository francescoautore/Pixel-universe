/* ═══ v6.4 · Piscina sotto la montagna ═══
   L'ascensore della galleria si ferma a −6: una vasca calda di 6 × 10 m scavata nella roccia, pareti brutaliste scure
   ai lati, davanti una vetrata a tutta parete sul pianeta (stessi colori, meteo, ore del giorno e suoni del piano di sopra).
   Luci indirette calde nascoste nelle gole delle pareti; un interruttore cambia il colore delle luci e accende una musica
   aliena ritmata. Toccando l'acqua ci si immerge (galleggi), toccando ancora vai sotto. v6.12: la scena è in 3D dentro la Fortezza (src/49, window.__fzPool3D);
   qui restano audio, musica, luci e lo stato del nuoto (window.__fzPool). ═══ */
(function(){
 'use strict';
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 const rgb=(c,a)=>a==null?'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')':'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
 const LIGHTS=[['Ambra',[255,168,88]],['Brace',[255,112,70]],['Rosa',[245,110,180]],['Viola',[160,110,255]],['Blu notte',[80,130,255]],['Acquamarina',[60,225,200]],['Bianco caldo',[255,226,190]]];
 const P={on:false,t:0,camY:1.6,swim:0,steam:[],bubbles:[],ripples:[],flash:0,stars:null};
 const st=()=>{try{return typeof state!=='undefined'&&state?state:{}}catch(e){return {}}};
 const lightIdx=()=>{const s=st();return ((s.poolLight|0)%LIGHTS.length+LIGHTS.length)%LIGHTS.length};
 const LC=()=>LIGHTS[lightIdx()][1];
 // ───── audio: suoni del pianeta attraverso il vetro, acqua, musica aliena; tutto passa da un filtro «subacqueo» ─────
 let A=null;
 function mixVol(k){try{if(typeof audioMix==='function'){const m=audioMix();return m[k]??1}}catch(e){}return 1}
 function audioStart(){
  try{
   if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=new C({latencyHint:'playback'});
    const g=v=>{const x=ctx.createGain();x.gain.value=v;return x},bq=(t,f,q)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;if(q!=null)b.Q.value=q;return b};
    const N=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=N.getChannelData(0);let b0=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=(b0+.02*w)/1.02;d[i]=i%2?w:b0*3.5}
    const W=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),dw=W.getChannelData(0);for(let i=0;i<dw.length;i++)dw[i]=Math.random()*2-1;
    const loop=(buf,rate)=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;if(rate)s.playbackRate.value=rate;s.start(0,Math.random()*buf.duration*.8);return s};
    const muff=bq('lowpass',18000,.7),master=g(0),comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;
    muff.connect(master);master.connect(comp);comp.connect(ctx.destination);
    const sfx=g(1),mus=g(.8);sfx.connect(muff);mus.connect(muff);
    // riverbero di una sala di cemento
    const ir=ctx.createBuffer(2,ctx.sampleRate*2.6,ctx.sampleRate);for(let ch=0;ch<2;ch++){const x=ir.getChannelData(ch);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,2.8)}
    const verb=ctx.createConvolver();verb.buffer=ir;const verbOut=g(.35);verb.connect(verbOut);verbOut.connect(muff);
    // esterno attraverso il vetro
    const wind=loop(W),windF=bq('bandpass',380,.8),windG=g(0);wind.connect(windF);windF.connect(windG);windG.connect(sfx);
    const sea=loop(N,.8),seaF=bq('lowpass',520),seaG=g(0);sea.connect(seaF);seaF.connect(seaG);seaG.connect(sfx);
    const rain=loop(W),rainF=bq('highpass',2400),rainG=g(0);rain.connect(rainF);rainF.connect(rainG);rainG.connect(sfx);
    // acqua della vasca: sciabordio e un filo di vapore
    const lap=loop(N,1.3),lapF=bq('bandpass',640,1.4),lapG=g(0);lap.connect(lapF);lapF.connect(lapG);lapG.connect(sfx);lapG.connect(verb);
    const room=loop(N,.5),roomF=bq('lowpass',140),roomG=g(.05);room.connect(roomF);roomF.connect(roomG);roomG.connect(sfx);
    const musVerb=g(.4);mus.connect(musVerb);musVerb.connect(verb);
    A={ctx,g,bq,master,muff,sfx,mus,verb,windG,windF,seaG,rainG,lapG,lapF,W,next:0,step:0,bar:0,timer:0};
   }
   if(A.ctx.state==='suspended')A.ctx.resume();
   A.master.gain.setTargetAtTime(.9*mixVol('sfx'),A.ctx.currentTime,.6);
   if(!A.timer)A.timer=setInterval(audioTick,60);
  }catch(e){}
 }
 function audioStop(){if(!A)return;try{A.master.gain.setTargetAtTime(0,A.ctx.currentTime,.25);clearInterval(A.timer);A.timer=0;setTimeout(()=>{try{if(!P.on&&A)A.ctx.suspend()}catch(e){}},900)}catch(e){}}
 function audioTick(){
  if(!A||!P.on)return;const ctx=A.ctx,now=ctx.currentTime,sky=window.__fzSky&&window.__fzSky(),env=sky&&sky.env||{},storm=sky?sky.storm||0:0;
  const set=(p,v,k)=>p.setTargetAtTime(v,now,k||.5);
  const sw=.5+.5*Math.sin(now*.7)*Math.sin(now*.23+1);
  set(A.windG.gain,(.05+storm*.16)*(.6+.4*Math.sin(now*.31)));set(A.windF.frequency,300+180*Math.sin(now*.17));
  set(A.seaG.gain,(env.seaStack?.22:env.coast?.09:0)*(.4+.6*sw));set(A.rainG.gain,storm*.05);
  set(A.lapG.gain,(P.swim?.12:.06)*(.6+.4*Math.sin(now*1.9)*Math.sin(now*.7)));set(A.lapF.frequency,560+120*Math.sin(now*1.3));
  set(A.muff.frequency,P.camY<0?520:18000,.12);
  set(A.mus.gain,(st().poolMusic?.75:0)*mixVol('music'),.4);
  if(st().poolMusic)schedule();else A.next=0;
 }
 // ───── musica aliena: 7 note per ottava equidistanti (7-EDO), poliritmo 5 contro 16, basso gommoso, campane FM ─────
 const BPM=104,STEP=60/BPM/4,ED=k=>Math.pow(2,k/7);
 let SEQ=null;
 function seeded(n){let s=n*9301+49297;return ()=>((s=(s*9301+49297)%233280)/233280)}
 function makeSeq(bar){const r=seeded(7+Math.floor(bar/8)*13),pick=a=>a[Math.floor(r()*a.length)];
  const kick=[0,6,10],kick2=r()<.5?[0,3,6,10,13]:[0,7,10,14];
  const bassRoot=pick([0,2,4,5]),bass=[...Array(16)].map((_,i)=>[0,3,6,8,10,11,14].includes(i)&&r()<.8?bassRoot+pick([0,0,3,5,7,-2]):null);
  const lead=[...Array(32)].map(()=>r()<.22?pick([7,9,11,12,14,16,18]):null);
  const pad=[pick([0,2,3]),pick([4,5]),pick([7,9])];
  return {kick:r()<.5?kick:kick2,bass,lead,pad};
 }
 function schedule(){
  const ctx=A.ctx;if(!A.next||A.next<ctx.currentTime)A.next=ctx.currentTime+.08;
  while(A.next<ctx.currentTime+.3){
   const i=A.step%16,bar=Math.floor(A.step/16);if(!SEQ||i===0&&bar%8===0&&SEQ.bar!==bar){SEQ=makeSeq(bar);SEQ.bar=bar}
   const t=A.next+(i%2?STEP*.12:0); // un po' di swing
   if(SEQ.kick.includes(i))kick(t);
   if(i%4===2||(i===15&&bar%2))hat(t,i===15?.6:1);
   if(i%2===1)hat(t,.35,true);
   if(i===4||i===12)clap(t);
   if((A.step%5)===0)tick(t,(A.step%15)===0?1.5:1);
   const b=SEQ.bass[i];if(b!=null)bass(t,55*ED(b),STEP*1.6);
   const l=SEQ.lead[(A.step%32)];if(l!=null&&bar%4!==3)bell(t,220*ED(l));
   if(i===0&&bar%2===0)pad(t,SEQ.pad);
   A.step++;A.next+=STEP;
  }
 }
 function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
 function kick(t){const c=A.ctx,o=c.createOscillator(),g=A.g(0);o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.16);env(g,t,.004,.9,.32);o.connect(g);g.connect(A.mus);o.start(t);o.stop(t+.4)}
 function noiseHit(t,type,f,q,v,d,dest){const c=A.ctx,s=c.createBufferSource();s.buffer=A.W;const b=A.bq(type,f,q),g=A.g(0);env(g,t,.002,v,d);s.connect(b);b.connect(g);g.connect(dest||A.mus);s.start(t,Math.random());s.stop(t+d+.05)}
 function hat(t,k,open){noiseHit(t,'highpass',open?6500:8200,.8,.12*k,open?.09:.035)}
 function clap(t){for(let j=0;j<3;j++)noiseHit(t+j*.011,'bandpass',1700,1.2,.28,.12);noiseHit(t,'bandpass',1700,1.2,.1,.25,A.verb)}
 function tick(t,k){const c=A.ctx,o=c.createOscillator(),g=A.g(0);o.type='triangle';o.frequency.setValueAtTime(1500*k,t);env(g,t,.002,.1,.05);o.connect(g);g.connect(A.mus);o.start(t);o.stop(t+.1)}
 function bass(t,f,d){const c=A.ctx,o=c.createOscillator(),o2=c.createOscillator(),b=A.bq('lowpass',300,9),g=A.g(0);o.type='sawtooth';o2.type='square';o.frequency.value=f;o2.frequency.value=f*.5*1.004;
  b.frequency.setValueAtTime(1400,t);b.frequency.exponentialRampToValueAtTime(160,t+d*.8);env(g,t,.008,.32,d);o.connect(b);o2.connect(b);b.connect(g);g.connect(A.mus);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
 function bell(t,f){const c=A.ctx,car=c.createOscillator(),mod=c.createOscillator(),mg=A.g(f*2.4),g=A.g(0);mod.frequency.value=f*3.51;mod.connect(mg);mg.connect(car.frequency);car.frequency.value=f;
  mg.gain.setValueAtTime(f*2.4,t);mg.gain.exponentialRampToValueAtTime(f*.1,t+.9);env(g,t,.003,.13,1.1);car.connect(g);g.connect(A.mus);
  const dl=c.createDelay(1),fb=A.g(.38),dg=A.g(.5);dl.delayTime.value=STEP*3;g.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(dg);dg.connect(A.verb);
  car.start(t);mod.start(t);car.stop(t+1.3);mod.stop(t+1.3);setTimeout(()=>{try{dl.disconnect();fb.disconnect()}catch(e){}},5000)}
 function pad(t,ns){const c=A.ctx,d=STEP*32,b=A.bq('lowpass',900,.5),g=A.g(0);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+1.2);g.gain.setValueAtTime(.05,t+d-1.5);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  b.connect(g);g.connect(A.mus);g.connect(A.verb);
  for(const n of ns)for(const det of [-6,6]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=110*ED(n);o.detune.value=det;o.connect(b);o.start(t);o.stop(t+d+.1)}}
 function click(){try{if(!A)return;const c=A.ctx,t=c.currentTime,o=c.createOscillator(),g=A.g(0);o.type='square';o.frequency.value=2200;env(g,t,.001,.06,.03);o.connect(g);g.connect(A.sfx);o.start(t);o.stop(t+.06)}catch(e){}}
 function splash(big){try{if(!A)return;noiseHit(A.ctx.currentTime,'lowpass',big?1800:1100,.7,big?.5:.25,big?.9:.5,A.sfx);noiseHit(A.ctx.currentTime+.05,'bandpass',700,1,.3,.6,A.verb)}catch(e){}}
 // ───── scena ─────
 let W=180,H=320,f=200,hy=150;
 const ZN=.7,BACK=12.8,HW=4.6,CEIL=4;
 function pr(X,Y,Z){Z=Math.max(ZN,Z);return [W/2+X*f/Z,hy-(Y-P.camY)*f/Z]}
 function poly(c,pts,fill){c.beginPath();pts.forEach((p,i)=>{const q=pr(p[0],p[1],p[2]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();if(fill){c.fillStyle=fill;c.fill()}}
 function line(c,a,b,col,w){const p=pr(...a),q=pr(...b);c.strokeStyle=col;c.lineWidth=w||1;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}
 function skyInfo(){const s=window.__fzSky&&window.__fzSky();return s||{top:[20,30,60],hor:[120,140,170],sun:{el:.4,az:1,dayL:.7,dusk:0},env:{},storm:0}}
 function drawView(c,S){
  // vetrata: il pianeta com'è adesso, l'orizzonte all'altezza degli occhi
  const a=pr(-HW+.15,CEIL-.15,BACK),b=pr(HW-.15,.12,BACK),x0=a[0],y0=a[1],x1=b[0],y1=b[1];
  c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
  const g=c.createLinearGradient(0,y0,0,hy);g.addColorStop(0,rgb(S.top));g.addColorStop(1,rgb(S.hor));c.fillStyle=g;c.fillRect(x0,y0,x1-x0,hy-y0+1);
  const day=S.sun.dayL;
  if(day<.5){if(!P.stars)P.stars=[...Array(70)].map(()=>[Math.random(),Math.random(),Math.random()]);for(const s of P.stars){c.fillStyle='rgba(255,255,255,'+((1-day*2)*(.3+.6*s[2])*(.75+.25*Math.sin(P.t*2+s[0]*40))).toFixed(2)+')';c.fillRect(x0+s[0]*(x1-x0),y0+s[1]*(hy-y0)*.95,1,1)}}
  // sole o luna che attraversa la vetrata
  const sx=x0+(x1-x0)*(.5+.42*Math.sin(S.sun.az||0)),sy=hy-(hy-y0)*clamp(S.sun.el,-.2,1)*.9;
  if(S.sun.el>-.1){const gg=c.createRadialGradient(sx,sy,1,sx,sy,40);gg.addColorStop(0,'rgba(255,240,210,.9)');gg.addColorStop(.15,'rgba(255,210,150,.5)');gg.addColorStop(1,'rgba(255,180,120,0)');c.fillStyle=gg;c.fillRect(sx-40,sy-40,80,80);c.fillStyle='#fff5e0';c.beginPath();c.arc(sx,sy,3,0,TAU);c.fill()}
  // nuvole lente
  c.fillStyle=rgb(mix(S.hor,[255,255,255],.35),.14+S.storm*.3);for(let k=0;k<6;k++){const cx=x0+(((k*.37+P.t*.004*(1+k*.2))%1.2)-.1)*(x1-x0),cy=y0+(hy-y0)*(.25+.12*k);c.beginPath();c.ellipse(cx,cy,30+k*6,3+k%3,0,0,TAU);c.fill()}
  const E=S.env||{},pal=E.pal||{};
  // sotto l'orizzonte: mare, nubi del gigante gassoso, lava o terra coi colori veri
  let low=E.gas?mix(S.hor,S.top,.4):E.lava?[40,22,20]:(E.seaStack||E.coast)&&pal.sea?pal.sea:(E.seaStack||E.coast)?[26,60,92]:pal.ground||[70,80,70];
  low=mix(low,[0,0,0],.55*(1-day));
  const g2=c.createLinearGradient(0,hy,0,y1);g2.addColorStop(0,rgb(mix(low,S.hor,.45)));g2.addColorStop(1,rgb(mix(low,[0,0,0],.35)));c.fillStyle=g2;c.fillRect(x0,hy,x1-x0,y1-hy);
  // montagne lontane (non sugli oceani)
  if(!E.gas&&!(E.world==='ocean')){const far=mix(pal.far||[90,96,110],S.hor,.55);c.fillStyle=rgb(mix(far,[0,0,0],.5*(1-day)));c.beginPath();c.moveTo(x0,hy);
   for(let x=x0;x<=x1;x+=3){const u=(x-x0)/(x1-x0)*7+(E.seed||1);c.lineTo(x,hy-Math.max(0,(Math.sin(u*1.3)*.6+Math.sin(u*3.1)*.3+.2))*(y1-y0)*.07)}c.lineTo(x1,hy);c.fill()}
  // riflessi sul mare
  if(E.seaStack||E.coast){c.fillStyle=rgb(mix(S.hor,[255,240,220],.4),.35);for(let k=0;k<26;k++){const yy=hy+3+Math.pow(k/26,1.7)*(y1-hy),w=(4+k*1.5)*(.6+.4*Math.sin(P.t*1.3+k*1.7));c.fillRect(sx-w/2+Math.sin(P.t*.8+k)*4,yy,w,1)}}
  if(E.lava){c.fillStyle='rgba(255,110,40,.55)';for(let k=0;k<14;k++){const yy=hy+4+k*(y1-hy)/14;c.fillRect(x0+((k*53)%100)/100*(x1-x0),yy,8+k,1)}}
  // pioggia sul vetro
  if(S.storm>.15){c.fillStyle='rgba(200,215,235,.35)';for(let k=0;k<60*S.storm;k++){const rx=x0+((k*97.13+P.t*7)%1)*(x1-x0),ry=y0+((k*.618+P.t*.4*(1+k%3*.3))%1)*(y1-y0);c.fillRect(rx,ry,1,3)}}
  if(S.flash)P.flash=S.flash;
  // riflesso delle luci sul vetro
  const L=LC(),gl=c.createLinearGradient(0,y1-(y1-y0)*.35,0,y1);gl.addColorStop(0,rgb(L,0));gl.addColorStop(1,rgb(L,.18));c.fillStyle=gl;c.fillRect(x0,y1-(y1-y0)*.35,x1-x0,(y1-y0)*.35);
  c.restore();
  // telaio: montanti sottili in metallo scuro
  for(const X of [-HW+.12,-1.65,1.65,HW-.12])line(c,[X,.1,BACK-.02],[X,CEIL-.1,BACK-.02],'#15161a',Math.max(1,f/BACK*.07));
  line(c,[-HW,.12,BACK-.02],[HW,.12,BACK-.02],'#15161a',Math.max(1,f/BACK*.08));
  return {x0,y0,x1,y1};
 }
 function drawRoom(c,S){
  const L=LC(),day=S.sun.dayL,win=mix(S.hor,[255,255,255],.2),amb=k=>rgb(mix(mix([14,14,16],L,.06),win,.07*day*k));
  c.fillStyle='#08080a';c.fillRect(0,0,W,H);
  // soffitto, pareti, pavimento: cemento scuro a casseri
  poly(c,[[-HW,CEIL,ZN],[HW,CEIL,ZN],[HW,CEIL,BACK],[-HW,CEIL,BACK]],amb(.6));
  for(const s of [-1,1]){
   const grad=c.createLinearGradient(...pr(s*HW,2,ZN+.5),...pr(s*HW,2,BACK));grad.addColorStop(0,'#141416');grad.addColorStop(1,rgb(mix([30,29,30],win,.18*day)));
   poly(c,[[s*HW,0,ZN],[s*HW,0,BACK],[s*HW,CEIL,BACK],[s*HW,CEIL,ZN]],grad);
   for(let y=.45;y<CEIL;y+=.45)line(c,[s*HW,y,ZN],[s*HW,y,BACK],'rgba(0,0,0,.35)',1);
   for(let z=2;z<BACK;z+=1.8)line(c,[s*HW,0,z],[s*HW,CEIL,z],'rgba(0,0,0,.28)',1);
   for(let k=0;k<5;k++){const z=1.4+k*2.1;for(const y of [.9,2.25,3.15]){const q=pr(s*HW,y,z);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(q[0]-1,q[1]-1,2,2)}} // fori dei tiranti
  }
  poly(c,[[-HW,0,ZN],[HW,0,ZN],[HW,0,BACK],[-HW,0,BACK]],amb(1));
  // soffitto: tagli luminosi incassati e travi di cemento
  for(let z=2;z<BACK;z+=1.6)line(c,[-HW,CEIL,z],[HW,CEIL,z],'rgba(0,0,0,.4)',Math.max(1,f/z*.12));
  for(let z=1.5;z<BACK;z+=1)line(c,[-HW,0,z],[HW,0,z],'rgba(0,0,0,.3)',1);
  for(let x=-HW;x<=HW;x+=1)line(c,[x,0,ZN],[x,0,BACK],'rgba(0,0,0,.22)',1);
 }
 // luci indirette: gole luminose lungo il pavimento e il soffitto delle pareti laterali, luce che sale sul cemento
 function drawCoves(c){
  const L=LC(),pulse=.92+.08*Math.sin(P.t*.6);
  c.save();c.globalCompositeOperation='lighter';
  {const L2=mix(L,[255,230,200],.3);for(const x of [-1.2,1.2]){line(c,[x,CEIL-.01,1],[x,CEIL-.01,BACK-.3],rgb(L2,.55),Math.max(1,f/8*.02));
   const p0=pr(x,CEIL,4),gr=c.createRadialGradient(p0[0],p0[1],0,p0[0],p0[1],f*.5);gr.addColorStop(0,rgb(L,.12));gr.addColorStop(1,rgb(L,0));c.fillStyle=gr;c.fillRect(0,0,W,hy)}}
  for(const s of [-1,1]){
   for(const [y0,y1,a] of [[0,1.5,.32],[CEIL,CEIL-1.3,.22]]){
    const p0=pr(s*HW,y0,2),p1=pr(s*HW,y1,2),gr=c.createLinearGradient(p0[0],p0[1],p1[0],p1[1]);gr.addColorStop(0,rgb(L,(a*pulse).toFixed(3)));gr.addColorStop(1,rgb(L,0));
    poly(c,[[s*HW,y0,ZN],[s*HW,y0,BACK],[s*HW,y1,BACK],[s*HW,y1,ZN]],gr);
    line(c,[s*(HW-.05),y0+(y0?-.04:.04),ZN],[s*(HW-.05),y0+(y0?-.04:.04),BACK],rgb(mix(L,[255,255,255],.45),.85),Math.max(1,f/6*.03));
   }
   // alone sul pavimento vicino alla parete
   const q0=pr(s*HW,0,3),q1=pr(s*(HW-1.4),0,3),gf=c.createLinearGradient(q0[0],q0[1],q1[0],q1[1]);gf.addColorStop(0,rgb(L,.2));gf.addColorStop(1,rgb(L,0));
   poly(c,[[s*HW,0,ZN],[s*HW,0,BACK],[s*(HW-1.4),0,BACK],[s*(HW-1.4),0,ZN]],gf);
  }
  c.restore();
 }
 const PX=3,PZ0=2.4,PZ1=12.4,PD=1.5;
 function drawPool(c,S,view){
  const L=LC(),day=S.sun.dayL,deep=mix(mix([6,34,52],L,.28),S.hor,.12*day),surf=-.06,PZ0=P.swim?ZN:2.4;
  // bordo in pietra chiara
  poly(c,[[-PX-.35,.01,PZ0-.35],[PX+.35,.01,PZ0-.35],[PX+.35,.01,PZ1],[-PX-.35,.01,PZ1]],rgb(mix([58,56,54],L,.12)));
  // acqua: profondità + riflesso della vetrata che sfuma verso di noi
  poly(c,[[-PX,surf,PZ0],[PX,surf,PZ0],[PX,surf,PZ1],[-PX,surf,PZ1]],rgb(deep));
  if(P.swim){const ny=pr(0,surf,ZN)[1];c.fillStyle=rgb(mix(deep,L,.15));c.fillRect(0,ny-1,W,H-ny+1)}
  c.save();if(P.swim){c.beginPath();c.rect(0,pr(0,surf,PZ1)[1],W,H)}else poly(c,[[-PX,surf,PZ0],[PX,surf,PZ0],[PX,surf,PZ1],[-PX,surf,PZ1]]);c.clip();
  const far=pr(0,surf,PZ1)[1],near=pr(0,surf,PZ0)[1],rg=c.createLinearGradient(0,far,0,Math.min(H,near));
  rg.addColorStop(0,rgb(mix(S.hor,deep,.25),.9));rg.addColorStop(.35,rgb(mix(S.top,deep,.55),.5));rg.addColorStop(1,rgb(deep,0));c.fillStyle=rg;c.fillRect(0,far,W,Math.min(H,near)-far+2);
  // luce subacquea dalle pareti della vasca
  c.globalCompositeOperation='lighter';
  for(const s of [-1,1]){const q0=pr(s*PX,surf,6),q1=pr(s*PX*.2,surf,6),g=c.createLinearGradient(q0[0],q0[1],q1[0],q1[1]);g.addColorStop(0,rgb(L,.32));g.addColorStop(1,rgb(L,0));c.fillStyle=g;c.fillRect(0,far,W,H-far)}
  // increspature e caustiche
  for(let k=0;k<42;k++){const z=PZ0+.2+Math.pow(k/42,1.5)*(PZ1-PZ0-.3),x=((k*.618+P.t*.03*(1+k%3))%1)*2*PX-PX,w=.25+.5*((k*7)%5)/5,y=surf+.001;
   const a=pr(x-w,y,z),b=pr(x+w,y,z);c.strokeStyle=rgb(mix(L,[255,255,255],.5),(.12+.12*Math.sin(P.t*2+k)).toFixed(3));c.lineWidth=1;c.beginPath();c.moveTo(a[0],a[1]+Math.sin(P.t*1.7+k)*.6);c.lineTo(b[0],b[1]+Math.sin(P.t*1.7+k+1)*.6);c.stroke()}
  // il sole o la luna riflessi
  const sx=pr(-HW,0,BACK)[0]+(pr(HW,0,BACK)[0]-pr(-HW,0,BACK)[0])*(.5+.42*Math.sin(S.sun.az||0));
  if(S.sun.el>-.1)for(let k=0;k<10;k++){const z=PZ1-.4-k*.9,q=pr(0,surf,z),w=(2+k*1.2)*(.6+.4*Math.sin(P.t*2.3+k));c.fillStyle='rgba(255,236,200,'+(.35-k*.03).toFixed(2)+')';c.fillRect(sx+(q[0]-W/2)*0+Math.sin(P.t+k)*2-w/2,q[1],w,1)}
  c.restore();
  // cerchi d'onda intorno a te quando sei in acqua
  for(const r of P.ripples){const q=pr(r.x,surf,r.z),rr=r.r*f/r.z;c.strokeStyle=rgb(mix(L,[255,255,255],.6),(.4*(1-r.r/2.2)).toFixed(3));c.beginPath();c.ellipse(q[0],q[1],rr,rr*.18,0,0,TAU);c.stroke()}
  // bordo a sfioro verso la vetrata
  line(c,[-PX,surf,PZ1],[PX,surf,PZ1],rgb(mix(S.hor,[255,255,255],.3),.7),1);
 }
 function drawSteam(c,S){
  for(const p of P.steam){const q=pr(p.x,p.y,p.z),r=p.r*f/p.z;if(r<.5)continue;const a=.07*Math.sin(Math.PI*p.life/p.max);if(a<=0)continue;
   const g=c.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,'rgba(235,235,240,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(235,235,240,0)');c.fillStyle=g;c.fillRect(q[0]-r,q[1]-r,r*2,r*2)}
 }
 // interruttore sulla parete destra, vicino a te
 const SW={X:HW-.02,Y:1.3,Z:8.2};
 function switchRect(){const a=pr(SW.X,SW.Y+.32,SW.Z-.3),b=pr(SW.X,SW.Y-.32,SW.Z+.3);return {x:Math.min(a[0],b[0]),y:a[1],w:Math.max(8,Math.abs(b[0]-a[0])),h:Math.max(10,b[1]-a[1])}}
 function drawSwitch(c){
  if(P.camY<1)return;const r=switchRect(),L=LC(),m=!!st().poolMusic;
  c.fillStyle='#1b1b1e';c.fillRect(r.x,r.y,r.w,r.h);c.strokeStyle='#3a3a40';c.strokeRect(r.x+.5,r.y+.5,r.w-1,r.h-1);
  const bh=r.h*.38;c.fillStyle=rgb(L);c.fillRect(r.x+2,r.y+3,r.w-4,bh);c.fillStyle=rgb(L,.35+.25*Math.sin(P.t*3));c.fillRect(r.x,r.y,r.w,1);
  c.fillStyle=m?'#ffd36a':'#555';c.fillRect(r.x+2,r.y+r.h-bh-3,r.w-4,bh);
  c.fillStyle=m?'#2a1a00':'#aaa';c.font='bold '+Math.max(7,bh*.8|0)+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('♪',r.x+r.w/2,r.y+r.h-bh/2-3);
  if(P.hintSw>0){c.fillStyle='rgba(255,220,160,'+Math.min(1,P.hintSw).toFixed(2)+')';c.font='9px monospace';c.textAlign='right';c.fillText(LIGHTS[lightIdx()][0]+(m?' · ♪':''),r.x-4,r.y+r.h/2)}
 }
 function drawUnder(c,S){
  const L=LC(),day=S.sun.dayL,deep=mix(mix([4,26,40],L,.3),S.hor,.1*day);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,rgb(mix(deep,[230,240,255],.45)));g.addColorStop(.45,rgb(deep));g.addColorStop(1,rgb(mix(deep,[0,0,0],.6)));c.fillStyle=g;c.fillRect(0,0,W,H);
  // superficie vista da sotto
  c.fillStyle=rgb(mix(L,[255,255,255],.6),.25);for(let k=0;k<30;k++){const y=hy-30-k*4,x=((k*.37+P.t*.05)%1)*W;c.fillRect(x-20,y+Math.sin(P.t*2+k)*2,40+k,1)}
  // fondo piastrellato che fugge verso la vetrata
  const by=-PD;for(let z=PZ0;z<PZ1;z+=.5)line(c,[-PX,by,z],[PX,by,z],rgb(mix(deep,L,.3),.5),1);for(let x=-PX;x<=PX;x+=.5)line(c,[x,by,PZ0],[x,by,PZ1],rgb(mix(deep,L,.3),.5),1);
  // parete di fondo: il vetro a sfioro che si accende del cielo
  poly(c,[[-PX,by,PZ1],[PX,by,PZ1],[PX,-.06,PZ1],[-PX,-.06,PZ1]],rgb(mix(S.hor,deep,.55)));
  c.save();c.globalCompositeOperation='lighter';
  for(let k=0;k<6;k++){const x=((k*.29+P.t*.02)%1)*W;c.fillStyle=rgb(mix(L,[255,255,255],.5),.06);c.beginPath();c.moveTo(x,0);c.lineTo(x+30,0);c.lineTo(x+70+k*10,H);c.lineTo(x+20,H);c.fill()}
  c.restore();
  for(const b of P.bubbles){c.strokeStyle='rgba(220,240,255,.7)';c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.stroke()}
 }
 function step(dt){
  P.t+=dt;P.hintSw=Math.max(0,(P.hintSw||0)-dt*.5);
  const want=P.swim===0?1.6:P.swim===1?.28:-.75;P.camY+=(want-P.camY)*Math.min(1,dt*2.2);
  if(P.swim===2){P.under=(P.under||0)+dt;if(P.under>7)setSwim(1)}
  if(P.steam.length<40&&Math.random()<dt*14)P.steam.push({x:(Math.random()*2-1)*PX,y:0,z:PZ0+.5+Math.random()*(PZ1-PZ0-1),r:.25+Math.random()*.4,life:0,max:4+Math.random()*4,vx:(Math.random()-.5)*.1});
  for(const p of P.steam){p.life+=dt;p.y+=dt*.22;p.r+=dt*.07;p.x+=p.vx*dt}P.steam=P.steam.filter(p=>p.life<p.max);
  if(P.swim===1&&Math.random()<dt*1.2)P.ripples.push({x:(Math.random()-.5)*.3,z:2.9+Math.random()*.3,r:.1});
  for(const r of P.ripples)r.r+=dt*.7;P.ripples=P.ripples.filter(r=>r.r<2.2);
  if(P.camY<0){if(Math.random()<dt*6)P.bubbles.push({x:W*(.35+Math.random()*.3),y:H+4,r:1+Math.random()*2.5,v:20+Math.random()*30});}
  for(const b of P.bubbles){b.y-=b.v*dt;b.x+=Math.sin(P.t*4+b.r*9)*.3}P.bubbles=P.bubbles.filter(b=>b.y>-5);
 }
 function draw(c,w,h,dt){
  W=w;H=h;f=Math.min(H*.85,W*.75);hy=H*(.38+.08*clamp(1-P.camY/1.6,0,1));step(dt);
  const S=skyInfo();
  c.setTransform(1,0,0,1,0,0);
  if(P.camY<-.05){drawUnder(c,S);vignette(c);return}
  drawRoom(c,S);drawView(c,S);drawCoves(c);drawPool(c,S);try{drawPeople(c)}catch(e){}drawSteam(c,S);drawSwitch(c);
  if(P.flash>0){c.fillStyle='rgba(230,235,255,'+(P.flash*.25).toFixed(3)+')';c.fillRect(0,0,W,H);P.flash=Math.max(0,P.flash-dt*2)}
  vignette(c);
 }
 // v6.6 · chi è con te: in acqua fino alle spalle o sul bordo
 const COMP_LINES=['Si sta da dio, qui.','Ancora cinque minuti…','Guarda fuori: sembra che il pianeta respiri.','Non schizzare!','Cambia colore alle luci, dai.','Potrei restare qui fino a domani.'];
 function companion(){try{const n=state.novel;if(!n||n.done&&false)return null;const k=n.campaign==='seme'?'nara':n.campaign==='figlio'?(n.ch<4?'teo':n.ch<7?'sela':null):n.campaign==='foresta'?null:(state.liraStays?'lira':null);return k&&typeof novelCast!=='undefined'&&novelCast[k]?k:null}catch(e){return null}}
 function drawPeople(c){
  const HS=window.__hangarStage;if(!HS||!window.__pxPerson)return;let i=0;
  for(const a of HS.list('pool')){const L=a.look||(a.look=window.__pxLook(a.key)),p=a.pool||(a.pool={X:[1.3,-1.4,.3][i%3],Z:[4.6,5.4,6.4][i%3],swim:true});i++;
   const Y=p.swim?-1.2:0,q=pr(p.X+Math.sin(P.t*.4+i)*.1,Y,p.Z),hh=(L.child?1.4:1.72)*f/p.Z,wl=pr(p.X,-.06,p.Z)[1]-q[1];
   const tk=performance.now()<a.talkUntil,mm=typeof novelCast!=='undefined'&&novelCast[a.key];window.__pxPerson(c,q[0],q[1],hh,L,{talk:tk,clip:p.swim?wl:null,face:mm&&window.__faceHead?window.__faceHead(mm,tk&&Math.floor(performance.now()/130)%2?'open':null):null});a.scr={x:q[0],y:q[1]+(p.swim?wl:0),h:hh};
   if(p.swim){c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(q[0],q[1]+wl,hh*.22,hh*.04,0,0,TAU);c.stroke()}}
 }
 function vignette(c){const g=c.createRadialGradient(W/2,H*.5,H*.25,W/2,H*.5,H*.8);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 function setSwim(v){const was=P.swim;P.swim=v;P.under=0;if(v!==was)splash(v===2||was===0);if(v===1)for(let k=0;k<4;k++)P.ripples.push({x:0,z:3,r:.1+k*.3});try{window.__fzPoolUi&&window.__fzPoolUi()}catch(e){}}
 function tap(x,y){
  audioStart();
  try{for(const a of window.__hangarStage.list('pool')){const s=a.scr;if(s&&Math.abs(x-s.x)<s.h*.35&&y<s.y+4&&y>s.y-s.h*.6){a.talkUntil=performance.now()+2600;P.say=COMP_LINES[(Math.random()*COMP_LINES.length)|0];P.sayT=P.t+3;return true}}}catch(e){}
  if(P.camY>=1){const r=switchRect();if(x>r.x-12&&x<r.x+r.w+12&&y>r.y-12&&y<r.y+r.h+12){const s=st();
    if(y<r.y+r.h/2){s.poolLight=(lightIdx()+1)%LIGHTS.length}else{s.poolMusic=!s.poolMusic;if(s.poolMusic){A&&(A.next=0)}}
    P.hintSw=2.5;click();return true}}
  // l'acqua: entri, poi vai sotto, poi riemergi
  const near=pr(0,-.06,PZ0)[1],far=pr(0,-.06,PZ1)[1];
  if(P.swim===0&&y>far&&y<H){setSwim(1);return true}
  if(P.swim===1){setSwim(2);return true}
  if(P.swim===2){setSwim(1);return true}
  return false;
 }
 window.__fzPool={
  start(){P.on=true;P.swim=0;P.camY=1.6;P.t=0;P.ripples=[];P.bubbles=[];audioStart()},
  stop(){P.on=false;P.swim=0;audioStop()},
  draw,tap,swim:()=>P.swim,leaveWater(){setSwim(0)},setSwim,companion:()=>{try{return companion()}catch(e){return null}},lines:COMP_LINES,click,
  hint(){if(P.say&&P.t<P.sayT)return '«'+P.say+'»';return P.swim===0?'Tocca l’acqua per immergerti · interruttore a destra: luci e musica':P.swim===1?'Tocca per andare sotto':'Tocca per riemergere'},
  lights:LIGHTS,_P:P
 };
})();
