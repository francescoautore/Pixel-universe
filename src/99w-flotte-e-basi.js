/* Scafi riconoscibili, dimensioni dei portacaccia e rifugi pirata visibili. */
(function(){
 'use strict';
 const cielo=shipTypes.findIndex(type=>type.name==='Cielo di Ferro');
 const baseScale=shipClassScale,baseFrame=combatClassFrame;
 const cieloScale=baseScale(cielo),reference=baseFrame(cieloScale,true,0,shipTypes[cielo].tier);
 shipClassScale=function(type){
  const scale=baseScale.apply(this,arguments);
  return isCarrierType(type)?Math.min(scale,cieloScale):scale;
 };
 combatClassFrame=function(scale,carrier,fighters,tier){
  const frame=baseFrame.apply(this,arguments);
  if(!carrier)return frame;
  return {...frame,size:Math.min(frame.size,reference.size),radius:Math.min(frame.radius,reference.radius)};
 };
 // Il limite confronta anche la lunghezza effettiva dello scafo sulla mappa.
 npcRoleScale.Portaerei=Math.min(npcRoleScale.Portaerei,cieloScale*systemShipScale*56/30);

 const atlas=new Map(),oldSprite=spriteForShip,oldNpcSprite=npcSprite;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function hull(sp,kind,carrier,modules){
  const engines=engineCount(modules),key=[sp.id,kind,carrier,engines,modules?.weapon||0,modules?.cargo||0].join(':');
  if(atlas.has(key))return atlas.get(key);
  const cv=document.createElement('canvas');cv.width=96;cv.height=112;cv.exhausts=[];
  const ctx=cv.getContext('2d'),h=sp.hue,shape=bodyPlans.indexOf(sp.body),salt=hash(sp.seed);
  const tone=(l,shift=0)=>'hsl('+((h+shift+360)%360)+' 56% '+l+'%)';
  const face=(ink,points)=>pixelFace(ctx,ink,points);
  const rect=(ink,x,y,w,height)=>{ctx.fillStyle=ink;ctx.fillRect(x,y,w,height)};
  const mirrored=(ink,points)=>{face(ink,points);face(ink,points.map(([x,y])=>[96-x,y]))};
  const width=carrier?40:kind==='Commercio'?36:kind==='Militare'?40:28;
  const span=width+salt%7-3,nose=carrier?7:10+salt%12,shoulder=28+(salt>>>4)%17;
  const designs=[
   [[nose,0],[shoulder,.37],[59,1],[84,.69],[101,.26]],
   [[nose,0],[40,.23],[51,.72],[76,1],[101,.32]],
   [[nose,0],[shoulder,.44],[29,1],[64,.83],[97,.2]],
   [[nose,0],[shoulder,.61],[55,1],[93,.61],[101,.34]],
   [[nose,0],[34,.72],[50,1],[76,.8],[100,.14]],
   [[nose,0],[25,.71],[49,1],[78,.62],[102,.29]],
   [[nose,0],[42,.43],[58,1],[79,.68],[101,.18]],
   [[nose,0],[shoulder,.3],[44,.92],[70,1],[101,.32]]
  ];
  const contour=designs[Math.max(0,shape)].map(([y,k])=>[48-Math.round(k*span),y]);
  const wing=contour.concat([[48,103]]);
  mirrored('#0c1421',wing);
  mirrored(tone(34),contour.map(([x,y])=>[Math.min(48,x+3),clamp(y+2,12,99)]).concat([[48,99]]));
  mirrored(tone(59),[[48,nose+8],[48-span*.3,shoulder+6],[48-span*.71,56],[48-span*.49,79],[48,88]]);
  for(let i=0;i<4;i++){
   const y=38+i*12,x=48-Math.round(span*(.3+(salt%5)*.045));
   rect(tone(22),x,y,5,3);rect(tone(74,38),x,y,2,2);
   rect(tone(22),91-x,y,5,3);rect(tone(74,38),94-x,y,2,2);
  }
  face(tone(18),[[48,nose+4],[58,44],[53,67],[43,67],[38,44]]);
  face(tone(79,35),[[48,nose+12],[53,42],[48,54],[43,42]]);
  if(carrier){rect('#131a28',42,53,12,39);for(let y=55;y<90;y+=6)rect(tone(75),47,y,2,3)}
  if(kind==='Commercio')for(const x of [25,58])for(let i=0;i<2;i++){
   rect(tone(24),x,63+i*12,13,9);rect(tone(69),x+1,64+i*12,11,2);
  }
  if(modules?.weapon||kind==='Militare')for(const x of [29,65]){
   rect('#192534',x,36,3,14);rect(tone(66,30),x,36,2,3);
  }
  for(let i=0;i<engines;i++){
   const x=Math.round(48+(i-(engines-1)/2)*7);
   rect('#10202b',x-3,93,6,12);rect(tone(75,35),x-2,99,4,5);cv.exhausts.push([x,105]);
  }
  cv.exhaustColor='114,205,255';
  if(atlas.size>=192)atlas.delete(atlas.keys().next().value);
  atlas.set(key,cv);return cv;
 }
 const localSpecies=new Set(species.filter(sp=>sp.id>=6&&sp.id<96&&!sp.custom).map(sp=>sp.id));
 spriteForShip=function(ship,index){
  const bp=shipBlueprint(ship,index);
  return localSpecies.has(bp.species)&&ship.type!==planetWeaponType&&!shipTypes[ship.type]?.pcls&&!shipTypes[ship.type]?.wcls?
   hull(species[bp.species],bp.kind,!!bp.carrier||isCarrierType(ship.type),bp.modules):oldSprite.apply(this,arguments);
 };
 npcSprite=function(faction,color,role,variant){
  const c=civs[faction];
  if(c?.localSpecies&&role!=='Pirata'){
   const kind=npcHullKinds[role]||'Esplorazione';
   return hull(species[c.speciesId],kind,role==='Portaerei',{engine:role==='Mercantile'?3:2,weapon:role==='Militare'?1:0});
  }
  return oldNpcSprite.apply(this,arguments);
 };
 const nativeAlien=drawAlienShip;
 drawAlienShip=function(x,y,color,faction,angle,role,id,thrust,scale){
  if(state.mode!=='system'||state.zoom>=.63||role==='Portaerei'){
   return nativeAlien.call(this,x,y,color,faction,angle,role,id,thrust,role==='Portaerei'?Math.min(scale??Infinity,npcRoleScale.Portaerei):scale);
  }
  // Alle inquadrature larghe lo scafo mantiene un minimo di 12 pixel, senza scia.
  const k=Math.max(scale??npcRoleScale[role]??1,12/(30*state.zoom));
  ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI/2);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(npcSprite(faction,color,role,id),-13*k,-15*k,26*k,30*k);ctx.restore();
 };

 const hideoutArt=new Map();
 function hideoutSprite(si){
  if(hideoutArt.has(si))return hideoutArt.get(si);
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const c=cv.getContext('2d'),seed=hash(si*32753+775);
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const poly=(color,points)=>pixelFace(c,color,points);
  poly('#171620',[[5,24],[14,9],[29,5],[42,8],[56,17],[61,32],[56,49],[44,58],[27,58],[11,47]]);
  poly('#49434e',[[8,25],[16,12],[29,8],[45,13],[56,23],[57,36],[51,47],[39,53],[22,51],[13,41]]);
  poly('#69616a',[[10,25],[19,12],[29,9],[41,14],[43,20],[23,28],[20,42],[13,37]]);
  c.save();c.globalCompositeOperation='source-atop';
  for(let i=0;i<65;i++){
   const x=hash(seed+13*i)%64,y=hash(seed+23*i)%64;
   rect(i%3?'#3b3948':'#83747b',x,y,1+i%3,1+i%2);
  }
  c.restore();
  poly('#211a21',[[20,29],[30,22],[45,23],[51,31],[47,43],[25,44],[19,39]]);
  rect('#915b48',23,30,25,11);rect('#2c2029',27,31,16,10);rect('#0c1220',29,32,12,8);
  rect('#eab968',30,37,10,1);rect('#90d5d9',32,34,2,2);rect('#90d5d9',37,34,2,2);
  for(const [x,y] of [[15,19],[45,14],[52,38]]){
   rect('#242330',x-1,y,5,8);rect('#bb7756',x,y,3,5);rect('#ff8c65',x+1,y,1,1);
  }
  rect('#292834',8,46,16,5);rect('#b38158',10,47,10,1);rect('#edbd6f',6,47,2,2);
  if(hideoutArt.size>=64)hideoutArt.delete(hideoutArt.keys().next().value);
  hideoutArt.set(si,cv);return cv;
 }
 let knownSystems=0,baseSystems=new Set();
 function localBase(){
  if(knownSystems!==systems.length){
   knownSystems=systems.length;baseSystems=new Set(pirateBases().map(b=>b.system));
  }
  const id=state.system;
  if(!baseSystems.has(id)||state.pirateBases?.[id]?.defeated)return null;
  const planet=activePlanets(current())[0];
  const anchor=planet?planetPos(planet):{x:0,y:startingSystemY};
  const a=hash(id*1171)%360*Math.PI/180;
  return {x:anchor.x+Math.cos(a)*480,y:anchor.y+Math.sin(a)*480};
 }
 function hideoutMenu(si){
  const base=pirateBases().find(b=>b.system===si&&!b.defeated);
  if(!base)return;
  const sprite=hideoutSprite(si);
  const locate=state.system===si?btn('Mostra sulla mappa',()=>{
   const base=localBase();if(!base)return;
   state.mode='system';setSystemCamera(base.x,base.y);close();updateUI();
  }):'';
  openMenu('visiblePirateBase:'+si,()=>hideoutMenu(si),'<h2>☠️ '+escapeBattleText(base.name)+'</h2>'+
   '<p><img width="112" height="112" alt="Bunker pirata nell’asteroide" src="'+sprite.toDataURL()+
   '" style="image-rendering:pixelated"></p><p>Minaccia '+base.threat+'/100</p>'+
   '<div class="chips">'+locate+(state.system===si?window.__calfTradeActions?.(localBase,()=>hideoutMenu(si))||'':'')+btn('Attacca il rifugio · 40 cr',()=>attackPirateBase(si))+'</div>');
 }
 window.__openPirateHideout=hideoutMenu;
 const oldDraw=draw;
 draw=function(){
  if(state.mode==='system'&&state.target?.id==='calfHideout:'+state.system){
   const destination=localBase();
   if(destination)Object.assign(state.target,destination);
  }
  const result=oldDraw.apply(this,arguments);
  if(state.mode!=='system'||(battle&&!battle.result)||window.__screenCovered?.())return result;
  const base=localBase();if(!base)return result;
  const cam=systemCameraCenter(),z=state.zoom,x=W/2+(base.x-cam.x)*z,y=H/2+(base.y-cam.y)*z;
  if(x<-100||y<-100||x>W+100||y>H+100)return result;
  const side=Math.max(28,Math.min(112,92*z));
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(hideoutSprite(state.system),x-side/2,y-side/2,side,side);
  ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#15141f';ctx.fillStyle='#ffae87';
  ctx.strokeText('Rifugio dei pirati',x,y+side/2+12);ctx.fillText('Rifugio dei pirati',x,y+side/2+12);
  ctx.restore();return result;
 };
 const galaxyDraw=drawGalaxy;
 drawGalaxy=function(){
  const result=galaxyDraw.apply(this,arguments),z=state.galaxyZoom;
  ctx.save();ctx.imageSmoothingEnabled=false;
  for(const base of pirateBases()){
   if(base.defeated||!systemKnown(base.system))continue;
   const s=systems[base.system],x=W/2+(s.x-state.galaxyX)*z+15,y=H/2+(s.y-state.galaxyY)*z-16;
   if(x<0||y<0||x>W||y>H-25)continue;
   ctx.drawImage(hideoutSprite(base.system),x-8,y-8,16,16);
  }
  ctx.restore();return result;
 };
 const systemPick=selectSystemContact;
 selectSystemContact=function(point){
  const base=localBase();
  if(base&&dist(base,point)*state.zoom<Math.max(19,46*state.zoom)){
   hideoutMenu(state.system);return true;
  }
  return systemPick.apply(this,arguments);
 };
 const open=openMenu;
 openMenu=function(id,show,html){
  if(typeof id==='string'&&id.startsWith('showSystem:')){
   const si=Number(id.split(':')[1]);
   if(pirateBases().some(b=>b.system===si&&!b.defeated))html+=btn('☠️ Rifugio dei pirati',()=>hideoutMenu(si));
  }
  return open.call(this,id,show,html);
 };
})();
