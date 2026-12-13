/* Contrassegni della mappa per centri economici, capitani famosi e territori nemici. */
(function(){
 'use strict';
 const RED='#ff4f63',GOLD='#ffdb83',INK='#201523';
 function triangle(c,x,y,u){
  c.beginPath();c.moveTo(x,y-5*u);c.lineTo(x+5.5*u,y+3*u);c.lineTo(x-5.5*u,y+3*u);c.closePath();
  c.strokeStyle=INK;c.lineWidth=2*u;c.stroke();c.fillStyle=RED;c.fill();
 }
 function outline(c,x,y,r,u){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=RED;c.lineWidth=1.5*u;c.stroke();
  triangle(c,x,y-r-6*u,u);
 }
 function factory(c,x,y,u){
  c.save();c.translate(x,y);c.scale(u,u);
  c.fillStyle=INK;c.fillRect(-8,-7,16,14);
  c.beginPath();c.moveTo(-6,4);c.lineTo(-6,-1);c.lineTo(-1,-4);c.lineTo(-1,-1);
  c.lineTo(3,-4);c.lineTo(3,-5);c.lineTo(6,-5);c.lineTo(6,4);c.closePath();
  c.fillStyle=GOLD;c.fill();
  c.fillStyle=INK;c.fillRect(-4,1,2,2);c.fillRect(0,1,2,2);c.fillRect(4,1,1,2);
  c.restore();
 }
 let previousState,previousDay,previousFrame,previousRevision='',holdings;
 function buildingSites(refresh=false){
  if(!refresh&&state===previousState&&state.day===previousDay&&state.playtime===previousFrame)return holdings;
  previousFrame=state.playtime;
  ensureCompanyHoldings();
  const companies=companyCatalog.map(([id,name,leader],house)=>{
   const business=companyState(id);
   return {id,name,leader,house,product:business.product,worlds:companyWorlds(business)};
  });
  const revision=companies.map(c=>c.id+':'+c.worlds.join(',')).join('|');
  if(state===previousState&&state.day===previousDay&&revision===previousRevision)return holdings;
  previousState=state;previousDay=state.day;previousRevision=revision;
  holdings=new Map();
  const add=(key,entry)=>{
   if(!holdings.has(key))holdings.set(key,[]);
   holdings.get(key).push(entry);
  };
  const attached=new Set();
  for(const entry of companies){
   for(const key of entry.worlds){
    if(validHolding(key)){add(key,entry);attached.add(entry.id)}
   }
  }
  for(const p of window.dynastyPeople()){
   if(companyCatalog[p.id]&&attached.has(companyCatalog[p.id][0]))continue;
   const planet=window.dynastyEnterpriseWorld(p);
   if(planet&&!ownedPlanet(p.home,planet)){
    add(worldKey(p.home,planet),{name:p.org,leader:p.name,house:p.id,product:p.kind===0?'ships':p.kind===1?'mine':'goods'});
   }
  }
  return holdings;
 }
 function entriesAt(si,p,sites=buildingSites()){
  if(p.gone||p.population<=0||ownedPlanet(si,p))return [];
  return sites.get(worldKey(si,p))||[];
 }
 function plantArt(c,kind,large){
  c.fillStyle='#242937';c.fillRect(-10,-5,20,11);
  c.fillStyle='#6d6460';c.fillRect(-9,-4,18,8);
  c.fillStyle='#312e3a';c.fillRect(-8,2,16,2);
  if(kind==='ships'||kind==='modules'){
   c.fillStyle='#4b6578';c.fillRect(-8,-4,10,6);
   c.fillStyle='#afd2d9';c.fillRect(-8,-4,10,2);
   c.fillStyle='#dfb26c';c.fillRect(-6,-1,6,2);
   c.fillStyle='#d5ccb2';c.fillRect(4,-3,4,5);
   c.fillStyle='#6f7989';c.fillRect(5,-4,2,7);
  }else if(kind==='mine'){
   c.fillStyle='#504650';c.fillRect(-8,-4,10,6);
   c.fillStyle='#e2b275';c.fillRect(-7,-3,7,3);
   c.fillStyle='#4d454a';c.fillRect(-5,-2,3,2);
   c.fillStyle='#b8c2c8';c.fillRect(3,-4,5,6);
   c.fillStyle='#5e7086';c.fillRect(4,-3,3,5);
  }else{
   c.fillStyle='#788d9d';c.fillRect(-8,-4,11,6);
   c.fillStyle='#d3e2d4';c.fillRect(-8,-4,3,2);c.fillRect(-4,-4,3,2);c.fillRect(0,-4,3,2);
   c.fillStyle='#d79a5c';c.fillRect(-7,0,9,1);
   c.fillStyle='#a5ada3';c.fillRect(5,-5,3,7);
   c.fillStyle='#e8a482';c.fillRect(5,-5,3,1);
  }
  c.fillStyle='#ffdc86';
  c.fillRect(-8,4,1,1);c.fillRect(7,4,1,1);
  if(large){
   c.fillRect(-2,4,1,1);c.fillRect(2,4,1,1);
   c.fillStyle='#424152';c.fillRect(-11,-1,2,2);c.fillRect(9,-1,2,2);
  }
 }
 const paint=paintPlanet;
 paintPlanet=function(c,system,p,x,y,r,phase=planetRotationPhase()){
  const result=paint.apply(this,arguments);
  if(c!==ctx&&c!==ex)return result;
  const si=typeof system==='number'?system:system.id;
  const zoom=c===ctx?state.zoom:1,screenRadius=r*zoom;
  if(screenRadius<11||p.atmosphereOnly)return result;
  const enterprises=entriesAt(si,p);
  if(!enterprises.length)return result;
  const large=screenRadius>=40,unit=Math.max(.31/zoom,r*(large ? .027 : .039));
  const rotation=phase/planetRotationFrames*Math.PI*2;
  c.save();
  c.beginPath();c.arc(x,y,r*.975,0,Math.PI*2);c.clip();
  // Le zone industriali ruotano con la superficie. Più distretti rendono leggibile il pianeta da ogni lato.
  for(const [index,entry] of enterprises.entries()){
   const seed=worldSeed(si,p.id)+entry.house*193;
   for(let site=0;site<3;site++){
    const longitude=rand(seed)*Math.PI*2+site*(Math.PI*2/3)-rotation;
    const latitude=(rand(seed+site*701+9)-.5)*1.25;
    const horizontal=Math.cos(latitude),depth=horizontal*Math.cos(longitude);
    if(depth<.29)continue;
    const px=x+r*horizontal*Math.sin(longitude),py=y+r*Math.sin(latitude);
    c.save();c.translate(px,py);c.scale(unit*Math.max(.52,depth),unit);
    c.globalAlpha=Math.min(1,.54+depth*.65);
    plantArt(c,entry.product,large);
    c.restore();
   }
  }
  c.restore();
  return result;
 };
 const orbit=drawEncounter;
 drawEncounter=function(){
  const result=orbit.apply(this,arguments);
  if(encounterKind!=='planet'||!encounter.classList.contains('show'))return result;
  const planet=current().planets[encounterId];
  if(!planet)return result;
  const entries=entriesAt(state.system,planet);
  if(entries.length){
   const names=entries.slice(0,2).map(e=>e.name).join(' · ');
   $('encInfo').textContent=planet.name+' · 🏭 '+names+(entries.length>2?' +'+(entries.length-2):'');
  }
  return result;
 };
 function enemyAt(si,p,entries){
  const military=window.__military;
  if(military.occupying(worldKey(si,p)))return true;
  if(ownedPlanet(si,p)||p.gone||p.population<=0)return false;
  return military.civHostile(p.owner)||entries.some(e=>(e.id&&military.companyHostile(e.id))||military.houseHostile(e.house));
 }
 function systemStatus(system,sites=buildingSites()){
  let industry=false,enemy=window.__military.civHostile(system.owner);
  for(const p of system.planets){
   const entries=entriesAt(system.id,p,sites);
   industry||=entries.length>0;
   enemy||=enemyAt(system.id,p,entries);
  }
  return {industry,enemy};
 }
 const flag=paintMapPlanetFlag;
 paintMapPlanetFlag=function(c,p,x,y,r){
  const result=flag.apply(this,arguments),si=state.system,u=1/state.zoom;
  const entries=entriesAt(si,p);
  c.save();
  if(enemyAt(si,p,entries))outline(c,x,y,r+3*u,u);
  if(entries.length){
   const ix=x+Math.max(r*.78,15*u),iy=y-r-9*u;
   factory(c,ix,iy,u);
   if(r/u>=13){
    c.font=10*u+'px monospace';c.textAlign='left';c.fillStyle=GOLD; c.strokeStyle=INK;c.lineWidth=3*u;
    const label=entries[0].name+(entries.length>1?' +'+(entries.length-1):'');
    c.strokeText(label,ix+11*u,iy+3*u,143*u);c.fillText(label,ix+11*u,iy+3*u,143*u);
   }
  }
  c.restore();
  return result;
 };
 const sun=paintSystemSun;
 paintSystemSun=function(c,system,r){
  const result=sun.apply(this,arguments);
  if(window.__military.civHostile(system.owner)){
   c.save();outline(c,0,0,r+8/state.zoom,1/state.zoom);c.restore();
  }
  return result;
 };
 const galaxy=drawGalaxy;
 drawGalaxy=function(){
  const result=galaxy.apply(this,arguments),sites=buildingSites(),z=state.galaxyZoom;
  const ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z;
  const occupied=new Set();
  ctx.save();
  for(const system of systems){
   const x=ox+system.x*z,y=oy+system.y*z;
   if(x<-15||x>W+15||y<-15||y>H+15||(system.id!==state.system&&!systemKnown(system.id)))continue;
   const {industry,enemy}=systemStatus(system,sites);
   if(enemy)outline(ctx,x,y,10,1);
   if(industry){
    const cell=Math.floor(x/36)+':'+Math.floor(y/29);
    if(!occupied.has(cell)){factory(ctx,x+17,y+2,.85);occupied.add(cell)}
   }
  }
  ctx.restore();
  return result;
 };
 function famousShip(c,x,y,r){
  const enemy=window.__military.houseHostile(r.id);
  c.save();
  c.font='bold 11px monospace';c.textAlign='center';c.lineWidth=3;c.strokeStyle=INK;
  c.fillStyle=enemy?RED:GOLD;
  const label='◆ '+r.name+' · '+r.org;
  c.strokeText(label,x,y,245);c.fillText(label,x,y,245);
  if(enemy)triangle(c,x,y-16,1);
  c.restore();
 }
 const open=openMenu;
 openMenu=function(id,fn,html){
  if(typeof id==='string'&&id.startsWith('showLocation:planet:')){
   const p=current().planets[Number(id.split(':')[2])];
   if(p){
    const entries=entriesAt(state.system,p,buildingSites(true));
    if(entries.length){
     html+='<h3>Imprese sul pianeta</h3>'+entries.map(e=>'<p>🏭 '+escapeBattleText(e.name)+' · '+escapeBattleText(e.leader)+'</p>').join('')+
      '<div class="chips">'+btn('Osserva le fabbriche in orbita',()=>enterEncounter('planet',p.id))+'</div>';
    }
    if(enemyAt(state.system,p,entries))html+='<p style="color:#ff8793">▲ Pianeta nemico</p>';
   }
  }
  if(typeof id==='string'&&id.startsWith('showSystem:')){
   const s=systems[Number(id.split(':')[1])];
   if(s){
    const sites=buildingSites(true);
    const rows=s.planets.flatMap(p=>{
     const entries=entriesAt(s.id,p,sites),enemy=enemyAt(s.id,p,entries);
     if(!entries.length&&!enemy)return [];
     const businesses=entries.map(e=>escapeBattleText(e.name)+' · '+escapeBattleText(e.leader)).join('<br>');
     return ['<p><b>'+escapeBattleText(p.name)+'</b>'+(enemy?' <span style="color:#ff8793">▲ Nemico</span>':'')+
      (businesses?'<br>🏭 '+businesses:'')+'</p>'];
    });
    const shipNames=(window.__live?.rivals()||[]).filter(r=>r.alive&&r.si===s.id)
     .map(r=>'<p style="color:'+GOLD+'">◆ '+escapeBattleText(r.name)+' · '+escapeBattleText(r.org)+'</p>');
    if(rows.length||shipNames.length)html+='<h3>Imprese e contatti</h3>'+rows.join('')+shipNames.join('');
   }
  }
  return open.call(this,id,fn,html);
 };
 window.__territoryMarkers={famousShip};
})();
