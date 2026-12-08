/* ───────── v6.22 · Resistenza proporzionata e leviatani ─────────
   1) Le difese orbitali di una fazione rispondono alla minaccia: più navi e navi più forti se arrivi con una flotta
      grande e potente, più allerta se le stai già togliendo pianeti. Il giocatore resta favorito: in totale la difesa
      spara circa il 60% della sua flotta (fino a ~90% contro una fazione forte in allerta), mai più di 9 navi.
   2) (v6.23) I leviatani sono passati in src/81-leviatani.js. */
(function(){
 'use strict';
 const TAU=Math.PI*2,clampV=(v,a,b)=>v<a?a:v>b?b:v;
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rn=n=>hs(n)/4294967296;

 /* ══════════ 1 · resistenza proporzionata alla minaccia ══════════ */
 const alertOf=id=>{const a=(state.warAlert||{})[id];if(!a)return 0;return Math.max(0,a.v-Math.floor((state.day-a.day)/6))};
 if(typeof orbitalDefenseProfile==='function'){const _o=orbitalDefenseProfile;orbitalDefenseProfile=function(p){
  const r=_o.apply(this,arguments);if(!r)return r;
  try{const F=formation(),n=F.length;if(!n)return r;
   const prof=F.map(s=>shipPower(s)),avgP=prof.reduce((a,b)=>a+b,0)/n,c=civs[r.enemy]||{};
   const fs=clampV((c.fleetStrength||40)/55,.55,1.3),A=alertOf(r.enemy),vac=typeof civVacant==='function'&&civVacant(r.enemy)?.65:1;
   // quante navi: circa tre quarti della tua formazione (più l'allerta), secondo la forza della flotta della fazione
   const count=Math.max(r.count,Math.min(9,n+2,Math.round((n*.75+.5+A*.6)*fs*vac)));
   // quanto pesano: in tutto circa il 60% della tua potenza di fuoco (di più se la fazione è forte o in allerta)
   const power=Math.max(r.power,Math.round(.6*n*avgP*fs*(1+A*.06)*vac/(1+.7*(count-1))));
   const hull=Math.max(r.hull,Math.round((58+avgP*.65)*(.9+.2*fs)*(1+A*.05)*vac));
   const shield=Math.max(r.shield,Math.round((19+avgP*.18)*(.9+.2*fs)*vac));
   const k=(count*power)/Math.max(1,r.count*r.power);
   return {...r,count,power,hull,shield,reward:Math.round(r.reward*clampV(Math.sqrt(k),1,6)),threat:A};
  }catch(e){return r}}}
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){
  const b=battle;
  try{if(b&&!b.result&&b.kind==='orbital'&&Number.isInteger(b.enemy)&&outcome==='victory'){const W=state.warAlert??={},v=alertOf(b.enemy);W[b.enemy]={v:Math.min(4,v+1),day:state.day};
   if(v+1>=2)log('⚠️ '+(civs[b.enemy]?.name||'La fazione')+' rinforza le difese: allerta '+Math.min(4,v+1)+'/4')}}catch(e){}
  return _f.apply(this,arguments)}}

 // 2 · i leviatani sono in src/81-leviatani.js
})();
