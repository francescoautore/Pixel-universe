
/* Pixel Universe · Portacaccia interstellare: prezzo, numero di caccia, armamento dei caccia e armi di difesa. */
(function(){
'use strict';
const esc4=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const CARRIER_PRICES=[100000,160000,250000,380000,560000];
shipTypes.forEach(m=>{if(m.family==='Portaerei'&&!m.starter)m.price=CARRIER_PRICES[m.tier]??CARRIER_PRICES[4]});

const FIGHTER_WEAPONS={
 laser:{name:'Cannoncini laser',cost:0,desc:'Fuoco rapido, standard'},
 missili:{name:'Missili aria-spazio',cost:700,desc:'+60% danni, siluri contro gli scafi'},
 plasma:{name:'Cannoni al plasma',cost:1500,desc:'+120% danni, scafo rinforzato'}
};
const DEFENSES={
 mitra:{name:'Mitra laser',icon:'🔫',cost:3000,desc:'Raffiche continue contro caccia e droni'},
 fascio:{name:'Cannone a fascio',icon:'⚡',cost:12000,desc:'Raggio pesante contro le navi nemiche'},
 missili:{name:'Lanciamissili',icon:'🚀',cost:7500,desc:'Salve di missili guidati'},
 contraerea:{name:'Contraerea',icon:'💥',cost:4500,desc:'Abbatte missili e siluri in arrivo'}
};
const INCLUDED_FIGHTERS=6,FIGHTER_COST=1800;
const tierOf=type=>shipTypes[type]?.tier||0;
const capFighters=(type,ship)=>10+2*tierOf(type)+2*Math.floor(ship?moduleLevel(ship,'hangar'):0);
const defenseSlots=type=>4+2*tierOf(type);
const defaultCfg=type=>({fighters:Math.min(INCLUDED_FIGHTERS+2*tierOf(type),capFighters(type)),weapon:'laser',def:{mitra:2,fascio:0,missili:0,contraerea:0}});
function cfgOf(ship){if(!isCarrierType(ship.type))return null;ship.carrierCfg??=defaultCfg(ship.type);return ship.carrierCfg}
window.carrierConfigOf=cfgOf;
// Costo degli extra rispetto alla dotazione inclusa nel prezzo base.
function extrasCost(type,cfg,from=null){
 const base=from||{fighters:INCLUDED_FIGHTERS+2*tierOf(type),weapon:'laser',def:{mitra:2,fascio:0,missili:0,contraerea:0}};
 const added=Math.max(0,cfg.fighters-base.fighters),w=FIGHTER_WEAPONS[cfg.weapon].cost;
 let c=added*FIGHTER_COST+(cfg.weapon===base.weapon?added*w:cfg.fighters*w);
 for(const k of Object.keys(DEFENSES))c+=Math.max(0,cfg.def[k]-(base.def[k]||0))*DEFENSES[k].cost;
 return c;
}
/* ── effetti in battaglia ── */
const _cf=carrierFighters;
carrierFighters=function(ship){const c=ship&&isCarrierType(ship.type)?cfgOf(ship):null;if(c)return Math.max(0,Math.min(c.fighters,capFighters(ship.type,ship)));return _cf(ship)};
const _lcf=launchCarrierFighters;
launchCarrierFighters=function(b,carrier,count){
 _lcf(b,carrier,count);
 if(carrier.hostile)return;
 const w=carrier.deckShip&&cfgOf(carrier.deckShip)?.weapon;if(!w||w==='laser')return;
 for(const f of b.friendlyDrones)if(f.mothership===carrier&&!f.armed){f.armed=w;
  if(w==='missili'){f.power=Math.round(f.power*1.6);f.torpedoes=true}
  if(w==='plasma'){f.power=Math.round(f.power*2.2);f.hull=Math.round(f.hull*1.2);f.maxHull=f.hull}}
};
const _deploy=deployBattle;
deployBattle=function(config){
 const r=_deploy(config);
 try{if(battle&&!battle.result)for(const u of battle.allies){const c=u.deckShip&&cfgOf(u.deckShip);if(!c||u.carrierArmed)continue;u.carrierArmed=true;
  if(c.def.missili>0)(u.missiles??=[]).push({...missileClasses.msl2,id:'carrierMsl',count:c.def.missili,ready:2,reload:4.5/Math.max(1,c.def.missili*.6)});
  combatLog(battle,u.name+' · '+c.fighters+' caccia ('+FIGHTER_WEAPONS[c.weapon].name+') · difese: '+Object.entries(c.def).filter(([,n])=>n>0).map(([k,n])=>n+' '+DEFENSES[k].name).join(', '))}}catch(e){}
 return r;
};
function nearest(list,x,y,max){let best=null,bd=max;for(const u of list){if(!(u.hull>0))continue;const d=Math.hypot(u.x-x,u.y-y);if(d<bd){bd=d;best=u}}return best}
function carrierDefense(b,dt){
 for(const u of b.allies){
  if(!(u.hull>0)||!u.deckShip||!isCarrierType(u.deckShip.type))continue;
  const c=cfgOf(u.deckShip),tier=tierOf(u.deckShip.type);u.defT??={};
  b.defenseBeams??=[];
  // mitra laser
  if(c.def.mitra>0&&b.time>=(u.defT.mitra||0)){
   u.defT.mitra=b.time+.45/c.def.mitra;
   const t=nearest(b.enemies.filter(e=>e.drone).concat(b.enemyDrones),u.x,u.y,190)||nearest(b.enemies,u.x,u.y,150);
   if(t)antiDroneHit(b,u,t,t.drone?5+tier:2+tier,'#9ff7ff');
  }
  // contraerea
  if(c.def.contraerea>0&&b.time>=(u.defT.aa||0)){
   const s=b.bolts.find(x=>x.hostile&&(x.missile||x.torpedo)&&x.ttl>0&&Math.hypot(x.x-u.x,x.y-u.y)<170);
   if(s){u.defT.aa=b.time+.7/c.def.contraerea;s.ttl=0;b.defenseBeams.push({x:u.x,y:u.y,tx:s.x,ty:s.y,tint:'#ffd27a',until:b.time+.12});combatEffect(b,s.x,s.y,'#ffe0a8','hit')}
   else{const d=nearest(b.enemyDrones,u.x,u.y,140);if(d){u.defT.aa=b.time+.9/c.def.contraerea;antiDroneHit(b,u,d,3+tier,'#ffd27a')}}
  }
  // cannone a fascio
  if(c.def.fascio>0&&b.time>=(u.defT.beam||0)){
   const t=nearest(b.enemies.filter(e=>!e.drone),u.x,u.y,360);
   if(t){u.defT.beam=b.time+4.2/c.def.fascio;
    for(let k=0;k<3;k++)b.defenseBeams.push({x:u.x,y:u.y+(k-1)*2,tx:t.x,ty:t.y,tint:k===1?'#ffffff':'#ff7cff',until:b.time+.35});
    damageCombatShip(b,t,{x:t.x,y:t.y,damage:18+tier*7,tint:'#ff7cff'});combatEffect(b,t.x,t.y,'#ff9cff','burst');
    if(typeof playSfx==='function')playSfx('ion');}
  }
 }
}
const _step=stepCombat;
stepCombat=function(b,dt){try{if(!b.result&&!b.ending)carrierDefense(b,dt)}catch(e){}return _step(b,dt)};

/* ── configuratore ── */
let draft=null;
function configHtml(type,cfg,from,onChange){
 const cap=capFighters(type),slots=defenseSlots(type),used=Object.values(cfg.def).reduce((a,b)=>a+b,0);
 const step=(label,val,dec,inc,extra='')=>'<div class="line"><span><b>'+label+'</b><small>'+extra+'</small></span><div class="trade-actions">'+btn('−',dec)+'<b class="cfg-val">'+val+'</b>'+btn('+',inc)+'</div></div>';
 let h='<div class="carrier-cfg"><h3>✈️ Stormo di caccia</h3>';
 h+=step('Caccia imbarcati',cfg.fighters+' / '+cap,()=>{cfg.fighters=Math.max(0,cfg.fighters-1);onChange()},()=>{cfg.fighters=Math.min(cap,cfg.fighters+1);onChange()},
  (from?'Già a bordo: '+from.fighters:INCLUDED_FIGHTERS+2*tierOf(type)+' inclusi nel prezzo')+' · ogni caccia in più '+fleetCredits(FIGHTER_COST));
 h+='<p><b>Armamento dei caccia</b></p><div class="chips">'+Object.entries(FIGHTER_WEAPONS).map(([k,w])=>btn((cfg.weapon===k?'✓ ':'')+w.name+(w.cost?' · '+fleetCredits(w.cost)+'/caccia':''),()=>{cfg.weapon=k;onChange()})).join('')+'</div>';
 h+='<p class="muted">'+esc4(FIGHTER_WEAPONS[cfg.weapon].desc)+'</p>';
 h+='<h3>🛡️ Armi di difesa · '+used+'/'+slots+' postazioni</h3>';
 for(const [k,d] of Object.entries(DEFENSES))h+=step(d.icon+' '+d.name,cfg.def[k],()=>{cfg.def[k]=Math.max(0,cfg.def[k]-1);onChange()},()=>{if(used<slots){cfg.def[k]++;onChange()}else toast('Postazioni di difesa esaurite')},d.desc+' · '+fleetCredits(d.cost)+' ciascuna');
 return h+'</div>';
}
// Cantiere: categoria rinominata, configurazione prima di costruire, configurazione dei portacaccia esistenti.
const _shipyard=shipyard;
shipyard=function(selected=1,quantity=1,family){
 _shipyard(selected,quantity,family);
 try{
   const order=panel.querySelector('.ship-order');
  const isCarrierPage=[...panel.querySelectorAll('.chips button')].some(b=>/^✓ Portacaccia/.test(b.textContent));
  if(isCarrierPage&&order){
   const type=shipTypes.findIndex((m,i)=>m.family==='Portaerei'&&!m.starter&&order.querySelector('b')?.textContent===m.name);
   if(type>=0){
    if(!draft||draft.type!==type)draft={type,cfg:defaultCfg(type)};
    const box=document.createElement('div');
    const render=()=>{const extra=extrasCost(type,draft.cfg);box.innerHTML=configHtml(type,draft.cfg,null,()=>{render()})+
     '<p class="carrier-total">Prezzo base '+fleetCredits(shipBuildPrice(type))+' + configurazione '+fleetCredits(extra)+' = <b>'+fleetCredits(shipBuildPrice(type)+extra)+'</b> per nave</p>'};
    render();order.querySelector('label')?.before(box);
   }
  }
  const mine=state.ships.map((s,i)=>({s,i})).filter(({s})=>isCarrierType(s.type));
  if(mine.length&&isCarrierPage){
   const box=document.createElement('div');
   box.innerHTML='<h3>⚙️ I tuoi portacaccia</h3>'+mine.map(({s,i})=>{const c=cfgOf(s);return '<div class="line"><span><b>'+esc4(s.name)+'</b><small>'+c.fighters+' caccia · '+FIGHTER_WEAPONS[c.weapon].name+' · '+Object.entries(c.def).filter(([,n])=>n).map(([k,n])=>n+' '+DEFENSES[k].name).join(', ')+'</small></span>'+btn('Configura',()=>carrierRefit(i))+'</div>'}).join('');
   panel.append(...box.childNodes);
  }
 }catch(e){console.error(e)}
};
const _buy=buyShip;
buyShip=function(type,quantity=1,escortFor=null){
 if(!isCarrierType(type)||escortFor)return _buy(type,quantity,escortFor);
 const cfg=draft?.type===type?JSON.parse(JSON.stringify(draft.cfg)):defaultCfg(type),extra=extrasCost(type,cfg)*quantity;
 if(state.credits<shipBuildPrice(type)*quantity+extra){toast('Crediti insufficienti per la configurazione scelta');return}
 const before=state.credits;_buy(type,quantity,escortFor);
 if(state.credits<before){state.credits-=extra;(state.carrierCfgQueue??=[]).push(...Array.from({length:quantity},()=>({type,cfg:JSON.parse(JSON.stringify(cfg))})));save(0,false);if(extra)toast('⚙️ Configurazione: '+fleetCredits(extra));updateUI()}
};
const _add=addFleetShip;
addFleetShip=function(type){
 const ship=_add(type);
 try{if(isCarrierType(type)){const q=state.carrierCfgQueue||[],k=q.findIndex(x=>x.type===type);if(k>=0){ship.carrierCfg=q[k].cfg;q.splice(k,1)}else ship.carrierCfg=defaultCfg(type)}}catch(e){}
 return ship;
};
function carrierRefit(i){
 const ship=state.ships[i];if(!ship||!isCarrierType(ship.type))return;
 const cur=cfgOf(ship);let next=JSON.parse(JSON.stringify(cur));
 const show=()=>{
  const cost=extrasCost(ship.type,next,cur);
  openMenu('carrierRefit:'+i,show,'<h2>⚙️ '+esc4(ship.name)+'</h2><p class="muted">Portacaccia interstellare · '+esc4(shipTypes[ship.type].name)+'. Paghi solo ciò che aggiungi; ciò che togli resta in deposito senza rimborso.</p>'+
   configHtml(ship.type,next,cur,show)+'<p class="carrier-total">Costo dell’intervento: <b>'+fleetCredits(cost)+'</b></p><div class="chips">'+
   btn('✓ Applica',()=>{if(state.credits<cost){toast('Crediti insufficienti');return}state.credits-=cost;ship.carrierCfg=next;save(0,false);updateUI();toast('⚙️ '+ship.name+' riconfigurata');carrierRefit(i)})+
   btn('← Cantiere',()=>shipyard(-1,1,'Portaerei'))+'</div>');
 };
 show();
}
window.carrierRefit=carrierRefit;
// Pulsante «Configura» anche negli ordini della nave.
const _orders=shipOrders;
shipOrders=function(i){
 _orders(i);
 const sh=state.ships[i];if(!sh||!isCarrierType(sh.type))return;
 try{const box=document.createElement('div');box.innerHTML='<div class="chips">'+btn('⚙️ Configura caccia e difese',()=>carrierRefit(i))+'</div>';panel.querySelector('h2')?.after(...box.childNodes)}catch(e){}
};
const css=document.createElement('style');
css.textContent='.carrier-cfg{border:2px solid #4a7aa0;background:rgba(80,140,200,.08);padding:6px 8px;margin:8px 0}.carrier-cfg h3{margin:6px 0}.cfg-val{min-width:54px;text-align:center;display:inline-block}.carrier-total{font-size:14px;color:#ffe7a8}';
document.head.appendChild(css);
/* ── v6.53: stormi doppi, caccia due volte più resistenti, piccoli siluri a ricerca con la scia ── */
const _dep2=deployBattle;
deployBattle=function(config){const r=_dep2.apply(this,arguments);
 try{const b=battle;if(b&&!b.result&&!b.wingsDoubled){b.wingsDoubled=true;for(const u of [...b.allies,...b.enemies])if(u&&u.capital&&u.fighters!=null&&!u.drone){u.fighters=Math.round(u.fighters*2);u.fightersLeft=undefined}}}catch(e){}
 return r};
const _lcf2=launchCarrierFighters;
launchCarrierFighters=function(b,carrier,count){const before=new Set(carrier.hostile?b.enemyDrones:b.friendlyDrones);const r=_lcf2.apply(this,arguments);
 try{for(const f of (carrier.hostile?b.enemyDrones:b.friendlyDrones))if(!before.has(f)&&f.mothership===carrier&&!f.toughened){f.toughened=true;f.hull=Math.round(f.hull*2);f.maxHull=Math.round((f.maxHull||f.hull/2)*2);if(f.maxHull<f.hull)f.maxHull=f.hull;f.torpAt=(b.time||0)+2+Math.random()*3}}catch(e){}
 return r};
const _scF=stepCombat;
stepCombat=function(b,dt){const r=_scF.apply(this,arguments);
 try{if(!r&&b&&!b.result){const all=[...(b.friendlyDrones||[]),...(b.enemyDrones||[])];
   for(const f of all){if(!f.starfighter||!(f.hull>0)||f.torpAt==null||b.time<f.torpAt)continue;if(f.disabledUntil>b.time)continue;
    const foes=(f.hostile?b.friendlyTargets:b.hostileTargets)||[];let t=null,bd=460;for(const u of foes){if(!(u.hull>0)||u.drone)continue;const d=Math.hypot(u.x-f.x,u.y-f.y);if(d<bd){bd=d;t=u}}
    if(!t){f.torpAt=b.time+1.2;continue}
    f.torpAt=b.time+5+Math.random()*2.5;
    b.bolts.push({x:f.x,y:f.y,angle:Math.atan2(t.y-f.y,t.x-f.x),speed:110,maxSpeed:250,turn:3.4,ttl:4.2,hostile:f.hostile,damage:Math.round(6+(f.power||3)*1.6),missile:true,cls:'S',target:t,shooter:f,tint:f.hostile?'#ff9a6a':'#9ff0ff',trail:[],armed:.12,small:true})}}}catch(e){}
 return r};
})();
