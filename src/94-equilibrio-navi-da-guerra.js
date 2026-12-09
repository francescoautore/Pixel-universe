/* ───────── v6.36 · Equilibrio delle navi da guerra ─────────
   Prima: due Corvette da 2.000 cr battevano una nave molto più cara, perché in battaglia lo scafo partiva da 58 per tutti
   e la potenza di fuoco cresceva con la radice (rendimenti decrescenti). Ora:
   · prezzi a cascata: ogni modello più forte della stessa linea costa il 50% in più del precedente, e la sua potenza cresce
     nella stessa proporzione (linea militare 2.000 → 3.000 → 4.500 → 6.750 → 10.125; pirati e baleniere con la loro cascata);
   · in battaglia scafo e danni delle navi militari sono proporzionali alla potenza (quindi al prezzo), moduli compresi:
     due navi da 2.000 valgono quanto una da 4.000, non di più. */
(function(){
 'use strict';
 const BASE=42; // potenza della Corvetta Falco, riferimento
 const byName=n=>shipTypes.find(s=>s.name===n);
 const line=(names,price0,powK)=>names.forEach((n,t)=>{const s=byName(n);if(!s)return;s.price=Math.round(price0*Math.pow(1.5,t));s.power=Math.round(BASE*powK*Math.pow(1.5,t))});
 line(['Corvetta Falco','Fregata Giavellotto','Cacciatorpediniere Bastione','Incrociatore Lancia Stellare','Corazzata Fortilizio'],2000,1);
 line(['Sloop pirata','Brigantino pirata','Galeone pirata'],2400,1);            // un po' più care: bordata e vele solari
 line(['Cacciatrice di leviatani','Baleniera cosmica','Nave-fattoria baleniera'],2600,.7); // pagano la fiocina, combattono meno
 // in battaglia: scafo e fuoco proporzionali alla potenza
 const outInv=o=>o<=24?o:24+Math.pow((o-24)/4,2); // inversa di output=24+4·√(p−24)
 if(typeof deployBattle==='function'){const _db=deployBattle;deployBattle=function(){const r=_db.apply(this,arguments);
  try{if(battle&&battle.allies)for(const u of battle.allies){const sh=u.deckShip,sp=sh&&shipTypes[sh.type];if(!sp||sp.family!=='Militare'||sp.capital||u.drone)continue;if(typeof isCarrierType==='function'&&isCarrierType(sh.type))continue;
   const mods=Math.max(1,(typeof shipPower==='function'?shipPower(sh):sp.power)/Math.max(1,sp.power)),k=sp.power/BASE*mods,crew=u.power/Math.max(1,shipPower(sh));
   u.maxHull=u.hull=Math.round(85*k);u.maxShield=u.shield=Math.round(u.shield*Math.sqrt(k));
   u.power=Math.round(outInv(41*k*crew))}}catch(e){}return r}}
 window.__warBalance={BASE,outInv};
})();
