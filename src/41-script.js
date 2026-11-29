
(()=>{
const css=document.createElement('style');css.textContent=`
#walkView{position:fixed;inset:0;z-index:35;display:none;background:#02040a;touch-action:none;user-select:none}
body.walk-on #walkView{display:block}
#walkCv{position:absolute;inset:0;width:100%;height:100%;image-rendering:auto}
#walkTop{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;color:#cfeaff;font:12px monospace;pointer-events:none}
#walkTop b{background:rgba(6,14,28,.72);padding:5px 9px;border-radius:8px;border:1px solid #3a5878}
#walkTop button,#walkPad button{all:unset;pointer-events:auto;cursor:pointer;box-sizing:border-box;text-align:center;color:#dff;background:rgba(8,18,34,.8);border:2px solid #4a7aa8;border-radius:10px}
#walkTop button::before,#walkTop button::after,#walkPad button::before,#walkPad button::after{display:none!important}
#walkTop button{padding:6px 12px;font:13px monospace}
#walkJoy{position:absolute;left:22px;bottom:26px;width:128px;height:128px;border-radius:50%;background:rgba(10,24,44,.45);border:2px solid rgba(127,215,255,.5);touch-action:none}#walkJoy i{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:rgba(127,215,255,.55);border:2px solid #cfeaff;pointer-events:none}#walkBtns{position:absolute;right:20px;bottom:30px;display:flex;flex-direction:column;gap:12px}#walkBtns button{all:unset;cursor:pointer;width:62px;height:62px;border-radius:50%;text-align:center;font:26px/62px monospace;color:#dff;background:rgba(10,24,44,.6);border:2px solid #7fd7ff}#walkBtns button::before,#walkBtns button::after{display:none!important}#walkBtns button:active{background:rgba(60,140,200,.7)}
#walkPad{position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:space-between;padding:0 16px;pointer-events:none}
#walkPad div{display:grid;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,56px);gap:6px}
#walkPad button{font:22px/52px monospace;width:56px;height:56px}
#walkPad button:active{background:#1d4a70}
#walkHint{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);color:#fff;font:13px monospace;background:rgba(8,40,60,.85);border:1px solid #7fffe1;border-radius:10px;padding:7px 12px;display:none;pointer-events:none;white-space:nowrap}
#walkSeat{all:unset;position:absolute;left:50%;bottom:92px;transform:translateX(-50%);display:none;cursor:pointer;color:#fff;font:13px monospace;background:rgba(10,60,50,.9);border:2px solid #7fffe1;border-radius:10px;padding:8px 14px;white-space:nowrap}#walkSeat::before,#walkSeat::after{display:none!important}#walkHud{position:absolute;left:50%;top:50px;transform:translateX(-50%);color:#7fffe1;font:12px monospace;background:rgba(6,14,28,.75);border:1px solid #3a8a7a;border-radius:8px;padding:5px 10px;display:none;white-space:nowrap}
#walkMini{position:absolute;left:8px;top:48px;border:1px solid #3a5878;background:rgba(6,14,28,.7);border-radius:6px}
`;document.head.appendChild(css);
const root=document.createElement('div');root.id='walkView';
root.innerHTML='<canvas id="walkCv"></canvas><canvas id="walkMini"></canvas><div id="walkTop"><b id="walkName"></b><button id="walkExit">🗺 Mappa 2D</button></div><div id="walkHint"></div><button id="walkSeat" type="button"></button><div id="walkHud"></div><div id="walkJoy"><i></i></div><div id="walkBtns"><button data-a="jump">⤒</button><button data-a="cam">👁</button></div>';
document.body.appendChild(root);
const seat=root.querySelector('#walkSeat'),whud=root.querySelector('#walkHud');
const cv=root.querySelector('#walkCv'),c=cv.getContext('2d'),mini=root.querySelector('#walkMini'),mc=mini.getContext('2d'),hint=root.querySelector('#walkHint');
let zdesk=[],deskY=[],winStart={},joy={x:0,y:0},third=true,cd=2.4,vz=0,jz=0,pa=-Math.PI/2,moving=0,me=null,pilot=false,thr=0,winUse={},winImg={},on=false,idx=0,W=320,H=560,px=9.5,py=4.5,ang=-Math.PI/2,wk={},ents=[],devs=new Map(),rects=[],zbuf=[],last=0,ship=null,t0=0,grid=[],tint=[],menuOpen=false,mt=0;
const GW=19,GH=36,FOV=.5,WH=1.55;
var fBuf,fImg;const rs=()=>{const k=Math.min(1,520/innerWidth,1000/innerHeight);W=cv.width=Math.round(innerWidth*k);H=cv.height=Math.round(innerHeight*k);zbuf=new Array(W);fImg=c.createImageData(W,H);fBuf=new Uint32Array(fImg.data.buffer)};rs();addEventListener('resize',rs);

// ---------- planimetria (griglia) ----------
const ROOMS=[['bridge',0,0],['weapon',0,1],['hangar',0,2],['drill',0,3],['sensor',1,0],['shield',1,1],['cargo',1,2],['engine',1,3]];
const roomRect=(side,row)=>({x0:side?12:1,x1:side?17:6,y0:8+7*row,y1:13+7*row});
function ink(id){return (deckRooms.find(r=>r.id===id)||{ink:'#9ab'}).ink}
function rgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function build(){setTimeout(()=>{try{buildLights()}catch(e){console.error(e)}},0);
 grid=Array.from({length:GH},()=>Array(GW).fill(0));tint=Array.from({length:GH},()=>Array(GW).fill(null));
 const wall=(x,y,t=1)=>{grid[y][x]=t};
 for(let x=0;x<GW;x++){wall(x,0);wall(x,GH-1)}for(let y=0;y<GH;y++){wall(0,y);wall(GW-1,y)}
 for(let x=4;x<=14;x++)grid[0][x]=3;
 // pareti orizzontali con varco centrale
 for(const y of [7,14,21,28]){for(let x=0;x<GW;x++)if(x<8||x>10)wall(x,y)}
 // pareti verticali del corridoio con porte
 for(let k=0;k<4;k++){const y0=8+7*k;for(let y=y0;y<=y0+5;y++){if(y===y0+2||y===y0+3)continue;wall(7,y,2);wall(11,y,2)}}
 // plancia
 for(const x of [5,6,7,11,12,13])wall(x,2,4);
 winStart={};
 const sidewin=(y)=>{for(const x of [0,GW-1]){grid[y][x]=x?6:5;grid[y+1][x]=x?6:5}winStart[y]=y;winStart[y+1]=y};
 sidewin(1);for(let k=0;k<4;k++)sidewin(8+7*k+2);
 // tinte
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(grid[y][x]){
  let col=[120,135,160];
  if(y<7)col=[70,150,185];
  else if(x<8||x>10){const row=Math.min(3,Math.max(0,Math.floor((y-8)/7)));const side=x>=11?1:0;const r=ROOMS.find(q=>q[1]===side&&q[2]===row);col=rgb(ink(r[0])).map((v,i)=>Math.round(v*.55+[90,100,120][i]*.45))}
  tint[y][x]=col}
}
// ---------- dispositivi a parete ----------
function addDev(cx,cy,face,d){devs.set(cx+','+cy+','+face,d)}
const SHAPE={phone:[.36,.64,-.32,.22],tablet:[.2,.8,-.26,.14],console:[.14,.86,-.22,.2],weapon:[.18,.82,-.28,.16],nav:[.16,.84,-.3,.16],lab:[.2,.8,-.26,.18],monitor:[.1,.9,-.3,.1]};
const THEME={phone:['#6a7fa0','#123a50','#5ff'],tablet:['#7a6aa0','#1e2a58','#9bf'],console:['#8a8f9a','#10303a','#7fffe1'],weapon:['#a04a4a','#3a1018','#ff8a7a'],nav:['#3a9a7a','#0f3a34','#7fffb0'],lab:['#9a8a3a','#3a3410','#ffe27f'],monitor:['#5a7a9a','#06202c','#7fffe1']};
function D(label,icon,kind,fn){return {label,icon,kind,fn}}
function setupDevices(){
 devs=new Map();const uid=ship.uid,i=idx;
 const term=id=>D('Terminale del vano','🖥️','console',()=>shipInterior(i,id));
 const gal=()=>{state.mode='galaxy';state.galaxyX=current().x;state.galaxyY=current().y;close()};
 const defs={
  bridge:[D('Flotta','🚀','tablet',()=>fleet()),D('Comunicazioni','📱','phone',()=>crewComms()),D('Enciclopedia','📖','tablet',()=>showSpecies()),term('bridge')],
  weapon:[D('Postazione di tiro','⚔️','weapon',()=>trafficMenu()),D('Droni d’assalto','🛸','weapon',()=>quickLaunchDrones()),term('weapon'),D('Basi pirata','☠️','weapon',()=>pirateBossMenu()),D('Comando militare','🪖','weapon',()=>armyMenu())],
  hangar:[D('Droni','🛸','weapon',()=>quickLaunchDrones()),D('Cantiere moduli','🧩','console',()=>shipWorkshop(i)),term('hangar'),D('Flotta','🚀','tablet',()=>fleet()),D('Comando militare','🪖','weapon',()=>armyMenu())],
  drill:[D('Estrattori','⛏️','console',()=>drillShop()),term('drill'),D('Mercato','📦','tablet',()=>systemTradeAtlas()),D('Telefono','📱','phone',()=>crewComms())],
  sensor:[D('Cartografia','🗺️','nav',gal),D('Esplorazione','🔭','nav',()=>frontierDossier()),D('Reliquiario','🏺','lab',()=>relicMenu()),term('sensor')],
  shield:[term('shield'),D('Pilota automatico','🤖','nav',()=>quickAutoPilot()),D('Traffico','📡','nav',()=>trafficMenu()),D('Enciclopedia','📖','tablet',()=>showSpecies())],
  cargo:[D('Terminale stiva','📦','tablet',()=>systemTradeAtlas()),D('Laboratorio biologico','🔬','lab',()=>biologyRoomMenu(uid)),D('Cella di contenimento','🧫','lab',()=>biologyRoomMenu(uid,'cell')),D('Microscopio','🔬','lab',()=>antidoteLab()),term('cargo')],
  engine:[term('engine'),D('Cantiere moduli','🧩','console',()=>shipWorkshop(i)),D('Telefono ingegneria','📱','phone',()=>crewComms()),D('Flotta','🚀','tablet',()=>fleet())]
 };
 for(const [id,side,row] of ROOMS){const r=roomRect(side,row),ds=defs[id],lv=id==='bridge'?1:moduleLevel(ship,id);
  const spots=[[side?18:0,r.y0+1,side?'W':'E'],[side?18:0,r.y0+4,side?'W':'E'],[r.x0+2,r.y0-1,'S'],[r.x0+4,r.y0-1,'S'],[r.x0+2,r.y1+1,'N']];
  ds.forEach((d,k)=>{if(!spots[k])return;const dd={...d,room:id,off:!lv&&id!=='bridge'};addDev(spots[k][0],spots[k][1],spots[k][2],dd)})}
 // monitor nel corridoio
 const MON=[['Comando militare','🪖','armyMenu'],['Flotta','🚀','fleet'],['Rotte commerciali','🧭','routeHub'],['Mercato di sistema','📦','systemTradeAtlas'],['Compagnie','🏢','companiesMenu'],['Atlante commerci','📊','tradeAtlas'],['Traffico','📡','trafficMenu'],['Relitti','🛰️','showWrecks'],['Droni','🛸','droneMenu'],['Arene creature','🏟️','creatureArenaDirectory'],['Reliquie','🏺','relicMenu'],['Microscopio','🔬','antidoteLab'],['Basi pirata','☠️','pirateBaseMenu'],['Esplorazione','🔭','frontierDossier'],['Enciclopedia','📖','showSpecies'],['Comunicazioni','📱','crewComms'],['Centro di comando','🎛️','universe']];
 let mi=0;const mon=()=>{const m=MON[mi++%MON.length];return D(m[0],m[1],'monitor',()=>{const f=window[m[2]];if(typeof f==='function')f();else toast('Monitor non disponibile')})};
 for(let k=0;k<4;k++){const y0=8+7*k;addDev(7,y0,'E',mon());addDev(11,y0+1,'W',mon());addDev(7,y0+5,'E',mon());addDev(11,y0+4,'W',mon())}
 // cabina di pilotaggio
 addDev(1,0,'S',D('Comunicazioni','📱','phone',()=>crewComms()));addDev(2,0,'S',D('Enciclopedia','📖','tablet',()=>showSpecies()));addDev(3,0,'S',D('Dossier pirati','☠️','weapon',()=>pirateBossMenu()));
 addDev(15,0,'S',D('Flotta','🚀','tablet',()=>fleet()));addDev(16,0,'S',D('Droni','🛸','weapon',()=>quickLaunchDrones()));addDev(17,0,'S',D('Mercato','📦','tablet',()=>systemTradeAtlas()));
 addDev(5,2,'S',D('Pilota automatico','🤖','nav',()=>quickAutoPilot()));addDev(6,2,'S',D('Cartografia stellare','🗺️','nav',gal));addDev(7,2,'S',D('Moduli','🧩','console',()=>shipWorkshop(i)));
 addDev(11,2,'S',D('Radar e traffico','📡','nav',()=>trafficMenu()));addDev(12,2,'S',D('Postazione di tiro','⚔️','weapon',()=>trafficMenu()));addDev(13,2,'S',D('Reliquiario','🏺','lab',()=>relicMenu()));
 addDev(0,3,'E',D('Terminale ponte','🖥️','console',()=>shipInterior(i,'bridge')));addDev(0,5,'E',D('Microscopio','🔬','lab',()=>antidoteLab()));addDev(18,3,'W',D('Cella creature','🧫','lab',()=>biologyRoomMenu(uid,'cell')));addDev(18,5,'W',D('Esplorazione','🔭','nav',()=>frontierDossier()));
}
// ===== grafica 32 bit: texture, luci, ombre =====
const pk32=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r;
const LS=8,TEXC=new Map(),LITC=new WeakMap();let lightG=null,lampG=null,ftR=null,ftG=null,ftB=null;
function mkTex(kind){const t=new Uint32Array(4096);for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  let v=.64+(hash(x*7+y*131+kind*977)%100)/100*.07;const e=Math.min(x,63-x,y,63-y);
  if(e<2)v*=.55;else if(e<4)v*=.78+(e-2)*.11;
  if(kind===0){if(x%8<1||y%8<1)v*=.9;if(e>=5&&(x+y)%7===0)v*=.94;if(Math.abs(x-31.5)<1.3||Math.abs(y-31.5)<1.3)v*=1.12}
  else{if(x%32<1||y%32<1)v*=.82;if(e>=6&&e<9)v*=1.06}
  if(Math.hypot(x-5,y-5)<1.7||Math.hypot(x-58,y-5)<1.7||Math.hypot(x-5,y-58)<1.7||Math.hypot(x-58,y-58)<1.7)v=Math.min(1.1,v+.3);
  const g=Math.max(0,Math.min(255,v*255))|0;t[y*64+x]=pk32(g,g,Math.min(255,g*1.05)|0)}return t}
const FT=mkTex(0),CT=mkTex(1);
function buildLights(){
 const lw=GW*LS,lh=GH*LS;lightG=new Float32Array(lw*lh);lampG=new Uint8Array(lw*lh);const lamps=[];
 for(let y=1.5;y<GH-1;y+=3.4)lamps.push([9.5,y]);
 lamps.push([9.5,3.6],[4.5,3.6],[14.5,3.6],[2.5,3.6],[16.5,3.6]);
 for(const [id,side,row] of ROOMS){const r=roomRect(side,row),cx=(r.x0+r.x1+1)/2,cy=(r.y0+r.y1+1)/2;lamps.push([cx,cy-.9],[cx,cy+1.3])}
 for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const x=(i+.5)/LS,y=(j+.5)/LS;let v=.36;
  for(const l of lamps){const dx=x-l[0],dy=y-l[1],d2=dx*dx+dy*dy;if(d2<26)v+=.6*Math.exp(-d2/5.4);if(Math.abs(dx)<.42&&Math.abs(dy)<.26)lampG[j*lw+i]=1}
  lightG[j*lw+i]=Math.min(1.4,v)}
 ftR=new Float32Array(GW*GH);ftG=new Float32Array(GW*GH);ftB=new Float32Array(GW*GH);
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let col=[130,150,175];
  if(y>=7&&(x<8||x>10)){const row=Math.min(3,Math.max(0,Math.floor((y-8)/7))),side=x>=11?1:0,r=ROOMS.find(q=>q[1]===side&&q[2]===row);const k=rgb(ink(r[0]));col=[k[0]*.4+95,k[1]*.4+105,k[2]*.4+120]}
  else if(y<7)col=[110,150,175];
  ftR[y*GW+x]=col[0]/190;ftG[y*GW+x]=col[1]/190;ftB[y*GW+x]=col[2]/190}}
const lightAt=(x,y)=>{if(!lightG)return .8;const LW=GW*LS,i=Math.max(0,Math.min(LW-1,(x*LS)|0)),j=Math.max(0,Math.min(GH*LS-1,(y*LS)|0));return lightG[j*LW+i]};
function castFC(px,py,dx,dy,plx,ply,foc,hz){
 const w=W,LW=GW*LS,LH=GH*LS,r0x=dx-plx,r0y=dy-ply,r1x=dx+plx,r1y=dy+ply;
 for(let y=0;y<H;y++){
  const dyp=y+.5-hz,fl=dyp>0,ad=Math.abs(dyp)+.001,d=foc*WH*.5/ad,row=y*w;
  if(d>42){const v=fl?16:11;fBuf.fill(pk32(v,v+4,v+10),row,row+w);continue}
  const fogv=1/(1+d*.07),stx=(r1x-r0x)*d/w,sty=(r1y-r0y)*d/w;let wx=px+r0x*d,wy=py+r0y*d;const T0=fl?FT:CT;
  for(let x=0;x<w;x++,wx+=stx,wy+=sty){
   let li=(wx*LS)|0,lj=(wy*LS)|0;if(li<0)li=0;else if(li>=LW)li=LW-1;if(lj<0)lj=0;else if(lj>=LH)lj=LH-1;const lq=lj*LW+li,lg=lightG[lq];
   let col;
   if(!fl&&lampG[lq]){const a=fogv;col=pk32(255*a+20|0,255*a+20|0,240*a+25|0)}
   else{let ix=wx|0,iy=wy|0;if(ix<0)ix=0;else if(ix>=GW)ix=GW-1;if(iy<0)iy=0;else if(iy>=GH)iy=GH-1;const ci=iy*GW+ix;
    const g0=T0[(((wy*64)&63)<<6)|((wx*64)&63)]&255,lv=lg*fogv*(fl?.6:.5);let sp=0;if(fl){const s=lg-.95;if(s>0)sp=s*85*fogv}
    let r=g0*(fl?ftR[ci]:.85)*lv+sp,g=g0*(fl?ftG[ci]:.92)*lv+sp,b=g0*(fl?ftB[ci]:1.05)*lv+sp*1.05;
    col=pk32(r>255?255:r|0,g>255?255:g|0,b>255?255:b|0)}
   fBuf[row+x]=col}}
 c.putImageData(fImg,0,0)}
const rr=(x,a,b,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)};
function wallTex(tc,v){const key=tc.join(',')+':'+v;let t=TEXC.get(key);if(t)return t;
 t=document.createElement('canvas');t.width=128;t.height=256;const x=t.getContext('2d'),[r,g,b]=[tc[0]*.9,tc[1]*1.0,tc[2]*1.15],m=k=>'rgb('+Math.min(255,r*k|0)+','+Math.min(255,g*k|0)+','+Math.min(255,b*k|0)+')';
 let gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,m(1.25));gr.addColorStop(.45,m(1));gr.addColorStop(1,m(.6));x.fillStyle=gr;x.fillRect(0,0,128,256);
 rr(x,10,52,108,174,7);let g2=x.createLinearGradient(0,52,0,226);g2.addColorStop(0,m(.92));g2.addColorStop(1,m(.74));x.fillStyle=g2;x.fill();
 x.lineWidth=2;x.strokeStyle='rgba(255,255,255,.30)';x.beginPath();x.moveTo(11,224);x.lineTo(11,53);x.lineTo(117,53);x.stroke();x.strokeStyle='rgba(0,0,0,.5)';x.beginPath();x.moveTo(117,54);x.lineTo(117,224);x.lineTo(12,224);x.stroke();
 const screw=(a,b2)=>{const sg=x.createRadialGradient(a-1,b2-1,0,a,b2,4);sg.addColorStop(0,'rgba(255,255,255,.7)');sg.addColorStop(1,'rgba(40,50,60,.9)');x.fillStyle=sg;x.beginPath();x.arc(a,b2,3.2,0,7);x.fill()};
 screw(18,60);screw(110,60);screw(18,218);screw(110,218);
 if(v===1){rr(x,34,100,60,70,5);x.fillStyle='rgba(0,0,0,.55)';x.fill();for(let k=0;k<9;k++){x.fillStyle=m(.5);x.fillRect(38,106+k*7,52,3.2);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(38,106+k*7,52,1)}}
 else if(v===2){for(const y of [98,132]){const pg=x.createLinearGradient(0,y,0,y+16);pg.addColorStop(0,'#cfd6de');pg.addColorStop(.45,m(.8));pg.addColorStop(1,'#202a36');x.fillStyle=pg;x.fillRect(0,y,128,16);for(const cx of [28,100]){x.fillStyle=m(.55);x.fillRect(cx,y-3,10,22);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(cx,y-3,10,2)}}}
 else if(v===3){rr(x,26,86,76,112,10);let hg=x.createLinearGradient(26,0,102,0);hg.addColorStop(0,m(1.05));hg.addColorStop(1,m(.62));x.fillStyle=hg;x.fill();x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=3;x.stroke();
  const wg=x.createRadialGradient(62,138,2,64,142,18);wg.addColorStop(0,'#e8eef5');wg.addColorStop(1,'#46566a');x.fillStyle=wg;x.beginPath();x.arc(64,142,17,0,7);x.fill();x.strokeStyle='#1e2a38';x.lineWidth=3;for(let k=0;k<4;k++){x.beginPath();x.moveTo(64+Math.cos(k*1.57)*3,142+Math.sin(k*1.57)*3);x.lineTo(64+Math.cos(k*1.57)*16,142+Math.sin(k*1.57)*16);x.stroke()}}
 const ao=x.createLinearGradient(0,0,128,0);ao.addColorStop(0,'rgba(0,0,0,.45)');ao.addColorStop(.1,'rgba(0,0,0,0)');ao.addColorStop(.9,'rgba(0,0,0,0)');ao.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=ao;x.fillRect(0,0,128,256);
 const ac='rgb('+Math.min(255,r*1.5+70|0)+','+Math.min(255,g*1.5+70|0)+','+Math.min(255,b*1.5+70|0)+')';
 const gl=x.createLinearGradient(0,14,0,46);gl.addColorStop(0,'rgba(255,255,255,0)');gl.addColorStop(.5,'rgba(' +Math.min(255,r*1.5+70|0)+','+Math.min(255,g*1.5+70|0)+','+Math.min(255,b*1.5+70|0)+',.35)');gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(0,14,128,32);
 x.fillStyle='#10161e';x.fillRect(0,22,128,10);x.fillStyle=ac;x.fillRect(0,24,128,6);
 for(let k=-1;k<12;k++){x.fillStyle='#e8b520';x.beginPath();x.moveTo(k*12,238);x.lineTo(k*12+7,238);x.lineTo(k*12+1,250);x.lineTo(k*12-6,250);x.fill()}x.fillStyle='#1a1d22';for(let k=-1;k<12;k++){x.beginPath();x.moveTo(k*12+7,238);x.lineTo(k*12+12,238);x.lineTo(k*12+6,250);x.lineTo(k*12+1,250);x.fill()}
 x.fillStyle='rgba(8,12,18,.9)';x.fillRect(0,250,128,6);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,250,128,1);
 for(let k=0;k<420;k++){x.fillStyle=k%2?'rgba(255,255,255,.04)':'rgba(0,0,0,.05)';x.fillRect(hash(k*17+v)%128,hash(k*29+7)%256,1+k%2,1)}
 return TEXC.set(key,t),t}
function deskTex(tc){const key='d'+tc.join(',');let t=TEXC.get(key);if(t)return t;t=document.createElement('canvas');t.width=128;t.height=128;const x=t.getContext('2d'),[r,g,b]=tc,m=k=>'rgb('+Math.min(255,r*k|0)+','+Math.min(255,g*k|0)+','+Math.min(255,b*k|0)+')';
 const gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,m(1.15));gr.addColorStop(1,m(.55));x.fillStyle=gr;x.fillRect(0,0,128,128);
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,128,10);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,10,128,2);
 for(let k=0;k<5;k++){x.fillStyle=k%2?'#ffb347':'#7fffe1';x.shadowColor=x.fillStyle;x.shadowBlur=6;x.fillRect(8+k*24,96,12,8);x.shadowBlur=0}
 x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=2;x.strokeRect(2,2,124,124);const ao=x.createLinearGradient(0,0,128,0);ao.addColorStop(0,'rgba(0,0,0,.4)');ao.addColorStop(.08,'rgba(0,0,0,0)');ao.addColorStop(.92,'rgba(0,0,0,0)');ao.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=ao;x.fillRect(0,0,128,128);
 return TEXC.set(key,t),t}
// --- schermi dei dispositivi: texture con contenuto ---
function devTex(dv,t){const sh=SHAPE[dv.kind],th=THEME[dv.kind],anim=/monitor|nav|lab|weapon/.test(dv.kind);
 if(dv._tex&&(!anim||t-dv._tt<.12)&&dv._off===!!dv.off)return dv._tex;
 const w=Math.max(40,Math.round((sh[1]-sh[0])*140)),h=Math.max(40,Math.round((sh[3]-sh[2])*1.55*140)),cvs=dv._tex||document.createElement('canvas');cvs.width=w;cvs.height=h;const x=cvs.getContext('2d');dv._tt=t;dv._off=!!dv.off;
 const f=dv.off?.35:1;x.clearRect(0,0,w,h);
 rr(x,0,0,w,h,Math.min(w,h)*.1);let bg=x.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#d7dde6');bg.addColorStop(.5,th[0]);bg.addColorStop(1,'#1a222e');x.fillStyle=bg;x.fill();
 const m=Math.max(4,Math.min(w,h)*.07);rr(x,m,m,w-2*m,h-2*m,Math.min(w,h)*.06);const sg=x.createLinearGradient(0,m,0,h-m);sg.addColorStop(0,th[1]);sg.addColorStop(1,'#03070c');x.fillStyle=sg;x.fill();x.save();rr(x,m,m,w-2*m,h-2*m,Math.min(w,h)*.06);x.clip();
 x.globalAlpha=f;x.strokeStyle=th[2];x.fillStyle=th[2];x.shadowColor=th[2];
 const iw=w-2*m,ih=h-2*m,ox=m,oy=m,ph=t*2+(dv.label.length*1.7);
 const K=dv.kind;
 if(K==='monitor'){x.globalAlpha=.18*f;x.lineWidth=1;for(let i=1;i<5;i++){x.beginPath();x.moveTo(ox,oy+ih*i/5);x.lineTo(ox+iw,oy+ih*i/5);x.stroke()}x.globalAlpha=f;x.lineWidth=2;x.shadowBlur=6;x.beginPath();for(let i=0;i<=40;i++){const px2=ox+iw*i/40,py2=oy+ih*.62-Math.sin(i*.35+ph)*ih*.14-Math.sin(i*.9+ph*1.7)*ih*.07;i?x.lineTo(px2,py2):x.moveTo(px2,py2)}x.stroke();x.shadowBlur=0;x.lineTo(ox+iw,oy+ih*.9);x.lineTo(ox,oy+ih*.9);const fg=x.createLinearGradient(0,oy+ih*.4,0,oy+ih*.9);fg.addColorStop(0,'rgba(127,255,225,.30)');fg.addColorStop(1,'rgba(127,255,225,0)');x.fillStyle=fg;x.fill()}
 else if(K==='nav'||K==='weapon'){const cx=ox+iw/2,cy=oy+ih*.5,R=Math.min(iw,ih)*.38;x.lineWidth=1.5;x.globalAlpha=.55*f;for(let k=1;k<=3;k++){x.beginPath();x.arc(cx,cy,R*k/3,0,7);x.stroke()}x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx+R,cy);x.moveTo(cx,cy-R);x.lineTo(cx,cy+R);x.stroke();x.globalAlpha=f;const a=ph*1.2;const sw=x.createRadialGradient(cx,cy,0,cx,cy,R);sw.addColorStop(0,'rgba(255,255,255,0)');sw.addColorStop(1,K==='weapon'?'rgba(255,110,90,.5)':'rgba(127,255,176,.5)');x.fillStyle=sw;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,a-.5,a);x.fill();x.fillStyle=th[2];for(let k=0;k<3;k++){x.beginPath();x.arc(cx+Math.cos(k*2.3+1)*R*.6,cy+Math.sin(k*2.3+1)*R*.6,2.4,0,7);x.fill()}}
 else if(K==='lab'){for(let k=0;k<9;k++){const px2=ox+iw*(.1+.8*((k*37)%10)/10),py2=oy+ih*(1-((ph*.18+k*.17)%1));x.globalAlpha=.7*f;x.beginPath();x.arc(px2,py2,2+k%3*1.5,0,7);x.stroke()}x.lineWidth=2;x.beginPath();for(let i=0;i<=30;i++){const yy2=oy+ih*i/30;const xx2=ox+iw*.5+Math.sin(i*.5+ph)*iw*.18;i?x.lineTo(xx2,yy2):x.moveTo(xx2,yy2)}x.stroke()}
 else if(K==='phone'){x.fillStyle='#fff';x.globalAlpha=.8*f;x.font='bold '+Math.round(ih*.07)+'px monospace';x.textAlign='center';x.fillText('12:'+String(state.day%60).padStart(2,'0'),ox+iw/2,oy+ih*.1);for(let k=0;k<6;k++){const cx=ox+iw*(.22+(k%2)*.56),cy=oy+ih*(.28+Math.floor(k/2)*.17);x.fillStyle=['#5fd','#fd6','#f87','#8af','#9f8','#d9f'][k];x.globalAlpha=.85*f;rr(x,cx-iw*.17,cy-ih*.06,iw*.34,ih*.12,4);x.fill()}x.fillStyle='#fff';x.globalAlpha=.5*f;x.fillRect(ox+iw*.35,oy+ih*.94,iw*.3,2)}
 else if(K==='tablet'){x.globalAlpha=.8*f;for(let k=0;k<3;k++){rr(x,ox+iw*.08,oy+ih*(.5+k*.17),iw*.84,ih*.13,4);x.fillStyle='rgba(155,187,255,.25)';x.fill();x.fillStyle=th[2];x.fillRect(ox+iw*.12,oy+ih*(.54+k*.17),iw*(.2+.5*((k*3+dv.label.length)%5)/5),ih*.04)}}
 else{for(let k=0;k<3;k++)for(let i=0;i<5;i++){x.globalAlpha=(.35+.65*((Math.floor(ph*1.5)+i*3+k)%4===0))*f;x.fillStyle=(i+k)%2?'#ffb347':th[2];x.shadowBlur=5;rr(x,ox+iw*(.08+i*.18),oy+ih*(.52+k*.16),iw*.14,ih*.1,3);x.fill()}x.shadowBlur=0}
 x.shadowBlur=0;x.globalAlpha=f;
 // icona e nome
 x.textAlign='center';x.textBaseline='middle';x.font=Math.round(Math.min(iw,ih)*(K==='phone'?.2:.34))+'px sans-serif';x.shadowColor='#000';x.shadowBlur=6;if(K!=='phone')x.fillText(dv.icon,ox+iw/2,oy+ih*(K==='monitor'?.3:.26));
 x.shadowBlur=0;x.fillStyle='#e8fbff';x.font='bold '+Math.max(8,Math.round(ih*.075))+'px monospace';x.globalAlpha=.92*f;if(K!=='phone')x.fillText(dv.label.length>16?dv.label.slice(0,15)+'…':dv.label,ox+iw/2,oy+ih*.9);
 x.restore();
 const gl=x.createLinearGradient(0,0,w,h);gl.addColorStop(0,'rgba(255,255,255,.28)');gl.addColorStop(.35,'rgba(255,255,255,0)');x.fillStyle=gl;rr(x,m,m,w-2*m,(h-2*m)*.6,6);x.fill();
 return dv._tex=cvs}
function litSpr(spr,lv){const q=Math.max(0,Math.min(5,Math.round(lv*4.2)));if(q>=5)return spr;let mm=LITC.get(spr);if(!mm){mm={};LITC.set(spr,mm)}const e=mm[q];if(e&&e.v===(spr._ver||0))return e.c;
 const cc=e?e.c:document.createElement('canvas');cc.width=spr.width;cc.height=spr.height;const x=cc.getContext('2d');x.clearRect(0,0,cc.width,cc.height);x.drawImage(spr,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(3,7,16,'+(.9*(1-q/5))+')';x.fillRect(0,0,cc.width,cc.height);mm[q]={c:cc,v:spr._ver||0};return cc}

const _P=document.createElement('canvas').getContext('2d');
function shc(col,k){_P.fillStyle='#000';_P.fillStyle=col;let v=_P.fillStyle,r,g,b;if(v[0]==='#'){r=parseInt(v.slice(1,3),16);g=parseInt(v.slice(3,5),16);b=parseInt(v.slice(5,7),16)}else{const m=v.match(/[\d.]+/g)||[120,120,120];r=+m[0];g=+m[1];b=+m[2]}return 'rgb('+Math.max(0,Math.min(255,r*k|0))+','+Math.max(0,Math.min(255,g*k|0))+','+Math.max(0,Math.min(255,b*k|0))+')'}
function hg(x,x0,x1,col,a,b,c2){const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,shc(col,a));g.addColorStop(.4,shc(col,b));g.addColorStop(1,shc(col,c2));return g}
function vg(x,y0,y1,col,a,b){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,shc(col,a));g.addColorStop(1,shc(col,b));return g}
// ---------- sprite ----------
const spCache=new Map();
function crewSprite(m){const key=m.seed+':'+m.species+':'+m.role;let s=spCache.get(key);if(s)return s;
  s=document.createElement('canvas');s.width=80;s.height=168;const x=s.getContext('2d');x.scale(2,2);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  let a;try{a=crewAppearance(m)}catch(e){a={uniform:['#3c5b85','#25354f','#d9b26a'],skin:['#7a5a48','#8a6a56','#c49a7c','#e0b898']}}
  const [cloth,seam,trim]=a.uniform,skin=a.skin[2];
  const rg=(cx,cy,r,c0,c1)=>{const g=x.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
  // ombra a terra
  let sg=x.createRadialGradient(21,81,1,21,81,17);sg.addColorStop(0,'rgba(0,0,0,.55)');sg.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(0,81);x.scale(1,.16);x.translate(0,-81);x.fillStyle=sg;x.beginPath();x.arc(21,81,17,0,7);x.fill();x.restore();
  // stivali
  for(const bx of [11,22]){x.fillStyle=vg(x,74,82,'#20242c',1.4,.5);x.beginPath();x.roundRect(bx,74,9,8,[2,2,3,3]);x.fill();x.fillStyle='rgba(255,255,255,.22)';x.fillRect(bx+1,75,2,5)}
  // gambe
  for(const bx of [12,22]){x.fillStyle=hg(x,bx,bx+8,seam,.6,1.15,.55);x.beginPath();x.roundRect(bx,50,8,26,3);x.fill();x.fillStyle='rgba(0,0,0,.25)';x.fillRect(bx,66,8,1.5);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(bx+1,52,1.6,22)}
  // braccia
  for(const [ax,sd] of [[2,0],[34,1]]){x.fillStyle=hg(x,ax,ax+6,cloth,.6,1.2,.6);x.beginPath();x.roundRect(ax,31,6,24,3);x.fill();x.fillStyle=trim;x.fillRect(ax,45,6,2);x.fillStyle=rg(ax+3,57,4,shc(skin,1.2),shc(skin,.75));x.beginPath();x.ellipse(ax+3,57,3.2,3.6,0,0,7);x.fill()}
  // busto
  x.fillStyle=hg(x,8,34,cloth,.62,1.22,.6);x.beginPath();x.roundRect(8,30,26,25,[5,5,3,3]);x.fill();
  const hl=x.createLinearGradient(0,30,0,55);hl.addColorStop(0,'rgba(255,255,255,.22)');hl.addColorStop(.5,'rgba(255,255,255,0)');hl.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=hl;x.beginPath();x.roundRect(8,30,26,25,[5,5,3,3]);x.fill();
  // spalline, colletto, cintura, mostrine
  x.fillStyle=trim;x.beginPath();x.roundRect(7,30,9,3.4,1.5);x.fill();x.beginPath();x.roundRect(26,30,9,3.4,1.5);x.fill();
  x.fillStyle=hg(x,17,25,trim,.7,1.3,.7);x.fillRect(17,31,8,3);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(20.5,33,1,22);
  x.fillStyle='#161a22';x.fillRect(8,51,26,3.4);x.fillStyle=trim;x.fillRect(18,50.5,6,4.4);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(19,51.3,2,1.2);
  x.save();x.shadowColor=trim;x.shadowBlur=4;x.fillStyle=trim;x.beginPath();x.arc(14,40,1.8,0,7);x.fill();x.restore();
  // collo
  x.fillStyle=hg(x,17,25,skin,.7,1.1,.7);x.fillRect(17,25,8,6);
  const head=()=>{x.fillStyle=rg(21,13,15,shc(skin,1.18),shc(skin,.7));x.beginPath();x.ellipse(21,13,13,14,0,0,7);x.fill();
   try{const im=new Image();im.onload=()=>{x.save();x.beginPath();x.ellipse(21,14,14,15,0,0,7);x.clip();x.drawImage(im,14,10,44,46,4,-2,34,34);
     const sh2=x.createRadialGradient(17,9,3,21,16,19);sh2.addColorStop(0,'rgba(255,255,255,.10)');sh2.addColorStop(.7,'rgba(0,0,0,0)');sh2.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=sh2;x.fillRect(0,-2,42,34);x.restore();
     x.strokeStyle=shc(seam,.9);x.lineWidth=1.3;x.beginPath();x.ellipse(21,14,14,15,0,0,7);x.stroke();x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=.8;x.beginPath();x.ellipse(21,14,12.6,13.6,0,Math.PI*1.1,Math.PI*1.7);x.stroke();s._ver=(s._ver||0)+1};im.src=crewPortrait(m)}catch(e){}};head();
  spCache.set(key,s);return s}
function catSprite(ph,cv){const s=cv||document.createElement('canvas');s.width=128;s.height=68;const x=s.getContext('2d');x.clearRect(0,0,128,68);x.scale(2,2);
  const br=Math.sin(ph*2)*1.2,rg=(cx,cy,r,c0,c1)=>{const g=x.createRadialGradient(cx-r*.3,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
  let sg=x.createRadialGradient(32,31,1,32,31,28);sg.addColorStop(0,'rgba(0,0,0,.5)');sg.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(0,31);x.scale(1,.15);x.translate(0,-31);x.fillStyle=sg;x.beginPath();x.arc(32,31,28,0,7);x.fill();x.restore();
  x.strokeStyle='#8a5a2c';x.lineWidth=4.5;x.lineCap='round';x.beginPath();x.arc(55,24,8,Math.PI*.2,Math.PI*1.4);x.stroke();x.strokeStyle='rgba(255,220,170,.35)';x.lineWidth=1.4;x.beginPath();x.arc(54,23,8,Math.PI*.7,Math.PI*1.3);x.stroke();
  x.fillStyle=rg(33,21,25,'#e0aa6c','#7e5128');x.beginPath();x.ellipse(33,22,24,10+br*.5,0,0,7);x.fill();
  x.fillStyle='rgba(90,52,22,.55)';for(let k=0;k<5;k++){x.beginPath();x.roundRect(22+k*6,12.5+br*.3,2.6,9,1.3);x.fill()}
  x.fillStyle=rg(36,27,17,'#f3d6aa','#b98a58');x.beginPath();x.ellipse(36,27,17,4,0,0,7);x.fill();
  x.fillStyle=rg(11,23,9,'#e3b073','#8a5a2c');x.beginPath();x.ellipse(11,24,9,8,0,0,7);x.fill();
  for(const [a,b,c2,d,e2,f] of [[4,19,6,10,11,17],[12,16,17,10,18,19]]){x.fillStyle='#a8723b';x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.lineTo(e2,f);x.fill();x.fillStyle='#e8a0a0';x.beginPath();x.moveTo(a+1.6,b-1);x.lineTo(c2+.4,d+3);x.lineTo(e2-1.6,f-.4);x.fill()}
  x.fillStyle='#f6dcb8';x.beginPath();x.ellipse(10,27.5,5,2.8,0,0,7);x.fill();
  x.strokeStyle='#2a1a10';x.lineWidth=1;x.lineCap='round';x.beginPath();x.moveTo(6,23.2);x.quadraticCurveTo(7.6,24.4,9.2,23.2);x.moveTo(12,23.2);x.quadraticCurveTo(13.6,24.4,15.2,23.2);x.stroke();
  x.fillStyle='#e58a8a';x.beginPath();x.moveTo(9.5,26);x.lineTo(11.5,26);x.lineTo(10.5,27.4);x.fill();
  x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=.5;for(const dy of [-1,1]){x.beginPath();x.moveTo(5,27+dy*.5);x.lineTo(-1,27+dy*2);x.moveTo(15,27+dy*.5);x.lineTo(21,27+dy*2);x.stroke()}
  x.fillStyle='rgba(220,240,255,'+(.55+.4*Math.sin(ph))+')';x.font='bold 9px sans-serif';x.fillText('z',44,12-(ph%3)*2);x.font='bold 7px sans-serif';x.fillText('z',52,6-(ph%3)*1.5);
  return s}
function cupSprite(ph,cv){const s=cv||document.createElement('canvas');s.width=60;s.height=80;const x=s.getContext('2d');x.clearRect(0,0,60,80);x.scale(2,2);
  let sg=x.createRadialGradient(15,37,1,15,37,13);sg.addColorStop(0,'rgba(0,0,0,.5)');sg.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(0,37);x.scale(1,.2);x.translate(0,-37);x.fillStyle=sg;x.beginPath();x.arc(15,37,13,0,7);x.fill();x.restore();
  x.fillStyle=hg(x,4,26,'#dfe3ea',.7,1.15,.6);x.beginPath();x.ellipse(15,35,11,3,0,0,7);x.fill();
  x.fillStyle=hg(x,7,23,'#f4f6fa',.6,1.1,.62);x.beginPath();x.moveTo(7,19);x.lineTo(23,19);x.lineTo(21.5,34);x.quadraticCurveTo(15,36.5,8.5,34);x.closePath();x.fill();
  x.fillStyle='rgba(120,135,160,.35)';x.fillRect(7.6,29,14.8,4);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(9,20,1.8,13);
  x.strokeStyle='#e9edf4';x.lineWidth=2.6;x.beginPath();x.arc(24.5,26,5,-Math.PI/2,Math.PI/2);x.stroke();
  x.fillStyle='#e6eaf1';x.beginPath();x.ellipse(15,19,8.2,2.8,0,0,7);x.fill();x.fillStyle='#3b2214';x.beginPath();x.ellipse(15,19.2,7.2,2.2,0,0,7);x.fill();
  const cg=x.createRadialGradient(13,18.7,.5,15,19.2,6);cg.addColorStop(0,'#b87a45');cg.addColorStop(1,'#4a2a16');x.fillStyle=cg;x.beginPath();x.ellipse(15,19.2,5.4,1.5,0,0,7);x.fill();
  x.lineCap='round';for(let k=0;k<2;k++){x.strokeStyle='rgba(235,240,250,'+(.5-k*.15)+')';x.lineWidth=1.8;x.beginPath();for(let y=0;y<14;y++){const px=11+k*8+Math.sin(ph*2+y*.6+k)*2.2;y?x.lineTo(px,16-y):x.moveTo(px,16)}x.stroke()}
  return s}
function creatureSprite(cr){const key='c'+cr.id+':'+(cr.stage||'')+(cr.name||'');let s=spCache.get(key);if(s)return s;
 s=document.createElement('canvas');s.width=260;s.height=220;const x=s.getContext('2d');
  {const sg=x.createRadialGradient(130,200,2,130,200,70);sg.addColorStop(0,'rgba(0,0,0,.5)');sg.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(0,200);x.scale(1,.18);x.translate(0,-200);x.fillStyle=sg;x.beginPath();x.arc(130,200,70,0,7);x.fill();x.restore()}
  try{drawArenaCreature(x,cr,130,200,2.7,1,0)}catch(e){x.fillStyle='#7c5';x.fillRect(60,80,140,100)}
 spCache.set(key,s);return s}
const cageSpots=[[13.3,26.6],[15,26.6],[16.7,26.6],[13.3,22.7],[16.7,22.7]];
function setupEnts(){
 ents=[];ensureCrew();
 const homes=[[9.5,3.3],[6.5,3.6],[14.5,31.5],[3.5,18],[14.5,11.5]];
 ship.crew.members.forEach((m,i)=>{if(m.captive)return;const h=homes[i%homes.length];ents.push({kind:'crew',m,i,hx:h[0],hy:h[1],x:h[0],y:h[1],h:.82,w:.45,spr:crewSprite(m),label:m.name+' · '+m.role})});
 {const mm={seed:hash(SEED+4242),role:'Capitano',name:'Tu',species:(raceChoice()?.id??3),skill:80};me={kind:'me',x:px,y:py,h:.62,w:.45,spr:crewSprite(mm),label:'Tu',vis:true};ents.push(me)}
 ents.push({kind:'prop',x:6.5,y:2.7,h:.14,elev:.42*WH,spr:catSprite(0),label:'Il gatto del capitano (dorme)',msg:'😺 Il gatto del capitano dorme della grande: fa le fusa nel sonno.',upd:catSprite});
 ents.push({kind:'prop',x:12.5,y:2.72,h:.1,elev:.42*WH,spr:cupSprite(0),label:'Tazza di caffè',msg:'☕ Il caffè è ancora caldo. Il capitano non perde il vizio.',upd:cupSprite});
 const bio=biologicalStorage(ship);let ci=0;
 for(const cr of bio.creatures){if(cr.roaming){ents.push({kind:'roam',cr,x:9.5,y:12,tx:9.5,ty:12,h:.62,w:.8,spr:creatureSprite(cr),label:cr.name+' (libera)'});continue}
  const p=cageSpots[ci++%cageSpots.length];ents.push({kind:'cage',cr,x:p[0],y:p[1],h:.62,w:.8,spr:creatureSprite(cr),label:cr.name+' · in cella'})}
}
function free(x,y){const gx=Math.floor(x),gy=Math.floor(y);return gy>=0&&gy<GH&&gx>=0&&gx<GW&&!grid[gy][gx]}
function tickEnts(dt,t){
 for(const e of ents)if(e.kind==='prop'&&e.upd&&t-(e.lt||0)>.22){e.lt=t;e.upd(t,e.spr)}
 for(const e of ents){
  if(e.kind==='crew'){const nx=e.hx+Math.sin(t*.45+e.i*1.7)*.7,ny=e.hy+Math.cos(t*.37+e.i*2.3)*.5;if(free(nx,ny)){e.x+=(nx-e.x)*Math.min(1,dt*1.5);e.y+=(ny-e.y)*Math.min(1,dt*1.5)}}
  else if(e.kind==='roam'){if(Math.hypot(e.tx-e.x,e.ty-e.y)<.2||Math.random()<dt*.05){for(let k=0;k<12;k++){const tx=1+Math.random()*17,ty=8+Math.random()*27;if(free(tx,ty)){e.tx=tx;e.ty=ty;break}}}
   const a=Math.atan2(e.ty-e.y,e.tx-e.x),nx=e.x+Math.cos(a)*dt*.7,ny=e.y+Math.sin(a)*dt*.7;if(free(nx,ny)){e.x=nx;e.y=ny}else{e.tx=e.x;e.ty=e.y}}
 }}
// ---------- rendering ----------
function camPos(){if(!third||pilot)return [px,py];let d=0;for(let q=.1;q<=cd;q+=.1){if(!free(px-Math.cos(ang)*q,py-Math.sin(ang)*q))break;d=q}return [px-Math.cos(ang)*d,py-Math.sin(ang)*d]}
function render(t){
 const [px,py]=camPos();
 const dx=Math.cos(ang),dy=Math.sin(ang),plx=-dy*FOV,ply=dx*FOV,foc=W/(2*FOV),hz=H*.5;
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(lightG)castFC(px,py,dx,dy,plx,ply,foc,hz);else{c.fillStyle='#10182a';c.fillRect(0,0,W,H)}
rects=[];const dr=new Map(); // dispositivi visibili
 const nowm=performance.now();
 for(const off of [0,-1,1]){if(!winUse[off])continue;const wi=winImg[off]||(winImg[off]={cv:null,ts:0});if(nowm-wi.ts<(off?160:70))continue;wi.ts=nowm;try{const src=window.fpvShot(off*Math.PI/2);if(!wi.cv){wi.cv=document.createElement('canvas');wi.cv.width=360;wi.cv.height=200}const sw=src.width,sh=src.height;wi.cv.getContext('2d').drawImage(src,sw*.14,0,sw*.72,sh*.66,0,0,360,200)}catch(e){}}
 winUse={};
 for(let x=0;x<W;x++){
  const cx=2*x/W-1,rdx=dx+plx*cx,rdy=dy+ply*cx;let mx=Math.floor(px),my=Math.floor(py);
  const ddx=Math.abs(1/(rdx||1e-9)),ddy=Math.abs(1/(rdy||1e-9));let sx,sy,sdx,sdy;
  if(rdx<0){sx=-1;sdx=(px-mx)*ddx}else{sx=1;sdx=(mx+1-px)*ddx}
  if(rdy<0){sy=-1;sdy=(py-my)*ddy}else{sy=1;sdy=(my+1-py)*ddy}
  let side=0,hit=0,n=0,low=null;zdesk[x]=1e9;
  while(!hit&&n++<80){if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}
   if(my<0||my>=GH||mx<0||mx>=GW){hit=1;break}
   if(grid[my][mx]===4){if(!low){const q=Math.max(.05,side===0?sdx-ddx:sdy-ddy),w2=side===0?py+q*rdy:px+q*rdx;low={pd:q,u:w2-Math.floor(w2),mx,my,side,face:side===0?(sx>0?'W':'E'):(sy>0?'N':'S')}}}
   else if(grid[my][mx])hit=grid[my][mx]}
  let pd=side===0?sdx-ddx:sdy-ddy;if(pd<.05)pd=.05;zbuf[x]=pd;
  if(my<0||my>=GH||mx<0||mx>=GW){if(low)deskCol(x,low);continue}
  drawFar(x,rdx,rdy,mx,my,side,sx,sy,pd);
  if(low)deskCol(x,low);
 }
 function drawFar(x,rdx,rdy,mx,my,side,sx,sy,pd){
  const wx=side===0?py+pd*rdy:px+pd*rdx,u=wx-Math.floor(wx),lh=foc*WH/pd,y0=hz-lh/2,type=grid[my][mx];
  const face=side===0?(sx>0?'W':'E'):(sy>0?'N':'S');
  const fog=1/(1+pd*.09),shade=(side?.72:1)*fog;
  if(type===3||type===5||type===6){ // finestre: vista reale dall'esterno
   const off=type===3?0:type===5?-1:1,lt=type===3?(mx-4+u)/11:type===5?1-((my-winStart[my])+u)/2:((my-winStart[my])+u)/2;
   winUse[off]=1;const wi=winImg[off];const fy=y0+lh*.1,fh=lh*.8;
   c.fillStyle='#3a4e6c';c.fillRect(x,y0,1,lh);
   if(wi&&wi.cv)c.drawImage(wi.cv,Math.max(0,Math.min(wi.cv.width-1,Math.floor(lt*wi.cv.width))),0,1,wi.cv.height,x,fy,1,fh);else{c.fillStyle='#02040c';c.fillRect(x,fy,1,fh)}
   c.fillStyle='rgba(120,200,255,.08)';c.fillRect(x,fy,1,fh);
   c.fillStyle='rgba(0,0,0,'+(1-fog)*.5+')';c.fillRect(x,y0,1,lh);
   if(u<.03||u>.97||(type===3&&((mx===9)&&u>.46&&u<.54))){c.fillStyle='#4f6688';c.fillRect(x,y0,1,lh)}
   c.fillStyle='#5a7396';c.fillRect(x,fy-lh*.025,1,lh*.025);c.fillRect(x,fy+fh,1,lh*.025);return}
  const tc=tint[my][mx]||[120,135,160],isD=type===4,lit=isD?1.05:.9;
   {const wv=type===1?[0,0,1,2,0,3][(mx*3+my*5)%6]:0,wt=wallTex(tc,wv),hxx=px+pd*rdx-(side?0:sx*.08),hyy=py+pd*rdy-(side?sy*.08:0);
    c.drawImage(wt,Math.min(127,(u*128)|0),0,1,256,x,y0,1,lh);
    const lv2=lightAt(hxx,hyy)*fog*(side?.8:1.08),da=Math.max(0,Math.min(.9,1-lv2*.95));
    if(da>.01){c.fillStyle='rgba(2,5,12,'+da+')';c.fillRect(x,y0,1,lh)}else if(lv2>1.1){c.fillStyle='rgba(255,255,255,'+Math.min(.14,(lv2-1.1)*.3)+')';c.fillRect(x,y0,1,lh)}
    const fg=Math.max(0,Math.min(.7,(pd-8)*.045));if(fg>0){c.fillStyle='rgba(8,14,26,'+fg+')';c.fillRect(x,y0,1,lh)}}
drawDev(x,u,mx,my,face,y0,lh,pd,fog);
  if(false){const dv=null;const sh=SHAPE[dv.kind],th=THEME[dv.kind];if(u>=sh[0]&&u<=sh[1]){
   const yy=y0+lh*(.5+sh[2]),hh=lh*(sh[3]-sh[2]),edge=(u-sh[0])/(sh[1]-sh[0]);
   c.fillStyle=th[0];c.fillRect(x,yy,1,hh);
   if(edge>.06&&edge<.94){const f=dv.off?.35:1;c.fillStyle=th[1];c.fillRect(x,yy+hh*.08,1,hh*.84);
    if(dv.kind==='monitor'){const hh2=(.25+.55*Math.abs(Math.sin(t*1.3+edge*14+(mx+my)*2)))*f;c.fillStyle=th[2];c.globalAlpha=.8*fog;c.fillRect(x,yy+hh*.9-hh*.75*hh2,1,hh*.75*hh2);c.globalAlpha=1}
    const glow=dv.kind==='monitor'?0:.45+.35*Math.sin(t*2+edge*9+(mx+my));c.fillStyle=th[2].length?th[2]:'#fff';c.globalAlpha=glow*f*fog;c.fillRect(x,yy+hh*(.18+.5*((Math.floor(edge*10)*37%10)/10)),1,Math.max(1,hh*.06));c.globalAlpha=1}
   let o=dr.get(dv);if(!o){o={dv,x0:x,x1:x,yy,hh,pd,cx:mx,cy:my};dr.set(dv,o)}o.x1=x;if(pd<o.pd)o.pd=pd}}
 }
   function drawDev(x,u,mx,my,face,y0,lh,pd,fog){const dv=devs.get(mx+','+my+','+face);if(!dv)return;const sh=SHAPE[dv.kind];if(u<sh[0]||u>sh[1])return;
   const yy=y0+lh*(.5+sh[2]),hh=lh*(sh[3]-sh[2]),edge=(u-sh[0])/(sh[1]-sh[0]);
   const tx=devTex(dv,t);c.drawImage(tx,Math.min(tx.width-1,(edge*tx.width)|0),0,1,tx.height,x,yy,1,hh);
   const dk=Math.max(0,Math.min(.75,1-fog*1.15));if(dk>.02){c.fillStyle='rgba(2,5,12,'+dk+')';c.fillRect(x,yy,1,hh)}
   c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,yy+hh,1,Math.max(1,hh*.07));
   let o=dr.get(dv);if(!o){o={dv,x0:x,x1:x,yy,hh,pd,cx:mx,cy:my};dr.set(dv,o)}o.x1=x;if(pd<o.pd)o.pd=pd}
  function rdxC(x){return dx+plx*(2*x/W-1)}function rdyC(x){return dy+ply*(2*x/W-1)}
  function deskCol(x,lw){
  const hD=.42*WH,eye=WH*.5,pd=lw.pd,yF=hz+foc*eye/pd,yT=hz+foc*(eye-hD)/pd,yFar=hz+foc*(eye-hD)/(pd+1);
  const fog=1/(1+pd*.09),shade=(lw.side?.72:1)*fog,tc=tint[lw.my][lw.mx]||[120,135,160],fh=yF-yT;
  c.fillStyle='rgb('+(Math.min(255,tc[0]*1.25*fog)|0)+','+(Math.min(255,tc[1]*1.25*fog)|0)+','+(Math.min(255,tc[2]*1.25*fog)|0)+')';c.fillRect(x,yFar,1,yT-yFar+1);
   const dtx=deskTex(tc);c.drawImage(dtx,Math.min(127,(lw.u*128)|0),0,1,128,x,yT,1,fh);const dl=lightAt(px+pd*rdxC(x),py+pd*rdyC(x))*fog*(lw.side?.8:1.05),dka=Math.max(0,Math.min(.85,1-dl*.95));if(dka>.01){c.fillStyle='rgba(2,5,12,'+dka+')';c.fillRect(x,yT,1,fh)}
   c.fillStyle='rgba(255,230,190,.5)';c.fillRect(x,yT,1,Math.max(1,fh*.04));c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x,yF-fh*.1,1,fh*.1);
  drawDev(x,lw.u,lw.mx,lw.my,lw.face,yT,fh,pd,fog);zdesk[x]=pd;deskY[x]=yT}
 // icone sui dispositivi
 for(const o of dr.values()){const w=o.x1-o.x0;if(w<5)continue;const cxs=(o.x0+o.x1)/2,cys=o.yy+o.hh*.5,fs=Math.max(8,Math.min(o.hh*.5,w*.7));
rects.push({x0:o.x0,x1:o.x1,y0:o.yy,y1:o.yy+o.hh,pd:o.pd,dv:o.dv})}
 // sprite (creature ed equipaggio)
 const list=ents.filter(e=>e.kind!=='me'||e.vis).map(e=>{const rx=e.x-px,ry=e.y-py,inv=1/(plx*dy-dx*ply),tx=inv*(dy*rx-dx*ry),ty=inv*(-ply*rx+plx*ry);return {e,tx,ty}}).filter(o=>o.ty>.2).sort((a,b)=>b.ty-a.ty);
 const sprRects=[];
 for(const {e,tx,ty} of list){const sxm=W/2*(1+tx/ty),hh=foc*WH*e.h/ty,ww=hh*e.spr.width/e.spr.height*(e.kind==='crew'?1:1.0),x0=Math.floor(sxm-ww/2),x1=Math.floor(sxm+ww/2),yb=hz+foc*(WH*.5-(e.elev||0)-(e.bob||0))/ty;
   const f=Math.min(1,1/(1+ty*.09)*1.3),lsp=e.upd?e.spr:litSpr(e.spr,lightAt(e.x,e.y)*f*1.15);
   if(e.kind!=='prop'&&sxm>-ww&&sxm<W+ww&&ty<(zbuf[Math.max(0,Math.min(W-1,sxm|0))]||1e9)){const yfl=hz+foc*WH*.5/ty;c.save();c.translate(sxm,yfl);c.scale(1,.2);const sgr=c.createRadialGradient(0,0,1,0,0,ww*.55);sgr.addColorStop(0,'rgba(0,0,0,'+.42*f+')');sgr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sgr;c.beginPath();c.arc(0,0,ww*.55,0,7);c.fill();c.restore()}
for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){if(ty>=zbuf[x])continue;const srcx=Math.floor((x-x0)/(x1-x0)*e.spr.width);
   let ybx=yb;if(zdesk[x]<ty&&deskY[x]<ybx)ybx=deskY[x];const vis=(ybx-(yb-hh))/hh;if(vis<=0)continue;
c.globalAlpha=e.upd?f:1;c.drawImage(lsp,srcx,0,1,e.spr.height*Math.min(1,vis),x,yb-hh,1,hh*Math.min(1,vis));
   if(e.kind==='cage'){c.globalAlpha=.22;c.fillStyle='#8fe';c.fillRect(x,yb-hh*1.15,1,hh*1.15)}}
  c.globalAlpha=1;sprRects.push({x0,x1,y0:yb-hh,y1:yb,pd:ty,e})}
 rects.push(...sprRects.filter(s=>s.e.kind!=='me').map(s=>({...s,sprite:true})));
 // vetri delle celle (bordo)
  {if(!render._vg||render._vw!==W||render._vh!==H){const gg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);gg.addColorStop(0,'rgba(0,0,0,0)');gg.addColorStop(1,'rgba(0,4,12,.55)');render._vg=gg;render._vw=W;render._vh=H}c.fillStyle=render._vg;c.fillRect(0,0,W,H)}
  // suggerimento centrale
let best=null;for(const r of rects){if(W/2>=r.x0&&W/2<=r.x1&&r.pd<3.6+(third&&!pilot?cd:0))if(!best||r.pd<best.pd)best=r}
 if(best){hint.style.display='block';hint.textContent='👆 '+(best.sprite?best.e.label:best.dv.label+(best.dv.off?' (vano vuoto)':''))}else hint.style.display='none';
 // minimappa
 const S=3;mini.width=GW*S;mini.height=GH*S;mc.fillStyle='rgba(6,14,28,.0)';
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){mc.fillStyle=grid[y][x]?(grid[y][x]>=3&&grid[y][x]!==4?'#2a6aa8':'#dfe8f2'):'#0e1828';mc.fillRect(x*S,y*S,S,S)}
 for(const e of ents){mc.fillStyle=e.kind==='crew'?'#ffd27f':'#9f6';mc.fillRect(e.x*S-1,e.y*S-1,3,3)}
 mc.fillStyle='#f55';mc.fillRect(px*S-2,py*S-2,4,4);mc.strokeStyle='#f55';mc.beginPath();mc.moveTo(px*S,py*S);mc.lineTo((px+dx*3)*S,(py+dy*3)*S);mc.stroke();
}
function frame(now){
 if(!on)return;requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(now-mt>300){mt=now;const ov=document.getElementById('overlay');menuOpen=!!ov&&getComputedStyle(ov).display!=='none';if(state.mode!=='system')stop()}
 if(menuOpen)return;
 const t=(now-t0)/1000;
 if(pilot){px=9.5;py=3.7;if(me)me.vis=false;const sh0=state.ships[0];
  const rot=Math.max(-1,Math.min(1,((wk.ArrowRight||wk.e||wk.d)?1:0)-((wk.ArrowLeft||wk.q||wk.a)?1:0)+joy.x));state.heading=(state.heading||0)+rot*1.5*dt;
  const fwd=Math.max(-1,Math.min(1,((wk.ArrowUp||wk.w)?1:0)-((wk.ArrowDown||wk.s)?1:0)-joy.y));
  thr=fwd>0?Math.min(1,thr+dt*1.6):fwd<0?Math.max(-.35,thr-dt*2):thr*Math.max(0,1-dt*5);if(Math.abs(thr)<.02)thr=0;
  let spd=shipSpeed(sh0)*(state.warpBoostUntil>state.playtime?1+3*Math.min(1,(state.warpBoostUntil-state.playtime)/1500):1);try{spd*=Math.min(1,blackHoleDrag())}catch(e){}
  if(thr){try{undock()}catch(e){}state.autopilot=false;state.target=null;state.x+=Math.sin(state.heading)*spd*thr*dt;state.y-=Math.cos(state.heading)*spd*thr*dt}
  whud.style.display='block';whud.textContent='TIMONE · vel '+Math.round(Math.abs(thr)*spd)+' · rotta '+(((state.heading*57.3)%360+360)%360|0)+'°';
  if(!drag)ang+=(-Math.PI/2-ang)*Math.min(1,dt*4);tickEnts(dt,t);render(t);seatUi();return}
 whud.style.display='none';
 const rotIn=((wk.ArrowRight||wk.e)?1:0)-((wk.ArrowLeft||wk.q)?1:0);ang+=rotIn*2.2*dt;
 const fIn=Math.max(-1,Math.min(1,((wk.w||wk.ArrowUp)?1:0)-((wk.s||wk.ArrowDown)?1:0)-joy.y)),sIn=Math.max(-1,Math.min(1,((wk.d)?1:0)-((wk.a)?1:0)+joy.x));
 const mvx=Math.cos(ang)*fIn-Math.sin(ang)*sIn,mvy=Math.sin(ang)*fIn+Math.cos(ang)*sIn,ml=Math.hypot(mvx,mvy);
 if(ml>.05){const k=Math.min(1,ml),sp=2.4*dt*k,ux=mvx/ml,uy=mvy/ml,R=.22,ok=(x,y)=>free(x+R,y+R)&&free(x-R,y+R)&&free(x+R,y-R)&&free(x-R,y-R);
  if(ok(px+ux*sp,py))px+=ux*sp;if(ok(px,py+uy*sp))py+=uy*sp;pa=Math.atan2(uy,ux);moving=Math.min(1,moving+dt*6)}else moving=Math.max(0,moving-dt*6);
 if((wk[' ']||wk.Space)&&jz===0)vz=2.6;if(vz||jz>0){vz-=9*dt;jz=Math.max(0,jz+vz*dt);if(jz===0)vz=0}
 if(me){me.x=px;me.y=py;me.elev=jz*.55;me.bob=moving?Math.abs(Math.sin(t*9))*.02:0;me.vis=third}
 tickEnts(dt,t);render(t);seatUi();
}
function seatUi(){const near=Math.abs(px-9.5)<2.3&&py<5.4;seat.style.display=(near||pilot)?'block':'none';seat.textContent=pilot?'🧍 Alzati dal timone':'🧑‍✈️ Siedi al timone e pilota la nave'}
seat.addEventListener('click',()=>{pilot=!pilot;thr=0;if(pilot){px=9.5;py=3.7;ang=-Math.PI/2;toast('Al timone: ▲ avanti · ▼ indietro · ⟲⟳ vira. Guarda fuori dalle finestre!')}else{py=5.0}});
function start(i=0){ship=state.ships[i];if(!ship){toast('Nave non trovata');return}
 if(state.mode!=='system'){toast('Gli interni sono accessibili dalla vista di sistema');return}
 idx=i;ensureCrew();build();setupDevices();setupEnts();px=9.5;py=5.8;ang=-Math.PI/2;wk={};joy.x=joy.y=0;jz=0;vz=0;third=true;
 root.querySelector('#walkName').textContent='🚶 '+ship.name;
 on=true;t0=last=performance.now();document.body.classList.add('walk-on');try{close()}catch(e){}requestAnimationFrame(frame);
 toast('Cammina nella nave · trascina per girarti · tocca i pannelli per usarli')}
function stop(){pilot=false;thr=0;on=false;document.body.classList.remove('walk-on')}
window.__crewSprite=crewSprite;window.walkShip=start;window.walkStop=stop;window.__walk=()=>({on,px,py,ang,rects:rects.length,ents:ents.length,devs:devs.size,rectsList:rects.map(r=>({x:(r.x0+r.x1)/2,y:(r.y0+r.y1)/2,pd:r.pd,l:r.sprite?r.e.label:r.dv.label}))});
window.__walkSet=(x,y,a)=>{px=x;py=y;ang=a};
root.querySelector('#walkExit').addEventListener('click',()=>{stop();toast('🗺 Mappa 2D')});
const jy=root.querySelector('#walkJoy'),knob=jy.querySelector('i');let jid=null;
const jset=e=>{const b=jy.getBoundingClientRect(),cx=b.left+b.width/2,cyy=b.top+b.height/2;let dx=e.clientX-cx,dy=e.clientY-cyy;const m=Math.hypot(dx,dy),R=b.width/2-10;if(m>R){dx*=R/m;dy*=R/m}joy.x=dx/R;joy.y=dy/R;knob.style.transform='translate('+dx+'px,'+dy+'px)'};
jy.addEventListener('pointerdown',e=>{jid=e.pointerId;jy.setPointerCapture(e.pointerId);jset(e);e.preventDefault()});
jy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jset(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;knob.style.transform=''};jy.addEventListener('pointerup',jend);jy.addEventListener('pointercancel',jend);
root.querySelector('#walkBtns [data-a=jump]').addEventListener('click',()=>{if(jz===0&&!pilot)vz=2.6});
root.querySelector('#walkBtns [data-a=cam]').addEventListener('click',()=>{third=!third;toast(third?'Vista in terza persona':'Vista in prima persona')});
addEventListener('keydown',e=>{if(on){wk[e.key]=true;if(e.key==='Escape')stop()}});addEventListener('keyup',e=>{if(on)wk[e.key]=false});
// girare trascinando; tocco = usa
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ang,moved:0}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.moved=Math.max(drag.moved,Math.abs(d)+Math.abs(e.clientY-drag.y));ang=drag.a+d*.006});
addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.moved>8||!on)return;
 const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
 const hits=rects.filter(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1).sort((a,b)=>a.pd-b.pd);const r=hits[0];if(!r)return;
 if(r.pd>3.8+(third&&!pilot?cd:0)){toast('Avvicinati per usarlo');return}
 if(r.sprite){const en=r.e;if(en.kind==='crew'){crewMenu(idx)}else if(en.kind==='prop'){toast(en.msg)}else creatureDetailMenu(ship.uid,en.cr.id);return}
 try{r.dv.fn()}catch(err){console.error(err);toast('Dispositivo non disponibile')}});
})();
