
/* Pixel Universe · Effetti sonori sintetizzati (Web Audio, nessun file esterno). */
(function(){
'use strict';
const AC=window.AudioContext||window.webkitAudioContext;
let ctx=null,master=null,comp=null,verb=null,verbIn=null,noiseBuf=null,active=0;
const last={};
const MAX_VOICES=18;

window.sfxEnabled=function(){return state.sfxEnabled!==false};
window.toggleSfx=function(){
 state.sfxEnabled=!sfxEnabled();
 if(sfxEnabled()){arm();setTimeout(()=>play('chime'),60)}
 syncVolume();save(0,false);universe();
};

function arm(){
 if(!AC||!sfxEnabled())return;
 if(!ctx){
  try{
   ctx=new AC();
   comp=ctx.createDynamicsCompressor();
   comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;
   master=ctx.createGain();master.gain.value=0;
   master.connect(comp);comp.connect(ctx.destination);
   // Riverbero corto «da abitacolo»
   const len=Math.floor(ctx.sampleRate*1.6),imp=ctx.createBuffer(2,len,ctx.sampleRate);
   for(let c=0;c<2;c++){const d=imp.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.4)}
   verb=ctx.createConvolver();verb.buffer=imp;
   verbIn=ctx.createGain();verbIn.gain.value=.22;
   verbIn.connect(verb);verb.connect(master);
   noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  }catch(e){ctx=null;return}
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 syncVolume();
}
function level(){
 if(!sfxEnabled()||document.hidden)return 0;
 return (document.body.classList.contains('novel-transmitting')?.32:.62)*(typeof audioMix==='function'?audioMix().sfx:1);
}
function syncVolume(){if(ctx)master.gain.setTargetAtTime(level(),ctx.currentTime,.08)}
window.addEventListener('audiomix',()=>syncVolume());
function ready(){return ctx&&ctx.state==='running'&&sfxEnabled()&&!document.hidden}

// ── Mattoncini ──
function out(pan,wet){
 const g=ctx.createGain();
 let node=g;
 if(ctx.createStereoPanner&&pan){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);node=p}
 node.connect(master);
 if(wet)node.connect(verbIn);
 return g;
}
function env(g,t,a,peak,d){
 g.gain.setValueAtTime(.0001,t);
 g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);
 g.gain.exponentialRampToValueAtTime(.0001,t+a+d);
}
function tone(dest,t,{type='sine',f=440,to=null,dur=.2,a=.005,peak=.2,curve='exp',detune=0}){
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=detune;
 if(to){if(curve==='lin')o.frequency.linearRampToValueAtTime(to,t+dur);else o.frequency.exponentialRampToValueAtTime(Math.max(1,to),t+dur)}
 env(g,t,a,peak,dur);
 o.connect(g);g.connect(dest);o.start(t);o.stop(t+a+dur+.05);
 track(a+dur);
 return o;
}
function noise(dest,t,{dur=.2,a=.003,peak=.2,type='lowpass',f=1200,to=null,q=.8}){
 const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();
 s.buffer=noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.Q.value=q;
 if(to)fl.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);
 env(g,t,a,peak,dur);
 s.connect(fl);fl.connect(g);g.connect(dest);
 s.start(t,Math.random()*1.5);s.stop(t+a+dur+.05);
 track(a+dur);
}
function track(secs){active++;setTimeout(()=>{active--},(secs+.1)*1000)}
function gate(name,ms){
 const now=performance.now();
 if(last[name]&&now-last[name]<ms)return false;
 last[name]=now;return true;
}
const rp=(s=.35)=>(Math.random()*2-1)*s;

// ── Catalogo dei suoni ──
const S={
 click(t){const d=out(0);tone(d,t,{type:'sine',f:1250,to:900,dur:.035,peak:.05})},
 laser(t,o){
  const d=out(rp(.4),true),hostile=o&&o.hostile;
  tone(d,t,{type:hostile?'sawtooth':'square',f:hostile?980:1500,to:hostile?190:320,dur:.13,peak:.045});
  tone(d,t,{type:'sine',f:hostile?1960:3000,to:hostile?380:640,dur:.09,peak:.02});
 },
 torpedo(t){
  const d=out(rp(.3),true);
  tone(d,t,{type:'triangle',f:340,to:55,dur:.42,peak:.14});
  noise(d,t,{dur:.3,peak:.06,type:'bandpass',f:900,to:300,q:1.2});
 },
 missile(t){
  const d=out(rp(.4),true);
  noise(d,t,{dur:.65,a:.06,peak:.1,type:'bandpass',f:500,to:2600,q:1.6});
  tone(d,t,{type:'sawtooth',f:120,to:260,dur:.5,a:.04,peak:.025});
 },
 hit(t){
  const d=out(rp(.5));
  noise(d,t,{dur:.13,peak:.13,type:'bandpass',f:900,to:300,q:1});
  tone(d,t,{type:'sine',f:150,to:48,dur:.16,peak:.16});
 },
 shield(t){
  const d=out(rp(.5),true);
  tone(d,t,{type:'sine',f:1700,to:2500,dur:.16,peak:.05});
  tone(d,t,{type:'triangle',f:850,to:1250,dur:.12,peak:.03});
 },
 boomSmall(t){
  const d=out(rp(.5),true);
  noise(d,t,{dur:.55,peak:.24,f:2200,to:160});
  tone(d,t,{type:'sine',f:110,to:35,dur:.45,peak:.22});
 },
 boomBig(t){
  const d=out(rp(.3),true);
  noise(d,t,{dur:1.6,a:.01,peak:.34,f:3200,to:90});
  tone(d,t,{type:'sine',f:85,to:26,dur:1.3,peak:.34});
  tone(d,t,{type:'triangle',f:60,to:22,dur:1.1,peak:.16});
  for(let i=0;i<5;i++)noise(d,t+.12+i*.11+Math.random()*.06,{dur:.09,peak:.08,type:'highpass',f:1800});
 },
 launch(t){
  const d=out(0,true);
  for(let i=0;i<3;i++)tone(d,t+i*.09,{type:'sawtooth',f:180,to:900,dur:.3,peak:.035});
  noise(d,t,{dur:.5,peak:.05,type:'highpass',f:2000,to:5000});
 },
 ion(t){
  const d=out(0,true);
  const o=ctx.createOscillator(),lfo=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain();
  o.type='square';o.frequency.setValueAtTime(2200,t);o.frequency.exponentialRampToValueAtTime(140,t+.7);
  lfo.frequency.value=38;lg.gain.value=600;lfo.connect(lg);lg.connect(o.frequency);
  env(g,t,.01,.07,.7);o.connect(g);g.connect(d);o.start(t);lfo.start(t);o.stop(t+.8);lfo.stop(t+.8);track(.8);
  noise(d,t,{dur:.5,peak:.08,type:'bandpass',f:4000,to:600,q:3});
 },
 alarm(t){
  const d=out(0,true);
  for(let i=0;i<3;i++){
   tone(d,t+i*.3,{type:'square',f:880,dur:.13,peak:.05});
   tone(d,t+i*.3+.14,{type:'square',f:660,dur:.13,peak:.05});
  }
 },
 victory(t){
  const d=out(0,true);
  [72,76,79,84].forEach((n,i)=>tone(d,t+i*.12,{type:'triangle',f:mtof(n),dur:i===3?.9:.22,peak:.11}));
  tone(d,t+.36,{type:'sine',f:mtof(60),dur:1,peak:.08});
 },
 defeat(t){
  const d=out(0,true);
  [67,63,60,55].forEach((n,i)=>tone(d,t+i*.22,{type:'triangle',f:mtof(n),dur:i===3?1.1:.3,peak:.1}));
 },
 retreat(t){
  const d=out(0,true);
  tone(d,t,{type:'triangle',f:mtof(69),dur:.25,peak:.08});tone(d,t+.2,{type:'triangle',f:mtof(64),dur:.5,peak:.08});
 },
 jump(t){
  const d=out(0,true);
  tone(d,t,{type:'sawtooth',f:70,to:1800,dur:1.1,a:.05,peak:.07});
  tone(d,t,{type:'sawtooth',f:72,to:1840,dur:1.1,a:.05,peak:.05,detune:12});
  noise(d,t,{dur:1.1,a:.3,peak:.12,type:'bandpass',f:300,to:5000,q:1.4});
  tone(d,t+1.1,{type:'sine',f:240,to:40,dur:.8,peak:.25});
  noise(d,t+1.1,{dur:1.2,peak:.18,f:4000,to:100});
 },
 drillStart(t){const d=out(0);tone(d,t,{type:'sawtooth',f:60,to:180,dur:.45,a:.02,peak:.06})},
 collect(t){
  const d=out(0,true);
  tone(d,t,{type:'sine',f:1319,dur:.25,peak:.09});tone(d,t+.09,{type:'sine',f:1760,dur:.5,peak:.08});
 },
 buy(t){const d=out(0);tone(d,t,{type:'square',f:988,dur:.06,peak:.05});tone(d,t+.06,{type:'square',f:1319,dur:.22,peak:.05})},
 sell(t){const d=out(0,true);[1319,1568,2093].forEach((f,i)=>tone(d,t+i*.07,{type:'square',f,dur:i===2?.3:.07,peak:.045}))},
 shipyard(t){
  const d=out(0,true);
  for(let i=0;i<2;i++){
   noise(d,t+i*.22,{dur:.18,peak:.14,type:'bandpass',f:2400,q:8});
   tone(d,t+i*.22,{type:'triangle',f:220,to:180,dur:.3,peak:.1});
  }
  tone(d,t+.5,{type:'sine',f:mtof(79),dur:.5,peak:.06});
 },
 land(t){
  const d=out(0,true);
  noise(d,t,{dur:1.6,a:.2,peak:.16,f:900,to:120});
  tone(d,t,{type:'sawtooth',f:120,to:45,dur:1.5,a:.2,peak:.04});
  tone(d,t+1.6,{type:'sine',f:90,to:40,dur:.3,peak:.2});
 },
 liftoff(t){
  const d=out(0,true);
  noise(d,t,{dur:1.5,a:.15,peak:.16,f:150,to:1600});
  tone(d,t,{type:'sawtooth',f:45,to:160,dur:1.4,a:.15,peak:.05});
 },
 undock(t){const d=out(0);noise(d,t,{dur:.35,a:.01,peak:.09,type:'highpass',f:3000,to:1200});tone(d,t,{type:'square',f:440,to:220,dur:.08,peak:.03})},
 course(t){const d=out(0);tone(d,t,{type:'sine',f:880,dur:.06,peak:.06});tone(d,t+.08,{type:'sine',f:1175,dur:.12,peak:.06})},
 beam(t){
  const d=out(0,true);
  tone(d,t,{type:'sawtooth',f:40,to:110,dur:1.8,a:.6,peak:.12});
  tone(d,t,{type:'square',f:80,to:220,dur:1.8,a:.6,peak:.05});
  noise(d,t,{dur:1.8,a:.6,peak:.14,type:'bandpass',f:200,to:3000,q:2});
  noise(d,t+1.9,{dur:2.4,peak:.4,f:2500,to:60});
  tone(d,t+1.9,{type:'sine',f:70,to:20,dur:2.2,peak:.4});
 },
 boarding(t){
  const d=out(0,true);
  noise(d,t,{dur:.25,peak:.18,type:'bandpass',f:1800,q:6});
  tone(d,t,{type:'triangle',f:160,to:110,dur:.35,peak:.12});
  for(let i=0;i<6;i++)noise(d,t+.25+i*.07+Math.random()*.03,{dur:.04,peak:.07,type:'highpass',f:1400});
 },
 gun(t,o){const d=out(rp(.6));noise(d,t,{dur:.045,peak:o&&o.enemy?.05:.065,type:'highpass',f:o&&o.enemy?900:1300})},
 cannon(t){
  const d=out(rp(.5),true);
  tone(d,t,{type:'sine',f:130,to:38,dur:.35,peak:.2});
  noise(d,t,{dur:.4,peak:.16,f:1400,to:120});
 },
 punch(t){const d=out(rp(.4));tone(d,t,{type:'sine',f:180,to:60,dur:.14,peak:.22});noise(d,t,{dur:.08,peak:.12,f:2500,to:400})},
 sample(t){const d=out(0,true);tone(d,t,{type:'sine',f:520,to:1300,dur:.12,peak:.08});tone(d,t+.12,{type:'sine',f:780,to:1700,dur:.16,peak:.07})},
 chime(t){const d=out(0,true);tone(d,t,{type:'triangle',f:mtof(79),dur:.3,peak:.09});tone(d,t+.13,{type:'triangle',f:mtof(86),dur:.6,peak:.08})},
 salvage(t){const d=out(0,true);for(let i=0;i<3;i++)noise(d,t+i*.12,{dur:.12,peak:.1,type:'bandpass',f:1500+i*500,q:7});tone(d,t+.4,{type:'square',f:1319,dur:.15,peak:.04})},
 discover(t){const d=out(0,true);tone(d,t,{type:'sine',f:1046,dur:.9,a:.005,peak:.09});tone(d,t+.45,{type:'sine',f:1046,dur:.6,peak:.035})}
};
function mtof(n){return 440*Math.pow(2,(n-69)/12)}

const throttle={laser:55,hit:60,shield:70,gun:38,cannon:120,boomSmall:90,boomBig:160,click:30,punch:120,missile:120,torpedo:120,buy:60,sell:60,discover:1500};
function play(name,o,delay=0){
 if(!ready()||!S[name])return;
 if(active>MAX_VOICES*6&&name!=='boomBig'&&name!=='alarm')return;
 if(!gate(name,throttle[name]||0))return;
 try{S[name](ctx.currentTime+.01+delay,o)}catch(e){}
}
window.playSfx=play;

// ── Suoni continui: motore ed estrattore ──
let engine=null,drill=null;
function loopNode(kind){
 const g=ctx.createGain();g.gain.value=0;g.connect(master);
 const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;
 const f=ctx.createBiquadFilter();
 const o=ctx.createOscillator();
 if(kind==='engine'){
  f.type='lowpass';f.frequency.value=180;o.type='sawtooth';o.frequency.value=48;
  const of=ctx.createBiquadFilter();of.type='lowpass';of.frequency.value=140;
  const og=ctx.createGain();og.gain.value=.35;o.connect(of);of.connect(og);og.connect(g);
 }else{
  f.type='bandpass';f.frequency.value=1400;f.Q.value=2;o.type='sawtooth';o.frequency.value=95;
  const lfo=ctx.createOscillator(),lg=ctx.createGain(),am=ctx.createGain();
  lfo.frequency.value=17;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);
  const og=ctx.createGain();og.gain.value=.5;o.connect(og);og.connect(am);am.connect(g);lfo.start();
 }
 s.connect(f);f.connect(g);s.start();o.start();
 return {g};
}
function setLoop(which,on,vol){
 if(!ctx)return;
 if(which==='engine'&&!engine&&on)engine=loopNode('engine');
 if(which==='drill'&&!drill&&on)drill=loopNode('drill');
 const n=which==='engine'?engine:drill;
 if(n)n.g.gain.setTargetAtTime(on&&ready()?vol:0,ctx.currentTime,on?.4:.25);
}

// ── Agganci alle funzioni del gioco ──
function wrap(name,after){
 const orig=window[name];
 if(typeof orig!=='function')return;
 window[name]=function(...args){
  let before;
  try{before=after.pre?after.pre(...args):undefined}catch(e){}
  const r=orig.apply(this,args);
  try{after.post(r,before,...args)}catch(e){}
  return r;
 };
}
wrap('launchCombatShot',{post(r,b0,b,ship,target,angle,torpedo){if(b!==battle)return;play(torpedo?'torpedo':'laser',{hostile:ship&&ship.hostile})}});
wrap('launchMissileSalvo',{post(r,b0,b){if(b===battle)play('missile')}});
wrap('launchCarrierFighters',{post(r,b0,b){if(b===battle)play('launch')}});
wrap('launchBattleDrones',{pre:(b,h)=>b&&b[h?'enemyDeployed':'droneDeployed'],post(r,was,b,h){if(b===battle&&!was&&b[h?'enemyDeployed':'droneDeployed'])play('launch')}});
wrap('ionBurst',{pre:b=>b&&b.ionAt,post(r,was,b){if(b===battle&&b.ionAt!==was)play('ion')}});
wrap('damageCombatShip',{
 pre:(b,ship)=>ship&&ship.hull,
 post(r,before,b,ship,shot){
  if(b!==battle||!ship)return;
  if(before>0&&ship.hull<=0){play(ship.drone?'boomSmall':'boomBig');return}
  if(shot&&shot.missile)play('boomSmall');
  else if(ship.shieldAt===b.time&&ship.hull===before)play('shield');
  else play('hit');
 }
});
wrap('trade',{pre:()=>state.credits,post(r,c){if(state.credits<c)play('buy');else if(state.credits>c)play('sell')}});
wrap('buyShip',{pre:()=>state.credits,post(r,c){if(state.credits<c)play('shipyard')}});
wrap('boardingChoice',{post(){play('boarding')}});
wrap('advanceCreatureTournament',{post(){play('punch')}});
wrap('collectFieldSample',{pre:()=>JSON.stringify(state.fieldSamples||{}).length,post(r,n){if(JSON.stringify(state.fieldSamples||{}).length!==n)play('sample')}});
wrap('deliverContract',{pre:()=>state.credits,post(r,c){if(state.credits>c)play('chime')}});
wrap('hireCaptain',{post(){play('chime')}});
wrap('recoverWrecks',{post(){play('salvage')}});
wrap('finishMining',{pre:()=>state.cargo?state.cargo.reduce((a,b)=>a+(b||0),0):0,post(r,c){const n=state.cargo?state.cargo.reduce((a,b)=>a+(b||0),0):0;if(n>c)play('collect')}});
wrap('startMining',{pre:()=>miningRun,post(r,was){if(!was&&miningRun)play('drillStart')}});
wrap('setTarget',{post(){play('course')}});
wrap('undock',{post(){play('undock')}});
wrap('discoverSystem',{post(){const n=state.discovered.length;if(n!==lastDiscovered){if(lastDiscovered>=0&&n>lastDiscovered)play('discover');lastDiscovered=n}}});
let lastDiscovered=-1;

// ── Sorveglianza dello stato (eventi che non passano da una sola funzione) ──
let seenBattle=null,seenResult=null,seenSystem=null,seenSurface=false,seenRay=null,groundSeen=new WeakMap();
function poll(){
 if(!ctx)return;
 syncVolume();
 try{
  // Battaglie spaziali
  if(battle&&battle!==seenBattle){seenBattle=battle;seenResult=null;if(!battle.result)play('alarm')}
  if(battle&&battle.result&&seenResult!==battle){
   seenResult=battle;const r=String(battle.result);
   play(r.startsWith('🏆')?'victory':r.startsWith('Sconfitta')?'defeat':'retreat',null,.5);
  }
  // Salto iperspaziale
  if(seenSystem!==null&&state.system!==seenSystem)play('jump');
  seenSystem=state.system;
  // Atterraggio e decollo
  const surf=typeof surfaceEl!=='undefined'&&surfaceEl.classList.contains('active');
  if(surf!==seenSurface){play(surf?'land':'liftoff');seenSurface=surf}
  // Arma planetaria
  if(typeof planetRay!=='undefined'&&planetRay&&planetRay!==seenRay){seenRay=planetRay;play('beam')}
  // Fanteria a terra
  const gb=typeof surfaceBattle!=='undefined'&&surfaceBattle;
  if(gb&&gb.tracers){
   const lastAt=groundSeen.get(gb)??-1;let shots=0,heavy=0,maxAt=lastAt,enemy=false;
   for(const tr of gb.tracers)if(tr.at>lastAt){shots++;if(tr.heavy)heavy++;enemy=tr.enemy;if(tr.at>maxAt)maxAt=tr.at}
   groundSeen.set(gb,maxAt);
   const n=Math.min(4,shots);for(let i=0;i<n;i++)play('gun',{enemy:i%2?!enemy:enemy},i*.045);
   if(heavy)play('cannon');
  }
  // Motore e trivella
  setLoop('engine',!!(state.autopilot&&state.mode==='system'&&!surf),.05);
  setLoop('drill',!!miningRun&&!surf,.05);
 }catch(e){}
}
setInterval(poll,90);

// ── Clic dell’interfaccia ──
document.addEventListener('pointerdown',e=>{
 if(!e.isTrusted)return;
 arm();
 const b=e.target.closest&&e.target.closest('button,.btn,[data-menu-action]');
 if(b&&!b.disabled)play('click');
},{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(e.isTrusted)arm()},{capture:true});
document.addEventListener('visibilitychange',()=>{syncVolume();if(document.hidden){setLoop('engine',false);setLoop('drill',false)}});
})();
