/* Pixel Universe · Modulo «Globo»: superficie planetaria sferica, sbarchi, artiglieria, guerra biologica, città modulari, HUD navale integrato. */
(function(){
'use strict';
if(typeof surfaceCanvas==='undefined'||typeof surfaceMenu!=='function')return;
const PI=Math.PI,TAU=PI*2,DEG=PI/180,GW=96,GH=48,CITY_G=.0088;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const v3=(lat,lon)=>{const c=Math.cos(lat);return [c*Math.cos(lon),Math.sin(lat),c*Math.sin(lon)]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const ang=(a,b)=>Math.acos(clamp(dot(a,b),-1,1));
const latlon=v=>({lat:Math.asin(clamp(v[1],-1,1)),lon:Math.atan2(v[2],v[0])});
const esc=s=>typeof escapeBattleText==='function'?escapeBattleText(s):String(s);
const fmt=n=>Math.round(n).toLocaleString('it-IT');
function basis(c){const up=Math.abs(c[1])>.95?[1,0,0]:[0,1,0];const e1=nrm(cross(up,c));return [e1,cross(c,e1)]}
function cellOf(v){const {lat,lon}=latlon(v);return {i:clamp(Math.floor((lon+PI)/TAU*GW),0,GW-1),j:clamp(Math.floor((PI/2-lat)/PI*GH),0,GH-1)}}
function cellVec(i,j){return v3(PI/2-(j+.5)/GH*PI,(i+.5)/GW*TAU-PI)}
const colorCtx=document.createElement('canvas').getContext('2d');
function rgbOf(str,fb='#cccccc'){colorCtx.fillStyle=fb;try{colorCtx.fillStyle=str}catch(e){}const s=colorCtx.fillStyle;if(s[0]==='#')return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const m=s.match(/[\d.]+/g);return m?m.slice(0,3).map(Number):[204,204,204]}
const rgba=(c,a=1)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
function planetOf(si,pi){return systems[si]?.planets?.[pi]}
function keyOf(si,pi){return si+':'+pi}
function isOwned(si,pi){return state.owned.includes(keyOf(si,pi))}

/* ================= TEXTURE ================= */
function waterKind(type,b){return type===0?(b<=2?1:0):type===2?(b<=1?1:0):type===3?(b>=5?2:0):0}
const terrainNames=[
 ['Mare profondo','Mare','Bassofondo','Spiaggia','Pianura costiera','Altopiano','Ghiacci'],
 ['Depressione','Canyon','Dune','Dune alte','Altopiano','Mesa','Picchi'],
 ['Mare','Lago','Spiaggia','Foresta','Foresta fitta','Colline','Vette innevate'],
 ['Piana di cenere','Basalto','Creste','Altopiano nero','Caldere','Lava','Lava viva']
];
function terrainBenefit(type,b){
 if(type===0)return b>=5?'bombard':'advance';
 if(type===1)return b<=1?'cover':b<=3?'flank':'bombard';
 if(type===2)return b<=2?'advance':b<=4?'cover':b===5?'flank':'bombard';
 return b<=1?'advance':b===2?'cover':'bombard';
}
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* Varianti planetarie: stessi tipi di gioco (oceanico, desertico, temperato, vulcanico), aspetto e terreno diversi. */
const VARIANTS={
 neve:{name:'Mondo interamente innevato',ice:true,clouds:true,cap:.82,capCol:'#ffffff',atmo:[220,237,255],
  levels:[[.38,'#e9edf3',0,'Bacino innevato'],[.56,'#f3f6fa',0,'Pianura nevosa'],[.71,'#fbfcff',0,'Ghiacci','cover'],[9,'#ffffff',0,'Picchi innevati','bombard']]},

 glaciale:{base:0,name:'Mondo glaciale',ice:true,clouds:true,cap:.5,capCol:'#f6fbff',atmo:[205,235,255],feature:'polynya',
  levels:[[.30,'#2a5682',0,'Mare ghiacciato profondo','advance'],[.42,'#6f9cc4',0,'Mare ghiacciato','advance'],[.52,'#a3c6e3',0,'Banchisa','advance'],[.56,'#d6e9f6',0,'Costa gelata','advance'],[.70,'#e8f0f5',0,'Pianura nevosa','advance'],[.80,'#a7b4c2',0,'Rocce gelate','cover'],[9,'#ffffff',0,'Picchi di ghiaccio','bombard']]},
 arcipelago:{base:0,name:'Arcipelago tropicale',clouds:true,cap:.9,capCol:'#e8f4f2',atmo:[120,210,255],feature:'spots',spots:{col:'#1f6a34',lv:[4,5],p:.12},
  levels:[[.44,'#0b3a6a',1,'Oceano profondo'],[.56,'#12699c',1,'Mare'],[.62,'#2cbfc2',1,'Laguna'],[.645,'#f0e3a6',0,'Spiaggia','advance'],[.72,'#2f8a4a',0,'Giungla costiera','cover'],[.8,'#4f9a52',0,'Colline','flank'],[9,'#7a8a62',0,'Vulcano spento','bombard']]},
 palude:{base:0,name:'Mondo palude',clouds:true,cap:.88,capCol:'#d8e0d0',atmo:[170,210,160],feature:'spots',spots:{col:'#a8c060',lv:[3,4],p:.05},
  levels:[[.40,'#22301f',1,'Acque nere'],[.50,'#344a2c',1,'Acquitrino'],[.55,'#5e6034',0,'Fango','flank'],[.66,'#4b6a2c',0,'Canneti','cover'],[.78,'#2c4a22',0,'Mangrovie','cover'],[9,'#6a6a4a',0,'Rilievi','bombard']]},
 tundra:{base:1,name:'Deserto ghiacciato',ice:true,cap:.62,capCol:'#f2f7fa',atmo:[200,225,245],feature:'craters',
  levels:[[.34,'#6d8093',0,'Conca gelata','advance'],[.46,'#93a6b6',0,'Dune di brina','flank'],[.58,'#c4d1da',0,'Nevaio','advance'],[.68,'#8b919b',0,'Pietraie','cover'],[.8,'#b0b8c4',0,'Altopiano','bombard'],[9,'#eef3f6',0,'Vette','bombard']]},
 ruggine:{base:1,name:'Canyon di ruggine',cap:.95,capCol:'#e8d0c0',atmo:[255,170,120],feature:'canyons',
  levels:[[.34,'#5a2318',0,'Fondovalle','cover'],[.46,'#8c3a22',0,'Calanchi','flank'],[.58,'#b8552c',0,'Pianura rossa','advance'],[.7,'#d07a42',0,'Terrazze','flank'],[9,'#e8a05a',0,'Mesa','bombard']]},
 sale:{base:1,name:'Piane saline',cap:.9,capCol:'#ffffff',atmo:[255,220,230],feature:'spots',spots:{col:'#ffffff',lv:[1,2],p:.06},
  levels:[[.36,'#cdbfb8',0,'Bacino salino','advance'],[.5,'#efe7df',0,'Distesa di sale','advance'],[.6,'#f4c6c0',0,'Sale rosa','advance'],[.72,'#bfa294',0,'Crinali','flank'],[9,'#8a7268',0,'Rocce','bombard']]},
 giungla:{base:2,name:'Mondo giungla',clouds:true,cap:.9,capCol:'#e0ece0',atmo:[140,220,170],feature:'spots',spots:{col:'#a85ac8',lv:[3,4],p:.05},
  levels:[[.36,'#0f3a3f',1,'Fiume profondo'],[.42,'#1e5e5a',1,'Acque basse'],[.45,'#6b5a2a',0,'Argini','advance'],[.62,'#1d5e2a',0,'Giungla','cover'],[.76,'#2f7a2c',0,'Foresta pluviale','cover'],[9,'#5f6b4a',0,'Altipiani','bombard']]},
 savana:{base:2,name:'Savana',clouds:true,cap:.9,capCol:'#f0ece0',atmo:[255,220,150],feature:'spots',spots:{col:'#4a6a2a',lv:[3,4],p:.07},
  levels:[[.33,'#2a5a7a',1,'Lago'],[.38,'#3d7f8f',1,'Pozze'],[.42,'#d8c37a',0,'Sabbia','advance'],[.62,'#c0ae52',0,'Prateria','advance'],[.76,'#9a9a3e',0,'Boscaglia','cover'],[9,'#8a7a5a',0,'Rocce','bombard']]},
 alieno:{base:2,name:'Foresta aliena',clouds:true,cap:.88,capCol:'#f8e0f0',atmo:[255,150,220],feature:'spots',spots:{col:'#ffe08a',lv:[3,4],p:.018},
  levels:[[.34,'#3a1f5e',1,'Mare viola'],[.41,'#5a2f8a',1,'Lagune'],[.44,'#d89ac8',0,'Riva','advance'],[.62,'#c44a6a',0,'Foresta cremisi','cover'],[.76,'#e07a3a',0,'Bosco ambrato','cover'],[9,'#f2d27a',0,'Creste dorate','bombard']]},
 cristallo:{base:2,name:'Foresta di cristallo',clouds:true,cap:.86,capCol:'#e8f8ff',atmo:[150,230,255],feature:'spots',spots:{col:'#e8fbff',lv:[3,4,5],p:.08},
  levels:[[.34,'#102a4a',1,'Abisso'],[.41,'#1f4f7a',1,'Mare'],[.44,'#7fe0e8',0,'Riva di quarzo','advance'],[.62,'#2f6a7a',0,'Bosco blu','cover'],[.76,'#4aa6b8',0,'Selva di cristallo','cover'],[9,'#b8a0ff',0,'Guglie','bombard']]},
 cenere:{base:3,name:'Mondo di cenere',cap:.95,capCol:'#bbbbbb',atmo:[200,160,140],feature:'cracks',crack:'#e0602a',craters:true,
  levels:[[.38,'#2a2a2e',0,'Piana di cenere','advance'],[.5,'#3e3d42',0,'Dune nere','flank'],[.62,'#55545a',0,'Basalto','cover'],[.75,'#6e6c70',0,'Creste','bombard'],[9,'#8d8a8a',0,'Coni','bombard']]},
 zolfo:{base:3,name:'Mondo sulfureo',cap:.95,capCol:'#f0f0c0',atmo:[230,240,120],feature:'cracks',crack:'#ff9a20',
  levels:[[.36,'#7fb82a',1,'Lago acido'],[.42,'#a8d040',1,'Pozze acide'],[.5,'#6a5a20',0,'Croste','flank'],[.64,'#c8b030',0,'Zolfo','advance'],[.76,'#e8d84a',0,'Cristalli di zolfo','cover'],[9,'#8a6a2a',0,'Fumarole','bombard']]},
 criovulcanico:{base:3,name:'Mondo criovulcanico',ice:true,cap:.7,capCol:'#f4faff',atmo:[160,220,255],feature:'cracks',crack:'#7ff0ff',
  levels:[[.36,'#1c2a44',0,'Piana scura','advance'],[.5,'#34507a',0,'Ghiaccio blu','advance'],[.62,'#6f93b8',0,'Ghiacciai','cover'],[.75,'#b8d4ea',0,'Altopiani gelati','bombard'],[9,'#eaf4fb',0,'Criovulcani','bombard']]}
};
for(const v of Object.values(VARIANTS)){v.levels=v.levels.map(l=>[l[0],hexRgb(l[1]),l[2],l[3],l[4]||'advance']);v.capRgb=hexRgb(v.capCol);if(v.crack)v.crackRgb=hexRgb(v.crack);if(v.spots)v.spots.rgb=hexRgb(v.spots.col)}
const VARIANT_POOL=[['glaciale','arcipelago','palude'],['tundra','ruggine','sale'],['giungla','savana','alieno','cristallo'],['cenere','zolfo','criovulcanico']];
const styleCache=new Map();
function planetStyle(si,p){
 const key=si+':'+p.id+':'+p.type+(p.world||'');let st=styleCache.get(key);if(st)return st;
 const seed=worldSeed(si,p.id),r=hash(seed+5511)%100;
 let vk=null;
 if(!p.solar&&!p.atmosphereOnly){
  if(!p.world&&p.type!==3&&r<14)vk='neve';
  else if(r>=28){const pool=VARIANT_POOL[p.type]||[];vk=pool[hash(seed+7717)%pool.length]||null}
 }
 st={key,p,seed,vk,v:vk?VARIANTS[vk]:null,tint:vk==='neve'?[1,1,1]:[0,1,2].map(k=>1+(rand(seed+300+k*17)-.5)*.18),shift:(rand(seed+919)-.5)*.05,craters:null};
 if(st.v&&(st.v.feature==='craters'||st.v.craters))st.craters=Array.from({length:30},(_,i)=>({v:v3(Math.asin(rand(seed+i*31)*2-1),rand(seed+i*57)*TAU-PI),r:.035+rand(seed+i*91)**2*.13}));
 styleCache.set(key,st);return st;
}
function variantName(si,p){const st=planetStyle(si,p);return p.world==='ocean'?'Mondo d’acqua · città galleggianti':p.world==='gas'?'Gigante gassoso · città sospese':st.v?st.v.name:p.atmosphereOnly?'Gigante senza superficie solida':['Oceanico','Desertico','Temperato','Vulcanico'][p.type]}
const OUT={r:0,g:0,b:0,kind:0,name:'',benefit:'advance',glow:false};
function sampleSurface(st,X,Y,Z){
 const p=st.p,seed=st.seed,v=st.v,ny=Y/1.9;let col,kind,name,ben,glow=false;
 if(p.world==='ocean'){
  const n=terrainNoise(X*1.3,Y*1.3,seed+61,Z*1.3),n2=terrainNoise(X*5,Y*5,seed+62,Z*5);
  const d=Math.min(1,Math.max(0,n*.75+n2*.25));
  col=[16+d*14,57+d*52,116+d*45];kind=1;name=d>.6?'Mare basso':'Oceano profondo';ben='advance';
  OUT.r=col[0]*st.tint[0];OUT.g=col[1]*st.tint[1];OUT.b=col[2]*st.tint[2];OUT.kind=1;OUT.name=name;OUT.benefit=ben;OUT.glow=false;return OUT;
 }
 if(p.world==='gas'){
  col=gasPlanetColor(ny,X,Y,Z,seed);
  OUT.r=col[0]*st.tint[0];OUT.g=col[1]*st.tint[1];OUT.b=col[2]*st.tint[2];OUT.kind=0;OUT.name='Strato di nubi';OUT.benefit='advance';OUT.glow=false;return OUT;
 }
 if(!v){
  const b=biomeAt(X,Y,p.type,seed,Z);
  col=(typeof solarPlanetColor==='function'&&solarPlanetColor(p,ny,X,Y,Z,seed))||biomeColors[p.type][b];
  kind=waterKind(p.type,b);name=terrainNames[p.type][b];ben=terrainBenefit(p.type,b);glow=p.type===3&&b>=5;
  if((p.type===0||p.type===2)&&!p.atmosphereOnly&&Math.abs(ny)>.90+terrainNoise(X*2,Y*2,seed+40,Z*2)*.085){col=biomeColors[p.type][6];kind=0;name='Calotta polare';ben='advance'}
 }else{
  const meander=(terrainNoise(X*.73,Y*.73,seed+211,Z*.73)-.5)*1.35;
  let h=terrainNoise(X+meander,Y-meander*.65,seed,Z)*.68+terrainNoise(X*2.4,Y*2.4,seed+97,Z*2.4)*.24+terrainNoise(X*7,Y*7,seed+413,Z*7)*.08+st.shift;
  let crater=0;
  if(st.craters){const wx=X/1.9,wy=-Y/1.9,wz=Z/1.9;for(const c of st.craters){const d=c.v[0]*wx+c.v[1]*wy+c.v[2]*wz;if(d<Math.cos(c.r))continue;const t=Math.acos(Math.min(1,d))/c.r;crater=t>.78?.07*(1-(t-.78)/.22):-.09*(1-t*t);h+=crater;break}}
  const lv=v.levels;let i=0;while(i<lv.length-1&&h>=lv[i][0])i++;
  const L=lv[i];col=L[1];kind=L[2];name=L[3];ben=L[4];
  if(crater<-.02){name='Cratere';ben='cover'}
  if(v.feature==='polynya'&&i<=1&&terrainNoise(X*1.7,Y*1.7,seed+1201,Z*1.7)>.64){col=[23,58,94];kind=1;name='Polinia'}
  else if(v.feature==='canyons'){const n=terrainNoise(X*2.6,Y*2.6,seed+333,Z*2.6),rr=1-Math.abs(2*n-1);if(rr>.935){col=[58,20,14];name='Canyon';ben='cover'}else if(rr>.88)col=col.map(c=>c*.78)}
  else if(v.feature==='cracks'&&kind===0&&h<.72){const n=terrainNoise(X*3.3,Y*3.3,seed+555,Z*3.3),rr=1-Math.abs(2*n-1);if(rr>.955){col=v.crackRgb;kind=2;name=st.vk==='criovulcanico'?'Flusso criogenico':'Colata';glow=true}}
  else if(v.feature==='spots'&&v.spots.lv.includes(i)&&rand(Math.floor(X*95)*7919+Math.floor(Y*95)*104729+Math.floor(Z*95)*1299709+seed)<v.spots.p)col=v.spots.rgb;
  if(v.cap<1&&Math.abs(ny)>(1+v.cap)/2+terrainNoise(X*2,Y*2,seed+40,Z*2)*.06){col=v.capRgb;kind=0;name='Calotta polare';ben='advance';glow=false}
 }
 OUT.r=col[0]*st.tint[0];OUT.g=col[1]*st.tint[1];OUT.b=col[2]*st.tint[2];OUT.kind=kind;OUT.name=name;OUT.benefit=ben;OUT.glow=glow;
 return OUT;
}
const texCache=new Map();
function texObj(w,h){return {w,h,rgb:new Uint8ClampedArray(w*h*3),kind:new Uint8Array(w*h)}}
function fillRows(t,o,y0,y1){
 const st=t.st,seed=t.seed,fineOn=o.w>500;
 for(let y=y0;y<y1&&y<o.h;y++){
  const lat=(.5-(y+.5)/o.h)*PI,cl=Math.cos(lat),sl=Math.sin(lat);
  for(let x=0;x<o.w;x++){
   const lon=(x+.5)/o.w*TAU-PI,X=cl*Math.cos(lon)*1.9,Y=-sl*1.9,Z=cl*Math.sin(lon)*1.9;
   const s=sampleSurface(st,X,Y,Z);
   const relief=terrainNoise(X*6.2,Y*6.2,seed+717,Z*6.2);
   const fine=fineOn?terrainNoise(X*19,Y*19,seed+971,Z*19)-.5:0;
   const g=s.glow?1.1:1+(relief-.5)*.36+fine*.30,i=y*o.w+x;
   o.rgb[i*3]=s.r*g;o.rgb[i*3+1]=s.g*g;o.rgb[i*3+2]=s.b*g;o.kind[i]=s.kind;
  }
 }
}
function globeTexture(si,p){
 const key=si+':'+p.id+':'+p.type+(p.world||'');let t=texCache.get(key);
 if(t)return t;
 t={key,p,st:planetStyle(si,p),seed:worldSeed(si,p.id),lo:texObj(256,128),hi:texObj(1024,512),hiRow:0,hiReady:false};
 fillRows(t,t.lo,0,128);
 texCache.set(key,t);if(texCache.size>5)texCache.delete(texCache.keys().next().value);
 return t;
}
function refineTexture(t,budget=7){
 if(t.hiReady)return false;const start=performance.now();
 while(t.hiRow<t.hi.h&&performance.now()-start<budget){fillRows(t,t.hi,t.hiRow,t.hiRow+4);t.hiRow+=4}
 if(t.hiRow>=t.hi.h){t.hiReady=true;return true}return false;
}
function terrainAt(si,p,v){const s=sampleSurface(planetStyle(si,p),v[0]*1.9,-v[1]*1.9,v[2]*1.9);return {kind:s.kind,name:s.name,benefit:s.benefit}}
/* La stessa variante appare anche nello spazio: sostituisce la texture dello sprite planetario. */
const spaceTex=new Map();
if(typeof planetTexture==='function'){
 const _planetTexture=planetTexture;
 planetTexture=function(system,p,detail){
  const st=planetStyle(system,p);if(!st.v)return _planetTexture(system,p,detail);
  const key=system+':'+p.id+':'+p.type+':'+detail+':v';const cached=spaceTex.get(key);if(cached)return cached;
  const seed=st.seed,cols=planetRotationFrames*detail,rows=planetTextureRows*detail,texture=new Uint8ClampedArray(cols*rows*4),clouds=st.v.clouds;
  const cloudCol=st.v.ice?[236,246,255]:[223,239,247];
  for(let y=0;y<rows;y++){
   const ny=(y+.5)/rows*2-1,v=ny*1.9,latitude=Math.sqrt(1-ny*ny)*1.9;
   for(let x=0;x<cols;x++){
    const lon=x/cols*TAU,u=Math.cos(lon)*latitude,z=Math.sin(lon)*latitude,s=sampleSurface(st,u,v,z);
    let opacity=0;
    if(clouds){const cloud=terrainNoise(u*1.35,v*2.6,seed+281,z*1.35)*.75+terrainNoise(u*3.4,v*4.9,seed+401,z*3.4)*.25;opacity=Math.min(.85,Math.max(0,(cloud-.58)*4.2))}
    const i=(x+y*cols)*4,relief=terrainNoise(u*6.2,v*6.2,seed+717,z*6.2),fine=detail===2?terrainNoise(u*16,v*16,seed+971,z*16)-.5:0,grain=1+(relief-.5)*.32+fine*.28;
    texture[i]=s.r*grain*(1-opacity)+cloudCol[0]*opacity;texture[i+1]=s.g*grain*(1-opacity)+cloudCol[1]*opacity;texture[i+2]=s.b*grain*(1-opacity)+cloudCol[2]*opacity;
    texture[i+3]=s.glow?255:Math.round(relief*220);
   }
  }
  if(spaceTex.size>=26)spaceTex.delete(spaceTex.keys().next().value);
  spaceTex.set(key,texture);return texture;
 };
 if(typeof planetArt!=='undefined')planetArt.clear();
}
if(typeof planetCard==='function'){
 const _planetCard=planetCard;
 planetCard=function(p){const html=_planetCard(p);if(p.atmosphereOnly)return html;if(p.world)return html.replace(['Oceanico','Desertico','Temperato','Vulcanico'][p.type]+'<br>',variantName(state.system,p)+'<br>');return html.replace(['Oceanico','Desertico','Temperato','Vulcanico'][p.type]+'<br>',variantName(state.system,p)+'<br>')};
}

/* ================= GLOBE VIEW STATE ================= */
const G={key:null,si:0,pi:0,m:[1,0,0,0,1,0,0,0,1],zoom:1,R:100,cx:0,cy:0,base:100,dirty:true,img:null,buf:null,bg:null,
 tex:null,vel:{x:0,y:0},anim:null,selCity:-1,tool:null,toolArg:null,street:false,bioOpen:false,lastRender:0,panelMin:false,time:0};
function setRows(r0,r1,r2){G.m=[...r0,...r1,...r2];G.dirty=true;G.lastMove=performance.now()}
function rows(){const m=G.m;return [[m[0],m[1],m[2]],[m[3],m[4],m[5]],[m[6],m[7],m[8]]]}
function lookAt(v,up=[0,1,0]){
 const f=nrm(v);let r=cross(up,f);if(Math.hypot(...r)<1e-4)r=cross([1,0,0],f);r=nrm(r);
 setRows(r,cross(f,r),f);
}
function orthonormal(){let [r0,r1]=rows();r0=nrm(r0);r1=nrm(add(r1,r0,-dot(r0,r1)));setRows(r0,r1,cross(r0,r1))}
function applyViewRot(R){const rs=rows(),out=[];for(let i=0;i<3;i++)out.push(add(add(scl(rs[0],R[i*3]),rs[1],R[i*3+1]),rs[2],R[i*3+2]));setRows(out[0],out[1],out[2])}
function rotateView(ax,ay){
 if(!ax&&!ay)return;
 let [r0,r1,r2]=rows();
 if(ax){const c=Math.cos(ax),s=Math.sin(ax);const n0=add(scl(r0,c),r2,s),n2=add(scl(r0,-s),r2,c);r0=n0;r2=n2}
 if(ay){const c=Math.cos(ay),s=Math.sin(ay);const n1=add(scl(r1,c),r2,-s),n2=add(scl(r1,s),r2,c);r1=n1;r2=n2}
 setRows(r0,r1,r2);
}
function rollView(g){const [r0,r1,r2]=rows(),c=Math.cos(g),s=Math.sin(g);setRows(add(scl(r0,c),r1,-s),add(scl(r0,s),r1,c),r2)}
function axisRot(k,phi){const [x,y,z]=k,c=Math.cos(phi),s=Math.sin(phi),t=1-c;
 return [c+x*x*t,x*y*t-z*s,x*z*t+y*s, y*x*t+z*s,c+y*y*t,y*z*t-x*s, z*x*t-y*s,z*y*t+x*s,c+z*z*t]}
function viewOf(v){const m=G.m;return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function proj(v){const q=viewOf(v);return {x:G.cx+q[0]*G.R,y:G.cy-q[1]*G.R,c:q[2]}}
function unproj(x,y){
 const a=(x-G.cx)/G.R,b=-(y-G.cy)/G.R,rr=a*a+b*b;if(rr>1)return null;
 const c=Math.sqrt(1-rr),m=G.m;
 return [m[0]*a+m[3]*b+m[6]*c,m[1]*a+m[4]*b+m[7]*c,m[2]*a+m[5]*b+m[8]*c];
}
function focusOn(v,zoom=null,up=null){G.anim={v:nrm(v),zoom,up};G.vel.x=G.vel.y=0}
function stepAnim(){
 const a=G.anim;if(!a)return;
 let done=true;
 const q=viewOf(a.v),phi=ang(q,[0,0,1]);
 if(phi>.002){done=false;const k=nrm(cross(q,[0,0,1]));applyViewRot(axisRot(k,Math.max(phi*.16,Math.min(phi,.004))))}
 if(a.up){const u=viewOf(a.up);if(Math.hypot(u[0],u[1])>.05){const roll=Math.atan2(u[0],u[1]);if(Math.abs(roll)>.01){done=false;rollView(roll*.16)}}}
 if(a.zoom!==null){const dz=Math.log(a.zoom/G.zoom);if(Math.abs(dz)>.01){done=false;G.zoom*=Math.exp(dz*.15);G.dirty=true}else G.zoom=a.zoom}
 if(done)G.anim=null;
}
function zoomAt(px,py,f){
 const w=unproj(px,py);G.zoom=clamp(G.zoom*f,1,42);G.R=G.base*G.zoom;G.dirty=true;
 if(w){const p=proj(w);if(p.c>0)rotateView((px-p.x)/G.R,(py-p.y)/G.R)}
}

/* ================= STARFIELD + PIXEL RENDER ================= */
function makeStars(W,H){
 const bg=new Uint32Array(W*H);bg.fill(0xff1a0f0b);
 for(let i=0;i<W*H/110;i++){const x=Math.floor(rand(i*41+3)*W),y=Math.floor(rand(i*67+9)*H),b=90+Math.floor(rand(i*13+1)*150);
  bg[y*W+x]=0xff000000|(Math.min(255,b+30)<<16)|(b<<8)|b}
 return bg;
}
const F=n=>Math.max(1,Math.round(n*G.ui));
function renderGlobePixels(q){
 const W=Math.max(1,Math.round(surfaceCanvas.width*q)),H=Math.max(1,Math.round(surfaceCanvas.height*q));
 if(!G.layer){G.layer=document.createElement('canvas');G.lctx=G.layer.getContext('2d')}
 if(G.layer.width!==W||G.layer.height!==H||!G.img){G.layer.width=W;G.layer.height=H;G.img=G.lctx.createImageData(W,H);G.buf=new Uint32Array(G.img.data.buffer);G.bg=makeStars(W,H)}
 const buf=G.buf;buf.set(G.bg);
 const t=G.tex,o=t.hiReady?t.hi:t.lo,TW=o.w,TH=o.h,tex=o.rgb,kinds=o.kind,R=G.R*W/surfaceCanvas.width,cx=G.cx*W/surfaceCanvas.width,cy=G.cy*H/surfaceCanvas.height,m=G.m;
 const L=nrm([-.5,.46,.74]),Hv=nrm([L[0],L[1],L[2]+1]),p=planetOf(G.si,G.pi),st=planetStyle(G.si,p),ice=!!st.v?.ice;
 const atmo=st.v?.atmo||(p.type===3?[255,140,90]:p.type===1?[255,200,150]:[130,200,255]);
 const mag=R*PI/TH,bil=mag>1.6,grain=mag>2.6;
 const rt=bioRuntime(G.key),inf=rt?.inf,ctr=rt?.ctr,ic=rt?.col||[0,0,0],cc=rt?.ccol||[0,0,0];
 const x0=Math.max(0,Math.floor(cx-R*1.08)),x1=Math.min(W,Math.ceil(cx+R*1.08)),y0=Math.max(0,Math.floor(cy-R*1.08)),y1=Math.min(H,Math.ceil(cy+R*1.08));
 const inv=1/R,kU=TW/TAU,kV=TH/PI,gU=GW/TAU,gV=GH/PI;
 for(let y=y0;y<y1;y++){
  const b=-(y+.5-cy)*inv,bb=b*b,row=y*W;
  for(let x=x0;x<x1;x++){
   const a=(x+.5-cx)*inv,rr=a*a+bb;
   if(rr>1){
    if(rr<1.16){const k=1-(Math.sqrt(rr)-1)/.075;if(k>0){const lit=Math.max(.25,(a*L[0]+b*L[1])/Math.sqrt(rr)+.55),px=buf[row+x],f=k*k*.6*Math.min(1,lit);
     const r=(px&255)+(atmo[0]-(px&255))*f,g=((px>>8)&255)+(atmo[1]-((px>>8)&255))*f,bl=((px>>16)&255)+(atmo[2]-((px>>16)&255))*f;
     buf[row+x]=0xff000000|(bl<<16)|(g<<8)|r}}
    continue;
   }
   const c=Math.sqrt(1-rr);
   const wx=m[0]*a+m[3]*b+m[6]*c,wy=m[1]*a+m[4]*b+m[7]*c,wz=m[2]*a+m[5]*b+m[8]*c;
   const lat=Math.asin(wy>1?1:wy<-1?-1:wy),lon=Math.atan2(wz,wx);
   let u=(lon+PI)*kU,v=(PI/2-lat)*kV,r,g,bl,kind;
   if(bil){
    u-=.5;v-=.5;let ix=Math.floor(u),iy=Math.floor(v);const fx=u-ix,fy=v-iy;
    ix=(ix%TW+TW)%TW;const ix2=(ix+1)%TW;if(iy<0)iy=0;if(iy>=TH)iy=TH-1;const iy2=iy+1>=TH?TH-1:iy+1;
    const j00=iy*TW+ix,i00=j00*3,i10=(iy*TW+ix2)*3,i01=(iy2*TW+ix)*3,i11=(iy2*TW+ix2)*3,w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
    r=tex[i00]*w00+tex[i10]*w10+tex[i01]*w01+tex[i11]*w11;
    g=tex[i00+1]*w00+tex[i10+1]*w10+tex[i01+1]*w01+tex[i11+1]*w11;
    bl=tex[i00+2]*w00+tex[i10+2]*w10+tex[i01+2]*w01+tex[i11+2]*w11;kind=kinds[j00];
   }else{let ix=u|0,iy=v|0;if(ix>=TW)ix=TW-1;if(iy>=TH)iy=TH-1;const j=iy*TW+ix,i=j*3;r=tex[i];g=tex[i+1];bl=tex[i+2];kind=kinds[j]}
   if(inf){
    const fu=(lon+PI)*gU-.5,fv=(PI/2-lat)*gV-.5;let ci=Math.floor(fu),cj=Math.floor(fv);const ax=fu-ci,ay=fv-cj;
    ci=(ci+GW)%GW;const ci2=(ci+1)%GW;if(cj<0)cj=0;if(cj>=GH)cj=GH-1;const cj2=cj+1>=GH?GH-1:cj+1;
    const k00=cj*GW+ci,k10=cj*GW+ci2,k01=cj2*GW+ci,k11=cj2*GW+ci2;
    if(inf[k00]|inf[k10]|inf[k01]|inf[k11]|ctr[k00]|ctr[k10]|ctr[k01]|ctr[k11]){
     const w00=(1-ax)*(1-ay),w10=ax*(1-ay),w01=(1-ax)*ay,w11=ax*ay;
     const hn=(Math.imul(((u*3)|0)*2654435761^((v*3)|0)*40503,0x9e3779b1)>>>24)-128;
     const q=inf[k00]*w00+inf[k10]*w10+inf[k01]*w01+inf[k11]*w11+hn*.35;
     if(q>14){const f=q<70?.3+q/300:.22+q/255*.62;r+=(ic[0]-r)*f;g+=(ic[1]-g)*f;bl+=(ic[2]-bl)*f;if(q<34){r=r*.8+ic[0]*.2+40;g+=20;bl=bl*.8+ic[2]*.2+40}}
     const z=ctr[k00]*w00+ctr[k10]*w10+ctr[k01]*w01+ctr[k11]*w11+hn*.3;
     if(z>14){const f=Math.min(.6,z/255*.6+.08);r+=(cc[0]-r)*f;g+=(cc[1]-g)*f;bl+=(cc[2]-bl)*f}
    }
   }
   const ndl=a*L[0]+b*L[1]+c*L[2],lit=ndl>-.12?(ndl+.12)/1.12:0;
   let s=(.13+.95*lit)*(.76+.24*c);
   if(grain){const h=Math.imul(((u*4)|0)*73856093^((v*4)|0)*19349663,0x27d4eb2d);s*=.93+((h>>>24)&15)*.009;if(mag>7){const h2=Math.imul(((u*14)|0)*83492791^((v*14)|0)*2654435761,0x27d4eb2d);s*=.95+((h2>>>24)&15)*.0066}}
   r*=s;g*=s;bl*=s;
   if(kind===1||ice){const hd=a*Hv[0]+b*Hv[1]+c*Hv[2];if(hd>.955){const sp=((hd-.955)/.045)**2*(kind===1?75:40);r+=sp;g+=sp;bl+=sp}}
   if(r>255)r=255;if(g>255)g=255;if(bl>255)bl=255;
   buf[row+x]=0xff000000|(bl<<16)|(g<<8)|r;
  }
 }
 G.lctx.putImageData(G.img,0,0);G.dirty=false;G.layerQ=q;
}

/* ================= CITIES ================= */
const MOD={
 hq:{label:'Centro civico',icon:'🏛️',color:'#e8d9a0'},lab:{label:'Laboratori',icon:'🔬',color:'#bdeef0'},
 housing:{label:'Quartieri',icon:'🏠',color:'#d98f6a'},factory:{label:'Fabbriche',icon:'🏭',color:'#8aa0b4'},
 power:{label:'Centrali',icon:'⚡',color:'#d8dde0'},port:{label:'Spazioporti',icon:'🚀',color:'#8f9fd8'},
 biofilter:{label:'Biofiltri',icon:'🧫',color:'#6fe0a8'},farm:{label:'Fattorie',icon:'🌾',color:'#a8cf5a'},
 mine:{label:'Miniere',icon:'⛏️',color:'#b08a5e'},defense:{label:'Difese',icon:'🛡️',color:'#7f9a78'}
};
const MOD_ORDER=Object.keys(MOD);
const spiral=(()=>{const out=[[0,0]];let x=0,y=0,dx=1,dy=0,len=1;while(out.length<240){for(let k=0;k<2;k++){for(let s=0;s<len;s++){x+=dx;y+=dy;out.push([x,y])}[dx,dy]=[-dy,dx]}len++}return out})();
const syll1=['Nova','Ar','Vel','Kor','Ise','Tal','Mir','Dun','Sel','Ora','Bel','Cas','Eri','Lun','Pyr','Zan','Ves','Ul','Tor','Aqu'];
const syll2=['ia','on','ar','eth','ium','ova','ys','ana','ek','ora','ent','ide','ux','ae'];
const baseCache=new Map(),planCache=new Map();
/* Crescita organica: centro denso, strade a raggiera, quartieri lungo le strade, periferie e campi ai margini, niente edifici in acqua. */
const OUTER_MODS=new Set(['farm','mine']);
function cityLayout(list,ctx){
 const {seed,si,p,c,e1,e2}=ctx,K=(x,y)=>x+','+y,R=(x,y,k=0)=>rand(seed+k*977+(x+64)*7349+(y+64)*9157);
 const world=(x,y)=>nrm(add(add(c.v,e1,x*CITY_G),e2,y*CITY_G));
 const wetC=new Map(),wet=(x,y)=>{const k=K(x,y);if(!wetC.has(k))wetC.set(k,p.world?false:terrainAt(si,p,world(x,y)).kind!==0);return wetC.get(k)};
 const civil=list.filter(t=>t!=='defense').length,span=Math.ceil(Math.sqrt(civil)*1.15)+3;
 const roads=new Set(),paths=[],nArt=2+hash(seed+3)%3,base=R(0,0,5)*TAU;
 for(let a=0;a<nArt;a++){
  let ang=base+a*TAU/nArt+(R(a,1,9)-.5)*.9,px=0,py=0;const path=[[0,0]];
  for(let st=0;st<span+3;st++){ang+=(R(a,st,11)-.5)*.55;px+=Math.cos(ang);py+=Math.sin(ang);const x=Math.round(px),y=Math.round(py),l=path[path.length-1];
   if(x===l[0]&&y===l[1])continue;if(wet(x,y))break;
   if(x!==l[0]&&y!==l[1]){const mid=[x,l[1]];if(!wet(mid[0],mid[1])){path.push(mid);roads.add(K(mid[0],mid[1]))}}
   path.push([x,y]);roads.add(K(x,y))}
  if(path.length>2)paths.push(path);
 }
 roads.delete(K(0,0));
 const occ=new Map([[K(0,0),'hq']]),pos=new Array(list.length),decor=[];
 const nearRoad=(x,y)=>{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(roads.has(K(x+dx,y+dy)))return true;return false};
 const neigh=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].reduce((n,[dx,dy])=>n+(occ.has(K(x+dx,y+dy))?1:0),0);
 const frontier=()=>{const out=[],seen=new Set();for(const k of occ.keys()){const [x,y]=k.split(',').map(Number);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+dx,ny=y+dy,nk=K(nx,ny);if(seen.has(nk)||occ.has(nk)||roads.has(nk))continue;seen.add(nk);if(!wet(nx,ny))out.push([nx,ny])}}
  for(const k of roads){const [x,y]=k.split(',').map(Number);if(Math.hypot(x,y)>span+1)continue;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,nk=K(nx,ny);if(seen.has(nk)||occ.has(nk)||roads.has(nk))continue;seen.add(nk);if(!wet(nx,ny)&&neigh(nx,ny)+(nearRoad(nx,ny)?1:0)>0)out.push([nx,ny])}}
  return out};
 let n=0;
 list.forEach((type,i)=>{
  if(type==='hq'){pos[i]=[0,0];return}
  if(type==='defense')return;
  let cand=frontier();
  if(!cand.length){let k=0;while(occ.has(K(...spiral[k]))||roads.has(K(...spiral[k])))k++;cand=[spiral[k]]}
  const outer=OUTER_MODS.has(type);let best=null,bs=Infinity;
  const ds=[...occ.keys()].map(k=>Math.hypot(...k.split(',').map(Number))).sort((p,q)=>p-q),rEdge=ds[Math.floor(ds.length*.85)]||1;
  const nbSame=(x,y,t)=>[[1,0],[-1,0],[0,1],[0,-1]].reduce((m,[dx,dy])=>m+(occ.get(K(x+dx,y+dy))===t?1:0),0);
  for(const [x,y] of cand){const d=Math.hypot(x,y),road=nearRoad(x,y)?1:0,nb=neigh(x,y),noise=R(x,y,n);
   const sc=outer?Math.abs(d-(rEdge+1.6))*1.3-road*1.1-nbSame(x,y,type)*.7-nb*.2+noise*1.6:d*1.15-road*1.4-nb*.45+noise*1.9+Math.max(0,d-span*.7)*1.5;
   if(sc<bs){bs=sc;best=[x,y]}}
  if(!outer&&n>3&&R(best[0],best[1],77)<.1){occ.set(K(...best),'park');decor.push({type:'park',gx:best[0],gy:best[1]});cand=frontier();best=cand.length?cand.reduce((a,b)=>Math.hypot(...a)<=Math.hypot(...b)?a:b):best}
  occ.set(K(...best),type);pos[i]=best;n++;
 });
 const nd=list.filter(t=>t==='defense').length;
 if(nd){
  const built=[...occ.keys()].map(k=>k.split(',').map(Number)),a0=R(0,0,31)*TAU;let k=0;
  list.forEach((type,i)=>{if(type!=='defense')return;
   const a=a0+k*TAU/nd;k++;let rmax=1;for(const [x,y] of built){const da=Math.abs(((Math.atan2(y,x)-a)%TAU+TAU+PI)%TAU-PI);if(da<PI/Math.max(4,nd))rmax=Math.max(rmax,Math.hypot(x,y))}
   let placed=null;for(let extra=1.6;extra<6&&!placed;extra+=.7){for(const da of [0,.15,-.15,.3,-.3]){const x=Math.round(Math.cos(a+da)*(rmax+extra)),y=Math.round(Math.sin(a+da)*(rmax+extra));if(!occ.has(K(x,y))&&!roads.has(K(x,y))&&!wet(x,y)){placed=[x,y];break}}}
   if(!placed){let q=0;while(occ.has(K(...spiral[q]))||roads.has(K(...spiral[q])))q++;placed=spiral[q]}
   occ.set(K(...placed),'defense');pos[i]=placed});
 }
 const reach=Math.max(...[...occ.keys()].map(k=>Math.hypot(...k.split(',').map(Number))),1);
 return {pos,decor,roads:paths.map(pth=>{const out=[];for(const q of pth){if(Math.hypot(...q)>reach+2)break;out.push(q)}return out}).filter(p=>p.length>1)};
}
function cityBase(si,p){
 const key=si+':'+p.id+':'+p.type+(p.world||'');if(baseCache.has(key))return baseCache.get(key);
 const seed=worldSeed(si,p.id),cands=[];
 for(let k=0;k<520;k++){
  const lat=Math.asin(rand(seed+k*131+7)*2-1)*.86,lon=rand(seed+k*977+3)*TAU-PI,v=v3(lat,lon),t=terrainAt(si,p,v);
  if(t.kind&&!p.world)continue;
  const [e1,e2]=basis(v);let coastal=false;
  for(let q=0;q<6&&!coastal;q++){const a=q/6*TAU,w=nrm(add(add(v,e1,Math.cos(a)*.06),e2,Math.sin(a)*.06));if(terrainAt(si,p,w).kind===1)coastal=true}
  cands.push({v,lat,lon,coastal,score:rand(seed+k*53)+(coastal&&(p.type===0||p.type===2)?.45:0)-Math.abs(lat)*.5});
 }
 cands.sort((a,b)=>b.score-a.score);
 const out=[];
 for(const c of cands){if(out.length>=7)break;if(out.every(o=>ang(o.v,c.v)>.30)){
  const h=hash(seed+out.length*211);c.name=out.length===0?p.name+' '+['Prima','Capitale','Alta','Centrale'][h%4]:syll1[h%syll1.length]+syll2[(h>>>6)%syll2.length];
  c.weight=out.length===0?3:1+rand(seed+out.length*31)*.9;out.push(c)}}
 baseCache.set(key,out);return out;
}
function moduleCounts(si,pi,p,d,owned,col){
 const k=Math.max(0,p.population)/1000,civ=p.owner>=0?civs[p.owner]:null,inf=d.infra||{},sci=civ?.science??40,trade=civ?.trade??40;
 const c={
  housing:(p.population>0?Math.max(1,Math.round(k/2.6)):0)+(inf.housing||0)*2+(d.buildings||0),
  farm:(inf.farm||0)*2+(owned?0:Math.round(k/7*[1.2,.4,1.6,.3][p.type])),
  power:(inf.power||0)*2+(owned?0:Math.round(k/11)),
  factory:(inf.factory||0)*2+(col.industry||0)+(owned?0:Math.round(k/10*trade/50)),
  port:(inf.port||0)+(p.population>0?1:0)+(owned?0:Math.floor(k/22)),
  mine:(inf.mine||0)*2+(col.mine||0)+(owned?0:Math.round(k/13*[.6,1.6,.7,1.8][p.type])),
  lab:owned?0:Math.round(k/18*sci/50),
  defense:(col.defense||0)*2+(d.fort||0)*2+Object.values(d.defMods||{}).reduce((a,b)=>a+b,0)+(owned?0:Math.min(16,Math.round(planetaryGroundBase(p)/18))),
  biofilter:d.bioFilter||0
 };
 if(owned&&d.inherited)for(const t in d.inherited)if(c[t]!==undefined)c[t]+=d.inherited[t]||0;
 const total=Object.values(c).reduce((a,b)=>a+b,0);
 if(total>170)for(const t in c)c[t]=Math.round(c[t]*170/total);
 return c;
}
function cityLevel(n){return n<5?'Avamposto':n<10?'Villaggio':n<20?'Città':n<40?'Metropoli':'Megalopoli'}
function cityPlan(si,pi){
 const p=planetOf(si,pi),key=keyOf(si,pi),d=surfaceData(si,pi),owned=state.owned.includes(key),col=state.colonies?.[key]||{};
 const sig=[p.population,p.owner,owned,JSON.stringify(d.infra||{}),JSON.stringify(d.defMods||0),JSON.stringify(d.inherited||0),col.mine|0,col.industry|0,col.defense|0,d.fort|0,d.buildings|0,d.damage|0,d.bioFilter|0].join('|');
 const old=planCache.get(key);if(old&&old.sig===sig)return old;
 const seed=worldSeed(si,pi),n=p.population>0?clamp(1+Math.floor(p.population/9000),1,7):owned?1:0;
 const bases=cityBase(si,p).slice(0,n),counts=moduleCounts(si,pi,p,d,owned,col);
 const cities=bases.map((b,i)=>({...b,index:i,capital:i===0,mods:{hq:1}}));
 for(const [type,count] of Object.entries(counts)){
  if(!count||!cities.length)continue;
  let elig=cities;if(type==='port'&&(p.type===0||p.type===2)){const coast=cities.filter(c=>c.coastal);if(coast.length)elig=coast}
  const W=elig.reduce((a,c)=>a+c.weight,0),share=elig.map(c=>count*c.weight/W),give=share.map(Math.floor);
  let rest=count-give.reduce((a,b)=>a+b,0);
  share.map((s,i)=>[s-give[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(rest>0){give[i]++;rest--}});
  elig.forEach((c,i)=>{if(give[i])c.mods[type]=(c.mods[type]||0)+give[i]});
 }
 if(!owned&&p.population>0)for(const c of cities){const civil=Object.entries(c.mods).reduce((n,[k,v])=>n+(k==='defense'?0:v),0);c.mods.defense=Math.min(10,Math.max(c.mods.defense||0,1+Math.floor(civil/6)+(c.capital?2:0)))}
 const totalPop=Math.max(0,p.population),W=cities.reduce((a,c)=>a+c.weight,0)||1;
 const defPool=[];for(const [k,n] of Object.entries(d.defMods||{}))for(let q=0;q<n;q++)defPool.push(k);const off=hash(seed+404)%DEF_ORDER.length;for(let q=0;q<DEF_ORDER.length;q++)defPool.push(DEF_ORDER[(q+off)%DEF_ORDER.length]);let defIdx=0;
 for(const c of cities){
  const list=[];for(const t of MOD_ORDER)for(let q=0;q<(c.mods[t]||0)&&list.length<70;q++)list.push(t);
  const [e1,e2]=basis(c.v);
  const lay=cityLayout(list,{seed:seed+c.index*7919,si,p,c,e1,e2}),pos=lay.pos,wv=(x,y)=>nrm(add(add(c.v,e1,x*CITY_G),e2,y*CITY_G));
  c.roads=lay.roads.map(pth=>pth.map(([x,y])=>wv(x,y)));c.decor=lay.decor.map((d,k)=>({...d,h:hash(seed+k*313+c.index),v:wv(d.gx,d.gy)}));
  c.tiles=list.map((type,i)=>{const [gx,gy]=pos[i];return {type,gx,gy,def:type==='defense'?defPool[defIdx++%defPool.length]:null,h:hash(seed+i*131+c.index*17),v:nrm(add(add(c.v,e1,gx*CITY_G),e2,gy*CITY_G)),
   ruin:type!=='hq'&&hash(seed+i*97+c.index*13)%100<(d.damage||0)*.8}});
  c.radius=CITY_G*(Math.max(...c.tiles.map(t=>Math.hypot(t.gx,t.gy)),0)+1.2);
  c.level=cityLevel(c.tiles.length);c.pop=Math.round(totalPop*c.weight/W);
 }
 const mark=owned&&typeof planetMark==='function'?planetMark(si,p):null;
 const plan={sig,cities,counts,owned,color:rgbOf(owned?identityColor(mark?.color):p.owner>=0?civs[p.owner]?.color:'#c8c8c8')};
 planCache.set(key,plan);return plan;
}
const MOD_DESC={hq:'Governo, servizi e comando della città',lab:'Ricerca scientifica e difesa biologica',housing:'Abitazioni: case, palazzine o grattacieli secondo il livello della città',
 factory:'Produzione industriale',power:'Energia per fabbriche e miniere',port:'Traffico orbitale e commercio',biofilter:'Filtra gli organismi invasivi nei quartieri',
 farm:'Cibo per la popolazione',mine:'Estrazione di minerali',defense:'Mura e torrette: diventano postazioni nemiche negli assalti',ruin:'Edificio distrutto'};
const ROOFS=['#b85c40','#4a6fa5','#5a8a4a','#8a5a9a','#c08a3a','#6a7a8a'];
/* Edificio disegnato in vista obliqua su una griglia di 32 unità: nitido a qualsiasi zoom. */
function drawModule(c,tile,x,y,s,t,own,tier,detail){
 const L=x-s/2,T=y-s/2,u=s/32,h=tile.h;
 const R=(ux,uy,w,hh,col)=>{c.fillStyle=col;c.fillRect(Math.round(L+ux*u),Math.round(T+uy*u),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(hh*u)))};
 const C=(ux,uy,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(L+ux*u,T+uy*u,Math.max(.6,r*u),0,TAU);c.fill()};
 const box=(bx,by,w,d,hg,roof,wall,win)=>{
  R(bx+1,by+d,w,1.4,'rgba(0,0,0,.35)');R(bx,by-hg,w,d,roof);R(bx,by+d-hg,w,hg,wall);R(bx,by-hg,w,.8,'rgba(255,255,255,.25)');
  if(win&&detail>1&&hg>=4)for(let wy=by+d-hg+1.6;wy<by+d-1.8;wy+=3)for(let wx=bx+1.2;wx<bx+w-1.6;wx+=2.6){const lit=hash(h+Math.round(wx*7+wy*13))%10;R(wx,wy,1.3,1.5,lit>3?'#ffe9a0':'#2a3848')}
 };
 const smoke=(sx0,sy0)=>{for(let k=0;k<4;k++){const ph=(t*.45+k/4+(h%7)/7)%1;C(sx0+ph*5,sy0-ph*12,1.2+ph*3.2,'rgba(215,215,215,'+(.55*(1-ph)).toFixed(2)+')')}};
 const type=tile.ruin||tile._down?'ruin':tile.type;
 const lots={hq:'#cfc6a6',housing:tier>=3?'#59616b':'#6f8a55',factory:'#4b525c',power:'#5b636b',port:'#283044',farm:'#6d8a3a',mine:'#6b5236',lab:'#3e5262',defense:'#3f4d3e',biofilter:'#1f3a33',ruin:'#2b2727'};
 if(curWorld==='ocean'){
  R(0,0,32,32,'rgba(10,38,70,.55)');R(-1,-1,34,34,'rgba(120,200,235,.10)');R(.5,.5,31,31,'#5f6a76');R(1.5,1.5,29,29,lots[type]);
  for(const [bx,by] of [[1,1],[31,1],[1,31],[31,31]]){C(bx,by,1.5,'#e8892f');C(bx,by,.7,'#fff0c0')}
  const wv=(Math.sin(t*2+h)*.5+.5);R(-1,32.5,34,.9,'rgba(255,255,255,'+(.15+wv*.2).toFixed(2)+')');
 }else if(curWorld==='gas'){
  R(1,2,30,30,'rgba(40,40,60,.25)');R(0,0,32,32,'#7a8290');R(1.5,1.5,29,29,lots[type]);
  const bob=Math.sin(t*1.5+h)*.6;
  for(const [bx,by] of [[3,3],[29,3]]){c.strokeStyle='#cfd6de';c.lineWidth=Math.max(.5,.5*u);c.beginPath();c.moveTo(L+bx*u,T+by*u);c.lineTo(L+(bx<16?-2:34)*u,T+(-6+bob)*u);c.stroke();
   C(bx<16?-2:34,-9+bob,5,'#d96a4a');C(bx<16?-3.4:32.6,-10.5+bob,1.6,'rgba(255,255,255,.35)')}
 }else{R(0,0,32,32,'#30353c');R(1.5,1.5,29,29,lots[type])}
 if(detail<2){box(6,10,20,16,type==='farm'?2:type==='housing'?4+tier*2:6,MOD[type]?.color||'#555','#3a3f47',false);return}
 switch(type){
 case 'hq':{
  for(const [tx,ty] of [[4,4],[28,4],[4,28],[28,28]])C(tx,ty,2.4,'#3f7a3a');
  R(8,24,16,4,'#b8ae8e');const hg=10+tier*4;box(9,11,14,13,hg,'#ece6d4','#a8b2c0',true);
  C(16,17-hg,4.2,'#ffd36b');C(15,16-hg,1.6,'#fff4c8');R(23,5-hg,.7,9,'#dddddd');R(23.7,5-hg,4.5,2.8,own);break}
 case 'housing':{
  if(tier<=1){[[2.5,4],[17.5,4],[2.5,18],[17.5,18]].forEach(([hx,hy],i)=>{const roof=ROOFS[(h+i)%6];box(hx,hy+3,11,8,4,roof,'#eadfc4',false);R(hx,hy+2.4,11,.9,'#ffffff40');R(hx+4.6,hy+8.2,1.8,2.8,'#5a3a2a');R(hx+1.6,hy+8.4,2,1.6,'#ffe7a0');R(hx+7.4,hy+8.4,2,1.6,'#ffe7a0')});C(16,16,1.8,'#3f7a3a')}
  else if(tier===2){box(3,8,12,18,9+h%3,'#c9b9a0','#9a8a78',true);box(17,6,12,20,11+h%4,ROOFS[h%6],'#a89884',true)}
  else{box(3,11,11,10,22+h%8,'#9fbcd0','#5a7088',true);box(17,6,11,12,30+h%12,'#b0c8d8','#60788f',true);if(Math.floor(t*2+h)%2)R(22,6-30-h%12,1,1,'#ff5a5a')}
  break}
 case 'factory':{
  box(3,12,20,14,7,'#8aa0b4','#5d6d7c',false);for(let i=0;i<5;i++)R(3.6+i*4,5,1.5,14,'#c3d2de');
  box(25,9,4,4,16,'#8a8a90','#66666c',false);R(25,13-10,4,1.2,'#c8503a');box(25,19,4,4,11,'#8a8a90','#66666c',false);
  smoke(27,-8);smoke(27,7);R(5,28,4,2,'#a8763a');R(10,28,4,2,'#7a8aa0');break}
 case 'power':{
  c.fillStyle='#cfd6da';c.beginPath();c.moveTo(L+5*u,T+28*u);c.lineTo(L+21*u,T+28*u);c.lineTo(L+18.5*u,T+9*u);c.lineTo(L+7.5*u,T+9*u);c.closePath();c.fill();
  c.fillStyle='#a9b3b8';c.beginPath();c.moveTo(L+13*u,T+28*u);c.lineTo(L+21*u,T+28*u);c.lineTo(L+18.5*u,T+9*u);c.lineTo(L+13*u,T+9*u);c.closePath();c.fill();
  c.fillStyle='#3a4248';c.beginPath();c.ellipse(L+13*u,T+9*u,5.6*u,1.6*u,0,0,TAU);c.fill();
  for(let k=0;k<4;k++){const ph=(t*.35+k/4)%1;C(13+ph*3,7-ph*12,2+ph*4,'rgba(240,244,248,'+(.7*(1-ph)).toFixed(2)+')')}
  box(23,19,6,6,5,'#7a858c','#5a656c',false);R(25,15,1,4,'#ffd84a');R(26,17,1,3,'#ffd84a');break}
 case 'port':{
  C(14,17,11,'#8f9fd8');C(14,17,9,'#465276');R(10.5,12,1.6,10,'#eef3ff');R(16,12,1.6,10,'#eef3ff');R(10.5,16.2,7,1.6,'#eef3ff');
  const blink=Math.floor(t*2+h)%2;for(const a of [0,1,2,3]){const an=a*PI/2+PI/4;C(14+Math.cos(an)*10,17+Math.sin(an)*10,.9,blink?'#9cf5e7':'#2f6a64')}
  if(h%3){c.fillStyle='#d8e0ea';c.beginPath();c.moveTo(L+14*u,T+10*u);c.lineTo(L+18.5*u,T+21*u);c.lineTo(L+9.5*u,T+21*u);c.closePath();c.fill();R(13,14,2,3,'#5fc9f0')}
  box(26,5,4,4,12,'#b8c4d8','#7a88a0',true);R(27.4,-8,1.2,1.2,blink?'#ff5a5a':'#5a2a2a');break}
 case 'farm':{
  const crop=st=>['#8fbf4a','#c9cf5a','#7aa83a','#d8b85a'][st%4];
  for(let i=0;i<8;i++)R(1.5,1.5+i*3.6,29,3,crop(i+(h%2)));for(let i=0;i<8;i++)R(1.5,3.9+i*3.6,29,.6,'#5a6a2a');
  box(21,21,8,6,5,'#c4503a','#8a352a',false);R(23.5,23,3,4,'#f0e0d0');R(17,8,3.6,11,'#cfcfc6');C(18.8,8,1.9,'#e8e8e0');break}
 case 'mine':{
  R(4,6,18,18,'#8a6a44');R(7,9,12,12,'#5a4128');R(10,12,6,6,'#2e2014');R(4,6,18,1,'#b08a5e');R(7,9,12,1,'#7a5a3a');
  c.strokeStyle='#d0b070';c.lineWidth=Math.max(1,u*.9);c.beginPath();c.moveTo(L+24*u,T+28*u);c.lineTo(L+27*u,T+8*u);c.lineTo(L+30*u,T+28*u);c.stroke();
  c.beginPath();c.arc(L+27*u,T+8*u,2.6*u,0,TAU);c.stroke();R(1.5,28,29,.9,'#8a7a6a');R(4+((t*6+h)%18),26.4,3,2,'#a8763a');break}
 case 'lab':{
  box(21,20,9,7,4,'#d8e0e6','#a0aab4',true);C(13,17,9.5,'#4fe6ff');C(13,17,8.5,'#bdeef0');C(10,14,3,'#ffffff');R(4.5,17,17,.8,'#8fb8c8');
  R(26,8,.9,11,'#8a98a8');c.fillStyle='#e0e8ee';c.beginPath();c.ellipse(L+26.4*u,T+8*u,3.4*u,1.7*u,-.5,0,TAU);c.fill();break}
 case 'defense':{
  const an=tile.aim??(t*.4+h),dk=tile.def||'turret';
  if(dk==='turret'){box(0,13,32,7,6,'#a8b4a2','#76836f',false);for(let i=0;i<8;i++)R(i*4+.5,5.8,2,1.4,'#c8d4c2');
   C(16,10,5,'#4d5f47');C(16,10,3.2,'#7f9a78');c.strokeStyle='#1e251c';c.lineWidth=Math.max(1,u*1.8);c.beginPath();c.moveTo(L+16*u,T+10*u);c.lineTo(L+(16+Math.cos(an)*9)*u,T+(10+Math.sin(an)*6)*u);c.stroke()}
  else if(dk==='missile'){R(4,18,24,9,'#5b6656');box(6,14,20,9,4,'#6f7d6b','#4f5a4b',false);
   for(let i=0;i<3;i++){const mx=9+i*5.5;R(mx,3,3,8,'#eef0ea');R(mx,2,3,1.6,'#d84a3a');R(mx,11,3,1,'#9aa49a')}
   if(tile.flash&&t-tile.flash<.3)C(16,1,3,'#ffd080')}
  else if(dk==='bunker'){C(16,19,11,'#8c8a7c');C(16,17,9.5,'#a8a696');R(8,17,16,2.2,'#1a1c18');for(let i=0;i<6;i++)C(5+i*4.4,27.5,2,'#b8a878');
   c.strokeStyle='#1a1c18';c.lineWidth=Math.max(1,u*1.4);c.beginPath();c.moveTo(L+16*u,T+18*u);c.lineTo(L+(16+Math.cos(an)*6)*u,T+(18+Math.sin(an)*3)*u);c.stroke()}
  else{R(6,20,20,8,'#3f4d55');box(13,14,6,6,12,'#9ab0bc','#5f7480',false);const g=.6+Math.sin(t*4+h)*.25;C(16,1,4.5,'rgba(120,230,255,'+g.toFixed(2)+')');C(16,1,2.2,'#e8fbff')}
  R(1,0,.7,7,'#dddddd');R(1.7,0,4,2.6,own);break}
 case 'biofilter':{
  C(16,17,12,'rgba(80,200,150,.55)');C(16,17,10.5,'rgba(111,224,168,.75)');for(let i=0;i<7;i++){const ph=(t*.3+i/7)%1;C(9+i*2.3,26-ph*16,.9,'rgba(220,255,235,'+(1-ph).toFixed(2)+')')}C(12,12,2.4,'#e8fff2');break}
 default:{
  for(let i=0;i<10;i++)R(3+hash(h+i)%24,5+hash(h+i*7)%22,2+hash(h+i*3)%4,1.5+hash(h+i*5)%3,['#4a4444','#5c5250','#1d1a1a','#6b4a3a'][i%4]);
  box(4,14,6,6,4,'#5a5250','#3a3432',false);box(20,8,5,10,7,'#5a5250','#3a3432',false);
  if(h%3===0){C(15,18,2+Math.sin(t*9)*.6,'#ff8a2a');C(15,18,1,'#ffe08a')}smoke(15,14);
 }}
 if(tile.inf>50){c.fillStyle='rgba(176,76,255,'+Math.min(.45,tile.inf/500).toFixed(2)+')';c.fillRect(Math.round(L),Math.round(T),Math.ceil(s),Math.ceil(s))}
}
function markSiegeTiles(plan,d){
 for(const city of plan.cities)for(const t of city.tiles){t._down=false;t.aim=null}
 const phase=surfaceBattle||surfaceAftermath,S=phase?.siege||(surfaceBattlefieldReady()?siegePreview(d)?.siege:null);
 if(S){const city=plan.cities[S.city];if(city)S.tiles.forEach((st,i)=>{const t=city.tiles[i];if(!t)return;t._down=st.type==='defense'&&st.hp<=0;t.aim=st.aim;t.flash=st.next&&st.def==='missile'?st.next-DEF_TYPES.missile.reload:0})}
 else if(d.assault?.siegeCity!=null){const city=plan.cities[d.assault.siegeCity];if(city)for(const i of d.assault.downTiles||[])if(city.tiles[i])city.tiles[i]._down=true}
}
let curWorld=null;
function roadPath(c,pth){
 const pts=pth.map(proj);c.beginPath();let pen=false;
 for(let i=0;i<pts.length;i++){const q=pts[i];if(q.c<.05){if(pen)c.stroke(),c.beginPath();pen=false;continue}
  if(!pen){c.moveTo(q.x,q.y);pen=true;continue}
  const nx=pts[i+1];if(nx&&nx.c>=.05){const mx=(q.x+nx.x)/2,my=(q.y+nx.y)/2;c.quadraticCurveTo(q.x,q.y,mx,my)}else c.lineTo(q.x,q.y)}
 c.stroke();
}
function drawWorldTraffic(c,city,pc,s,rad){
 const [e1,e2]=basis(city.v),t=G.time,n=curWorld==='ocean'?3:2;
 for(let k=0;k<n;k++){
  const sd=hash(city.index*31+k*7),a=(t*(.05+(sd%5)*.012)*(sd%2?1:-1))+sd%628/100,rr=(.07+(sd%40)/1000+k*.025)*(rad/(G.R*.05||1)>0?1:1);
  const w=nrm(add(add(city.v,e1,Math.cos(a)*rr*1.1),e2,Math.sin(a)*rr*1.1)),q=proj(w);if(q.c<.1)continue;
  const sz=Math.max(F(2.5),s*.9),dir=a+(sd%2?PI/2:-PI/2),dx=Math.cos(dir),dy=Math.sin(dir);
  c.save();c.translate(q.x,q.y);c.rotate(Math.atan2(dy,dx));
  if(curWorld==='ocean'){
   c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(-sz*2.4,-sz*.25);c.lineTo(-sz*.8,0);c.lineTo(-sz*2.4,sz*.25);c.fill();
   c.fillStyle='#3a4552';c.beginPath();c.moveTo(sz,0);c.lineTo(sz*.5,sz*.38);c.lineTo(-sz*.9,sz*.38);c.lineTo(-sz*.9,-sz*.38);c.lineTo(sz*.5,-sz*.38);c.closePath();c.fill();
   c.fillStyle='#e8e2d0';c.fillRect(-sz*.3,-sz*.22,sz*.5,sz*.44);
  }else{
   c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(sz*.3,sz*.9,sz*.9,sz*.3,0,0,TAU);c.fill();
   c.fillStyle='#c9d1da';c.beginPath();c.ellipse(0,0,sz*1.05,sz*.42,0,0,TAU);c.fill();
   c.fillStyle='#8a5a4a';c.fillRect(-sz*.3,sz*.3,sz*.6,sz*.25);
   c.fillStyle='#e0b24a';c.fillRect(sz*.7,-sz*.1,sz*.25,sz*.2);
  }
  c.restore();
 }
}
let curYard=null;
const _dmBase=drawModule;
drawModule=function(c,tile,x,yy,sz,t,own,tier,detail){
 _dmBase.apply(this,arguments);
 if(!curYard||tile.type!=='factory'||tile.ruin||tile._down||detail<2)return;
 const L=x-sz/2,T=yy-sz/2,u=sz/32,col=curYard==='own'?'#7fe9ff':'#ffc46b';
 c.fillStyle='#10151c';c.fillRect(Math.round(L+9*u),Math.round(T+23*u),Math.round(14*u),Math.round(7*u));
 c.fillStyle=col;for(let k=0;k<4;k++)c.fillRect(Math.round(L+(10+k*3.4)*u),Math.round(T+24*u),Math.max(1,Math.round(u*1.4)),Math.round(5*u));
 const on=Math.floor(t*2)%2===0;c.fillStyle=on?col:'#2a3340';c.fillRect(Math.round(L+27*u),Math.round(T+3*u),Math.max(1,Math.round(2.4*u)),Math.max(1,Math.round(2.4*u)));
 if(curYard==='own')window.__yardPos={x,y:T,s:sz,at:performance.now()};
 // gru a portale con carrello e gancio, fumo dal camino, nave in costruzione sulla rampa
 const mast=col,sw=Math.sin(t*.7+tile.h%7)*5;
 c.fillStyle='#39434f';c.fillRect(Math.round(L+4*u),Math.round(T+4*u),Math.max(1,Math.round(1.6*u)),Math.round(20*u));
 c.fillRect(Math.round(L+3*u),Math.round(T+4*u),Math.round(22*u),Math.max(1,Math.round(1.4*u)));
 const tx=L+(10+sw+5)*u;c.fillStyle='#d9a441';c.fillRect(Math.round(tx),Math.round(T+4.5*u),Math.max(1,Math.round(2.6*u)),Math.max(1,Math.round(2*u)));
 c.strokeStyle='#aab4c2';c.lineWidth=Math.max(1,.5*u);c.beginPath();c.moveTo(tx+u,T+6.5*u);c.lineTo(tx+u,T+(12+Math.sin(t*1.3)*2)*u);c.stroke();
 c.fillStyle=mast;c.fillRect(Math.round(tx),Math.round(T+(12+Math.sin(t*1.3)*2)*u),Math.max(1,Math.round(2*u)),Math.max(1,Math.round(1.4*u)));
 for(let k=0;k<3;k++){const ph=(t*.5+k/3+(tile.h%5)/5)%1;c.fillStyle='rgba(205,208,214,'+(.45*(1-ph)).toFixed(2)+')';c.beginPath();c.arc(L+(28+ph*3)*u,T+(8-ph*9)*u,(1.1+ph*2.4)*u,0,TAU);c.fill()}
 if(curYard==='own'){
  const y=state.yards?.[G.si+':'+G.pi],o=y?.order,pr=o&&o.running?Math.min(1,(o.prog||0)):(o?0:((t*.08)%1));
  c.fillStyle='#20262f';c.fillRect(Math.round(L+9*u),Math.round(T+14*u),Math.round(14*u),Math.round(8*u));
  const w=Math.max(1,Math.round(12*u*Math.max(.12,pr)));c.fillStyle=y?.paint||'#5fa8ff';c.fillRect(Math.round(L+10*u),Math.round(T+16*u),w,Math.max(1,Math.round(4*u)));
  c.fillStyle='#e8eef5';c.fillRect(Math.round(L+10*u),Math.round(T+15.4*u),Math.round(12*u),Math.max(1,Math.round(.5*u)));
  if(Math.floor(t*6)%2===0){c.fillStyle='#fff3a0';c.fillRect(Math.round(L+10*u+w),Math.round(T+17*u),Math.max(1,Math.round(1.5*u)),Math.max(1,Math.round(1.5*u)))}
 }
};
function drawCities(plan,rt){
 curYard=window.yardKind?window.yardKind(G.si,G.pi):null;
 curWorld=(systems[G.si]?.planets[G.pi]||{}).world||null;
 const s=G.R*CITY_G,cssS=s/G.px,c=sx,W=surfaceCanvas.width,H=surfaceCanvas.height;
 if(cssS>.5&&plan.cities.length>1){
  c.save();c.strokeStyle='rgba(235,215,160,.42)';c.lineWidth=F(1);c.setLineDash([F(2),F(3)]);
  const cap=plan.cities[0];
  for(const city of plan.cities.slice(1)){
   c.beginPath();let pen=false;const th=ang(cap.v,city.v);
   for(let k=0;k<=24;k++){const tt=k/24,w=nrm(add(scl(cap.v,Math.sin((1-tt)*th)),city.v,Math.sin(tt*th)));const q=proj(w);
    if(q.c<.03){pen=false;continue}if(!pen){c.moveTo(q.x,q.y);pen=true}else c.lineTo(q.x,q.y)}
   c.stroke();
  }
  c.restore();
 }
 const owner=plan.color,ownCss=rgba(owner,1);
 for(const city of plan.cities){
  const pc=proj(city.v);if(pc.c<.02)continue;
  const rad=city.radius*G.R;
  if(pc.x<-rad-s*3||pc.x>W+rad+s*3||pc.y<-rad-s*3||pc.y>H+rad+s*3)continue;
  const tier=city.tiles.length<10?1:city.tiles.length<20?1:city.tiles.length<40?2:3;
  if(cssS>=2&&city.roads){c.lineCap='round';c.lineJoin='round';
   const rw=curWorld==='ocean'?[[s*.30,'#1b3f66'],[s*.20,'#7b8794']]:curWorld==='gas'?[[s*.10,'#e8edf2'],[s*.05,'#8d99a8']]:[[s*.34,'#2d3137'],[s*.26,'#4a5058']];
   for(const w of rw){c.strokeStyle=w[1];c.lineWidth=Math.max(1,w[0]);for(const pth of city.roads)roadPath(c,pth)}
   if(cssS>=10){c.strokeStyle='#d8cf8a';c.lineWidth=Math.max(1,s*.025);c.setLineDash([s*.12,s*.12]);for(const pth of city.roads)roadPath(c,pth);c.setLineDash([])}
   c.lineCap='butt';}
  if(cssS>=4)for(const dc of city.decor||[]){const q=proj(dc.v);if(q.c<.08)continue;const ss=s*(.75+.25*q.c);c.fillStyle='#4f7a3c';c.fillRect(Math.round(q.x-ss*.45),Math.round(q.y-ss*.45),Math.round(ss*.9),Math.round(ss*.9));
   if(cssS>=8)for(let k=0;k<5;k++){const tx=q.x+((hash(dc.h+k)%100)/100-.5)*ss*.7,ty=q.y+((hash(dc.h+k*7)%100)/100-.5)*ss*.7;c.fillStyle='#2f5a2a';c.beginPath();c.arc(tx,ty,ss*.11,0,TAU);c.fill();c.fillStyle='#6fa055';c.beginPath();c.arc(tx-ss*.03,ty-ss*.03,ss*.06,0,TAU);c.fill()}}
  if(cssS<1.6){
   const r=Math.max(F(1.6),Math.sqrt(city.tiles.length)*s*.75+F(1));
   c.fillStyle=rgba(owner,.28);c.beginPath();c.arc(pc.x,pc.y,r+F(2),0,TAU);c.fill();
   c.fillStyle=rgba(owner,.95);c.fillRect(Math.round(pc.x-r/2),Math.round(pc.y-r/2),Math.max(F(2),Math.round(r)),Math.max(F(2),Math.round(r)));
   c.fillStyle='#fff6d0';c.fillRect(Math.round(pc.x),Math.round(pc.y),F(1),F(1));
  }else if(cssS<3.2){
   const size=Math.max(1,Math.round(s*.9));
   for(const tile of city.tiles){const q=proj(tile.v);if(q.c<.06)continue;c.fillStyle=tile.ruin?'#3a3434':MOD[tile.type].color;c.fillRect(Math.round(q.x-size/2),Math.round(q.y-size/2),size,size)}
  }else{
   const detail=cssS>=13?2:1,list=[];
   for(const tile of city.tiles){const q=proj(tile.v);if(q.c<.08)continue;if(rt){const {i,j}=cellOf(tile.v);tile.inf=rt.inf[j*GW+i]}else tile.inf=0;list.push([q,tile])}
   list.sort((a,b)=>a[0].y-b[0].y);
   for(const [q,tile] of list){if(q.x<-s*2||q.x>W+s*2||q.y<-s*3||q.y>H+s*2)continue;drawModule(c,tile,q.x,q.y,s*(.75+.25*q.c),G.time,ownCss,tile.type==='housing'?Math.max(1,tier-Math.floor(Math.hypot(tile.gx,tile.gy)/3)):tier,detail)}
  }
  if(curWorld&&cssS>=1.6)drawWorldTraffic(c,city,pc,s,rad)
  if(cssS>=1.6){c.strokeStyle=rgba(owner,G.selCity===city.index?.95:.5);c.lineWidth=F(G.selCity===city.index?2:1);c.beginPath();c.arc(pc.x,pc.y,rad+F(3),0,TAU);c.stroke()}
  if((cssS>=.9||city.capital||G.selCity===city.index)&&!((surfaceBattle||surfaceAftermath)?.siege?.city===city.index&&cssS>=1.6)){
   c.font=F(9)+'px monospace';c.textAlign='center';const label=(city.capital?'★ ':'')+city.name+(cssS>=2.5?' · '+city.level:'');
   const ly=Math.round(pc.y-Math.max(F(6),rad)-F(cssS>=6?16:5)),w=c.measureText(label).width+F(6);
   c.fillStyle='#0b1622d0';c.fillRect(Math.round(pc.x-w/2),ly-F(9),Math.round(w),F(12));
   c.fillStyle=G.selCity===city.index?'#ffe3a0':'#e7f1ee';c.fillText(label,Math.round(pc.x),ly);
  }
 }
}
function hitTile(x,y){
 const s=G.R*CITY_G;if(s/G.px<8)return null;const plan=cityPlan(G.si,G.pi);let best=null,bd=s*.6;
 for(const city of plan.cities)for(const tile of city.tiles){const q=proj(tile.v);if(q.c<.08)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;best={tile,city}}}
 return best;
}
function hitCity(x,y){
 const plan=cityPlan(G.si,G.pi);let best=-1,bd=1e9;
 for(const city of plan.cities){const q=proj(city.v);if(q.c<.05)continue;const r=Math.max(F(13),city.radius*G.R+F(4)),dd=Math.hypot(q.x-x,q.y-y);if(dd<r&&dd<bd){bd=dd;best=city.index}}
 return best;
}


/* ================= LANDING + BATTLEFIELD FRAME ================= */
function nearestCity(plan,v){let best=0,bd=9;plan.cities.forEach((c,i)=>{const a=ang(c.v,v);if(a<bd){bd=a;best=i}});return best}
function landingInfo(si,pi,d){
 const L=d.landing;if(!L)return null;const p=planetOf(si,pi),plan=cityPlan(si,pi);if(!plan.cities.length)return null;
 const v=v3(L.lat,L.lon),city=plan.cities[clamp(L.city??nearestCity(plan,v),0,plan.cities.length-1)],t=terrainAt(si,p,v),dist=ang(v,city.v);
 return {v,city,dist,terrain:t.name||'Terreno',benefit:t.benefit,
  approach:dist<5*DEG?'close':dist>11*DEG?'far':'normal'};
}
window.__autoLanding=(si,pi)=>{try{const d=surfaceData(si,pi);if(d.landing)return true;const plan=cityPlan(si,pi);if(!plan.cities.length)return false;let ci=plan.cities.findIndex(c=>c.capital);if(ci<0)ci=0;d.landing={city:ci,lat:0,lon:0};if(!suggestLanding(si,pi,d)){delete d.landing;return false}previewCache=null;return true}catch(e){return false}};
const approachText={close:'Sbarco a ridosso: attacco di sorpresa, ma subito sotto il tiro delle postazioni',
 normal:'Distanza equilibrata dalle difese',far:'Sbarco sicuro: nessun fuoco iniziale, ma i difensori si trincerano (+15%)'};
const benefitText={advance:'favorisce l’avanzata',flank:'favorisce l’aggiramento',cover:'favorisce la copertura',bombard:'favorisce il bombardamento'};
function suggestLanding(si,pi,d){
 const p=planetOf(si,pi),plan=cityPlan(si,pi);if(!plan.cities.length)return false;
 const ci=d.landing?.city??0,C=plan.cities[ci].v,[e1,e2]=basis(C);let best=null;
 for(let k=0;k<32;k++){const a=k/32*TAU,dist=(8+(k%3)*1.5)*DEG,w=nrm(add(add(C,e1,Math.cos(a)*Math.tan(dist)),e2,Math.sin(a)*Math.tan(dist))),t=terrainAt(si,p,w);
  if(t.kind)continue;const score=(t.benefit==='cover'?1:0)+rand(k*17+state.day)*.5;if(!best||score>best.score)best={w,score}}
 if(!best)return false;const ll=latlon(best.w);d.landing={lat:ll.lat,lon:ll.lon,city:ci};return true;
}

function virtualModules(si,pi){const p=planetOf(si,pi),d=surfaceData(si,pi);if(!p||state.owned.includes(keyOf(si,pi)))return null;return moduleCounts(si,pi,p,{...d,infra:{},inherited:null,bioFilter:0},false,{})}
function inheritModules(si,pi,pre){
 const d=surfaceData(si,pi);if(!pre||d.inherited)return;
 d.inherited={farm:pre.farm,power:pre.power,factory:pre.factory,port:Math.max(0,pre.port-1),mine:pre.mine,lab:pre.lab,defense:Math.floor(pre.defense*.3)};
}
if(typeof buyPlanet==='function'){const _buy=buyPlanet;buyPlanet=function(p){const si=state.system,pre=virtualModules(si,p.id);_buy(p);if(state.owned.includes(keyOf(si,p.id)))inheritModules(si,p.id,pre)}}

/* ================= ARTILLERY ================= */
const cannonTypes=[
 {id:'mortar',name:'Mortai leggeri',icon:'💣',price:160,power:9,slots:1,range:.42,dmg:7,splash:.04,reload:2.4,hp:26,tech:0,upkeep:1},
 {id:'field',name:'Cannoni campali',icon:'🎯',price:340,power:20,slots:2,range:.56,dmg:13,splash:.05,reload:3.1,hp:40,tech:0,upkeep:2},
 {id:'plasma',name:'Cannoni al plasma',icon:'🔆',price:720,power:40,slots:3,range:.68,dmg:24,splash:.06,reload:3.8,hp:50,tech:2,upkeep:3}
];
function cannonInit(){state.cannons??={};for(const t of cannonTypes)state.cannons[t.id]??=0;return state.cannons}
function cannonSlots(){const c=cannonInit();return cannonTypes.reduce((a,t)=>a+c[t.id]*t.slots,0)}
function cannonPower(){const c=cannonInit();return cannonTypes.reduce((a,t)=>a+c[t.id]*t.power,0)*(1+(state.groundTech||0)*.16)}
function transportFree(){groundInit();const transport=state.ships.reduce((a,s)=>a+shipTroopCapacity(s),0);
 return transport-state.army.reduce((a,b)=>a+b,0)-(typeof expeditionReservedTroops==='function'?expeditionReservedTroops():0)-cannonSlots()}
function buyCannon(id,n=1){
 const t=cannonTypes.find(c=>c.id===id),c=cannonInit();if(!t)return;
 if((state.groundTech||0)<t.tech){toast('Serve tecnologia terrestre Lv. '+t.tech);return}
 const room=Math.floor(transportFree()/t.slots),count=Math.min(n,room,Math.floor(state.credits/t.price));
 if(room<=0){toast('Posti truppa esauriti: servono '+t.slots+' posti per pezzo');return}
 if(count<=0){toast('Crediti insufficienti');return}
 state.credits-=t.price*count;c[id]+=count;log('💥 Acquistati '+count+' '+t.name);save(0,false);updateUI();toast(t.name+' +'+count);armyMenu();
}
/* ================= ASSEDIO: marcia sulla città e difese modulari ================= */
const DEF_TYPES={
 turret:{name:'Torretta',icon:'🔫',hp:110,range:7,dmg:8,splash:.75,reload:2.2,cost:260,desc:'Cannone rotante a media gittata'},
 missile:{name:'Batteria missilistica',icon:'🚀',hp:80,range:12,dmg:13,splash:1.2,reload:4.4,cost:340,desc:'Missili a lunga gittata, colpiscono ad area'},
 bunker:{name:'Bunker',icon:'🧱',hp:190,range:4.2,dmg:3.4,splash:.5,reload:.75,cost:220,desc:'Mitragliatrici a corto raggio, molto resistente'},
 shield:{name:'Generatore di scudi',icon:'🔰',hp:95,range:0,radius:5.5,cost:380,desc:'Riduce i danni a difensori ed edifici vicini'}
};
const DEF_ORDER=['turret','bunker','missile','turret','shield','missile','bunker'];
const KIT_R=16,KIT_V=18,ART_R=22;
Object.assign(groundOrders.advance,{detail:'Marcia sulla città'});Object.assign(groundOrders.flank,{detail:'Attacco da due lati'});
Object.assign(groundOrders.cover,{detail:'Avanza al riparo'});Object.assign(groundOrders.bombard,{detail:'Colpisci da lontano'});
function siegeWorld(S,x,y){return nrm(add(add(S.C,S.e1,x*CITY_G),S.e2,y*CITY_G))}
function siegeSetup(b,d){
 const info=landingInfo(b.si,b.pi,d);if(!info)return null;
 const city=info.city,C=city.v,[e1,e2]=basis(C),lx=dot(info.v,e1),ly=dot(info.v,e2),ll=Math.hypot(lx,ly)||1,ux=lx/ll,uy=ly/ll;
 const distT=info.dist/CITY_G,cityR=city.radius/CITY_G,start=clamp(distT,cityR+7,cityR+22);
 const S={city:city.index,C,e1,e2,ux,uy,px:-uy,py:ux,start,cityR,distT,info,focus:null,shells:[],fx:[],
  tiles:city.tiles.map((t,i)=>{const def=t.type==='defense'?DEF_TYPES[t.def]:null;return {i,t,x:t.gx,y:t.gy,type:t.type,def:t.def,cap:0,hp:def?def.hp:0,maxHp:def?def.hp:0,next:1+rand(b.seed+i*17)*2,aim:null}})};
 const as=d.assault;
 if(as&&as.siegeCity===city.index){for(const i of as.capTiles||[])if(S.tiles[i])S.tiles[i].cap=100;for(const i of as.downTiles||[])if(S.tiles[i])S.tiles[i].hp=0}
 for(const t of S.tiles)if(t.t.ruin&&t.type==='defense')t.hp=0;
 const place=(sq,x,y)=>{sq.x=x;sq.y=y;sq.post=[x,y];for(const u of sq.units){u.ox=u.dx*22;u.oy=u.dy*22;u.x=u.previousX=x+u.ox;u.y=u.previousY=y+u.oy}};
 b.friendly.squads.forEach((sq,i)=>{const row=Math.floor(i/6),col=i%6-2.5,r=start+row*1.5;place(sq,ux*r+S.px*col*1.6,uy*r+S.py*col*1.6)});
 const cd=S.tiles.filter(t=>t.type!=='defense').map(t=>Math.hypot(t.x,t.y)).sort((p,q)=>p-q),rCore=cd[Math.floor(cd.length*.8)]||2;S.rCore=rCore;
 const hs=b.hostile.squads,nFront=Math.ceil(hs.length*.65);
 hs.forEach((sq,i)=>{
  if(i<nFront){const a=(nFront>1?i/(nFront-1)-.5:0)*2.1,r=rCore+2.2+(i%2)*1.4,dx=ux*Math.cos(a)-uy*Math.sin(a),dy=uy*Math.cos(a)+ux*Math.sin(a);place(sq,dx*r,dy*r)}
  else{const t=S.tiles[hash(b.seed+i*7)%S.tiles.length];place(sq,t.x,t.y);sq.reserve=true}
 });
 const c=cannonInit(),guns=[];for(const t of cannonTypes)for(let i=0;i<c[t.id];i++)guns.push(t);
 const slots=Math.min(12,guns.length),per=guns.length/Math.max(1,slots);b.artillery=[];
 for(let i=0;i<slots;i++){const t=guns[Math.floor(i*per)],row=Math.floor(i/4),col=i%4-1.5,r=start+4+row*1.6;
  b.artillery.push({t,id:t.id,mult:per,x:ux*r+S.px*col*2.2,y:uy*r+S.py*col*2.2,hp:t.hp*per,maxHp:t.hp*per,next:1+rand(b.seed+i*7)*1.5})}
 b.siege=S;b.turrets=S.tiles.filter(t=>t.type==='defense');
 return S;
}
function nearSq(side,x,y,range){let best=null,bd=range;for(const sq of side.squads){if(!sq.live)continue;const dd=Math.hypot(sq.x-x,sq.y-y);if(dd<bd){bd=dd;best=sq}}return best}
function shieldAt(S,x,y){for(const t of S.tiles)if(t.def==='shield'&&t.hp>0&&Math.hypot(t.x-x,t.y-y)<DEF_TYPES.shield.radius)return .6;return 1}
function hurtSq(side,x,y,r,dmg,S,shielded){
 for(const sq of side.squads){if(!sq.live||Math.abs(sq.x-x)>r+1||Math.abs(sq.y-y)>r+1)continue;let hit=false;
  for(const u of sq.units){if(u.hp<=0)continue;const dd=Math.hypot(u.x-x,u.y-y);if(dd<r){u.hp-=dmg*(1-dd/r*.55)*(shielded?shieldAt(S,u.x,u.y):1);hit=true;if(u.hp<=0){sq.live--;side.live--}}}
  if(hit)sq.shock+=.35}
}
function hitStructure(b,t,dmg){
 if(t.hp<=0)return;const S=b.siege;t.hp-=dmg*(t.def==='bunker'?.6:1)*shieldAt(S,t.x,t.y);
 if(t.hp<=0){t.hp=0;S.fx.push({x:t.x,y:t.y,at:b.elapsed,r:1.6,big:true});b.shells=(b.shells||0)+6;combatNote(b,DEF_TYPES[t.def].icon+' '+DEF_TYPES[t.def].name+' distrutta')}
}
function combatNote(b,txt){const el=$('surfReport');if(el)el.textContent=txt}
function volley(b,sq,enemy,target,dist,range,structure){
 const S=b.siege,T=b.elapsed,kit=groundKits[sq.kind],order=groundOrders[b.order]||groundOrders.advance,xp=enemy?1:1+(state.groundTech||0)*.16+Math.min(.24,(groundExperience()[sq.kind]||0)/300),pinned=sq.shock>1.35||sq.live<=3;
 const mut=enemy?1:creatureTroopBonus(),terrain=!enemy&&b.biome?.benefit===b.order?1.15:1;
 if(dist>range)return;
 for(const u of sq.units){
  if(u.hp<=0||T<u.nextShot)continue;
  u.nextShot=T+kit.delay*(.76+Math.random()*.55)*(pinned?1.75:1);
  if(structure){if(b.tracers.length<300)b.tracers.push({x:u.x,y:u.y,tx:structure.x+(Math.random()-.5)*.6,ty:structure.y+(Math.random()-.5)*.6,at:T,enemy,heavy:sq.kind===3});
   if(Math.random()<.75)hitStructure(b,structure,kit.fire*.55*xp*(sq.kind===3?1.8:1)*order.fire);continue}
  let victim=null;const st=Math.floor(Math.random()*target.units.length);
  for(let i=0;i<target.units.length;i++){const c=target.units[(st+i)%target.units.length];if(c.hp>0){victim=c;break}}
  if(!victim)return;
  if(b.tracers.length<300)b.tracers.push({x:u.x,y:u.y,tx:victim.x,ty:victim.y,at:T,enemy,heavy:sq.kind===3});
  if(Math.random()>(dist/range>.78?.52:.73))continue;
  let protection=1;
  if(enemy){if(b.order==='cover')protection*=1.35}
  else{if(Math.hypot(victim.x,victim.y)<S.cityR)protection*=1.3;protection/=shieldAt(S,victim.x,victim.y)}
  victim.hp-=kit.fire*(sq.kind===5?mut:1)*(enemy?.86:order.fire)*terrain*xp/protection;
  target.shock+=.1/Math.max(.4,target.live/12);
  if(victim.hp<=0){target.live--;(enemy?b.friendly:b.hostile).live--;target.shock+=.19}
 }
}
function moveSquad(sq,gx,gy,stop,step){
 const dx=gx-sq.x,dy=gy-sq.y,dist=Math.hypot(dx,dy);let moved=false;
 if(dist>stop+.05){const k=Math.min(step,dist-stop)/dist;sq.x+=dx*k;sq.y+=dy*k;moved=true}
 for(const u of sq.units){if(u.hp<=0)continue;u.previousX=u.x;u.previousY=u.y;u.x=sq.x+u.ox;u.y=sq.y+u.oy;u.moving=moved}
}
function siegeTick(b){
 const S=b.siege,T=b.elapsed,order=groundOrders[b.order]||groundOrders.advance;
 const liveDef=S.tiles.filter(t=>t.type==='defense'&&t.hp>0),armed=liveDef.filter(t=>t.def!=='shield');
 // attaccanti
 b.friendly.squads.forEach((sq,idx)=>{
  if(!sq.live)return;const kit=groundKits[sq.kind],pinned=sq.shock>1.35||sq.live<=3;sq.shock=Math.max(0,sq.shock-.15);
  const range=kit.range*KIT_R*(b.order==='bombard'?1.25:1),step=kit.speed*KIT_V*groundTick*order.pace*(pinned?.6:1);
  const focus=S.focus!=null?S.tiles[S.focus]:null,enemySq=nearSq(b.hostile,sq.x,sq.y,Math.max(9,range+2));
  let gx,gy,stop=0,structure=null,target=null;
  if(focus&&focus.hp>0){structure=focus}
  else if(enemySq){target=enemySq}
  else{let bd=1e9;for(const t of armed){const dd=Math.hypot(t.x-sq.x,t.y-sq.y);if(dd<bd){bd=dd;structure=t}}}
  if(structure){gx=structure.x;gy=structure.y;stop=b.order==='bombard'?range*.9:Math.min(1.2,range*.6)}
  else if(target){gx=target.x;gy=target.y;stop=range*(b.order==='bombard'?.95:b.order==='advance'?.55:.75)}
  else{let bd=1e9,best=null;for(const t of S.tiles){if(t.cap>=100||(t.type==='defense'&&t.hp>0))continue;const dd=Math.hypot(t.x-sq.x,t.y-sq.y)+(t.type==='hq'?3:0);if(dd<bd){bd=dd;best=t}}if(best){gx=best.x;gy=best.y;stop=.2}}
  if(gx===undefined){moveSquad(sq,sq.x,sq.y,0,0);return}
  if(!structure||Math.hypot(gx-sq.x,gy-sq.y)>3){const off=(idx%6-2.5)*1.5,dd=Math.hypot(gx-sq.x,gy-sq.y),k=target?.9:clamp(dd/6,.25,1);gx+=S.px*off*k;gy+=S.py*off*k}
  if(b.order==='flank'){const dd=Math.hypot(gx-sq.x,gy-sq.y);if(dd>5){const side=idx%2?1:-1;gx+=S.px*side*Math.min(6,dd*.45);gy+=S.py*side*Math.min(6,dd*.45)}}
  if(pinned){gx=sq.x+S.ux*2;gy=sq.y+S.uy*2;stop=0}
  moveSquad(sq,gx,gy,stop,step);
  if(target)volley(b,sq,false,target,Math.hypot(target.x-sq.x,target.y-sq.y),range,null);
  else if(structure)volley(b,sq,false,null,Math.hypot(structure.x-sq.x,structure.y-sq.y),range,structure);
  else if(enemySq)volley(b,sq,false,enemySq,Math.hypot(enemySq.x-sq.x,enemySq.y-sq.y),range,null);
 });
 // difensori
 const engageR=S.cityR+10;
 for(const sq of b.hostile.squads){
  if(!sq.live)continue;const kit=groundKits[sq.kind],pinned=sq.shock>1.35||sq.live<=3;sq.shock=Math.max(0,sq.shock-.15);
  const range=kit.range*KIT_R,step=kit.speed*KIT_V*groundTick*.85*(pinned?.6:1),foe=nearSq(b.friendly,sq.x,sq.y,engageR+6);
  let gx=sq.post[0],gy=sq.post[1],stop=0;
  if(b.surpriseUntil&&T<b.surpriseUntil){moveSquad(sq,sq.x,sq.y,0,0);continue}
  if(foe&&Math.hypot(foe.x,foe.y)<engageR+4){gx=foe.x+(sq.post[0]-foe.x)*.25;gy=foe.y+(sq.post[1]-foe.y)*.25;stop=range*.7;const r=Math.hypot(gx,gy),lim=S.cityR+(sq.reserve?1:5);if(r>lim){gx*=lim/r;gy*=lim/r;stop=0}}
  if(pinned){gx=sq.post[0]*.4;gy=sq.post[1]*.4;stop=0}
  moveSquad(sq,gx,gy,stop,step);
  if(foe)volley(b,sq,true,foe,Math.hypot(foe.x-sq.x,foe.y-sq.y),range,null);
 }
 // difese modulari
 for(const t of armed){
  for(const sq of b.friendly.squads)if(sq.live&&Math.hypot(sq.x-t.x,sq.y-t.y)<1.6)hitStructure(b,t,sq.live*.08*(sq.kind===3?2.5:1));
  if(t.hp<=0||T<t.next||(b.surpriseUntil&&T<b.surpriseUntil))continue;
  const D=DEF_TYPES[t.def];let foe=nearSq(b.friendly,t.x,t.y,D.range),tx,ty;
  if(foe){tx=foe.x;ty=foe.y}else{const a=b.artillery.find(a=>a.hp>0&&Math.hypot(a.x-t.x,a.y-t.y)<D.range);if(!a){t.next=T+.5;continue}tx=a.x;ty=a.y}
  t.aim=Math.atan2(ty-t.y,tx-t.x);t.next=T+D.reload*(.85+Math.random()*.3);
  const sc=t.def==='bunker'?.4:.9;
  S.shells.push({x0:t.x,y0:t.y,x1:tx+(Math.random()-.5)*sc,y1:ty+(Math.random()-.5)*sc,at:T,dur:t.def==='bunker'?.18:.45+Math.hypot(tx-t.x,ty-t.y)*.07,dmg:D.dmg,splash:D.splash,side:'h',color:t.def==='missile'?'#ffd0a0':t.def==='bunker'?'#ffb08a':'#ff9a74',missile:t.def==='missile',bullet:t.def==='bunker'});
 }
 // artiglieria
 const tech=1+(state.groundTech||0)*.16;
 for(const a of b.artillery){if(a.hp<=0)continue;
  const R=a.t.range*ART_R;let target=null,bd=1e9;
  for(const t of armed){const dd=Math.hypot(t.x-a.x,t.y-a.y);if(t.hp>0&&dd<bd){bd=dd;target=t}}
  if(!target){const sq=nearSq(b.hostile,a.x,a.y,60);if(sq){target=sq;bd=Math.hypot(sq.x-a.x,sq.y-a.y)}}
  if(!target)continue;
  if(bd>R*.88){const k=Math.min(.09,bd-R*.85)/bd;a.x+=(target.x-a.x)*k;a.y+=(target.y-a.y)*k;continue}
  if(T<a.next)continue;a.next=T+a.t.reload*(.85+Math.random()*.3);
  S.shells.push({x0:a.x,y0:a.y,x1:target.x+(Math.random()-.5)*.8,y1:target.y+(Math.random()-.5)*.8,at:T,dur:.6+bd*.06,dmg:a.t.dmg*Math.sqrt(a.mult)*tech,splash:a.t.splash*ART_R,side:'f',color:a.id==='plasma'?'#9ff7ff':'#ffe38a'});
  b.shells=(b.shells||0)+1;
 }
 S.shells=S.shells.filter(sh=>{
  if(T-sh.at<sh.dur)return true;
  if(!sh.bullet)S.fx.push({x:sh.x1,y:sh.y1,at:T,r:sh.splash});
  if(sh.side==='f'){hurtSq(b.hostile,sh.x1,sh.y1,sh.splash,sh.dmg,S,true);for(const t of armed)if(t.hp>0&&Math.hypot(t.x-sh.x1,t.y-sh.y1)<sh.splash+.6)hitStructure(b,t,sh.dmg*1.5)}
  else{hurtSq(b.friendly,sh.x1,sh.y1,sh.splash,sh.dmg,S,false);for(const a of b.artillery)if(a.hp>0&&Math.hypot(a.x-sh.x1,a.y-sh.y1)<sh.splash+.5)a.hp-=sh.dmg*1.2}
  return false;
 });
 S.fx=S.fx.filter(fx=>T-fx.at<(fx.big?.9:.45));
 b.tracers=b.tracers.filter(s=>T-s.at<.24);
 // conquista dei moduli
 let done=0;
 for(const t of S.tiles){
  if(t.cap>=100){done++;continue}
  if(t.type==='defense'&&t.hp>0)continue;
  let mine=0,theirs=0;
  for(const sq of b.friendly.squads)if(sq.live&&Math.hypot(sq.x-t.x,sq.y-t.y)<1.5)mine+=sq.live;
  for(const sq of b.hostile.squads)if(sq.live&&Math.hypot(sq.x-t.x,sq.y-t.y)<2.6)theirs+=sq.live;
  if(mine&&!theirs){t.cap=Math.min(100,t.cap+(3+mine*.35)*(b.hostile.live?1:2.5));if(t.cap>=100)done++}
  else if(theirs&&!mine)t.cap=Math.max(0,t.cap-2);
 }
 const hq=S.tiles.find(t=>t.type==='hq');let pct=done/S.tiles.length*100;
 if(hq?.cap>=100&&pct>=70)pct=100;
 b.control=[pct,pct,pct];
 if(!b.hostile.live&&!b.extended){b.extended=true;b.duration=Math.max(b.duration,b.elapsed+30);combatNote(b,'Difensori sconfitti: occupa i quartieri della città')}
}
function siegeFocus(S){
 const mid=siegeWorld(S,S.ux*S.start*.36,S.uy*S.start*.36),W=surfaceCanvas.width,H=surfaceCanvas.height;
 const along=(S.start*.82+S.cityR+3)*CITY_G,across=(S.cityR+5)*2*CITY_G,R=Math.min(.86*H/along,.9*W/across);
 focusOn(mid,clamp(R/G.base,1,60),S.C);
}
function siegeSetupBattle(b,d){
 const S=siegeSetup(b,d);if(!S)return;
 b.biome={...b.biome,benefit:S.info.benefit,cover:S.info.terrain};
 if(S.info.approach==='close')b.surpriseUntil=3.5;
 if(S.info.approach==='far')for(const u of b.hostile.units)u.hp*=1.15;
 if(S.info.city.capital)b.strength=Math.round(b.strength*1.08);
 b.duration=Math.round(42+S.start*1.3);b.control=b.control.map(()=>0);
 siegeFocus(S);
}
let previewCache=null;
function siegePreview(d){
 if(!surfaceBattlefieldReady()||!d.landing)return null;
 const key=G.key+':'+d.landing.lat.toFixed(4)+':'+d.landing.lon.toFixed(4)+':'+d.landing.city+':'+state.army.join(',')+':'+JSON.stringify(state.cannons||{});
 if(previewCache?.key===key)return previewCache.b;
 const seed=hash(worldSeed(G.si,G.pi)),b={si:G.si,pi:G.pi,seed,elapsed:0,tracers:[],order:'advance',
  friendly:deployGroundSide(state.army,false,seed,[0,0,0]),hostile:deployGroundSide(groundGarrison(),true,seed+721,[0,0,0])};
 if(!siegeSetup(b,d))return null;previewCache={key,b};return b;
}
const _surfaceAttack=surfaceAttack;
surfaceAttack=function(order){
 if(surfaceBattlefieldReady()&&!surfaceBattle&&!surfacePaused){
  const d=surfaceData(surfaceSystem,surfacePlanet);
  if(!d.landing||!landingInfo(surfaceSystem,surfacePlanet,d)){toast('Tocca il pianeta per scegliere il punto di sbarco');G.tool='landing';globePanel();return false}
  groundInit();if(state.army.reduce((a,b)=>a+b,0)<=0){toast('Servono truppe di terra: i cannoni da soli non conquistano');return false}
 }
 const ok=_surfaceAttack(order);
 if(ok&&surfaceBattle){siegeSetupBattle(surfaceBattle,surfaceData(surfaceSystem,surfacePlanet));G.tool=null;globePanel()}
 return ok;
};
const _advance=advanceGroundFront;
advanceGroundFront=function(b,delta){
 if(!b.siege){_advance(b,delta);return}
 b.elapsed+=delta;if(b.elapsed<b.nextTick)return;b.nextTick+=groundTick;
 siegeTick(b);
 if(Math.round(b.nextTick/groundTick)%4===0)updateGroundControls();
};
const _settle=settleGroundBattle;
settleGroundBattle=function(redraw=true){
 const b=surfaceBattle,losses={};
 if(b?.artillery)for(const a of b.artillery)if(a.hp<=0)losses[a.id]=(losses[a.id]||0)+Math.max(1,Math.round(a.mult));
 const key=b?keyOf(b.si,b.pi):null,pre=b?virtualModules(b.si,b.pi):null;
 _settle(redraw);
 if(b&&state.owned.includes(key))inheritModules(b.si,b.pi,pre);
 if(b){const c=cannonInit();let lost=0;for(const [id,n] of Object.entries(losses)){const k=Math.min(c[id],n);c[id]-=k;lost+=k}
  if(lost){log('💥 Persi '+lost+' pezzi d’artiglieria su '+planetOf(b.si,b.pi).name);if(surfaceAftermath)surfaceAftermath.report+=' · Cannoni persi '+lost}
  const d=surfaceData(b.si,b.pi);
  if(d.assault&&b.siege){d.assault.siegeCity=b.siege.city;d.assault.capTiles=b.siege.tiles.filter(t=>t.cap>=100).map(t=>t.i);d.assault.downTiles=b.siege.tiles.filter(t=>t.type==='defense'&&t.hp<=0).map(t=>t.i)}
  if(!d.assault||state.owned.includes(key)){delete d.landing}
  save(0,false);if(redraw)globePanel();
 }
};
function drawSiege(b,d){
 const S=b.siege,c=sx,P=(x,y)=>proj(siegeWorld(S,x,y)),s=G.R*CITY_G,kk=Math.max(.7,s*.05),T=b.elapsed||0;
 c.save();
 const lz=proj(S.info.v),st=P(S.ux*S.start,S.uy*S.start);
 if(S.distT>S.start+.5&&lz.c>0&&st.c>0){c.setLineDash([F(2),F(4)]);c.lineWidth=F(1.5);c.strokeStyle='rgba(160,255,210,.75)';c.beginPath();c.moveTo(lz.x,lz.y);c.lineTo(st.x,st.y);c.stroke();c.setLineDash([])}
 if(lz.c>0){const pulse=F(3)+((G.time*2)%1)*F(5);c.strokeStyle='#8ff7c8';c.lineWidth=F(1.5);c.beginPath();c.arc(lz.x,lz.y,pulse+F(4),0,TAU);c.stroke();c.fillStyle='#8ff7c8';c.font=F(9)+'px monospace';c.textAlign='center';c.fillText('LZ',lz.x,lz.y-pulse-F(8))}
 for(const t of S.tiles)if(t.def==='shield'&&t.hp>0){const q=P(t.x,t.y);if(q.c<.05)continue;const r=DEF_TYPES.shield.radius*s;c.fillStyle='rgba(110,220,255,.10)';c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill();c.strokeStyle='rgba(150,235,255,'+(.35+Math.sin(G.time*3)*.15).toFixed(2)+')';c.lineWidth=F(1.5);c.stroke()}
 for(const t of S.tiles){
  const q=P(t.x,t.y);if(q.c<.05)continue;
  if(t.cap>=100){c.fillStyle='#e8e8e8';c.fillRect(Math.round(q.x+s*.22),Math.round(q.y-s*.62),Math.max(1,Math.round(s*.04)),Math.round(s*.34));c.fillStyle=playerColor;c.fillRect(Math.round(q.x+s*.26),Math.round(q.y-s*.62),Math.round(s*.2),Math.round(s*.13))}
  else if(t.cap>0){c.strokeStyle=playerColor;c.lineWidth=F(2);c.beginPath();c.arc(q.x,q.y,s*.42,-PI/2,-PI/2+TAU*t.cap/100);c.stroke()}
  if(t.type==='defense'&&t.hp>0&&t.hp<t.maxHp){const w=s*.8;c.fillStyle='#3a1f25';c.fillRect(Math.round(q.x-w/2),Math.round(q.y-s*.78),Math.round(w),F(3));c.fillStyle='#ff8e85';c.fillRect(Math.round(q.x-w/2),Math.round(q.y-s*.78),Math.round(w*t.hp/t.maxHp),F(3))}
  if(S.focus===t.i&&t.hp>0){c.strokeStyle='#ffda8d';c.lineWidth=F(2);c.setLineDash([F(3),F(3)]);c.beginPath();c.arc(q.x,q.y,s*.62,0,TAU);c.stroke();c.setLineDash([])}
 }
 for(const a of b.artillery||[]){const q=P(a.x,a.y);if(q.c<.05)continue;const k=Math.max(1,Math.round(kk));
  if(a.hp<=0){c.fillStyle='#2b2626';c.fillRect(Math.round(q.x-3*k),Math.round(q.y-k),6*k,2*k);continue}
  c.fillStyle='#1d2a2c';c.fillRect(Math.round(q.x-4*k),Math.round(q.y+k),8*k,k);c.fillStyle=a.id==='plasma'?'#5fc9d8':'#5b7d6a';c.fillRect(Math.round(q.x-3*k),Math.round(q.y-k),6*k,2*k);
  c.fillStyle=a.id==='plasma'?'#c8fbff':'#cfe8b8';c.fillRect(Math.round(q.x-k/2),Math.round(q.y-5*k),k,4*k)}
 const blend=surfaceBattle===b?clamp(1-(b.nextTick-b.elapsed)/groundTick,0,1):1;
 for(const side of [b.hostile,b.friendly])for(const u of side.units){
  const ux=(u.previousX??u.x)*(1-blend)+u.x*blend,uy=(u.previousY??u.y)*(1-blend)+u.y*blend,q=P(ux,uy);if(q.c>.04)drawUnit(q.x,q.y,u,kk,T)}
 for(const shot of b.tracers||[]){const t=Math.min(1,(T-shot.at)/.19),q=P(shot.x+(shot.tx-shot.x)*t,shot.y+(shot.ty-shot.y)*t);if(q.c<.05)continue;const k=Math.max(1,Math.round(kk*.8));
  c.fillStyle=shot.enemy?'#ffad86':shot.heavy?'#ffde71':'#dcffe7';c.fillRect(Math.round(q.x),Math.round(q.y),(shot.heavy?2:1)*k,(t===1?2:1)*k)}
 for(const sh of S.shells){const t=clamp((T-sh.at)/sh.dur,0,1),q=P(sh.x0+(sh.x1-sh.x0)*t,sh.y0+(sh.y1-sh.y0)*t);if(q.c<.05)continue;const k=Math.max(1,Math.round(kk)),hh=sh.bullet?0:Math.sin(t*PI)*s*(sh.missile?2.2:1.4);
  if(!sh.bullet){c.fillStyle='#0008';c.fillRect(Math.round(q.x),Math.round(q.y),2*k,k)}
  c.fillStyle=sh.color;c.fillRect(Math.round(q.x)-k,Math.round(q.y-hh)-k,(sh.missile?2:3)*k,(sh.missile?4:3)*k);
  if(sh.missile){c.fillStyle='rgba(230,230,230,.5)';c.fillRect(Math.round(q.x)-k,Math.round(q.y-hh)+3*k,2*k,3*k)}}
 for(const fx of S.fx){const life=fx.big?.9:.45,t=(T-fx.at)/life,q=P(fx.x,fx.y);if(q.c<.05)continue;const r=Math.max(F(3),fx.r*s*(.5+t));
  c.globalAlpha=Math.max(0,1-t);c.fillStyle=fx.big?'#ffb347':'#ffe9a8';c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,r*.45,0,TAU);c.fill();c.globalAlpha=1}
 if(surfaceBattle===b&&T<2.8&&st.c>0){for(let i=0;i<8;i++){const t=clamp(T*1.3-i*.16,0,1);if(t<=0||t>=1)continue;const q=P(S.ux*(S.start+1)+S.px*(i-3.5)*1.6,S.uy*(S.start+1)+S.py*(i-3.5)*1.6),y=q.y-(1-t)*F(90);c.fillStyle='#d7f0ff';c.fillRect(Math.round(q.x)-F(1.5),Math.round(y)-F(4),F(3),F(6));c.fillStyle='#ffb347';c.fillRect(Math.round(q.x)-F(.5),Math.round(y)+F(2),F(1),F(4))}}
 c.restore();
}
function siegeDefenseSummary(tiles){
 const cnt={};for(const t of tiles){if(t.type!=='defense')continue;const k=t.def;cnt[k]??=[0,0];cnt[k][1]++;if(t.hp===undefined||t.hp>0)cnt[k][0]++}
 return Object.entries(cnt).map(([k,[a,n]])=>DEF_TYPES[k].icon+' '+DEF_TYPES[k].name+' '+a+'/'+n).join(' · ')||'Nessuna difesa fissa';
}
function buildDefense(si,pi,kind){
 if(!isOwned(si,pi)){toast('Devi possedere il pianeta');return}
 const d=surfaceData(si,pi),D=DEF_TYPES[kind];d.defMods??={};const n=Object.values(d.defMods).reduce((a,b)=>a+b,0),cost=D.cost+n*40;
 if(state.credits<cost){toast('Servono '+cost+' cr');return}
 state.credits-=cost;d.defMods[kind]=(d.defMods[kind]||0)+1;log(D.icon+' '+D.name+' costruita su '+planetOf(si,pi).name);save(0,false);updateUI();toast(D.icon+' '+D.name+' costruita');globePanel();
}
const _groundDefense2=groundDefense;
groundDefense=function(si,pi,d){const v=_groundDefense2(si,pi,d),m=surfaceData(si,pi).defMods;return v+(m?Object.values(m).reduce((a,b)=>a+b,0)*28:0)};

const _groundStrength=groundStrength;
groundStrength=function(){return _groundStrength()+cannonPower()};
if(typeof availableTroopSpace==='function'){const _ats=availableTroopSpace;availableTroopSpace=function(){return _ats()-cannonSlots()}}
const _recruit=recruitGround;
recruitGround=function(i,req=1){const free=transportFree();if(free<=0&&!groundTypes[i]?.lab){toast('Trasporti pieni: '+cannonSlots()+' posti sono occupati dall’artiglieria');return}return _recruit(i,Math.min(req,Math.max(1,free)))};
const _armyMenu=armyMenu;
armyMenu=function(){
 _armyMenu();cannonInit();
 const panelEl=document.getElementById('panel');if(!panelEl)return;
 const wrap=document.createElement('div');wrap.className='gw-artillery';
 let html='<h3>💥 Artiglieria da campo</h3><p class="muted">I cannoni restano nelle retrovie, colpiscono ad area e distruggono le postazioni difensive delle città. Occupano posti truppa sulle navi · Posti liberi '+Math.max(0,transportFree())+'</p>';
 cannonTypes.forEach(t=>{const locked=(state.groundTech||0)<t.tech;
  html+='<div class="line"><span>'+t.icon+' '+t.name+'<small>Posseduti '+state.cannons[t.id]+' · Forza '+t.power+' · Gittata '+Math.round(t.range*100)+' · '+t.slots+' posti · Mantenimento '+t.upkeep+' cr/g'+(locked?' · 🔒 Tecnologia Lv. '+t.tech:'')+'</small></span>'+
  '<button type="button" data-gw-buy="'+t.id+'" data-n="1">Acquista '+t.price+' cr</button><button type="button" data-gw-buy="'+t.id+'" data-n="3">×3</button></div>'});
 html+='<div class="chips"><button type="button" data-gw-lab="1">🧬 Laboratorio di guerra biologica</button></div>';
 wrap.innerHTML=html;panelEl.appendChild(wrap);
 wrap.querySelectorAll('[data-gw-buy]').forEach(b=>b.onclick=()=>buyCannon(b.dataset.gwBuy,Number(b.dataset.n)));
 wrap.querySelector('[data-gw-lab]').onclick=()=>bioLabMenu();
};

/* ================= BIO WARFARE ================= */
const strainColors=['#b04cff','#ff4f7a','#9be03c','#ff9a2e','#e6e04a','#ff5fd2'],climateNames=['Oceanico','Desertico','Temperato','Vulcanico'];
const bioRT=new Map();
function b64e(u8){let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)}
function b64d(str,n){const u=new Uint8Array(n);if(!str)return u;try{const s=atob(str);for(let i=0;i<Math.min(n,s.length);i++)u[i]=s.charCodeAt(i)}catch(e){}return u}
function mkCreature(seed,grade,name){const c=newCreature(seed,grade,name);c.bornDay=state.day-40;return c}
function bioRuntime(key){
 const rec=state.bioWar?.[key];if(!rec)return null;
 let rt=bioRT.get(key);
 if(!rt||rt.rec!==rec){rt={rec,inf:b64d(rec.inf,GW*GH),ctr:b64d(rec.ctr,GW*GH),col:rgbOf(rec.strain.color),ccol:rgbOf(rec.ctrStrain?.color||'#4fe6ff'),sig:null};bioRT.set(key,rt)}
 const [si,pi]=key.split(':').map(Number),plan=cityPlan(si,pi);
 if(rt.sig!==plan.sig+'|'+rec.strain.id){buildSuit(rt,si,pi,plan);rt.sig=plan.sig+'|'+rec.strain.id}
 rt.ccol=rgbOf(rec.ctrStrain?.color||'#4fe6ff');
 return rt;
}
function buildSuit(rt,si,pi,plan){
 const p=planetOf(si,pi),s=rt.rec.strain,d=surfaceData(si,pi);
 rt.suit=new Float32Array(GW*GH);rt.city=new Int8Array(GW*GH).fill(-1);rt.land=new Uint8Array(GW*GH);rt.w=new Float32Array(GW*GH);
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
  const k=j*GW+i,v=cellVec(i,j),t=terrainAt(si,p,v),lat=PI/2-(j+.5)/GH*PI;
  const cold=planetStyle(si,p).v?.ice&&s.climate!==p.type?.72:1,base=(t.kind===1?.16:t.kind===2?.05:1)*cold,clim=s.climate<0?.85:s.climate===p.type?1.18:.58,polar=Math.abs(lat)>65*DEG?.55:1;
  rt.suit[k]=base*clim*polar*(.7+s.resist*.05);rt.land[k]=t.kind?0:1;rt.w[k]=Math.cos(lat);
 }
 for(const city of plan.cities)for(const tile of city.tiles){const {i,j}=cellOf(tile.v),k=j*GW+i;if(rt.city[k]<0){rt.city[k]=city.index;rt.suit[k]*=1.35/(1+.8*(d.bioFilter||0))}}
}
function bioRecord(key){return state.bioWar?.[key]||null}
function strainCopy(s){const {doses,...rest}=s;return JSON.parse(JSON.stringify(rest))}
function seedCells(arr,i,j,val,r=1){for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const jj=j+dj;if(jj<0||jj>=GH)continue;const ii=(i+di+GW)%GW,k=jj*GW+ii;arr[k]=Math.max(arr[k],val)}}
function encodeBio(rt){rt.rec.inf=b64e(rt.inf);rt.rec.ctr=rt.ctr.some(Boolean)?b64e(rt.ctr):''}
function bioStart(key,strain,source){
 state.bioWar??={};
 state.bioWar[key]={strain:strainCopy(strain),inf:'',ctr:'',ctrStrain:null,squads:[],source,day:state.day,detected:false,alerted:false,cover:0,cityInf:0,killed:0,peak:0};
 return bioRuntime(key);
}
function releaseInvasive(v,strainId){
 const key=G.key,p=planetOf(G.si,G.pi),strain=(state.bioStrains||[]).find(s=>s.id===strainId);
 if(!strain||strain.kind!=='invasive'||strain.doses<=0){toast('Nessuna dose disponibile');return false}
 if(isOwned(G.si,G.pi)){toast('Non puoi infettare un tuo pianeta');return false}
 if(G.si===charterSystemId){toast('La Repubblica Intergalattica vieta le armi biologiche nel suo sistema');return false}
 const rec=bioRecord(key);
 if(rec&&rec.strain.id!==strain.id){toast('Un altro ceppo occupa già questo pianeta');return false}
 if(!rec&&p.owner>=0&&p.population>0&&typeof authorizeHostility==='function'&&!authorizeHostility(p.owner,worldCompany(G.si,p),'Rilasciare un organismo invasivo su '+p.name+'?'))return false;
 const rt=rec?bioRuntime(key):bioStart(key,strain,'player'),{i,j}=cellOf(v);
 seedCells(rt.inf,i,j,160,2);encodeBio(rt);strain.doses--;
 log('☣ Rilasciato '+strain.name+' su '+p.name);save(0,false);G.dirty=true;toast('☣ '+strain.name+' rilasciato · Dosi rimaste '+strain.doses);return true;
}
function releaseCounter(v,strainId){
 const key=G.key,rec=bioRecord(key),strain=(state.bioStrains||[]).find(s=>s.id===strainId);
 if(!rec){toast('Nessuna infezione da contrastare su questo pianeta');return false}
 if(!strain||strain.doses<=0){toast('Nessuna dose di contro-organismo');return false}
 const rt=bioRuntime(key),{i,j}=cellOf(v);
 if(!rec.ctrStrain||rec.ctrStrain.lethal<strain.lethal)rec.ctrStrain=strainCopy(strain);
 seedCells(rt.ctr,i,j,190,1);encodeBio(rt);strain.doses--;
 log('🛡 Contro-organismo '+strain.name+' rilasciato su '+planetOf(G.si,G.pi).name);save(0,false);G.dirty=true;toast('🛡 '+strain.name+' in caccia');return true;
}
function squadPower(units,creature){let p=0;units.forEach((n,t)=>{p+=n*(groundTypes[t]?.power||0)});return p*.09*(1+(state.groundTech||0)*.16)*(creature?1.4:1)}
function deployCleansers(v,arg){
 const key=G.key,rec=bioRecord(key);if(!rec){toast('Nessuna infezione da bonificare');return false}
 groundInit();const type=arg.type,n=Math.min(arg.count,state.army[type]||0);
 if(n<=0){toast('Nessuna unità disponibile di questo tipo');return false}
 state.army[type]-=n;const units=groundTypes.map(()=>0);units[type]=n;
 let creatures=null;if(type===5&&state.mutantTroops?.length){creatures=state.mutantTroops.splice(0,Math.min(n,state.mutantTroops.length))}
 const {i,j}=cellOf(v);
 rec.squads.push({i:i+.5,j:j+.5,units,creature:type===5,creatures,id:hash(state.day*31+rec.squads.length*7+i)});
 log('🪖 Squadra di bonifica ('+n+' '+groundTypes[type].name+') schierata su '+planetOf(G.si,G.pi).name);save(0,false);toast('Squadra di bonifica schierata');return true;
}
function returnSquad(sq){groundInit();sq.units.forEach((n,t)=>{state.army[t]=(state.army[t]||0)+n});if(sq.creatures?.length)(state.mutantTroops??=[]).push(...sq.creatures)}
function reducePopulation(si,pi,loss){
 const p=planetOf(si,pi);if(!p||loss<=0)return;const old=p.population;p.population=Math.max(0,Math.floor(old-loss));
 const demo=state.demographics?.[keyOf(si,pi)];
 if(demo&&demo.population>0){const f=p.population/Math.max(1,demo.population);for(const sp in demo.groups)demo.groups[sp]=Math.floor(demo.groups[sp]*f);demo.population=Object.values(demo.groups).reduce((a,b)=>a+b,0);p.population=demo.population}
 if(p.population<200&&old>=200){p.population=0;if(demo){for(const sp in demo.groups)demo.groups[sp]=0;demo.population=0}log('☠️ '+p.name+' è stato spopolato');toast('☠️ '+p.name+' è stato spopolato')}
}
function endBio(key,reason){
 const rec=state.bioWar?.[key];if(!rec)return;
 for(const sq of rec.squads)returnSquad(sq);
 const [si,pi]=key.split(':').map(Number);log('🧬 '+reason+' su '+planetOf(si,pi)?.name);
 delete state.bioWar[key];bioRT.delete(key);if(G.key===key){G.dirty=true;if(G.tool==='counter'||G.tool==='cleanse')G.tool=null;globePanel()}
 if(state.owned.includes(key)||rec.source==='player')toast('🧬 '+reason);
 save(0,false);
}
function bioStep(key){
 const rt=bioRuntime(key);if(!rt)return;const rec=rt.rec,s=rec.strain,[si,pi]=key.split(':').map(Number),p=planetOf(si,pi);
 if(!p||p.gone){delete state.bioWar[key];return}
 const inf=rt.inf,ctr=rt.ctr,suit=rt.suit,N=GW*GH,owned=state.owned.includes(key),d=surfaceData(si,pi),col=state.colonies?.[key]||{},civ=p.owner>=0&&!owned?civs[p.owner]:null;
 const spread=.07+s.spread*.04,grow=4+s.spread*1.6+s.resist*.8,armor=1.25-s.resist*.055;
 const native=owned?1+(col.defense||0)*1.5+(d.bioFilter||0)*5:civ&&p.population>0?(1.5+civ.science/14)*(rec.alerted?1.7:1):0;
 const cs=rec.ctrStrain,ckill=cs?(3+cs.lethal*1.5)*armor*2.2*(cs.antidoteFor===s.id?1+(cs.eff||0)*1.2:1):0,cspread=cs?.04+cs.spread*.03:0;
 const seeds=[],cseeds=[];
 const nb=(k,f)=>{const i=k%GW,j=(k-i)/GW;f(j*GW+(i+GW-1)%GW);f(j*GW+(i+1)%GW);if(j>0)f(k-GW);if(j<GH-1)f(k+GW)};
 for(let k=0;k<N;k++){
  let q=inf[k];const c=ctr[k];
  if(q){
   q+=grow*suit[k]*(1-q/300);
   if(rt.city[k]>=0)q-=native*armor;
   if(c)q-=ckill*c/255;
   q=q<1?0:q>255?255:q;inf[k]=q;
   if(q>25){const pr=spread*q/255;nb(k,n=>{if(!inf[n]&&Math.random()<pr*suit[n])seeds.push(n)})}
  }
  if(c){
   let z=q?c+8+(cs?.spread||3):c-7;z=z<1?0:z>255?255:z;ctr[k]=z;
   if(z>40)nb(k,n=>{if(!ctr[n]&&Math.random()<(inf[n]?cspread:.008))cseeds.push(n)});
  }
 }
 for(const n of seeds)if(!inf[n])inf[n]=18;
 for(const n of cseeds)if(!ctr[n])ctr[n]=45;
 // squadre di bonifica
 for(const sq of rec.squads){
  const power=squadPower(sq.units,sq.creature),ci=Math.floor(sq.i),cj=Math.floor(sq.j);
  for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const jj=cj+dj;if(jj<0||jj>=GH)continue;const dd=Math.hypot(di,dj);if(dd>2.3)continue;const k=jj*GW+(ci+di+GW)%GW;if(inf[k])inf[k]=Math.max(0,inf[k]-power*armor*(1-dd/3.2))}
  let target=null,bd=1e9;
  for(let dj=-12;dj<=12;dj++){const jj=cj+dj;if(jj<0||jj>=GH)continue;for(let di=-14;di<=14;di++){const k=jj*GW+(ci+di+GW)%GW;if(inf[k]>20){const dd=di*di+dj*dj;if(dd<bd){bd=dd;target=[di,dj]}}}}
  if(target&&bd>0){const l=Math.sqrt(bd),st=Math.min(l,sq.creature?1.1:.75);sq.i=(sq.i+target[0]/l*st+GW)%GW;sq.j=clamp(sq.j+target[1]/l*st,.5,GH-.5)}
  const local=inf[cj*GW+((ci%GW)+GW)%GW];
  if(local>90&&s.lethal>3&&Math.random()<(s.lethal-3)*(sq.creature?.004:.014)){const t=sq.units.findIndex(n=>n>0);if(t>=0){sq.units[t]--;if(t===5&&sq.creatures?.length)sq.creatures.pop()}}
 }
 const dead=rec.squads.filter(sq=>!sq.units.some(n=>n>0));
 if(dead.length){rec.squads=rec.squads.filter(sq=>sq.units.some(n=>n>0));if(owned||G.key===key)toast('🪖 Una squadra di bonifica è stata sopraffatta')}
 // statistiche ed effetti
 let land=0,cover=0,total=0,cityT=0,cityN=0,ctot=0;
 for(let k=0;k<N;k++){total+=inf[k];ctot+=ctr[k];if(rt.land[k]){land+=rt.w[k];if(inf[k]>40)cover+=rt.w[k]}if(rt.city[k]>=0){cityN++;cityT+=inf[k]}}
 rec.cover=land?cover/land:0;rec.cityInf=cityN?cityT/cityN/255:0;rec.peak=Math.max(rec.peak||0,rec.cover);
 if(p.population>0&&rec.cityInf>0){const loss=Math.ceil(p.population*s.lethal*rec.cityInf*.0009);rec.killed=(rec.killed||0)+loss;reducePopulation(si,pi,loss)}
 if(civ){civ.stability=Math.max(5,civ.stability-rec.cityInf*.06);
  if(!rec.alerted&&rec.cover>.08){rec.alerted=true;log('🚨 '+civ.name+' dichiara l’emergenza biologica su '+p.name)}
  if(rec.alerted&&!rec.ctrStrain&&civ.science>48&&rec.cover>.22&&p.population>0){
   rec.ctrStrain={id:'civ'+p.owner,name:'Antidoto di '+civ.name,kind:'counter',spread:4,lethal:Math.round(3+civ.science/18),resist:4,climate:-1,color:'#4fe6ff',creature:mkCreature(worldSeed(si,pi)+77,2,'Antidoto')};
   const plan=cityPlan(si,pi);if(plan.cities[0]){const {i,j}=cellOf(plan.cities[0].v);seedCells(ctr,i,j,200,1)}
   log('🧪 '+civ.name+' rilascia un contro-organismo su '+p.name);if(G.key===key)toast('🧪 I difensori hanno rilasciato un antidoto');
  }
  if(rec.source==='player'&&!rec.detected&&Math.random()<.002+rec.cityInf*.012){
   rec.detected=true;state.rep[p.owner]=(state.rep[p.owner]||0)-22;state.wanted=(state.wanted||0)+14;
   log('🕵️ '+civ.name+' ha scoperto la tua arma biologica su '+p.name);toast('🕵️ '+civ.name+' ha scoperto la tua arma biologica!');
  }
 }
 if(total===0){endBio(key,rec.source==='player'?'Il ceppo '+s.name+' si è estinto':'Infezione eradicata');return}
 encodeBio(rt);if(G.key===key){G.dirty=true;updateBioStatus()}
}
function bioTick(){
 if(document.hidden||!state.bioWar)return;
 if(typeof battle!=='undefined'&&battle&&!battle.result)return;
 const viewing=surfaceEl.classList.contains('active');
 for(const key of Object.keys(state.bioWar)){if(viewing&&surfacePaused&&G.key===key)continue;try{bioStep(key)}catch(e){console.error(e);delete state.bioWar[key]}}
}
setInterval(bioTick,1000);
function aiOutbreak(){
 if(!state.owned.length||state.day<15)return;
 const sty=i=>window.civStyle?window.civStyle(i):'mixed';
 const hostile=civs.map((c,i)=>({c,i})).filter(({c,i})=>(state.rep?.[i]||0)<-25&&sty(i)!=='brute'&&(c.science>35||sty(i)==='bio')&&!['eclisse','plasmoidi'].includes(c.frontierKey));
 if(!hostile.length||Math.random()>.012*(hostile.some(h=>sty(h.i)==='bio')?3:1))return;
 const bioPool=hostile.filter(h=>sty(h.i)==='bio'),pickFrom=bioPool.length&&Math.random()<.7?bioPool:hostile;
 const {c,i}=pickFrom[Math.floor(Math.random()*pickFrom.length)],key=state.owned[Math.floor(Math.random()*state.owned.length)];
 if(state.bioWar?.[key])return;
 const [si,pi]=key.split(':').map(Number),p=planetOf(si,pi);if(!p||p.gone)return;
 const seed=hash(state.day*977+i*131);
 const strain={id:'ai'+seed,name:'Piaga '+['nera','cremisi','silente','vitrea','ferrosa','spinata'][seed%6],kind:'invasive',spread:3+seed%5,lethal:3+(seed>>>3)%5,resist:2+(seed>>>6)%5,climate:-1,color:'#ff4f7a',creature:mkCreature(seed,2,'Piaga'),origin:i};
 if(sty(i)==='bio'){if(Math.random()<.45){strain.name='Orda '+['d’artigli','alata','corazzata','strisciante'][seed%4];strain.lethal=Math.min(10,strain.lethal+2);strain.spread=Math.max(1,strain.spread-1);strain.horde=true}else strain.lethal=Math.min(10,strain.lethal+1)}
 const rt=bioStart(key,strain,i),plan=cityPlan(si,pi),city=plan.cities[Math.floor(Math.random()*Math.max(1,plan.cities.length))];
 let cell=city?cellOf(nrm(add(city.v,basis(city.v)[0],.05))):{i:Math.floor(Math.random()*GW),j:GH>>1};
 seedCells(rt.inf,cell.i,cell.j,130,1);encodeBio(rt);
 (state.tactics=state.tactics||{})[i]=1;log('☣ '+c.name+(strain.horde?' ha scatenato l’':' ha diffuso ')+strain.name+' sulla tua colonia '+p.name+' · Analizzala al microscopio');toast('☣ '+(strain.horde?'Orda di creature':'Focolaio biologico')+' su '+p.name+'! Atterra per difendere la colonia');
}
function bioDaily(){
 if(!state.bioWar)return;
 for(const [key,rec] of Object.entries(state.bioWar)){
  if(!state.owned.includes(key))continue;
  const penalty=Math.round(60*rec.cityInf);if(penalty){state.credits=Math.max(0,state.credits-penalty)}
  state.occupations??={};const o=state.occupations[key]??={loyalty:60,unrest:0};o.unrest=Math.min(100,(o.unrest||0)+rec.cityInf*9);
 }
}
const _daily=daily;
daily=function(){_daily();try{const c=cannonInit();const up=cannonTypes.reduce((a,t)=>a+c[t.id]*t.upkeep,0);state.credits=Math.max(0,state.credits-up);aiOutbreak();bioDaily()}catch(e){console.error(e)}};
const _groundDefense=groundDefense;
groundDefense=function(si,pi,d){const v=_groundDefense(si,pi,d),rec=state.bioWar?.[keyOf(si,pi)];return rec?Math.round(v*(1-.6*(rec.cityInf||0))):v};

/* ---------- laboratorio ceppi ---------- */
function bioBudget(){return 16+3*Math.max(0,...state.ships.map(s=>moduleLevel(s,'biology')))}
function allCreatures(){const out=[];for(const ship of state.ships){const bio=ship.biology;if(!bio?.creatures)continue;for(const c of bio.creatures){if(c.roaming||(typeof creatureBusy==='function'&&creatureBusy(ship.uid,c.id)))continue;out.push({ship,c})}}return out}
function bioLabMenu(){
 state.bioStrains??=[];
 const budget=bioBudget(),fromSurface=surfaceEl.classList.contains('active');
 let html='<h2>🧬 Laboratorio di guerra biologica</h2><p class="muted">Progetta organismi da diffondere sui pianeti nemici e contro-organismi per difendere le tue colonie. Punti genetici disponibili: <b>'+budget+'</b> (+3 per ogni livello di laboratorio biologico a bordo).</p>';
 html+='<h3>Nuovo ceppo</h3><div class="gw-form">'+
  '<label>Nome <input id="gwName" maxlength="26" value="Ceppo '+(state.bioStrains.length+1)+'"></label>'+
  '<label>Tipo <select id="gwKind"><option value="invasive">Organismo invasivo (attacco)</option><option value="counter">Contro-organismo (difesa)</option></select></label>'+
  '<label>Clima <select id="gwClimate"><option value="-1">Adattabile (+2 punti)</option>'+climateNames.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label>'+
  '<label>Colore <select id="gwColor">'+strainColors.map((c,i)=>'<option value="'+c+'">'+['Viola','Cremisi','Acido','Ambra','Zolfo','Magenta'][i]+'</option>').join('')+'</select></label>'+
  ['spread:Propagazione','lethal:Letalità','resist:Resistenza'].map(x=>{const [id,l]=x.split(':');return '<label><span id="gwL_'+id+'">'+l+'</span> <input type="range" id="gw_'+id+'" min="1" max="10" value="3"> <b id="gwV_'+id+'">3</b></label>'}).join('')+
  '<canvas id="gwPreview" width="150" height="74"></canvas><p id="gwBudget"></p></div>'+
  '<div class="chips">'+btn('🧬 Sintetizza ceppo (3 dosi)',createStrain)+'</div>';
 html+='<h3>Ceppi in archivio</h3>';
 if(!state.bioStrains.length)html+='<p class="muted">Nessun ceppo. Progettane uno oppure coltivalo da una creatura della cella di contenimento.</p>';
 for(const s of state.bioStrains){
  html+='<div class="line"><span><b style="color:'+s.color+'">'+(s.kind==='invasive'?'☣ ':'🛡 ')+esc(s.name)+'</b><small>'+(s.kind==='invasive'?'Invasivo':'Contro-organismo')+' · Prop. '+s.spread+' · '+(s.kind==='invasive'?'Letal. ':'Aggr. ')+s.lethal+' · Resist. '+s.resist+' · '+(s.climate<0?'Adattabile':climateNames[s.climate])+' · Dosi '+s.doses+'</small></span>'+
   btn('+3 dosi · '+strainCost(s)+' cr',()=>brewDoses(s.id))+btn('Elimina',()=>{state.bioStrains=state.bioStrains.filter(x=>x!==s);save(0,false);bioLabMenu()})+'</div>';
 }
 const creatures=allCreatures();
 html+='<h3>Dalle tue creature</h3><p class="muted">Una creatura della cella può essere coltivata in colonia: si moltiplica sul pianeta mantenendo forza, agilità e resistenza.</p>';
 html+=creatures.length?creatures.map(({ship,c})=>'<div class="line"><span><b>'+esc(c.name)+'</b><small>'+(typeof creatureStatsText==='function'?creatureStatsText(c):'')+' · '+esc(ship.name)+'</small></span>'+
  btn('☣ Invasiva',()=>strainFromCreature(ship.uid,c.id,'invasive'))+btn('🛡 Difensiva',()=>strainFromCreature(ship.uid,c.id,'counter'))+'</div>').join(''):'<p class="muted">Nessuna creatura disponibile nelle celle di contenimento.</p>';
 html+='<div class="chips">'+(fromSurface?btn('← Superficie',()=>{close();surfaceMenu()}):'')+btn('🪖 Eserciti',armyMenu)+btn('🔬 Microscopio · antidoti',()=>window.antidoteLab&&window.antidoteLab())+'</div>';
 openMenu('gwBioLab',bioLabMenu,html);
 const upd=()=>{
  const v=id=>Number($('gw_'+id)?.value||1),kind=$('gwKind')?.value,adapt=$('gwClimate')?.value==='-1';
  ['spread','lethal','resist'].forEach(id=>{const e=$('gwV_'+id);if(e)e.textContent=v(id)});
  const l=$('gwL_lethal');if(l)l.textContent=kind==='counter'?'Aggressività':'Letalità';
  const pts=v('spread')+v('lethal')+v('resist')+(adapt?2:0),cost=150+25*pts,b=$('gwBudget');
  if(b){b.innerHTML='Punti '+pts+'/'+budget+' · Costo <b>'+cost+' cr</b>'+(pts>budget?' · <span style="color:#ff9a8a">oltre il limite genetico</span>':'');}
  const cv=$('gwPreview');if(cv){const c=cv.getContext('2d');c.fillStyle='#0d1824';c.fillRect(0,0,150,74);const seed=hash(($('gwName')?.value||'').length*131+v('spread')*7+v('lethal')*97+v('resist')*1031);
   c.fillStyle=$('gwColor')?.value||'#b04cff';c.globalAlpha=.25;c.fillRect(0,56,150,18);c.globalAlpha=1;drawArenaCreature(c,mkCreature(seed,clamp(Math.ceil(pts/8),1,4),'x'),75,60,.95)}
 };
 document.querySelectorAll('#panel .gw-form input,#panel .gw-form select').forEach(e=>{e.oninput=upd;e.onchange=upd});upd();
}
function strainCost(s){return 120+18*(s.spread+s.lethal+s.resist)}
function createStrain(){
 const v=id=>clamp(Math.round(Number($('gw_'+id)?.value||1)),1,10),kind=$('gwKind')?.value==='counter'?'counter':'invasive',climate=Number($('gwClimate')?.value??-1);
 const pts=v('spread')+v('lethal')+v('resist')+(climate<0?2:0),cost=150+25*pts;
 if(pts>bioBudget()){toast('Troppi punti genetici: amplia il laboratorio biologico');return}
 if(state.credits<cost){toast('Servono '+cost+' cr');return}
 const name=($('gwName')?.value||'Ceppo').trim().slice(0,26)||'Ceppo',seed=hash(name.length*131+v('spread')*7+v('lethal')*97+v('resist')*1031);
 state.credits-=cost;state.bioStrains??=[];
 state.bioStrains.push({id:'s'+hash(state.day*7919+state.bioStrains.length*31+Date.now()%100000),name,kind,spread:v('spread'),lethal:v('lethal'),resist:v('resist'),climate,
  color:kind==='counter'?'#4fe6ff':($('gwColor')?.value||'#b04cff'),doses:3,creature:mkCreature(seed,clamp(Math.ceil(pts/8),1,4),name)});
 log('🧬 Sintetizzato il ceppo '+name);save(0,false);updateUI();toast('🧬 '+name+' pronto · 3 dosi');bioLabMenu();
}
function brewDoses(id){const s=state.bioStrains.find(x=>x.id===id);if(!s)return;const cost=strainCost(s);if(state.credits<cost){toast('Servono '+cost+' cr');return}state.credits-=cost;s.doses+=3;save(0,false);updateUI();bioLabMenu()}
function strainFromCreature(uid,cid,kind){
 const ship=state.ships.find(s=>s.uid===uid),bio=ship?.biology,c=bio?.creatures?.find(x=>x.id===cid);if(!c)return;
 const pr=creatureProfile(c);
 state.bioStrains??=[];
 state.bioStrains.push({id:'c'+hash(c.seed+state.day+cid),name:c.name,kind,spread:clamp(Math.round(pr.speed/5),1,10),lethal:clamp(Math.round(pr.force/4.5),1,10),resist:clamp(Math.round(pr.endurance/11),1,10),climate:-1,
  color:kind==='counter'?'#4fe6ff':strainColors[hash(c.seed)%strainColors.length],doses:2,creature:JSON.parse(JSON.stringify(c))});
 bio.creatures=bio.creatures.filter(x=>x!==c);
 log('🧬 '+c.name+' coltivata come ceppo '+(kind==='counter'?'difensivo':'invasivo'));save(0,false);toast('🧬 Colonia di '+c.name+' pronta · 2 dosi');bioLabMenu();
}
function buildBioFilter(si,pi){
 if(!isOwned(si,pi)){toast('Devi possedere il pianeta');return}
 const d=surfaceData(si,pi),cost=240+(d.bioFilter||0)*180;if(state.credits<cost){toast('Servono '+cost+' cr');return}
 state.credits-=cost;d.bioFilter=(d.bioFilter||0)+1;log('🧫 Biofiltro costruito su '+planetOf(si,pi).name);save(0,false);updateUI();toast('🧫 Biofiltro attivo · Liv. '+d.bioFilter);globePanel();
}

/* ================= DRAW OVERLAYS ================= */
function drawUnit(x,y,u,k,time){
 x=Math.round(x);y=Math.round(y);const c=sx;
 if(u.hp<=0){if(k>=.9){const s=Math.max(1,Math.round(k));c.fillStyle='#26353c';c.fillRect(x-s,y,3*s,s)}return}
 const [dark,body,light]=groundColors[Number(u.enemy)];
 if(k<.9){c.fillStyle=body;const s=Math.max(1,Math.round(k*2));c.fillRect(x,y,s,s);return}
 const s=Math.max(1,Math.round(k)),step=u.moving?Math.floor(time*12+u.phase)%2:0,dir=u.enemy?1:-1;
 if(u.kind===5){const cs=Math.max(1,s*.6);c.save();c.translate(x,y);c.scale(cs,cs);paintDeckCreature(c,0,0,step);c.restore();return}
 c.fillStyle='#162128';c.fillRect(x-2*s,y+2*s,5*s,s);
 c.fillStyle=dark;c.fillRect(x-2*s,y-s,5*s,3*s);
 c.fillStyle=body;c.fillRect(x-s,y-s,3*s,2*s);
 c.fillStyle=u.kind===1?'#c5e5ff':u.kind===2?'#fff395':u.kind===4?'#75e9a3':light;c.fillRect(x-s,y-2*s,2*s,s);
 if(u.kind===3){c.fillRect(x-2*s,y-2*s,4*s,2*s)}
 c.fillStyle=light;c.fillRect(x+2*s,y+(dir-step)*s,s,2*s);
}
function drawBio(rt){
 if(!rt)return;const c=sx,cellPx=G.R*PI/GH;if(cellPx<F(5))return;
 const sc=clamp(cellPx/95,.07*G.px,.5*G.px),t=G.time;let drawn=0;const s=rt.rec.strain,cs=rt.rec.ctrStrain,W=surfaceCanvas.width,H=surfaceCanvas.height;
 for(let j=0;j<GH&&drawn<26;j+=2)for(let i=(j>>1)%2;i<GW&&drawn<26;i+=2){
  const k=j*GW+i,q=rt.inf[k],z=rt.ctr[k];if(q<150&&z<150)continue;
  const h=hash(k*7919+17),jx=Math.sin(t*.7+h%13)*.35,jy=Math.cos(t*.5+h%7)*.35;
  const v=v3(PI/2-(j+.5+jy)/GH*PI,(i+.5+jx)/GW*TAU-PI),p=proj(v);if(p.c<.15||p.x<-40||p.y<-40||p.x>W+40||p.y>H+40)continue;
  const creature=z>=150&&cs?.creature?cs.creature:s.creature;if(!creature)continue;
  try{drawArenaCreature(c,creature,p.x,p.y,sc*p.c,Math.sin(t+h)>0?1:-1,Math.floor(t*4+h)%2)}catch(e){}drawn++;
 }
}
function drawSquads(rec){
 if(!rec?.squads?.length)return;const c=sx,cellPx=G.R*PI/GH;
 for(const sq of rec.squads){const v=v3(PI/2-sq.j/GH*PI,sq.i/GW*TAU-PI),p=proj(v);if(p.c<.05)continue;
  const ph=(G.time*1.5+sq.id%7/7)%1,r=Math.max(F(4),cellPx*1.6*ph);c.strokeStyle='rgba(150,255,200,'+(.8-ph*.7).toFixed(2)+')';c.lineWidth=F(1);c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.stroke();
  c.fillStyle='#0f2a22';c.fillRect(Math.round(p.x-F(4.5)),Math.round(p.y-F(4.5)),F(9),F(9));c.fillStyle=sq.creature?'#b2ebaa':'#96e2ba';c.fillRect(Math.round(p.x-F(3.5)),Math.round(p.y-F(3.5)),F(7),F(7));
  c.fillStyle='#163a2c';c.fillRect(Math.round(p.x-F(1)),Math.round(p.y-F(2.5)),F(2),F(5));c.fillRect(Math.round(p.x-F(2.5)),Math.round(p.y-F(1)),F(5),F(2));
  c.font=F(8)+'px monospace';c.textAlign='center';c.fillStyle='#d8ffe8';c.fillText(sq.units.reduce((a,b)=>a+b,0)+'',p.x,p.y-F(7))}
}
function drawHud(W,H){
 const c=sx,phase=surfaceBattle||surfaceAftermath,ready=surfaceBattlefieldReady(),rec=bioRecord(G.key);
 const label=phase?.won?'PIANETA CONQUISTATO':phase?.defeat?'SBARCO RESPINTO':surfacePaused?'IN PAUSA':surfaceBattle?groundOrders[phase.order].label.toUpperCase()+' · CITTÀ '+Math.round(phase.control?.[0]||0)+'%'
  :surfaceAftermath?'FINE ASSALTO':G.tool==='landing'||ready?'SCEGLI IL PUNTO DI SBARCO':G.tool==='infect'?'TOCCA PER RILASCIARE IL CEPPO':G.tool==='counter'?'TOCCA PER IL CONTRO-ORGANISMO':G.tool==='cleanse'?'TOCCA PER SCHIERARE LA BONIFICA':rec?'☣ EMERGENZA BIOLOGICA':'';
 if(label){c.font=F(10)+'px monospace';c.textAlign='center';const w=c.measureText(label).width+F(14);c.fillStyle='#11202bdd';c.fillRect(Math.round(W/2-w/2),F(4),Math.round(w),F(15));c.fillStyle=rec&&!phase&&!G.tool?'#ffb0d8':'#ecf0da';c.fillText(label,W/2,F(15))}
 const bar=surfaceBattle||surfaceAftermath;
 if(bar){const f=phase;c.fillStyle='#11202bed';c.fillRect(0,H-F(16),W,F(16));c.font=F(10)+'px monospace';
  c.fillStyle='#aef2cd';c.textAlign='center';c.fillText('ALLEATI '+f.friendly.live+(f.artillery?.length?' · 💥'+f.artillery.filter(a=>a.hp>0).length:''),W*.26,H-F(5));
  c.fillStyle='#ffb4a1';c.fillText('DIFENSORI '+f.hostile.live+(f.turrets?.length?' · 🏰'+f.turrets.filter(t=>t.hp>0).length:''),W*.74,H-F(5))}
 if(rec){c.font=F(9)+'px monospace';c.textAlign='left';const txt='☣ '+Math.round(rec.cover*100)+'%'+(rec.ctrStrain?' · 🛡':'')+(rec.squads.length?' · 🪖'+rec.squads.length:'');c.fillStyle='#11202bcc';c.fillRect(F(4),H-F(bar?32:18),c.measureText(txt).width+F(8),F(13));c.fillStyle='#ffb0d8';c.fillText(txt,F(8),H-F(bar?22:8))}
 const n=viewOf([0,1,0]),cxp=W-F(16),cyp=H-F(bar?34:22),l=Math.hypot(n[0],n[1])||1;
 c.fillStyle='#11202bcc';c.beginPath();c.arc(cxp,cyp,F(9),0,TAU);c.fill();c.lineWidth=F(2);c.strokeStyle='#ff8e85';c.beginPath();c.moveTo(cxp,cyp);c.lineTo(cxp+n[0]/l*F(7),cyp-n[1]/l*F(7));c.stroke();
 c.strokeStyle='#d0e0ea';c.beginPath();c.moveTo(cxp,cyp);c.lineTo(cxp-n[0]/l*F(5),cyp+n[1]/l*F(5));c.stroke();
}

/* ================= MAIN RENDER ================= */
function initGlobe(si,pi){
 const p=planetOf(si,pi);
 G.key=keyOf(si,pi);G.si=si;G.pi=pi;G.tex=globeTexture(si,p);G.zoom=1;G.selCity=-1;G.tool=null;G.street=false;G.anim=null;G.vel={x:0,y:0};G.dirty=true;previewCache=null;
 const d=surfaceData(si,pi),plan=cityPlan(si,pi),info=landingInfo(si,pi,d),rec=bioRecord(G.key);
 let target=info?.v||plan.cities[0]?.v||v3(.2,.5);
 if(rec){const rt=bioRuntime(G.key);let best=-1,bk=0;for(let k=0;k<GW*GH;k++)if(rt.inf[k]>best){best=rt.inf[k];bk=k}if(best>0&&!info)target=cellVec(bk%GW,Math.floor(bk/GW))}
 lookAt(target);G.wildV=target;
 if(surfaceBattlefieldReady()&&!d.landing)G.tool='landing';
}
function ensureCanvas(){
 const cw=surfaceCanvas.clientWidth,ch=surfaceCanvas.clientHeight;if(!cw||!ch)return false;
 const scale=Math.min(Math.min(2,window.devicePixelRatio||1),Math.sqrt(2.4e6/(cw*ch)));
 const w=Math.max(1,Math.round(cw*scale)),h=Math.max(1,Math.round(ch*scale));
 if(surfaceCanvas.width!==w||surfaceCanvas.height!==h){surfaceCanvas.width=w;surfaceCanvas.height=h;G.dirty=true}
 G.px=w/cw;G.ui=1.25*G.px;G.base=Math.min(w,h)*.465;G.cx=w/2;G.cy=h/2;const R=G.base*G.zoom;if(R!==G.R){G.R=R;G.dirty=true}
 return true;
}
const noRaf=()=>0;
function legacyRender(fn,now){const raf=window.requestAnimationFrame;window.requestAnimationFrame=noRaf;try{fn(now)}finally{window.requestAnimationFrame=raf}}
let clock=null;
const _renderSurface=renderSurface;
renderSurface=function(now){
 requestAnimationFrame(renderSurface);
 if(!surfaceEl.classList.contains('active')||surfacePlanet===null){clock=null;return}
 document.body.classList.toggle('gw-street',false);
 const tactical=surfaceBattle||surfaceAftermath||surfaceBattlefieldReady();
 if(G.street&&!tactical){legacyRender(_renderSurface,now);G.img=null;document.body.classList.add('gw-street');return}
 if(G.key!==keyOf(surfaceSystem,surfacePlanet))initGlobe(surfaceSystem,surfacePlanet);
 if(!ensureCanvas())return;
 const delta=clock===null||!Number.isFinite(now)?0:Math.min(.05,Math.max(0,(now-clock)/1000));clock=Number.isFinite(now)?now:null;
 G.time+=delta;
 if(refineTexture(G.tex))G.dirty=true;
 if(!G.drag&&(Math.abs(G.vel.x)>.05||Math.abs(G.vel.y)>.05)){rotateView(G.vel.x/G.R,G.vel.y/G.R);G.vel.x*=.9;G.vel.y*=.9}
 stepAnim();
 const nr=G.base*G.zoom;if(nr!==G.R){G.R=nr;G.dirty=true;G.lastMove=performance.now()}
 if(surfaceBattle&&!surfacePaused)advanceGroundFront(surfaceBattle,delta);
 const W=surfaceCanvas.width,H=surfaceCanvas.height;
 const moving=G.drag||!!G.anim||Math.abs(G.vel.x)>.05||Math.abs(G.vel.y)>.05||performance.now()-(G.lastMove||0)<180;
 const qHi=Math.min(1,Math.sqrt(9e5/(W*H))),qLo=Math.min(qHi,Math.sqrt(2.6e5/(W*H)));
 if(G.dirty||!G.img||(!moving&&G.layerQ!==qHi))renderGlobePixels(moving?qLo:qHi);
 sx.imageSmoothingEnabled=G.layerQ<.75;sx.drawImage(G.layer,0,0,W,H);sx.imageSmoothingEnabled=false;
 const d=surfaceData(surfaceSystem,surfacePlanet),plan=cityPlan(surfaceSystem,surfacePlanet),rt=bioRuntime(G.key);
 markSiegeTiles(plan,d);
 drawCities(plan,rt);if(window.__surfaceMarks)window.__surfaceMarks(proj,sx,G.time,F);
 const phase=surfaceBattle||surfaceAftermath,sb=phase?.siege?phase:siegePreview(d);
 if(sb)drawSiege(sb,d);
 drawBio(rt);drawSquads(rt?.rec);
 if(wildLanding&&G.wildV&&!tactical){const q=proj(G.wildV);if(q.c>.05){const ph=(G.time*1.2)%1;sx.strokeStyle='rgba(255,120,120,'+(1-ph).toFixed(2)+')';sx.lineWidth=F(2);sx.beginPath();sx.arc(q.x,q.y,F(6)+ph*F(18),0,TAU);sx.stroke();sx.fillStyle='#ff8e85';sx.font=F(9)+'px monospace';sx.textAlign='center';sx.fillText('☣ Atterraggio',q.x,q.y-F(28))}}
 drawHud(W,H);
 renderSurfaceIdentity(planetOf(G.si,G.pi),W);
 if(surfaceBattle&&(surfaceBattle.elapsed>=surfaceBattle.duration||!surfaceBattle.friendly.live||(!surfaceBattle.siege&&!surfaceBattle.hostile.live)||surfaceBattle.control.every(v=>v>=100)))settleGroundBattle();
};

/* ================= INPUT ================= */
const touches=new Map();let gesture=null,lastTap=0,lastTapPos=null;
function canvasPt(e){const r=surfaceCanvas.getBoundingClientRect();return {x:(e.clientX-r.left)*surfaceCanvas.width/r.width,y:(e.clientY-r.top)*surfaceCanvas.height/r.height}}
function globeActive(){return surfaceEl.classList.contains('active')&&!G.street}
surfaceCanvas.addEventListener('pointerdown',e=>{
 if(!globeActive())return;e.preventDefault();surfaceCanvas.setPointerCapture?.(e.pointerId);
 const p=canvasPt(e);touches.set(e.pointerId,{...p,sx:p.x,sy:p.y,t:performance.now(),moved:false});G.drag=true;G.anim=null;G.vel.x=G.vel.y=0;
 if(touches.size===2){const [a,b]=[...touches.values()];gesture={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};for(const t of touches.values())t.moved=true}
});
surfaceCanvas.addEventListener('pointermove',e=>{
 const t=touches.get(e.pointerId);if(!t||!globeActive())return;e.preventDefault();
 const p=canvasPt(e),dx=p.x-t.x,dy=p.y-t.y;
 if(Math.hypot(p.x-t.sx,p.y-t.sy)>6*(G.px||1))t.moved=true;
 t.x=p.x;t.y=p.y;
 if(touches.size===1){if(t.moved){rotateView(dx/G.R,dy/G.R);G.vel.x=dx;G.vel.y=dy}}
 else if(touches.size===2&&gesture){const [a,b]=[...touches.values()],dd=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  if(gesture.d>0)zoomAt(mx,my,dd/gesture.d);rotateView((mx-gesture.mx)/G.R,(my-gesture.my)/G.R);gesture={d:dd,mx,my}}
});
function endTouch(e,cancel){
 const t=touches.get(e.pointerId);if(!t)return;touches.delete(e.pointerId);if(touches.size<2)gesture=null;if(!touches.size)G.drag=false;
 if(cancel||t.moved||touches.size||performance.now()-t.t>500)return;
 const now=performance.now();
 if(now-lastTap<320&&lastTapPos&&Math.hypot(lastTapPos.x-t.x,lastTapPos.y-t.y)<24*(G.px||1)){lastTap=0;const w=unproj(t.x,t.y);if(w)focusOn(w,clamp(G.zoom*2.2,1,42));return}
 lastTap=now;lastTapPos={x:t.x,y:t.y};
 globeTap(t.x,t.y);
}
surfaceCanvas.addEventListener('pointerup',e=>endTouch(e,false));
surfaceCanvas.addEventListener('pointercancel',e=>endTouch(e,true));
surfaceCanvas.addEventListener('wheel',e=>{if(!globeActive())return;e.preventDefault();const p=canvasPt(e);zoomAt(p.x,p.y,Math.exp(-e.deltaY*.0016))},{passive:false});
function globeTap(x,y){
 const w=unproj(x,y),si=G.si,pi=G.pi,p=planetOf(si,pi),d=surfaceData(si,pi);
 if(!w){G.selCity=-1;globePanel();return}
 const ready=surfaceBattlefieldReady()&&!surfaceBattle,tool=G.tool||(ready?'landing':null);
 if(tool==='infect'){if(releaseInvasive(w,G.toolArg))G.tool=null;globePanel();return}
 if(tool==='counter'){if(releaseCounter(w,G.toolArg))G.tool=null;globePanel();return}
 if(tool==='cleanse'){if(deployCleansers(w,G.toolArg))G.tool=null;globePanel();return}
 const city=hitCity(x,y);
 if(tool==='landing'){
  if(city>=0&&!(d.landing&&ang(v3(d.landing.lat,d.landing.lon),cityPlan(si,pi).cities[city].v)<.5*DEG)){
   G.selCity=city;if(d.landing){d.landing.city=city;toast('Obiettivo: '+cityPlan(si,pi).cities[city].name)}else{d.landing={city,lat:0,lon:0};if(!suggestLanding(si,pi,d))delete d.landing;else toast('Obiettivo '+cityPlan(si,pi).cities[city].name+' · sbarco suggerito')}
   previewCache=null;save(0,false);globePanel();return}
  const t=terrainAt(si,p,w);
  if(t.kind===1){toast('Acqua profonda: scegli la terraferma');return}
  if(t.kind===2){toast('Colata di lava: impossibile sbarcare');return}
  const ll=latlon(w),plan=cityPlan(si,pi);
  d.landing={lat:ll.lat,lon:ll.lon,city:d.landing?.city??nearestCity(plan,w)};
  if(ang(w,plan.cities[d.landing.city].v)>40*DEG)d.landing.city=nearestCity(plan,w);
  if(ang(w,plan.cities[d.landing.city].v)>25*DEG){toast('Troppo lontano dalla città obiettivo: sbarca entro 25°');delete d.landing;globePanel();return}
  previewCache=null;G.tool=null;save(0,false);
  const info=landingInfo(si,pi,d);toast('📍 Sbarco: '+info.terrain+' · '+info.city.name);globePanel();return;
 }
 const tileHit=hitTile(x,y);
 if(tileHit&&surfaceBattle?.siege&&tileHit.city.index===surfaceBattle.siege.city){const S=surfaceBattle.siege,st=S.tiles[tileHit.city.tiles.indexOf(tileHit.tile)];if(st&&st.type==='defense'&&st.hp>0){S.focus=S.focus===st.i?null:st.i;toast(S.focus===null?'Bersaglio automatico':'🎯 Fuoco concentrato su '+DEF_TYPES[st.def].name);return}}
 if(tileHit&&tileHit.tile.type==='factory'&&!(tileHit.tile.ruin||tileHit.tile._down)&&!surfaceBattle&&window.yardClick&&window.yardClick(si,pi,tileHit.tile))return;
 if(tileHit){const m=tileHit.tile.ruin||tileHit.tile._down?'ruin':tileHit.tile.type,D=m==='defense'?DEF_TYPES[tileHit.tile.def]:null;toast(D?D.icon+' '+D.name+' · '+tileHit.city.name+' — '+D.desc:(MOD[m]?.icon||'🏚️')+' '+(MOD[m]?.label||'Macerie')+' · '+tileHit.city.name+' — '+MOD_DESC[m]);G.selCity=tileHit.city.index;globePanel();return}
 G.selCity=city;globePanel();
 if(city>=0){const c=cityPlan(si,pi).cities[city];if(G.zoom<3)focusOn(c.v,Math.max(G.zoom,3.4))}
}

/* ================= DOM: toolbar, panel ================= */
const wrapEl=document.createElement('div');wrapEl.id='globeWrap';
surfaceCanvas.parentNode.insertBefore(wrapEl,surfaceCanvas);wrapEl.appendChild(surfaceCanvas);
const tools=document.createElement('div');tools.id='globeTools';
tools.innerHTML='<button type="button" data-gt="in" aria-label="Ingrandisci">＋</button><button type="button" data-gt="out" aria-label="Riduci">－</button><button type="button" data-gt="center" aria-label="Centra">◎</button><button type="button" data-gt="north" aria-label="Allinea il nord">N</button><button type="button" data-gt="street" aria-label="Vista strada">🏙</button><button type="button" data-gt="bio" aria-label="Guerra biologica">☣</button><button type="button" data-gt="panel" aria-label="Riduci pannello">▾</button>';
wrapEl.appendChild(tools);
tools.addEventListener('click',e=>{
 const b=e.target.closest('[data-gt]');if(!b)return;const a=b.dataset.gt;
 if(a==='street'){if(surfaceBattle||surfaceAftermath||surfaceBattlefieldReady()){toast('Vista strada non disponibile durante l’assalto');return}G.street=!G.street;G.dirty=true;b.setAttribute('aria-pressed',String(G.street));return}
 if(G.street&&a!=='panel'&&a!=='bio'){G.street=false;tools.querySelector('[data-gt="street"]').setAttribute('aria-pressed','false')}
 if(a==='in')zoomAt(G.cx,G.cy,1.6);
 else if(a==='out')zoomAt(G.cx,G.cy,1/1.6);
 else if(a==='north'){const c=unproj(G.cx,G.cy)||[0,0,1];focusOn(c,null,[0,1,0])}
 else if(a==='center'){const phase=surfaceBattle||surfaceAftermath,d=surfaceData(G.si,G.pi),plan=cityPlan(G.si,G.pi);
  if(phase?.siege)siegeFocus(phase.siege);
  else if(d.landing&&surfaceBattlefieldReady()&&siegePreview(d))siegeFocus(siegePreview(d).siege);
  else if(G.selCity>=0&&plan.cities[G.selCity])focusOn(plan.cities[G.selCity].v,Math.max(G.zoom,4));
  else focusOn(plan.cities[0]?.v||[0,0,1],1)}
 else if(a==='bio'){G.bioOpen=true;G.panelMin=false;document.body.classList.remove('gw-panel-min');globePanel();$('surfaceInfo')?.scrollTo({top:0,behavior:'smooth'})}
 else if(a==='panel'){G.panelMin=!G.panelMin;document.body.classList.toggle('gw-panel-min',G.panelMin);b.textContent=G.panelMin?'▴':'▾'}
});
function bioStatusText(rec){
 if(!rec)return 'Nessuna infezione rilevata';
 return esc(rec.strain.name)+' · Diffusione '+Math.round(rec.cover*100)+'% · Città '+Math.round(rec.cityInf*100)+'% · Vittime '+fmt(rec.killed||0)+(rec.ctrStrain?' · 🛡 '+esc(rec.ctrStrain.name):'')+(rec.squads.length?' · 🪖 '+rec.squads.length+' squadre':'');
}
function updateBioStatus(){const e=$('gwBioStatus');if(e)e.innerHTML=bioStatusText(bioRecord(G.key))}
function globePanel(){
 if(surfacePlanet===null||!surfaceEl.classList.contains('active'))return;
 const info=$('surfaceInfo');if(!info)return;
 info.querySelector('.gw-box')?.remove();
 if(G.key!==keyOf(surfaceSystem,surfacePlanet))initGlobe(surfaceSystem,surfacePlanet);
 const si=G.si,pi=G.pi,key=G.key,p=planetOf(si,pi),d=surfaceData(si,pi),plan=cityPlan(si,pi),owned=state.owned.includes(key),ready=surfaceBattlefieldReady(),rec=bioRecord(key);
 let html='';
 if(G.tool&&G.tool!=='landing')html+='<div class="gw-tool">'+({infect:'☣ Tocca il globo dove rilasciare il ceppo',counter:'🛡 Tocca la zona infetta per il contro-organismo',cleanse:'🪖 Tocca il punto di schieramento della bonifica'}[G.tool])+' <button type="button" data-gw="cancel">Annulla</button></div>';
 if(ready&&!surfaceBattle){
  const li=landingInfo(si,pi,d);
  html+='<div class="gw-landing"><b>📍 Punto di sbarco</b> '+(li?esc(li.terrain)+' · '+(li.dist/DEG).toFixed(1)+'° da '+(li.city.capital?'★ ':'')+esc(li.city.name)+' · '+benefitText[li.benefit]:'<span class="gw-warn">Tocca la terraferma sul globo</span>')+
   (li?'<br><small>'+approachText[li.approach]+'<br>Difese della città: '+siegeDefenseSummary(li.city.tiles)+' · Difensori '+groundGarrison().reduce((a,b)=>a+b,0)+' · Tua artiglieria '+cannonTypes.reduce((a,t)=>a+cannonInit()[t.id],0)+'</small>':'')+
   '<div class="gw-row"><button type="button" data-gw="suggest">Suggerisci sbarco</button>'+(li?'<button type="button" data-gw="focusLz">Centra LZ</button>':'')+'</div></div>';
 }else if((surfaceBattle||surfaceAftermath)?.siege){const S=(surfaceBattle||surfaceAftermath).siege;html+='<div class="gw-landing"><small>🎯 Obiettivo '+esc(S.info.city.name)+' · '+esc(S.info.terrain)+'<br>Difese: '+siegeDefenseSummary(S.tiles)+'<br>Tocca una difesa sul globo per concentrare il fuoco</small></div>'}
 if(!surfaceBattle&&!surfaceAftermath)html+='<div class="gw-row"><button type="button" data-gw="fortress">🏔️ Visita la fortezza</button></div>';
 const city=plan.cities[G.selCity];
 if(city){
  const mods=MOD_ORDER.filter(t=>city.mods[t]).map(t=>'<span class="gw-mod" title="'+MOD_DESC[t]+'">'+MOD[t].icon+' '+MOD[t].label+' '+city.mods[t]+'</span>').join('');
  html+='<div class="gw-city"><b>'+(city.capital?'★ ':'')+esc(city.name)+'</b> · '+city.level+' · '+(owned?'Tuo territorio':p.owner>=0?esc(civs[p.owner]?.name||''):'Indipendente')+
   '<br><small>Abitanti ~'+fmt(city.pop)+' · '+city.tiles.length+' moduli'+(owned&&d.inherited&&city.capital?' (inclusi edifici preesistenti)':'')+' · Danni '+(d.damage||0)+'%'+(rec&&rt_cityInf(rec,city.index)?' · ☣ '+rt_cityInf(rec,city.index)+'% infetta':'')+'</small><div class="gw-mods">'+mods+'</div>'+(city.mods.defense?'<small>Difese: '+siegeDefenseSummary(city.tiles.map(t=>({type:t.type,def:t.def,hp:t.ruin||t._down?0:1})))+'</small>':'')+(owned?'<div class="gw-row">'+Object.entries(DEF_TYPES).map(([k,D])=>'<button type="button" data-gw-def="'+k+'" title="'+D.desc+'">'+D.icon+' '+D.name+' '+(D.cost+Object.values(d.defMods||{}).reduce((a,b)=>a+b,0)*40)+' cr</button>').join('')+'</div>':'')+'<div class="gw-row">'+
   (owned?'<button type="button" data-gw="build">🏗️ Costruisci moduli</button><button type="button" data-gw="filter">🧫 Biofiltro '+(240+(d.bioFilter||0)*180)+' cr</button>':'')+
   (ready&&!surfaceBattle?'<button type="button" data-gw="target">🎯 Obiettivo d’assalto</button>':'')+
   (!ready&&!surfaceBattle&&!surfaceAftermath?'<button type="button" data-gw="street">🏙 Vista strada</button>':'')+'</div></div>';
 }else if(plan.cities.length&&!ready)html+='<div class="gw-hint">Trascina per ruotare · pizzica o ＋/－ per lo zoom · tocca una città per i suoi moduli</div>';
 const inv=(state.bioStrains||[]).filter(s=>s.kind==='invasive'&&s.doses>0),cnt=(state.bioStrains||[]).filter(s=>s.kind==='counter'&&s.doses>0);
 groundInit();const types=groundTypes.map((t,i)=>({t,i})).filter(({i})=>(state.army[i]||0)>0&&i!==4||i===4&&(state.army[4]||0)>0);
 html+='<details class="gw-bio"'+(G.bioOpen||rec?' open':'')+'><summary>☣ Guerra biologica · <span id="gwBioStatus">'+bioStatusText(rec)+'</span></summary>'+
  (!owned&&si!==charterSystemId?'<div class="gw-row"><select id="gwInv">'+(inv.length?inv.map(s=>'<option value="'+s.id+'">'+esc(s.name)+' ×'+s.doses+'</option>').join(''):'<option value="">Nessun ceppo invasivo</option>')+'</select><button type="button" data-gw="infect"'+(inv.length?'':' disabled')+'>☣ Rilascia</button></div>':'')+
  (rec?'<div class="gw-row"><select id="gwCtr">'+(cnt.length?cnt.map(s=>'<option value="'+s.id+'">'+esc(s.name)+' ×'+s.doses+'</option>').join(''):'<option value="">Nessun contro-organismo</option>')+'</select><button type="button" data-gw="counter"'+(cnt.length?'':' disabled')+'>🛡 Contro-organismo</button></div>'+
   '<div class="gw-row"><select id="gwSqType">'+(types.length?types.map(({t,i})=>'<option value="'+i+'">'+esc(t.name)+' ('+state.army[i]+')</option>').join(''):'<option value="">Nessuna truppa</option>')+'</select><select id="gwSqN"><option>1</option><option>3</option><option selected>5</option><option>10</option></select><button type="button" data-gw="cleanse"'+(types.length?'':' disabled')+'>🪖 Bonifica</button></div>'
   +(rec.squads.length?'<div class="gw-row"><button type="button" data-gw="recall">↩ Richiama le squadre</button></div>':''):'')+
  (owned?'<small>Difese della colonia: biofiltri Liv. '+(d.bioFilter||0)+' · difese Liv. '+(state.colonies?.[key]?.defense||0)+'</small>':'')+
  '<div class="gw-row"><button type="button" data-gw="lab">🧬 Laboratorio ceppi</button></div></details>';
 const box=document.createElement('div');box.className='gw-box';box.innerHTML=html;info.prepend(box);
 const sb=surfaceBattle||surfaceAftermath;info.querySelectorAll('.front-status span').forEach(sp=>{if(/^Settori/.test(sp.textContent))sp.textContent='Città conquistata '+Math.round(sb?.control?.[0]??(d.assault?.capTiles?.length?d.assault.progress||0:0))+'%'});
 box.querySelector('details')?.addEventListener('toggle',e=>{G.bioOpen=e.target.open});
 box.querySelectorAll('[data-gw-def]').forEach(b=>b.onclick=()=>buildDefense(si,pi,b.dataset.gwDef));
 box.querySelectorAll('[data-gw]').forEach(b=>b.onclick=()=>{
  const a=b.dataset.gw;
  if(a==='cancel'){G.tool=null}
  else if(a==='suggest'){if(suggestLanding(si,pi,d)){previewCache=null;save(0,false);const pb=siegePreview(d);if(pb)siegeFocus(pb.siege)}else toast('Nessuna zona adatta vicino alla città')}
  else if(a==='focusLz'&&d.landing){const pb=siegePreview(d);if(pb)siegeFocus(pb.siege)}
  else if(a==='build'){infrastructureMenu();return}
  else if(a==='filter'){buildBioFilter(si,pi);return}
  else if(a==='target'&&city){if(d.landing)d.landing.city=city.index;else{d.landing={city:city.index,lat:0,lon:0};if(!suggestLanding(si,pi,d))delete d.landing}previewCache=null;save(0,false)}
  else if(a==='street'){G.street=true;tools.querySelector('[data-gt="street"]').setAttribute('aria-pressed','true')}
  else if(a==='infect'){const id=$('gwInv')?.value;if(!id)return;G.tool='infect';G.toolArg=id;toast('Tocca il globo dove rilasciare il ceppo')}
  else if(a==='counter'){const id=$('gwCtr')?.value;if(!id)return;G.tool='counter';G.toolArg=id;toast('Tocca la zona da proteggere')}
  else if(a==='cleanse'){const t=$('gwSqType')?.value;if(t==='')return;G.tool='cleanse';G.toolArg={type:Number(t),count:Number($('gwSqN')?.value||5)};toast('Tocca dove schierare la squadra')}
  else if(a==='recall'&&rec){for(const sq of rec.squads)returnSquad(sq);rec.squads=[];save(0,false);toast('Squadre rientrate')}
  else if(a==='lab'){bioLabMenu();return}
  else if(a==='fortress'){window.visitSurfaceFortress?.();return}
  globePanel();
 });
}
function rt_cityInf(rec,ci){const rt=bioRuntime(G.key);if(!rt)return 0;let t=0,n=0;for(let k=0;k<GW*GH;k++)if(rt.city[k]===ci){n++;t+=rt.inf[k]}return n?Math.round(t/n/2.55):0}
const _surfaceMenu=surfaceMenu;
surfaceMenu=function(){_surfaceMenu();try{globePanel()}catch(e){console.error(e)}};
const _landPlanet=landPlanet;
landPlanet=function(si,pi){G.key=null;G.street=false;tools.querySelector('[data-gt="street"]')?.setAttribute('aria-pressed','false');_landPlanet(si,pi);const p=planetOf(si,pi),t=$('surfaceTitle');if(p&&t&&surfaceEl.classList.contains('active'))t.textContent='🪐 '+p.name+' • '+variantName(si,p)};

/* ---------- stato biologico nella scheda del pianeta ---------- */
const _showLoc=showLocation;
showLocation=function(a,report=null){
 _showLoc(a,report);
 const p=a?.p;if(!p)return;const rec=bioRecord(keyOf(state.system,p.id)),panelEl=document.getElementById('panel');if(!rec||!panelEl)return;
 const el=document.createElement('p');el.className='biohazard';el.innerHTML='☣ Emergenza biologica · '+bioStatusText(rec);
 panelEl.querySelector('.chips')?.after(el);
};

/* ================= BATTAGLIE NAVALI: HUD SULLA MAPPA ================= */
let hudMin=false;
const _showBattle=showBattle;
showBattle=function(){
 _showBattle();
 const el=document.getElementById('battleHud');if(!el||el.hidden)return;
 el.classList.toggle('bh-min',hudMin);
 const title=el.querySelector('.bh-title');
 if(title&&!title.querySelector('.bh-fold')){const b=document.createElement('button');b.type='button';b.className='bh-fold';b.textContent=hudMin?'▴ Comandi':'▾ Riduci';
  b.onclick=()=>{hudMin=!hudMin;el.classList.toggle('bh-min',hudMin);b.textContent=hudMin?'▴ Comandi':'▾ Riduci';if(battle)focusBattleCamera(battle)};title.appendChild(b)}
};
if(typeof showBoarding==='function'){
 const _showBoarding=showBoarding;
 showBoarding=function(b){
  if(overlay.classList.contains('show'))close();
  const om=openMenu;
  openMenu=function(key,show,html){renderBattleHud('<div class="bh-board">'+html.replace('<h2>','<div class="bh-title"><b>').replace('</h2>','</b></div>')+'</div>')};
  try{_showBoarding(b)}finally{openMenu=om}
 };
}

/* ================= GALASSIA SILENTE · FORESTA OSCURA · CAMMINATORI DEL VUOTO ================= */
const PLAY_GOAL=10*3600*1000;
const raceOf=k=>DARK_RACES.find(r=>r.key===k);
const decorName=DG.gal.name;
let bridging=false;
function dgState(){
 const d=state.darkGalaxy;if(!d)return null;
 d.exposure??=0;d.races??={};for(const r of DARK_RACES)d.races[r.key]??={revealed:false,truce:false,wiped:false,pending:false};
 d.strikes??=[];d.protected??=[];return d;
}
function inDark(){return DG.generated&&isDarkSystem(state.system)}
function dgUnlocked(){return !!state.galaxies?.[2]?.open&&DG.generated}
function galaxyOpen(gi){return !!state.galaxies?.[gi]?.open&&!!GX[gi]}
function galaxyCrossed(gi){return !!state.galaxies?.[gi]?.crossed}
function hasGateTech(){return !!state.gateTech}
function playOk(){return (state.playtime||0)>=PLAY_GOAL}
function playLeft(){const ms=Math.max(0,PLAY_GOAL-(state.playtime||0)),m=Math.ceil(ms/60000);return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'}
function galacticControl(){
 let np=0,nm=0,pop=0,mine=0;
 for(const s of systems){if(s.dark)continue;for(const p of s.planets){if(p.gone)continue;const owned=state.owned.includes(s.id+':'+p.id);
  if(p.population>0||owned){np++;pop+=Math.max(0,p.population);if(owned){nm++;mine+=Math.max(0,p.population)}}}}
 const a=np?nm/np:0,b=pop?mine/pop:0;return {planets:a,pop:b,value:Math.max(a,b),nm,np};
}
function dgSync(){
 if(state.darkGalaxy?.unlocked&&!state.galaxies?.[2]){state.galaxies={...(state.galaxies||{}),2:{open:true,crossed:!!state.darkGalaxy.crossed,kind:'dark'}}}
 for(const [gi,g] of Object.entries(state.galaxies||{})){if(!GX[gi]&&g.seed){generateGalaxy(Number(gi),g.seed,g.kind)}}
 for(const g of neighbourGalaxies){g.origName??=g.name;const x=GX[g.id];g.name=x&&galaxyOpen(g.id)?x.name+' · '+GALAXY_KINDS[x.kind].label:g.origName}
 if(dgUnlocked())silenceCivIndex();
}
function registerGalaxy(gi,seed,kind){
 let list=[];try{list=JSON.parse(localStorage.getItem('pixelUniverseGalaxies')||'[]')}catch(e){}
 if(!list.some(x=>x.gi===gi)){list.push({gi,seed,kind});try{localStorage.setItem('pixelUniverseGalaxies',JSON.stringify(list))}catch(e){}}
}
function openGalaxy(gi){
 if(galaxyOpen(gi))return;
 if(!hasGateTech()){toast('Serve la tecnologia dei viaggi intergalattici');return}
 if(!playOk()){toast('Il varco non è ancora stabile: mancano '+playLeft()+' di gioco');return}
 let g=GX[gi];
 if(!g){const seed=((hash(Date.now()%2147483647)^hash(state.day*7919+gi*131))>>>0)||(12345+gi);
  const pool=['morente','sciame','reliquia'],kind=gi===2?'dark':pool[hash(seed)%pool.length];
  g=generateGalaxy(gi,seed,kind);registerGalaxy(gi,seed,kind)}
 state.galaxies??={};state.galaxies[gi]={open:true,crossed:false,kind:g.kind,seed:g.seed,day:state.day};
 if(g.kind==='dark'){state.darkGalaxy={...(state.darkGalaxy||{}),unlocked:true,seed:g.seed,name:g.name,day:state.day};dgState()}
 if(!state.discovered.includes(g.bridgeHome))state.discovered.push(g.bridgeHome);
 dgSync();log('🌌 Aperto un varco verso '+g.name+' · '+GALAXY_KINDS[g.kind].label);save(0,false);
 openMenu('galaxyOpened',intergalacticMenu,'<h2>🌌 '+esc(g.name)+'</h2><p><b>'+GALAXY_KINDS[g.kind].label+'</b>. '+GALAXY_KINDS[g.kind].desc+'</p><p class="muted">Il varco parte da '+esc(systems[g.bridgeHome].name)+' e arriva a '+esc(systems[g.entry].name)+'. Ogni attraversamento costa 1500 cr.</p><div class="chips">'+btn('🌌 Oltre la galassia',intergalacticMenu)+'</div>');
}
function addExposure(n){const d=dgState();if(!d?.unlocked||!inDark())return;if(state.day<(d.sigilloUntil||0))return;d.exposure=clamp(d.exposure+n,0,100)}
function darkOwnedKeys(){return state.owned.filter(k=>isDarkSystem(Number(k.split(':')[0])))}
/* ---------- distruzione planetaria (colpi oscuri) ---------- */
function destroyDarkPlanet(si,p,source){
 if(!p||p.gone)return;
 const key=si+':'+p.id,e=expansion();e.worlds[key]='destroyed';
 if(si===state.system){const end=planetPos(p);planetRay={system:si,from:{x:end.x+(Math.random()-.5)*4000,y:end.y-3000},end,radius:p.size*systemPlanetScale,destroy:true,start:state.playtime}}
 p.gone=true;p.population=0;p.owner=-1;p.stock.fill(0);
 if(typeof ecologyState==='function')ecologyState().worlds[key]={cleared:true};
 state.owned=state.owned.filter(k=>k!==key);
 for(const area of [state.colonies,state.demographics,state.surfaceWorlds,state.planetIdentity,state.occupations,state.orbitalWins,state.governance?.assignments,e.defenses,e.production,state.bioWar])if(area)delete area[key];
 if(state.target?.kind==='planet'&&state.target.id===p.id&&si===state.system){state.target=null;state.autopilot=false}
 if(state.docked?.kind==='planet'&&state.docked.id===p.id&&si===state.system)state.docked=null;
 walkerSite(si,'destroyed');log('☄️ '+p.name+' è stato cancellato'+(source?' · '+source:''));
}
/* ---------- rilevamento e colpi ---------- */
function dtoast(m){if(inDark())toast(m)}
function scheduleStrike(r,si,pi,eta=null){
 const d=dgState(),rs=d.races[r.key];
 if(r.strike==='eco'){d.exposure=clamp(d.exposure+28,0,100);d.echoBoost=state.day+4;rs.revealed||(rs.heard=true);
  log('📡 Gli Echeidi ti hanno sentito e ripetono la tua posizione a tutta la galassia');dtoast('📡 Qualcuno ripete la tua posizione nel buio. La firma sale.');return}
 const days=eta??(r.eta[0]+Math.floor(Math.random()*(r.eta[1]-r.eta[0]+1)));
 d.strikes.push({race:r.key,system:si,planet:pi,day:state.day+days,kind:r.strike});rs.pending=true;
 const where=systems[si].name+(pi!=null?' · '+systems[si].planets[pi]?.name:'');
 log('⚠️ Firma rilevata: '+(rs.revealed?r.weapon+' dei '+r.name:'oggetto non identificato')+' in arrivo su '+where+' tra '+days+' giorni');
 dtoast('⚠️ Ti hanno sentito. '+(rs.revealed?r.weapon+' in arrivo':'Qualcosa sta arrivando')+' su '+where+' tra '+days+' g');
}
function darkBattle(cfg){if(battle&&!battle.result)return false;deployBattle({enemy:-1,carrier:false,carrierLevel:0,shipRole:'Militare',npcSeed:7,...cfg});return true}
function executeStrike(st){
 const d=dgState(),r=raceOf(st.race),rs=d.races[st.race];rs.pending=false;
 if(d.decoy&&d.decoy.until>=state.day&&d.decoy.from===st.system&&st.kind!=='purge'){dtoast('🎣 L’esca ha deviato il colpo su '+systems[d.decoy.to].name);log('🎣 L’esca ha attirato '+(rs.revealed?'la '+r.weapon:'il colpo')+' su '+systems[d.decoy.to].name);st.system=d.decoy.to;st.planet=null}
 const sys=systems[st.system],present=state.system===st.system;
 const tp=st.planet!=null?sys.planets[st.planet]:null;
 if(tp&&d.protected.includes(st.system+':'+tp.id)){d.protected=d.protected.filter(k=>k!==st.system+':'+tp.id);dtoast('✧ Il Camminatore si è messo davanti al colpo. '+tp.name+' è salvo.');log('✧ Il Camminatore ha protetto '+tp.name);walkerSite(st.system,'shield');return}
 const pick=()=>tp&&!tp.gone?tp:sys.planets.filter(p=>!p.gone&&(p.population>0||state.owned.includes(st.system+':'+p.id))).sort((a,b)=>Number(state.owned.includes(st.system+':'+b.id))-Number(state.owned.includes(st.system+':'+a.id)))[0];
 if(st.kind==='purge'){
  const victim=raceOf(st.victim),vs=d.races[st.victim];
  for(const p of sys.planets)destroyDarkPlanet(st.system,p,'colpo di pulizia');
  vs.wiped=true;vs.truce=false;codexFind(darkSpeciesBase+DARK_RACES.indexOf(victim),[3]);
  for(const s of systems.slice(DG.start,DG.end))if(s.race===st.victim)for(const p of s.planets)if(!p.gone&&p.population>0)p.population=Math.floor(p.population*.3);
  log('🕳️ Le coordinate trasmesse sono state ascoltate: il sistema natale dei '+victim.name+' è stato cancellato');dtoast('🕳️ I '+victim.name+' sono stati cancellati da qualcuno nel buio');return;
 }
 if(st.kind==='goccia'){
  if(present){dtoast('💧 Una Goccia esce dal buio');darkBattle({kind:'darkStrike',name:'Goccia dei Taciti',count:1,hull:520,shield:260,power:44,color:'#e8f0ff',reward:1400});log('💧 La Goccia dei Taciti attacca la flotta')}
  else{const p=pick();if(p)destroyDarkPlanet(st.system,p,'Goccia dei Taciti')}
 }else if(st.kind==='lamina'){
  for(const p of sys.planets)destroyDarkPlanet(st.system,p,'Lamina degli Ossidiani');
  if(present){const loss=Math.round(state.credits*.25);state.credits-=loss;state.cargo=state.cargo.map(()=>0);dtoast('🟪 Una Lamina ha appiattito '+sys.name+'. La flotta sfugge per un soffio: −'+loss+' cr, stiva perduta');}
  else dtoast('🟪 '+sys.name+' è stato appiattito in due dimensioni');
 }else if(st.kind==='spore'){
  const owned=sys.planets.find(p=>!p.gone&&state.owned.includes(st.system+':'+p.id)),p=owned||pick();
  if(p&&!state.bioWar?.[st.system+':'+p.id]){
   const seed=hash(state.day*131+st.system);
   const strain={id:'nid'+seed,name:'Spore sterili dei Nidhari',kind:'invasive',spread:7,lethal:6,resist:7,climate:-1,color:'#8ad06a',creature:mkCreature(seed,3,'Spora Nidhari')};
   const rt=bioStart(st.system+':'+p.id,strain,'dark'),plan=cityPlan(st.system,p.id),c=plan.cities[0];
   const cell=c?cellOf(c.v):{i:GW>>1,j:GH>>1};seedCells(rt.inf,cell.i,cell.j,170,2);encodeBio(rt);
   dtoast('🍄 Spore sterili cadono su '+p.name);log('🍄 I Nidhari hanno seminato spore sterili su '+p.name);
  }
 }else if(st.kind==='pattuglia'){
  if(present){dtoast('🔴 Squadriglie delle Sentinelle in arrivo');darkBattle({kind:'darkStrike',name:'Sentinelle Spente',count:3,hull:170,shield:80,power:30,color:'#ff6a5a',reward:900})}
  else log('🔴 Le Sentinelle hanno pattugliato '+sys.name+' senza trovarti');
 }
 walkerSite(st.system,'strike');
}
function darkDaily(){
 const d=dgState();if(!d?.unlocked)return;
 const owned=darkOwnedKeys();
 if(owned.length>(d.ownedCount||0)){d.exposure=clamp(d.exposure+25*(owned.length-(d.ownedCount||0)),0,100);dtoast('🌑 Il tuo nuovo mondo brilla nel buio: la firma sale')}
 d.ownedCount=owned.length;
 if(state.day<(d.sigilloUntil||0))d.exposure=0;
 else{d.exposure+=inDark()?(d.silent?-5:3.5):-6;d.exposure+=owned.length*2;d.exposure=clamp(d.exposure,0,100)}
 const targets=[];if(inDark())targets.push({si:state.system,pi:state.docked?.kind==='planet'?state.docked.id:null});
 for(const k of owned){const [si,pi]=k.split(':').map(Number);targets.push({si,pi})}
 if(targets.length&&state.day>=(d.sigilloUntil||0))for(const r of DARK_RACES){
  const rs=d.races[r.key];if(rs.wiped||rs.truce||rs.pending)continue;
  const tg=targets[Math.floor(Math.random()*targets.length)];
  if(r.key==='sentinelle'&&systems[tg.si].race!=='sentinelle')continue;
  const boost=state.day<(d.echoBoost||0)?2:1;
  if(d.exposure>r.threshold&&Math.random()<(d.exposure-r.threshold)/110*boost)scheduleStrike(r,tg.si,tg.pi);
 }
 const due=d.strikes.filter(s=>s.day<=state.day);d.strikes=d.strikes.filter(s=>s.day>state.day);
 for(const s of due)try{executeStrike(s)}catch(e){console.error(e)}
}
function listenSilence(){
 const d=dgState();if(!inDark()){toast('Puoi ascoltare solo nella Black Forest');return}
 if(d.listenDay===state.day){toast('Hai già ascoltato oggi. Il silenzio va ascoltato con pazienza.');return}
 d.listenDay=state.day;
 const sys=current(),r=raceOf(sys.race),rs=d.races[r.key];
 if(rs.revealed){toast('🎧 Riconosci il respiro trattenuto dei '+r.name+'.');return}
 rs.tries=(rs.tries||0)+1; // v5.9.3: al terzo ascolto la razza si rivela sempre
 if(rs.tries>=3||Math.random()<.45+(d.silent?.25:0)){rs.revealed=true;codexFind(darkSpeciesBase+DARK_RACES.indexOf(r),[0,1]);const home=DG.homes[r.key];if(home!=null&&!state.discovered.includes(home))state.discovered.push(home);
  log('🎧 Nel silenzio hai riconosciuto i '+r.name+' · sistema natale '+systems[home].name);toast('🎧 Scoperti i '+r.name+': il loro sistema natale è '+systems[home].name)}
 else toast(rs.tries===1?'🎧 Solo silenzio. Ma un silenzio troppo perfetto per essere vuoto.':'🎧 Un respiro trattenuto, vicinissimo. Domani lo riconoscerai di sicuro.');
}
function threatenRace(key){
 const d=dgState(),r=raceOf(key),rs=d.races[key];if(!rs.revealed||rs.truce||rs.wiped)return;if(!inDark()){toast('Puoi farlo solo dalla Foresta Nera');return}
 if(!confirm('Minacciare i '+r.name+' di trasmettere le loro coordinate a tutta la galassia?'))return;
 if(Math.random()<.55+(d.broadcasts||0)*.12){rs.truce=true;codexFind(darkSpeciesBase+DARK_RACES.indexOf(r),[2]);
  const other=DARK_RACES.find(o=>o.key!==key&&!d.races[o.key].revealed&&!d.races[o.key].wiped);
  if(other){d.races[other.key].revealed=true;const h=DG.homes[other.key];if(!state.discovered.includes(h))state.discovered.push(h)}
  log('🤝 Patto del silenzio con i '+r.name+(other?' · in segno di buona fede rivelano i '+other.name:''));toast('🤝 I '+r.name+' accettano il Patto del silenzio'+(other?' e rivelano i '+other.name:''));
 }else{scheduleStrike(r,state.system,null,1);toast('Non ti credono. Hanno deciso di colpire per primi.')}
 save(0,false);intergalacticMenu();
}
function broadcastRace(key){
 const d=dgState(),r=raceOf(key),rs=d.races[key];if(!rs.revealed||rs.wiped)return;if(!inDark()){toast('Puoi farlo solo dalla Foresta Nera');return}
 if(!confirm('Trasmettere a tutta la galassia le coordinate dei '+r.name+'? Miliardi di esseri potrebbero essere cancellati, e anche la tua firma salirà.'))return;
 const hunter=DARK_RACES.find(o=>o.key!==key&&!d.races[o.key].wiped&&(o.key==='ossidiani'||o.key==='taciti'))||DARK_RACES.find(o=>o.key!==key&&!d.races[o.key].wiped);
 d.strikes.push({race:hunter.key,system:DG.homes[key],planet:null,day:state.day+2+Math.floor(Math.random()*4),kind:'purge',victim:key});
 d.broadcasts=(d.broadcasts||0)+1;rs.truce=false;d.exposure=clamp(d.exposure+20,0,100);
 log('📢 Hai trasmesso le coordinate dei '+r.name);toast('📢 Coordinate trasmesse. Ora qualcuno, nel buio, sta prendendo la mira.');save(0,false);intergalacticMenu();
}
function dropDecoy(){
 const d=dgState();if(!inDark()){toast('Le esche funzionano solo nella Foresta Nera');return}
 if(state.credits<700){toast('Servono 700 cr');return}
 const others=systems.slice(DG.start,DG.end).filter(s=>s.id!==state.system&&!s.planets.some(p=>state.owned.includes(s.id+':'+p.id)));
 state.credits-=700;d.exposure=clamp(d.exposure-35,0,100);d.decoy={from:state.system,to:others[Math.floor(Math.random()*others.length)].id,until:state.day+6};
 toast('🎣 Esca lanciata verso '+systems[d.decoy.to].name+' · firma −35');save(0,false);updateUI();intergalacticMenu();
}
function crossBridge(gi,out){
 const g=GX[gi],target=out?g.entry:g.bridgeHome;
 if(!shipCanJump(state.ships[0])){toast('Serve una nave con motore a salto');return}
 if(state.system!==(out?g.bridgeHome:g.entry)){toast('Raggiungi prima la soglia: '+systems[out?g.bridgeHome:g.entry].name);return}
 bridging=true;try{jump(target,1500)}finally{bridging=false}
 if(state.system!==target)return;
 if(out){const st=state.galaxies[gi];st.crossed=true;if(gi===2){const d=dgState();d.crossed=true}
  if(!state.discovered.includes(g.entry))state.discovered.push(g.entry);discoverSystem(g.entry,1400);
  if(!st.firstCross){st.firstCross=true;
   const text={dark:'Il salto termina in un silenzio totale. Nessun faro, nessun traffico, nessuna voce sulle frequenze. Eppure i pianeti qui intorno hanno città: le vedi, spente, dalle orbite.',
    morente:'Il cielo è sbagliato: metà delle stelle sono rosse e gonfie, altre sono già buie. Sulle frequenze di emergenza si sovrappongono migliaia di richieste di evacuazione.',
    sciame:'Dalle orbite vedi intere regioni dei pianeti coperte da una patina viva che pulsa. Le civiltà locali trasmettono bollettini di guerra contro qualcosa che non ha volto.',
    reliquia:'Nessun segnale vivo, ma ovunque strutture immense: anelli orbitali spezzati, città sepolte, macchine ferme da millenni. Qualcuna, al tuo passaggio, sembra accendersi un istante.'}[g.kind];
   openMenu('galaxyArrive',intergalacticMenu,'<h2>🌌 '+esc(g.name)+'</h2><p>'+text+'</p>'+(g.kind==='dark'?'<p class="muted">Consiglio del primo ufficiale: attivare la <b>modalità silenzio</b>, ascoltare prima di parlare, e non combattere se non è indispensabile.</p><div class="chips">'+btn('🔇 Attiva il silenzio',()=>{dgState().silent=true;intergalacticMenu()})+btn('Chiudi',close)+'</div>':'<div class="chips">'+btn('Chiudi',close)+'</div>'))}
 }
 save(0,false);
}
const _jumpD=jump;
jump=function(id,cost){
 const ga=galaxyOfSystem(id),gb=galaxyOfSystem(state.system);
 if(ga!==gb&&!bridging){
  if(ga!==-1&&!galaxyOpen(ga)||gb!==-1&&!galaxyOpen(gb)){toast('Nessuna rotta conosciuta verso quella galassia');return}
  toast('Tra due galassie si passa solo dal varco (🌌)');intergalacticMenu();return;
 }
 const was=state.system;_jumpD(id,cost);
 if(state.system!==was){if(inDark()&&!bridging)addExposure(5);onArrive(state.system)}
};
const _disc=discoverSystem;
discoverSystem=function(id,radius=0){
 const gi=galaxyOfSystem(id);if(gi!==-1&&!galaxyCrossed(gi))return [];
 const found=_disc(id,radius),bad=found.filter(s=>{const g=galaxyOfSystem(s.id);return g!==-1&&!galaxyCrossed(g)});
 if(bad.length){const set=new Set(bad.map(s=>s.id));state.discovered=state.discovered.filter(i=>!set.has(i))}
 const ok=found.filter(s=>!bad.includes(s));try{onDiscovered(ok)}catch(e){}return ok;
};
if(typeof nearestUnexplored==='function'){const _nu=nearestUnexplored;nearestUnexplored=function(from){const origin=systems[from]||current(),gi=galaxyOfSystem(origin.id);return systems.filter(s=>galaxyOfSystem(s.id)===gi&&!systemKnown(s.id)&&!(typeof captainAvoids==='function'&&captainAvoids(s.id))).sort((a,b)=>dist(a,origin)-dist(b,origin))[0]?.id}}
if(typeof createTraffic==='function'){const _ct=createTraffic;createTraffic=function(id){return galaxyOfSystem(id)!==-1?[]:_ct(id)}}
if(typeof galaxyTraffic==='function'){const _gt=galaxyTraffic;galaxyTraffic=function(){return _gt().filter(t=>galaxyOfSystem(t.from)===-1&&galaxyOfSystem(t.to)===-1)}}
const _shipSpeed=shipSpeed;shipSpeed=function(ship){const v=_shipSpeed(ship);return state.darkGalaxy?.silent&&inDark()?Math.round(v*.55):v};
const _market=market;market=function(p){if(inDark()&&!(p&&state.owned.includes(state.system+':'+p.id))){toast('Nessuno risponde. Qui nessuno commercia.');return}return _market(p)};
const _finishBattle=finishBattle;
finishBattle=function(outcome){
 const b=battle;_finishBattle(outcome);
 if(!b)return;
 if(isDarkSystem(b.system)){addExposure(outcome==='victory'?12:16);
  if(b.kind==='darkOrbital'&&outcome==='victory'){groundInit();state.orbitalWins[b.system+':'+b.planetId]=true;toast('Orbita conquistata: puoi sbarcare. Ma ora sanno dove sei.')}}
 walkerSite(b.system,'battle');
};
function darkAssault(p){
 if(!inRange(p)||battle&&!battle.result)return;
 const d=dgState(),r=raceOf(p.darkRace),rs=d.races[r.key];
 if(rs.truce&&!confirm('Hai un Patto del silenzio con i '+r.name+'. Attaccarli lo romperà. Procedere?'))return;
 if(!rs.truce&&!confirm('Attaccare un mondo nel buio rivelerà la tua posizione ai '+(rs.revealed?r.name:'suoi abitanti')+'. Procedere?'))return;
 rs.truce=false;rs.revealed=true;addExposure(20);
 if(!rs.pending&&!rs.wiped)scheduleStrike(r,state.system,p.id,1+Math.floor(Math.random()*2));
 darkBattle({kind:'darkOrbital',planetId:p.id,name:'Difese silenziose di '+p.name,count:Math.min(3,1+Math.floor(p.population/15000)),hull:130,shield:70,power:28,color:r.color,reward:600+Math.round(p.population/40)});
}
const _showLocD=showLocation;
showLocation=function(a,report=null){
 if(!inDark()){_showLocD(a,report);return}
 const p=a.p,d=dgState();
 if(p&&state.owned.includes(state.system+':'+p.id)){_showLocD(a,report);return}
 if(!p){
  const looted=d.looted?.[state.system];
  openMenu('darkStation:'+state.system,()=>showLocation(a,report),'<h2>Stazione spenta</h2><p>Una stazione intera, intatta e buia. Le luci di emergenza sono state disattivate dall’interno.</p><div class="chips">'+btn('✦ Raggiungi',()=>setTarget(a.pos,a.kind,null))+
   (looted?'':btn('🔦 Esplora i corridoi',()=>{if(!inRange(null))return;d.looted??={};d.looted[state.system]=true;const g=200+Math.floor(Math.random()*500);state.credits+=g;addExposure(3);toast('🔦 Recuperati materiali per '+g+' cr');showLocation(a,report)}))+btn('🎧 Ascolta il silenzio',listenSilence)+'</div>');return;
 }
 const r=raceOf(p.darkRace),rs=d.races[r.key],key=state.system+':'+p.id,orbit=!!state.orbitalWins?.[key];
 let html=planetCard(p);
 if(p.population>0)html+='<p>📡 '+(rs.revealed?'Mondo dei <b style="color:'+r.color+'">'+r.name+'</b> · '+(rs.wiped?'superstiti':rs.truce?'Patto del silenzio':'ostili')+'<br><small>'+r.doctrine+'</small>':'Nessun segnale. Il pianeta finge di essere disabitato: luci spente, orbite vuote, nessuna risposta.')+'</p>';
 else html+='<p class="muted">Mondo deserto. Forse lo è sempre stato.</p>';
 html+='<div class="chips">'+btn('✦ Raggiungi',()=>setTarget(a.pos,a.kind,p.id))+btn('🎧 Ascolta il silenzio',listenSilence);
 if(p.population>0&&!rs.revealed)html+=btn('🛰️ Sonda silenziosa',()=>{if(!inRange(p))return;rs.revealed=true;addExposure(4);codexFind(darkSpeciesBase+DARK_RACES.indexOf(r),[0]);const h=DG.homes[r.key];if(!state.discovered.includes(h))state.discovered.push(h);toast('🛰️ Abitanti identificati: '+r.name);showLocation(a,report)});
 if(p.population>0)html+=orbit?btn('🪖 Invasione terrestre',()=>landTroops(p)):btn('⚔️ Assalto orbitale',()=>darkAssault(p));
 if(!orbit)html+=btn('🌍 Atterra',()=>{addExposure(3);landPlanet(state.system,p.id)});
 html+=btn('🌌 Foresta Nera',intergalacticMenu)+'</div>';
 if(p.population<=0&&typeof colonizationControl==='function')html+=colonizationControl(p);
 const rec=state.bioWar?.[key];if(rec)html+='<p class="biohazard">☣ '+bioStatusText(rec)+'</p>';
 openMenu('darkLoc:'+key,()=>showLocation(a,report),html);
};
const _updateUID=updateUI;updateUI=function(){_updateUID();const gi=galaxyOfSystem(state.system);if(gi!==-1){const el=$('place');if(el)el.textContent=current().name+' • '+GX[gi].name+' ('+GALAXY_KINDS[GX[gi].kind].label.replace('Galassia ','')+')'}};
/* ================= CAMMINATORE DEL VUOTO ================= */
const SONG=['«Eravamo un coro di quattro miliardi di voci.»','«Cantavamo verso le stelle, perché credevamo che qualcuno avrebbe risposto.»','«Qualcuno rispose.»',
 '«La luce arrivò senza rumore e ci rese sottili come carta.»','«Restammo in pochi, e non più di carne: solo il canto, che non si può appiattire.»',
 '«Da allora camminiamo, raccogliendo gli echi di chi è stato zittito.»','«Quando il canto sarà intero, ricorderemo chi eravamo. E forse perdoneremo.»'];
function walker(){return state.walker}
function walkerPos(w=state.walker){
 if(!w)return null;const t=clamp((state.playtime-w.t0)/w.dur,0,1);
 if(w.phase==='travel')return {x:w.fx+(w.tx-w.fx)*t,y:w.fy+(w.ty-w.fy)*t,t};
 if(w.phase==='visit'){const s=systems[w.sys];return {x:s.x,y:s.y,t}}
 return {x:DG.gal.x,y:DG.gal.y,t};
}
function walkerSite(si,kind){const w=state.walker;if(!w||si==null)return;w.sites??=[];if(!w.sites.some(s=>s.si===si&&!s.taken)){w.sites.push({si,kind,day:state.day,taken:false});w.sites=w.sites.slice(-24)}}
function walkerStartTravel(toSys,toVoid=false){
 const w=state.walker,p=walkerPos(w)||{x:DG.gal.x,y:DG.gal.y};
 const tx=toVoid?DG.gal.x:systems[toSys].x,ty=toVoid?DG.gal.y:systems[toSys].y,dd=Math.hypot(tx-p.x,ty-p.y);
 Object.assign(w,{phase:'travel',fx:p.x,fy:p.y,tx,ty,toSys:toVoid?null:toSys,t0:state.playtime,dur:clamp(dd*12,60000,240000),companion:false});
}
function walkerPlan(){
 const w=state.walker,scorned=state.day<(w.scornedUntil||0);
 const homeIds=systems.filter(s=>galaxyOfSystem(s.id)===-1&&!s.planets.every(p=>p.gone)).map(s=>s.id),darkOk=dgUnlocked();
 if(Math.random()<.2){if(darkOk&&Math.random()<.6){const ds=systems.slice(DG.start,DG.end);walkerStartTravel(ds[Math.floor(Math.random()*ds.length)].id)}else walkerStartTravel(null,true);return}
 const sites=(w.sites||[]).filter(s=>!s.taken&&(galaxyOfSystem(s.si)===-1||darkOk&&isDarkSystem(s.si))&&!(scorned&&s.si===state.system));
 const here=w.sys!=null?systems[w.sys]:{x:w.fx,y:w.fy};
 if(sites.length){const s=sites.sort((a,b)=>dist(systems[a.si],here)-dist(systems[b.si],here))[0];walkerStartTravel(s.si);return}
 if(!scorned&&Math.random()<.35&&state.system!==w.sys){walkerStartTravel(state.system);return}
 const near=homeIds.map(id=>systems[id]).filter(s=>s.id!==w.sys).sort((a,b)=>dist(a,here)-dist(b,here)).slice(0,10);
 walkerStartTravel(near[Math.floor(Math.random()*near.length)].id);
}
function walkerArrive(){
 const w=state.walker;
 if(w.toSys==null){Object.assign(w,{phase:'away',t0:state.playtime,dur:90000+Math.random()*90000,sys:null});return}
 Object.assign(w,{phase:'visit',sys:w.toSys,t0:state.playtime,dur:150000+Math.random()*120000,asked:{},vy0:Math.random()-.5,vy1:Math.random()-.5,dir:Math.random()<.5?1:-1,revealed:false,companionTime:0});
 const site=(w.sites||[]).find(s=>s.si===w.sys&&!s.taken);
 if(site){site.taken=true;if(w.echoes<7){w.echoes++;w.song.push(SONG[w.echoes-1]);if(state.system===w.sys)toast('✧ Il Camminatore raccoglie un’eco: '+SONG[w.echoes-1])}if(w.echoes>=7&&!w.chorus)walkerChorus()}
 if(state.system===w.sys){toast('✧ Un Camminatore del Vuoto è entrato nel sistema');w.seen=true}
}
function walkerChorus(){
 const w=state.walker;w.chorus=true;
 const e=expansion(),destroyed=Object.entries(e.worlds||{}).filter(([,v])=>v==='destroyed').map(([k])=>k);
 if(destroyed.length){const key=destroyed[destroyed.length-1],[si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];
  if(p){delete e.worlds[key];p.gone=false;p.population=900;p.owner=-1;log('✧ Il canto completo dei Camminatori ha richiamato '+p.name+' dal nulla');}}
 log('✧ Il canto dei Camminatori è completo');toast('✧ Il canto dei Camminatori è completo. Una luce attraversa le due galassie.');
 gateInit();if(!state.discovered.includes(state.gate.artifact))state.discovered.push(state.gate.artifact);log('✧ Il canto indica dove giace il Cuore di Soglia: '+systems[state.gate.artifact].name);
}
function walkerTick(){
 if(!state)return;
 if(!state.walker){if(state.day<6)return;const home=systems.filter(s=>s.id<charterSystemId).sort((a,b)=>dist(a,DG.gal)-dist(b,DG.gal))[0];
  state.walker={phase:'travel',fx:DG.gal.x,fy:DG.gal.y,tx:home.x,ty:home.y,toSys:home.id,t0:state.playtime,dur:200000,echoes:0,song:[],reson:0,sites:[],asked:{}};}
 const w=state.walker;if(state.playtime-w.t0<w.dur){
  if(w.phase==='visit'&&w.companion){if(w.sys===state.system){w.reson=Math.min(100,(w.reson||0)+.25);w.companionTime=(w.companionTime||0)+1;if(w.companionTime>=30&&!w.revealed){w.revealed=true;walkerRevelation()}}else{w.companion=false;toast('✧ Ti sei allontanato. Il Camminatore prosegue da solo.')}}
  return}
 if(w.phase==='travel')walkerArrive();else walkerPlan();
}
function walkerRevelation(){
 const d=dgState();
 if(dgUnlocked()&&d){const r=DARK_RACES.find(o=>!d.races[o.key].revealed&&!d.races[o.key].wiped);
  if(r){d.races[r.key].revealed=true;const h=DG.homes[r.key];if(!state.discovered.includes(h))state.discovered.push(h);toast('✧ Camminando, ti mostra dove si nascondono i '+r.name+': '+systems[h].name);log('✧ Il Camminatore ha rivelato i '+r.name);return}}
 const hidden=systems.filter(s=>galaxyOfSystem(s.id)===-1&&!systemKnown(s.id)).sort((a,b)=>dist(a,current())-dist(b,current())).slice(0,3);
 hidden.forEach(s=>state.discovered.push(s.id));territoryCells=null;
 if(!hasGateTech()){gateInit();const a=state.gate.artifact;if(!state.discovered.includes(a))state.discovered.push(a);toast('✧ I suoi passi illuminano '+hidden.length+' sistemi, e uno lontano: '+systems[a].name+'. «Lì giace ciò che gli Esuli hanno perduto.»')}
 else toast('✧ I suoi passi illuminano '+hidden.length+' sistemi sconosciuti.');
}
function walkerVision(){
 const d=dgState(),c=galacticControl(),st=d?.strikes?.[0];
 if(st)return 'Vedo una luce fredda cadere su '+systems[st.system].name+' tra '+Math.max(0,st.day-state.day)+' giorni.';
 if(dgUnlocked()&&d){const r=DARK_RACES.find(o=>!d.races[o.key].revealed&&!d.races[o.key].wiped);if(r)return 'Ascolta vicino a '+systems[DG.homes[r.key]].name+': là qualcuno trattiene il respiro da diecimila anni.'}
 if(!hasGateTech())return 'Qualcuno è fuggito dalla galassia muta portando la chiave per attraversare il vuoto. Cerca le loro arche, o ciò che hanno lasciato indietro'+(state.gate?.artifact?' vicino a '+systems[state.gate.artifact].name:'')+'.';
 if(!playOk())return 'Il varco non regge ancora il tuo peso. Mancano '+playLeft()+'.';
 return 'Il silenzio non è assenza. È una scelta, e ha un prezzo.';
}
function walkerHere(){const w=state.walker;return w?.phase==='visit'&&w.sys===state.system}
function walkerMenu(){
 const w=state.walker;if(!w)return;const here=walkerHere(),d=dgState();if(here)codexFind(darkSpeciesBase+5,[0]);
 let html='<h2>✧ Camminatore del Vuoto</h2><canvas id="walkerPortrait" width="220" height="150" style="width:220px;max-width:100%;image-rendering:pixelated;background:#070a18;border:1px solid #3a3560"></canvas>'+
  '<p class="muted">'+WALKER_INFO.body+'. Si definiscono «'+WALKER_INFO.self+'».</p><p>Canto raccolto: <b>'+w.echoes+'/7</b> echi · Risonanza con te: <b>'+Math.round(w.reson||0)+'</b></p>'+
  (w.song.length?'<p><i>'+w.song.map(esc).join('<br>')+'</i></p>':'')+
  (here?'':'<p class="muted">'+(w.phase==='visit'?'Ora cammina nel sistema '+esc(systems[w.sys].name)+'.':w.phase==='travel'?'Sta attraversando il vuoto'+(w.toSys!=null?' verso '+esc(systems[w.toSys].name):' verso un’altra galassia')+'.':'È tornato oltre il bordo della galassia.')+'</p>');
 if(here){
  html+='<div class="chips">'+(w.companion?'<button type="button" disabled>🚶 State camminando insieme</button>':btn('🚶 Cammina al suo fianco',()=>{w.companion=true;toast('✧ Rallenti i motori e lo segui. Resta nel sistema.');walkerMenu()}))+
   btn('🕯️ Offri un ricordo',walkerMemory)+
   (dgUnlocked()&&(w.reson||0)>=35?btn('🌙 Sigillo di quiete (35)',()=>{w.reson-=35;d.sigilloUntil=state.day+8;d.exposure=0;toast('🌙 Per otto giorni nessuno potrà sentirti');log('🌙 Il Camminatore ti ha avvolto nel Sigillo di quiete');walkerMenu()}):'')+
   ((w.reson||0)>=70&&state.owned.length?btn('🛡 Veglia su un mondo (70)',walkerVigil):'')+
   btn('⚔️ Attaccalo',walkerAttack)+'</div><h3>Domande</h3><div class="chips">'+
   [['chi','Chi sei?'],['cosa','Cosa cerchi?'],['oltre','Cosa c’è oltre?'],['guerra','Cosa pensi della guerra?'],['scintilla','Cosa sai della Scintilla primaria?']].map(([k,q])=>w.asked?.[k]&&k!=='scintilla'?'':btn(q,()=>{(w.asked??={})[k]=true;walkerAnswer(k)})).join('')+'</div>';
 }else if(w.phase==='visit'&&shipCanJump(state.ships[0])&&isDarkSystem(w.sys)===isDarkSystem(state.system))html+='<div class="chips">'+btn('✦ Raggiungilo',()=>jump(w.sys,interstellarCost(w.sys)))+'</div>';
 openMenu('walkerMenu',walkerMenu,html);
 const cv=$('walkerPortrait');if(cv){const c=cv.getContext('2d');for(let i=0;i<60;i++){c.fillStyle='rgba(200,210,255,'+(rand(i*7)*.6).toFixed(2)+')';c.fillRect(rand(i*13)*220,rand(i*17)*150,1,1)}drawWalkerFigure(c,110,140,120,performance.now()/1000,1)}
}
function walkerAnswer(k){
 const w=state.walker,c=galacticControl();
 const peace=window.walkerPeace?window.walkerPeace():60;
 const text=peace<30?'(La colomba ti guarda a lungo. Poi chiude gli occhi. Il silenzio è la sua risposta: le tue mani pesano troppo, oggi.)':{
  chi:'«Una voce che ha perso la bocca. Un tempo eravamo un coro, poi qualcuno ci ha resi sottili. Così sottili da passare tra un istante e il successivo. Da allora non abitiamo un luogo: abitiamo un intervallo.»',
  cosa:'«L’equilibrio. Non la pace a ogni costo: la pace che regge da sola. Raccogliamo gli echi di chi è stato zittito, ne mancano '+(7-w.echoes)+'. Ogni eco è un peso tolto da un piatto e posato sull’altro.»',
  oltre:dgUnlocked()?'«'+DG.name+'. Una foresta buia dove ogni cacciatore trattiene il respiro. Lì noi eravamo la luce. Cammina piano.»':'«Una galassia che non parla. Chi è fuggito da lì porta con sé la chiave del vuoto. E il vuoto si apre solo a chi ha viaggiato a lungo: ancora '+playLeft()+'.»',
  guerra:'«Non la odiamo. È una tessera come le altre, ma è l’ultima del sacchetto. Chi la posa per prima sbaglia il disegno; chi non la posa mai, a volte, lascia che il disegno venga strappato. Prima la parola, poi il commercio, poi lo scudo. La lama, se proprio, per ultima, e senza godere del suono.»',
  scintilla:w.asked?.scintillaDone?'«Te l’abbiamo già detto, e lo ricordi. Lo vedo dal modo in cui guardi le stelle adesso.»':'«Allora lo chiedi. Prima del prima non c’era fuoco: c’era una domanda. Una sola scintilla che chiedeva «basterà?». Tutto ciò che esiste è la risposta, ancora in corso. La Scintilla si divise: le stelle scelsero di ardere, i mondi di raffreddarsi, i popoli di ricordare. Una parte rifiutò di spendersi e restò a guardare che la risposta non venisse data troppo presto. Quando il nostro coro fu reso sottile, cademmo in quella parte. Ora siamo luce che non brucia: per questo non possiamo combattere, solo illuminare. Camminiamo dal momento della domanda verso il momento della risposta, e a volte all’indietro, per correggere una virgola. Per questo sappiamo cosa accadrà, se nessuno posa la tessera giusta. Non dirlo a chi non lo chiede.»'
 }[k];
 if(k==='scintilla'&&peace>=30)w.asked.scintillaDone=true;
 w.reson=Math.min(100,(w.reson||0)+3);codexFind(darkSpeciesBase+5,[{chi:3,cosa:2,oltre:1}[k]??0]);
 openMenu('walkerAnswer',walkerMenu,'<h2>✧</h2><p>'+text+'</p><div class="chips">'+btn('← Camminatore',walkerMenu)+'</div>');
}
function walkerMemory(){
 const entries=state.log.slice(0,6);
 let html='<h2>🕯️ Offri un ricordo</h2><p class="muted">Il ricordo che offri scomparirà dalla cronaca della tua flotta. Nessuno a bordo saprà più che è accaduto.</p>';
 html+=entries.map((e,i)=>'<div class="line"><span><small>'+esc(e)+'</small></span>'+btn('Offri',()=>{
  const taken=state.log.splice(i,1)[0];const w=state.walker;w.reson=Math.min(100,(w.reson||0)+12);
  openMenu('walkerVision',walkerMenu,'<h2>✧ Visione</h2><p>Il Camminatore trattiene il ricordo come si trattiene una fiamma tra le mani. Poi parla:</p><p><b>«'+esc(walkerVision())+'»</b></p><p class="muted">Ricordo ceduto: '+esc(taken)+'</p><div class="chips">'+btn('← Camminatore',walkerMenu)+'</div>');save(0,false)})+'</div>').join('')||'<p>Non hai ricordi da offrire.</p>';
 html+='<div class="chips">'+btn('← Camminatore',walkerMenu)+'</div>';openMenu('walkerMemory',walkerMemory,html);
}
function walkerVigil(){
 let html='<h2>🛡 Veglia su un mondo</h2><p class="muted">Il Camminatore si metterà una volta davanti a un colpo diretto a questo pianeta.</p>';
 for(const key of state.owned){const [si,pi]=key.split(':').map(Number),p=systems[si]?.planets[pi];if(!p)continue;
  html+='<div class="line"><span>'+esc(p.name)+'<small>'+esc(systems[si].name)+'</small></span>'+btn('Proteggi',()=>{const d=state.darkGalaxy??={};d.protected??=[];if(!d.protected.includes(key))d.protected.push(key);state.walker.reson-=70;toast('✧ Il Camminatore veglierà su '+p.name);walkerMenu()})+'</div>'}
 openMenu('walkerVigil',walkerVigil,html+'<div class="chips">'+btn('← Camminatore',walkerMenu)+'</div>');
}
function walkerAttack(){
 if(!confirm('Aprire il fuoco sul Camminatore?'))return;
 const w=state.walker;w.reson=0;w.scornedUntil=state.day+40;walkerStartTravel(null,true);
 log('⚔️ I colpi hanno attraversato il Camminatore come luce nell’acqua. Se n’è andato.');
 openMenu('walkerGone',close,'<h2>✧</h2><p>I colpi lo attraversano come luce nell’acqua. Il Camminatore si volta, ti guarda per un tempo lunghissimo, e riprende a camminare verso il bordo della galassia.</p><p class="muted">Per molto tempo non tornerà dove sei tu.</p>');
 save(0,false);
}
/* ---------- grafica del Camminatore ---------- */
/* Il Camminatore: una colomba di luce vista da dietro, ali alzate a V e coda a ventaglio, che batte lentamente le ali.
   Più luminosa di un sole; proietta brevi coni di luce che sfumano in fretta, più intensi vicino alle stelle.
   opts: {dir:angolo di volo (rad), boost:0..1 vicinanza a una stella, cone:false per non disegnare i coni, dim:0..1 luce attenuata} */
function drawWalkerRaw(c,x,y,h,t,alpha=1,opts={}){
 const s=h/100,TAU=Math.PI*2,dir=opts.dir??0,boost=Math.max(0,Math.min(1,opts.boost||0)),dim=1-Math.max(0,Math.min(.6,opts.dim||0));
 const flap=Math.sin(t*.6),cy=-60*s; // ali lente (−60%)
 c.save();c.globalAlpha=alpha;c.translate(x,y);
 c.globalCompositeOperation='lighter';
 // coni di luce: corti (metà di prima) e con sfumatura rapida
 if(opts.cone!==false){
  const L=h*(2.6+2.8*boost),k=(.17+.34*boost)*dim,sweep=Math.sin(t*.5)*.15;
  for(const [off,spread,mul] of [[.5+sweep,.3,1],[-.2+sweep*.6,.2,.5],[Math.PI-.4,.24,.3]]){
   const a=dir+off,ax=Math.cos(a),ay=Math.sin(a),px=-ay,py=ax,w=Math.tan(spread)*L;
   const g=c.createLinearGradient(0,cy,ax*L,cy+ay*L);
   g.addColorStop(0,'rgba(255,252,235,'+(k*mul).toFixed(3)+')');g.addColorStop(.35,'rgba(255,242,205,'+(k*mul*.5).toFixed(3)+')');g.addColorStop(1,'rgba(255,232,185,0)');
   c.fillStyle=g;c.beginPath();c.moveTo(0,cy);c.lineTo(ax*L+px*w,cy+ay*L+py*w);c.lineTo(ax*L-px*w,cy+ay*L-py*w);c.closePath();c.fill();
  }
 }
 if(opts.figure===false){c.restore();return}
 // bagliore: più intenso del sole, ma la sagoma resta leggibile
 for(const [r,a0] of [[140,.2],[80,.38],[38,.7]]){
  const R=r*s*(1+boost*.25),g=c.createRadialGradient(0,cy,0,0,cy,R);g.addColorStop(0,'rgba(255,255,248,'+(a0*dim).toFixed(3)+')');g.addColorStop(.45,'rgba(255,250,230,'+(a0*.3*dim).toFixed(3)+')');g.addColorStop(1,'rgba(255,245,220,0)');
  c.fillStyle=g;c.beginPath();c.arc(0,cy,R,0,TAU);c.fill();
 }
 c.fillStyle='rgba(255,255,250,'+(.4*dim).toFixed(2)+')';c.fillRect(-95*s,cy-.7*s,190*s,1.4*s);c.fillRect(-.7*s,cy-55*s,1.4*s,110*s);
 c.globalCompositeOperation='source-over';
 // ── la colomba ──
 c.translate(0,cy);
 const edge='rgba(150,166,186,.55)',shade='rgba(205,214,228,1)',lw=Math.max(.5,.7*s);
 const feather=(bx,by,ang,len,wid,fill)=>{c.save();c.translate(bx,by);c.rotate(ang);c.beginPath();c.moveTo(0,-wid*.5);c.quadraticCurveTo(len*.55,-wid*.62,len,0);c.quadraticCurveTo(len*.55,wid*.62,0,wid*.5);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=lw;c.stroke();c.restore()};
 // coda a ventaglio (due file di penne, verso il basso)
 for(const [row,len,wid,spread] of [[0,34*s,8*s,1.15],[1,24*s,7*s,.9]]){
  const n=row?9:11;
  for(let i=0;i<n;i++){const a=Math.PI/2+(i/(n-1)-.5)*2*spread;feather(0,16*s,a,len,wid,row?'#ffffff':shade)}
 }
 // ali: due paia, sfumate. Le superiori si alzano a V, le inferiori più corte si aprono verso il basso, in controfase
 const wing=(side,o)=>{
  const A0=c.globalAlpha;
  const fl=Math.sin(t*.6+o.ph),raise=(o.base+o.amp*fl)*Math.PI/180,dirA=-raise,len=o.len*s,sx=side*7*s,sy=o.oy*s;
  const dx=Math.cos(dirA)*side,dy=Math.sin(dirA);
  // remiganti: più trasparenti verso la punta, così l'ala sfuma
  for(let i=11;i>=0;i--){const p=i/11,bx=sx+dx*len*p*.92,by=sy+dy*len*p*.92;
   const rel=(1-p)*1.25+.12,fa=side>0?dirA+rel:Math.PI-dirA-rel;
   c.globalAlpha=A0*o.a*(1-.6*p);feather(bx,by,fa,(20+16*p)*s*o.fk,(6.5-1.5*p)*s*o.fk,i%2?'#ffffff':shade)}
  c.globalAlpha=A0*o.a*.9;
  c.beginPath();c.moveTo(sx,sy+8*s);
  c.quadraticCurveTo(sx+dx*len*.35-side*2*s,sy+dy*len*.35-10*s,sx+dx*len*.98,sy+dy*len*.98);
  c.quadraticCurveTo(sx+dx*len*.5+side*6*s,sy+dy*len*.5+10*s,sx+side*3*s,sy+16*s);c.closePath();
  const cg=c.createLinearGradient(sx,sy,sx+dx*len,sy+dy*len);cg.addColorStop(0,'rgba(255,255,255,1)');cg.addColorStop(.7,'rgba(255,255,255,.75)');cg.addColorStop(1,'rgba(255,255,255,.15)');
  c.fillStyle=cg;c.fill();
  for(let k=1;k<4;k++){c.beginPath();const q=k/4;c.moveTo(sx+dx*len*q*.8,sy+dy*len*q*.8+2*s);c.lineTo(sx+dx*len*(q*.8+.12),sy+dy*len*(q*.8+.12)+7*s);c.strokeStyle='rgba(170,184,204,.3)';c.stroke()}
  c.globalAlpha=A0;
 };
 const UP={base:52,amp:22,len:58,oy:-6,ph:0,fk:1,a:1},MID={base:16,amp:16,len:54,oy:2,ph:1.1,fk:.92,a:.9},LOW={base:-20,amp:13,len:44,oy:10,ph:2.2,fk:.8,a:.82};
 const wings=()=>{for(const o of [LOW,MID,UP]){wing(-1,o);wing(1,o)}}; // tre paia: sei ali
 // alone morbido delle ali (copia sfocata sotto), poi le ali vere
 if('filter' in c&&!opts.noFilter){c.save();c.filter='blur('+Math.max(.7,2.8*s).toFixed(1)+'px)';c.globalAlpha*=.6;wings();c.restore()}
 wings();
 // al centro un occhio azzurro, sfumato (niente più testa di colomba)
 c.save();c.globalCompositeOperation='lighter';
 const eg=c.createRadialGradient(0,0,0,0,0,34*s);eg.addColorStop(0,'rgba(120,200,255,'+(.55*dim).toFixed(2)+')');eg.addColorStop(.5,'rgba(90,170,255,'+(.18*dim).toFixed(2)+')');eg.addColorStop(1,'rgba(80,160,255,0)');
 c.fillStyle=eg;c.beginPath();c.arc(0,0,34*s,0,TAU);c.fill();c.restore();
 c.save();if('filter' in c&&!opts.noFilter)c.filter='blur('+Math.max(.42,.77*s).toFixed(1)+'px)';
 c.beginPath();c.moveTo(-17*s,0);c.quadraticCurveTo(0,-13*s,17*s,0);c.quadraticCurveTo(0,13*s,-17*s,0);c.closePath();
 c.fillStyle='rgba(246,250,255,.95)';c.fill();c.clip();
 const look=Math.sin(t*.23)*2.5*s,ir=c.createRadialGradient(look,0,0,look,0,8*s);ir.addColorStop(0,'#bfeaff');ir.addColorStop(.45,'#4fb2ff');ir.addColorStop(1,'#1653b8');
 c.fillStyle=ir;c.beginPath();c.arc(look,0,8*s,0,TAU);c.fill();
 c.fillStyle='rgba(8,20,48,.9)';c.beginPath();c.arc(look,0,3*s,0,TAU);c.fill();
 c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(look-2.4*s,-2.4*s,1.4*s,0,TAU);c.fill();
 c.restore();
 // alone sulla sagoma
 c.globalCompositeOperation='lighter';
 const b=c.createRadialGradient(0,0,0,0,0,60*s);b.addColorStop(0,'rgba(255,255,245,'+(.28*dim).toFixed(2)+')');b.addColorStop(1,'rgba(255,255,245,0)');c.fillStyle=b;c.beginPath();c.arc(0,0,60*s,0,TAU);c.fill();
 // piume di luce che cadono
 for(let i=0;i<7;i++){const k=((t*.25+i/7)%1),px=Math.sin(i*2.3+t*.5)*30*s,py=20*s+k*70*s;c.fillStyle='rgba(255,250,225,'+(.7*(1-k)*dim).toFixed(2)+')';c.save();c.translate(px,py);c.rotate(t*.6+i);c.fillRect(-1*s,-3*s,2*s,6*s);c.restore()}
 c.restore();
}
// v6.1 · versione «Velo»: la figura è sfumata nella sua luce, appena riconoscibile; l'occhio resta un punto azzurro
const walkerOff=document.createElement('canvas'),walkerOffC=walkerOff.getContext('2d');const walkerBlur={cv:document.createElement('canvas'),at:0};
function drawWalkerFigure(c,x,y,h,t,alpha=1,opts={}){
 alpha*=.8; // v6.23 · camminatori tra le stelle: opacità −20%
 const bl=h*.0185*.7; // v6.6 · sfocatura ridotta del 30%
 if(!('filter' in c)||bl<.6)return drawWalkerRaw(c,x,y,h,t,alpha,{...opts,noFilter:true});
 if(opts.cone!==false)drawWalkerRaw(c,x,y,h,t,alpha,{...opts,figure:false});
 // velo sfocato: tanto è sfumato, quindi lo disegno a bassa risoluzione (max 256 px), senza i filtri interni, e lo aggiorno 6 volte al secondo
 const k=Math.min(.6,75/h),W=Math.ceil(h*3.4*k);
 if(walkerOff.width<W||walkerOff.width>W*2)walkerOff.width=walkerOff.height=W;
 const Wc=walkerOff.width,nowW=performance.now();
 if(!walkerBlur.at||nowW-walkerBlur.at>160||walkerBlur.cv.width!==Wc){walkerBlur.at=nowW;walkerOffC.clearRect(0,0,Wc,Wc);drawWalkerRaw(walkerOffC,Wc/2,Wc*.72,h*k,t,1,{...opts,cone:false,noFilter:true});if(walkerBlur.cv.width!==Wc){walkerBlur.cv.width=walkerBlur.cv.height=Wc;walkerBlur.bc=walkerBlur.cv.getContext('2d')}const bc=walkerBlur.bc||(walkerBlur.bc=walkerBlur.cv.getContext('2d'));bc.clearRect(0,0,Wc,Wc);bc.filter='blur('+Math.max(.8,bl*k).toFixed(1)+'px)';bc.drawImage(walkerOff,0,0);bc.filter='none'}
 c.save();c.globalAlpha=alpha*.88;c.imageSmoothingEnabled=true;c.drawImage(walkerBlur.cv,0,0,Wc,Wc,x-Wc/2/k,y-Wc*.72/k,Wc/k,Wc/k);c.restore();
 c.save();c.globalCompositeOperation='lighter';const cy=y-h*.6,dim=1-Math.max(0,Math.min(.6,opts.dim||0));
 const g=c.createRadialGradient(x,cy,0,x,cy,h*.62);g.addColorStop(0,'rgba(255,250,235,'+(.16*alpha*dim).toFixed(3)+')');g.addColorStop(.4,'rgba(255,248,230,'+(.12*alpha*dim).toFixed(3)+')');g.addColorStop(1,'rgba(255,245,225,0)');c.fillStyle=g;c.beginPath();c.arc(x,cy,h*.62,0,Math.PI*2);c.fill();
 const e=c.createRadialGradient(x,cy,0,x,cy,h*.11);e.addColorStop(0,'rgba(120,190,255,'+(.8*alpha*dim).toFixed(3)+')');e.addColorStop(1,'rgba(120,190,255,0)');c.fillStyle=e;c.beginPath();c.arc(x,cy,h*.11,0,Math.PI*2);c.fill();
 c.restore();
}
window.drawWalkerFigure=drawWalkerFigure;window.walkerArt=(c,x,y,h,t)=>drawWalkerFigure(c,x,y,h,t,1,{cone:false});
const sysExtent=new Map();
function systemExtent(si){if(sysExtent.has(si))return sysExtent.get(si);const s=systems[si];let m=300;for(const p of s.planets){const q=planetPos(p,0);m=Math.max(m,Math.hypot(q.x,q.y))}sysExtent.set(si,m*1.1);return m*1.1}
const _drawD=draw;
draw=function(){
 _drawD();
 try{
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  const w=state.walker,tt=performance.now()/1000;
  if(state.mode==='system'&&w?.phase==='visit'&&w.sys===state.system){
   if(w.anchorSys!==state.system||!w.anchor){w.anchor={x:state.x+160,y:state.y-60};w.anchorSys=state.system}
   const t=clamp((state.playtime-w.t0)/w.dur,0,1),A=w.anchor,cam=systemCameraCenter(),posAt=tp=>({x:A.x+(-.3+.6*tp)*600*w.dir,y:A.y+Math.sin(tp*7)*140+(w.vy0||0)*200}),pt=posAt(t);
   const sx0=(pt.x-cam.x)*state.zoom+W/2,sy0=(pt.y-cam.y)*state.zoom+H/2,hgt=Math.min(H*.42,Math.max(42,190*state.zoom));
   for(let k=1;k<10;k++){const tp=t-k*.006;if(tp<0)break;const q=posAt(tp),fx=(q.x-cam.x)*state.zoom+W/2,fy=(q.y-cam.y)*state.zoom+H/2;ctx.fillStyle='rgba(255,235,170,'+(.3-k*.03).toFixed(2)+')';ctx.beginPath();ctx.ellipse(fx,fy-hgt*.18,hgt*.025,hgt*.009,0,0,Math.PI*2);ctx.fill()}
   {const pq=posAt(Math.max(0,t-.01)),sun=sunRadiusFor(current())*(80/52),dStar=Math.hypot(pt.x,pt.y),boost=isBlackHole(current())?0:Math.max(0,Math.min(1,1-(dStar-sun)/(sun*7)));
    const hs=hgt*.3,dimW=window.walkerDim?window.walkerDim():0;
    // v6.6 · luce pari a mezza stella: alone ampio e coni d'ombra dei pianeti vicini, opposti al Camminatore
    {const R=Math.min(2600,sun*5);window.__walkerWorld={x:pt.x,y:pt.y,sys:state.system,at:performance.now(),R};
     const z=state.zoom,toS=(wx,wy)=>[(wx-cam.x)*z+W/2,(wy-cam.y)*z+H/2],lk=1-Math.max(0,Math.min(.6,dimW));
     try{for(const p of activePlanets(current())){const q=planetPos(p),r=p.size*systemPlanetScale,dd=Math.hypot(q.x-pt.x,q.y-pt.y);if(dd>=R||dd<r*1.2)continue;
      const k=Math.pow(1-dd/R,.8)*lk,ux=(q.x-pt.x)/dd,uy=(q.y-pt.y)/dd,nx=-uy,ny=ux,L=Math.min(900,r*7),gw=r*(1+L/dd);
      const a=toS(q.x+nx*r,q.y+ny*r),b=toS(q.x-nx*r,q.y-ny*r),c2=toS(q.x+ux*L-nx*gw,q.y+uy*L-ny*gw),d2=toS(q.x+ux*L+nx*gw,q.y+uy*L+ny*gw),s0=toS(q.x,q.y),s1=toS(q.x+ux*L,q.y+uy*L);
      const g=ctx.createLinearGradient(s0[0],s0[1],s1[0],s1[1]);g.addColorStop(0,'rgba(3,5,14,'+(.55*k).toFixed(3)+')');g.addColorStop(.5,'rgba(3,5,14,'+(.25*k).toFixed(3)+')');g.addColorStop(1,'rgba(3,5,14,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c2[0],c2[1]);ctx.lineTo(d2[0],d2[1]);ctx.closePath();ctx.fill()}}catch(e){}
     const gr=Math.max(hs*2,sun*3*z),cy=sy0-hs*.6;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(sx0,cy,0,sx0,cy,gr);
     g.addColorStop(0,'rgba(255,248,232,'+(.5*lk).toFixed(3)+')');g.addColorStop(.12,'rgba(255,240,214,'+(.3*lk).toFixed(3)+')');g.addColorStop(.45,'rgba(240,230,255,'+(.08*lk).toFixed(3)+')');g.addColorStop(1,'rgba(240,230,255,0)');
     ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx0,cy,gr,0,Math.PI*2);ctx.fill();ctx.restore()}
    drawWalkerFigure(ctx,sx0,sy0,hs,tt,.95,{dir:Math.atan2(pt.y-pq.y,pt.x-pq.x)||0,boost,dim:dimW});window.__walkerScreen={x:sx0,y:sy0-hs*.6,r:Math.max(24,hs*.8),at:performance.now(),mode:'system'}}
  }
  if(state.mode==='galaxy'){
   const z=state.galaxyZoom,ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z,P=(x,y)=>({x:ox+x*z,y:oy+y*z});
   for(const g of Object.values(GX)){if(!galaxyOpen(g.gi))continue;const a=P(systems[g.bridgeHome].x,systems[g.bridgeHome].y),b=P(systems[g.entry].x,systems[g.entry].y);
    ctx.setLineDash([6,8]);ctx.lineDashOffset=-tt*20;ctx.strokeStyle=g.kind==='dark'?'rgba(190,150,255,.75)':g.kind==='morente'?'rgba(255,170,120,.75)':g.kind==='sciame'?'rgba(150,230,120,.75)':'rgba(230,210,150,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#e6dcff';ctx.font='11px monospace';ctx.textAlign='center';ctx.fillText('Varco · '+g.name,(a.x+b.x)/2,(a.y+b.y)/2-8)}
   if(dgUnlocked()){const d=dgState();for(const st of d.strikes){const s=systems[st.system];if(!systemKnown(s.id))continue;const q=P(s.x,s.y),ph=(tt%1);ctx.strokeStyle='rgba(255,90,90,'+(1-ph).toFixed(2)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,6+ph*14,0,Math.PI*2);ctx.stroke()}}
   for(const [si,info] of Object.entries(state.galaxyEvents?.dying||{})){const s=systems[si];if(!s||!systemKnown(s.id))continue;const q=P(s.x,s.y);ctx.fillStyle='rgba(255,120,60,'+(.4+.4*Math.sin(tt*4)).toFixed(2)+')';ctx.beginPath();ctx.arc(q.x,q.y,9,0,Math.PI*2);ctx.fill()}
   if(state.gate?.refugees&&!state.gate.refugees.done&&systemKnown(state.gate.refugees.system)){const s=systems[state.gate.refugees.system],q=P(s.x,s.y);ctx.strokeStyle='#8fd6e8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,11+Math.sin(tt*3)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#8fd6e8';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('Arche degli Esuli',q.x,q.y-16)}
   const wp=walkerPos();if(wp){const q=P(wp.x,wp.y);let dn=1e9;for(const sy of systems){if(!sy||sy.gone)continue;const dd=Math.hypot(sy.x-wp.x,sy.y-wp.y);if(dd<dn)dn=dd}const wv=state.walker;window.__walkerScreen={x:q.x,y:q.y-6,r:22,at:performance.now(),mode:'galaxy'};drawWalkerFigure(ctx,q.x,q.y,10,tt,.85,{dim:window.walkerDim?window.walkerDim():0,dir:wv?.phase==='travel'?Math.atan2(wv.ty-wv.fy,wv.tx-wv.fx):0,boost:Math.max(0,Math.min(1,1-dn*z/70))});ctx.fillStyle='#ffe9a8';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('✧ Camminatore',q.x,q.y+12)}
  }
  ctx.restore();
 }catch(e){console.error(e)}
};
/* ---------- interfaccia ---------- */
function intergalacticMenu(){
 dgSync();gateInit();const d=dgState(),w=state.walker,gate=state.gate;
 let html='<h2>🌌 Oltre la galassia</h2>';
 const tech=hasGateTech();
 html+='<h3>🔑 Tecnologia intergalattica</h3>'+(tech?'<p>✅ <b>Motore di Soglia</b> · '+(state.gateTech.source==='refugees'?'donato dagli Esuli Velati':'ricavato dal Cuore di Soglia')+'</p>':
  '<p>Nessuna nave conosciuta può attraversare il vuoto tra le galassie. Si racconta di <b>un artefatto</b> perduto e di <b>una civiltà fuggita</b> dalla galassia muta che ne custodirebbe il segreto.</p>'+
  (gate.artifactKnown?'<p>🧭 Il Cuore di Soglia giace in <b>'+esc(systems[gate.artifact].name)+'</b>.</p>':'')+
  (gate.refugees&&!gate.refugees.done?'<p>🛶 Le arche degli Esuli sono state avvistate in <b>'+esc(systems[gate.refugees.system].name)+'</b>.</p>':''));
 html+='<h3>⏳ Stabilità del varco</h3><div class="gw-progress"><span style="width:'+Math.min(100,(state.playtime||0)/PLAY_GOAL*100).toFixed(1)+'%"></span></div><p>'+(playOk()?'Il varco regge: sono passate le 10 ore di viaggio necessarie.':'Servono almeno 10 ore di gioco effettive · mancano <b>'+playLeft()+'</b>')+'</p>';
 html+='<h3>🌌 Galassie vicine</h3>';
 for(const g of neighbourGalaxies){
  const x=GX[g.id],open=galaxyOpen(g.id);
  html+='<div class="line"><span><b>'+esc(open?x.name:(g.origName||g.name))+'</b><small>'+(open?GALAXY_KINDS[x.kind].label+' · '+GALAXY_KINDS[x.kind].desc+'<br>Soglia: '+esc(systems[x.bridgeHome].name)+' ↔ '+esc(systems[x.entry].name):g.id===2?'Nessun segnale. Mai.':'Destinazione sconosciuta · sarà generata all’apertura del varco')+'</small></span>';
  if(!open)html+=tech&&playOk()?btn('🌀 Apri il varco',()=>openGalaxy(g.id)):'<small>🔒</small>';
  else{const inside=galaxyOfSystem(state.system)===g.id;
   html+=inside?(state.system===x.entry?btn('🌉 Torna a casa · 1500 cr',()=>{crossBridge(g.id,false);intergalacticMenu()}):btn('✦ Alla soglia',()=>jump(x.entry,interstellarCost(x.entry)))):
    galaxyOfSystem(state.system)!==-1?'<small>Torna prima nella nostra galassia</small>':(state.system===x.bridgeHome?btn('🌉 Attraversa · 1500 cr',()=>{crossBridge(g.id,true)}):btn('✦ Alla soglia',()=>jump(x.bridgeHome,interstellarCost(x.bridgeHome))))}
  html+='</div>';
 }
 if(dgUnlocked()&&d){
  html+='<h3>🌑 '+esc(DG.name)+' · la tua firma</h3><div class="gw-progress danger"><span style="width:'+d.exposure.toFixed(0)+'%"></span></div><p>Firma <b>'+Math.round(d.exposure)+'%</b>'+(state.day<(d.sigilloUntil||0)?' · 🌙 Sigillo di quiete fino al giorno '+d.sigilloUntil:'')+
   '<br><small>Sale quando salti, combatti, conquisti, atterri o tieni mondi accesi nella Foresta Nera. Più è alta, più è probabile che qualcuno ti senta.</small></p>'+(inDark()?'<div class="chips">'+
   btn(d.silent?'🔇 Silenzio attivo (motori al 55%)':'🔊 Attiva il silenzio',()=>{d.silent=!d.silent;save(0,false);intergalacticMenu()})+btn('🎧 Ascolta il silenzio',()=>{listenSilence();intergalacticMenu()})+btn('🎣 Lancia un’esca · 700 cr',dropDecoy)+'</div>':'');
  if(d.strikes.length)html+='<h3>⚠️ In arrivo</h3>'+d.strikes.map(s=>'<p>'+(s.kind==='purge'?'🕳️ Colpo di pulizia sui '+raceOf(s.victim).name:d.races[s.race].revealed?raceOf(s.race).weapon+' dei '+raceOf(s.race).name:'Oggetto non identificato')+' → '+esc(systems[s.system].name)+(s.planet!=null?' · '+esc(systems[s.system].planets[s.planet]?.name||''):'')+' · tra '+Math.max(0,s.day-state.day)+' g</p>').join('');
  html+='<h3>Le civiltà nascoste</h3>';
  for(const r of DARK_RACES){const rs=d.races[r.key];
   if(!rs.revealed){html+='<div class="line"><span><b>??? · firma non identificata</b><small>'+(rs.heard?'Ti hanno già sentito una volta.':'Ascolta il silenzio, invia sonde o cammina con il Camminatore per identificarla.')+'</small></span></div>';continue}
   html+='<div class="line dark-race"><span><b style="color:'+r.color+'">'+r.name+'</b> · '+r.faction+(rs.wiped?' · <b>cancellati</b>':rs.truce?' · 🤝 Patto del silenzio':'')+'<small>'+r.doctrine+'<br>Arma: '+r.weapon+' · Sistema natale: '+esc(systems[DG.homes[r.key]].name)+'</small></span>'+
    (rs.wiped||!inDark()?'':(rs.truce?'':btn('🤝 Minaccia di rivelarli',()=>threatenRace(r.key)))+btn('📢 Trasmetti le loro coordinate',()=>broadcastRace(r.key)))+'</div>';
  }
 }
 html+='<h3>✧ '+WALKER_INFO.name+'</h3>';
 if(w)html+='<p>'+(walkerHere()?'<b>Uno di loro cammina nel tuo sistema.</b>':w.phase==='visit'?'Uno di loro cammina nel sistema '+esc(systems[w.sys].name)+'.':w.phase==='travel'?'Uno di loro attraversa il vuoto.':'Uno di loro è oltre il bordo.')+' Echi raccolti '+w.echoes+'/7 · Risonanza '+Math.round(w.reson||0)+'</p><div class="chips">'+btn('✧ Camminatore',walkerMenu)+'</div>';
 else html+='<p class="muted">Nessuno li ha ancora visti.</p>';
 openMenu('intergalactic',intergalacticMenu,html);
}
/* ---------- tecnologia di soglia: artefatto e Esuli ---------- */
function gateInit(){
 state.gate??={};const g=state.gate;
 if(g.artifact==null){const far=systems.slice(0,charterSystemId).filter(s=>s.id>20).sort((a,b)=>Math.hypot(b.x,b.y)-Math.hypot(a.x,a.y));g.artifact=far[hash(SEED+state.day+(state.playtime|0))%Math.min(12,far.length)].id}
 return g;
}
function grantGateTech(source){if(state.gateTech)return;state.gateTech={source,day:state.day};log('🔑 Ottenuta la tecnologia dei viaggi intergalattici');codexFind(darkSpeciesBase+6,source==='refugees'?[0,1,2,3]:[3],'artefatto')}
function onArrive(si){
 const g=gateInit();
 if(si===g.artifact&&!state.gateTech&&!g.artifactTaken)setTimeout(artifactEvent,300);
 if(g.refugees&&!g.refugees.done&&si===g.refugees.system)setTimeout(refugeeMenu,300);
 try{codexArrive(si)}catch(e){}
 const gi=galaxyOfSystem(si);if(gi!==-1&&GX[gi].kind==='sciame'&&Math.random()<.22&&!(battle&&!battle.result))setTimeout(()=>darkBattle({kind:'darkStrike',name:'Carcasse dello Sciame',count:2,hull:150,shield:40,power:26,color:'#9be03c',reward:700}),600);
}
function onDiscovered(found){
 const g=gateInit();
 for(const s of found){if(s.id===g.artifact&&!g.artifactKnown){g.artifactKnown=true;log('🔭 Rilevata una struttura impossibile in '+s.name+': forse il Cuore di Soglia');codexChirp()}}
 try{codexDiscovered(found)}catch(e){}
}
function artifactEvent(){
 const g=gateInit();if(state.gateTech||g.artifactTaken)return;g.artifactKnown=true;
 openMenu('artifact',artifactEvent,'<h2>🔷 Il Cuore di Soglia</h2><p>Tra le orbite di '+esc(current().name)+' galleggia un relitto che non riflette la luce. Lo scafo ha la forma di qualcosa che si è piegato su se stesso. Nel cuore della struttura pulsa un nucleo di vetro scuro.</p><p class="muted">I segni sulle pareti sono gli stessi delle arche degli Esuli: questo motore li ha portati fin qui da un’altra galassia.</p><div class="chips">'+
  btn('🔷 Recupera il nucleo',()=>{g.artifactTaken=true;grantGateTech('artifact');save(0,false);openMenu('artifactTaken',intergalacticMenu,'<h2>🔑 Motore di Soglia</h2><p>Gli ingegneri impiegano giorni a capirne il principio: non accelera la nave, accorcia il vuoto. '+(playOk()?'Il varco è già stabile.':'Ma il varco non reggerà finché non avrai viaggiato abbastanza: mancano '+playLeft()+'.')+'</p><div class="chips">'+btn('🌌 Oltre la galassia',intergalacticMenu)+'</div>')})+btn('Più tardi',close)+'</div>');
}
function refugeeMenu(){
 const g=gateInit(),r=g.refugees;if(!r||r.done)return;codexFind(darkSpeciesBase+6,[0],'incontro');
 const colonies=state.owned.map(k=>{const [si,pi]=k.split(':').map(Number);return {k,p:systems[si]?.planets[pi]}}).filter(x=>x.p);
 let html='<h2>🛶 Le arche degli Esuli</h2><p>Dodici arche lente, coperte di antenne spente, galleggiano in silenzio. Una voce bassa ti chiama sulla frequenza più debole che hai.</p><p><i>«Veniamo da una galassia dove parlare significa morire. Noi abbiamo scelto di parlare, e di fuggire. Ci serve un posto dove fermarci, o almeno le provviste per continuare. In cambio ti daremo ciò che ci ha portati qui.»</i></p><div class="chips">'+
  btn('📦 Dona provviste · 2500 cr',()=>{if(state.credits<2500){toast('Servono 2500 cr');return}state.credits-=2500;r.done=true;grantGateTech('refugees');log('🛶 Gli Esuli ripartono con le tue provviste e ti lasciano il Motore di Soglia');save(0,false);updateUI();intergalacticMenu()});
 for(const c of colonies.slice(0,6))html+=btn('🏡 Offri '+esc(c.p.name),()=>{r.done=true;c.p.population+=4000;const demo=state.demographics?.[c.k];if(demo){demo.groups[darkSpeciesBase+6]=(demo.groups[darkSpeciesBase+6]||0)+4000;demo.population+=4000}grantGateTech('refugees');log('🛶 Gli Esuli si stabiliscono su '+c.p.name+' e ti consegnano il Motore di Soglia');save(0,false);intergalacticMenu()});
 html+=btn('Non ora',close)+'</div>';
 openMenu('refugees',refugeeMenu,html);
}
/* ---------- situazioni delle altre galassie ---------- */
function galaxiesDaily(){
 const g=gateInit();state.galaxyEvents??={dying:{}};
 if(!g.refugees&&(state.playtime||0)>3*3600*1000&&!state.gateTech){const known=state.discovered.filter(id=>galaxyOfSystem(id)===-1&&id!==state.system);if(known.length){g.refugees={system:known[hash(state.day*97)%known.length],day:state.day};log('🛶 Avvistate arche sconosciute in '+systems[g.refugees.system].name);codexChirp()}}
 for(const x of Object.values(GX)){
  if(!galaxyOpen(x.gi))continue;
  if(x.kind==='morente'){
   const ev=state.galaxyEvents.dying;
   if(Math.random()<.25){const pool=systems.slice(x.start,x.end).filter(s=>!ev[s.id]&&s.planets.some(p=>!p.gone));if(pool.length){const s=pool[Math.floor(Math.random()*pool.length)];ev[s.id]={day:state.day+5};if(galaxyOfSystem(state.system)===x.gi)toast('☀️ La stella di '+s.name+' sta collassando: 5 giorni per evacuare');log('☀️ '+s.name+' collasserà tra 5 giorni')}}
   for(const [si,info] of Object.entries(ev)){if(info.day>state.day)continue;const s=systems[si];for(const p of s.planets)if(!p.gone)destroyDarkPlanet(Number(si),p,'stella collassata');delete ev[si]}
  }
  if(x.kind==='sciame'){
   if(Math.random()<.5){const pool=[];for(const s of systems.slice(x.start,x.end))for(const p of s.planets)if(!p.gone&&p.population>0&&!state.bioWar?.[s.id+':'+p.id])pool.push([s,p]);
    if(pool.length){const [s,p]=pool[Math.floor(Math.random()*pool.length)],seed=hash(state.day*31+s.id);const key=s.id+':'+p.id;
     const rt=bioStart(key,{id:'sciame'+x.gi,name:'Sciame primordiale',kind:'invasive',spread:6,lethal:5,resist:6,climate:-1,color:'#9be03c',creature:mkCreature(seed,3,'Sciame')},'native');
     const plan=cityPlan(s.id,p.id),c=plan.cities[0],cell=c?cellOf(c.v):{i:hash(seed)%GW,j:GH>>1};seedCells(rt.inf,cell.i,cell.j,140,1);encodeBio(rt);state.galaxyEvents.swarm??={};state.galaxyEvents.swarm[key]=true}}
  }
 }
}
const _endBioG=endBio;
endBio=function(key,reason){const rec=state.bioWar?.[key];const sw=state.galaxyEvents?.swarm?.[key];_endBioG(key,reason);if(sw&&rec&&(rec.squads?.length||rec.ctrStrain&&rec.ctrStrain.id&&!String(rec.ctrStrain.id).startsWith('civ'))){state.credits+=900;log('🦠 Gli abitanti ti ricompensano per aver liberato il loro mondo dallo Sciame · +900 cr');toast('🦠 Mondo liberato dallo Sciame · +900 cr')}if(sw)delete state.galaxyEvents.swarm[key]};
const _showLocG=showLocation;
showLocation=function(a,report=null){
 _showLocG(a,report);
 const gi=galaxyOfSystem(state.system),p=a?.p;if(gi===-1||!p||GX[gi].kind==='dark')return;
 const panelEl=document.getElementById('panel'),box=document.createElement('div');box.className='chips';const x=GX[gi],key=state.system+':'+p.id;
 const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;box.appendChild(b)};
 if(x.kind==='morente'&&state.galaxyEvents?.dying?.[state.system]&&p.population>0&&!p.evacuated){
  const info=document.createElement('p');info.className='biohazard';info.textContent='☀️ La stella collasserà tra '+Math.max(0,state.galaxyEvents.dying[state.system].day-state.day)+' giorni';panelEl.appendChild(info);
  add('🚀 Evacua la popolazione',()=>{if(!inRange(p))return;const n=Math.min(p.population,6000);p.population-=n;p.evacuated=true;state.credits+=Math.round(n/6);const dest=state.owned[0];
   if(dest){const [si,pi]=dest.split(':').map(Number);systems[si].planets[pi].population+=n;const demo=state.demographics?.[dest];if(demo){demo.population+=n;demo.groups[3]=(demo.groups[3]||0)+n}}
   log('🚀 Evacuati '+n+' abitanti da '+p.name+(dest?' verso le tue colonie':''));toast('🚀 Evacuati '+n+' abitanti · +'+Math.round(n/6)+' cr');showLocation(a,report)});
 }
 if(x.kind==='reliquia'&&p.ruins){
  add(p.dug?'🏛️ Rovine esplorate':'🏛️ Scava le rovine',()=>{if(p.dug||!inRange(p))return;p.dug=true;const r=Math.random();
   if(r<.3){toast('🤖 Un guardiano si risveglia');darkBattle({kind:'darkStrike',name:'Guardiano delle Reliquie',count:1,hull:380,shield:160,power:36,color:'#e8d090',reward:1600})}
   else{const g=400+Math.floor(Math.random()*1400);state.credits+=g;toast('🏛️ Reperti recuperati · +'+g+' cr');log('🏛️ Rovine di '+p.name+' · reperti per '+g+' cr')}
   try{codexChirp()}catch(e){}save(0,false);updateUI();showLocation(a,report)});
 }
 if(box.children.length)panelEl.appendChild(box);
};
const quick=document.getElementById('mapQuick');
const gBtn=document.createElement('button');gBtn.id='quickGalaxy';gBtn.type='button';gBtn.title='Oltre la galassia';gBtn.setAttribute('aria-label','Oltre la galassia');gBtn.innerHTML='<span class="mission-symbol">🌌</span>';gBtn.onclick=intergalacticMenu;
const wBtn=document.createElement('button');wBtn.id='quickWalker';wBtn.type='button';wBtn.title='Camminatore del Vuoto';wBtn.setAttribute('aria-label','Camminatore del Vuoto');wBtn.innerHTML='<span class="mission-symbol">✧</span>';wBtn.onclick=walkerMenu;wBtn.hidden=true;
quick?.prepend(wBtn);quick?.appendChild(gBtn);
const hud=document.createElement('button');hud.id='darkHud';hud.type='button';hud.hidden=true;hud.onclick=intergalacticMenu;document.body.appendChild(hud);
function placeDarkHud(){
 try{if(hud.hidden)return;const hint=document.getElementById('hint'),hr=hint&&!hint.hidden&&getComputedStyle(hint).display!=='none'?hint.getBoundingClientRect():null;
  if(hr&&hr.height>0){hud.style.top=Math.round(hr.bottom+6)+'px';hud.style.left=Math.round(hr.left)+'px'}else{hud.style.removeProperty('top');hud.style.removeProperty('left')}}catch(e){}
}
try{const hintEl=document.getElementById('hint');if(hintEl&&typeof ResizeObserver==='function')new ResizeObserver(placeDarkHud).observe(hintEl);addEventListener('resize',placeDarkHud)}catch(e){}
function hudTick(){
 const d=state.darkGalaxy;wBtn.hidden=!walkerHere();
 if(inDark()&&d){const st=d.strikes?.filter(s=>s.system===state.system).sort((a,b)=>a.day-b.day)[0];
  hud.hidden=false;hud.innerHTML='🌑 Firma <b>'+Math.round(d.exposure)+'%</b>'+(d.silent?' · 🔇':'')+(state.day<(d.sigilloUntil||0)?' · 🌙':'')+(st?' · <span class="warn">⚠️ colpo tra '+Math.max(0,st.day-state.day)+' g</span>':'');
  hud.classList.toggle('alarm',!!st||d.exposure>60);
  // v5.9.1: il riquadro Firma/silenzio sta sotto le scritte del suggerimento, senza coprirle
  placeDarkHud()}
 else hud.hidden=true;
}
setInterval(()=>{try{dgSync();walkerTick();hudTick()}catch(e){console.error(e)}},1000);
const _dailyD=daily;
daily=function(){_dailyD();try{darkDaily();galaxiesDaily()}catch(e){console.error(e)}};
if(typeof applySave==="function"){const _apply=applySave;applySave=function(data){_apply(data);try{dgSync();if(DG.generated)silenceCivIndex()}catch(e){console.error(e)}}}
dgSync();
window.__gwTest={openGalaxy,crossBridge,grantGateTech,gateInit,artifactEvent,refugeeMenu,galaxiesDaily,intergalacticMenu,walkerMenu,dgState,scheduleStrike,executeStrike,galacticControl,walkerStartTravel,walkerArrive,raceOf,listenSilence,G};

if(typeof reportOrganismsDaily==='function')reportOrganismsDaily=function(){};

/* ================= ARCHIVIO DELLE SPECIE A TASSELLI ================= */
const CODEX_PARTS=[['📡','Segnale intercettato','Aspetto'],['📄','Rapporto di esplorazione','Habitat e cultura'],['📻','Trasmissione','Tecnologia'],['🗂️','Archivio recuperato','Storia']];
function codex(){
 state.codex??={};
 const me=typeof raceChoice==='function'?raceChoice()?.id:null;
 for(const id of [3,me])if(id!=null&&species[id]&&!state.codex[id])state.codex[id]=[0,1,2,3];
 return state.codex;
}
function codexFind(id,parts,source){
 const c=codex();if(!species[id])return false;
 const have=new Set(c[id]||[]);let added=false;
 for(const p of parts)if(!have.has(p)){have.add(p);added=true}
 if(!added)return false;
 c[id]=[...have].sort();state.codexUnread=(state.codexUnread||0)+1;codexChirp();return true;
}
function codexMissing(id){const have=new Set(codex()[id]||[]);return [0,1,2,3].filter(p=>!have.has(p))}
function speciesInSystem(si){
 const s=systems[si],ids=new Set();if(!s||isDarkSystem(si))return [];
 const oc=civs[s.owner];if(oc&&!oc.darkKey&&oc.speciesId!=null)ids.add(oc.speciesId);
 for(const p of s.planets){if(p.gone)continue;const c=civs[p.owner];if(c&&!c.darkKey&&c.speciesId!=null)ids.add(c.speciesId);
  const demo=state.demographics?.[si+':'+p.id];if(demo)for(const [sp,n] of Object.entries(demo.groups||{}))if(n>50)ids.add(Number(sp))}
 return [...ids].filter(id=>species[id]);
}
function codexTry(si,chance){
 if(Math.random()>chance)return;
 const ids=speciesInSystem(si).filter(id=>codexMissing(id).length);if(!ids.length)return;
 const id=ids[Math.floor(Math.random()*ids.length)],miss=codexMissing(id);
 codexFind(id,[miss[Math.floor(Math.random()*miss.length)]]);
}
function codexArrive(si){codexTry(si,.5)}
function codexDiscovered(found){for(const s of found)codexTry(s.id,.22)}
function codexDaily(){
 if(typeof traffic==='undefined'||!traffic?.length||Math.random()>.14)return;
 const n=traffic[Math.floor(Math.random()*traffic.length)],c=civs[n?.faction];
 if(c&&!c.darkKey&&species[c.speciesId]){const miss=codexMissing(c.speciesId);if(miss.length)codexFind(c.speciesId,[miss.includes(2)?2:miss[0]])}
}
/* cicalino */
const chirp=document.createElement('button');chirp.id='codexChirp';chirp.type='button';chirp.hidden=true;chirp.setAttribute('aria-label','Nuovi dati nell’archivio delle specie');
chirp.innerHTML='📡<b></b>';document.body.appendChild(chirp);
chirp.onclick=()=>{state.codexUnread=0;chirp.hidden=true;showSpecies()};
let audioCtx=null;
function codexChirp(){
 chirp.hidden=false;chirp.querySelector('b').textContent=state.codexUnread?String(state.codexUnread):'';
 chirp.classList.remove('ping');void chirp.offsetWidth;chirp.classList.add('ping');
 try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();const t=audioCtx.currentTime;
  for(const [k,f] of [[0,1760],[.09,2350]]){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+k);g.gain.exponentialRampToValueAtTime(.025,t+k+.01);g.gain.exponentialRampToValueAtTime(.0001,t+k+.06);o.connect(g).connect(audioCtx.destination);o.start(t+k);o.stop(t+k+.07)}}catch(e){}
}
setInterval(()=>{if(state&&state.codexUnread>0&&chirp.hidden)chirp.hidden=false;if(state&&!state.codexUnread)chirp.hidden=true},2000);
/* interfaccia */
function codexPartText(sp,p){
 if(p===0)return '<div class="alien-card">'+speciesPortraitImage(sp,64)+'<div><b>Aspetto</b><p>'+esc(sp.body)+'</p></div></div>';
 if(p===1)return '<p><b>Habitat e cultura</b><br>'+esc(sp.habitat)+' · '+esc(sp.culture)+(sp.government?' · '+esc(sp.government):'')+'</p>';
 if(p===2)return '<p><b>Tecnologia</b><br>Navi: '+esc(sp.ships)+'<br>Edifici: '+esc(sp.architecture)+'<br><small>Curiosità '+(sp.curiosity??'?')+' · Adattabilità '+(sp.adaptability??'?')+' · Espansione '+(sp.expansion??'?')+'</small></p>';
 return '<p><b>Storia</b><br>'+(typeof speciesLore==='function'?speciesLore(sp):esc(sp.lore||''))+'</p>';
}
function codexDetail(id){
 const sp=species[id],have=codex()[id]||[];
 let html='<h2>'+(have.length?esc(sp.name):'Specie sconosciuta')+'</h2>';
 if(have.length===4&&typeof speciesEntry==='function')html+=speciesEntry(sp);
 else{html+='<p class="muted">Tasselli '+have.length+'/4. I dati mancanti arrivano da rapporti, segnali e trasmissioni raccolti viaggiando o dalle navi esploratrici.</p>';
  CODEX_PARTS.forEach(([icon,label,what],p)=>{html+='<div class="codex-part'+(have.includes(p)?'':' missing')+'"><small>'+icon+' '+label+'</small>'+(have.includes(p)?codexPartText(sp,p):'<p>▒▒▒▒▒▒ · '+what+' non ancora decifrato</p>')+'</div>'})}
 html+='<div class="chips">'+btn('← Archivio',showSpecies)+'</div>';
 openMenu('codex:'+id,()=>codexDetail(id),html);
}
showSpecies=function(){
 const c=codex();state.codexUnread=0;chirp.hidden=true;
 const list=species.filter(Boolean),known=list.filter(sp=>(c[sp.id]||[]).length),unknown=list.filter(sp=>!(c[sp.id]||[]).length);
 const total=list.length*4,found=list.reduce((n,sp)=>n+(c[sp.id]||[]).length,0);
 known.sort((a,b)=>(c[b.id].length-c[a.id].length)||a.id-b.id);
 const tile=sp=>{const have=c[sp.id]||[],face=have.includes(0)?speciesPortraitImage(sp,44):'<span class="ct-sil">'+(have.length?'◌':'?')+'</span>';
  return btn('<span class="ct'+(have.length?'':' empty')+(have.length===4?' full':'')+'">'+face+'<span class="ct-name">'+(have.length?esc(sp.name):'???')+'</span><span class="ct-dots">'+[0,1,2,3].map(p=>have.includes(p)?'●':'○').join('')+'</span></span>',()=>codexDetail(sp.id))};
 const html='<h2>🧬 Archivio delle specie</h2><p class="muted">Ogni specie ha quattro tasselli: aspetto, habitat, tecnologia e storia. Si riempiono da soli quando tu o le tue navi esploratrici trovate rapporti, segnali e trasmissioni. Un piccolo 📡 in un angolo della mappa segnala ogni scoperta.</p><p>Tasselli decifrati <b>'+found+'/'+total+'</b> · Specie identificate '+known.length+'/'+list.length+'</p><div class="codex-grid">'+known.map(tile).join('')+unknown.map(tile).join('')+'</div>';
 openMenu('showSpecies',showSpecies,html);
};

/* ================= CAPITANI AUTONOMI ================= */
function captainOf(sh){return sh?.crew?.members?.[0]}
function captainSkill(sh){const c=captainOf(sh);return c&&typeof crewSkill==='function'?crewSkill(c):45}
function captainName(sh){return captainOf(sh)?.name||'Il capitano'}
function hostileSystem(si){
 const s=systems[si];if(!s)return false;
 if(galaxyOfSystem(si)!==-1)return isDarkSystem(si);
 const owner=s.owner;
 if((state.rep?.[owner]??0)<-30)return true;
 if(s.planets.some(p=>!p.gone&&p.owner>=0&&(state.rep?.[p.owner]??0)<-30&&p.population>0)&&(state.wanted||0)>40)return true;
 try{if(typeof frontierRejects==='function'&&frontierRejects(si,-1))return true}catch(e){}
 return false;
}
function captainAvoids(si){return (state.captainAvoid?.[si]||0)>state.day}
function routeThreat(a,b){try{return nearbyPirateThreat(a,b)||0}catch(e){return 0}}
function autoHireEscort(sh,fee,threat){
 const type=threat>90&&shipTypes[3]?3:2,escort=addFleetShip(type);
 const k=hash(state.day*7919+state.ships.length*131);
 escort.name='Scorta di '+sh.name;escort.escortLease={source:'auto:'+sh.uid,until:state.day+escortHireDays};
 const bp=shipBlueprint(escort);bp.species=k%96;bp.modules.weapon=1;
 protectShip(escort,sh);ensureCrew();
 state.credits-=fee;sh.earnings-=fee;sh.autoEscortDay=state.day+escortHireDays;
 if(typeof syncCargoCapacity==='function')syncCargoCapacity();
 log('🛡️ '+captainName(sh)+' ('+sh.name+') valuta la rotta pericolosa e ingaggia una scorta · −'+fee+' cr');
}
function captainsThink(){
 state.captainAvoid??={};
 for(let i=1;i<state.ships.length;i++){
  const sh=state.ships[i];
  if(!sh||sh.escortLease||!['Commercio','Esplorazione','Estrazione'].includes(sh.role))continue;
  const skill=captainSkill(sh),name=captainName(sh);
  // Sistemi in guerra o ostili: i capitani esperti se ne accorgono prima e cambiano rotta.
  if(sh.destination!=null&&hostileSystem(sh.destination)&&!(sh.avoidChecked===state.day)){
   sh.avoidChecked=state.day;
   if(Math.random()<.35+skill/140){
    const old=systems[sh.destination].name,gi=galaxyOfSystem(sh.home);
    state.captainAvoid[sh.destination]=state.day+12;
    let next=null;
    if(sh.role==='Esplorazione')next=nearestUnexplored(sh.home);
    if(next==null){const home=systems[sh.home];next=systems.filter(s=>galaxyOfSystem(s.id)===gi&&s.id!==sh.destination&&!hostileSystem(s.id)&&s.planets.some(p=>p.population>0&&!p.gone)).sort((a,b)=>dist(a,home)-dist(b,home))[0]?.id}
    if(next!=null){sh.destination=next;sh.progress=0;log('🧭 '+name+' ('+sh.name+') evita '+old+', sistema ostile · nuova rotta verso '+systems[next].name)}
   }
  }
  // Scorta: il capitano stima il rischio (meglio se è bravo) e la paga se la nave guadagna abbastanza.
  if(!shipEscortFor(sh)&&!((sh.autoEscortDay||0)>state.day)&&sh.destination!=null){
   const threat=routeThreat(sh.home,sh.destination)+(hostileSystem(sh.destination)?40:0);
   if(threat<=0)continue;
   const perceived=threat*(.6+skill/250)+(rand(state.day*131+i*17)-.5)*(100-skill)*.4;
   const fee=160+Math.round(threat*3),avg=sh.earnings/Math.max(1,sh.trips);
   if(perceived>55-skill*.2&&state.credits>fee*3&&(sh.earnings>=fee||avg*5>=fee))autoHireEscort(sh,fee,threat);
   else if(perceived>55-skill*.2&&!(sh.escortNoted>state.day)){sh.escortNoted=state.day+6;log('🛡️ '+name+' ('+sh.name+') vorrebbe una scorta, ma la nave non guadagna ancora abbastanza')}
  }
 }
}
const _advMissions=advanceShipMissions;
advanceShipMissions=function(){try{captainsThink()}catch(e){console.error(e)}_advMissions()};
if(typeof merchantPirateLoss==='function'){
 const _mpl=merchantPirateLoss;
 merchantPirateLoss=function(ship,index,cargo){
  const lost=_mpl(ship,index,cargo);if(lost<=0)return lost;
  const sk=captainSkill(ship);
  if(Math.random()<sk/220){log('🧭 '+captainName(ship)+' ('+ship.name+') sfugge agli assalitori con una manovra azzardata');return 0}
  return Math.max(1,Math.round(lost*(1-sk/300)));
 };
}
/* Rotte commerciali: stessa logica di prima, ma i capitani restano nella propria galassia ed evitano i sistemi segnalati. */
chooseTrade=function(sh){
 let from=systems[sh.home],best=null;
 const capacity=shipCargoCapacity(sh),gi=galaxyOfSystem(sh.home);
 const preference=Number.isInteger(sh.tradePreference)&&tradePreferences[sh.tradePreference]?sh.tradePreference:0;
 const tradable=goods.map((_,g)=>g).filter(g=>preference===1?g<establishedGoods:preference<2||g===preference-2);
 for(const to of systems){
  const destination=to.id,local=destination===sh.home;
  if(galaxyOfSystem(destination)!==gi||!local&&(captainAvoids(destination)||isDarkSystem(destination)))continue;
  if(sh.tradeScope==='local'&&!local||sh.tradeScope==='interstellar'&&local)continue;
  for(const a of activePlanets(from))for(const b of activePlanets(to)){
   if(!a.population||!b.population)continue;
   if(local&&a.id===b.id)continue;
   for(const g of tradable){
    const buy=marketUnitPrice(a,g,from.id).buy,sell=marketUnitPrice(b,g,to.id).sell;
    const qty=Math.max(0,Math.floor(Math.min(capacity,a.stock[g],state.credits/buy)));
    const profit=qty*(sell-buy);
    if(qty<=0||profit<=0)continue;
    if(!best||profit>best.profit||(profit===best.profit&&local&&!best.local))best={destination,source:a.id,target:b.id,good:g,qty,buy,sell,profit,local};
   }
  }
 }
 return best;
};
const _dailyC=daily;daily=function(){_dailyC();try{codexDaily()}catch(e){}};

/* ================= IL COMANDANTE E I CAPI DELLE FAZIONI ================= */
function hero(){state.hero??={name:'Comandante',alive:true,clones:0,deaths:0};return state.hero}
const civLeaderNames=['Lume Vaer','Khar Doran','Osha Valk','Sofia Rinaldi','Nyss il Coro','Rha Oris'];
const leaderGiven=['Ardan','Selene','Korr','Ilia','Teomar','Vasha','Nerio','Ottavia','Quill','Zaya','Bren','Mireth','Oskar','Yvaine'],leaderFamily=['Vaer','Doran','Valk','Rinaldi','Oris','Kesh','Moro','Thal','Ishan','Corvo','Lenk','Asari'];
function leaders(){state.leaders??={};return state.leaders}
function civLeader(i){const L=leaders(),k='civ:'+i;L[k]??={name:civLeaderNames[i]||leaderGiven[hash(i*31)%leaderGiven.length]+' '+leaderFamily[hash(i*57)%leaderFamily.length],gen:1};return L[k]}
function companyLeader(id){const L=leaders(),k='co:'+id,row=companyCatalog.find(r=>r[0]===id);L[k]??={name:row?row[2]:'Direttore',gen:1};return L[k]}
function vacant(rec){return rec&&(rec.vacantUntil||0)>state.day}
function civVacant(i){return i>=0&&vacant(leaders()['civ:'+i])}
function companyVacant(id){return !!id&&vacant(leaders()['co:'+id])}
function newLeaderName(seed){return leaderGiven[hash(seed)%leaderGiven.length]+' '+leaderFamily[hash(seed+7)%leaderFamily.length]}
function killCivLeader(i,how){
 const c=civs[i];if(!c||c.darkKey||civVacant(i))return;const L=civLeader(i);
 L.dead=L.name;L.vacantUntil=state.day+14;
 log('☠️ '+L.name+', guida di '+c.name+', è morto '+how+'. Successione aperta: decisioni bloccate per due settimane');
 toast('☠️ Il capo di '+c.name+' è morto. La fazione è vulnerabile per due settimane');
}
function killCompanyLeader(id,how){
 if(!id||companyVacant(id))return;const L=companyLeader(id),row=companyCatalog.find(r=>r[0]===id);
 L.dead=L.name;L.vacantUntil=state.day+14;
 log('☠️ '+L.name+', a capo di '+(row?row[1]:id)+', è morto '+how+'. Il consiglio cerca un successore');
 toast('☠️ Morto il capo di '+(row?row[1]:id)+': l’azienda è vulnerabile per due settimane');
}
function leadersDaily(){
 for(const [k,rec] of Object.entries(leaders())){
  if(!rec.vacantUntil||rec.vacantUntil>state.day)continue;
  rec.vacantUntil=0;rec.gen=(rec.gen||1)+1;rec.name=newLeaderName(hash(state.day*977+k.length*31+rec.gen));
  if(k.startsWith('co:')){const row=companyCatalog.find(r=>r[0]===k.slice(3));if(row)row[2]=rec.name;log('👑 '+rec.name+' guida ora '+(row?row[1]:k))}
  else{const c=civs[Number(k.slice(4))];if(c)log('👑 '+rec.name+' è il nuovo capo di '+c.name)}
 }
}
function applyLeaderNames(){for(const [k,rec] of Object.entries(leaders()))if(k.startsWith('co:')){const row=companyCatalog.find(r=>r[0]===k.slice(3));if(row&&rec.gen>1)row[2]=rec.name}}
/* fazioni senza guida: niente decisioni, difese indebolite */
function withFrozenCivs(fn){
 const frozen=civs.map((c,i)=>civVacant(i)?[c,c.wealth,c.aggression]:null).filter(Boolean);
 for(const [c] of frozen){c.wealth=0;c.aggression=0}
 try{return fn()}finally{for(const [c,w,a] of frozen){c.wealth=w;c.aggression=a}}
}
if(typeof evolveSocieties==='function'){const _ev=evolveSocieties;evolveSocieties=function(){return withFrozenCivs(_ev)}}
if(typeof simulateWars==='function'){const _sw=simulateWars;simulateWars=function(){return withFrozenCivs(_sw)}}
if(typeof orbitalDefenseProfile==='function'){const _odp=orbitalDefenseProfile;orbitalDefenseProfile=function(p){const r=_odp(p);if(!r)return r;
 const co=p?worldCompany(state.system,p):null;if(civVacant(r.enemy)||companyVacant(co))return {...r,hull:Math.round(r.hull*.7),shield:Math.round(r.shield*.7),power:Math.round(r.power*.75),count:Math.max(1,r.count-1),carrier:false};return r}}
const _gdHero=groundDefense;
groundDefense=function(si,pi,d){const v=_gdHero(si,pi,d),p=planetOf(si,pi);if(!p)return v;return civVacant(p.owner)||companyVacant(worldCompany(si,p))?Math.round(v*.7):v};
/* morte in battaglia */
const _finishHero=finishBattle;
finishBattle=function(outcome){
 const b=battle;if(!b||b.result){_finishHero(outcome);return}
 const flagUid=state.ships[0]?.uid,flag=b.allies?.find(u=>u.shipUid===flagUid);
 _finishHero(outcome);
 try{
  if(outcome==='victory'&&b.kind==='orbital'&&b.enemy>=0){
   if(Math.random()<.3)killCivLeader(b.enemy,'quando la sua nave è stata distrutta');
   const p=b.planetId!=null?systems[b.system]?.planets[b.planetId]:null,co=p?worldCompany(b.system,p):null;
   if(co&&Math.random()<.3)killCompanyLeader(co,'a bordo dell’incrociatore abbattuto');
  }
  /* tutto ciò che viene distrutto scompare */
  const dead=(b.allies||[]).filter(u=>u.hull<=0&&u.shipUid!=null&&u.shipUid!==flagUid).map(u=>u.shipUid);
  for(const uid of dead){const k=state.ships.findIndex(s=>s.uid===uid);if(k>0){const s=state.ships[k];state.ships.splice(k,1);log('💥 '+s.name+' è stata distrutta in battaglia')}}
  if(dead.length&&typeof syncCargoCapacity==='function')syncCargoCapacity();
  if(outcome==='victory'&&(b.kind==='pirate'||b.kind==='contact')&&b.system===state.system&&traffic[b.id]){traffic[b.id].hidden=true;traffic[b.id].destroyed=true}
  if(!b.training&&flag&&flag.hull<=0&&hero().alive&&!hero().adrift){markNemesis(b,flag);setTimeout(()=>heroDeath(b),300)}
  if(outcome==='victory'&&b.nemesis){const N=nemesisList(),k=N.indexOf(b.nemesis);if(k>=0){N.splice(k,1);log('⚔️ Vendetta compiuta: la squadra «'+b.nemesis.tag+'» è stata annientata');toast('⚔️ Vendetta compiuta su «'+b.nemesis.tag+'»')}}
 }catch(e){console.error(e)}
};
function heroDeath(b){
 const h=hero();if(!h.alive)return;
 h.alive=false;h.thanks=false;h.deaths=(h.deaths||0)+1;
 if(battle){battle.result??='Ammiraglia distrutta';battle=null;hideBattleHud()}
 if(typeof leaveSurface==='function'&&surfaceEl.classList.contains('active'))leaveSurface(true);
 const lost=state.ships[0];
 log('☠️ '+h.name+' è morto quando '+(lost?.name||'l’ammiraglia')+' è stata distrutta');
 const others=state.ships.slice(1).filter(s=>!s.escortLease&&s.type!==planetWeaponType);
 let next=others.sort((a,b)=>shipPower(b)-shipPower(a))[0];
 state.ships.splice(0,1);
 h.uncleGift=false;
 if(!next){next=addFleetShip(0);next.name='Explorer dello zio';h.uncleGift=true;log('🎁 La mamma ti regala la vecchia Explorer dello zio')}
 state.ships.splice(state.ships.indexOf(next),1);state.ships.unshift(next);next.role='Scorta';
 h.rescueShip=next.name;h.cloning=true;
 if(typeof syncCargoCapacity==='function')syncCargoCapacity();
 save(0,false);
 if(h.deaths>=2){goToEarth();toast(h.uncleGift?'🎁 Mamma: «Niente navi? Tieni la Explorer di tuo zio!»':'☠️ Di nuovo distrutto: ti risvegli accanto alla Terra')}else motherScene();
}
function motherScene(){
 const h=hero();
 openMenu('motherScene',motherScene,'<h2>…</h2><canvas id="motherPortrait" width="160" height="160" style="width:160px;image-rendering:pixelated;display:block;margin:8px auto;border:2px solid #6a5a4a;background:#2a2018"></canvas>'+
  '<p style="font-size:15px;line-height:1.6">«Non preoccuparti '+esc(h.name)+', sapevo che sarebbe potuto succedere, ecco perché eri solo un clone. Il vero te è sempre stato qui con me, sulla Terra! Una tua nave sta già viaggiando tra le stelle per venire a prenderti qui.»</p>'+
  (h.uncleGift?'<p style="font-size:15px;line-height:1.6">«Ah, e visto che non ti è rimasta nemmeno una nave… prendi la vecchia Explorer. Era di tuo zio! Trattala bene, lui non l’ha mai graffiata.»</p>':'')+
  '<div class="chips">'+btn('Continua',goToEarth)+'</div>');
 const cv=$('motherPortrait');if(cv)paintMother(cv.getContext('2d'));
}
function paintMother(c){
 const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 R(0,0,160,160,'#3a2c22');R(0,110,160,50,'#6a3f4a');R(30,118,100,42,'#8a5060');R(70,118,20,12,'#e8d0b8');
 R(44,26,72,40,'#b8b4ae');R(52,18,56,14,'#c8c4be');R(62,10,36,12,'#d0ccc6');
 R(50,40,60,62,'#e4b894');R(46,52,6,22,'#d8a884');R(108,52,6,22,'#d8a884');
 R(50,36,60,12,'#b8b4ae');R(50,46,8,18,'#b8b4ae');R(102,46,8,18,'#b8b4ae');
 R(62,60,12,5,'#ffffff');R(86,60,12,5,'#ffffff');R(66,61,6,4,'#5a7a5a');R(90,61,6,4,'#5a7a5a');R(60,55,16,2,'#8a7a70');R(84,55,16,2,'#8a7a70');
 R(78,66,5,14,'#d09a7a');R(68,86,24,4,'#b05a5a');R(70,90,20,2,'#8a4040');R(64,84,4,3,'#c88a74');R(92,84,4,3,'#c88a74');
 R(58,72,8,4,'#f0b0a0');R(94,72,8,4,'#f0b0a0');R(44,74,4,6,'#ffd36b');R(112,74,4,6,'#ffd36b');R(64,102,32,8,'#e4b894');
}
function goToEarth(){
 close();const h=hero();
 if(typeof leaveEncounter==='function')leaveEncounter();
 state.system=solarSystemId;if(!state.discovered.includes(solarSystemId))state.discovered.push(solarSystemId);
 const earth=systems[solarSystemId].planets[2],pos=planetPos(earth),r=earth.size*systemPlanetScale;
 state.x=pos.x;state.y=pos.y+r*2.1;state.mode='system';state.zoom=Math.max(.05,Math.min(4,W*.26/r));state.autopilot=false;state.target=null;state.docked=null;keys={};
 resetSystemCamera();if(typeof setSystemCamera==='function')setSystemCamera(pos.x,pos.y+r*1.05);h.cloning=true;updateUI();save(0,false);
 toast('🚀 '+(h.rescueShip||'Una tua nave')+' è arrivata accanto alla Terra');
}
const cloneBtn=document.createElement('button');cloneBtn.id='cloneBtn';cloneBtn.type='button';cloneBtn.textContent='Clona';cloneBtn.hidden=true;document.body.appendChild(cloneBtn);
cloneBtn.onclick=()=>{const h=hero();h.alive=true;h.cloning=false;h.thanks=true;h.clones=(h.clones||0)+1;cloneBtn.hidden=true;log('🧬 '+h.name+' è di nuovo al comando (clone n. '+h.clones+')');save(0,false);updateUI()};
function earthScreen(){
 const earth=systems[solarSystemId]?.planets[2];if(!earth)return null;const pos=planetPos(earth),cam=systemCameraCenter();
 return {x:(pos.x-cam.x)*state.zoom+W/2,y:(pos.y-cam.y)*state.zoom+H/2,r:earth.size*systemPlanetScale*state.zoom,world:pos,wr:earth.size*systemPlanetScale};
}
/* l’omino sull’ammiraglia */
function drawHeroFigure(c,x,y,s,t){
 const R=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x+dx*s),Math.round(y+dy*s),Math.ceil(w*s),Math.ceil(h*s))};
 const form=state.gameMode==='sandbox'?state.family?.form:null;
 if(form==='androide'){R(-3,-10,6,4,'#819aad');R(-2,-9,4,1,'#74f2e8');R(-4,-6,8,5,'#677f95');R(-5,-5,1,5,'#b3c7d7');R(4,-5,1,5,'#b3c7d7');R(-3,-1,2,5,'#405566');R(1,-1,2,5,'#405566');return}
 if(form==='stellare'){R(-1,-12,2,2,'#e4faff');R(-3,-10,6,4,'#95cfff');R(-2,-9,4,1,'#38437c');R(-2,-6,4,7,'#9985e8');R(-3,0,6,2,'#7164b7');R(-1,2,2,2,'#c7bdff');return}
 const leg=Math.floor(t*6)%2;
 R(-2,-9,4,3,'#f0d0a8');R(-2.5,-10,5,1.6,'#3a4a5a');R(-1,-8,1,1,'#202020');R(1,-8,1,1,'#202020');
 R(-3,-6,6,5,'#63e0b4');R(-3,-6,6,1,'#9cf5d8');R(-4,-5,1,4,'#63e0b4');R(3,-5,1,4,'#63e0b4');
 R(-2,-1,2,4-leg,'#2d3d4c');R(0,-1,2,3+leg,'#2d3d4c');R(-2,3-leg,2,1,'#111');R(0,2+leg,2,1,'#111');
}
let heroAnim=null;
const _drawHero=draw;
draw=function(){
 _drawHero();
 try{
  const h=hero();ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);const t=performance.now()/1000;
  if(state.mode==='system'&&!(battle&&!battle.result)){
   if(false){const cam=systemCameraCenter();let x=(state.x-cam.x)*state.zoom+W/2,y=(state.y-cam.y)*state.zoom+H/2-26;
    if(heroAnim){const k=Math.min(1,(performance.now()-heroAnim.t0)/1400);x+=(1-k)*heroAnim.dx;y+=(1-k)*heroAnim.dy-Math.sin(k*Math.PI)*14;if(k>=1)heroAnim=null}
    ctx.fillStyle='rgba(99,224,180,.18)';ctx.beginPath();ctx.ellipse(x,y+4,7,2.5,0,0,Math.PI*2);ctx.fill();drawHeroFigure(ctx,x,y,1.5,heroAnim?t:0)}
   if(state.system===solarSystemId&&(h.cloning||h.thanks)){const e=earthScreen();
    if(false&&e&&h.thanks){const d=Math.hypot(state.x-e.world.x,state.y-e.world.y);if(d>e.wr*7){h.thanks=false}else{ctx.font='bold '+Math.max(14,Math.min(30,e.r*.35))+'px monospace';ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillText('grazie mamma',e.x+2,e.y+2);ctx.fillStyle='#ffe9b0';ctx.fillText('grazie mamma',e.x,e.y)}}
    if(e&&h.cloning){cloneBtn.hidden=false;cloneBtn.style.left=Math.round(e.x)+'px';cloneBtn.style.top=Math.round(e.y+e.r+14)+'px'}}
   else cloneBtn.hidden=true;
  }else cloneBtn.hidden=true;
  ctx.restore();
 }catch(e){console.error(e)}
};
/* menu del comandante */
function heroMenu(){
 const h=hero();ensureCrew();
 let html='<h2>🧍 '+esc(h.name)+'</h2><p>'+(h.alive?'A bordo di <b>'+esc(state.ships[0].name)+'</b>':'In attesa della clonazione sulla Terra')+(h.clones?' · Clone n. '+h.clones:'')+'</p>'+
  '<div class="line"><label>Nome <input id="heroName" maxlength="24" value="'+esc(h.name)+'"></label>'+btn('Salva',()=>{const v=($('heroName')?.value||'').trim().slice(0,24);if(v){h.name=v;save(0,false);toast('Nome aggiornato');heroMenu()}})+'</div>'+
  '<p class="muted">Se la nave su cui ti trovi viene distrutta muori con lei, a meno che tu non usi il modulo di salvataggio.</p>';
 const here=state.ships.map((s,i)=>({s,i})).filter(({s,i})=>i>0&&s.role==='Scorta'&&!s.escortLease);
 html+=btn('Famiglia e dinastia',()=>window.familyMenu());
 html+='<h3>Trasferisciti</h3>'+(here.length?here.map(({s,i})=>'<div class="line"><span>'+esc(s.name)+'<small>Potenza '+shipPower(s)+' · '+esc(shipTypes[s.type].name)+'</small></span>'+btn('🧍 Sali a bordo',()=>{if(!h.alive)return;heroAnim={t0:performance.now(),dx:(Math.random()<.5?-1:1)*60,dy:30};switchShip(i);close();toast('🧍 '+h.name+' si trasferisce su '+state.ships[0].name)})+'</div>').join(''):'<p class="muted">Nessun’altra nave in formazione accanto a te.</p>');
 html+='<h3>👑 Capi delle fazioni</h3>';
 civs.forEach((c,i)=>{if(c.darkKey)return;const L=civLeader(i);html+='<div class="line"><span><b style="color:'+c.color+'">'+esc(c.name)+'</b><small>'+(civVacant(i)?'⚠️ Successione in corso dopo la morte di '+esc(L.dead)+' · decisioni bloccate fino al giorno '+L.vacantUntil:'Guida: '+esc(L.name))+'</small></span></div>'});
 for(const row of companyCatalog){const L=companyLeader(row[0]);html+='<div class="line"><span><b>'+esc(row[1])+'</b><small>'+(companyVacant(row[0])?'⚠️ Successione in corso · vulnerabile fino al giorno '+L.vacantUntil:'Guida: '+esc(L.name))+'</small></span></div>'}
 openMenu('heroMenu',heroMenu,html);
}
const hBtn=document.createElement('button');hBtn.id='quickHero';hBtn.type='button';hBtn.title='Comandante';hBtn.setAttribute('aria-label','Comandante');hBtn.innerHTML='<span class="mission-symbol">🧍</span>';hBtn.onclick=heroMenu;
/* pulsante del comandante rimosso */
const _dailyH=daily;daily=function(){_dailyH();try{leadersDaily()}catch(e){console.error(e)}};
if(typeof applySave==='function'){const _apH=applySave;applySave=function(data){_apH(data);try{applyLeaderNames();cloneBtn.hidden=true}catch(e){}}}
applyLeaderNames();
window.drawCommanderAvatar=drawHeroFigure;
window.__heroTest={heroDeath,motherScene,heroMenu,killCivLeader,leadersDaily,hero};

/* ===== Modulo di salvataggio, deriva nello spazio, nemesi ===== */
const NEM_TAGS=['Artiglio Cremisi','Teschio Rosso','Zanna Nera','Falce Scarlatta','Corona di Spine','Occhio di Brace','Lama Spezzata','Corvo di Sangue'];
function nemesisList(){state.nemesis??=[];return state.nemesis}
function markNemesis(b,flag){
 const killer=(b.enemies||[]).filter(u=>u.hull>0).sort((u,v)=>Math.hypot(u.x-flag.x,u.y-flag.y)-Math.hypot(v.x-flag.x,v.y-flag.y))[0]||b.enemies?.[0];
 const civ=Number.isInteger(b.enemy)&&b.enemy>=0?b.enemy:-1,N=nemesisList();
 let e=N.find(n=>civ>=0?n.civ===civ:(n.civ<0&&n.sys===b.system&&n.trafficId===b.id));
 if(!e){e={civ,kind:b.kind,sys:b.system,trafficId:b.id??null,tag:NEM_TAGS[(hash(state.day*7+b.system*13)>>>0)%NEM_TAGS.length],day:state.day,kills:0};N.push(e);if(N.length>6)N.shift()}
 e.kills++;e.ship=killer?.name||'nave nemica';e.day=state.day;
 log('☠ La nave che ti ha abbattuto ora porta il segno «'+e.tag+'» ('+(civ>=0?civs[civ].name:'fuorilegge')+')');
 return e;
}
function nemesisForConfig(cfg){
 const civ=Number.isInteger(cfg.enemy)&&cfg.enemy>=0?cfg.enemy:-1;
 return nemesisList().find(n=>civ>=0?n.civ===civ:(n.civ<0&&n.sys===state.system&&cfg.id!=null&&n.trafficId===cfg.id));
}
function nemesisForContact(n){
 return nemesisList().find(e=>e.civ>=0?(n.faction===e.civ&&(n.role==='Militare'||n.role==='Pattuglia')):(n.role==='Pirata'&&state.system===e.sys&&n.id===e.trafficId));
}
const _dbNem=deployBattle;
deployBattle=function(config){
 if(hero().adrift)return;
 _dbNem(config);
 try{if(!battle||battle.result)return;const e=nemesisForConfig(config);if(!e)return;battle.nemesis=e;
  const n=Math.max(1,Math.ceil(battle.enemies.length/2));battle.enemies.slice(0,n).forEach(u=>{u.nemesis=e.tag;u.name='☠ '+u.name});
  toast('☠ Riconosci il segno «'+e.tag+'»: sono le navi che ti hanno distrutto');log('☠ Avvistato il segno «'+e.tag+'» nella flotta nemica')}catch(err){console.error(err)}
};
function drawSkull(c,x,y,s,t){
 const R=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx*s,y+dy*s,w*s,h*s)};
 c.save();c.globalAlpha=.75+.25*Math.sin(t*4);
 c.strokeStyle='#ff2a3a';c.lineWidth=1.6*s;c.beginPath();c.arc(x,y,7.5*s,0,Math.PI*2);c.stroke();
 R(-4,-5,8,6,'#f2ece0');R(-3,1,6,3,'#f2ece0');R(-3,-3,2,2,'#2a0006');R(1,-3,2,2,'#2a0006');R(-.5,-.5,1,1.5,'#2a0006');R(-2,3,1,1,'#2a0006');R(1,3,1,1,'#2a0006');
 c.restore();
}
const _dbaNem=drawBattleArena;
drawBattleArena=function(c,b){
 _dbaNem(c,b);
 try{const t=performance.now()/1000;for(const u of b.enemies||[]){if(!u.nemesis||u.hull<=0)continue;
  c.save();c.strokeStyle='#ff2a3a';c.globalAlpha=.55;c.lineWidth=2;c.setLineDash([4,3]);c.lineDashOffset=-t*12;c.beginPath();c.arc(u.x,u.y,(u.radius||14)+5,0,Math.PI*2);c.stroke();c.restore();
  drawSkull(c,u.x,u.y-(u.radius||14)-14,1.7,t);
  c.save();c.font='bold 10px monospace';c.textAlign='center';c.fillStyle='#ff8a94';c.fillText('☠ '+u.nemesis,u.x,u.y+(u.radius||14)+12);c.restore()}}catch(e){console.error(e)}
};
if(typeof drawTraffic==='function'){const _dtNem=drawTraffic;drawTraffic=function(contacts){_dtNem(contacts);try{if(!nemesisList().length)return;const t=performance.now()/1000;for(const {n,x,y} of contacts){const e=nemesisForContact(n);if(!e)continue;drawSkull(ctx,x,y-(n.carrier?96:32),1.15,t);ctx.font='8px monospace';ctx.textAlign='center';ctx.fillStyle='#ff8a94';ctx.fillText(e.tag,x,y+24)}}catch(err){console.error(err)}}}
/* moduli di salvataggio sulle navi */
const POD_COST=450;
function giftPod(){const h=hero();if(!h.podGift&&state.ships[0]){state.ships[0].escapePod=true;h.podGift=true}}
const ejectBtn=document.createElement('button');ejectBtn.id='ejectBtn';ejectBtn.type='button';ejectBtn.innerHTML='🛟 Espulsione';ejectBtn.title='Modulo di salvataggio: abbandona l’ammiraglia prima che venga distrutta';ejectBtn.hidden=true;document.body.appendChild(ejectBtn);
const veil=document.createElement('div');veil.id='adriftVeil';veil.hidden=true;document.body.appendChild(veil);
const rescueBtn=document.createElement('button');rescueBtn.id='rescueBtn';rescueBtn.type='button';rescueBtn.textContent='📡 Chiama soccorsi';rescueBtn.hidden=true;document.body.appendChild(rescueBtn);
let rescue=null,adriftMsg='',adriftMsgUntil=0,lastT=performance.now();
function setAdriftUI(on){document.body.classList.toggle('adrift',on);veil.hidden=!on;rescueBtn.hidden=!on||!!rescue;if(on){close();ejectBtn.hidden=true;cloneBtn.hidden=true}}
function eject(){
 const b=battle,h=hero(),lost=state.ships[0];
 if(!b||b.result||!h.alive||h.adrift||!lost?.escapePod)return;
 const flag=b.allies.find(u=>u.shipUid===lost.uid);if(!flag||flag.hull<=0)return;
 lost.escapePod=false;
 if(state.mode!=='system')state.mode='system';
 h.adrift={sys:state.system,ship:lost.name,a:Math.random()*Math.PI*2,spin:0};
 markNemesis(b,flag);
 flag.hull=0;flag.shield=0;
 try{finishBattle('retreat')}catch(e){console.error(e)}
 battle=null;keys={};hideBattleHud();
 if(typeof leaveEncounter==='function')leaveEncounter();
 state.autopilot=false;state.target=null;state.docked=null;
 const others=state.ships.slice(1).filter(s=>!s.escortLease&&s.type!==planetWeaponType).sort((a,b)=>shipPower(b)-shipPower(a));
 if(others.length){state.ships.splice(0,1);const nx=others[0];state.ships.splice(state.ships.indexOf(nx),1);state.ships.unshift(nx);h.adrift.rescuer=nx.name;if(typeof syncCargoCapacity==='function')syncCargoCapacity()}
 else lost.wrecked=true;
 log('🛟 '+h.name+' si è espulso con il modulo di salvataggio: '+lost.name+' è andata distrutta');
 save(0,false);setAdriftUI(true);adriftMsg='Sei alla deriva nello spazio';adriftMsgUntil=performance.now()+4000;
}
ejectBtn.onclick=eject;
function callRescue(){
 const h=hero();if(!h.adrift||rescue)return;rescueBtn.hidden=true;
 if(!h.adrift.rescuer){adriftMsg='Nessuna nave risponde al segnale…';adriftMsgUntil=performance.now()+4200;
  setTimeout(()=>{if(!hero().adrift)return;h.adrift=null;setAdriftUI(false);adriftMsg='';heroDeath(null)},4300);return}
 const z=state.zoom||1,ang=Math.random()*Math.PI*2,d=Math.max(W,H)*.75/z;
 rescue={t0:performance.now(),dur:5200,fx:state.x+Math.cos(ang)*d,fy:state.y+Math.sin(ang)*d,tx:state.x+58/z,ty:state.y-12/z,px:state.x,py:state.y};
 adriftMsg='📡 Segnale ricevuto: '+h.adrift.rescuer+' sta arrivando';adriftMsgUntil=performance.now()+5000;
}
rescueBtn.onclick=callRescue;
function finishRescue(){
 const h=hero(),r=rescue;rescue=null;
 state.x=r.tx;state.y=r.ty;const z=state.zoom||1;
 heroAnim={t0:performance.now(),dx:(r.px-r.tx)*z,dy:(r.py-r.ty)*z};
 const name=h.adrift.rescuer;h.adrift=null;setAdriftUI(false);
 log('🧍 '+h.name+' è stato recuperato da '+name+' e ne prende il comando');toast('🧍 Recuperato! Ora comandi '+name);save(0,false);updateUI();
}
const _fcPod=formationContacts;
formationContacts=function(){
 const h=hero();
 if(h.adrift){if(!rescue)return [];
  const k=Math.min(1,(performance.now()-rescue.t0)/rescue.dur),e=1-Math.pow(1-k,3);
  const x=rescue.fx+(rescue.tx-rescue.fx)*e,y=rescue.fy+(rescue.ty-rescue.fy)*e;
  return [{i:0,x,y,angle:Math.atan2(rescue.ty-rescue.fy,rescue.tx-rescue.fx),scale:1,thrust:k<.85?1:.3}]}
 return _fcPod();
};
function drawPod(c,x,y,a,t){
 c.save();c.translate(x,y);c.rotate(a);
 c.fillStyle='#b9c2cc';c.beginPath();c.ellipse(0,0,13,8,0,0,Math.PI*2);c.fill();
 c.fillStyle='#7d8894';c.fillRect(-13,-2,26,4);c.fillStyle='#e05050';c.fillRect(-15,-3,3,6);
 c.fillStyle='#1c2a3a';c.beginPath();c.ellipse(3,-1,5,4,0,0,Math.PI*2);c.fill();
 c.fillStyle='#f0d0a8';c.fillRect(2,-3,3,3);c.fillStyle='#63e0b4';c.fillRect(1.5,0,4,2);
 if(Math.floor(t*2)%2===0){c.fillStyle='#ff4040';c.shadowColor='#ff4040';c.shadowBlur=8;c.fillRect(-2,-9,3,3)}
 c.restore();
}
const _drawPod=draw;
draw=function(){
 _drawPod();
 try{
  const h=hero(),now=performance.now(),dt=Math.min(.1,(now-lastT)/1000),t=now/1000;lastT=now;
  giftPod();
  const flagUnit=battle&&!battle.result&&state.ships[0]?battle.allies?.find(u=>u.shipUid===state.ships[0].uid):null;
  ejectBtn.hidden=!(h.alive&&!h.adrift&&flagUnit&&flagUnit.hull>0&&state.ships[0].escapePod);
  if(!ejectBtn.hidden)ejectBtn.classList.toggle('urgent',flagUnit.hull<flagUnit.maxHull*.35);
  if(!h.adrift)return;
  if(!document.body.classList.contains('adrift'))setAdriftUI(true);
  keys={};state.autopilot=false;state.target=null;
  if(state.mode!=='system')state.mode='system';
  if(rescue&&now-rescue.t0>=rescue.dur){finishRescue();return}
  if(!rescue){state.x+=Math.cos(h.adrift.a)*dt*4;state.y+=Math.sin(h.adrift.a)*dt*4}
  h.adrift.spin=(h.adrift.spin||0)+dt*.6;
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  const cam=systemCameraCenter(),z=state.zoom,px=rescue?rescue.px:state.x,py=rescue?rescue.py:state.y;
  const x=(px-cam.x)*z+W/2,y=(py-cam.y)*z+H/2;
  const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'#0000');g.addColorStop(1,'#000c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  drawPod(ctx,x,y,h.adrift.spin,t);
  if(now<adriftMsgUntil||rescue){ctx.font='bold '+Math.max(10,Math.min(15,Math.floor(W*1.6/Math.max(10,adriftMsg.length))))+'px monospace';ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillText(adriftMsg,W/2+1,H*.22+1);ctx.fillStyle='#ffe9b0';ctx.fillText(adriftMsg,W/2,H*.22)}
  ctx.restore();
 }catch(e){console.error(e)}
};
const _omPod=openMenu;openMenu=function(k,s,html){if(hero().adrift)return;return _omPod(k,s,html)};
/* sezione nel menu del comandante */
const _hmPod=heroMenu;
heroMenu=function(){
 _hmPod();
 try{const host=document.querySelector('#panel');if(!host)return;const h=hero();
  let html='<h3>🛟 Moduli di salvataggio</h3><p class="muted">Durante una battaglia compare il pulsante «Espulsione»: premilo prima che l’ammiraglia esploda e resterai alla deriva finché una tua nave non viene a prenderti. Il modulo si consuma. La prima morte ti sveglia dalla mamma, le successive direttamente accanto alla Terra.</p>';
  state.ships.forEach((s,i)=>{if(s.type===planetWeaponType)return;html+='<div class="line"><span>'+esc(s.name)+(i===0?' <small>(ammiraglia)</small>':'')+'<small>'+(s.escapePod?'✅ Modulo installato':'Nessun modulo')+'</small></span>'+(s.escapePod?'':'<button type="button" data-pod="'+i+'">Installa · '+POD_COST+' cr</button>')+'</div>'});
  const N=nemesisList();if(N.length)html+='<h3>☠ Navi segnate</h3>'+N.map(e=>'<div class="line"><span><b style="color:#ff8a94">☠ '+esc(e.tag)+'</b><small>'+(e.civ>=0?esc(civs[e.civ].name):'Fuorilegge in '+esc(systems[e.sys]?.name||'?'))+' · '+esc(e.ship||'')+' · ti ha abbattuto '+e.kills+(e.kills>1?' volte':' volta')+'</small></span></div>').join('');
  const div=document.createElement('div');div.innerHTML=html;host.appendChild(div);
  for(const b of div.querySelectorAll('button[data-pod]'))b.onclick=()=>{const s=state.ships[+b.dataset.pod];if(!s)return;if(state.credits<POD_COST){toast('Crediti insufficienti');return}state.credits-=POD_COST;s.escapePod=true;save(0,false);updateUI();toast('🛟 Modulo di salvataggio installato su '+s.name);heroMenu()};
 }catch(e){console.error(e)}
};
hBtn.onclick=()=>heroMenu();
if(typeof applySave==='function'){const _apPod=applySave;applySave=function(data){_apPod(data);try{rescue=null;setAdriftUI(!!hero().adrift)}catch(e){}}}
setTimeout(()=>{try{if(hero().adrift)setAdriftUI(true)}catch(e){}},0);
Object.assign(window.__heroTest,{eject,callRescue,markNemesis,nemesisList,setAdriftUI});

/* ===== Fama del comandante, incursioni pirata, coalizioni dei disperati, battute ===== */
const RAID_GRACE=2*3600*1000;
function fame(){state.fame??={might:0,venge:0,unprovoked:0,raids:0,coalitions:0,spared:0};return state.fame}
function fear(){const f=fame();return Math.max(0,Math.min(.85,(f.might+f.venge*1.6)/110))}
function fameTitle(){
 const f=fame(),m=f.might+f.venge*1.6;
 const base=m<12?'Capitano sconosciuto':m<35?'Capitano rispettato':m<70?'Capitano temuto':'Leggenda dello spazio';
 return base+(f.venge>=18?' e vendicativo':'');
}
function homeGalaxy(sys){if(typeof galaxyOfSystem!=="function")return true;const g=galaxyOfSystem(sys);return g==null||g<0}
function raidThreatHere(){let t=0;try{for(const base of pirateBases()){if(base.defeated)continue;const a=systems[base.system],c=current();if(Math.hypot(a.x-c.x,a.y-c.y)<900)t=Math.max(t,base.threat)}}catch(e){}return t}
function canRaid(){
 const h=hero();
 return state.mode==='system'&&!(battle&&!battle.result)&&h.alive&&!h.adrift&&!h.cloning&&!surfaceEl.classList.contains('active')&&homeGalaxy(state.system)&&state.system!==solarSystemId&&state.ships.length>0;
}
let raidPending=null;
function launchRaid(coalition){
 if(!canRaid())return;
 const f=fame(),fp=fleetPower(),threat=raidThreatHere();
 const pir=traffic.find(n=>n.role==='Pirata'&&!n.hidden);
 const allies=coalition?civs.map((c,i)=>({c,i})).filter(({c,i})=>!c.darkKey&&(state.rep[i]||0)<-30).slice(0,3):[];
 const count=coalition?2+allies.length:(Math.random()<.3?2:1);
 const k=coalition?1.25:1;
 close();if(typeof leaveEncounter==='function')leaveEncounter();
 deployBattle({kind:'pirate',id:pir?pir.id:null,enemy:-1,shipRole:'Pirata',npcSeed:Math.floor(Math.random()*999),
  name:coalition?'Coalizione dei disperati'+(allies.length?' · con '+allies.map(a=>a.c.name).join(', '):''):'Incursione pirata',
  color:coalition?'#ff6a4a':'#f4927b',count,
  hull:Math.round((40+threat*.35+fp*.12)*k),shield:Math.round((12+threat*.06)*k),power:Math.round((11+threat*.07+fp*.03)*k),
  reward:Math.round((coalition?420:90)+threat*3)});
 if(pir)pir.provoked=true;
 if(battle&&!battle.result){battle.raid=coalition?'coalition':'raid';f.raids++;if(coalition){f.coalitions++;f.unprovoked=0}}
}
function warnRaid(coalition){
 if(raidPending)return;
 toast(coalition?'⚠️ Pirati disperati e nemici giurati si sono alleati contro di te!':'🏴‍☠️ Incursione pirata in arrivo: vogliono il tuo carico!');
 log(coalition?'⚠️ Una coalizione di disperati si muove contro '+hero().name:'🏴‍☠️ Navi pirata puntano verso la tua flotta');
 raidPending=setTimeout(()=>{raidPending=null;launchRaid(coalition)},2600);
}
function raidsDaily(){
 const f=fame();
 f.might*=.997;f.venge*=.998;
 if(!canRaid())return;
 if((state.playtime||0)<RAID_GRACE)return;
 const fr=fear(),threat=raidThreatHere();
 const un=f.unprovoked||0;
 if(un>12&&Math.random()<.02+(un-12)*.004){warnRaid(true);return}
 const p=.006+Math.min(.004,threat/12000)+Math.min(.004,(state.wanted||0)*.0003);
 if(Math.random()<p){
  if(Math.random()<fr){f.spared++;if(Math.random()<.5)log('🏴‍☠️ Una banda di pirati ti ha riconosciuto ('+fameTitle()+') e ha cambiato rotta');return}
  warnRaid(false);
 }
}
const _dailyFame=daily;daily=function(){_dailyFame();try{raidsDaily()}catch(e){console.error(e)}};
/* i mercantili dei capitani temuti vengono attaccati meno */
const _mplFame=merchantPirateLoss;
merchantPirateLoss=function(ship,index,cargo){const v=_mplFame(ship,index,cargo);if(v>0&&rand(state.day*97+index*13)<fear()*.8)return 0;return v};
/* la fama cresce o cala con le battaglie */
const _fbFame=finishBattle;
finishBattle=function(outcome){
 const b=battle;const live=b&&!b.result;
 _fbFame(outcome);
 if(!live)return;
 try{const f=fame();
  if(outcome==='victory'){f.might+=b.kind==='orbital'||b.kind==='base'?6:b.raid==='coalition'?12:3;if(b.raid)f.venge+=b.raid==='coalition'?6:2;if(b.nemesis)f.venge+=15;}
  else if(outcome==='defeat')f.might=Math.max(0,f.might-4);
  else f.might=Math.max(0,f.might-1.5);
 }catch(e){console.error(e)}
};
/* menu */
const _hmFame=heroMenu;
heroMenu=function(){
 _hmFame();
 try{const host=document.querySelector('#panel');if(!host)return;const f=fame(),fr=fear();
  const div=document.createElement('div');
  div.innerHTML='<h3>🏅 Reputazione</h3><div class="line"><span><b>'+esc(fameTitle())+'</b><small>Forza '+Math.round(f.might)+' · Vendetta '+Math.round(f.venge)+' · Timore '+Math.round(fr*100)+'%</small></span></div>'+
   '<p class="muted">Più sei temuto, meno pirati e mercenari ti attaccano ('+f.spared+' bande hanno già cambiato rotta). Se però attacchi più di 12 navi pirata senza essere provocato, i pirati si disperano e possono allearsi con i tuoi nemici.</p><div class="line"><span>Navi pirata attaccate senza provocazione<small>'+(f.unprovoked||0)+' / 12'+((f.unprovoked||0)>12?' · ⚠️ I pirati sono disperati':'')+'</small></span></div><p class="muted">Incursioni subite: '+f.raids+' · coalizioni: '+f.coalitions+'</p>';
  host.appendChild(div);
 }catch(e){console.error(e)}
};
/* ---- battute del comandante ---- */
const QUIPS=[
 [/coalizione|alleati contro/i,1,['Si sono messi tutti d’accordo per odiarmi. Lo prendo come un complimento.','Disperati e numerosi. La combinazione peggiore. Tutti ai posti di combattimento.','Ah, quindi adesso facciamo le feste di gruppo.']],
 [/incursione pirata|navi pirata puntano/i,.9,['Pirati. Ovviamente. La giornata era troppo tranquilla.','Hanno un abbonamento, per caso?','Scudi su. Questa volta non regaliamo niente.','Ancora loro? Iniziano a starmi simpatici. Quasi.']],
 [/cambiato rotta/i,.8,['Saggia decisione.','La reputazione arriva prima dei cannoni.','Nemmeno ho dovuto alzarmi dalla poltrona.']],
 [/vendetta compiuta/i,1,['Il debito è saldato.','Ve l’avevo detto che sarei tornato.','Adesso possiamo andare avanti.']],
 [/porta il segno|riconosci il segno|avvistato il segno/i,1,['Vi ricordo bene. Molto bene.','Quella nave. Non questa volta.','Bene. Ho aspettato questo momento.']],
 [/🏆|vittoria/i,.55,['Un altro giorno, un’altra flotta in frantumi.','Dovrebbero mettere il mio nome nei manuali di tattica.','Buon lavoro, equipaggio. Davvero.','Facile. Troppo facile. Mi preoccupa.']],
 [/sconfitta|ritirata/i,.75,['Ritirata strategica. Molto strategica.','Prendiamo nota. E ripariamo tutto.','Non è andata come previsto. Niente va mai come previsto.']],
 [/distrutta in battaglia/i,1,['Era una buona nave. E un buon equipaggio.','Non doveva finire così.','Li ricorderemo. Poi li vendicheremo.']],
 [/espulso|deriva/i,1,['Almeno il sedile eiettabile funziona.','Bel panorama. Un po’ freddino.','Prendo nota: comprare navi più robuste.']],
 [/recuperat/i,1,['Mai stato così felice di vedere quella carretta.','Ricordatemi di aumentarvi lo stipendio. Forse.']],
 [/di nuovo al comando|clone n\./i,1,['Clone nuovo, stessi difetti.','Mi sento… esattamente uguale. Inquietante.','Grazie mamma. Di nuovo.']],
 [/è morto|successione|morte di/i,.7,['Un capo è caduto. Ora tutti fiuteranno la debolezza.','Mi dispiace. Ma è un’occasione da non sprecare.','Brutta notizia. Per loro.']],
 [/crediti insufficienti/i,.8,['Il mio conto piange più di me.','Un giorno sarò ricco. Oggi no.']],
 [/guerra|dichiara/i,.45,['La guerra non conviene a nessuno. Tranne ai fabbricanti di cannoni.','Teniamoci lontani. Per ora.']],
 [/collass|evacua|supernova/i,.9,['Evacuare. Subito. Nessuna battuta.','Le stelle muoiono. Noi no, se ci muoviamo.']],
 [/infez|spora|contagio|organism/i,.5,['Ricordatemi di lavarmi le mani.','Non toccate niente di verde. O viola.']],
 [/📡|trasmission|rapporto|segnale/i,.35,['Altro materiale di lettura per le notti lunghe.','Interessante. Archiviate tutto.']],
 [/venduto|acquistat|commercio|carico/i,.18,['Comprare basso, vendere alto. In teoria.','I conti tornano. Più o meno.']],
 [/galassia|ponte|intergalatt/i,.6,['Un’altra galassia. Speriamo che siano più gentili. Ne dubito.','Mamma non approverebbe.']],
 [/./,.04,['Annotato.','Interessante. Più o meno.','Va bene. Prossimo problema.']]
];
const quipEl=document.createElement('div');quipEl.id='heroQuip';quipEl.hidden=true;document.body.appendChild(quipEl);
let quipAt=0,quipTimer=null,inQuip=false;
const lastQuip={};
function quip(msg){return;
 if(inQuip||typeof msg!=='string')return;
 const h=hero();if(!h.alive||h.adrift&&!/espulso|deriva|segnale|soccors/i.test(msg))return;
 if(/di nuovo al comando/i.test(msg)&&h.uncleGift){h.uncleGift=false;quipAt=performance.now();showQuip(Math.random()<.5?'La nave dello zio… odora ancora di sigaro.':'Grazie mamma. Grazie zio. Scusa zio per i graffi futuri.');return}
 if(/^💬|🧍 .*:/.test(msg))return;
 const now=performance.now();
 for(const [re,p,lines] of QUIPS){
  if(!re.test(msg))continue;
  const urgent=p>=.9;
  if(now-quipAt<(urgent?3500:15000))return;
  if(Math.random()>p)return;
  let line=lines[Math.floor(Math.random()*lines.length)];
  if(line===lastQuip[re.source]&&lines.length>1)line=lines[(lines.indexOf(line)+1)%lines.length];
  lastQuip[re.source]=line;quipAt=now;
  showQuip(line);return;
 }
}
function showQuip(line){
 const h=hero();inQuip=true;
 try{_logFame('💬 '+h.name+': «'+line+'»')}finally{inQuip=false}
 quipEl.innerHTML='<b>🧍 '+esc(h.name)+'</b> '+esc(line);quipEl.hidden=false;quipEl.classList.remove('show');void quipEl.offsetWidth;quipEl.classList.add('show');
 clearTimeout(quipTimer);quipTimer=setTimeout(()=>{quipEl.hidden=true},5200);
}
const _logFame=log;log=function(s){_logFame(s);if(!inQuip)setTimeout(()=>quip(s),900)};
const _toastFame=toast;toast=function(s,loc){const r=_toastFame(s,loc);if(!inQuip)setTimeout(()=>quip(String(s)),1100);return r};
window.__fameTest={fame,fear,fameTitle,launchRaid,warnRaid,raidsDaily,quip,showQuip};

/* attacchi non provocati ai pirati */
function countUnprovoked(before){
 if(!battle||battle.result||battle===before||battle.raid)return;
 const n=battle.enemies?.length||1,f=fame();const was=f.unprovoked||0;f.unprovoked=was+n;
 if(was<=12&&f.unprovoked>12){log('⚠️ Hai attaccato '+f.unprovoked+' navi pirata senza provocazione: i pirati sono disperati');toast('⚠️ I pirati sono disperati: potrebbero allearsi contro di te')}
}
const _npcFame=npcCombat;
npcCombat=function(id){const n=traffic[id],before=battle;_npcFame(id);try{if(n&&n.role==='Pirata'&&!n.provoked)countUnprovoked(before)}catch(e){console.error(e)}};
if(typeof attackPirateBase==='function'){const _apbFame=attackPirateBase;attackPirateBase=function(id){const before=battle;_apbFame(id);try{countUnprovoked(before)}catch(e){console.error(e)}}}
window.__fameTest.countUnprovoked=countUnprovoked;

/* le incursioni normali depredano, non distruggono */
function plunderRaid(b){
 if(b.plundered)return;b.plundered=true;
 const took=Math.min(state.credits,Math.round(state.credits*(.12+Math.random()*.13)+40*b.enemies.length));
 state.credits-=took;let goods=0;
 if(Array.isArray(state.cargo))state.cargo.forEach((q,i)=>{if(q>0){const t=Math.ceil(q*(.3+Math.random()*.3));state.cargo[i]-=t;goods+=t}});
 for(const u of b.allies)if(u.hull<1)u.hull=1;
 combatLog(b,'I pirati abbordano e depredano la nave, poi se ne vanno');
 log('🏴‍☠️ I pirati ti hanno depredato: −'+took+' cr'+(goods?' e '+goods+' unità di merce':'')+'. Le navi sono intatte');
 toast('🏴‍☠️ Depredato! −'+took+' cr'+(goods?' · −'+goods+' merci':''));
 setTimeout(()=>{try{if(battle===b&&!b.result){finishBattle('retreat');battle=null;hideBattleHud();updateUI();save(0,false)}}catch(e){console.error(e)}},900);
}
const _dcsFame=damageCombatShip;
damageCombatShip=function(b,ship,shot){
 _dcsFame(b,ship,shot);
 if(b&&b.raid==='raid'&&!ship.hostile&&ship.shipUid!=null){
  if(ship.hull<1)ship.hull=1;
  if(ship.hull<=ship.maxHull*.15)plunderRaid(b);
 }
};
window.__fameTest.plunderRaid=plunderRaid;
window.__globeTerrain=(si,pi,v)=>{try{return terrainAt(si,planetOf(si,pi),v)}catch(e){return null}};window.__globeStyle=(si,pi)=>{try{return planetStyle(si,planetOf(si,pi))}catch(e){return null}};
// v5.9b · colore reale della superficie in un punto (usato dal panorama della Fortezza)
window.__globeColor=(si,pi,v)=>{try{const o=sampleSurface(planetStyle(si,planetOf(si,pi)),v[0]*1.9,-v[1]*1.9,v[2]*1.9);return [o.r,o.g,o.b,o.kind]}catch(e){return null}};
window.__globe={get raceOf(){return raceOf},set raceOf(f){raceOf=f},get codexFind(){return codexFind},set codexFind(f){codexFind=f},get hero(){return hero},set hero(f){hero=f},get inDark(){return inDark},set inDark(f){inDark=f},get dgState(){return dgState},set dgState(f){dgState=f},get galaxyOpen(){return galaxyOpen},set galaxyOpen(f){galaxyOpen=f},get galaxyCrossed(){return galaxyCrossed},set galaxyCrossed(f){galaxyCrossed=f},get openGalaxy(){return openGalaxy},set openGalaxy(f){openGalaxy=f},get intergalacticMenu(){return intergalacticMenu},set intergalacticMenu(f){intergalacticMenu=f},get destroyDarkPlanet(){return destroyDarkPlanet},set destroyDarkPlanet(f){destroyDarkPlanet=f},get playOk(){return playOk},set playOk(f){playOk=f},get addExposure(){return addExposure},set addExposure(f){addExposure=f},get listenSilence(){return listenSilence},set listenSilence(f){listenSilence=f},get heroDeath(){return heroDeath},set heroDeath(f){heroDeath=f},get walkerSite(){return walkerSite},set walkerSite(f){walkerSite=f}};

window.__bio={record:bioRecord,start:bioStart,end:endBio,seed:seedCells,encode:encodeBio,cellOf,cityPlan,mkCreature,keyOf}; /* v5.9.9: usato da src/59 (traino e bonifica) */
})();
