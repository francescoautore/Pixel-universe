
/* Mondi d'acqua (città galleggianti, navi sui mari) e giganti gassosi (città sospese nel cielo). */
(function(){
const backdrops=new Map();
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(c1,c2,t)=>[lerp(c1[0],c2[0],t),lerp(c1[1],c2[1],t),lerp(c1[2],c2[2],t)];
const css=(c,a=1)=>'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+a+')';
const seas=[
 {sky:[[96,164,222],[214,234,244]],sea:[[56,156,196],[8,52,92]]},
 {sky:[[132,196,214],[240,236,214]],sea:[[46,176,176],[10,72,86]]},
 {sky:[[188,140,170],[250,214,186]],sea:[[64,110,170],[14,36,84]]}
];
function paintSea(c,w,h,seed){
 const pal=seas[seed%seas.length],horizon=Math.round(h*.2);
 for(let y=0;y<h;y++){
  const col=y<horizon?mix(pal.sky[0],pal.sky[1],y/horizon):mix(pal.sea[0],pal.sea[1],Math.pow((y-horizon)/(h-horizon),.8));
  c.fillStyle=css(col);c.fillRect(0,y,w,1);
 }
 // sole e riflesso
 const sx0=Math.round(w*(.2+rand(seed+3)*.6));
 const g=c.createRadialGradient(sx0,horizon-6,0,sx0,horizon-6,40);g.addColorStop(0,'rgba(255,250,220,.95)');g.addColorStop(1,'rgba(255,240,200,0)');
 c.fillStyle=g;c.fillRect(sx0-40,0,80,horizon+30);
 for(let y=horizon;y<h;y+=2){const sp=(y-horizon)*.18+2;c.fillStyle='rgba(255,246,214,'+(.28-.22*(y-horizon)/(h-horizon))+')';c.fillRect(sx0-sp+Math.round(rand(seed+y)*6),y,sp*2,1)}
 // nuvole
 for(let i=0;i<6;i++){const cx=rand(seed+i*13)*w,cy=rand(seed+i*29)*horizon*.8,cw=26+rand(seed+i*7)*40;c.fillStyle='rgba(255,255,255,.55)';c.fillRect(cx,cy,cw,3);c.fillRect(cx+6,cy-2,cw*.6,2)}
 // onde
 for(let i=0;i<w*h/55;i++){
  const x=rand(seed*3+i)*w,y=horizon+2+rand(seed*5+i*3)*(h-horizon-2),len=2+Math.floor(rand(seed+i*11)*6)*(1+(y-horizon)/h*2);
  c.fillStyle=rand(seed+i*17)>.5?'rgba(255,255,255,.14)':'rgba(0,30,60,.18)';c.fillRect(Math.round(x),Math.round(y),len,1);
 }
}
function paintGasSky(c,w,h,seed){
 const pal=gasPalettes[seed%gasPalettes.length];
 const img=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const n=terrainNoise(x/90,y/38,seed+501)*1.5+terrainNoise(x/30,y/14,seed+613)*.4;
  const band=((y/h*7+Math.sin(x*.016+y*.012+seed)*.8+n)%1+1)%1;
  const f=band*pal.length,i=Math.floor(f)%pal.length,j=(i+1)%pal.length,t=f-Math.floor(f);
  const col=mix(pal[i],pal[j],t),shade=.78+terrainNoise(x/8,y/5,seed+9)*.3;
  const k=(x+y*w)*4;img.data[k]=col[0]*shade;img.data[k+1]=col[1]*shade;img.data[k+2]=col[2]*shade;img.data[k+3]=255;
 }
 c.putImageData(img,0,0);
 // tempesta
 const sx0=w*(.2+rand(seed+4)*.6),sy0=h*(.55+rand(seed+8)*.3);
 for(let r=22;r>3;r-=3){c.fillStyle=css(pal[(r/3)%pal.length|0],.28);c.beginPath();c.ellipse(sx0,sy0,r*1.9,r*.8,0,0,7);c.fill()}
 // cumuli bassi
 for(let i=0;i<14;i++){const cx=rand(seed+i*19)*w,cy=h*.6+rand(seed+i*23)*h*.4;for(let k=0;k<5;k++){c.fillStyle='rgba(255,246,232,'+(.18+rand(seed+i*k)*.12)+')';c.beginPath();c.ellipse(cx+k*9,cy+(k%2)*3,14+k*3,5,0,0,7);c.fill()}}
}
window.exoticBackdrop=function(w,h,p,seed){
 const key=[p.world,w,h,seed].join(':');
 let cv=backdrops.get(key);if(cv)return cv;
 cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 if(p.world==='gas')paintGasSky(c,w,h,seed);else paintSea(c,w,h,seed);
 if(backdrops.size>6)backdrops.delete(backdrops.keys().next().value);
 backdrops.set(key,cv);return cv;
};
// basi urbane
function floatingBase(v,site,seed){
 const {face,flat,mark,line}=v;
 face('#03203a66',[[-58,-40,-9],[56,-40,-9],[56,48,-9],[-58,48,-9]]);
 face('#2c3a47',[[47,-32,0],[47,40,0],[47,40,-9],[47,-32,-9]]);
 face('#4d6070',[[-47,40,0],[47,40,0],[47,40,-9],[-47,40,-9]]);
 flat(-47,-32,94,72,'#7c8993');
 flat(-44,-29,88,66,'#6e7e86');
 for(let i=-40;i<42;i+=8)line([i,-29,0],[i,37,0],'#8b6f4c',1);
 for(const [u,vv] of [[-47,-32],[45,-32],[-47,38],[45,38],[-47,3],[45,3]]){mark(u,vv,0,'#e0833a',3,3);mark(u,vv,0,'#ffd098',1,1)}
 flat(47,6,16,7,'#8a6c4a');flat(-63,6,16,7,'#8a6c4a');
 line([-47,-32,4],[47,-32,4],'#a9b6bd');line([47,-32,4],[47,40,4],'#a9b6bd');
 for(let i=0;i<26;i++){const a=rand(site.seed+i*31)*6.283;mark(Math.cos(a)*58,Math.sin(a)*46,-8,'rgba(255,255,255,.55)',2,1)}
 flat(-5,-29,10,66,'#4c5a63');
}
function skyBase(v,site,seed){
 const {face,flat,mark,line}=v;
 face('#2a1f3a40',[[-30,-10,-50],[30,-10,-50],[30,26,-50],[-30,26,-50]]);
 face('#34404c',[[47,-32,0],[47,40,0],[12,20,-30],[12,-12,-30]]);
 face('#566878',[[-47,40,0],[47,40,0],[12,20,-30],[-12,20,-30]]);
 flat(-47,-32,94,72,'#8a96a0');
 flat(-44,-29,88,66,'#76848e');
 for(let i=-40;i<42;i+=10)line([i,-29,0],[i,37,0],'#98a6af',1);
 for(const [u,vv] of [[-46,-31],[44,-31],[-46,38],[44,38]]){
  line([u,vv,0],[u,vv,-14],'#2b333c',2);
  line([u-7,vv,-14],[u+7,vv,-14],'#cfe0ea',1);line([u,vv-7,-14],[u,vv+7,-14],'#cfe0ea',1);
  mark(u,vv,-14,'#9fe6ff',2,2);
 }
 flat(-5,-29,10,66,'#4c5a63');
 for(let i=-36;i<38;i+=12)mark(-3,i,0,'#ffd88a',2,2);
}
function skyEnvelopes(front,v,site,seed){
 const {project}=v;
 // tre palloni-sostegno sopra la piattaforma, uniti da cavi
 const anchors=[[-40,-26],[40,-26],[0,34]];
 anchors.forEach(([u,vv],i)=>{
  const [bx,by]=project(u,vv,0),[tx,ty]=project(u*.55,vv*.55,105+i*6);
  front.strokeStyle='#2b3440';front.lineWidth=1;front.beginPath();front.moveTo(bx,by);front.lineTo(tx,ty+14);front.stroke();
  const rx=Math.round(17*site.zoom),ry=Math.round(11*site.zoom);
  front.fillStyle='#232b36';front.beginPath();front.ellipse(tx+1,ty+1,rx+1,ry+1,0,0,7);front.fill();
  front.fillStyle=['#d8b777','#b9d3d9','#e4a083'][i];front.beginPath();front.ellipse(tx,ty,rx,ry,0,0,7);front.fill();
  front.fillStyle='#ffffff40';front.beginPath();front.ellipse(tx-rx*.3,ty-ry*.35,rx*.45,ry*.35,0,0,7);front.fill();
  front.strokeStyle='#00000038';for(let k=-2;k<=2;k++){front.beginPath();front.moveTo(tx+k*rx*.35,ty-ry);front.lineTo(tx+k*rx*.35,ty+ry);front.stroke()}
 });
}
function exoticDrawBoat(c,x,y,s,dir,kind,t){
 c.fillStyle='rgba(255,255,255,.35)';for(let k=1;k<5;k++)c.fillRect(Math.round(x-dir*(9+k*4)*s),Math.round(y+1+(k%2)),Math.round(5*s),1);
 c.fillStyle='#1f2a35';c.fillRect(Math.round(x-9*s),Math.round(y),Math.round(18*s),Math.round(3*s));
 c.fillStyle=kind===1?'#b6523a':'#e8edf0';c.fillRect(Math.round(x-8*s),Math.round(y),Math.round(16*s),Math.round(1*s));
 if(kind===0){c.fillStyle='#4a3a2a';c.fillRect(Math.round(x),Math.round(y-12*s),Math.round(s),Math.round(12*s));
  c.fillStyle='#f4f1e6';c.beginPath();c.moveTo(x+s,y-12*s);c.lineTo(x+s,y-1*s);c.lineTo(x+dir*9*s+s,y-1*s);c.closePath();c.fill()}
 else if(kind===1){c.fillStyle='#dfe6ea';c.fillRect(Math.round(x-4*s),Math.round(y-4*s),Math.round(8*s),Math.round(4*s));c.fillStyle='#c0553b';c.fillRect(Math.round(x+dir*2*s),Math.round(y-7*s),Math.round(3*s),Math.round(3*s));
  c.fillStyle='#e4c067';for(let k=0;k<3;k++)c.fillRect(Math.round(x-3*s+k*2.5*s),Math.round(y-3*s),Math.round(s),Math.round(s))}
 else{c.fillStyle='#53636f';c.fillRect(Math.round(x-6*s),Math.round(y-3*s),Math.round(12*s),Math.round(3*s));c.fillStyle='#e0833a';for(let k=0;k<3;k++)c.fillRect(Math.round(x-5*s+k*4*s),Math.round(y-5*s),Math.round(3*s),Math.round(2*s))}
}
function exoticDrawAirship(c,x,y,s,dir,kind){
 if(kind===0){
  c.fillStyle='#0003';c.beginPath();c.ellipse(x+2,y+2,14*s,6*s,0,0,7);c.fill();
  c.fillStyle='#d6c7a0';c.beginPath();c.ellipse(x,y,14*s,6*s,0,0,7);c.fill();
  c.fillStyle='#ffffff55';c.beginPath();c.ellipse(x-3*s,y-2*s,7*s,2*s,0,0,7);c.fill();
  c.fillStyle='#38434f';c.fillRect(x-4*s,y+6*s,8*s,3*s);c.fillStyle='#ffd98a';c.fillRect(x-2*s,y+7*s,s,s);c.fillRect(x+1*s,y+7*s,s,s);
  c.fillStyle='#b9553c';c.beginPath();c.moveTo(x-dir*14*s,y);c.lineTo(x-dir*19*s,y-5*s);c.lineTo(x-dir*19*s,y+5*s);c.closePath();c.fill();
 }else{
  c.fillStyle='#2b3748';c.beginPath();c.moveTo(x+dir*9*s,y);c.lineTo(x-dir*6*s,y-8*s);c.lineTo(x-dir*3*s,y);c.lineTo(x-dir*6*s,y+8*s);c.closePath();c.fill();
  c.fillStyle='#8fd0e0';c.fillRect(x+dir*3*s,y-s,2*s,s);
 }
}
window.exoticScene=function(w,h,p,d,seed,colony={}){
 const counts=d.infra||{},defense=(d.fort||0)+(colony.defense||0);
 const density=p.population>0?Math.floor(Math.log10(p.population))+1:0;
 const key=['exo',p.world,w,h,seed,density,d.buildings,d.damage,d.cityControl,defense,colony.mine,colony.industry,...districtTypes.map(k=>counts[k]||0)].join(':');
 if(surfaceArt?.key===key)return surfaceArt;
 const background=document.createElement('canvas'),foreground=document.createElement('canvas');
 background.width=foreground.width=w;background.height=foreground.height=h;
 const back=background.getContext('2d'),front=foreground.getContext('2d');
 back.imageSmoothingEnabled=front.imageSmoothingEnabled=false;
 back.drawImage(window.exoticBackdrop(w,h,p,seed),0,0);
 const ocean=p.world==='ocean';
 const sites=density?citySitePlans(w,h,seed,new Uint8Array(w*h).fill(3),3):[];
 const scene={key,background,foreground,sites,tracks:[],vents:[],beacons:[]};
 scene.powered=!!(colony.industry||((counts.factory||0)>0&&(counts.power||0)>0));
 // collegamenti tra i distretti: pontili galleggianti o ponti a cavo
 for(let i=1;i<sites.length;i++){
  const a=sites[i-1],b=sites[i],n=Math.max(8,Math.hypot(b.x-a.x,b.y-a.y)/4);
  for(let k=0;k<=n;k++){
   const t=k/n,x=Math.round(a.x+(b.x-a.x)*t),y=Math.round(a.y+(b.y-a.y)*t+(ocean?9:9+Math.sin(t*Math.PI)*10));
   if(ocean){back.fillStyle='#8a6c4a';back.fillRect(x-2,y,5,3);back.fillStyle='#e0833a';if(k%4===0)back.fillRect(x-2,y+3,2,2)}
   else{back.fillStyle='#2b333c';back.fillRect(x,y,2,1);if(k%3===0){back.fillRect(x,y,1,6)}}
  }
 }
 for(const site of sites){
  const base=cityView(back,site.x,site.y,site.zoom),draw=cityView(front,site.x,site.y,site.zoom);
  if(ocean)floatingBase(base,site,seed);else skyBase(base,site,seed);
  const buildings=urbanLots(site,counts,colony,d.damage,defense);
  if(site.id===0&&d.buildings>0)buildings[0].level=Math.max(buildings[0].level,Math.min(3,d.buildings));
  if(site.id===1&&counts.port>1)buildings.push({kind:'warehouse',u:16,v:-2,seed:site.seed+731,level:2});
  const walls=urbanWalls(defense);
  districtArchitecture(draw,site,scene);
  [...buildings,...walls].sort((a,b)=>a.u+a.v+(a.w||14)*.58+(a.d||14)*.58-(b.u+b.v+(b.w||14)*.58+(b.d||14)*.58))
   .forEach(prop=>prop.kind?drawUrbanBuilding(draw,prop,scene):paintUrbanWall(draw,prop));
  if(!ocean)skyEnvelopes(front,draw,site,seed);
  const [x,y]=draw.project(23,40),text=site.label;
  front.font='bold 9px monospace';front.textAlign='center';
  const width=Math.ceil(front.measureText(text).width)+12;
  const lx=Math.min(w-width/2-2,Math.max(width/2+2,x)),ly=Math.min(h-10,y+7);
  front.fillStyle='#10212bea';front.fillRect(lx-width/2,ly-8,width,10);
  front.fillStyle=d.cityControl>site.id?'#a9ead4':'#f0d1a1';front.fillText(text,lx+1,ly);
 }
 // natanti o velivoli animati
 const horizon=Math.round(h*.2),craft=[];
 const count=ocean?8:7;
 for(let i=0;i<count;i++){
  const lane=ocean?horizon+12+rand(seed+i*41)*(h-horizon-24):h*.1+rand(seed+i*41)*h*.8;
  craft.push({y:lane,x0:rand(seed+i*57)*w,sp:(.12+rand(seed+i*63)*.3)*(rand(seed+i*71)>.5?1:-1),s:ocean?(lane>h*.55?2:1):(rand(seed+i*3)>.5?1.4:1),kind:Math.floor(rand(seed+i*89)*3),k:ocean?Math.floor(rand(seed+i*89)*3):i%3===0?1:0});
 }
 scene.animate=(c,frame)=>{
  for(const o of craft){
   const dir=o.sp>0?1:-1,x=((o.x0+o.sp*frame)%(w+60)+w+60)%(w+60)-30;
   const bob=ocean?Math.round(Math.sin(frame*.05+o.x0)):Math.round(Math.sin(frame*.03+o.x0)*2);
   if(ocean)exoticDrawBoat(c,x,o.y+bob,o.s,dir,o.k,frame);else exoticDrawAirship(c,x,o.y+bob,o.s,dir,o.k);
  }
  if(ocean){for(let i=0;i<14;i++){const px=(rand(seed+i*5)*w+frame*.1*(i%3+1))%w,py=horizon+4+rand(seed+i*9)*(h-horizon-6);if((frame+i*17)%40<6){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(px,py,2,1)}}}
 };
 surfaceArt=scene;
 return scene;
};
})();
