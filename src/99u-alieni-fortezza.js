/* Ricostruzione delle sagome 2D come volumi a facce testurizzate nel renderer della Fortezza. */
(function(){
 'use strict';
 const models=new Map(),grid=24;
 function canvas(size=64){
  const c=document.createElement('canvas');
  c.width=c.height=size;return c;
 }
 function profile(front){
  const small=canvas(grid),ctx=small.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(front,0,0,grid,grid);
  const bytes=ctx.getImageData(0,0,grid,grid).data,edges=[];
  const solid=(x,y)=>x>=0&&y>=0&&x<grid&&y<grid&&bytes[(x+y*grid)*4+3]>99;
  const borders=[
   {dx:0,dy:-1,x:0,y:0,ax:1,ay:0},{dx:0,dy:1,x:0,y:1,ax:1,ay:0},
   {dx:-1,dy:0,x:0,y:0,ax:0,ay:1},{dx:1,dy:0,x:1,y:0,ax:0,ay:1}
  ];
  for(const {dx,dy,x,y,ax,ay} of borders)for(let j=0;j<grid;j++)for(let i=0;i<grid;){
   const col=ax?i:j,row=ax?j:i;
   if(!solid(col,row)||solid(col+dx,row+dy)){i++;continue}
   const first=i;
   while(i<grid){
    const u=ax?i:j,v=ax?j:i;
    if(!solid(u,v)||solid(u+dx,v+dy))break;
    i++;
   }
   const end=i-first,k=(col+row*grid)*4;
   edges.push({x:col+x,y:row+y,ax:ax*end,ay:ay*end,n:[dx,-dy,0],
    color:[bytes[k]*.72,bytes[k+1]*.72,bytes[k+2]*.74]});
  }
  const back=canvas(),bc=back.getContext('2d');
  bc.translate(64,0);bc.scale(-1,1);bc.drawImage(front,0,0);
  bc.globalCompositeOperation='source-atop';bc.fillStyle='#182130b0';bc.fillRect(0,0,64,64);
  return {front,back,edges};
 }
 function transparentPortrait(img){
  const tile=canvas(),c=tile.getContext('2d',{willReadFrequently:true});
  c.drawImage(img,0,0,64,64);
  const pix=c.getImageData(0,0,64,64),a=pix.data;
  // Lo sfondo dei ritratti speciali è il blu del pannello, stimato dalle estremità di ogni riga.
  for(let y=0;y<64;y++){
   const left=y*256,right=left+252;
   for(let x=0;x<64;x++){
    const i=left+x*4,ratio=x/63;
    const distance=Math.hypot(...[0,1,2].map(k=>a[i+k]-(a[left+k]*(1-ratio)+a[right+k]*ratio)));
    if(distance<24||(x<10||x>53)&&distance<44)a[i+3]=0;
   }
  }
  c.putImageData(pix,0,0);return tile;
 }
 function model(sp){
  if(models.has(sp.id))return models.get(sp.id);
  const front=canvas(),c=front.getContext('2d');
  if(sp.custom)paintCustomSpecies(c,sp);
  else paintAlienSpecimen(c,sp,0,true);
  const model=profile(front);
  if(sp.key){
   const image=new Image();
   image.onload=()=>Object.assign(model,profile(transparentPortrait(image)));
   image.src=speciesPortrait(sp);
  }
  if(models.size>=100)models.delete(models.keys().next().value);
  models.set(sp.id,model);return model;
 }
 function bodyPlan(sp,fallback){
  if(sp.key==='vegetale')return 'Fungino';
  if(sp.key==='grigi'||sp.key==='anunnaki')return 'Umanoide';
  if(sp.key==='sintetica'||sp.key==='eclisse')return 'Silicoide';
  if(isGenericSpecies(sp))return speciesGenome(sp).plan;
  if(sp.custom==='vuoto'||sp.custom==='ylem')return 'Energetico';
  if(sp.custom==='memoria'||sp.custom==='gelo')return 'Fungino';
  return bodyPlans.includes(sp.body)?sp.body:bodyPlans[fallback]||'Umanoide';
 }
 window.fortressAlienMesh=function(faces,p,time,W,prism,rt,fw){
  const sp=species[p.g.species];
  if(!sp||sp.id===3)return false;
  const m=model(sp),plan=bodyPlan(sp,p.look.fam);
  const float=plan==='Energetico',low=plan==='Insettoide'||plan==='Silicoide';
  const sitting=['chair','sofa','floor','armchair'].includes(p.pose);
  const base=(float?.48:low?.43:.69)+(sitting?Math.max(-.35,(p.seat-p.y)-.45):0);
  const sway=Math.sin(time*1.6+p.ph)*.017,scale=float?1.18:low?.93:.88;
  const portraitBase=base+sway,depth=float?.13:low?.21:.16;
  const emit=(pts,col,n,img)=>faces.push({pts,col,kind:'person',n,lvl:p.lvl,alpha:p.alpha,pid:p.id,img});
  const v=(x,y,z)=>W((x/grid-.5)*scale,portraitBase+(1-y/grid)*scale,z);
  emit([v(grid,grid,depth),v(0,grid,depth),v(0,0,depth),v(grid,0,depth)],p.look.skin,fw,m.front);
  const reverse=fw.map(n=>-n);
  emit([v(0,grid,-depth),v(grid,grid,-depth),v(grid,0,-depth),v(0,0,-depth)],p.look.skin,reverse,m.back);
  for(const edge of m.edges){
   const {x,y,ax,ay,n,color}=edge;
   emit([v(x,y,depth),v(x+ax,y+ay,depth),v(x+ax,y+ay,-depth),v(x,y,-depth)],color,
    [rt[0]*n[0],n[1],rt[2]*n[0]]);
  }
  const skin=p.look.skin2||p.look.skin,highlight=p.look.skin,pace=p.walkPh||0;
  const segment=(a,b,w,tip,col=skin)=>prism(faces,W(...a),W(...b),rt,w,tip,w,tip,col,p);
  if(plan==='Insettoide'){
   segment([0,base+.24,-.02],[0,base+.05,-.36],.37,.19);
   for(const side of [-1,1])for(let i=0;i<3;i++){
    const z=.14-i*.22,k=Math.sin(pace+i+side)*.06;
    segment([side*.11,base+.19,z],[side*.34,base+.12,z+k],.071,.048,highlight);
    segment([side*.34,base+.12,z+k],[side*(.4+i*.02),.026,z+k+.07],.048,.025);
   }
  }else if(plan==='Fungino'||plan==='Acquatico'){
   const pieces=plan==='Fungino'?6:5;
   for(let i=0;i<pieces;i++){
    const phase=i/pieces*Math.PI*2,k=Math.sin(time*2.7+phase)*.07,x=Math.cos(phase),z=Math.sin(phase);
    const bend=[x*.21+k,base*.57,z*.19];
    segment([x*.13,base+.13,z*.1],bend,.092,.057,i%2?highlight:skin);
    segment(bend,[x*.31+k,.035,z*.27],.057,.022);
   }
  }else if(plan==='Silicoide'){
   for(let i=-1;i<=1;i++)segment([i*.13,base+.28,-.04],[i*.23,.09,i===0?-.22:.07],.26,.092,i===0?highlight:skin);
  }else if(!float){
   for(const side of [-1,1]){
    const stride=Math.sin(pace)*side*.125;
    segment([side*.1,base+.18,0],[side*.14,.12,stride],.152,.105);
    if(plan==='Aviano'){
     segment([side*.14,.12,stride],[side*.16,.04,stride+.11],.109,.072,highlight);
     segment([side*.19,base+.32,-.02],[side*.44,base+.1,-.28],.133,.043);
    }else{
     segment([side*.14,.12,stride],[side*.14,.05,stride+.14],.13,.098);
     segment([side*.21,base+.34,0],[side*.31,base-.05,.06+stride],.105,.061,highlight);
    }
   }
   if(plan==='Rettiloide'){
    segment([0,base+.15,-.09],[0,base*.45,-.35],.15,.095);
    segment([0,base*.45,-.35],[.13,.11,-.63],.095,.029);
   }
  }
  p.aura=float;
  p.meshHead=1;p.head=W(0,portraitBase+scale*.65,0);p.steamAt=null;
  return true;
 };
})();
