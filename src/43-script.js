
(()=>{
const css=document.createElement('style');css.textContent=`
#s3{position:fixed;inset:0;z-index:34;display:none;background:#000;touch-action:none;user-select:none}
body.s3-on #s3{display:block}
#s3cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:auto}
#s3top{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;gap:6px;pointer-events:none;color:#fff;font:12px monospace}
#s3top b{background:rgba(6,14,28,.7);padding:5px 9px;border-radius:8px;border:1px solid #3a5878;font-weight:normal}
#s3top div{display:flex;gap:6px;pointer-events:auto}
#s3 button{all:unset;cursor:pointer;color:#dff;background:rgba(8,18,34,.75);border:2px solid #4a7aa8;border-radius:10px;padding:6px 10px;font:13px monospace;text-align:center}
#s3 button::before,#s3 button::after{display:none!important}
#s3joy{position:absolute;left:22px;bottom:26px;width:128px;height:128px;border-radius:50%;background:rgba(10,24,44,.4);border:2px solid rgba(127,215,255,.5);touch-action:none}
#s3joy i{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:rgba(127,215,255,.55);border:2px solid #cfeaff;pointer-events:none}
#s3btns{position:absolute;right:20px;bottom:30px;display:flex;flex-direction:column;gap:12px}
#s3btns button{width:62px;height:62px;border-radius:50%;padding:0;font:26px/58px monospace}
#s3hint{position:absolute;left:50%;bottom:170px;transform:translateX(-50%);display:none;white-space:nowrap}
#s3scopeInfo{white-space:pre-line;position:absolute;left:50%;top:92px;transform:translateX(-50%);display:none;color:#e8fff4;background:rgba(0,0,0,.6);border:1px solid #7fffb0;border-radius:8px;padding:4px 10px;font:12px/1.4 monospace;width:max-content;max-width:88%;text-align:center;pointer-events:none}
body.s3-scope #s3scopeInfo{display:block}
#s3 #s3fire{display:none;border-color:#ff8a6a}
body.s3-scope #s3 #s3fire{display:block}
body.s3-scope #s3joy{opacity:.35}
#s3open{position:fixed;right:10px;top:104px;z-index:31;display:none;color:#dff;background:rgba(8,18,34,.85);border:2px solid #7fffe1;border-radius:10px;padding:7px 11px;font:13px monospace;cursor:pointer}
body.surf-open:not(.s3-on) #s3open{display:block}
`;document.head.appendChild(css);
const root=document.createElement('div');root.id='s3';
root.innerHTML='<canvas id="s3cv"></canvas><div id="s3top"><b id="s3t"></b><div><button id="s3w">☔ Meteo: auto</button><button id="s3x">🗺 Vista 2D</button></div></div><button id="s3hint"></button><div id="s3joy"><i></i></div><div id="s3btns"><button id="s3fire" title="Spara il dardo sonnifero">💉</button><button id="s3sn" title="Fucile da cecchino galattico">🎯</button><button id="s3j">⤒</button><button id="s3c">👁</button><button id="s3v" style="display:none">🚀</button></div><div id="s3scopeInfo"></div>';
document.body.appendChild(root);
const op=document.createElement('button');op.id='s3open';op.type='button';op.textContent='🥽 Vista 3D';document.body.appendChild(op);
const cv=root.querySelector('#s3cv'),c=cv.getContext('2d'),hint=root.querySelector('#s3hint'),title=root.querySelector('#s3t');
const N=512,MK=N-1,FOV=1.2,TF=Math.tan(FOV/2);
let vk='ship',windS=.5,windA=0,windLat=0,windFwd=0,FA=[],hearts=[],discN=0,veh=null,boost=false,bank=0,alt=64,on=false,W=300,H=560,T=null,img,buf,cols=[],pos={x:256,y:290},ang=-Math.PI/2,pit=0,jz=0,vz=0,third=false,joy={x:0,y:0},wk={},wmode='auto',rafId=0,tt0=0,last=0,hits=[];
// Risoluzione dinamica: parte alta (fino ai pixel reali dello schermo, max 900 colonne) e si adatta da sola alla velocità del telefono
const RESMAX=()=>Math.max(420,Math.min(900,innerWidth*(window.devicePixelRatio||1)));let rsOpened=false,RES=Math.min(760,RESMAX()),resAcc=0,resN=0,resT=0;
function adaptRes(dt){resAcc+=dt;resN++;resT+=dt;if(resT<1.5)return;const avg=resAcc/resN;resAcc=resN=resT=0;
 if(avg>.034&&RES>420){RES=Math.max(420,RES*.85);rs()}else if(avg<.019&&RES<RESMAX()){RES=Math.min(RESMAX(),RES*1.1);rs()}}
const rs=()=>{const k=(on||rsOpened?RES:420)/innerWidth;rsOpened=true;W=cv.width=Math.round(innerWidth*k);H=cv.height=Math.round(innerHeight*k);img=c.createImageData(W,H);buf=new Uint32Array(img.data.buffer);cols=null};addEventListener('resize',()=>{if(on)rs()});rs(); // ridimensiona solo quando la vista è aperta: il menu non paga nulla
const pk=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r;
const R=n=>rand(n);
function vn(x,y,seed,per){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,g=(a,b)=>R(seed+(((a%per)+per)%per)*7919+(((b%per)+per)%per)*104729),u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return g(xi,yi)*(1-u)*(1-v)+g(xi+1,yi)*u*(1-v)+g(xi,yi+1)*(1-u)*v+g(xi+1,yi+1)*u*v}
function fbm(x,y,seed,f0=4,oct=5){let s=0,a=.5,t=0;for(let o=0;o<oct;o++){const f=f0<<o;s+=a*vn(x/N*f,y/N*f,seed+o*131,f);t+=a;a*=.5}return s/t}
const BIO=[
 {n:'Oceano',sky:[[96,160,215],[205,228,243]],fog:[196,218,236],fogD:330,rain:.7,wl:23,amp:56,city:[[232,240,246],[150,200,215],[200,215,225]],tree:'palm'},
 {n:'Deserto',sky:[[214,160,100],[243,222,176]],fog:[238,208,166],fogD:430,rain:.04,wl:-1,amp:48,city:[[222,190,140],[190,150,100],[236,214,170]],tree:'cactus'},
 {n:'Foreste',sky:[[110,150,175],[190,208,212]],fog:[178,200,200],fogD:270,rain:.6,wl:-1,amp:44,city:[[150,165,150],[120,138,120],[196,186,160]],tree:'pine'},
 {n:'Vulcani',sky:[[58,26,24],[150,64,38]],fog:[120,56,38],fogD:260,rain:0,wl:-1,amp:70,city:[[70,64,66],[110,72,58],[90,90,98]],tree:'spike'}];
const BIO_SEA={n:'Mondo d’acqua',sky:[[92,152,216],[212,232,245]],fog:[192,216,236],fogD:520,rain:.3,wl:20,amp:30,city:[[236,242,248],[160,204,222],[210,222,232]],tree:'palm'};
const BIO_GAS={n:'Gigante gassoso',sky:[[46,36,84],[244,180,124]],fog:[228,178,142],fogD:560,rain:0,wl:-1,amp:24,city:[[232,232,240],[150,190,218],[214,204,184]],tree:'none'};
const GB=[[238,198,152],[216,152,102],[248,228,198],[192,124,92],[250,242,228]];
const PAD={x:256,y:256,r:30},CITY={x:430,y:170,r:62};
function build(si,pi,over){
 const p=systems[si].planets[pi],world=over?.world??p.world,sea=world==='ocean'&&world!=='gas',type=world==='gas'?5:(over?.type??p.type),B=type===5?BIO_GAS:sea?BIO_SEA:(BIO[type]||BIO[2]),seed=hash(si*977+pi*131+11)&0xffffff;
 const hm=new Float32Array(N*N),cm=new Uint32Array(N*N),wd=new Uint8Array(N*N).fill(255),lava=type===3;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let h=fbm(x,y,seed,4,5);
  if(type===1){const rid=Math.abs(Math.sin((x*.045+fbm(x,y,seed+9,3,3)*5)))*.5;h=h*.55+rid*.45}
  if(type===3){h=Math.pow(h,1.9)*1.5}
   if(type===5)h=.3+h*.7;
   if(sea)h=Math.pow(h,2.4)*1.9;
  hm[y*N+x]=h*B.amp;}
 // spianamento: piattaforma della nave e città
 const flat=(cx,cy,r,hb)=>{for(let y=cy-r-14;y<=cy+r+14;y++)for(let x=cx-r-14;x<=cx+r+14;x++){const d=Math.hypot(x-cx,y-cy);if(d>r+14)continue;const s=d<r?1:1-(d-r)/14,i=(y&MK)*N+(x&MK);hm[i]=hm[i]*(1-s)+hb*s}};
 const base=type===5?40:Math.max(type===0?B.wl+4:8,hm[PAD.y*N+PAD.x]);flat(PAD.x,PAD.y,PAD.r,base);
 const cb=type===5?40:Math.max(type===0?B.wl+4:8,hm[CITY.y*N+CITY.x]);flat(CITY.x,CITY.y,CITY.r,cb);
  if(sea)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dp=Math.hypot(x-PAD.x,y-PAD.y),dc=Math.hypot(x-CITY.x,y-CITY.y);if((dp>PAD.r+14&&dp<PAD.r+50)||(dc>CITY.r+14&&dc<CITY.r+40)){const i=y*N+x;hm[i]=Math.min(hm[i],B.wl-3)}}
  const SA=-2.3,SDX=Math.cos(SA),SDY=Math.sin(SA),shm=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const h0=hm[y*N+x];let sd=0;for(let k=2;k<=34;k+=2){const hh=hm[(((y+SDY*k)|0)&MK)*N+(((x+SDX*k)|0)&MK)];if(hh>h0+k*.5){sd=1;break}}shm[y*N+x]=sd}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let h=hm[i];
  const gx=hm[y*N+((x+1)&MK)]-hm[y*N+((x-1)&MK)],gy=hm[((y+1)&MK)*N+x]-hm[((y-1)&MK)*N+x],lit=-(gx*SDX+gy*SDY),sh=Math.max(.5,Math.min(1.4,1+lit*.17))*(shm[i]?.68:1),nz=fbm(x,y,seed+55,32,2),det=vn(x/N*128,y/N*128,seed+77,128),dn=.84+nz*.2+det*.22,stp=Math.abs(gx)+Math.abs(gy);
  let r,g,b;
  if(type===5){const band=y/N*7+nz*.9+det*.3,bi=Math.floor(band),bf=band-bi,pa=GB[((bi%5)+5)%5],pb=GB[(((bi+1)%5)+5)%5],t2=bf*bf*(3-2*bf),hh=Math.min(1,Math.max(0,(h-8)/16));r=pa[0]+(pb[0]-pa[0])*t2+hh*14;g=pa[1]+(pb[1]-pa[1])*t2+hh*14;b=pa[2]+(pb[2]-pa[2])*t2+hh*14}
   else if(type===0){if(h<B.wl){const dep=Math.min(1,(B.wl-h)/18);r=30-dep*22+(1-dep)*30;g=96-dep*50+(1-dep)*50;b=140-dep*40+(1-dep)*20;wd[i]=Math.min(250,(B.wl-h)*4);hm[i]=B.wl}
   else if(h<B.wl+2.6){r=226;g=212;b=160}else if(h<B.wl+22){const t=(h-B.wl)/22;r=70+nz*30;g=140-t*30;b=62+nz*16}else{r=130+nz*30;g=124+nz*26;b=116+nz*22}}
  else if(type===1){const t=Math.min(1,h/B.amp);r=224-t*30;g=178-t*34;b=116-t*34;if(h>B.amp*.78){r=150+nz*40;g=116+nz*30;b=92}}
  else if(type===2){const t=Math.min(1,h/B.amp);if(t<.7){r=44+nz*40+t*20;g=96+nz*54-t*30;b=40+nz*20}else{r=110+nz*50;g=108+nz*40;b=98+nz*30}}
  else{ if(h<14){r=255;g=110+nz*70;b=20;hm[i]=14;r*=1}else if(h<30){r=48+nz*20;g=40+nz*14;b=40+nz*14}else{r=88+nz*50;g=64+nz*28;b=56+nz*22}}
  if(type===0||type===2){if(stp>7){const m=Math.min(.65,(stp-7)*.07);r=r*(1-m)+120*m;g=g*(1-m)+114*m;b=b*(1-m)+108*m}if(h>B.amp*.86){const m=Math.min(1,(h-B.amp*.86)/6);r+=(240-r)*m;g+=(244-g)*m;b+=(248-b)*m}}
   const lv=type===3&&h<14?1.2:sh*dn;
  const dc=Math.hypot(x-CITY.x,y-CITY.y),dp=Math.hypot(x-PAD.x,y-PAD.y);
  if(dc<CITY.r+6){const road=((x%16<2)||(y%16<2));r=g=b=road?138:96;if(dc>CITY.r)r=g=b=70}
  if((type===5||sea)&&((dc<CITY.r+14&&dc>=CITY.r+6)||(dp<PAD.r+14&&dp>=PAD.r))){r=g=b=type===5?72:108}
   if(dp<PAD.r){r=g=b=88;if(Math.abs(dp-PAD.r*.82)<1.1){r=240;g=200;b=40}if(dp<2)r=g=b=210}
  cm[i]=pk(Math.min(255,r*lv)|0,Math.min(255,g*lv)|0,Math.min(255,b*lv)|0)}
 // edifici
 const d=surfaceData(si,pi),count=Math.max(10,Math.min(80,Math.round(10+(p.population||0)/380+(d.buildings||0)*3))),bs=[];
 const NAMES=['Torre residenziale','Mercato','Officina','Laboratorio','Deposito','Ospedale','Centrale energetica','Spazioporto','Accademia','Caserma'],pal=B.city;
 let tries=0;
 while(bs.length<count&&tries++<900){const ang0=R(seed+tries*7)*6.283,rad=Math.sqrt(R(seed+tries*13))*(CITY.r-8),gx=Math.round((CITY.x+Math.cos(ang0)*rad)/16)*16+8,gy=Math.round((CITY.y+Math.sin(ang0)*rad)/16)*16+8;
  const w=7+R(seed+tries*17)*6,dd=7+R(seed+tries*19)*6;if(Math.hypot(gx-CITY.x,gy-CITY.y)>CITY.r-6)continue;
  if(bs.some(q=>Math.abs(q.x-gx)<1&&Math.abs(q.y-gy)<1))continue;
  const cen=1-Math.hypot(gx-CITY.x,gy-CITY.y)/CITY.r,hgt=7+R(seed+tries*23)*14+cen*cen*58*(.6+Math.min(1,(p.population||0)/6000)*.6);
  bs.push({x0:gx-w/2,x1:gx+w/2,y0:gy-dd/2,y1:gy+dd/2,h:hgt,g:cb,pal:pal[tries%3],name:NAMES[hash(seed+tries)%NAMES.length],tex:null,cx:gx,cy:gy,seed:seed+tries})}
 // il più centrale è il centro civico
 bs.sort((a,b)=>Math.hypot(a.cx-CITY.x,a.cy-CITY.y)-Math.hypot(b.cx-CITY.x,b.cy-CITY.y));if(bs[0]){bs[0].name='Centro civico';bs[0].civic=true;bs[0].h=Math.max(bs[0].h,40)}
 // vegetazione
 const trees=[];const tn=type===5?0:type===2?520:type===0?(sea?26:90):type===1?80:110;
 for(let k=0;k<tn*3&&trees.length<tn;k++){const tx=(R(seed+k*31)*N)|0,ty=(R(seed+k*37+5)*N)|0,i=ty*N+tx,h=hm[i];
  if(Math.hypot(tx-PAD.x,ty-PAD.y)<PAD.r+4||Math.hypot(tx-CITY.x,ty-CITY.y)<CITY.r+8)continue;if(type===0&&h<B.wl+3)continue;if(type===3&&h<18)continue;if(type===2&&h>B.amp*.72)continue;
  trees.push({x:tx+.5,y:ty+.5,g:h,s:.7+R(seed+k*41)*.7,k:hash(seed+k)%3})}
 const cars=[];for(let k=0;k<20;k++){const dir=k%2?'x':'y',lc=16*Math.round(((dir==='x'?CITY.x:CITY.y)+(R(seed+k*5+3)-.5)*CITY.r*1.5-1)/16)+1;cars.push({dir,lc,pp:(dir==='x'?CITY.y:CITY.x)+(R(seed+k*9)-.5)*CITY.r*1.6,v:(5+R(seed+k*11)*8)*(R(seed+k*13)>.5?1:-1),h:hash(seed+k)%360,x:0,y:0})}
  return {p,type,B,sea,cb,cars,hm,cm,wd,bs,trees,seed,d,rain:over?.rain??(hash(seed+Math.floor(state.day/3))%100<B.rain*100)}}
// --- sprite alberi ---
const tcache={};
function treeSpr(kind,k){const key=kind+k;if(tcache[key])return tcache[key];const s=document.createElement('canvas'),x=(s.width=56,s.height=96,s.getContext('2d'));
  const lg=(x0,x1,c0,c1,c2)=>{const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,c0);g.addColorStop(.45,c1);g.addColorStop(1,c2);return g};
  const tri=(g,pts)=>{x.fillStyle=g;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()};
  if(kind==='pine'){const cl=[['#143d20','#2f7d40','#0d2a15'],['#1a4a28','#3a9150','#10331c'],['#16452a','#34864a','#0e2e19']][k];
   x.fillStyle=lg(24,32,'#2a1a10','#6a4528','#24160c');x.fillRect(24,74,8,22);
   tri(lg(6,50,cl[0],cl[1],cl[2]),[[28,56],[52,86],[4,86]]);tri(lg(4,52,cl[0],cl[1],cl[2]),[[28,32],[50,66],[6,66]]);tri(lg(8,48,cl[0],cl[1],cl[2]),[[28,4],[46,42],[10,42]]);
   x.fillStyle='rgba(255,255,255,.10)';for(let q=0;q<26;q++){x.fillRect(12+(hash(q*3+k)%32),12+(hash(q*7+k)%66),2,1)}x.save();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.25)';x.fillRect(28,6,18,80);x.restore()}
  else if(kind==='palm'){x.strokeStyle=lg(24,32,'#6a4a26','#b98a52','#5a3c1c');x.lineWidth=5;x.lineCap='round';x.strokeStyle='#9a7040';x.beginPath();x.moveTo(26,96);x.quadraticCurveTo(32,60,28,36);x.stroke();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1.5;for(let q=0;q<9;q++){x.beginPath();x.moveTo(24,92-q*7);x.lineTo(31,90-q*7);x.stroke()}
   for(let a=0;a<7;a++){const an=a*.9+.3,ex=28+Math.cos(an)*24,ey=36+Math.sin(an)*9-2;x.lineCap='round';x.strokeStyle=a%2?'#2a7a36':'#3a9a48';x.lineWidth=4.5;x.beginPath();x.moveTo(28,36);x.quadraticCurveTo(28+Math.cos(an)*14,18,ex,ey+10);x.stroke();x.strokeStyle='rgba(190,255,170,.35)';x.lineWidth=1.2;x.beginPath();x.moveTo(28,35);x.quadraticCurveTo(28+Math.cos(an)*14,17,ex,ey+9);x.stroke()}
   x.fillStyle='#5a3a1a';x.beginPath();x.arc(26,38,3,0,7);x.arc(31,39,3,0,7);x.fill()}
  else if(kind==='cactus'){const gg=lg(18,38,'#2f6a34','#6fb060','#2a5a2e');x.fillStyle=gg;x.beginPath();x.roundRect(21,16,14,80,7);x.fill();x.beginPath();x.roundRect(6,44,8,26,4);x.fill();x.beginPath();x.roundRect(6,62,20,8,4);x.fill();x.beginPath();x.roundRect(42,32,8,34,4);x.fill();x.beginPath();x.roundRect(32,56,18,8,4);x.fill();
   x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1;for(let q=0;q<4;q++){x.beginPath();x.moveTo(24+q*3,20);x.lineTo(24+q*3,94);x.stroke()}x.fillStyle='rgba(255,255,255,.35)';for(let q=0;q<22;q++)x.fillRect(22+(hash(q*5+k)%12),20+(hash(q*11+k)%72),1,1);x.fillStyle='#ff7ab0';x.beginPath();x.arc(28,14,3.2,0,7);x.fill()}
  else{tri(lg(10,46,'#120e10','#4a3a40','#0c090a'),[[28,2],[46,96],[10,96]]);const gv=x.createLinearGradient(0,10,0,90);gv.addColorStop(0,'rgba(255,200,60,.95)');gv.addColorStop(1,'rgba(255,60,10,.0)');x.shadowColor='#ff5a10';x.shadowBlur=8;x.fillStyle=gv;x.fillRect(27,12,2.4,60);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.10)';x.fillRect(22,30,1.5,50)}
  return tcache[key]=s}
// --- nave parcheggiata: voxel dalla sprite reale ---
let shipVox=null,shipKey='';
function shipVoxels(){const sh=state.ships[0];let sp=null;try{sp=spriteForShip(sh,0)}catch(e){}if(!sp)return null;
 const key=sh.uid+':'+sp.width+':'+(sh.modules?JSON.stringify(sh.modules):'');if(shipVox&&shipKey===key)return shipVox;
 const w=sp.width,h=sp.height,tc=document.createElement('canvas');tc.width=w;tc.height=h;const x=tc.getContext('2d');x.drawImage(sp,0,0);const id=x.getImageData(0,0,w,h).data;
 const st=Math.max(1,Math.ceil(Math.sqrt(w*h/3400))),gw=Math.ceil(w/st),gh=Math.ceil(h/st),op=new Uint8Array(gw*gh),dist=new Float32Array(gw*gh).fill(99);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const o=((Math.min(h-1,j*st))*w+Math.min(w-1,i*st))*4;op[j*gw+i]=id[o+3]>60?1:0;if(!op[j*gw+i])dist[j*gw+i]=0}
 for(let pass=0;pass<2;pass++)for(let jj=0;jj<gh;jj++)for(let ii=0;ii<gw;ii++){const j=pass?gh-1-jj:jj,i=pass?gw-1-ii:ii,k=j*gw+i;if(!op[k])continue;let m=dist[k];
  for(const [a,b] of pass?[[1,0],[0,1],[1,1],[-1,1]]:[[-1,0],[0,-1],[-1,-1],[1,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=gw||nj>=gh){m=Math.min(m,1);continue}m=Math.min(m,dist[nj*gw+ni]+(a&&b?1.4:1))}dist[k]=m}
 const L=38,k=L/h,out=[];
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const q=j*gw+i;if(!op[q])continue;const o=((Math.min(h-1,j*st))*w+Math.min(w-1,i*st))*4;
  out.push({lx:(i*st-w/2)*k,ly:(j*st-h/2)*k,z:1.6+Math.min(dist[q],7)/7*6.4,col:[id[o],id[o+1],id[o+2]],bw:st*k})}
 {let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;for(const o of out){mnx=Math.min(mnx,o.lx);mxx=Math.max(mxx,o.lx);mny=Math.min(mny,o.ly);mxy=Math.max(mxy,o.ly)}
  for(const [fx,fy] of [[.62,.4],[-.62,.4],[.25,-.5],[-.25,-.5]]){const lx=(mnx+mxx)/2+(mxx-mnx)/2*fx,ly=(mny+mxy)/2+(mxy-mny)/2*fy;out.push({lx,ly,z:1.6,z0:0,col:[78,88,104],bw:.8});out.push({lx,ly,z:.4,z0:0,col:[44,48,58],bw:2.4})}}
  shipKey=key;return shipVox={v:out,len:L}}
// ---- stato di gioco ----
function groundAt(x,y){const xi=Math.floor(x)&MK,yi=Math.floor(y)&MK;return T.hm[yi*N+xi]}
let skyU=null,cloudT=null,tr=null,depth=null,prof=null,fogK=null,cosA=null,dX=null,dY=null,skyRow=null;
function prep(){const hz=Math.floor(H*.5);depth=[];let z=1.6,dz=.5;while(z<720){depth.push(z);dz=z<24?.18+z*.014:z*.012+.5;z+=dz}
 prof=new Int16Array(depth.length*W);fogK=new Float32Array(depth.length);cosA=new Float32Array(W);dX=new Float32Array(W);dY=new Float32Array(W);skyU=new Float32Array(W);rebuildCols()}
function rebuildCols(){for(let x=0;x<W;x++){const o=((x+.5)/W-.5)*2*TF,a=ang+Math.atan(o),ca=1/Math.cos(Math.atan(o));dX[x]=Math.cos(a)*ca;dY[x]=Math.sin(a)*ca;skyU[x]=a}}
function fogD(){return T.B.fogD*(rainNow()?.5:1)}
function rainNow(){return wmode==='rain'?true:wmode==='clear'?false:T.rain}
const kOf=d=>{let lo=0,hi=depth.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(depth[m]<d)lo=m;else hi=m-1}return lo};
let cam={x:0,y:0,z:0},hzp=0,SC=0,F=0;
function profAt(sx,d){const x=Math.max(0,Math.min(W-1,sx|0)),k=kOf(d);return prof[k*W+x]}
// ---- texture del mondo: nuvole su un piano prospettico, dettaglio del suolo, normali delle onde ----
let CLD=null,CLDS=null,DET=null,WN=null;
function worldTex(){
 CLD=new Float32Array(65536);CLDS=new Float32Array(65536);let mn=9,mx=-9;
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){let s=0,a=.5,t=0;for(let o=0;o<6;o++){const f=4<<o;s+=a*vn(i/256*f,j/256*f,4242+o*17,f);t+=a;a*=.5}const v=s/t;CLD[j*256+i]=v;if(v<mn)mn=v;if(v>mx)mx=v}
 for(let i=0;i<65536;i++)CLD[i]=(CLD[i]-mn)/(mx-mn);
 const SAZ=-2.3,sx=Math.cos(SAZ),sy=Math.sin(SAZ);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){const p=j*256+i,d=CLD[p];let occ=0;for(let k=1;k<=4;k++){const q=(((j+Math.round(sy*k*2))&255)<<8)|((i+Math.round(sx*k*2))&255);occ+=Math.max(0,CLD[q]-d)}CLDS[p]=Math.max(.3,Math.min(1,1-occ*1.6-(d-.5)*.5))}
 DET=new Float32Array(65536);for(let j=0;j<256;j++)for(let i=0;i<256;i++)DET[j*256+i]=(vn(i/256*16,j/256*16,77,16)-.5)*1.3+(vn(i/256*64,j/256*64,91,64)-.5)*.7;
 WN=new Float32Array(128*128*2);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const a=i/128*TAU,b=j/128*TAU;let nx=0,ny=0;for(const [kx,ky,am] of [[3,1,.5],[1,4,.4],[5,-2,.25],[-7,5,.15],[11,9,.08]]){const ph=kx*a+ky*b;nx+=Math.cos(ph)*kx*am*.1;ny+=Math.cos(ph)*ky*am*.1}WN[(j*128+i)*2]=nx;WN[(j*128+i)*2+1]=ny}
}
const TAU=Math.PI*2;
function renderTerrain(t){
 const B=T.B,hz=hzp,sky=B.sky,rainy=rainNow(),fr=B.fog;
 if(!CLD)worldTex();
 rebuildCols();
 const SAZ=-2.3,sunA=((SAZ-ang+9.4248)%6.2832)-3.1416,sunFront=Math.abs(sunA)<1.3&&!rainy,sunX=W/2+Math.tan(sunA)*F,sunY=hz-H*.16,sR=W*.5;
 const cz=cam.z,CH=Math.max(60,300-cz),drift=t*(1.5+windS*6),th=rainy?.36:.5,cvr=1/(rainy?.3:.22);
 const lit=rainy?[178,182,190]:T.type===3?[255,170,130]:T.type===1?[255,240,220]:[255,253,248],shd=rainy?[86,92,104]:T.type===3?[90,40,34]:[150,162,186];
 const hzc=Math.max(0,Math.min(H,hz));
 // cielo con nuvole proiettate su un piano in quota: si allontanano verso l'orizzonte come quelle vere
 for(let y=0;y<H;y++){const q=Math.max(0,Math.min(1,y/hz)),a=sky[0],b=sky[1],hf=Math.pow(q,4)*.85;let r=a[0]+(b[0]-a[0])*q,g=a[1]+(b[1]-a[1])*q,bb=a[2]+(b[2]-a[2])*q;r+=(fr[0]-r)*hf;g+=(fr[1]-g)*hf;bb+=(fr[2]-bb)*hf;if(rainy){r=r*.55+95;g=g*.55+100;bb=bb*.55+108}
  if(y>=hzc){buf.fill(pk(r|0,g|0,bb|0),y*W,(y+1)*W);continue}
  const slope=(hz-y)/SC,dist=CH/Math.max(.0005,slope),fade=Math.exp(-dist/3200)*Math.min(1,slope*14),row=y*W;
  for(let x=0;x<W;x++){let R2=r,G2=g,B2=bb;
   if(fade>.02){const u=(cam.x+dX[x]*dist+drift)/9,v=(cam.y+dY[x]*dist+drift*.4)/9,ui=Math.floor(u),vi=Math.floor(v),fu=u-ui,fv=v-vi,i0=ui&255,i1=(ui+1)&255,j0=(vi&255)<<8,j1=((vi+1)&255)<<8;
    const d=(CLD[j0|i0]*(1-fu)+CLD[j0|i1]*fu)*(1-fv)+(CLD[j1|i0]*(1-fu)+CLD[j1|i1]*fu)*fv;
    let ca=(d-th)*cvr;if(ca>0){if(ca>1)ca=1;ca=ca*ca*(3-2*ca)*fade;const sh=CLDS[j0|i0]*(1-ca*.25);let cr=shd[0]+(lit[0]-shd[0])*sh,cg=shd[1]+(lit[1]-shd[1])*sh,cb=shd[2]+(lit[2]-shd[2])*sh;
     if(sunFront){const dx2=x-sunX,dy2=y-sunY,dd=(dx2*dx2+dy2*dy2)/(W*W*.03);if(dd<1){const e=(1-dd)*(1-ca)*.9;cr+=(255-cr)*e;cg+=(240-cg)*e;cb+=(200-cb)*e}}
     R2+=(cr-R2)*ca;G2+=(cg-G2)*ca;B2+=(cb-B2)*ca}}
   if(sunFront){const dx2=x-sunX;if(dx2>-sR&&dx2<sR){const dy2=y-sunY,dd=dx2*dx2+dy2*dy2,gl=Math.exp(-dd/(W*W*.012))*.5+Math.exp(-dd/(W*W*.0009))*.45,disc=dd<(W*.02)*(W*.02)?1:0;R2+=(255-R2)*Math.min(1,gl+disc);G2+=(238-G2)*Math.min(1,gl+disc);B2+=(190-B2)*Math.min(1,gl*.9+disc)}}
   buf[row+x]=pk(R2>255?255:R2|0,G2>255?255:G2|0,B2>255?255:B2|0)}}
 const fd=fogD();
 const yb=new Int16Array(W).fill(H);
 const cx0=cam.x,cy0=cam.y,isW=T.type===0,wl0=T.B.wl,mLow=wl0>0?wl0:(T.type===5?14:6),mistA=(T.type===1?.1:.3)+(rainy?.2:0),HM=T.hm,CM=T.cm,WD=T.wd;
 const ws=.6+windS,wt1=t*.07*ws,wt2=t*.05*ws;
 for(let k=0;k<depth.length;k++){const z=depth[k],fk=Math.min(.97,1-Math.exp(-Math.pow(z/fd,1.35))),mz=Math.min(1,z/150)*mistA;fogK[k]=fk;const inv=SC/z,ifk=1-fk;
  const fr0=fr[0]*fk,fg0=fr[1]*fk,fb0=fr[2]*fk,near=z<55,dk=z<80?(1-z/80)*.16:0,wDet=Math.max(0,1-z/260);
  for(let x=0;x<W;x++){const fx=cx0+dX[x]*z,fy=cy0+dY[x]*z,xi=Math.floor(fx),yi=Math.floor(fy),i=((yi&MK)<<9)|(xi&MK);
   const h0=HM[i];const wat=isW&&h0<=wl0+.01;let h=h0,c0=CM[i],r,g,b;
   if(near&&!wat){const u=fx-xi,v=fy-yi,i1=((yi&MK)<<9)|((xi+1)&MK),i2=(((yi+1)&MK)<<9)|(xi&MK),i3=(((yi+1)&MK)<<9)|((xi+1)&MK),a0=(1-u)*(1-v),a1=u*(1-v),a2=(1-u)*v,a3=u*v;
    h=HM[i]*a0+HM[i1]*a1+HM[i2]*a2+HM[i3]*a3;
    const c1=CM[i1],c2=CM[i2],c3=CM[i3];r=(c0&255)*a0+(c1&255)*a1+(c2&255)*a2+(c3&255)*a3;g=((c0>>8)&255)*a0+((c1>>8)&255)*a1+((c2>>8)&255)*a2+((c3>>8)&255)*a3;b=((c0>>16)&255)*a0+((c1>>16)&255)*a1+((c2>>16)&255)*a2+((c3>>16)&255)*a3}
   else{r=c0&255;g=(c0>>8)&255;b=(c0>>16)&255}
   if(wat)h=wl0+waveAt(fx,fy,t);
   const ys=hz+(cz-h)*inv;
   if(ys<yb[x]){
    if(wat){
     // normale dell'acqua: due mappe d'onde che scorrono in direzioni diverse
     const p1=(((((fy*1.6+wt1*40)|0)&127)<<7)|(((fx*1.6+wt1*55)|0)&127))<<1,p2=(((((fy*.55-wt2*30)|0)&127)<<7)|(((fx*.6+wt2*20)|0)&127))<<1;
     const nx=(WN[p1]+WN[p2]*1.4)*wDet,ny=(WN[p1+1]+WN[p2+1]*1.4)*wDet;
     const s2=(cz-h)/z,fres=Math.min(1,.03+.97*Math.pow(Math.max(0,1-Math.min(1,s2*2.4+ny*.35)),5)*1.15);
     let yr=((2*hz-ys)|0)+((nx*7+ny*5)*Math.min(3,SC/z*.6)|0);if(yr<0)yr=0;if(yr>H-1)yr=H-1;
     const rc=buf[yr*W+x],rr=rc&255,rg=(rc>>8)&255,rb=(rc>>16)&255;
     r=r*(1-fres)+rr*fres;g=g*(1-fres)+rg*fres;b=b*(1-fres)+rb*fres;
     // riflesso del sole sulle creste
     if(rr+rg+rb>690){const sp=Math.max(0,nx*1.3+ny)*.9;r+=sp*90;g+=sp*85;b+=sp*70}
     // schiuma a riva e creste spezzate dal vento
     const dw=WD?WD[i]:99;let fo=0;if(dw<16){fo=(1-dw/16);fo*=.45+.55*Math.max(0,Math.sin(t*1.6-dw*.5+(fx+fy)*.07))}
     if(windS>.45&&ny+nx>.55*(1.6-windS))fo=Math.max(fo,(ny+nx-.55)*.8*wDet);
     if(fo>0){if(fo>1)fo=1;r+=(238-r)*fo;g+=(244-g)*fo;b+=(246-b)*fo}
    }else if(dk>0){const du=fx*4,dvv=fy*4,di=Math.floor(du),dj=Math.floor(dvv),eu=du-di,ev=dvv-dj,o0=(dj&255)<<8,o1=((dj+1)&255)<<8,q0=di&255,q1=(di+1)&255,dv=((DET[o0|q0]*(1-eu)+DET[o0|q1]*eu)*(1-ev)+(DET[o1|q0]*(1-eu)+DET[o1|q1]*eu)*ev)*dk+1;r*=dv;g*=dv;b*=dv}
    if(mz>.01){const ms=mz*Math.max(0,1-(h-mLow)/16)*(.75+.25*Math.sin(fx*.045+t*.25)*Math.sin(fy*.04-t*.2));if(ms>.01){r+=(fr[0]-r)*ms;g+=(fr[1]-g)*ms;b+=(fr[2]-b)*ms}}
    if(T.type===3&&h<=14.01){const e=1-fk*.5;r=r*e+fr0;g=g*e+fg0;b=b*e+fb0}else{r=r*ifk+fr0;g=g*ifk+fg0;b=b*ifk+fb0}
    const col=pk(r>255?255:r|0,g>255?255:g|0,b>255?255:b|0);let y0=ys<0?0:ys|0;const y1=yb[x];for(let y=y0;y<y1;y++)buf[y*W+x]=col;yb[x]=y0}
   prof[k*W+x]=yb[x]}}
 c.putImageData(img,0,0)}
// ---- oggetti ----
function proj(wx,wy,wz){const dx=wx-cam.x,dy=wy-cam.y,fx=Math.cos(ang),fy=Math.sin(ang),d=dx*fx+dy*fy,l=dx*-fy+dy*fx;return {d,sx:W/2+l/Math.max(.01,d)*F,sy:hzp+(cam.z-wz)/Math.max(.01,d)*SC,l}}
function fogRGBA(d,a=1){const fk=Math.min(.97,1-Math.exp(-Math.pow(d/fogD(),1.35)));const f=T.B.fog;return 'rgba('+f[0]+','+f[1]+','+f[2]+','+(fk*a)+')'}
function facadeTex(b){if(b.tex)return b.tex;const th=Math.max(48,Math.round(b.h*4)),tw=128,s=document.createElement('canvas');s.width=tw;s.height=th;const x=s.getContext('2d');
  const [r,g,bb]=b.pal,m=k=>'rgb('+Math.min(255,r*k|0)+','+Math.min(255,g*k|0)+','+Math.min(255,bb*k|0)+')';
  let gr=x.createLinearGradient(0,0,0,th);gr.addColorStop(0,m(1.14));gr.addColorStop(1,m(.6));x.fillStyle=gr;x.fillRect(0,0,tw,th);
  for(let xx=0;xx<tw;xx+=32){x.fillStyle='rgba(255,255,255,.10)';x.fillRect(xx,0,2,th);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(xx+2,0,3,th)}
  const fh=18;for(let y=10;y<th-30;y+=fh){x.fillStyle='rgba(0,0,0,.24)';x.fillRect(0,y+fh-3,tw,3);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,y+fh-4,tw,1);
   for(let xx=6;xx<tw-8;xx+=16){const lit=hash(b.seed*7+y*13+xx)%5<2,wg=x.createLinearGradient(0,y+2,0,y+13);if(lit){wg.addColorStop(0,'#fff3c4');wg.addColorStop(1,'#ffb35a')}else{wg.addColorStop(0,'#7aa0c8');wg.addColorStop(1,'#16263a')}
    if(lit){x.shadowColor='rgba(255,200,110,.9)';x.shadowBlur=6}x.fillStyle=wg;x.fillRect(xx,y+2,10,11);x.shadowBlur=0;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(xx,y+2,10,1);x.fillRect(xx+4.5,y+2,1,11);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(xx,y+13,10,1)}}
  x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,th-26,tw,26);x.fillStyle='#1d2b3c';x.fillRect(tw/2-9,th-22,18,22);x.fillStyle='#ffd88a';x.fillRect(tw/2-1,th-22,2,22);
  x.fillStyle='rgba(255,255,255,.4)';x.fillRect(0,0,tw,2);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,2,tw,3);
  if(b.civic){x.shadowColor='#7fffe1';x.shadowBlur=8;x.fillStyle='#7fffe1';x.fillRect(0,6,tw,2);x.shadowBlur=0}
  return b.tex=s}
function drawBuilding(b){
 const ox=cam.x,oy=cam.y,tex=facadeTex(b),bw=b.x1-b.x0,bd=b.y1-b.y0;let x0s=1e9,x1s=-1e9,y0s=1e9,y1s=-1e9;
 for(let x=0;x<W;x++){const dx=dX[x],dy=dY[x];
  let tn=-1e9,tf=1e9,face=0;
  // slab x
  if(Math.abs(dx)>1e-6){let a=(b.x0-ox)/dx,bb=(b.x1-ox)/dx;if(a>bb){const q=a;a=bb;bb=q}if(a>tn){tn=a;face=0}if(bb<tf)tf=bb}else if(ox<b.x0||ox>b.x1)continue;
  if(Math.abs(dy)>1e-6){let a=(b.y0-oy)/dy,bb=(b.y1-oy)/dy;if(a>bb){const q=a;a=bb;bb=q}if(a>tn){tn=a;face=1}if(bb<tf)tf=bb}else if(oy<b.y0||oy>b.y1)continue;
  if(tf<tn||tf<.8)continue;const z=tn;if(z<.8)continue;
  const hx=ox+dx*z,hy=oy+dy*z,u=face===0?(hy-b.y0)/bd:(hx-b.x0)/bw;
  let yT=hzp+(cam.z-(b.g+b.h))/z*SC,yB=hzp+(cam.z-b.g)/z*SC;const pr=prof[kOf(z)*W+x];if(yT>=pr)continue;
  const full=yB-yT;let yB2=Math.min(yB,pr);if(yB2<=yT)continue;
  const sh=Math.max(1,(yB2-yT)),srcH=tex.height*Math.min(1,(yB2-yT)/full);
  c.drawImage(tex,Math.min(tex.width-1,Math.floor(u*tex.width)),0,1,srcH,x,yT,1,sh);
  if(face===1){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,yT,1,sh)}
  c.fillStyle=fogRGBA(z);c.fillRect(x,yT,1,sh);
  if(x<x0s)x0s=x;if(x>x1s)x1s=x;if(yT<y0s)y0s=yT;if(yB2>y1s)y1s=yB2}
 if(x1s>=x0s)hits.push({x0:x0s,x1:x1s,y0:y0s,y1:y1s,b})}
const scr=document.createElement('canvas');scr.width=scr.height=8;
function drawSprite(spr,wx,wy,g,hgt,asp,off=0,flip=false,sw=0){const p=proj(wx,wy,g+off);if(p.d<1.2||p.d>420)return;const hh=hgt/p.d*SC,ww=hh*asp;if(p.sx<-ww||p.sx>W+ww)return;
  const pr=profAt(p.sx,p.d);const top=p.sy-hh;if(top>=pr)return;const fk=Math.min(.97,1-Math.exp(-Math.pow(p.d/fogD(),1.35)));
  if(p.d<170&&p.sy<pr&&ww>2){c.save();c.translate(p.sx+ww*.2,p.sy);c.scale(1,.22);const sg=c.createRadialGradient(0,0,0,0,0,ww*.65);sg.addColorStop(0,'rgba(0,0,0,'+(.4*(1-fk)).toFixed(3)+')');sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.beginPath();c.arc(0,0,ww*.65,0,7);c.fill();c.restore()}
  let src=spr;
  if(fk>.04&&ww>=1.5&&hh>=1.5&&ww<300&&hh<300){const w2=Math.ceil(ww),h2=Math.ceil(hh);scr.width=w2;scr.height=h2;const x2=scr.getContext('2d');x2.drawImage(spr,0,0,w2,h2);x2.globalCompositeOperation='source-atop';x2.fillStyle='rgba('+T.B.fog.join(',')+','+fk.toFixed(3)+')';x2.fillRect(0,0,w2,h2);src=scr}
  const put=()=>{if(!flip&&!sw){c.drawImage(src,p.sx-ww/2,top,ww,hh);return}c.save();c.translate(p.sx,p.sy);if(sw)c.transform(1,0,sw,1,0,0);if(flip)c.scale(-1,1);c.drawImage(src,-ww/2,-hh,ww,hh);c.restore()};
  if(p.sy>pr+1){c.save();c.beginPath();c.rect(0,0,W,pr);c.clip();put();c.restore()}else put()}
function drawShip(){drawShipAt(PAD.x,PAD.y,T.hm[PAD.y*N+PAD.x],-Math.PI/2,1,false,0);hits.push({ship:true,pd:Math.hypot(PAD.x-cam.x,PAD.y-cam.y)})}
function drawShipAt(ox,oy,g,a0,sc,fly,bk){const sv=shipVoxels();if(!sv)return;const n={x:Math.cos(a0),y:Math.sin(a0)},r={x:-Math.sin(a0),y:Math.cos(a0)};
 const fx=Math.cos(ang),fy=Math.sin(ang),list=[];
 for(const v of sv.v){if(fly&&v.z0===0)continue;const sh0=fly?(v.z-4)*Math.sin(bk)*.5:0,wx=ox+(r.x*(v.lx+sh0)-n.x*v.ly)*sc,wy=oy+(r.y*(v.lx+sh0)-n.y*v.ly)*sc,dx=wx-cam.x,dy=wy-cam.y,d=dx*fx+dy*fy;if(d<1.2||d>600)continue;list.push([d,wx,wy,v])}
list.sort((a,b)=>b[0]-a[0]);
  {const p0=proj(ox+5*sc,oy+4*sc,fly?groundAt(ox,oy):g);if(p0.d>1.2){const rw=sv.len*sc*.75/p0.d*F,rh=Math.max(2,rw*(cam.z-(fly?groundAt(ox,oy):g))/p0.d*.55);if(rw>2&&p0.sy<profAt(p0.sx,p0.d)){c.save();c.translate(p0.sx,p0.sy);c.scale(1,rh/rw);const sg=c.createRadialGradient(0,0,0,0,0,rw);sg.addColorStop(0,'rgba(0,0,0,.5)');sg.addColorStop(.7,'rgba(0,0,0,.28)');sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.beginPath();c.arc(0,0,rw,0,7);c.fill();c.restore()}}}
 for(const [d,wx,wy,v] of list){const l=(wx-cam.x)*-fy+(wy-cam.y)*fx,sx=W/2+l/d*F,bw=Math.max(1,v.bw*sc/d*F*1.1);if(sx<-bw||sx>W+bw)continue;
  const yBase=hzp+(cam.z-(g+(v.z0===undefined?1.3:v.z0)*sc))/d*SC,yTop=hzp+(cam.z-(g+v.z*sc))/d*SC,pr=profAt(sx,d);if(yTop>=pr)continue;const yb=Math.min(yBase,pr);
  const sk=.72+Math.min(1,v.z/8)*.5;c.fillStyle='rgb('+Math.min(255,v.col[0]*sk|0)+','+Math.min(255,v.col[1]*sk|0)+','+Math.min(255,v.col[2]*sk|0)+')';c.fillRect(sx-bw/2,yTop,bw,yb-yTop);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(sx-bw/2,yTop,bw,Math.max(1,(yb-yTop)*.16));c.fillStyle='rgba(0,0,0,.12)';c.fillRect(sx+bw/2-Math.max(.5,bw*.25),yTop,Math.max(.5,bw*.25),yb-yTop);
  c.fillStyle='rgba(8,12,24,.38)';c.fillRect(sx-bw/2,yTop+(yb-yTop)*.5,bw,(yb-yTop)*.5);
  const fk=Math.min(.97,1-Math.exp(-Math.pow(d/fogD(),1.35)));if(fk>.04){c.fillStyle='rgba('+T.B.fog.join(',')+','+fk+')';c.fillRect(sx-bw/2,yTop,bw,yb-yTop)}}
 }
let _boat=null;
function boatSpr(){if(_boat)return _boat;const s=document.createElement('canvas');s.width=192;s.height=120;const x=s.getContext('2d');
  let fg=x.createRadialGradient(96,108,4,96,108,88);fg.addColorStop(0,'rgba(255,255,255,.9)');fg.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(0,108);x.scale(1,.24);x.translate(0,-108);x.fillStyle=fg;x.beginPath();x.arc(96,108,88,0,7);x.fill();x.restore();
  let hg=x.createLinearGradient(0,66,0,108);hg.addColorStop(0,'#f6f9fc');hg.addColorStop(.5,'#c4d3e4');hg.addColorStop(1,'#2a4666');x.fillStyle=hg;x.beginPath();x.moveTo(12,66);x.lineTo(180,66);x.lineTo(160,106);x.lineTo(32,106);x.closePath();x.fill();
  x.fillStyle='#1f6fb5';x.beginPath();x.moveTo(15,76);x.lineTo(177,76);x.lineTo(172,84);x.lineTo(20,84);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.fillRect(14,66,166,2);
  let cg=x.createLinearGradient(0,30,0,66);cg.addColorStop(0,'#ffffff');cg.addColorStop(1,'#aebfd3');x.fillStyle=cg;x.beginPath();x.moveTo(40,66);x.lineTo(54,32);x.lineTo(138,32);x.lineTo(152,66);x.closePath();x.fill();
  let wg=x.createLinearGradient(0,36,0,58);wg.addColorStop(0,'#8ed0ff');wg.addColorStop(1,'#1d4a78');x.fillStyle=wg;for(const [a,b] of [[58,92],[96,132]]){x.beginPath();x.roundRect(a,37,b-a,19,3);x.fill()}x.fillStyle='rgba(255,255,255,.4)';x.fillRect(62,39,12,2);x.fillRect(100,39,12,2);
  x.fillStyle='#8fa3b8';x.fillRect(94,10,4,22);x.fillStyle='#ff4a4a';x.shadowColor='#f44';x.shadowBlur=8;x.beginPath();x.arc(96,9,3,0,7);x.fill();x.shadowBlur=0;x.strokeStyle='#dfe8f2';x.lineWidth=2;x.beginPath();x.moveTo(78,18);x.lineTo(114,18);x.stroke();
  for(const cx of [58,134]){let eg=x.createLinearGradient(cx-10,0,cx+10,0);eg.addColorStop(0,'#10151c');eg.addColorStop(.5,'#46505e');eg.addColorStop(1,'#0a0d12');x.fillStyle=eg;x.beginPath();x.roundRect(cx-10,86,20,24,4);x.fill()}
  return _boat=s}
function drawPlane(cx,cy,sc,bk,t,dark){c.save();c.translate(cx,cy);c.rotate(bk*.7);c.scale(sc,sc);
  const wg=c.createLinearGradient(0,-8,0,16);wg.addColorStop(0,dark?'#9aa7b8':'#f6f9fd');wg.addColorStop(1,dark?'#38445a':'#8aa2be');
  for(const sd of [-1,1]){c.fillStyle=wg;c.beginPath();c.moveTo(sd*14,0);c.lineTo(sd*122,-8);c.lineTo(sd*126,6);c.lineTo(sd*14,18);c.closePath();c.fill();c.fillStyle=dark?'#27d0e8':'#d6402f';c.beginPath();c.moveTo(sd*110,-7);c.lineTo(sd*122,-8);c.lineTo(sd*126,6);c.lineTo(sd*112,5);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.4;c.beginPath();c.moveTo(sd*14,0);c.lineTo(sd*122,-8);c.stroke();
   const eg=c.createRadialGradient(sd*44,12,1,sd*44,12,14);eg.addColorStop(0,'#fff6d8');eg.addColorStop(.3,'rgba(255,170,70,.9)');eg.addColorStop(1,'rgba(255,100,30,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=eg;c.fillRect(sd*44-14,-2,28,28);c.restore();
   let ng=c.createLinearGradient(sd*36,0,sd*52,0);ng.addColorStop(0,'#2a3340');ng.addColorStop(.5,'#6c7a8c');ng.addColorStop(1,'#222a34');c.fillStyle=ng;c.beginPath();c.roundRect(sd*44-8,2,16,16,5);c.fill();
   c.fillStyle=wg;c.beginPath();c.moveTo(sd*8,30);c.lineTo(sd*52,34);c.lineTo(sd*52,40);c.lineTo(sd*8,40);c.closePath();c.fill()}
  let fg=c.createLinearGradient(-16,0,16,0);fg.addColorStop(0,'#aebfd3');fg.addColorStop(.4,'#ffffff');fg.addColorStop(1,'#7f93aa');c.fillStyle=fg;c.beginPath();c.ellipse(0,12,16,34,0,0,7);c.fill();
  let ff=c.createLinearGradient(0,-60,0,10);ff.addColorStop(0,'#d6402f');ff.addColorStop(1,'#f4f6fa');c.fillStyle=ff;c.beginPath();c.moveTo(-3,10);c.lineTo(-2,-58);c.lineTo(3,-58);c.lineTo(4,10);c.fill();c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,-56,3,64);
  let cg=c.createLinearGradient(0,-12,0,14);cg.addColorStop(0,'#bfe6ff');cg.addColorStop(1,'#245283');c.fillStyle=cg;c.beginPath();c.ellipse(0,2,9,14,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-3,-3,2.5,6,-.2,0,7);c.fill();
  const fl=.6+.4*Math.sin(t*18);c.save();c.globalCompositeOperation='lighter';for(const sd of [-1,1]){const gg=c.createRadialGradient(sd*44,24,0,sd*44,24,9+fl*3);gg.addColorStop(0,'rgba(180,220,255,.9)');gg.addColorStop(1,'rgba(80,140,255,0)');c.fillStyle=gg;c.fillRect(sd*44-14,10,28,28)}c.restore();
  c.restore()}
function drawVehicle(t){
  if(veh==='fly'){if(third){if(vk==='fighter')drawPlane(W/2,H*.7,Math.max(.7,W/430*.9),bank,t,true)}else{
    c.fillStyle='#070b13';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.55);c.lineTo(W*.14,H*.8);c.lineTo(W*.5,H*.86);c.lineTo(W*.86,H*.8);c.lineTo(W,H*.55);c.lineTo(W,H);c.fill();
    c.strokeStyle='#26405c';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(W*.1,H*.6);c.moveTo(W,0);c.lineTo(W*.9,H*.6);c.stroke();
    c.strokeStyle='rgba(127,255,225,.7)';c.lineWidth=1.5;c.beginPath();c.arc(W/2,hzp,H*.03,0,7);c.moveTo(W/2-H*.07,hzp);c.lineTo(W/2-H*.04,hzp);c.moveTo(W/2+H*.04,hzp);c.lineTo(W/2+H*.07,hzp);c.stroke()}}
  else if(veh==='boat'&&!third){const g1=c.createLinearGradient(0,H*.86,0,H);g1.addColorStop(0,'#f2f6fb');g1.addColorStop(.3,'#c4d3e4');g1.addColorStop(1,'#1f3a58');c.fillStyle=g1;c.beginPath();c.moveTo(W*.04,H);c.lineTo(W*.36,H*.88);c.lineTo(W*.64,H*.88);c.lineTo(W*.96,H);c.fill();c.fillStyle='#1f6fb5';c.beginPath();c.moveTo(W*.12,H);c.lineTo(W*.38,H*.915);c.lineTo(W*.62,H*.915);c.lineTo(W*.88,H);c.lineTo(W*.84,H);c.lineTo(W*.6,H*.93);c.lineTo(W*.4,H*.93);c.lineTo(W*.16,H);c.fill();c.strokeStyle='#dfe8f2';c.lineWidth=2;c.beginPath();c.moveTo(W*.36,H*.88);c.lineTo(W*.64,H*.88);c.stroke()}}
let rainDrops=null;
function drawRain(t){if(!rainNow())return;if(!rainDrops)rainDrops=Array.from({length:150},(_,i)=>({x:R(i*3),y:R(i*3+1),s:.6+R(i*3+2)*.8}));
 c.strokeStyle='rgba(205,225,255,.5)';c.lineWidth=1;c.beginPath();
 for(const d of rainDrops){const y=((d.y+t*d.s*1.6)%1)*H,x=((((d.x+y/H*(.12+windLat*windS*.5))%1)+1)%1)*W;c.moveTo(x,y);c.lineTo(x-2-windLat*windS*7,y+9*d.s)}c.stroke();
 c.fillStyle='rgba(60,75,95,.12)';c.fillRect(0,0,W,H)}
function drawAsh(t){if(T.type!==3)return;c.fillStyle='rgba(255,150,80,.7)';for(let i=0;i<40;i++){const x=(R(i*5)*W+t*14*R(i*5+1))%W,y=((R(i*5+2)+t*.05*(.3+R(i*5+3)))%1)*H;c.fillRect(x|0,y|0,1,1)}}

// ================= vento, onde, animazioni, fauna aliena =================
function waveAt(x,y,t){const k=.5+windS*1.2;return (Math.sin(x*.23+t*1.1*(.6+windS))*.2+Math.sin(y*.19-t*.9)*.18+Math.sin((x+y)*.11+t*.7)*.25)*k}
const WP=Array.from({length:90},(_,i)=>({x:rand(i*3+1),y:rand(i*3+2),s:.5+rand(i*3+3)}));
function drawWind(t){if(!T)return;const col=T.sea?'255,255,255':T.type===1?'232,200,150':T.type===2?'170,200,90':T.type===3?'255,140,60':T.type===5?'255,230,200':'255,255,240',n=Math.round(20+windS*70);
  c.strokeStyle='rgba('+col+',.5)';c.lineWidth=1;c.beginPath();
  for(let i=0;i<n;i++){const q=WP[i],vx=windLat*windS*.5+.02,vy=windFwd*windS*.18+.04*q.s,u=(t*.35*q.s);let x=(((q.x+vx*u)%1)+1)%1,y=(((q.y+vy*u)%1)+1)%1;const px=x*W,py=y*H*.9+H*.05,L=3+windS*10*q.s;c.moveTo(px,py);c.lineTo(px-vx*L*30,py-vy*L*30)}c.stroke();
  if(windS>.7&&!rainNow()){c.fillStyle='rgba('+col+',.04)';c.fillRect(0,0,W,H)}}
function carSpr(h){const k='car'+h;if(tcache[k])return tcache[k];const s=document.createElement('canvas');s.width=64;s.height=28;const x=s.getContext('2d');
  let g=x.createLinearGradient(0,6,0,22);g.addColorStop(0,'hsl('+h+',70%,70%)');g.addColorStop(1,'hsl('+h+',60%,32%)');x.fillStyle=g;x.beginPath();x.roundRect(4,8,56,13,6);x.fill();x.fillStyle='rgba(180,230,255,.85)';x.beginPath();x.roundRect(18,3,26,9,4);x.fill();
  let lg=x.createRadialGradient(32,25,1,32,25,26);lg.addColorStop(0,'rgba(120,230,255,.9)');lg.addColorStop(1,'rgba(120,230,255,0)');x.fillStyle=lg;x.fillRect(0,18,64,10);x.fillStyle='#fff7c0';x.fillRect(57,12,4,3);x.fillStyle='#ff5050';x.fillRect(3,12,3,3);return tcache[k]=s}
const SZ=[{k:'minuscolo',h:.35,w:14},{k:'piccolo',h:.9,w:12},{k:'medio',h:2.1,w:8},{k:'grande',h:5.5,w:4},{k:'gigante',h:17,w:2},{k:'colossale',h:44,w:1}];
const TEMP=['timido','curioso','tranquillo','schivo','mansueto','vigile'];
function aName(sd){const A=['Zo','Ke','Mi','Ur','Na','Vi','Tha','Qu','Bo','Lu','Gra','Fe','Sho','Pi'],B=['rb','lm','nd','kr','ss','pp','th','rn','x','lk'],C=['o','i','u','a','ek','ix','oo','ym'];return A[hash(sd)%A.length]+B[hash(sd+7)%B.length]+C[hash(sd+13)%C.length]}
function hsl(h,sa,l,a=1){return 'hsla('+((h%360)|0)+','+sa+'%,'+l+'%,'+a+')'}
const FC=new Map();
function critterSpr(sp,fr){const key=sp.id+':'+fr;let s=FC.get(key);if(s)return s;
  const pl=sp.plan,W0=pl===2?210:(pl===3||pl===4)?180:pl===5?120:pl===6?180:150,H0=pl===2?90:pl===5?180:pl===4?150:120;
  s=document.createElement('canvas');s.width=W0;s.height=H0;const x=s.getContext('2d'),hu=sp.hue,sa=sp.sat,bd=l=>hsl(hu,sa,l),ac=hsl(sp.hue2,Math.min(90,sa+12),58),cx=W0/2,gy=H0-8,ph=fr?1:-1;
  const rg=(a,b,r,l0,l1)=>{const g=x.createRadialGradient(a-r*.3,b-r*.35,r*.08,a,b,r);g.addColorStop(0,bd(l0));g.addColorStop(1,bd(l1));return g};
  const shadow=()=>{x.save();x.translate(cx,gy+2);x.scale(1,.18);const g=x.createRadialGradient(0,0,2,0,0,W0*.36);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,W0*.36,0,7);x.fill();x.restore()};
  const eye=(a,b,r)=>{x.fillStyle='#f8fbff';x.beginPath();x.arc(a,b,r,0,7);x.fill();const g=x.createRadialGradient(a+r*.1,b+r*.1,0,a,b,r*.72);g.addColorStop(0,hsl(sp.hue2,70,45));g.addColorStop(1,'#101820');x.fillStyle=g;x.beginPath();x.arc(a+r*.1,b+r*.05,r*.68,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a-r*.2,b-r*.3,r*.26,0,7);x.fill()};
  const spots=(a,b,rx,ry)=>{if(!(sp.feat&1))return;x.fillStyle=hsl(sp.hue2,60,sp.feat&8?72:30,.55);for(let k=0;k<7;k++){const ang=hash(sp.seed+k)%628/100,rr=(hash(sp.seed+k*3)%70)/100;x.beginPath();x.arc(a+Math.cos(ang)*rx*rr,b+Math.sin(ang)*ry*rr,3+hash(sp.seed+k*5)%4,0,7);x.fill()}};
  const glow=(a,b,r)=>{x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(a,b,0,a,b,r*2.4);g.addColorStop(0,ac);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-r*2.4,b-r*2.4,r*4.8,r*4.8);x.restore();x.fillStyle='#fff';x.beginPath();x.arc(a,b,r*.5,0,7);x.fill()};
  const horn=(a,b,dx,dy)=>{x.fillStyle=bd(80);x.beginPath();x.moveTo(a-4,b);x.lineTo(a+dx,b+dy);x.lineTo(a+4,b);x.fill()};
  if(sp.cute){shadow();const by=gy-40;x.fillStyle=rg(cx,by,44,78,46);x.beginPath();x.ellipse(cx,by,42,36,0,0,7);x.fill();
   x.fillStyle=bd(86);x.beginPath();x.ellipse(cx,by+14,26,18,0,0,7);x.fill();
   for(const sd of [-1,1]){x.fillStyle=rg(cx+sd*30,by-34,16,70,45);x.beginPath();x.ellipse(cx+sd*30,by-32,10,18,sd*.35,0,7);x.fill();x.fillStyle=hsl(sp.hue2,70,80,.8);x.beginPath();x.ellipse(cx+sd*30,by-30,5,11,sd*.35,0,7);x.fill();x.fillStyle=bd(40);x.beginPath();x.ellipse(cx+sd*24,gy-4+(fr?-3*(sd>0?1:0):-3*(sd<0?1:0)),11,6,0,0,7);x.fill()}
   eye(cx-15,by-6,11);eye(cx+15,by-6,11);x.fillStyle='rgba(255,110,150,.5)';x.beginPath();x.arc(cx-27,by+6,6,0,7);x.arc(cx+27,by+6,6,0,7);x.fill();x.strokeStyle='#4a2a30';x.lineWidth=2;x.lineCap='round';x.beginPath();x.arc(cx,by+6,5,.15*Math.PI,.85*Math.PI);x.stroke();
   x.strokeStyle=bd(50);x.lineWidth=2;x.beginPath();x.moveTo(cx,by-36);x.quadraticCurveTo(cx+8,by-54,cx+14,by-52);x.stroke();glow(cx+14,by-52,5)}
  else if(pl===0){shadow();for(const sd of [-1,1]){x.fillStyle=bd(34);x.beginPath();x.roundRect(cx+sd*24-7,gy-22+(sd*ph>0?-4:0),14,22,5);x.fill()}
   x.fillStyle=rg(cx,gy-52,52,70,30);x.beginPath();x.ellipse(cx,gy-52,50,40,0,0,7);x.fill();x.fillStyle=bd(80);x.beginPath();x.ellipse(cx,gy-38,32,20,0,0,7);x.fill();spots(cx,gy-56,42,30);
   if(sp.feat&2){horn(cx-24,gy-84,-8,-22);horn(cx+24,gy-84,8,-22)}if(sp.feat&4){glow(cx,gy-96,6);x.strokeStyle=bd(45);x.lineWidth=2;x.beginPath();x.moveTo(cx,gy-90);x.lineTo(cx,gy-96);x.stroke()}
   eye(cx-14,gy-58,10);if(sp.eyes>1)eye(cx+14,gy-58,10);x.strokeStyle='#2a1a1e';x.lineWidth=2;x.beginPath();x.arc(cx,gy-40,8,.2*Math.PI,.8*Math.PI);x.stroke()}
  else if(pl===1){shadow();for(const [lx,o] of [[-34,0],[-16,1],[18,0],[36,1]]){x.fillStyle=bd(o?28:36);const lift=((o^(fr?1:0))?-5:0);x.beginPath();x.roundRect(cx+lx-6,gy-34+lift,12,34-lift*0,5);x.fill()}
   x.strokeStyle=bd(40);x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(cx-48,gy-58);x.quadraticCurveTo(cx-72,gy-70,cx-66,gy-92);x.stroke();
   x.fillStyle=rg(cx-4,gy-56,54,68,28);x.beginPath();x.ellipse(cx-4,gy-56,52,28,0,0,7);x.fill();spots(cx-4,gy-60,44,18);
   x.fillStyle=rg(cx+48,gy-70,26,72,32);x.beginPath();x.ellipse(cx+48,gy-70,22,19,-.2,0,7);x.fill();x.fillStyle=bd(84);x.beginPath();x.ellipse(cx+62,gy-64,10,8,0,0,7);x.fill();
   if(sp.feat&2){horn(cx+40,gy-86,-6,-24);horn(cx+54,gy-86,10,-22)}if(sp.feat&16){x.fillStyle=ac;for(let k=0;k<5;k++){x.beginPath();x.moveTo(cx-40+k*16,gy-80+Math.abs(k-2)*3);x.lineTo(cx-34+k*16,gy-96+Math.abs(k-2)*4);x.lineTo(cx-28+k*16,gy-80+Math.abs(k-2)*3);x.fill()}}
   eye(cx+46,gy-74,8)}
  else if(pl===2){shadow();const segs=9;for(let k=segs-1;k>=0;k--){const u=k/(segs-1),a=24+u*160,b=gy-18-Math.sin(u*Math.PI*2+ph*1.2)*14-(k===0?10:0),r=k===0?17:14-u*5;x.fillStyle=rg(a,b,r+2,k%2?62:74,30);x.beginPath();x.arc(a,b,r,0,7);x.fill();if(k>0&&k<segs-1){x.fillStyle=ac;x.beginPath();x.arc(a,b+r*.9,2.4,0,7);x.fill()}}
   const hb=gy-28-Math.sin(ph*1.2)*14;eye(30,hb-5,7);if(sp.eyes>1)eye(40,hb-8,6);if(sp.feat&4){glow(22,hb-22,5)}}
  else if(pl===3){const fl=fr?-26:20;x.fillStyle=rg(cx,H0/2,22,76,34);x.beginPath();x.ellipse(cx,H0/2,22,15,0,0,7);x.fill();x.fillStyle=bd(84);x.beginPath();x.ellipse(cx,H0/2+6,14,8,0,0,7);x.fill();
   for(const sd of [-1,1]){const g=x.createLinearGradient(cx,0,cx+sd*80,0);g.addColorStop(0,bd(60));g.addColorStop(1,hsl(sp.hue2,70,70,.55));x.fillStyle=g;x.beginPath();x.moveTo(cx+sd*14,H0/2-4);x.quadraticCurveTo(cx+sd*50,H0/2+fl-26,cx+sd*84,H0/2+fl*.8);x.quadraticCurveTo(cx+sd*50,H0/2+fl*.1,cx+sd*14,H0/2+8);x.fill()}
   x.strokeStyle=bd(40);x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(cx,H0/2+12);x.quadraticCurveTo(cx+10,H0/2+34,cx+4,H0/2+44);x.stroke();eye(cx+11,H0/2-4,6);horn(cx+8,H0/2-12,6,-14);if(sp.feat&4)glow(cx+6,H0/2+46,4)}
  else if(pl===4){const fl=fr?4:-4;x.fillStyle=hsl(hu,sa,60,.35);for(let k=0;k<7;k++){const a=cx-44+k*15;x.strokeStyle=hsl(sp.hue2,70,62,.7);x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(a,70);x.bezierCurveTo(a+fl,90,a-fl,110,a+fl*1.4,138);x.stroke()}
   const g=x.createRadialGradient(cx-10,40,4,cx,64,62);g.addColorStop(0,hsl(hu,sa,84,.95));g.addColorStop(.7,hsl(hu,sa,52,.85));g.addColorStop(1,hsl(sp.hue2,sa,36,.7));x.fillStyle=g;x.beginPath();x.moveTo(cx-60,72);x.bezierCurveTo(cx-62,6,cx+62,6,cx+60,72);x.quadraticCurveTo(cx,86,cx-60,72);x.fill();
   x.save();x.globalCompositeOperation='lighter';x.fillStyle=hsl(sp.hue2,90,60,.35);x.beginPath();x.ellipse(cx,46,30,18,0,0,7);x.fill();x.restore();spots(cx,40,46,22);eye(cx-14,52,8);eye(cx+14,52,8);glow(cx,22,6)}
  else if(pl===5){shadow();for(const sd of [-1,1]){const lift=(sd*ph>0?-10:0);x.strokeStyle=bd(34);x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(cx+sd*8,gy-84);x.lineTo(cx+sd*12,gy-44+lift/2);x.lineTo(cx+sd*10,gy+lift*.2);x.stroke();x.fillStyle=bd(30);x.beginPath();x.ellipse(cx+sd*14,gy-1+lift*.2,10,4,0,0,7);x.fill()}
   x.fillStyle=rg(cx,gy-96,26,72,30);x.beginPath();x.ellipse(cx,gy-96,24,20,0,0,7);x.fill();x.strokeStyle=bd(46);x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(cx+10,gy-106);x.quadraticCurveTo(cx+24,gy-130,cx+14,gy-150);x.stroke();
   x.fillStyle=rg(cx+14,gy-156,14,74,34);x.beginPath();x.ellipse(cx+14,gy-156,12,10,0,0,7);x.fill();x.fillStyle=ac;x.beginPath();x.moveTo(cx+22,gy-156);x.lineTo(cx+38,gy-152);x.lineTo(cx+22,gy-148);x.fill();eye(cx+12,gy-158,5);if(sp.feat&16){x.fillStyle=ac;for(let k=0;k<4;k++){x.beginPath();x.moveTo(cx+2+k*3,gy-168+k);x.lineTo(cx+k*3-2,gy-182+k*2);x.lineTo(cx+8+k*3,gy-168+k);x.fill()}}spots(cx,gy-96,18,14)}
  else{const fl=fr?8:-8;x.fillStyle=hsl(sp.hue2,70,52,.9);x.beginPath();x.moveTo(cx-48,H0/2);x.lineTo(cx-78,H0/2-22+fl);x.lineTo(cx-78,H0/2+22+fl);x.closePath();x.fill();
   x.fillStyle=ac;x.beginPath();x.moveTo(cx-14,H0/2-24);x.quadraticCurveTo(cx+6,H0/2-52,cx+22,H0/2-24);x.fill();
   x.fillStyle=rg(cx,H0/2,56,76,28);x.beginPath();x.ellipse(cx,H0/2,52,26,0,0,7);x.fill();x.fillStyle=bd(88);x.beginPath();x.ellipse(cx+4,H0/2+10,38,10,0,0,7);x.fill();spots(cx,H0/2-4,42,16);eye(cx+32,H0/2-6,7);x.strokeStyle='#2a1a1e';x.lineWidth=2;x.beginPath();x.arc(cx+44,H0/2+4,6,.2,1.2);x.stroke()}
  FC.set(key,s);return s}
function mkSpecies(sd,sz,plan,cute){return {id:sd+':'+sz+':'+plan+(cute?'c':''),seed:sd,sz,plan,cute,hue:cute?(hash(sd)%2?330:170):hash(sd+1)%360,hue2:(hash(sd+2)%360),sat:cute?70:35+hash(sd+3)%50,feat:hash(sd+4)%32,eyes:1+hash(sd+5)%3}}
function okLand(x,y,swim){const h=groundAt(x,y);if(swim)return h<=T.B.wl+.1;if(T.type===0&&h<=T.B.wl+.1)return false;if(T.type===3&&h<=14.1)return false;if(Math.hypot(x-PAD.x,y-PAD.y)<20)return false;for(const b of T.bs)if(x>b.x0-2&&x<b.x1+2&&y>b.y0-2&&y<b.y1+2)return false;return true}
function spawnFauna(){const L=[],seed=T.seed,sea=T.sea,gas=T.type===5;let id=0;
  const pickSz=(k)=>{let tot=SZ.reduce((a,z)=>a+z.w,0),v=(hash(seed+k*31)%1000)/1000*tot;for(let i=0;i<SZ.length;i++){v-=SZ[i].w;if(v<=0)return i}return 1};
  const rp=(k,arr)=>arr[hash(seed+k*17)%arr.length];
  const place=(k,swim)=>{for(let q=0;q<60;q++){const x=30+(hash(seed+k*41+q*7)%452),y=30+(hash(seed+k*43+q*11)%452);if(okLand(x,y,swim))return [x,y]}return null};
  const N0=gas?26:sea?22:44;
  for(let k=0;k<N0;k++){const sz=pickSz(k);let plan,fly=false,swim=false,z=0,xy;
   if(gas){plan=sz<2?rp(k,[3,3,4]):4;fly=true;xy=[30+hash(seed+k*3)%452,30+hash(seed+k*5)%452];z=24+hash(seed+k*7)%100}
   else if(sea){if(k%3===0){plan=rp(k,[3,4]);fly=true;z=8+hash(seed+k*7)%40;xy=[30+hash(seed+k*3)%452,30+hash(seed+k*5)%452]}else{plan=6;swim=true;xy=place(k,true)}}
   else{if(sz===0&&k%2){plan=3;fly=true;z=6+hash(seed+k*7)%20}else plan=sz<=1?rp(k,[0,1,2,5]):sz===5?rp(k,[1,2]):rp(k,[1,5,0,2]);xy=fly?[30+hash(seed+k*3)%452,30+hash(seed+k*5)%452]:place(k,false)}
   if(!xy)continue;if(!fly&&!swim&&sz>=4&&Math.hypot(xy[0]-pos.x,xy[1]-pos.y)<110)continue;
   const sc=.8+(hash(seed+k*53)%50)/100,sp=mkSpecies(seed+k*101,sz,plan,false);
   L.push({i:id++,sp,sz,x:xy[0],y:xy[1],h:SZ[sz].h*sc*(plan===3?.9:1),flyer:fly,swim,z0:z,z,v:(sz<2?3.2:sz<4?2.6:sz<5?1.8:1)*(fly?2.6:1)*(swim?1.3:1),tx:0,ty:0,vx:1,vy:0,moving:false,name:aName(seed+k*101),temp:hash(seed+k*59)%TEMP.length,shy:sz<3&&!fly&&hash(seed+k)%3>0,leap:0,hop:0,uid:'a'+k})}
  // stormi di uccelli alieni
  if(!gas)for(let f=0;f<3;f++){const lx=60+hash(seed+f*77)%380,ly=60+hash(seed+f*79)%380,lead=id;for(let m=0;m<5;m++){L.push({i:id++,sp:mkSpecies(seed+900+f,0,3,false),sz:0,x:lx+m*3,y:ly+m*2,h:.45,flyer:true,swim:false,z0:14+f*4,z:14,v:7,tx:0,ty:0,vx:1,vy:0,moving:true,name:'Stormo',temp:0,shy:false,leader:m?lead:-1,off:[(m%3-1)*3.5,(m>>1)*-2.5],hop:0,leap:0})}}
  // il piccolo carino che ti segue
  {const cs=mkSpecies(seed+4242,1,0,true),ang0=-Math.PI/2+.6,cx=pos.x+Math.cos(ang0)*8,cy=pos.y+Math.sin(ang0)*8;L.push({i:id++,sp:cs,sz:1,x:cx,y:cy,h:.95,flyer:sea||gas,swim:false,z0:sea||gas?3:0,z:sea||gas?3:0,v:4,tx:cx,ty:cy,vx:1,vy:0,moving:false,name:aName(seed+4242),temp:4,shy:false,cute:true,follow:false,hop:0,leap:0})}
  // creature selvatiche: le stesse creature del resto del gioco vivono sul pianeta insieme agli animali
  if(!gas){const nC=sea?3:6;for(let k=0;k<nC;k++){const cs=seed+7000+k*131,gr=hash(cs)%5,xy=place(500+k,false);if(!xy)continue;
   const cr=newCreature(cs,gr),h=[.7,1.3,2.2,3.1,6.2][gr]*(.85+(hash(cs+3)%30)/100);
   L.push({i:id++,uid:'c'+k,creature:cr,sp:{id:'cr'+cs},sz:gr<2?1:gr<4?2:3,x:xy[0],y:xy[1],h,flyer:false,swim:false,z0:0,z:0,v:gr<3?2.6:1.8,tx:0,ty:0,vx:1,vy:0,moving:false,name:cr.name.split(' · ')[0],temp:hash(cs+5)%TEMP.length,shy:false,leap:0,hop:0})}}
  const caught=(state.s3caught||{})[surfaceSystem+':'+surfacePlanet]||[];for(const e of L)if(e.uid&&caught.includes(e.uid))e.caught=true;
  return L}
// Sprite 3D per le creature (stesso disegno usato nelle arene e nelle celle)
const CRS=new Map();
function creatureSpr(cr,fr){const key=cr.seed+':'+fr;let s=CRS.get(key);if(s)return s;s=document.createElement('canvas');s.width=120;s.height=84;
  const x=s.getContext('2d');try{drawArenaCreature(x,cr,60,76,1.15,1,fr?2:0)}catch(e){}CRS.set(key,s);return s}
function updWorld(dt,t){
  for(const cr of T.cars){cr.pp+=cr.v*dt;const c0=cr.dir==='x'?CITY.y:CITY.x;if(Math.abs(cr.pp-c0)>CITY.r*.86){cr.v=-cr.v;cr.pp=c0+Math.sign(cr.pp-c0)*CITY.r*.86}if(cr.dir==='x'){cr.x=cr.lc+(cr.v>0?.7:-.7);cr.y=cr.pp}else{cr.y=cr.lc+(cr.v>0?.7:-.7);cr.x=cr.pp}}
  for(const e of FA){if(e.caught)continue;if(e.sleep){if(t>e.sleepUntil){e.sleep=false;toast('⏰ '+e.name+' si è svegliato')}else{e.moving=false;e.hop=0;continue}}
   const dx=pos.x-e.x,dy=pos.y-e.y,dp=Math.hypot(dx,dy);let sp=e.v,tx=e.tx,ty=e.ty;if(e.flee&&t<e.flee){tx=e.x-dx*4;ty=e.y-dy*4;sp=e.v*2.6}
   if(e.cute){if(!e.follow&&dp<9){e.follow=true;e.temp=4;toast('🥰 '+e.name+' ti segue!');markSeen(e)}
    if(e.follow){const bx=pos.x-Math.cos(ang)*2.8+Math.sin(ang)*1.5,by=pos.y-Math.sin(ang)*2.8-Math.cos(ang)*1.5;tx=bx;ty=by;sp=Math.min(55,Math.max(2,dp*1.7));if(dp>90){e.x=pos.x-Math.cos(ang)*6;e.y=pos.y-Math.sin(ang)*6}}}
   else if(e.leader>=0){const L=FA[e.leader];if(L){tx=L.x+e.off[0];ty=L.y+e.off[1];sp=Math.max(4,Math.hypot(tx-e.x,ty-e.y)*2)}}
   else if(e.shy&&dp<9&&!e.flyer){tx=e.x-dx*3;ty=e.y-dy*3;sp=e.v*2.2}
   else if(!e.tx||Math.hypot(tx-e.x,ty-e.y)<2||Math.random()<dt*.03){const R0=e.sz>=4?120:50;for(let q=0;q<8;q++){const nx=e.x+(Math.random()-.5)*R0*2,ny=e.y+(Math.random()-.5)*R0*2;if(nx<20||ny<20||nx>N-20||ny>N-20)continue;if(e.flyer||okLand(nx,ny,e.swim)){e.tx=nx;e.ty=ny;break}}tx=e.tx;ty=e.ty}
   const ddx=tx-e.x,ddy=ty-e.y,dd=Math.hypot(ddx,ddy);e.moving=dd>.6;
   if(e.moving){const st=Math.min(dd,sp*dt),nx=e.x+ddx/dd*st,ny=e.y+ddy/dd*st;if(e.flyer||e.cute&&e.follow||okLand(nx,ny,e.swim)){e.vx=ddx/dd;e.vy=ddy/dd;e.x=nx;e.y=ny}else{e.tx=0}}
   if(e.flyer)e.z=e.z0+Math.sin(t*.9+e.i)*(e.sz>=3?4:2)+(e.moving?Math.sin(t*5+e.i)*.3:0);
   e.hop=e.swim?0:(e.moving&&!e.flyer?Math.abs(Math.sin(t*e.v*1.4+e.i))*e.h*(e.cute?.22:.08):e.cute?Math.abs(Math.sin(t*3+e.i))*.04:0);
   if(e.swim&&e.sz<3){if(e.leap<=0&&Math.random()<dt*.12)e.leap=1;if(e.leap>0){e.leap-=dt*1.1;e.hop=Math.max(0,Math.sin((1-Math.max(0,e.leap))*Math.PI))*e.h*3}}}
  for(let i=hearts.length-1;i>=0;i--){hearts[i].t+=dt;if(hearts[i].t>1.6)hearts.splice(i,1)}}
function markSeen(e){if(e.leader>=0)return;const key=surfaceSystem+':'+surfacePlanet;state.s3fauna??={};const a=state.s3fauna[key]??=[];if(!a.includes(e.sp.id)){a.push(e.sp.id);discN=a.length}}
function drawFauna(e,t){const fr=e.moving?((t*(e.flyer?7:e.v*1.1)+e.i)|0)&1:0,spr=e.creature?creatureSpr(e.creature,fr):critterSpr(e.sp,fr);e.asp=spr.width/spr.height;
  let g=groundAt(e.x,e.y);if(e.flyer)g+=e.z;else if(e.swim&&e.sz>=2)g-=e.h*.5;else if(e.swim)g-=e.h*.15;
  const p=proj(e.x,e.y,g+e.hop);if(p.d<1.5)return;const asp=spr.width/spr.height,lat=-e.vx*Math.sin(ang)+e.vy*Math.cos(ang);
  drawSprite(spr,e.x,e.y,g,e.h,asp,e.hop,lat<0);const hh=e.h/p.d*SC,ww=hh*asp;hits.push({f:e,d:p.d,x0:p.sx-ww/2,x1:p.sx+ww/2,y0:p.sy-hh,y1:p.sy});
  if(e.sleep&&p.d<220){c.fillStyle='#cfe8ff';c.font='bold '+Math.max(9,Math.min(22,hh*.35))+'px monospace';c.fillText('z'+(((t*2)|0)%2?'Z':'z'),p.sx+ww*.2,p.sy-hh-2-Math.sin(t*3)*3)}}
function touchFauna(e){if(e.sleep){captureSleeper(e);return}const dp=Math.hypot(pos.x-e.x,pos.y-e.y),info=e.name+' · '+SZ[e.sz].k+' (~'+(e.h<1?Math.round(e.h*100)+' cm':e.h.toFixed(e.h<10?1:0)+' m')+') · '+TEMP[e.temp];
  if(e.cute){e.follow=true;for(let k=0;k<6;k++)hearts.push({x:e.x,y:e.y,z:e.h+(e.flyer?e.z:0),t:-k*.12,dx:(k-2.5)*.25});markSeen(e);toast('🥰 '+e.name+' ti adora! Ti segue ovunque.');return}
  if(dp<18||e.h>10){markSeen(e);toast('🐾 '+info+(e.sz>=4?' · '+(e.h>25?'un colosso che fa tremare il suolo':'una creatura enorme'):''))}else toast('🐾 '+info+' · avvicinati per studiarla')}
function drawHearts(t){for(const h of hearts){if(h.t<0)continue;const g=groundAt(h.x,h.y),p=proj(h.x+h.dx,h.y,g+h.z+h.t*1.4);if(p.d<1)continue;const sz=Math.max(5,.6/p.d*SC),a=1-h.t/1.6;c.fillStyle='rgba(255,80,130,'+a+')';c.beginPath();const x=p.sx,y=p.sy;c.moveTo(x,y+sz*.35);c.bezierCurveTo(x-sz,y-sz*.2,x-sz*.5,y-sz,x,y-sz*.45);c.bezierCurveTo(x+sz*.5,y-sz,x+sz,y-sz*.2,x,y+sz*.35);c.fill()}}
// ---- ciclo ----
let me=null;
function loop(now){if(!on)return;rafId=requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;adaptRes(dt);
 const ov=document.getElementById('overlay');if(ov&&getComputedStyle(ov).display!=='none')return;
 const t=(now-tt0)/1000;
 const rot=((wk.ArrowRight||wk.e)?1:0)-((wk.ArrowLeft||wk.q)?1:0);ang+=rot*2*dt;
 if(veh!=='fly')ang+=joy.x*Math.abs(joy.x)*2.2*dt; // v6.58: la levetta a sinistra gira, non sposta di lato
 const fI=Math.max(-1,Math.min(1,((wk.w||wk.ArrowUp)?1:0)-((wk.s||wk.ArrowDown)?1:0)-joy.y)),sI=Math.max(-1,Math.min(1,((wk.d)?1:0)-((wk.a)?1:0)));
 const mx=Math.cos(ang)*fI-Math.sin(ang)*sI,my=Math.sin(ang)*fI+Math.cos(ang)*sI,ml=Math.hypot(mx,my);
 if(veh!=='plane'&&ml>.05){const sp=(veh==='boat'?(boost||wk.Shift?24:12):wk.Shift?10:6)*dt*Math.min(1,ml);let nx=pos.x+mx/ml*sp,ny=pos.y+my/ml*sp;
  if(!blocked(nx,pos.y))pos.x=nx;if(!blocked(pos.x,ny))pos.y=ny}
 if(!veh&&(wk[' ']||wk.Space)&&jz===0)vz=6;if(vz||jz>0){vz-=18*dt;jz=Math.max(0,jz+vz*dt);if(jz===0)vz=0}
 const g=groundAt(pos.x,pos.y);let eye=g+1.75+jz;
  if(veh==='fly'){const st=Math.max(-1,Math.min(1,((wk.d||wk.ArrowRight||wk.e)?1:0)-((wk.a||wk.ArrowLeft||wk.q)?1:0)+joy.x)),cl=Math.max(-1,Math.min(1,((wk.w||wk.ArrowUp)?1:0)-((wk.s||wk.ArrowDown)?1:0)-joy.y));
   ang+=st*1.1*dt;bank+=(st*.6-bank)*Math.min(1,dt*4);alt+=cl*26*dt;const spd=vk==='fighter'?(boost?95:55):(boost?55:30);
   if(Math.hypot(pos.x-N/2,pos.y-N/2)>N*.42){let da=Math.atan2(N/2-pos.y,N/2-pos.x)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));ang+=da*Math.min(1,dt*1.6)}
   pos.x+=Math.cos(ang)*spd*dt;pos.y+=Math.sin(ang)*spd*dt;
   let mn=groundAt(pos.x,pos.y)+6;for(const b of T.bs)if(pos.x>b.x0-6&&pos.x<b.x1+6&&pos.y>b.y0-6&&pos.y<b.y1+6)mn=Math.max(mn,b.g+b.h+6);
   if(Math.hypot(pos.x-PAD.x,pos.y-PAD.y)<24)mn=Math.max(mn,groundAt(PAD.x,PAD.y)+12);
   alt=Math.max(mn,Math.min(160,alt));pit=-cl*.07;eye=alt}
  else if(veh==='boat'){pos.x=Math.max(8,Math.min(N-8,pos.x));pos.y=Math.max(8,Math.min(N-8,pos.y));eye=g+2.5+waveAt(pos.x,pos.y,t)}
  if(third){const dd=veh==='fly'?(vk==='fighter'?14:24):veh==='boat'?10:7;cam.x=pos.x-Math.cos(ang)*dd;cam.y=pos.y-Math.sin(ang)*dd;cam.z=veh==='fly'?alt+(vk==='fighter'?4.5:6):Math.max(groundAt(cam.x,cam.y)+2,eye+(veh==='boat'?1.4:2.2))}else{cam.x=pos.x;cam.y=pos.y;cam.z=eye}
  hzp=Math.floor(H*(.5+pit));SC=H*.95;F=W/(2*TF);
 if(!prof||prof.length!==depth.length*W)prep();
 {const bf=T.type===1?1.3:T.sea?1.1:1;windS=Math.max(.08,Math.min(1,(.4+.3*Math.sin(t*.07+1)+.22*Math.sin(t*.23+2))*bf));windA=T.seed%628/100+.5*Math.sin(t*.05);windLat=Math.sin(windA-ang);windFwd=Math.cos(windA-ang)}
  updWorld(dt,t);
  hits=[];renderTerrain(t);
 // oggetti ordinati
 const objs=[];
 for(const b of T.bs){const d=Math.hypot(b.cx-cam.x,b.cy-cam.y);if(d<460)objs.push({d,f:()=>drawBuilding(b)})}
 for(const q of T.trees){const d=Math.hypot(q.x-cam.x,q.y-cam.y);if(d>6&&d<300)objs.push({d,f:()=>drawSprite(treeSpr(T.B.tree,q.k),q.x,q.y,q.g,(T.B.tree==='cactus'?5:T.B.tree==='palm'?7:9)*q.s,.6,0,false,windS*(windLat*.07+.045*Math.sin(t*2.3+q.x*.37+q.y*.21)))})}
 objs.push({d:Math.hypot(PAD.x-cam.x,PAD.y-cam.y),f:drawShip});
  for(const cr of T.cars){const d=Math.hypot(cr.x-cam.x,cr.y-cam.y);if(d<230)objs.push({d,f:()=>drawSprite(carSpr(cr.h),cr.x,cr.y,T.cb,.9,2.3,.5+Math.sin(t*3+cr.h)*.06,cr.v<0)})}
  for(const e of FA){if(e.caught)continue;const d=Math.hypot(e.x-cam.x,e.y-cam.y),lim=scope?520:e.h>10?700:e.h>3?380:200;if(d<lim&&d>1.5)objs.push({d,f:()=>drawFauna(e,t)})}
 if(third&&!veh&&me)objs.push({d:7,f:()=>drawSprite(me,pos.x,pos.y,g,1.8,.45,jz)});
  if(third&&veh==='fly'&&vk==='ship')objs.push({d:24,f:()=>drawShipAt(pos.x,pos.y,alt,ang,.34,true,bank)});
  if(third&&veh==='boat')objs.push({d:10,f:()=>drawSprite(boatSpr(),pos.x,pos.y,g,3.6,1.6,0)});
 objs.sort((a,b)=>b.d-a.d);for(const o of objs)o.f();
 drawRain(t);drawAsh(t);drawWind(t);drawHearts(t);drawVehicle(t);
 // vignetta
 const vg=c.createRadialGradient(W/2,H*.5,H*.3,W/2,H*.5,H*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=vg;c.fillRect(0,0,W,H);
 if(scope)drawScope(t);if(shotFx>0){shotFx-=dt;c.fillStyle='rgba(255,255,255,'+Math.max(0,shotFx*2).toFixed(2)+')';c.fillRect(0,0,W,H)}
 // suggerimenti
 const ds=Math.hypot(PAD.x-pos.x,PAD.y-pos.y);let h=null;
 if(veh==='fly'?(ds<PAD.r+14&&alt<groundAt(PAD.x,PAD.y)+24):ds<PAD.r+(veh==='boat'?16:6))h=[veh==='fly'?'🛬 Atterra e sali a bordo':'🚪 Sali a bordo',()=>{stop();try{walkShip(0)}catch(e){}}];
 else{const nb=T.bs.find(b=>pos.x>b.x0-6&&pos.x<b.x1+6&&pos.y>b.y0-6&&pos.y<b.y1+6);if(nb)h=[(nb.civic?'🏛️ ':'🏢 ')+nb.name+(nb.civic?' · apri gestione':''),()=>{if(nb.civic){try{surfaceMenu()}catch(e){}}else toast(nb.name)}]}
 if(h){hint.style.display='block';hint.textContent=h[0];hint.onclick=h[1]}else hint.style.display='none';
 const cdist=Math.round(Math.hypot(CITY.x-pos.x,CITY.y-pos.y));
 title.textContent='🥽 '+T.p.name+' · '+T.B.n+(veh==='boat'?' · ⛵ barca':veh==='fly'?(vk==='fighter'?' · ✈ caccia':' · 🚀 nave')+' · quota '+Math.round(alt-groundAt(pos.x,pos.y))+'m':'')+' · '+(rainNow()?'☔ pioggia':T.type===3?'☄ cenere':T.type===1?'🌫 polvere':'🌫 foschia')+' · 💨 '+Math.round(windS*45)+' km/h'+(FA.length?' · 🐾 '+discN+'/'+FA.length:'')+' · città '+cdist+'m'}
function blocked(x,y){if(veh==='fly')return false;const R0=.5;for(const b of T.bs)if(x>b.x0-R0&&x<b.x1+R0&&y>b.y0-R0&&y<b.y1+R0)return true;if(Math.hypot(x-PAD.x,y-PAD.y)<17)return true;
 const h=groundAt(x,y);if(veh==='boat')return !(h<=T.B.wl+.1);if(T.type===5&&h<34)return true;if(T.type===0&&h<=T.B.wl+.1)return true;if(T.type===3&&h<=14.1)return true;return false}
function start(si=surfaceSystem,pi=surfacePlanet,over){
 if(pi===null||pi===undefined){toast('Scendi prima su un pianeta');return}
 try{close()}catch(e){}
 try{state.hintSeen??={};if(!state.hintSeen.s3v58){state.hintSeen.s3v58=1;setTimeout(()=>toast('🕹️ Levetta: avanti e gira · trascina per guardarti intorno · tocca un animale per addormentarlo col sonnifero'),1500)}}catch(e){}
 T=build(si,pi,over);veh=T.sea?'boat':T.type===5?'fly':null;vk='ship';vupd();boost=false;bank=0;alt=66;pos=veh==='boat'?{x:PAD.x,y:PAD.y+PAD.r+26}:veh==='fly'?{x:PAD.x,y:PAD.y+130}:{x:PAD.x,y:PAD.y+36};ang=veh==='boat'?Math.PI/2:-Math.PI/2;pit=0;jz=vz=0;third=!!veh;wmode='auto';root.querySelector('#s3w').textContent='☔ Meteo: auto';
 try{me=window.__crewSprite({seed:hash(SEED+4242),role:'Capitano',name:'Tu',species:(raceChoice()?.id??3),skill:80})}catch(e){me=null}
 darts=DARTS;setScope(false);FA=spawnFauna();hearts=[];discN=((state.s3fauna||{})[surfaceSystem+':'+surfacePlanet]||[]).length;rs();prep();on=true;last=tt0=performance.now();document.body.classList.add('s3-on');cancelAnimationFrame(rafId);rafId=requestAnimationFrame(loop);
 toast('Vista in prima persona · trascina per guardare · joystick per muoverti')}
function stop(){on=false;cancelAnimationFrame(rafId);document.body.classList.remove('s3-on');setScope(false)}
op.addEventListener('click',()=>start());
// ===== Fucile da cecchino galattico: dardi sonniferi =====
// Addormenta animali e creature non più grandi di due esseri umani (3,6 m in altezza o lunghezza).
// Una volta addormentati si caricano a bordo e da allora il gioco li tratta come creature.
const MAX_SIZE=3.6,DARTS=8,ZOOM=3.2,RANGE=320;
let scope=false,darts=DARTS,shotFx=0;
const zbuf=document.createElement('canvas'),scopeInfo=root.querySelector('#s3scopeInfo');
const bodyLen=e=>e.h*(e.asp||1.4)*.78;
const sizeOf=e=>Math.max(e.h,bodyLen(e));
function setScope(v){scope=v;document.body.classList.toggle('s3-scope',v);const b=root.querySelector('#s3sn');if(b)b.textContent=v?'✖':'🎯'}
function aimed(){const cx=W/2,cy=H/2;return hits.filter(h=>h.f&&!h.f.caught&&cx>=h.x0&&cx<=h.x1&&cy>=h.y0&&cy<=h.y1).sort((a,b)=>a.d-b.d)[0]?.f||null}
function drawScope(t){
 const r=Math.min(W,H)*.44,cx=W/2,cy=H/2,sw=W/ZOOM,sh=H/ZOOM;
 zbuf.width=W;zbuf.height=H;zbuf.getContext('2d').drawImage(cv,0,0);
 c.save();c.fillStyle='#000';c.fillRect(0,0,W,H);
 c.beginPath();c.arc(cx,cy,r,0,7);c.clip();c.imageSmoothingEnabled=false;
 c.drawImage(zbuf,cx-sw/2,cy-sh/2,sw,sh,0,0,W,H);
 const g=c.createRadialGradient(cx,cy,r*.7,cx,cy,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.65)');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
 c.strokeStyle='rgba(20,255,150,.85)';c.lineWidth=1;c.beginPath();
 c.moveTo(cx-r,cy);c.lineTo(cx-6,cy);c.moveTo(cx+6,cy);c.lineTo(cx+r,cy);c.moveTo(cx,cy-r);c.lineTo(cx,cy-6);c.moveTo(cx,cy+6);c.lineTo(cx,cy+r);
 for(let k=1;k<=4;k++){c.moveTo(cx-4,cy+k*r/5);c.lineTo(cx+4,cy+k*r/5)}c.stroke();
 c.strokeStyle='rgba(20,255,150,.5)';c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();
 const e=aimed();let info='🎯 Dardi '+darts+'/'+DARTS+' · nessun bersaglio';
 if(e){const d=Math.hypot(e.x-pos.x,e.y-pos.y),sz=sizeOf(e),ok=!!e.uid&&sz<=MAX_SIZE;
  info='🎯 '+e.name+' · '+Math.round(d)+' m · ~'+sz.toFixed(1)+' m\n'+(e.sleep?'💤 addormentato':!e.uid?'non bersagliabile':ok?(d>RANGE?'troppo lontano':'✔ addormentabile'):'✖ troppo grosso')+' · 💉 '+darts;
  c.strokeStyle=e.sleep?'#9cc8ff':ok&&d<=RANGE?'#7fff9a':'#ff7a6a';c.lineWidth=2;c.beginPath();c.arc(cx,cy,10,0,7);c.stroke()}
 scopeInfo.textContent=info}
function fireDart(target){
 // v6.58: col dito sul bersaglio si spara anche senza mirino; il mirino resta per i colpi lontani
 if(target){if(target.sleep){captureSleeper(target);return}if(target.cute){touchFauna(target);return}
  const dd=Math.hypot(target.x-pos.x,target.y-pos.y);if(dd>RANGE){toast('🐾 '+target.name+' · troppo lontano ('+Math.round(dd)+' m): avvicinati per sparare');return}}
 else if(!scope)return;
 if(darts<=0){toast('Dardi finiti: torna alla nave e riatterra per ricaricare');return}
 const e=target||aimed();darts--;shotFx=.18;
 if(!e){toast('💨 Mancato · dardi '+darts);return}
 const d=Math.hypot(e.x-pos.x,e.y-pos.y);
 if(e.sleep){toast('💤 '+e.name+' dorme già: avvicinati e toccalo');darts++;return}
 if(e.cute){toast('🥰 Non sparare al tuo amico!');darts++;return}
 if(!e.uid){toast('Bersaglio troppo rapido: il dardo lo manca');return}
 if(d>RANGE){toast('💨 Troppo lontano ('+Math.round(d)+' m): il dardo cade prima');return}
 const sz=sizeOf(e);
 if(sz>MAX_SIZE){e.flee=(performance.now()-tt0)/1000+8;toast('✖ '+e.name+' è troppo grosso (~'+sz.toFixed(1)+' m, max '+MAX_SIZE+' m): il sonnifero non basta e scappa!');return}
 e.sleep=true;e.sleepUntil=(performance.now()-tt0)/1000+150;e.moving=false;markSeen(e);
 toast('💤 '+e.name+' si è addormentato · avvicinati e toccalo per caricarlo a bordo');
}
function captureSleeper(e){
 const dp=Math.hypot(pos.x-e.x,pos.y-e.y);
 if(dp>16){toast('💤 '+e.name+' dorme a '+Math.round(dp)+' m: avvicinati per caricarlo');return}
 const ship=state.ships.find(s=>!s.escortLease&&biologicalStorage(s).creatures.length<creatureCapacity(s));
 if(!ship){toast('Nessuna cella di contenimento libera: comprane altre nel laboratorio biologico della nave');return}
 const grade=e.creature?e.creature.grade:e.h<.5?0:e.h<1.2?1:e.h<2.4?2:3;
 const base=e.creature?{...e.creature}:{...newCreature(hash(e.sp.seed+state.day*7),grade,e.name),fauna:e.sp,origin:'fauna'};
 base.habitat=T.p.name;base.capturedDay=state.day;
 const cr=storeCreature(ship,base);
 e.caught=true;e.sleep=false;
 const key=surfaceSystem+':'+surfacePlanet;state.s3caught??={};(state.s3caught[key]??=[]).push(e.uid);
 log('🧬 Catturato '+cr.name+' su '+T.p.name+' (cella della nave '+ship.name+')');
 toast('🧬 '+cr.name+' caricato in una cella della nave '+ship.name+' · ora è una tua creatura');
 try{save(0,false)}catch(err){}
}
root.querySelector('#s3sn').addEventListener('click',()=>{if(veh){toast('Scendi dal veicolo per usare il fucile');return}setScope(!scope);if(scope)toast('🎯 Fucile da cecchino · trascina per mirare · 💉 o tocca l’animale per sparare')});
root.querySelector('#s3fire').addEventListener('click',fireDart);
window.__critterSpr=critterSpr;

root.querySelector('#s3x').addEventListener('click',()=>{stop();toast('🗺 Vista 2D dall’alto')});
const vb=root.querySelector('#s3v');
function vopts(){const o=T.sea?['boat','ship']:T.type===5?['ship']:[];if(o.length&&state.ships.some(q=>isCarrierType(q.type)))o.push('fighter');return o}
function vcur(){return veh==='boat'?'boat':vk}
function vupd(){if(!T)return;const o=vopts();vb.style.display=o.length>1?'block':'none';vb.textContent=({boat:'⛵',ship:'🚀',fighter:'✈'})[vcur()]||'🚀'}
vb.addEventListener('click',()=>{const o=vopts();if(o.length<2)return;const nx=o[(o.indexOf(vcur())+1)%o.length];
  if(nx==='boat'){if(!(groundAt(pos.x,pos.y)<=T.B.wl+.1)){pos.x=PAD.x;pos.y=PAD.y+PAD.r+26}veh='boat'}else{if(veh==='boat')alt=groundAt(pos.x,pos.y)+10;veh='fly';vk=nx}
  vupd();toast(({boat:'⛵ Barca',ship:'🚀 La tua nave',fighter:'✈ Caccia della tua portaerei'})[nx])});
root.querySelector('#s3w').addEventListener('click',e=>{wmode=wmode==='auto'?'rain':wmode==='rain'?'clear':'auto';e.target.textContent='☔ Meteo: '+({auto:'auto',rain:'pioggia',clear:'sereno'})[wmode]});
root.querySelector('#s3c').addEventListener('click',()=>{third=!third});
root.querySelector('#s3j').addEventListener('click',()=>{if(veh){boost=!boost;toast(boost?'Turbo attivo':'Turbo disattivato')}else if(jz===0)vz=6});
const jy=root.querySelector('#s3joy'),knob=jy.querySelector('i');let jid=null;
const jset=e=>{const b=jy.getBoundingClientRect(),cx=b.left+b.width/2,cyy=b.top+b.height/2;let dx=e.clientX-cx,dy=e.clientY-cyy;const m=Math.hypot(dx,dy),Rr=b.width/2-10;if(m>Rr){dx*=Rr/m;dy*=Rr/m}joy.x=dx/Rr;joy.y=dy/Rr;knob.style.transform='translate('+dx+'px,'+dy+'px)'};
jy.addEventListener('pointerdown',e=>{jid=e.pointerId;jy.setPointerCapture(e.pointerId);jset(e);e.preventDefault()});
jy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jset(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;knob.style.transform=''};jy.addEventListener('pointerup',jend);jy.addEventListener('pointercancel',jend);
let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ang,p:pit,m:0}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m=Math.max(drag.m,Math.abs(dx)+Math.abs(dy));ang=drag.a-dx*(scope?.0012:.005);pit=Math.max(-.2,Math.min(.25,drag.p+dy*(scope?.0003:.0008)))});
addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.m>8||!on)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
 const hf=hits.filter(h=>h.f&&x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1).sort((a,b)=>a.d-b.d)[0];if(hf){if(veh||hf.f.caught)touchFauna(hf.f);else fireDart(hf.f);return}
  const hb=hits.filter(h=>h.b&&x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1).pop();if(hb){const q=Math.hypot(hb.b.cx-pos.x,hb.b.cy-pos.y);if(q<22){if(hb.b.civic)surfaceMenu();else toast('🏢 '+hb.b.name)}else toast('🏢 '+hb.b.name+' · '+Math.round(q)+' m')}});
addEventListener('keydown',e=>{if(on){wk[e.key]=true;if(e.key==='Escape')stop()}});addEventListener('keyup',e=>{if(on)wk[e.key]=false});
const _ls=leaveSurface;leaveSurface=function(){stop();return _ls.apply(this,arguments)};
window.__s3={get view(){return {x:pos.x,y:pos.y,ang,pit,darts}},aim:(dx,dy)=>{ang+=dx*(scope?.5:2.4);pit=Math.max(-.2,Math.min(.25,pit+dy*(scope?.12:.45)))},fa:()=>FA,touch:e=>touchFauna(e),start,stop,get T(){return T},set:(x,y,a,p)=>{pos.x=x;pos.y=y;if(a!==undefined)ang=a;if(p!==undefined)pit=p},third:v=>{third=v},wm:v=>{wmode=v}};
})();
