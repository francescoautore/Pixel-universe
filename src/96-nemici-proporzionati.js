/* v6.39 · Nemici proporzionati alle nuove navi da guerra (src/94).
   Ogni battaglia contro pirati, bulli, balenieri, basi pirata, contatti armati, difese orbitali e di frontiera:
   si misura la forza della tua formazione in «corvette equivalenti» (u._k da src/94; per le altre navi da scafo e fuoco)
   e la flotta nemica sale almeno a una quota di quella forza (pirati 40%, contatti 40%, balenieri 60%, orbitali 60%,
   frontiera 60%, bulli 70%, basi 80%), divisa tra le navi nemiche in proporzione a quanto erano forti.
   Le navi nemiche rinforzate usano le stesse regole delle tue: scafo 85·k^h, batterie multiple, fuoco 41·k^d.
   Non si abbassa mai niente; storie, carriera, campionati e battaglie speciali restano come sono. */
(function(){
 'use strict';
 const RATIO={pirate:.4,contact:.4,orbital:.6,frontierDefense:.6,base:.8};
 const out=p=>p<=24?p:24+4*Math.sqrt(p-24);
 const equiv=u=>Math.max(.05,Math.sqrt(Math.max(1,u.maxHull||u.hull||1)/85*Math.max(1,out(u.power||1))/41));
 function ratioOf(b){if(b.bullyId!=null)return .7;if(b.whalerPod!=null)return .6;return RATIO[b.kind]||0}
 if(typeof deployBattle!=='function')return;
 const _db=deployBattle;deployBattle=function(){const r=_db.apply(this,arguments);
  try{const b=battle,WB=window.__warBalance;if(!b||!WB||!b.enemies||!b.enemies.length)return r;const R=ratioOf(b);if(!R)return r;
   const V=b.allies.filter(u=>!u.drone&&u.hull>0).reduce((n,u)=>n+(u._k||equiv(u)),0),T=R*V;
   const E=b.enemies.map(equiv),sum=E.reduce((a,c)=>a+c,0);if(!(sum>0)||sum>=T)return r;
   const t=WB.TU(),before=Math.round(sum);
   b.enemies.forEach((u,i)=>{const k=T*E[i]/sum;if(k<=E[i])return;const g=WB.gunsOf(k);
    u.maxHull=u.hull=Math.round(85*Math.pow(k,t.h));u.maxShield=u.shield=Math.round((u.shield||10)*Math.sqrt(k/E[i]));
    u.guns=g;u.power=Math.round(WB.outInv(41*Math.pow(k,t.d)/g));u._k=k});
   b.enemyScaled={from:before,to:Math.round(T)};
   try{combatLog(b,'⚠️ Il nemico ha schierato rinforzi all’altezza della tua flotta')}catch(e){}
  }catch(e){}return r};
 window.__enemyScale={RATIO,equiv};
})();
