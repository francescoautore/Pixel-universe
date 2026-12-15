/* Bilanciamento dei rivali e degli incontri speciali. Le flotte di mappa e di guerra
   definiscono ciascuna nave direttamente, con le proprie caratteristiche. */
(function(){
 'use strict';
 const RATIO={};
 const out=p=>p<=24?p:24+4*Math.sqrt(p-24);
 const equiv=u=>Math.max(.05,Math.sqrt(Math.max(1,u.maxHull||u.hull||1)/85*Math.max(1,out(u.power||1))/41));
 const deploy=deployBattle;
 deployBattle=function(config){
  const before=battle,result=deploy.apply(this,arguments),b=battle,wb=window.__warBalance;
  const ratio=RATIO[config.kind]||0;
  if(!b||b===before||!wb||!ratio||config.enemyShips)return result;
  const target=ratio*b.allies.reduce((n,u)=>n+(u._k||equiv(u)),0);
  const total=b.enemies.reduce((n,u)=>n+equiv(u),0);
  if(total>=target)return result;
  const t=wb.TU(),factor=target/total;
  for(const u of b.enemies){
   const k=equiv(u)*factor;
   u.maxHull=u.hull=Math.round(85*Math.pow(k,t.h));
   u.maxShield=u.shield=Math.round((u.shield||10)*Math.sqrt(factor));
   u.guns=wb.gunsOf(k);u.power=Math.round(wb.outInv(41*Math.pow(k,t.d)/u.guns));u._k=k;
  }
  if(b.reward>0)b.reward=Math.round(b.reward*Math.min(8,Math.sqrt(factor)));
  return result;
 };
 // navi NPC sulla mappa: le classi militari sono cresciute, crescono anche le loro
 try{npcRoleScale.Militare=2.0;npcRoleScale.Pattuglia=1.15}catch(e){}
 // rivali (src/85): la loro nave è una nave da guerra della classe che la loro dinastia può permettersi
 const LINE=['Corvetta Falco','Fregata Giavellotto','Cacciatorpediniere Bastione','Incrociatore Lancia Stellare','Corazzata Fortilizio'],CARR=['Arca da Guerra','Bastione Volante','Cielo di Ferro'];
 function fixRivals(){try{const L=state.live&&state.live.rivals;if(!L)return;const P=state.dynasties&&state.dynasties.people||[];
  for(const r of L){if(r.shipV===2)continue;const fl=(P[r.id]&&P[r.id].fleet)||8,t=fl>=60?4:fl>=40?3:fl>=25?2:fl>=12?1:0,h=((r.id||0)*2654435761>>>0)%7;
   const name=fl>=50&&h===0?CARR[Math.min(2,t-2)]:LINE[t],i=shipTypes.findIndex(s=>s.name===name);if(i>=0)r.ship=i;r.shipV=2}}catch(e){}}
 setInterval(fixRivals,4000);
 window.__enemyScale={RATIO,equiv,fixRivals};
})();
