/* Cuccioli liberi, adozione e consegne al mercato nero dei rifugi pirata. */
(function(){
 'use strict';
 const {LEV,SP,drawBeast}=window.__levDraw;
 const pets=window.__levCompanions;
 const swimming=LEV.filter(sp=>sp.shape!=='ring'&&sp.calves>0);
 const food=goods.indexOf('Cibo');
 const reach=340;
 const near=(pos,range=reach)=>dist(state,pos)<=range;
 const active=()=>state.mode==='system'&&!(battle&&!battle.result);
 const towing=()=>state.tow?.kind==='calf'?state.tow:null;
 const age=calf=>Math.max(1,Math.min(29,Math.floor(calf.age||1)));
 const price=calf=>460+Math.round((SP[calf.k].far?150:SP[calf.k].cycle?80:0)+age(calf)*6);
 const update=()=>{updateUI();save(0,false)};
 const name=sp=>'Cucciolo di '+sp.n;
 const seconds=()=>state.playtime/1000;

 function roaming(si){
  const generation=state.levCalfGeneration?.[si]||0;
  const seed=hash(SEED+si*7919+generation*3037),sp=swimming[seed%swimming.length];
  const a=rand(seed+1)*Math.PI*2;
  const radius=520+rand(seed+2)*370;
  const phase=seconds()*.13+a;
  return {
   id:'nursery:'+si+':'+generation,k:sp.k,name:name(sp),age:1+seed%9,si,source:'roaming',
   pos:{x:Math.cos(a)*radius+Math.cos(phase)*44,y:startingSystemY+Math.sin(a)*radius*.73+Math.sin(phase)*44},
   angle:phase+Math.PI/2
  };
 }

 function liveCalf(calf){
  if(!active()||calf.si!==state.system)return null;
  if(calf.source==='roaming'){
   const current=roaming(calf.si);
   return current.id===calf.id?current:null;
  }
  if(calf.source==='released')return state.levCalvesReleased?.[calf.si]?.[calf.id]||null;
  if(state.levCalvesTaken?.[calf.id])return null;
  const mark=window.__levPosMap.get(calf.id);
  if(!mark?.calf||mark.P.si!==calf.si||!window.__levCalfPresent(mark.P,calf.id))return null;
  return {...calf,age:mark.m.age,pos:mark};
 }

 function removeFromSpace(calf){
  if(calf.source==='roaming'){
   const generations=state.levCalfGeneration??={};
   generations[calf.si]=(generations[calf.si]||0)+1;
  }else if(calf.source==='released'){
   delete state.levCalvesReleased[calf.si][calf.id];
  }else{
   (state.levCalvesTaken??={})[calf.id]=state.day;
   window.__levPosMap.delete(calf.id);
  }
 }

 function approach(calf){
  const live=liveCalf(calf);
  if(live)setTarget(live.pos,'waypoint','calfApproach:'+live.id);
 }

 function hook(calf){
  const live=liveCalf(calf);
  if(!live||!near(live.pos)){toast('Avvicinati al cucciolo per usare il gancio');return}
  if(state.tow){toast('Il gancio sta già trainando qualcosa');return}
  const specimen={id:live.id,k:live.k,name:live.name,age:age(live)};
  if(!window.__towCalf(specimen,live.pos))return;
  removeFromSpace(live);
  close();update();
  toast('Cucciolo agganciato. Apri “Rifugio dei pirati” nella barra del traino per la rotta.');
 }

 function feed(calf){
  const live=liveCalf(calf);
  if(!live||!near(live.pos)){toast('Avvicinati al cucciolo per dargli da mangiare');return}
  if(food<0||!(state.cargo[food]>=1)){toast('Ti serve 1 unità di Cibo in stiva');return}
  if(!pets.adopt({id:live.id,k:live.k,name:live.name,born:state.day-age(live)})){
   toast('Hai già due leviatani con te');return;
  }
  state.cargo[food]--;
  removeFromSpace(live);close();update();
  log('🐋 '+live.name+' ha iniziato a seguire la tua nave');
  toast(live.name+' ora fa parte della tua flotta.');
 }

 function calfMenu(calf){
  const live=liveCalf(calf);if(!live)return;
  const sp=SP[live.k],inReach=near(live.pos),total=pets.list().length;
  const hookButton=inReach&&!state.tow?btn('Aggancia col gancio',()=>hook(live)):'<button disabled>Aggancia col gancio</button>';
  const feedButton=inReach&&state.cargo[food]>=1&&total<2?btn('Sfama e adotta · 1 Cibo',()=>feed(live)):'<button disabled>Sfama e adotta · 1 Cibo</button>';
  openMenu('calf:'+live.id,()=>calfMenu(live),'<h2>'+escapeBattleText(live.name)+'</h2>'+
   '<p>Leviatani adottati '+total+'/2 · Cibo in stiva '+(state.cargo[food]||0)+'</p>'+
   '<p>'+(!inReach?'Avvicinati al cucciolo per interagire. ':state.tow?'Il gancio è già occupato. ':'')+
   (total>=2?'Puoi liberare un compagno dal suo menu sulla mappa.':'I rifugi pirata comprano i cuccioli trainati.')+'</p>'+
   '<div class="chips">'+(!inReach?btn('Avvicinati',()=>approach(live)):'')+hookButton+feedButton+'</div>');
 }

 function companionMenu(pet){
  if(!pets.list().some(p=>p.id===pet.id))return;
  openMenu('companion:'+pet.id,()=>companionMenu(pet),'<h2>'+escapeBattleText(pet.name)+'</h2>'+
   '<p>Ti segue nella galassia e ti difende dagli altri leviatani.</p>'+
   (pet.story?'':btn('Lascia libero',()=>{
    if(!confirm('Lasciare libero '+pet.name+'?')||!pets.release(pet.id))return;
    if(window.__levPetStage(pet)==='piccolo')addReleased(pet,window.__petFollow(pet.id).petPos||state);
    close();update();toast(pet.name+' è tornato libero');
   })));
 }

 function addReleased(calf,pos){
  const released=(state.levCalvesReleased??={})[state.system]??={};
  released[calf.id]={id:calf.id,k:calf.k,name:calf.name,age:calf.age??state.day-calf.born,
   si:state.system,source:'released',pos:{x:pos.x,y:pos.y},angle:(state.heading||0)-Math.PI/2};
 }
 window.__releaseLeviathanCalf=T=>addReleased(T.calf,T.pos);
 const oldTap=window.__levTapHook;
 window.__levTapHook=q=>{
  if(!q.calf)return oldTap?.(q);
  if(!active())return false;
  window.__levCall?.(q.P.sp.k,.5,42);
  calfMenu({id:q.m.id,k:q.P.sp.k,name:name(q.P.sp),si:q.P.si,source:'natural'});
  return true;
 };

 function drawCalf(calf,x,y,zoom,angle){
  const sp=SP[calf.k],size=Math.max(9,Math.min(36,zoom*28));
  drawBeast(ctx,x,y,angle,size,sp,seconds(),false,1,1.25);
  ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#121522';
  ctx.fillStyle=sp.glow;
  const label=calf.source?'Cucciolo · '+sp.n:calf.name+' · al traino';
  ctx.strokeText(label,x,y+size*1.35+9);ctx.fillText(label,x,y+size*1.35+9);
 }
 window.__paintTowedCalf=(T,x,y,zoom)=>drawCalf(T.calf,x,y,zoom,(T.ang||0)+Math.PI);

 const freeCalves=()=>[roaming(state.system),...Object.values(state.levCalvesReleased?.[state.system]||{})];
 const mapDraw=draw;
 draw=function(){
  if(active()&&typeof state.target?.id==='string'&&state.target.id.startsWith('calfApproach:')){
   const id=state.target.id.slice('calfApproach:'.length);
   const calf=freeCalves().find(c=>c.id===id);
   const natural=window.__levPosMap.get(id);
   const target=calf?.pos||(natural?.calf&&natural.P.si===state.system?natural:null);
   if(target){state.target.x=target.x;state.target.y=target.y}
  }
  const result=mapDraw.apply(this,arguments);
  if(!active()||window.__screenCovered?.())return result;
  const cam=systemCameraCenter(),z=state.zoom;
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  for(const calf of freeCalves()){
   const x=W/2+(calf.pos.x-cam.x)*z,y=H/2+(calf.pos.y-cam.y)*z;
   if(x>=-90&&x<=W+90&&y>=-90&&y<=H+90)drawCalf(calf,x,y,z,calf.angle);
  }
  ctx.restore();return result;
 };

 const systemMenu=openMenu;
 openMenu=function(id,show,html){
  if(id==='showSystem:'+state.system&&!(battle&&!battle.result)){
   html+=btn('Mostra il cucciolo sulla mappa',()=>{
    const calf=roaming(state.system);
    state.mode='system';setSystemCamera(calf.pos.x,calf.pos.y);
    close();updateUI();
   });
  }
  return systemMenu.call(this,id,show,html);
 };

 const pickPoint=selectCareerPoint;
 selectCareerPoint=function(point){
  if(active()){
   const pool=freeCalves().map(calf=>({pos:calf.pos,open:()=>calfMenu(calf)}));
   for(const pet of pets.list()){
    const {PF,petPos}=window.__petFollow(pet.id);
    if(PF?.si===state.system&&petPos)pool.push({pos:petPos,open:()=>companionMenu(pet)});
   }
   const hit=pool.map(p=>({p,d:dist(p.pos,point)*state.zoom})).sort((a,b)=>a.d-b.d)[0];
   if(hit?.d<23){hit.p.open();return true}
  }
  return pickPoint.apply(this,arguments);
 };

 function availableBases(){return pirateBases().filter(b=>!b.defeated)}
 function closestBase(){
  const bases=availableBases(),galaxy=galaxyOfSystem(state.system);
  return bases.sort((a,b)=>(galaxyOfSystem(a.system)!==galaxy)-(galaxyOfSystem(b.system)!==galaxy)||
   dist(systems[a.system],current())-dist(systems[b.system],current()))[0];
 }
 function charterCost(id){
  // La navetta del rifugio copre il tratto interstellare quando l’ammiraglia è priva di motore a salto.
  return Math.min(120,interstellarCost(id));
 }
 let convoyShip=null;
 const canJump=shipCanJump;
 shipCanJump=function(ship){return (!!convoyShip&&ship===convoyShip)||canJump.apply(this,arguments)};
 function convoy(id){
  const T=towing();
  if(!active()||!T||id!==closestBase()?.system||id===state.system)return;
  const ship=state.ships[0],cost=shipCanJump(ship)?interstellarCost(id):charterCost(id),from=state.system;
  convoyShip=ship;
  try{jump(id,cost)}finally{convoyShip=null}
  if(state.system!==from)window.__openPirateHideout?.(state.system);
 }
 window.__calfDeliveryRoute=()=>{
  const base=closestBase(),T=towing();if(!active()||!T)return;
  if(!base){toast('Nessun rifugio pirata operativo');return}
  if(base.system===state.system){window.__openPirateHideout?.(base.system);return}
  const starter=!shipCanJump(state.ships[0]),id=base.system,cost=starter?charterCost(id):interstellarCost(id);
  openMenu('calfRoute',window.__calfDeliveryRoute,'<h2>Rifugio dei pirati</h2><p>'+
   escapeBattleText(base.name)+' · '+escapeBattleText(systems[id].name)+'</p>'+
   '<p>'+(starter?'Un rimorchiatore pirata porta la nave e il cucciolo agganciato fino al sistema.':'Il cucciolo attraversa il salto con la tua nave.')+
   ' Nel sistema di arrivo raggiungi il rifugio col pilota automatico.</p>'+
   btn((starter?'Prendi il rimorchiatore':'Salta al sistema')+' · '+cost+' cr',()=>convoy(id)));
 };
 window.__calfTradeActions=(position,refresh)=>{
  const T=towing(),pos=position(),si=state.system;
  if(!T||!pos||T.sys!==si||!active())return '';
  const deliverable=()=>{const p=position();return active()&&state.system===si&&towing()===T&&T.sys===si&&
   !!p&&near(p,350)&&dist(p,T.pos)<450};
  if(!deliverable())return btn('Raggiungi il rifugio col cucciolo',()=>{
   const p=position();
   if(active()&&state.system===si&&p){setTarget(p,'waypoint','calfHideout:'+si)}
  });
  const reward=price(T.calf);
  return btn('Vendi il cucciolo · '+reward+' cr',()=>{
   if(!deliverable()){toast('Avvicina la nave e il cucciolo al rifugio');return}
   state.tow=null;state.credits+=reward;update();
   log('🐋 '+T.calf.name+' venduto al rifugio pirata · +'+reward+' cr');
   toast('Cucciolo consegnato · +'+reward+' cr');refresh();
  });
 };
})();
