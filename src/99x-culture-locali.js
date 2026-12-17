/* Le civiltà locali danno un aspetto ai loro mondi e fondano nuovi avamposti. */
(function(){
 'use strict';
 function culture(planet){
  const c=civs[planet?.owner];
  return c?.localSpecies?species[c.speciesId]:null;
 }
 function style(sp){
  const body=bodyPlans.indexOf(sp.body),variant=hash(sp.seed+412)%4;
  return {body,variant,light:'hsl('+sp.hue+' 68% 71%)',
   dark:'hsl('+sp.hue+' 28% 24%)',rgb:[
    96+Math.round(48*Math.cos(sp.hue*Math.PI/180)),
    96+Math.round(48*Math.cos((sp.hue-120)*Math.PI/180)),
    96+Math.round(48*Math.cos((sp.hue+120)*Math.PI/180))
   ]};
 }
 const terrain=planetTexture,tints=new WeakMap(),seenOwner=new WeakMap();
 planetTexture=function(si,p,detail){
  const original=terrain.apply(this,arguments),sp=culture(p);
  if(!sp)return original;
  const cached=tints.get(original);
  if(cached?.id===sp.id)return cached.image;
  const tint=style(sp),image=original.slice(),col=planetRotationFrames*detail;
  for(let i=0;i<image.length;i+=4){
   const x=(i/4)%col,y=Math.floor(i/4/col);
   const rock=(original[i]+original[i+1]+original[i+2])/3;
   const band=(x+y*(2+tint.variant))%(11+tint.body*2)===0&&original[i+3]>100;
   for(let k=0;k<3;k++){
    // Il rilievo originario resta leggibile. I colori e le luci seguono la civiltà del pianeta.
    image[i+k]=original[i+k]*.75+tint.rgb[k]*(.13+rock/1400)+(band?24:0);
   }
  }
  tints.set(original,{id:sp.id,image});return image;
 };
 const planetFrame=planetSprite;
 planetSprite=function(si,p){
  const id=culture(p)?.id??-1,was=seenOwner.get(p);
  if(was!==id){
   seenOwner.set(p,id);
   const prefix=si+':'+p.id+':';
   for(const key of planetArt.keys())if(key.startsWith(prefix))planetArt.delete(key);
  }
  return planetFrame.apply(this,arguments);
 };
 const nativeArchitecture=districtArchitecture;
 districtArchitecture=function(view,site,scene){
  const sp=culture(systems[surfaceSystem]?.planets[surfacePlanet]);
  if(!sp)return nativeArchitecture.apply(this,arguments);
  const design=style(sp),{box,flat,line,mark,project}=view;
  const height=14+design.variant*4,ink=design.light;
  const metal=['steel','stone','bronze','port'][design.variant];
  const u=site.id===0?10:site.id===1?22:-8,v=site.id===2?21:-24;
  flat(u-3,v-3,21,17,design.dark);
  let tower;
  if(design.body===2||design.body===5){
   // Colonia alveolare o miceliale: nuclei di diversa altezza collegati da passerelle.
   for(let j=0;j<3;j++){
    const x=u+j*5;
    tower=box(x,v+(j%2)*2,4,8,height-j*3,metal);
    box(x-1,v-1+(j%2)*2,6,10,3,'port',tower);
    if(j)line([x-3,v+4,8],[x+2,v+5,8],ink,2);
    mark(x+2,v+3,tower+4,ink,2,2);
   }
  }else if(design.body===3||design.body===7){
   // Pilastri minerali o energetici intorno al nucleo illuminato.
   const plinth=box(u,v,14,10,4,'stone');
   for(let j=0;j<3;j++){
    const x=u+2+j*4;
    tower=box(x,v+2,3,5,height+(j===1?6:0),metal,plinth);
    for(let k=7;k<tower;k+=4)line([x,v+7,k],[x+3,v+7,k],ink,2);
   }
  }else{
   // Terrazze di larghezza variabile con finestre e torri di attracco.
   const base=box(u,v,15,11,7,metal);
   const floor=box(u+2,v+1,11,9,Math.round(height*.58),'port',base);
   tower=box(u+4,v+3,7,5,Math.round(height*.4),'steel',floor);
   for(let j=base-3;j<tower;j+=4)line([u+2,v+10,j],[u+12,v+10,j],ink);
   box(u+10,v+6,3,3,8,metal);
  }
  line([u+7,v+5,tower+1],[u+7,v+5,tower+7],ink);
  scene.beacons.push(project(u+7,v+5,tower+7));
 };
 const nativeEvolution=evolveSocieties;
 evolveSocieties=function(){
  const result=nativeEvolution.apply(this,arguments);
  if(!state.localPeoplesVersion||state.day<20||state.day%8!==0||state.localColonizingDay===state.day)return result;
  state.localColonizingDay=state.day;
  const locals=civs.map((c,id)=>({c,id})).filter(({c})=>c.localSpecies&&c.wealth>=450&&systems[c.capital]);
  if(!locals.length)return result;
  const at=hash(state.day*917+11)%locals.length,holdings=politicalHoldings();
  for(let i=0;i<Math.min(locals.length,12);i++){
   const {c,id}=locals[(at+i)%locals.length],sp=species[c.speciesId];
   if(rand(sp.seed+state.day*83)>sp.expansion/100)continue;
   const capital=systems[c.capital];
   const options=systems.slice(1,regularSystemCount).filter(s=>!civs[s.owner]?.frontierKey&&dist(s,capital)<1100)
    .flatMap(s=>s.planets.filter(p=>{
     const key=worldKey(s.id,p);
     return p.owner===-1&&p.population<=0&&!p.gone&&!p.atmosphereOnly&&!ownedPlanet(s.id,p)&&
      !holdings.title.has(key)&&!state.planetIdentity?.[key]&&!expansion().worlds[key];
    }).map(p=>({s,p})));
   if(!options.length)continue;
   options.sort((a,b)=>dist(a.s,capital)-dist(b.s,capital));
   const {s,p}=options[0];
   p.owner=id;p.population=800+sp.adaptability*13;c.wealth-=450;c.population+=p.population;
   p.stock=startingMarketStock(s,p.id);
   if(!s.planets.some(other=>other!==p&&!other.gone&&other.population>0)){
    s.owner=id;s.free=false;
    const settled=state.localPeoplesSettled??=[];
    if(!settled.includes(s.id))settled.push(s.id);
   }
   (state.demographics??={})[worldKey(s.id,p)]={population:p.population,groups:{[sp.id]:p.population},harmony:65,policy:'aperta',infrastructure:1};
   c.history.unshift('G'+state.day+': Fondato un avamposto su '+p.name);
   c.history=c.history.slice(0,12);territoryCells=null;borderSnapshot=null;
   if(systemKnown(s.id))log(c.name+' fonda un avamposto su '+p.name);
   break;
  }
  return result;
 };
})();
