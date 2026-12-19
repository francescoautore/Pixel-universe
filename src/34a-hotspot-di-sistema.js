/* Atlante pixel art dei punti d’interesse nella mappa del sistema. */
(function(){
 'use strict';
 const atlas=new Map();
 const colors={
  wreck:['#543b44','#c3826c','#ffd3a0'],sleeper:['#294152','#7896a4','#acebdd'],
  crates:['#593e31','#b18651','#ffe3aa'],plasma:['#37305d','#9064b4','#ed9cda'],
  rift:['#27375b','#6462d1','#bfbaff'],relay:['#29474c','#6eb5ba','#b9ffda'],
  comet:['#34537d','#719dd8','#c6f7ff'],anomaly:['#44345d','#a877c7','#faddff'],
  fleet:['#36435d','#819ec4','#ffd477'],republic:['#614b3b','#bda17a','#ffe8aa'],
  refuge:['#344845','#69958a','#bdf0cc'],altar:['#591f34','#bf5162','#ffafa0'],
  dyson:['#4b4038','#9b7a46','#ffe196'],crystal:['#235746','#579d75','#bbffc2'],
  ice:['#354759','#80accc','#def5ff'],pulsar:['#493060','#9c66c4','#f3bdff'],
  throne:['#594136','#c0995b','#ffe3a2'],archive:['#493a47','#9c7d9e','#f2d6e8'],
  book:['#624835','#b7935c','#fff0b0'],waypoint:['#654d3c','#e1b45f','#fff0a1']
 };
 const names=[
  [/rottame/,'wreck'],[/nave dormiente/,'sleeper'],[/convoglio perduto|carico|casse/,'crates'],
  [/nube di plasma/,'plasma'],[/fessura|varco|ingresso del velo/,'rift'],[/cometa/,'comet'],
  [/sede galattica/,'republic'],[/rifugio/,'refuge'],[/altare|culto/,'altar'],
  [/nodo della sfera|custodi della sfera/,'dyson'],[/cristall|giardiniere/,'crystal'],
  [/ghiaccio|gelo/,'ice'],[/faro|pulsar/,'pulsar'],[/trono|troni|corona d’oro/,'throne'],
  [/formazione|flotta|scorta|intercetta/,'fleet'],[/archivio|registro|contratto|armistizio/,'archive'],
  [/ripetitore|trasmissione|segnale|eco antico/,'relay'],[/anomalia|sole nero/,'anomaly'],
  [/relitto|nave abbandonata/,'wreck']
 ];
 function texture(name,defaultKind){
  const found=names.find(([pattern])=>pattern.test(name.toLowerCase()));
  return found?found[1]:defaultKind;
 }

 function sprite(kind){
  if(atlas.has(kind))return atlas.get(kind);
  const c=document.createElement('canvas');c.width=c.height=32;
  const g=c.getContext('2d'),[dark,mid,light]=colors[kind];
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const face=(color,points)=>pixelFace(g,color,points);
  const hull=(x,y,j=0)=>{
   face('#0f1521',[[x,y-8],[x+5,y+5],[x,y+3],[x-5,y+5]]);
   face(mid,[[x,y-7],[x+3,y+3],[x,y+1],[x-3,y+3]]);
   rect(light,x-1,y-2,2,2);if(j)rect(light,x-1,y+5,2,2);
  };
  if(kind==='wreck'||kind==='sleeper'){
   g.save();g.translate(16,16);g.rotate(kind==='wreck'?.75:.55);
   face('#111521',[[0,-14],[5,-7],[6,9],[3,12],[-4,13],[-7,6],[-5,-5]]);
   rect(dark,-4,-7,8,17);rect(mid,-3,-9,4,14);rect(dark,-8,2,16,6);
   rect(light,-2,-5,3,2);rect(mid,-3,9,6,2);
   if(kind==='wreck'){rect('#131522',-7,1,16,3);rect(light,-8,0,3,1)}
   else {rect(mid,5,0,4,8);rect(light,-4,5,8,1)}
   g.restore();
  }else if(kind==='crates'){
   for(const [x,y,w] of [[4,15,12],[15,11,13],[10,5,10]]){
    rect('#17141e',x-1,y-1,w+2,w+2);rect(dark,x,y,w,w);rect(mid,x+1,y+1,w-2,3);
    rect(light,x+3,y+3,1,w-4);rect(mid,x+w-4,y+4,2,w-5);
   }
  }else if(['plasma','rift','anomaly','pulsar'].includes(kind)){
   const rift=kind==='rift',plasma=kind==='plasma';
   for(let i=0;i<78;i++){
    const a=rand(i*31+kind.length)*Math.PI*2,r=rand(i*43+87);
    const x=16+Math.cos(a)*(rift?9:15)*r,y=16+Math.sin(a)*(plasma?8:14)*r;
    rect(i%7===0?light:i%3===0?mid:dark,Math.round(x),Math.round(y),r>.5?1:2,2);
   }
   if(plasma)face(mid,[[4,19],[8,12],[14,14],[18,10],[28,14],[23,18],[15,17],[10,21]]);
   else if(rift)face(light,[[20,2],[13,13],[17,15],[11,29],[21,16],[17,13]]);
   else if(kind==='pulsar'){
    face(light,[[2,23],[14,15],[29,7],[20,15],[11,23]]);
    rect('#fff8ff',14,14,4,4);
   }else{
    rect(light,14,9,4,14);rect(light,9,14,14,4);rect('#fff4ff',14,14,4,4);
   }
  }else if(['comet','ice','crystal'].includes(kind)){
   if(kind==='comet')face(mid,[[1,28],[20,8],[24,12],[18,19]]);
   for(const [x,y] of kind==='comet'?[[22,10]]:[[8,19],[16,12],[24,18]]){
    face(dark,[[x,y-9],[x+5,y],[x+2,y+7],[x-4,y+5],[x-6,y]]);
    face(mid,[[x,y-8],[x+4,y],[x+1,y+5],[x-3,y]]);
    face(light,[[x,y-7],[x,y+3],[x-3,y]]);
   }
  }else if(kind==='fleet'){
   hull(16,14,1);hull(7,23,1);hull(25,23,1);
  }else if(kind==='dyson'){
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=16+Math.cos(a)*11,y=16+Math.sin(a)*11;
    rect(dark,Math.round(x)-3,Math.round(y)-3,6,6);
    rect(mid,Math.round(x)-2,Math.round(y)-2,4,4);
   }
   face(light,[[16,7],[23,16],[16,25],[9,16]]);rect('#fffbe5',13,13,6,6);
  }else if(['republic','refuge','altar','throne'].includes(kind)){
   const columns=kind==='republic',throne=kind==='throne';
   face('#151722',[[2,26],[4,14],[16,4],[28,12],[30,26]]);
   face(mid,[[3,15],[16,columns?4:8],[29,15],[24,18],[7,18]]);
   rect(dark,5,15,22,10);rect(mid,3,25,26,3);rect(light,7,23,18,2);
   if(columns){for(let x=6;x<27;x+=5)rect(light,x,15,2,8)}
   else if(throne){rect(mid,10,8,12,14);rect(light,11,8,10,2);rect(dark,12,12,8,10)}
   else if(kind==='altar'){face(light,[[16,5],[20,13],[16,17],[12,13]]);rect(light,12,19,8,2)}
   else{rect('#15251f',12,15,8,10);rect(light,23,17,2,2);rect(light,7,17,2,2)}
  }else if(kind==='book'||kind==='archive'){
   face('#171420',[[2,8],[12,7],[16,9],[20,7],[30,8],[30,24],[20,23],[16,25],[11,23],[2,24]]);
   rect(dark,4,9,24,13);rect(mid,5,9,10,12);rect(mid,17,9,10,12);
   for(let y=11;y<=18;y+=3){rect(light,7,y,6,1);rect(light,19,y,6,1)}
   rect(light,16,10,1,11);
  }else{
   rect('#111721',8,23,16,5);rect(dark,10,21,12,5);rect(mid,15,10,3,13);
   if(kind==='relay'){
    face(mid,[[7,7],[23,5],[21,12],[17,16],[12,15]]);rect(light,14,10,4,2);
    rect(light,23,2,3,2);rect(light,27,6,2,2);rect(light,25,10,2,2);
   }else{
    rect(mid,10,9,12,6);rect(light,12,7,8,2);rect(light,14,10,4,3);
    rect(light,16,2,1,4);rect(mid,23,10,4,1);rect(mid,5,10,4,1);
   }
  }
  atlas.set(kind,c);
  return c;
 }
 function marker(pos,kind,label,size){
  const z=state.zoom,canvas=sprite(kind);
  ctx.save();ctx.translate(pos.x,pos.y);ctx.scale(1/z,1/z);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,-size/2,-size/2,size,size);
  if(label){
   ctx.textAlign='center';ctx.font='10px monospace';ctx.lineWidth=3;
   ctx.strokeStyle='#121522';ctx.fillStyle=colors[kind][2];
   ctx.strokeText(label,0,size/2+9);ctx.fillText(label,0,size/2+9);
  }
  ctx.restore();
 }

 // I moduli successivi continuano a usare lo stesso elenco, le stesse coordinate e la selezione nativa.
 drawCareerPoints=function(){
  for(const point of mapCareerPoints()){
   const fallback=point.key==='story'?'relay':point.key==='research'?'anomaly':'waypoint';
   marker(point.pos,texture(point.label,fallback),point.label,30);
  }
 };
 drawNovelMarker=function(){
  if(!novelActive()||novel().phase!=='play')return;
  const target=novel().target;
  if(!target?.pos||target.system!==state.system)return;
  const chapter=novelChapters[novel().ch],step=chapter.steps[novel().step];
  marker(target.pos,texture(step?.label||chapter.title,'book'),chapter.title,34);
 };
 drawWaypoint=function(target){
  if(target?.kind==='waypoint')marker(target,'waypoint','',20);
 };
})();
