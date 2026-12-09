/* ───────── v6.29 · Battaglie saltabili quando attacchi un pianeta ─────────
   ⏩ compare durante la battaglia orbitale e sul pianeta durante l'invasione: la battaglia viene simulata fino in fondo
   con le stesse regole (stepCombat / advanceGroundFront), quindi esito, perdite e ricompense sono quelli veri.
   A terra: se uno scontro è in corso lo finisce; altrimenti lancia gli assalti uno dopo l'altro finché il pianeta
   è conquistato, le truppe finiscono o dopo 15 assalti. Serve comunque aver scelto il punto di sbarco. */
(function(){
 'use strict';
 const ORBIT=['orbital','megastation','mystery'];
 const btn=document.createElement('button');btn.id='pu-skip';btn.type='button';btn.textContent='⏩ Salta';
 btn.style.cssText='position:fixed;top:62px;right:10px;z-index:9000;display:none;padding:9px 14px;border-radius:20px;border:1px solid rgba(255,220,150,.6);background:rgba(30,22,10,.88);color:#ffe2a8;font:bold 14px system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.5)';
 document.body.appendChild(btn);
 const surfaceOpen=()=>{try{return surfaceEl.classList.contains('active')}catch(e){return false}};
 const orbitSkippable=()=>{try{return !!battle&&!battle.result&&!battle.ending&&!battle.boarding&&ORBIT.includes(battle.kind)}catch(e){return false}};
 const groundSkippable=()=>{try{return surfaceOpen()&&!surfacePaused&&(!!surfaceBattle||surfaceBattlefieldReady())}catch(e){return false}};

 function skipOrbit(){const b=battle;if(!b||b.result||b.ending)return;let out=null;
  for(let i=0;i<60000&&!out;i++){out=stepCombat(b,combatStep);if(b.boarding)break}
  if(b.boarding){toast('⏩ Abbordaggio in corso: finiscilo a mano');return}
  if(!out){const al=(b.allies||[]).reduce((n,s)=>n+Math.max(0,s.hull),0),en=(b.enemies||[]).reduce((n,s)=>n+Math.max(0,s.hull),0);out=al>en?'victory':'retreat'}
  b.bolts=[];b.ending=out;b.endAt=b.time;b.accumulator=0;try{updateBattleHud(b)}catch(e){}}
 const ended=b=>b.elapsed>=b.duration||!b.friendly.live||(!b.siege&&!b.hostile.live)||b.control.every(v=>v>=100);
 function finishFront(){const b=surfaceBattle;if(!b)return;for(let i=0;i<4000&&surfaceBattle===b&&!ended(b);i++)advanceGroundFront(b,.05);if(surfaceBattle===b)settleGroundBattle()}
 function skipGround(){const si=surfaceSystem,pi=surfacePlanet,key=si+':'+pi;
  if(surfaceBattle){finishFront();if(surfaceBattle||state.owned.includes(key)||groundStrength()<1){try{surfaceMenu()}catch(e){}return}}
  try{window.__autoLanding&&window.__autoLanding(si,pi)}catch(e){}
  let turns=0;while(turns<15&&!state.owned.includes(key)&&groundStrength()>=1&&surfaceBattlefieldReady()){
   if(!surfaceAttack('advance'))break;turns++;finishFront()}
  const p=systems[si]&&systems[si].planets[pi];
  if(state.owned.includes(key))toast('🏆 '+(p?p.name:'Il pianeta')+' è tuo · '+turns+' assalti');
  else if(groundStrength()<1)toast('🪖 Truppe esaurite: recluta un nuovo esercito');
  else if(turns>=15)toast('⏩ Dopo 15 assalti la resistenza tiene ancora');
  try{surfaceMenu()}catch(e){}try{window.__globePanel&&window.__globePanel()}catch(e){}}
 btn.onclick=e=>{e.stopPropagation();try{if(orbitSkippable())skipOrbit();else if(groundSkippable())skipGround()}catch(err){console.error(err)}btn.style.display='none'};
 setInterval(()=>{const o=orbitSkippable(),g=!o&&groundSkippable();btn.style.display=o||g?'block':'none';if(o)btn.textContent='⏩ Salta la battaglia';else if(g)btn.textContent=surfaceBattle?'⏩ Salta lo scontro':'⏩ Risolvi l’invasione'},400);
 window.__skipBattle={skipOrbit,skipGround};
})();
