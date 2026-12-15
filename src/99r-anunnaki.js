/* Gli Anunnaki usano gli stessi cantieri, salvataggi e trattati delle altre civiltà. */
(function(){
 'use strict';
 const key='anunnaki',civName='Custodi di Nibiru',capitalName='Nibiru';
 const sp={
  id:species.length,key,name:'Anunnaki',faction:civName,seed:407129,hue:41,color:'#dca85c',
  body:'Umanoidi mineralizzati',habitat:'Altipiani basaltici',culture:'Archivisti delle rotte',
  ships:'Scafi a gradoni, rame brunito e circuiti di lapislazzuli',architecture:'Ziggurat a pozzi termici',
  government:'Concilio dei Sigilli',aggression:27,trade:72,science:93,loyalty:78,curiosity:83,
  spirituality:74,adaptability:76,expansion:4,
  lore:'Nel canone di Pixel Universe, Nibiru era una carovana di città in viaggio. Quando i suoi fari di salto si spensero, il Concilio rinunciò alla flotta d’invasione e fuse le corazzate per riaccenderli. Oggi gli Anunnaki custodiscono mappe incise nella roccia e aprono le loro rotte a chi rispetta i patti. I Cartografi vogliono condividere il reticolo. I Sigillari temono che rendere pubblici i fari provochi una nuova guerra.'
 };
 species.push(sp);

 const models=[
  {name:'Ibis di Lapislazzuli',family:'Esplorazione',style:'Cristallino',tier:0,price:3400,capacity:26,speed:176,power:17,troops:8,variety:121,
   tech:'Vela a reticolo',bonus:'+12% velocità di volo',frame:'ibis'},
  {name:'Arca delle Tavolette',family:'Commercio',style:'Industriale',tier:1,price:9400,capacity:140,speed:114,power:21,troops:24,variety:122,
   tech:'Stiva a celle di fase',bonus:'+24 unità di carico',frame:'arca'},
  {name:'Bastione di Nibiru',family:'Militare',style:'Militare',tier:2,price:17200,capacity:28,speed:150,power:110,troops:24,variety:123,
   tech:'Egida dei Sigilli',bonus:'+24 punti scudo',frame:'bastione'}
 ];
 const modelByType=new Map(models.map((model,index)=>[shipTypes.length+index,model]));
 // I tre modelli si ordinano dal cantiere di Nibiru. Esclusi dai cataloghi generici e dall’usato.
 shipTypes.push(...models.map(model=>({...model,retired:true})));

 const style={
  ibis:{wing:[[46,22],[37,32],[8,60],[7,76],[19,70],[33,59],[36,82],[46,93]],inner:[[43,31],[34,42],[13,62],[12,70],[25,62],[39,50]],seams:[49,59,68],pod:32},
  arca:{wing:[[47,20],[28,19],[15,26],[11,39],[11,79],[24,95],[37,95],[48,88]],inner:[[43,26],[29,25],[19,31],[16,39],[16,78],[26,87],[37,88],[43,82]],seams:[41,54,67,79],pod:25},
  bastione:{wing:[[47,17],[34,24],[25,24],[24,38],[12,37],[7,49],[7,80],[18,87],[25,87],[30,99],[46,102]],inner:[[43,25],[32,30],[29,42],[16,43],[12,51],[12,77],[29,81],[33,94],[43,95]],seams:[42,53,64,76],pod:22}
 };
 const portraits=new Map(),sprites=new Map();
 function portrait(variant=0){
  if(portraits.has(variant))return portraits.get(variant);
  const surface=document.createElement('canvas');surface.width=surface.height=64;
  const c=surface.getContext('2d');
  const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const shape=(color,points)=>pixelFace(c,color,points);
  box('#101924',0,0,64,64);
  for(let i=0;i<5;i++){
   box(i%2?'#20363f':'#182c37',3+i*3,9+i*4,58-i*6,55-i*4);
   box('#5a4a39',5+i*3,9+i*4,54-i*6,1);
  }
  shape('#100f19',[[4,64],[6,55],[14,50],[23,47],[23,40],[19,34],[18,19],[24,11],[40,11],[46,19],[45,34],[41,41],[41,47],[51,51],[58,55],[60,64]]);
  shape(variant%2?'#3d5266':'#28475a',[[7,64],[10,56],[24,49],[40,49],[54,55],[58,64]]);
  shape('#79563f',[[19,51],[25,47],[32,55],[39,47],[45,51],[36,63],[27,63]]);
  shape('#a07155',[[21,20],[26,15],[38,15],[43,20],[42,35],[38,44],[31,48],[25,43],[22,36]]);
  shape('#c49a71',[[24,21],[31,18],[36,19],[39,25],[37,36],[32,43],[27,41],[25,34]]);
  const crown=variant%3===2?'#6a8daf':'#b98b49';
  shape(crown,[[18,33],[16,19],[21,11],[27,11],[27,7],[37,7],[37,11],[43,11],[48,19],[46,33],[42,27],[42,20],[37,16],[27,16],[22,20],[22,27]]);
  box('#e7c582',27,8,10,2);box('#345779',30,11,4,8);box('#83dcee',31,12,2,4);
  box('#532f2a',24,28,6,3);box('#532f2a',35,28,6,3);
  box('#9ce9e9',25,29,4,1);box('#9ce9e9',36,29,4,1);box('#704037',31,32,2,5);
  box('#60403b',29,40,7,1);
  for(const x of [18,43]){box('#e4b46c',x,31,2,9);box('#34658b',x,38,2,2)}
  for(const x of [12,47]){box('#b2864c',x,55,5,1);box('#3d8496',x+1,57,3,2)}
  const url=surface.toDataURL();portraits.set(variant,url);return url;
 }

 function shipSprite(frame,modules={}){
  const count=engineCount(modules);
  const spriteKey=[frame,count,modules.weapon||0,modules.shield||0,modules.cargo||0].join(':');
  if(sprites.has(spriteKey))return sprites.get(spriteKey);
  const surface=document.createElement('canvas');surface.width=96;surface.height=112;
  surface.exhausts=[];surface.exhaustColor='113,224,255';
  const c=surface.getContext('2d'),design=style[frame];
  const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const shape=(color,points)=>pixelFace(c,color,points);
  const mirror=(color,points)=>{shape(color,points);shape(color,points.map(([x,y])=>[96-x,y]))};
  mirror('#121727',design.wing);
  mirror('#6b483b',design.wing.map(([x,y])=>[x<45?x+2:x,y+1]));
  mirror('#ba8547',design.inner);
  mirror('#827252',design.inner.map(([x,y])=>[x+4,y]));
  for(const y of design.seams)for(const side of [-1,1]){
   const x=48+side*design.pod-(side<0?0:6);
   box('#503b37',x,y,6,2);box('#dfaf62',x+1,y-1,4,1);
   box('#375576',x+2,y+2,3,2);box('#89d8ee',x+3,y+2,1,1);
  }
  shape('#161a2b',[[48,5],[61,22],[60,77],[55,99],[48,105],[41,99],[36,77],[35,22]]);
  shape('#ad7846',[[48,9],[57,24],[55,77],[51,96],[45,96],[41,77],[39,24]]);
  for(let i=0;i<5;i++){
   const y=30+i*10,w=16-i*2;
   box('#523c38',48-w/2,y,w,7);box('#e2ac63',48-w/2,y,w,1);
   box(i%2?'#4b7f9d':'#3e5b7d',46,y+2,4,3);
  }
  shape('#244b6b',[[48,15],[54,25],[48,33],[42,25]]);
  shape('#7ce2f1',[[48,18],[52,25],[48,29],[46,25]]);
  if(frame==='ibis')mirror('#74c1d9',[[15,60],[27,55],[39,46],[38,49],[26,59],[15,63]]);
  if(frame==='arca')for(const x of [19,65])for(let i=0;i<3;i++){
   box('#413733',x,34+i*15,12,10);box('#c39960',x+1,35+i*15,10,2);box('#4a7793',x+3,39+i*15,6,2);
  }
  if(frame==='bastione')for(const x of [18,30,62,74]){
   box('#292838',x-2,24,5,29);box('#b29058',x-1,26,3,19);box('#84d4e4',x,23,1,7);
  }
  for(let i=0;i<Math.min(4,modules.weapon||0);i++)for(const x of [37-i*3,59+i*3]){
   box('#293448',x-1,37+i*6,3,8);box('#f8c573',x,37+i*6,1,2);
  }
  for(let i=0;i<Math.min(4,modules.shield||0);i++)for(const x of [22,72]){
   box('#31546b',x,61+i*4,3,3);box('#93d8e0',x+1,61+i*4,1,1);
  }
  for(let i=0;i<Math.min(4,modules.cargo||0);i++)for(const x of [33,60]){
   box('#483536',x,72+i*3,4,3);box('#cc9e68',x+1,72+i*3,2,1);
  }
  for(let i=0;i<count;i++){
   const x=Math.round(48+(i-(count-1)/2)*10);
   box('#182439',x-4,94,8,13);box('#a47b4d',x-3,95,6,5);
   box('#5097bc',x-2,102,4,4);box('#bcf7f3',x-1,104,2,3);surface.exhausts.push([x,107]);
  }
  if(sprites.size>=96)sprites.delete(sprites.keys().next().value);
  sprites.set(spriteKey,surface);return surface;
 }

 const oldSpeciesPortrait=speciesPortrait,oldCrewPortrait=crewPortrait,oldFrontierShip=frontierShipCanvas;
 speciesPortrait=function(race){return race===sp?portrait():oldSpeciesPortrait(race)};
 crewPortrait=function(member){return member.species===sp.id?portrait(Math.abs(Number(member.seed)||0)%6):oldCrewPortrait(member)};
 frontierShipCanvas=function(race){return race===sp?shipSprite('ibis',{engine:2}):oldFrontierShip(race)};
 const oldBlueprint=shipBlueprint,oldSprite=spriteForShip;
 shipBlueprint=function(ship,index){
  const blueprint=oldBlueprint(ship,index);
  if(modelByType.has(ship.type))blueprint.species=sp.id;
  return blueprint;
 };
 spriteForShip=function(ship,index){
  const model=modelByType.get(ship.type),bp=shipBlueprint(ship,index);
  if(!model&&bp.species!==sp.id)return oldSprite(ship,index);
  return shipSprite(model?.frame||(bp.kind==='Commercio'?'arca':bp.kind==='Militare'?'bastione':'ibis'),bp.modules);
 };
 const oldSpeed=shipSpeed,oldShields=shipShields,oldCapacity=shipCargoCapacity;
 shipSpeed=function(ship){const speed=oldSpeed(ship);return modelByType.get(ship.type)?.frame==='ibis'?Math.round(speed*1.12):speed};
 shipShields=function(ship){return oldShields(ship)+(modelByType.get(ship.type)?.frame==='bastione'?24:0)};
 shipCargoCapacity=function(ship){return oldCapacity(ship)+(modelByType.get(ship?.type)?.frame==='arca'?24:0)};

 const factionIndex=()=>civs.findIndex(c=>c.frontierKey===key);
 const home=()=>state.anunnaki?.home;
 function ensureFaction(){
  let faction=factionIndex();
  if(faction<0){
   faction=civs.length;
   civs.push({frontierKey:key,name:civName,color:sp.color,speciesId:sp.id,government:sp.government,
    culture:sp.culture,aggression:sp.aggression,science:sp.science,trade:sp.trade,loyalty:sp.loyalty,
    wealth:18500,population:38000,stability:82,techLevel:6,fleetStrength:38,state:'Pace',relations:[],
    history:['Il Concilio riapre il cantiere dopo l’accensione dell’ultimo faro.']});
   registerFrontierFactions();
  }
  const civ=civs[faction];civ.speciesId=sp.id;
  state.rep[faction]??=0;
  if(state.anunnaki){
   if(home())civ.capital=home().si;
   return;
  }
  // Una colonia preesistente, distrutta o appena rivendicata ha la precedenza sull’avamposto.
  const neutral=systems.filter(s=>s.id>4&&s.id<48&&s.id!==charterSystemId&&s.id!==solarSystemId&&
   !frontierCapitals.includes(s.id)).flatMap(s=>s.planets.map(p=>({s,p})))
   .filter(({s,p})=>p.owner===-1&&p.population<=0&&!p.atmosphereOnly&&!p.gone&&
    !ownedPlanet(s.id,p)&&!expansion().worlds[worldKey(s.id,p)]&&!state.planetIdentity?.[worldKey(s.id,p)]);
  const target=neutral.find(({s})=>s.planets.every(p=>!p.population))||neutral[0];
  state.anunnaki={home:target?{si:target.s.id,pi:target.p.id}:null};
  if(!target){civ.capital=0;return}
  const {s,p}=target;civ.capital=s.id;
  p.owner=faction;p.population=civ.population;p.name=capitalName;
  const world=worldKey(s.id,p);
  (state.planetIdentity??={})[world]={name:capitalName};
  (state.demographics??={})[world]={population:p.population,groups:{[sp.id]:p.population},harmony:72,policy:'aperta',infrastructure:1};
  if(s.planets.every(world=>world===p||!world.population))s.owner=faction;
  territoryCells=null;borderSnapshot=null;trafficSystem=-1;
 }
 const oldApplySave=applySave;
 applySave=function(data){const result=oldApplySave(data);ensureFaction();planetArt.clear();updateUI();return result};
 ensureFaction();

 const oldTraffic=createTraffic,oldHail=hailContact,oldNativeCaptain=nativeContactCaptain;
 createTraffic=function(system){
  const contacts=oldTraffic(system),loc=home(),faction=factionIndex();
  if(loc?.si!==system||systems[system].planets[loc.pi]?.owner!==faction)return contacts;
  for(const [role,id] of [['Mercantile',0],['Pattuglia',2],['Militare',4]]){
   const contact=contacts.find(ship=>ship.id===id&&ship.role===role);
   if(contact){
    if(contact.carrier){contact.hp=90;contact.loot-=110}
    Object.assign(contact,{faction,from:loc.pi,carrier:false});
   }
  }
  return contacts;
 };
 nativeContactCaptain=function(contact,standIn=0){
  const captain=oldNativeCaptain(contact,standIn);
  if(captain.species!==sp.id)return captain;
  const names=['Ninsara','Enmer','Belatu','Tiranna','Nadiri','Ashkar'];
  const houses=['della Terza Tavola','dei Cartografi','del Sigillo Azzurro','del Faro Interno'];
  return {...captain,name:names[captain.seed%names.length]+' '+houses[hash(captain.seed+31)%houses.length]};
 };
 hailContact=function(contact,captain){
  if(captain.species!==sp.id)return oldHail(contact,captain);
  const messages={
   Mercantile:'Trasportiamo mappe incise per il Concilio. Se vuoi scambiare rifornimenti, avvicinati.',
   Pattuglia:'Il faro è acceso. Puoi attraversare il corridoio seguendo i segnali azzurri.',
   Militare:'Sono un Sigillare. Quando le mappe erano aperte a tutti, Nibiru perse quasi ogni faro.'
  };
  contactReply(captain,messages[contact.role]||'Ogni rotta aperta è un patto tra due rive.');
 };

 const oldTexture=planetTexture,homeTextures=new WeakMap();
 planetTexture=function(system,p,detail){
  const source=oldTexture(system,p,detail),loc=home();
  if(loc?.si!==system||loc.pi!==p.id)return source;
  if(homeTextures.has(source))return homeTextures.get(source);
  const tinted=source.slice(),cols=planetRotationFrames*detail;
  for(let i=0;i<tinted.length;i+=4){
   const x=(i/4)%cols,y=Math.floor(i/4/cols),grain=(source[i]+source[i+1]+source[i+2])/3;
   const band=Math.sin(y*.19+Math.sin(x/cols*6*Math.PI)*1.5)>.84;
   tinted[i]=(band?51:78)+grain*.57;tinted[i+1]=(band?86:39)+grain*.47;tinted[i+2]=(band?105:25)+grain*.37;
  }
  homeTextures.set(source,tinted);return tinted;
 };

 function yardAvailability(){
  const loc=home(),faction=factionIndex();
  if(expansion().playerWars?.[faction])return 'Il Concilio ha sospeso gli ordini durante la guerra.';
  if(loc){
   const planet=systems[loc.si]?.planets[loc.pi];
   if(planet&&!planet.gone&&planet.owner===faction&&state.system===loc.si)return '';
   if(planet&&!planet.gone&&planet.owner===faction)return 'Raggiungi il sistema di Nibiru per ordinare.';
   return 'Il cantiere di Nibiru è fuori servizio.';
  }
  return 'Il Concilio gestisce le commesse dal sistema iniziale.';
 }
 function canOrder(){return !yardAvailability()||(!home()&&state.system===0&&!expansion().playerWars?.[factionIndex()])}
 function dossier(){
  const faction=factionIndex(),loc=home(),system=loc&&systems[loc.si];
  const ships=[...modelByType].map(([type,m])=>{
   const reason=!canOrder()?yardAvailability():!shipLicensed(type)?'Licenza richiesta':state.credits<shipBuildPrice(type)?'Crediti insufficienti':'';
   return '<div class="line"><img src="'+shipSprite(m.frame,{engine:2}).toDataURL()+'" alt="'+m.name+'" width="72" height="84">'+
    '<span><b>'+m.name+'</b><small>'+m.family+' · '+fleetCredits(shipBuildPrice(type))+' · '+serviceLicences[m.tier]+'</small>'+
    '<small>'+m.tech+' · '+m.bonus+'</small><small>Stiva '+shipCargoCapacity({type,blueprint:{modules:{}}})+
    ' · Velocità '+shipSpeed({type,blueprint:{modules:{}}})+' · Potenza '+m.power+'</small></span>'+
    (reason?'<small>'+reason+'</small>':btn('Ordina',()=>buyShip(type,1)))+'</div>';
  }).join('');
  openMenu(key,dossier,'<h2>Anunnaki · '+civName+'</h2><div class="alien-card">'+speciesPortraitImage(sp,88)+'<div><b>'+
   sp.government+'</b><small>'+sp.body+' · '+sp.architecture+'</small></div></div><p>'+sp.lore+'</p>'+
   '<div class="chips">'+btn('Diplomazia',()=>showSociety(faction))+
   (system?btn('Sistema di Nibiru',()=>{discoverSystem(system.id);showSystem(system.id)}):'')+'</div>'+
   '<h3>Cantiere e tecnologie</h3><p>'+(canOrder()?'Ordini da una nave · licenze e tempi del cantiere ordinario.':yardAvailability())+'</p>'+
   shipyardQueueHtml()+ships);
 }
 const oldOpenMenu=openMenu;
 openMenu=function(route,show,html){
  const loc=home(),atHome=loc&&state.system===loc.si;
  if(route==='showSpecies'||route==='showCivs'||route==='frontierSpecies:'+sp.id||route==='showSociety:'+factionIndex()||
     (route==='shipyard'&&atHome)||(loc&&route==='showSystem:'+loc.si)){
   html='<div class="chips">'+btn('Anunnaki · Custodi di Nibiru',dossier)+'</div>'+html;
  }
  return oldOpenMenu(route,show,html);
 };
 const oldBuy=buyShip,oldYard=shipyard;
 buyShip=function(type,quantity,escort){
  if(modelByType.has(type)&&!canOrder()){toast(yardAvailability());return}
  return oldBuy(type,quantity,escort);
 };
 shipyard=function(selected,...args){return modelByType.has(selected)?dossier():oldYard(selected,...args)};
 window.anunnakiDossier=dossier;
})();
