/* v6.39 · Nemici proporzionati alle nuove navi da guerra (src/94).
   Ogni battaglia contro pirati, bulli, balenieri, basi pirata, contatti armati, difese orbitali e di frontiera:
   si misura la forza della tua formazione in «corvette equivalenti» (u._k da src/94; per le altre navi da scafo e fuoco)
   e la flotta nemica sale almeno a una quota di quella forza (pirati 40%, contatti 40%, balenieri 60%, orbitali 60%,
   frontiera 60%, bulli 70%, basi 80%), divisa tra le navi nemiche in proporzione a quanto erano forti.
   Le navi nemiche rinforzate usano le stesse regole delle tue: scafo 85·k^h, batterie multiple, fuoco 41·k^d.
   Non si abbassa mai niente; storie, carriera, campionati e battaglie speciali restano come sono. */
(function(){
 'use strict';
 const RATIO={pirate:.4,contact:.4,orbital:.6,frontierDefense:.6,stationDefense:.6,base:.8,dynasty:.6,megastation:.8};
 const EMPIRE={orbital:1,frontierDefense:1,stationDefense:1,dynasty:1,megastation:1};
 const out=p=>p<=24?p:24+4*Math.sqrt(p-24);
 const equiv=u=>Math.max(.05,Math.sqrt(Math.max(1,u.maxHull||u.hull||1)/85*Math.max(1,out(u.power||1))/41));
 function ratioOf(b){if(b.rivalId!=null)return .6;if(b.bullyId!=null)return .7;if(b.whalerPod!=null)return .6;let r=RATIO[b.kind]||0;
  // imperi: una fazione con una flotta forte schiera di più (fleetStrength 55 = normale), una debole o vacante di meno
  if(r&&EMPIRE[b.kind]&&Number.isInteger(b.enemy)&&civs[b.enemy]){const fs=Math.max(.55,Math.min(1.5,(civs[b.enemy].fleetStrength||40)/55));r*=fs}
  return r}
 // dinastie e rivali: ogni nave che schierano vale almeno 1 + flotta/40 corvette (più la casa è ricca di navi, più sono grosse)
 function floorOf(b){try{const P=state.dynasties&&state.dynasties.people;if(!P)return 0;const id=b.dynastyId!=null?b.dynastyId:b.rivalId;const p=id!=null?P[id]:null;return p?(b.enemies?b.enemies.length:1)*(1+(p.fleet||0)/40):0}catch(e){return 0}}
 if(typeof deployBattle!=='function')return;
 const _db=deployBattle;deployBattle=function(){const r=_db.apply(this,arguments);
  try{const b=battle,WB=window.__warBalance;if(!b||!WB||!b.enemies||!b.enemies.length)return r;const R=ratioOf(b);if(!R)return r;
   const V=b.allies.filter(u=>!u.drone&&u.hull>0).reduce((n,u)=>n+(u._k||equiv(u)),0),T=Math.max(R*V,floorOf(b));
   const E=b.enemies.map(equiv),sum=E.reduce((a,c)=>a+c,0);if(!(sum>0)||sum>=T)return r;
   const t=WB.TU(),before=Math.round(sum);
   // v6.61: i pirati non diventano navi gigantesche. Nessuna nave pirata supera la tua nave più forte:
   // la forza che manca arriva come altre navi pirata di scorta (al massimo 12 in tutto).
   const pirate=b.kind==='pirate'||b.kind==='base'||b.bullyId!=null;let even=0;
   if(pirate){const cap=Math.max(1,...b.allies.filter(u=>!u.drone&&u.hull>0).map(u=>u._k||equiv(u)));
    const need=Math.min(12,Math.ceil(T/cap));
    if(need>b.enemies.length){const src=b.enemies[0],n0=b.enemies.length,cls=['sloop','brig','galleon'];
     for(let j=n0;j<need;j++){const a=Math.random()*Math.PI*2,c={...src,trail:[],missiles:Array.isArray(src.missiles)?src.missiles.slice():src.missiles,target:null,nextTarget:0,
       seed:(src.seed*31+j*7919)>>>0,slot:j,x:src.x+Math.cos(a)*(90+j*25),y:src.y+Math.sin(a)*(90+j*25),cooldown:Math.random()*1.5,hitAt:-9,shieldAt:-9,engineAt:-9,pirateCls:src.pirateCls?cls[j%3]:src.pirateCls,name:src.name};
      b.enemies.push(c);if(Array.isArray(b.units))b.units.push(c);if(Array.isArray(b.hostileTargets)&&b.hostileTargets.includes(src))b.hostileTargets.push(c);E.push(E[0])}
     try{combatLog(b,'🏴 Il pirata non è solo: '+(need-n0)+' navi di scorta escono dall’ombra')}catch(e){}
     try{showBattle()}catch(e){} /* il riquadro dei bersagli va rifatto per le navi nuove */}
    even=T/b.enemies.length}
   b.enemies.forEach((u,i)=>{const k=even||T*E[i]/sum;if(k<=E[i])return;const g=WB.gunsOf(k);
    u.maxHull=u.hull=Math.round(85*Math.pow(k,t.h));u.maxShield=u.shield=Math.round((u.shield||10)*Math.sqrt(k/E[i]));
    u.guns=g;u.power=Math.round(WB.outInv(41*Math.pow(k,t.d)/g));u._k=k});
   b.enemyScaled={from:before,to:Math.round(T)};
   if(b.reward>0)b.reward=Math.round(b.reward*Math.max(1,Math.min(8,Math.sqrt(T/sum))));
   try{combatLog(b,'⚠️ Il nemico ha schierato rinforzi all’altezza della tua flotta')}catch(e){}
  }catch(e){}return r};
 // navi NPC sulla mappa: le classi militari sono cresciute, crescono anche le loro
 try{npcRoleScale.Militare=2.0;npcRoleScale.Pattuglia=1.15}catch(e){}
 // rivali (src/85): la loro nave è una nave da guerra della classe che la loro dinastia può permettersi
 const LINE=['Corvetta Falco','Fregata Giavellotto','Cacciatorpediniere Bastione','Incrociatore Lancia Stellare','Corazzata Fortilizio'],CARR=['Arca da Guerra','Bastione Volante','Cielo di Ferro'];
 function fixRivals(){try{const L=state.live&&state.live.rivals;if(!L)return;const P=state.dynasties&&state.dynasties.people||[];
  for(const r of L){if(r.shipV===2)continue;const fl=(P[r.id]&&P[r.id].fleet)||8,t=fl>=60?4:fl>=40?3:fl>=25?2:fl>=12?1:0,h=((r.id||0)*2654435761>>>0)%7;
   const name=fl>=50&&h===0?CARR[Math.min(2,t-2)]:LINE[t],i=shipTypes.findIndex(s=>s.name===name);if(i>=0)r.ship=i;r.shipV=2}}catch(e){}}
 setInterval(fixRivals,4000);
 window.__enemyScale={RATIO,EMPIRE,equiv,fixRivals};
})();
