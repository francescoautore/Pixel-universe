
(function(){
 // ─── fazione dominante del sistema locale ───
 function dominantCiv(sid=state.system){
  const sys=systems[sid];if(!sys)return -1;
  const cnt={};
  for(const p of sys.planets){if(p.gone||!(p.population>0)||state.owned.includes(sid+':'+p.id))continue;if(p.owner>=0&&civs[p.owner])cnt[p.owner]=(cnt[p.owner]||0)+1}
  let best=-1,bn=0;for(const [k,n] of Object.entries(cnt))if(n>bn){bn=n;best=Number(k)}
  return best>=0?best:(Number.isInteger(sys.owner)&&civs[sys.owner]?sys.owner:-1);
 }
 const sidCiv=()=>{const c=dominantCiv();return c>=0?civs[c]:null};
 window.yardSpecies=()=>{const c=sidCiv();return c&&Number.isInteger(c.speciesId)&&species[c.speciesId]?c.speciesId:undefined};
 window.yardDraft=type=>{const d={type,name:shipTypes[type].name};try{shipBlueprint(d,0);const sp=window.yardSpecies();if(sp!==undefined)d.blueprint.species=sp}catch(e){}return d};
 window.yardPriceFactor=type=>{
  const c=sidCiv(),fam=shipTypes[type]?.family;if(!c)return 1;let f=1;
  if(['Militare','Portaerei'].includes(fam))f*=c.aggression>=60?.9:c.aggression<=25?1.12:1;
  if(fam==='Commercio')f*=c.trade>=70?.9:c.trade<=30?1.1:1;
  if(fam==='Esplorazione'||fam==='Coloniale')f*=c.science>=70?.92:1;
  return f;
 };
 window.yardBanner=()=>{const c=sidCiv();if(!c)return '';const sp=species[c.speciesId];
  return '<p><b>🏭 Cantieri locali: '+c.name+'</b>'+(sp?' · navi in stile '+(sp.name||sp.key||''):'')+'<small style="display:block;opacity:.75">Prezzi e scafi riflettono la fazione dominante di questo sistema (militari più cari/economici in base alla sua indole).</small></p>'};
 // ─── mercato dell'usato ───
 const MAXD=.20;
 function offers(){
  const week=Math.floor(state.day/7),sid=state.system;
  const u=state.usedMarket??={};
  if(u.sid!==sid||u.week!==week){
   const seed=sid*911+week*131+7,out=[];
   const types=shipTypes.map((m,i)=>i).filter(i=>i!==planetWeaponType&&!shipTypes[i].starter&&!shipTypes[i].retired&&shipLicensed(i));
   const n=4+Math.floor(rand(seed)*3);
   for(let k=0;k<n;k++){
    const type=types[Math.floor(rand(seed+k*17+1)*types.length)],spec=shipTypes[type];
    const slots=moduleSlots({type}),mods={},kinds=moduleKinds.filter(([,id])=>!(MISSILE_LEVEL_REQ(id)>playerLicence()+1));
    let used=0;const count=2+Math.floor(rand(seed+k*29+3)*Math.min(7,slots-1));
    for(let j=0;j<count;j++){const [,id]=kinds[Math.floor(rand(seed+k*41+j*7+5)*kinds.length)];const cap=moduleMax({type},id);if((mods[id]||0)<cap&&used<slots){mods[id]=(mods[id]||0)+1;used++}}
    const cond=Math.round(55+rand(seed+k*53+9)*40);
    const value=(spec.price||0)+Object.entries(mods).reduce((a,[id,m])=>a+m*(moduleKinds.find(x=>x[1]===id)?.[2]||0)*.5,0);
    const price=Math.max(300,Math.round(value*(.38+cond/100*.35)/10)*10);
    out.push({id:k,type,mods,cond,price,base:price,disc:0,tries:0,closed:false,sold:false,seller:['Rottamaio Kesh','Mercante Ouda','Cantiere Ferro','Pilota Reth','Vedova Sol','Broker Nilo'][Math.floor(rand(seed+k*7+2)*6)]});
   }
   u.sid=sid;u.week=week;u.list=out;
  }
  return u.list;
 }
 function MISSILE_LEVEL_REQ(id){return missileClasses[id]?missileClasses[id].tier:0}
 function modsText(m){return Object.entries(m).map(([id,n])=>moduleKinds.find(x=>x[1]===id)[0].replace(/Missili /,'')+' '+n).join(' · ')}
 function usedMarket(){
  const list=offers();
  const html='<h2>♻️ Mercato dell’usato</h2><p>Navi con moduli già montati (non modificabili). Puoi trattare fino al '+Math.round(MAXD*100)+'% di sconto: il venditore può rifiutare e, dopo due rifiuti, chiude la trattativa. Le offerte cambiano ogni settimana.</p>'+
   list.map(o=>{const spec=shipTypes[o.type],sold=o.sold,afford=state.credits>=o.price,lic=shipLicensed(o.type);
    return '<div class="line ship-model" style="'+(sold?'opacity:.45':'')+'"><canvas width="48" height="56" data-used="'+o.id+'"></canvas><span><b>'+spec.name+'</b> · '+o.seller+
     '<small>'+modsText(o.mods)+'</small><small>Condizioni '+o.cond+'% · <b>'+fleetCredits(o.price)+'</b>'+(o.disc?' (sconto '+Math.round(o.disc*100)+'%)':'')+'</small>'+
     (sold?'<small>Venduta</small>':o.closed?'<small>Trattativa chiusa</small>':'')+(!lic?'<small>Licenza richiesta</small>':'')+'</span>'+
     (sold?'':(afford&&lic?btn('Compra',()=>buyUsed(o.id)):'<button disabled>Compra</button>')+(!o.closed&&o.disc<MAXD?'<span class="chips">'+[.05,.10,.15,.20].filter(d=>d>o.disc+.001).map(d=>btn('−'+Math.round(d*100)+'%',()=>haggle(o.id,d))).join('')+'</span>':''))+'</div>'}).join('')+
   '<div class="chips">'+btn('← Cantiere',()=>shipyard())+'</div>';
  openMenu('usedMarket',usedMarket,html);
  const route=panelRoute;
  panel.querySelectorAll('canvas[data-used]').forEach(cv=>{const o=list[Number(cv.dataset.used)],p=cv.getContext('2d');p.imageSmoothingEnabled=false;
   try{const d=window.yardDraft(o.type);Object.assign(d.blueprint.modules,Object.fromEntries(moduleKinds.map(([,id])=>[id,0])),o.mods);p.drawImage(spriteForShip(d,0),0,0,48,56)}catch(e){}});
 }
 function haggle(id,d){
  const o=offers()[id];if(!o||o.closed||o.sold)return;
  // accettazione: più lo sconto è alto, meno probabile; condizioni basse = venditore più flessibile
  const chance=Math.max(.08,.92-d*3.1+(100-o.cond)/220+Math.min(.1,(state.rep?.[0]||0)/900));
  if(Math.random()<chance){o.disc=d;o.price=Math.round(o.base*(1-d)/10)*10;toast('🤝 '+o.seller+' accetta: −'+Math.round(d*100)+'%')}
  else{o.tries++;if(o.tries>=2){o.closed=true;toast('😤 '+o.seller+' chiude la trattativa')}else toast('✋ '+o.seller+' rifiuta lo sconto')}
  usedMarket();
 }
 function buyUsed(id){
  const o=offers()[id];if(!o||o.sold||state.credits<o.price)return;
  state.credits-=o.price;o.sold=true;
  const ship=addFleetShip(o.type);const bp=shipBlueprint(ship);
  bp.modules=Object.assign(Object.fromEntries(moduleKinds.map(([,k])=>[k,0])),o.mods);ship.usedLocked=true;ship.name=ship.name+' (usata)';
  try{shipCache.clear()}catch(e){}
  if(typeof syncCargoCapacity==='function')syncCargoCapacity();
  log('♻️ Acquistata usata: '+shipTypes[o.type].name+' per '+o.price+' cr');toast('♻️ Nave usata acquistata');save(0,false);usedMarket();
 }
 window.usedMarket=usedMarket;
 // moduli premontati non personalizzabili
 const _q=moduleInstallQuote;
 moduleInstallQuote=function(entries,id){return _q.call(this,entries.filter(e=>!e.ship?.usedLocked),id)};
 const _rm=removeDeckModule;
 removeDeckModule=function(index,id,workshop){if(state.ships[index]?.usedLocked){toast('Moduli premontati: non modificabili');return}return _rm.apply(this,arguments)};
 const _fit=fitStoredModule;
 fitStoredModule=function(index,id,fromStore){if(state.ships[index]?.usedLocked){toast('Moduli premontati: non modificabili');return}return _fit.apply(this,arguments)};
})();
