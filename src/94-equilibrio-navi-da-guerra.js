/* ───────── v6.36 → v6.38 · Equilibrio delle navi ─────────
   v6.36 aveva applicato la cascata del +50% partendo dalla Corvetta, e così le navi grandi finivano per costare MENO di
   prima (Corazzata da 57.500 a 10.125). Ora:
   · prezzi militari a cascata sui prezzi originali: il modello t-esimo di ogni linea costa l'originale × 1,5^t
     (Corvetta ×1, Fregata ×1,5, Cacciatorpediniere ×2,25, Incrociatore ×3,375, Corazzata ×5,06; idem pirati e baleniere);
   · poi TUTTE le navi costano il doppio (anche la Nave Terraformazione);
   · forza proporzionale al prezzo per navi da guerra e portaerei: potenza = 42 × prezzo / prezzo della Corvetta
     (baleniere ×0,7, portaerei ×0,75 perché hanno anche gli stormi di caccia);
   · in battaglia scafo e fuoco proporzionali alla potenza; le navi grandi non sprecano il fuoco su un solo bersaglio:
     hanno più batterie (k^0,55) che sparano su bersagli diversi, così una nave che costa come N corvette vale circa N corvette;
   · ogni classe di nave è più grande del 25% in più rispetto alla precedente (1,3 → 1,625 per classe). */
(function(){
 'use strict';
 const BASE=42,byName=n=>shipTypes.findIndex(s=>s.name===n);
 const lines=[
  [['Corvetta Falco','Fregata Giavellotto','Cacciatorpediniere Bastione','Incrociatore Lancia Stellare','Corazzata Fortilizio'],1],
  [['Sloop pirata','Brigantino pirata','Galeone pirata'],1],
  [['Cacciatrice di leviatani','Baleniera cosmica','Nave-fattoria baleniera'],.7]];
 const orig=shipTypes.map(s=>s.price);
 const skip=i=>typeof planetWeaponType!=='undefined'&&i===planetWeaponType;
 // 1 · cascata del 50% sui prezzi originali delle linee militari
 const kOf=new Map();
 for(const [names,f] of lines)names.forEach((n,t)=>{const i=byName(n);if(i<0)return;shipTypes[i].price=Math.round(orig[i]*Math.pow(1.5,t)/10)*10;kOf.set(i,f)});
 // 2 · tutte le navi al doppio
 shipTypes.forEach((s,i)=>{if(s.price>0)s.price*=2});
 if(typeof shipBuildPrice==='function'){const _b=shipBuildPrice;shipBuildPrice=function(type){const r=_b.apply(this,arguments);return typeof terraformShipType!=='undefined'&&type===terraformShipType&&r===5000?10000:r}}
 // 3 · potenza proporzionale al prezzo
 const REF=shipTypes[byName('Corvetta Falco')].price;
 const isWar=i=>{const s=shipTypes[i];return s&&!skip(i)&&(s.family==='Militare'||s.family==='Portaerei')};
 shipTypes.forEach((s,i)=>{if(!isWar(i))return;const f=s.family==='Portaerei'?.75:(kOf.get(i)??1);s.power=Math.max(12,Math.round(BASE*s.price/REF*f))});
 // 4 · in battaglia
 const outInv=o=>o<=24?o:24+Math.pow((o-24)/4,2); // inversa di output=24+4·√(p−24)
 const TD={g:.65,h:1.15,d:1.05,c:.5},TU=()=>window.__wbTune||TD;
 const gunsOf=k=>Math.max(1,Math.min(60,Math.round(Math.pow(k,TU().g))));
 if(typeof deployBattle==='function'){const _db=deployBattle;deployBattle=function(){const r=_db.apply(this,arguments);
  try{if(battle&&battle.allies)for(const u of battle.allies){const sh=u.deckShip;if(!sh||u.drone||!isWar(sh.type))continue;const sp=shipTypes[sh.type];
   const base=typeof shipPower==='function'?shipPower(sh):sp.power,mods=Math.max(1,base/Math.max(1,sp.power)),k=sp.power/BASE*mods*(sp.family==='Portaerei'?(TU().c??1)*Math.pow(Math.max(1,sp.price/REF/50),-.15):1),crew=u.power/Math.max(1,base),g=gunsOf(k);
   const ex=Math.pow(k,TU().h-1);u.maxHull=u.hull=Math.round(85*k*ex);u.maxShield=u.shield=Math.round(u.shield*Math.sqrt(k));
   u._k=k;u.guns=g;u.power=Math.round(outInv(41*k*crew*Math.pow(k,TU().d-1)/g))}}catch(e){}return r}}
 // batterie: ogni colpo di una nave con più batterie parte anche verso altri bersagli vicini
 if(typeof stepCombat==='function'){const _sc=stepCombat;stepCombat=function(b){const r=_sc.apply(this,arguments);
  try{const L=b.bolts;if(L&&L.length){const add=[];for(const s of L){if(s._g)continue;s._g=1;const sh=s.shooter;if(!sh||!(sh.guns>1)||s.torpedo||s.tint==='#ff5a3a')continue;
    const pool=(sh.hostile?b.friendlyTargets:b.hostileTargets).filter(u=>u.hull>0&&u!==s.target&&Math.hypot(u.x-sh.x,u.y-sh.y)<420);
    pool.sort((a,c)=>Math.hypot(a.x-sh.x,a.y-sh.y)-Math.hypot(c.x-sh.x,c.y-sh.y));
    for(let j=1;j<sh.guns;j++){const t=pool.length?pool[(j-1)%pool.length]:s.target;if(!t)break;add.push({...s,_g:1,target:t,angle:Math.atan2(t.y-s.y,t.x-s.x)+(Math.random()-.5)*.05})}}
   if(add.length)L.push(...add)}}catch(e){}return r}}
 // 5 · grandezza: +25% in più per ogni classe rispetto alla precedente
 if(typeof shipClassScale==='function'){const _s=shipClassScale;shipClassScale=function(type){const r=_s.apply(this,arguments);const sp=shipTypes[type];if(!sp||sp.starter||skip(type)||(typeof terraformShipType!=='undefined'&&type===terraformShipType))return r;return r*Math.pow(1.25,sp.tier||0)}}
 if(typeof combatClassFrame==='function'){const _f=combatClassFrame;combatClassFrame=function(scale,carrier,fighters,tier){const r=_f.apply(this,arguments);if(carrier)return {...r,size:Math.round(240*Math.pow(1.12,tier||0)),radius:Math.round(62*Math.pow(1.12,tier||0))};const k=Math.max(.8,Math.min(2.8,scale));return {...r,size:Math.round(48*k),radius:Math.round(13*Math.sqrt(k))}}}
 window.__warBalance={BASE,outInv,gunsOf,REF,orig,TU};
})();
