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
  const companies=companyCatalog.map(([id,name,leader],house)=>({id,name,leader,house,worlds:companyWorlds(companyState(id))}));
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
    add(worldKey(p.home,planet),{name:p.org,leader:p.name,house:p.id});
   }
  }
  return holdings;
 }
 function entriesAt(si,p,sites=buildingSites()){
  if(p.gone||p.population<=0||ownedPlanet(si,p))return [];
  return sites.get(worldKey(si,p))||[];
 }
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
   if(r/u>20){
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
     html+='<h3>Imprese sul pianeta</h3>'+entries.map(e=>'<p>🏭 '+escapeBattleText(e.name)+' · '+escapeBattleText(e.leader)+'</p>').join('');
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
