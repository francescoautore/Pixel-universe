
/* ═══ v5.6 · Fortezza della solitudine: una cascina sopraelevata in un luogo mozzafiato di ogni pianeta.
   Sul globo è solo una piccola struttura, senza etichette. Toccandola entri in prima persona: due pareti di vetro,
   camino, divano con un gatto che fa le fusa, tempesta, nebbia, fulmini, ciclo giorno/notte, suoni sintetizzati. ═══ */
(function(){
 const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,mix=(c1,c2,t)=>[lerp(c1[0],c2[0],t),lerp(c1[1],c2[1],t),lerp(c1[2],c2[2],t)];
 const rgb=(c,a)=>a==null?'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')':'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
 const R=k=>rand(k);
 /* ───────── luogo sul pianeta ───────── */
 const siteCache=new Map();
 const SCORE={'Picchi':6,'Ghiacci':5,'Calotta polare':5,'Mesa':5,'Altopiano':4,'Spiaggia':4,'Pianura costiera':3,'Dune alte':3};
 function siteFor(si,pi){
  const key=si+':'+pi;if(siteCache.has(key))return siteCache.get(key);
  const p=systems[si]?.planets?.[pi];if(!p)return null;
  const T=window.__globeTerrain,seed=hash(si*7919+pi*104729+4243);
  const vec=(lat,lon)=>{const c=Math.cos(lat);return [c*Math.cos(lon),Math.sin(lat),c*Math.sin(lon)]};
  let best=null,bs=-1;
  if(T&&p.world!=='gas'){
   for(let k=0;k<150;k++){
    const lat=Math.asin(R(seed+k*3)*1.9-.95),lon=R(seed+k*3+1)*TAU-PI,v=vec(lat,lon),t=T(si,pi,v);
    if(!t||t.kind!==0)continue;
    let sc=(SCORE[t.name]||1)+Math.abs(Math.sin(lat))*1.6+R(seed+k*3+2)*.8;
    let coast=false;for(let j=0;j<6&&!coast;j++){const a=j*TAU/6,n=T(si,pi,vec(lat+Math.cos(a)*.035,lon+Math.sin(a)*.035/Math.max(.2,Math.cos(lat))));if(n&&n.kind===1)coast=true}
    if(coast)sc+=2.4;
    if(sc>bs){bs=sc;best={lat,lon,name:t.name,coast}}
   }
  }
  if(!best){const lat=.35+R(seed)*.4,lon=R(seed+1)*TAU-PI;best={lat,lon,name:p.world==='gas'?'Mare di nubi':'Faraglione',coast:true}}
  const st=window.__globeStyle?.(si,pi),abs=Math.abs(best.lat);
  const cold=/Ghiacci|Calotta/.test(best.name)||!!st?.v?.ice||(p.type!==3&&(abs>.95||(best.name==='Picchi'&&abs>.5)));
  const env={lavaCol:st?.v?.crack||'#ff6e28',type:p.type,world:p.world||'',cold,coast:best.coast||p.world==='ocean',gas:p.world==='gas',lava:p.type===3,desert:p.type===1&&!cold,forest:p.type===2,
   style:cold||R(seed+9)<.5?(R(seed+11)<.55?'wood':'brutal'):(R(seed+12)<.5?'wood':'brutal'),catCoat:Math.floor(R(seed+13)*4),seed,name:best.name,planet:p.name,sys:systems[si].name,
   sky2:(systems[si].planets.filter(q=>q!==p&&!q.gone)[0]||null)};
  const out={lat:best.lat,lon:best.lon,v:vec(best.lat,best.lon),env};
  siteCache.set(key,out);return out;
 }
 window.fortressSite=siteFor;
 /* ───────── struttura sul globo (nessuna etichetta) ───────── */
 let lastMark=null;
 const _marks=window.__surfaceMarks;
 window.__surfaceMarks=function(proj,c,t,F){
  if(_marks)try{_marks.apply(this,arguments)}catch(e){}
  try{
   lastMark=null;
   if(surfacePlanet===null||surfaceSystem==null)return;
   const S=siteFor(surfaceSystem,surfacePlanet);if(!S)return;
   const q=proj(S.v);if(q.c<.12)return;
   const d=.004,v2=[S.v[0]+d,S.v[1],S.v[2]+d],q2=proj(v2),ppr=Math.hypot(q2.x-q.x,q2.y-q.y)/(d*1.414);
   const s=clamp(ppr*.0016,F(3.2),F(30));
   c.save();c.translate(q.x,q.y);
   const night=.5+.5*Math.sin(performance.now()/9000);
   // palafitte
   c.fillStyle='#2a2420';c.fillRect(-s*.9,-s*.1,s*.14,s*.9);c.fillRect(s*.76,-s*.1,s*.14,s*.9);c.fillRect(-s*.1,-s*.1,s*.14,s*.9);
   // corpo e tetto
   c.fillStyle=S.env.style==='brutal'?'#7d7d78':'#7a5232';c.fillRect(-s,-s*.85,s*2,s*.8);
   c.fillStyle=S.env.style==='brutal'?'#5c5c58':'#4a2f1b';c.fillRect(-s*1.1,-s*1.0,s*2.2,s*.18);
   // vetrate calde
   c.fillStyle='rgba(255,200,120,'+(.65+.35*night).toFixed(2)+')';c.fillRect(-s*.1,-s*.75,s*1,s*.58);
   c.fillStyle='rgba(180,220,255,.5)';c.fillRect(s*.92,-s*.75,s*.06,s*.58);
   // camino e fumo
   c.fillStyle='#4b4642';c.fillRect(-s*.8,-s*1.35,s*.28,s*.4);
   for(let i=0;i<3;i++){const k=((t*.4+i/3)%1);c.fillStyle='rgba(210,210,215,'+(.45*(1-k)).toFixed(2)+')';c.beginPath();c.arc(-s*.66+k*s*.9,-s*1.4-k*s*1.4,s*(.12+k*.25),0,TAU);c.fill()}
   c.restore();
   lastMark={x:q.x,y:q.y-s*.4,r:Math.max(s*1.6,F(12)),si:surfaceSystem,pi:surfacePlanet};window.__fortressMark=lastMark;
  }catch(e){}
 };
 // tocco sulla struttura: intercetta prima del globo
 let downAt=null;
 const hitWrap=document.getElementById('surfaceMap');
 if(hitWrap){
  const host=hitWrap.parentNode||hitWrap;
  const pt=e=>{const r=hitWrap.getBoundingClientRect();return {x:(e.clientX-r.left)*hitWrap.width/r.width,y:(e.clientY-r.top)*hitWrap.height/r.height}};
  host.addEventListener('pointerdown',e=>{if(e.target!==hitWrap)return;downAt={id:e.pointerId,t:performance.now(),...pt(e)}},true);
  host.addEventListener('pointerup',e=>{
   if(e.target!==hitWrap||!downAt||downAt.id!==e.pointerId||!lastMark)return;
   const p=pt(e);if(performance.now()-downAt.t>450||Math.hypot(p.x-downAt.x,p.y-downAt.y)>12)return;
   if(Math.hypot(p.x-lastMark.x,p.y-lastMark.y)>lastMark.r)return;
   e.stopPropagation();
   try{hitWrap.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId,bubbles:true}))}catch(_){}
   const m=lastMark;downAt=null;setTimeout(()=>openFortress(m.si,m.pi),30);
  },true);
 }
 /* ───────── interfaccia ───────── */
 const css=document.createElement('style');css.textContent=`
#fortress{position:fixed;inset:0;z-index:60;display:none;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}
#fortress.on{display:block}
#fzcv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#fztop{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;pointer-events:none;font:12px monospace;color:#fff}
#fztitle{background:rgba(10,8,6,.55);border:1px solid #6a5238;border-radius:8px;padding:5px 9px;max-width:56%}
#fztitle small{display:block;opacity:.7;font-size:10px}
#fztop div{display:flex;gap:6px;pointer-events:auto;flex-wrap:wrap;justify-content:flex-end}
#fortress button{all:unset;cursor:pointer;color:#ffeedd;background:rgba(18,12,8,.65);border:2px solid #8a6a48;border-radius:10px;padding:6px 10px;font:12px monospace;text-align:center}
#fortress button::before,#fortress button::after{display:none!important}
#fzjoy{position:absolute;left:20px;bottom:26px;width:120px;height:120px;border-radius:50%;background:rgba(30,20,10,.3);border:2px solid rgba(255,210,160,.4)}
#fzjoy i{position:absolute;left:33px;top:33px;width:54px;height:54px;border-radius:50%;background:rgba(255,210,160,.45);border:2px solid #ffe4c4;pointer-events:none}
#fzpet{position:absolute;right:18px;bottom:40px;display:none;font-size:14px!important;padding:12px 14px!important}
#fzhint{position:absolute;left:50%;bottom:160px;transform:translateX(-50%);color:#ffe9cf;font:11px monospace;background:rgba(0,0,0,.45);padding:4px 8px;border-radius:6px;pointer-events:none;transition:opacity 1.2s;white-space:nowrap}
`;document.head.appendChild(css);
 const root=document.createElement('div');root.id='fortress';
 root.innerHTML='<canvas id="fzcv"></canvas><div id="fztop"><span id="fztitle"></span><div><button id="fzsound">🔊</button><button id="fztime">⏩ Tempo</button><button id="fzexit">← Esci</button></div></div><div id="fzjoy"><i></i></div><button id="fzpet">🐈 Accarezza</button><div id="fzhint">Trascina per guardarti intorno · joystick per camminare · tocca il gatto</div>';
 document.body.appendChild(root);
 const cv=root.querySelector('#fzcv'),cx2=cv.getContext('2d'),joyEl=root.querySelector('#fzjoy'),knob=joyEl.querySelector('i'),petBtn=root.querySelector('#fzpet'),hintEl=root.querySelector('#fzhint');
 let RW=320,RH=640,F=300,SC=1;
 // Alta risoluzione: la scena resta disegnata in coordinate RW×RH, ma la tela ha SC volte i pixel (fino ai pixel reali dello schermo, max 3×, max ~3 Mpx)
 function resize(){const k=Math.min(1,340/Math.max(1,innerWidth));RW=Math.max(200,Math.round(innerWidth*k));RH=Math.max(200,Math.round(innerHeight*k));const dev=innerWidth*(window.devicePixelRatio||1)/RW;SC=Math.max(1,Math.min(3,dev,Math.sqrt(3e6/(RW*RH))));cv.width=Math.round(RW*SC);cv.height=Math.round(RH*SC);F=(RW/2)/Math.tan(.66)}
 addEventListener('resize',()=>{if(S)resize()});
 /* ───────── stato della scena ───────── */
 let S=null,raf=0;
 const ROOM={x0:-3,x1:3,z0:-2.5,z1:2.5,h:2.8};
 function makeScene(site){
  const e=site.env,sd=e.seed;
  const wood=e.style==='wood';
  const P={
   wall:wood?[150,104,66]:[132,130,124],wall2:wood?[128,86,52]:[118,116,110],floor:wood?[122,80,48]:[96,96,94],floor2:wood?[108,70,40]:[88,88,86],
   ceil:wood?[110,74,44]:[120,118,112],beam:wood?[84,54,30]:[100,98,94],stone:wood?[110,104,98]:[92,92,90],stone2:wood?[92,86,80]:[80,80,78],
   sofa:[[150,62,52],[60,90,120],[96,110,70],[170,150,120]][sd%4],rug:[[150,110,70],[90,60,80],[60,80,90]][sd%3],frame:wood?[70,46,28]:[46,46,46]};
  const cats=[{a:[150,150,155],b:[95,95,100],belly:[220,220,222]},{a:[214,140,70],b:[170,96,44],belly:[240,220,190]},{a:[40,38,40],b:[24,22,24],belly:[60,58,60]},{a:[235,232,226],b:[200,170,140],belly:[250,248,244]}];
  const sc={site,env:e,P,cat:cats[e.catCoat],faces:[],t0:performance.now(),time:0,
   cam:{x:1.9,y:1.62,z:.5,yaw:-.62,pitch:-.08},vel:{x:0,z:0},
   day:R(sd+31)*.4+.62,dayRate:1/420,fast:false,
   weather:{storm:.85,target:.85,next:20,fog:0,fogT:0,wind:.7,gust:0,flash:0,bolt:null,boltT:0},
   drops:[],rain:[],flakes:[],fire:[],steam:[],shoot:null,
   petting:0,petStroke:0,catLook:0,catLookT:6,catBlink:0,purrBoost:0,
   stars:Array.from({length:180},(_,i)=>({az:R(sd+i*7)*TAU,el:Math.asin(R(sd+i*7+1))*.95+.02,m:R(sd+i*7+2)})),
   clouds:Array.from({length:26},(_,i)=>({az:R(sd+i*11)*TAU,el:.05+R(sd+i*11+1)*.42,w:.18+R(sd+i*11+2)*.35,h:.03+R(sd+i*11+3)*.06,d:R(sd+i*11+4)})),
   ridges:[0,1,2,3].map(L=>({amp:[.34,.22,.13,.07][L]*(e.cold||e.desert?1.25:1)*(e.gas?.15:1)*(e.desert&&L<2?.6:1),base:[-.01,-.015,-.03,-.06][L],seed:sd+L*97,dist:[1,.7,.45,.2][L]})),
   trees:e.forest||e.cold?Array.from({length:60},(_,i)=>({az:R(sd+i*13)*TAU,el:-.03-R(sd+i*13+1)*.12,h:.03+R(sd+i*13+2)*.05,ph:R(sd+i*13+3)*TAU})):[],
   coastAz:R(sd+77)*TAU};
  buildRoom(sc);
  for(let i=0;i<70;i++)sc.drops.push(newDrop(sc,i<35?'n':'e',true));
  return sc;
 }
 function newDrop(sc,wall,anywhere){return {wall,u:Math.random(),v:anywhere?Math.random():1.02,r:.006+Math.random()*.014,run:Math.random()<.35,sp:.02+Math.random()*.08,trail:0,life:3+Math.random()*12}}
 /* ── geometria: facce con colore, normale e tipo ── */
 function quad(sc,pts,col,kind,extra){const n=normalOf(pts);sc.faces.push({pts,col,kind:kind||'solid',n,...(extra||{})})}
 function normalOf(p){const a=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],b=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]];const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;return [n[0]/l,n[1]/l,n[2]/l]}
 function box(sc,x0,y0,z0,x1,y1,z1,col,kind,sides){
  const c=k=>Array.isArray(col[0])?col[k%col.length]:col,S=sides||'tbnsew';
  if(S.includes('t'))quad(sc,[[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]],c(0),kind);
  if(S.includes('b'))quad(sc,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],c(1),kind);
  if(S.includes('n'))quad(sc,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],c(2),kind);
  if(S.includes('s'))quad(sc,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],c(3),kind);
  if(S.includes('e'))quad(sc,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],c(4),kind);
  if(S.includes('w'))quad(sc,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],c(5),kind);
 }
 const dk=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
 function buildRoom(sc){
  const P=sc.P,{x0,x1,z0,z1,h}=ROOM,wood=sc.env.style==='wood';
  // pavimento a listoni (normale verso l'alto: ordine antiorario visto dall'alto)
  const strips=8;for(let i=0;i<strips;i++){const a=x0+(x1-x0)*i/strips,b=x0+(x1-x0)*(i+1)/strips;quad(sc,[[a,0,z0],[a,0,z1],[b,0,z1],[b,0,z0]],i%2?P.floor:P.floor2,'floor')}
  quad(sc,[[-1.5,.012,-.2],[-1.5,.012,1.7],[1.6,.012,1.7],[1.6,.012,-.2]],P.rug,'rug');
  // soffitto e travi
  quad(sc,[[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]],P.ceil,'ceil');
  for(const bz of [-1.4,0,1.4])box(sc,x0,h-.22,bz-.11,x1,h,bz+.11,[P.beam,P.beam,dk(P.beam,.9),dk(P.beam,.8),P.beam,P.beam],'solid','bnsew');
  // parete ovest (camino) e sud (porta, libreria): fasce a doghe o cassero
  const bands=7;
  for(let i=0;i<bands;i++){const ya=h*i/bands,yb=h*(i+1)/bands;
   quad(sc,[[x0,ya,z1],[x0,ya,z0],[x0,yb,z0],[x0,yb,z1]],i%2?P.wall:P.wall2,'wall');   // ovest, normale +x
   quad(sc,[[x0,ya,z0],[x1,ya,z0],[x1,yb,z0],[x0,yb,z0]],i%2?P.wall2:P.wall,'wall');   // sud, normale +z
  }
  // porta
  quad(sc,[[1.3,0,z0+.02],[2.3,0,z0+.02],[2.3,2.1,z0+.02],[1.3,2.1,z0+.02]],wood?[92,58,32]:[70,70,68],'solid',{bias:.04});
  quad(sc,[[1.42,1.0,z0+.03],[1.48,1.0,z0+.03],[1.48,1.12,z0+.03],[1.42,1.12,z0+.03]],[200,170,90],'solid',{bias:.08});
  // libreria con libri
  box(sc,-2.2,0,z0,-0.6,2.1,z0+.38,[P.frame,P.frame,dk(P.frame,.7),P.frame,P.frame,P.frame],'solid','tnew');
  const bookCols=[[150,40,40],[40,80,130],[200,170,80],[60,110,70],[120,70,130],[210,200,180],[90,60,40]];
  for(let sh=0;sh<4;sh++){const y=.12+sh*.5;box(sc,-2.18,y-.03,z0,-0.62,y,z0+.36,P.frame,'solid','tn');let x=-2.15;let k=sh*5;
   while(x<-.7){const w=.04+R(sc.env.seed+k*3)*.05,hh=.28+R(sc.env.seed+k*3+1)*.14;quad(sc,[[x,y,z0+.34],[x+w,y,z0+.34],[x+w,y+hh,z0+.34],[x,y+hh,z0+.34]],bookCols[k%bookCols.length],'solid',{bias:.03});x+=w+.006;k++}}
  // camino: base, petto e canna fumaria
  box(sc,x0,0,-.95,x0+.65,.18,.95,[P.stone,P.stone2],'solid','tnse');
  box(sc,x0,.18,-.8,x0+.55,1.15,.8,[P.stone,P.stone,P.stone2,P.stone2,P.stone,P.stone],'solid','tnse');
  box(sc,x0,1.15,-.6,x0+.42,h,.6,[P.stone2,P.stone,P.stone2,P.stone2,dk(P.stone,.95),P.stone],'solid','nse');
  box(sc,x0+.42,1.12,-.85,x0+.62,1.2,.85,wood?[96,62,36]:[70,70,70],'solid','tbnse'); // mensola
  quad(sc,[[x0+.551,.25,.5],[x0+.551,.25,-.5],[x0+.551,.95,-.5],[x0+.551,.95,.5]],[18,12,10],'firebox',{bias:.1});
  // legna accatastata
  for(let i=0;i<5;i++)box(sc,x0+.05,.0+i*.13,1.05+(i%2)*.04,x0+.5,.12+i*.13,1.38,[[120,84,52],[96,64,38]],'solid','tnse');
  // divano rivolto alle vetrate (nord)
  const so=P.sofa,so2=dk(so,.82);
  box(sc,-1.25,0,-.75,1.15,.42,.1,[so,so2,so2,so2,so2,so2],'solid','tnsew');
  box(sc,-1.25,.42,-.75,1.15,.95,-.48,[so,so2,so,so2,so2,so2],'solid','tnsew');
  box(sc,-1.45,0,-.75,-1.25,.68,.15,[so,so2],'solid','tnsew');box(sc,1.15,0,-.75,1.35,.68,.15,[so,so2],'solid','tnsew');
  for(const [a,b] of [[-1.2,-.05],[0,1.1]])box(sc,a,.42,-.46,b,.52,.06,dk(so,1.08),'solid','tnew');
  box(sc,-1.42,.68,-.6,-1.28,.73,.05,[[200,180,140],[170,150,110]],'solid','tnew'); // coperta
  // tavolino e tazza
  box(sc,-.6,.34,.55,.6,.42,1.15,wood?[[110,72,42],[90,58,32]]:[[60,60,58],[48,48,46]],'solid','tnsew');
  for(const [lx,lz] of [[-.55,.6],[.5,.6],[-.55,1.05],[.5,1.05]])box(sc,lx,0,lz,lx+.05,.34,lz+.05,[60,44,30],'solid','nsew');
  box(sc,.15,.42,.8,.25,.52,.9,[[235,232,226],[200,198,190]],'solid','tnsew');
  quad(sc,[[.16,.521,.81],[.16,.521,.89],[.24,.521,.89],[.24,.521,.81]],[70,40,24],'solid',{bias:.05});
  box(sc,-.35,.42,.7,-.05,.47,.95,[[160,40,40],[120,30,30]],'solid','tnsew'); // libro aperto
  // lampada a stelo
  box(sc,2.45,0,-2.15,2.6,.04,-2.0,[40,40,40],'solid','tnsew');box(sc,2.51,.04,-2.09,2.54,1.5,-2.06,[50,50,50],'solid','nsew');
  box(sc,2.33,1.5,-2.27,2.72,1.78,-1.88,[[240,214,160],[255,236,190]],'lamp','nsew');
  // pianta
  box(sc,-2.75,0,2.0,-2.35,.4,2.35,[[150,90,60],[120,70,45]],'solid','tnsew');
  for(let i=0;i<6;i++){const a=i*TAU/6,lx=-2.55+Math.cos(a)*.18,lz=2.17+Math.sin(a)*.18;quad(sc,[[-2.55,.4,2.17],[lx,1.05+R(i)*.3,lz],[lx+Math.cos(a+1.4)*.08,.9,lz+Math.sin(a+1.4)*.08]],[60+i*6,120+i*5,60],'leaf')}
  // vetrate: telaio (montanti) e lastre. Nord z=z1, est x=x1
  const fr=P.frame;
  for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4;box(sc,x-.05,0,z1-.05,x+.05,h,z1+.05,fr,'solid','nsew')}
  for(let i=0;i<=4;i++){const z=z0+(z1-z0)*i/4;box(sc,x1-.05,0,z-.05,x1+.05,h,z+.05,fr,'solid','nsew')}
  box(sc,x0,0,z1-.06,x1,.08,z1+.06,fr,'solid','tns');box(sc,x0,h-.08,z1-.06,x1,h,z1+.06,fr,'solid','bns');
  box(sc,x1-.06,0,z0,x1+.06,.08,z1,fr,'solid','tew');box(sc,x1-.06,h-.08,z0,x1+.06,h,z1,fr,'solid','bew');
  quad(sc,[[x1,0,z1],[x0,0,z1],[x0,h,z1],[x1,h,z1]],[170,200,215],'glass',{wall:'n'});
  quad(sc,[[x1,0,z0],[x1,0,z1],[x1,h,z1],[x1,h,z0]],[170,200,215],'glass',{wall:'e'});
  // palafitte esterne e terrazzino (visibili guardando in basso)
  for(const [px,pz] of [[x1+.3,z1+.3],[x0+.3,z1+.3],[x1+.3,z0+.3]])box(sc,px-.12,-3,pz-.12,px+.12,-.02,pz+.12,[[70,60,52],[56,48,42]],'outside','nsew');
  box(sc,x0,-.25,z1+.05,x1+.5,-.02,z1+.7,wood?[[110,76,46],[80,54,32]]:[[110,108,104],[90,88,84]],'outside','tnew');
  box(sc,x1+.05,-.25,z0,x1+.7,-.02,z1+.7,wood?[[110,76,46],[80,54,32]]:[[110,108,104],[90,88,84]],'outside','tns');
 }
 /* ───────── proiezione ───────── */
 function toCam(c,p){
  const dx=p[0]-c.x,dy=p[1]-c.y,dz=p[2]-c.z,cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
  const xr=dx*cy-dz*sy,zr=dx*sy+dz*cy;return [xr,dy*cp-zr*sp,dy*sp+zr*cp];
 }
 const NEAR=.06;
 function clipNear(poly){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}return out}
 const scr=q=>[RW/2+q[0]/q[2]*F,RH/2-q[1]/q[2]*F];
 function project(c,p){const q=toCam(c,p);if(q[2]<NEAR)return null;const s=scr(q);return {x:s[0],y:s[1],z:q[2]}}
 /* ───────── cielo, luce, meteo ───────── */
 function sunState(sc){
  const ph=sc.day%1,el=Math.sin((ph-.25)*TAU)*1.0,az=PI/2-(ph-.25)*TAU; // alba a est, mezzogiorno a nord, tramonto a ovest
  const dayL=clamp((el+.12)/.5,0,1),dusk=clamp(1-Math.abs(el)/.28,0,1);
  return {el,az,dayL,dusk,mel:-el,maz:az+PI};
 }
 function skyColors(sc,sun){
  const w=sc.weather,st=w.storm;
  let top=mix([6,9,22],[60,110,190],sun.dayL),hor=mix([16,22,44],[170,200,228],sun.dayL);
  top=mix(top,[50,46,90],sun.dusk*.6);hor=mix(hor,[240,140,90],sun.dusk*.75);
  const grey=mix([20,22,28],[110,116,124],sun.dayL);
  top=mix(top,grey,st*.75);hor=mix(hor,dk(grey,1.1),st*.7);
  if(sc.env.lava){hor=mix(hor,[150,60,30],.35);}
  if(sc.env.gas){top=mix(top,[70,40,110],.4);hor=mix(hor,[240,170,120],.35)}
  if(w.flash>0){top=mix(top,[230,235,255],w.flash*.8);hor=mix(hor,[240,240,255],w.flash*.8)}
  return {top,hor};
 }
 function stepWeather(sc,dt){
  const w=sc.weather;
  w.next-=dt;
  if(w.next<=0){
   const r=Math.random();
   w.target=r<.45?.75+Math.random()*.25:r<.75?.35+Math.random()*.3:.05+Math.random()*.2;
   w.fogT=Math.random()<.35?.4+Math.random()*.5:0;
   w.next=40+Math.random()*70;
  }
  w.storm+=(w.target-w.storm)*Math.min(1,dt*.05);
  w.fog+=(w.fogT-w.fog)*Math.min(1,dt*.04);
  w.gust=Math.max(0,w.gust-dt*.4);if(Math.random()<dt*.25)w.gust=Math.random()*(.4+w.storm*.6);
  w.wind=.3+w.storm*.55+w.gust*.5+Math.sin(sc.time*.37)*.08;
  w.flash=Math.max(0,w.flash-dt*2.6);
  if(w.storm>.55&&Math.random()<dt*(w.storm-.5)*.22){lightning(sc)}
  if(w.bolt){w.boltT-=dt;if(w.boltT<=0)w.bolt=null}
 }
 function lightning(sc){
  const w=sc.weather,az=sc.cam.yaw+(Math.random()-.5)*1.6,near=Math.random();
  const seg=[];let x=0,y=0;for(let i=0;i<14;i++){x+=(Math.random()-.5)*.025;y+=.012+Math.random()*.012;seg.push([x,y]);if(Math.random()<.18)seg.push(null)}
  w.bolt={az,top:.38+Math.random()*.1,seg,near};w.boltT=.22;w.flash=Math.max(w.flash,.55+near*.45);
  Snd.thunder(1.2+(1-near)*3.5,.5+near*.5);
 }
 /* ───────── esterno (sfondo) ───────── */
 function ridgeH(r,az){let h=0,f=1,a=1,n=0;for(let o=0;o<5;o++){const v=1-Math.abs(Math.sin(az*f*2.5+r.seed*.31+o*1.7)*.7+Math.sin(az*f*5.3+r.seed*.17+o)*.3);h+=v*v*a;n+=a;f*=2.07;a*=.48}return r.base+r.amp*(h/n)*1.5}
 function drawExterior(c,sc,sun){
  const cam=sc.cam,{top,hor}=skyColors(sc,sun),w=sc.weather;
  const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  // proiezione di una direzione (azimut da nord verso est, elevazione)
  const P=(az,el)=>{const ce=Math.cos(el),vx=Math.sin(az)*ce,vy=Math.sin(el),vz=Math.cos(az)*ce,xr=vx*cy-vz*sy,zr=vx*sy+vz*cy,yr=vy*cp-zr*sp,z2=vy*sp+zr*cp;if(z2<.12)return null;return [RW/2+xr/z2*F,RH/2-yr/z2*F]};
  const span=a=>{let d=a-cam.yaw;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<1.5};
  // cielo
  const h0=P(cam.yaw,0),yH=h0?h0[1]:(cam.pitch>0?RH*2:-RH),t1=P(cam.yaw,1.2),yTop=t1?t1[1]:-RH;
  const g=c.createLinearGradient(0,Math.min(yTop,yH-1),0,yH);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(hor));c.fillStyle=g;c.fillRect(0,0,RW,RH);
  const night=1-sun.dayL,clear=1-w.storm*.85;
  if(night>.05){
   for(const st of sc.stars){if(!span(st.az))continue;const q=P(st.az,st.el);if(!q)continue;const a=night*clear*(.35+.65*st.m)*(.6+.4*Math.sin(sc.time*2+st.m*40));if(a<.05)continue;c.fillStyle=rgb([235,238,255],a.toFixed(2));c.fillRect(q[0],q[1],st.m>.9?2:1,st.m>.9?2:1)}
   if(sc.env.cold&&clear>.25){
    c.save();c.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){
     for(let i=-36;i<=36;i++){const az=cam.yaw+i*.04,wv=Math.sin(az*3+sc.time*.15+k)*.06+Math.sin(az*7-sc.time*.3)*.03,qb=P(az,.22+k*.06+wv),qt=P(az,.42+k*.09+wv*1.4);if(!qb||!qt)continue;
      const gg=c.createLinearGradient(0,qt[1],0,qb[1]);const a=night*clear*(.16+.12*Math.sin(az*5+sc.time*.6+k))*(k===1?.7:1);gg.addColorStop(0,'rgba(120,80,220,0)');gg.addColorStop(.6,'rgba('+(k===2?'200,90,200':'80,255,160')+','+Math.max(0,a).toFixed(3)+')');gg.addColorStop(1,'rgba(80,255,160,0)');c.fillStyle=gg;c.fillRect(qt[0],qt[1],Math.max(2,F*.045),qb[1]-qt[1])}
    }
    c.restore();
   }
   if(!sc.shoot&&clear>.4&&Math.random()<.004)sc.shoot={az:cam.yaw+(Math.random()-.5),el:.5+Math.random()*.3,t:0};
   if(sc.shoot){const s=sc.shoot;s.t+=1/60;const q1=P(s.az-s.t*.5,s.el-s.t*.35),q2=P(s.az-s.t*.5+.08,s.el-s.t*.35+.05);if(q1&&q2){c.strokeStyle='rgba(255,250,230,'+Math.max(0,night*(1-s.t)).toFixed(2)+')';c.lineWidth=1;c.beginPath();c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);c.stroke()}if(s.t>1)sc.shoot=null}
  }
  // pianeta fratello nel cielo
  if(sc.env.sky2&&span(.35)){const q=P(.35,.32);if(q){const r=F*.09;c.save();c.globalAlpha=clamp(.85*(1-w.storm*.75),0,1);c.fillStyle='#c9b89a';c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill();c.fillStyle='rgba(120,90,60,.5)';for(let k=-2;k<=2;k++)c.fillRect(q[0]-r*Math.sqrt(1-Math.min(1,(k*.3)**2)),q[1]+k*r*.3,2*r*Math.sqrt(1-Math.min(1,(k*.3)**2)),r*.08);c.fillStyle=rgb(top,.6);c.beginPath();c.arc(q[0]+r*.35,q[1]-r*.1,r*.95,0,TAU);c.fill();c.restore()}}
  // sole e luna
  for(const [az,el,col,rad,glow] of [[sun.az,sun.el,[255,240,210],.045,1],[sun.maz,sun.mel,[220,228,240],.03,.35]]){
   if(el<-.1||!span(az))continue;const q=P(az,el);if(!q)continue;const r=F*rad,vis=1-w.storm*.85;
   const gl=c.createRadialGradient(q[0],q[1],0,q[0],q[1],r*8);gl.addColorStop(0,rgb(col,(.6*glow*vis).toFixed(2)));gl.addColorStop(1,rgb(col,0));c.fillStyle=gl;c.fillRect(q[0]-r*8,q[1]-r*8,r*16,r*16);
   c.fillStyle=rgb(col,vis.toFixed(2));c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill();
  }
  // nubi in corsa col vento
  const cl=mix(mix([30,32,40],[200,205,215],sun.dayL),[240,150,110],sun.dusk*.45),cd=mix([12,12,18],[90,94,104],sun.dayL);
  for(const k of sc.clouds){
   k.az+=w.wind*.0016*(1.2-k.el);if(!span(k.az))continue;const q=P(k.az,k.el);if(!q)continue;const wd=Math.tan(k.w)*F*.7,hd=k.h*F*1.6;
   c.fillStyle=rgb(mix(cl,cd,w.storm*.8),((.25+w.storm*.6)*(.6+k.d*.4)).toFixed(2));
   for(let i=0;i<5;i++){c.beginPath();c.ellipse(q[0]+(i-2)*wd*.25,q[1]+Math.sin(i*1.7)*hd*.25,wd*.32,hd*(.6+.25*Math.sin(i)),0,0,TAU);c.fill()}
  }
  // fulmine
  if(w.bolt&&span(w.bolt.az)){const b=w.bolt,q0=P(b.az,b.top);if(q0){c.strokeStyle='rgba(240,245,255,.95)';c.lineWidth=b.near>.6?2:1;c.beginPath();let px=q0[0],py=q0[1];c.moveTo(px,py);
   for(const s of b.seg){if(!s){c.moveTo(px,py);continue}const q=P(b.az+s[0]*3,b.top-s[1]*1.4);if(!q)continue;c.lineTo(q[0],q[1]);px=q[0];py=q[1]}c.stroke()}}
  const fogC=mix(hor,[180,184,190],w.fog*.6);
  const landBase=sc.env.cold?[230,236,244]:sc.env.desert?[196,140,90]:sc.env.lava?[44,36,36]:sc.env.forest?[52,84,56]:sc.env.gas?[230,190,160]:[96,100,92];
  // mare sotto l'orizzonte
  if(sc.env.coast||sc.env.world==='ocean'||sc.env.gas){
   const sea=sc.env.gas?mix([150,110,120],fogC,.3):mix(mix([8,16,30],[40,90,130],sun.dayL),fogC,.25+w.fog*.4);
   c.fillStyle=rgb(sea);c.fillRect(0,Math.max(0,yH),RW,RH);
   c.fillStyle=rgb(mix(sea,[230,240,250],.35),.5);
   for(let i=0;i<70;i++){const el=-.01-Math.pow(R(i*5),2)*.6,az=cam.yaw+(R(i*5+1)-.5)*2.6+Math.sin(sc.time*.8+i)*.01,q=P(az,el);if(!q)continue;c.fillRect(q[0],q[1],2+R(i)*6,1)}
   if(sun.el>-.05&&span(sun.az)){c.fillStyle=rgb([255,220,170],(.35*(1-w.storm*.8)).toFixed(2));for(let i=0;i<24;i++){const q=P(sun.az,-.01-i*.02);if(q)c.fillRect(q[0]-(3+i*.6)+Math.sin(sc.time*3+i)*3,q[1],6+i*1.2,1)}}
  }
  // catene montuose, dalla più lontana
  const ridgePath=(r,L,fn)=>{const pts=[];for(let a=-1.55;a<=1.55;a+=.025){const az=cam.yaw+a;let h=ridgeH(r,az);if(fn)h=fn(az,h);const q=P(az,h);if(q)pts.push(q)}return pts};
  sc.ridges.forEach((r,L)=>{
   if(sc.env.gas)return;
   const far=r.dist,col=mix(dk(landBase,.22+.7*sun.dayL+(sc.env.cold?.06:0)+w.flash*.5),fogC,clamp(far*.42+w.storm*.12+w.fog*.6*(far+.3),0,.92));
   const coastCut=(az,h)=>(sc.env.coast&&L>=1&&L<3&&Math.cos(az-sc.coastAz)>.25)?-.03-L*.015:h;
   const pts=ridgePath(r,L,coastCut);if(pts.length<2)return;
   c.fillStyle=rgb(col);c.beginPath();c.moveTo(pts[0][0],RH+4);for(const q of pts)c.lineTo(q[0],q[1]);c.lineTo(pts[pts.length-1][0],RH+4);c.closePath();c.fill();
   if(sc.env.cold&&L<3){c.strokeStyle=rgb(mix([255,255,255],fogC,far*.5),.75);c.lineWidth=1;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
   if(sc.env.lava&&L===2){const lv=ridgePath(r,L,(az,h)=>coastCut(az,h)-.012-Math.abs(Math.sin(az*9))*.035);c.strokeStyle=sc.env.lavaCol;c.globalAlpha=.7;c.lineWidth=1.5;c.beginPath();lv.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.globalAlpha=1}
  });
  if(sc.env.gas){for(let i=0;i<9;i++){const q=P(cam.yaw,-.02-i*.06);if(!q)continue;c.fillStyle=rgb(mix([210,160,140],fogC,.2+i*.05),.55);c.fillRect(0,q[1]+Math.sin(sc.time*.3+i)*2,RW,RH)}}
  // alberi piegati dal vento
  if(sc.trees.length){const tc=mix(sc.env.cold?[30,50,44]:[24,50,30],fogC,.15+w.fog*.5);
   for(const t of sc.trees){if(!span(t.az))continue;const q=P(t.az,t.el),qt=P(t.az,t.el+t.h);if(!q||!qt)continue;const hh=q[1]-qt[1],lean=(w.wind*.25+Math.sin(sc.time*2.4+t.ph)*.06*w.wind)*hh;
    c.fillStyle=rgb(tc);c.beginPath();c.moveTo(q[0]-hh*.22,q[1]);c.lineTo(q[0]+lean,qt[1]);c.lineTo(q[0]+hh*.22,q[1]);c.fill();if(sc.env.cold){c.fillStyle=rgb([235,240,248],.6);c.fillRect(q[0]+lean*.6-1,q[1]-hh*.7,2,1)}}}
  // nebbia
  if(w.fog>.02){const q=P(cam.yaw,.25),fy=q?q[1]:0;const fg=c.createLinearGradient(0,fy,0,RH);fg.addColorStop(0,rgb(fogC,0));fg.addColorStop(.4,rgb(fogC,(w.fog*.75).toFixed(2)));fg.addColorStop(1,rgb(fogC,(w.fog*.6).toFixed(2)));c.fillStyle=fg;c.fillRect(0,0,RW,RH)}
  // pioggia (e nevischio nei luoghi freddi), inclinata dal vento
  const n=Math.round(40+w.storm*260);
  while(sc.rain.length<n)sc.rain.push({x:Math.random()*RW,y:Math.random()*RH,l:4+Math.random()*9,s:.7+Math.random()*.6,snow:sc.env.cold&&Math.random()<.45});
  sc.rain.length=Math.min(sc.rain.length,n);
  const slant=w.wind*.9;
  c.strokeStyle=rgb(mix([150,160,175],[230,235,245],sun.dayL),(.25+w.storm*.3).toFixed(2));c.lineWidth=1;c.beginPath();
  for(const d of sc.rain){if(d.snow)continue;d.y+=d.s*9;d.x+=slant*d.s*7;if(d.y>RH){d.y=-10;d.x=Math.random()*RW*1.4-RW*.4}if(d.x>RW+10)d.x-=RW+20;c.moveTo(d.x,d.y);c.lineTo(d.x-slant*d.l,d.y-d.l)}
  c.stroke();
  c.fillStyle='rgba(240,244,250,.8)';for(const d of sc.rain){if(!d.snow)continue;d.y+=d.s*2.2;d.x+=slant*d.s*4+Math.sin(sc.time*3+d.l)*.6;if(d.y>RH){d.y=-4;d.x=Math.random()*RW}if(d.x>RW+4)d.x-=RW+8;c.fillRect(d.x,d.y,d.l>9?2:1,d.l>9?2:1)}
  if(w.flash>0){c.fillStyle='rgba(230,235,255,'+(w.flash*.35).toFixed(2)+')';c.fillRect(0,0,RW,RH)}
 }
 /* ───────── interno ───────── */
 function lightAt(sc,sun,f,cen){
  const w=sc.weather,dayL=sun.dayL*(1-w.storm*.55),flick=.82+.18*Math.sin(sc.time*13.1)*Math.sin(sc.time*7.7+1)+.05*Math.sin(sc.time*31);
  const fx=-2.35,fy=.6,fz=0,dx=fx-cen[0],dy=fy-cen[1],dz=fz-cen[2],d2=dx*dx+dy*dy+dz*dz,dl=Math.sqrt(d2)||1;
  const facing=clamp((f.n[0]*dx+f.n[1]*dy+f.n[2]*dz)/dl,0,1);
  const fire=flick*1.6/(1+d2*.35)*(.25+.75*facing);
  const lx=2.52,ly=1.62,lz=-2.08,ex=lx-cen[0],ey=ly-cen[1],ez=lz-cen[2],e2=ex*ex+ey*ey+ez*ez,el=Math.sqrt(e2)||1;
  const lamp=.7/(1+e2*.4)*(.3+.7*clamp((f.n[0]*ex+f.n[1]*ey+f.n[2]*ez)/el,0,1));
  const win=dayL*(.35+.4*clamp(-f.n[2]*.7-f.n[0]*.5+.3,0,1))+.05;
  const sky=mix([70,80,110],[230,235,245],sun.dayL);
  const r=win*sky[0]/255+fire*1.0+lamp*1.0+w.flash*.9,g=win*sky[1]/255+fire*.62+lamp*.82+w.flash*.9,b=win*sky[2]/255+fire*.32+lamp*.55+w.flash*1.0;
  return [r+.05,g+.05,b+.07];
 }
 function drawInterior(c,sc,sun){
  const cam=sc.cam,list=[];
  for(const f of sc.faces){
   // eliminazione delle facce posteriori (tranne vetro, foglie)
   const cen=[0,0,0];for(const p of f.pts){cen[0]+=p[0];cen[1]+=p[1];cen[2]+=p[2]}cen[0]/=f.pts.length;cen[1]/=f.pts.length;cen[2]/=f.pts.length;
   if(f.kind!=='glass'&&f.kind!=='leaf'){const v=[cam.x-cen[0],cam.y-cen[1],cam.z-cen[2]];if(v[0]*f.n[0]+v[1]*f.n[1]+v[2]*f.n[2]<=0)continue}
   const cp=clipNear(f.pts.map(p=>toCam(cam,p)));if(cp.length<3)continue;
   let depth=0;for(const q of cp)depth+=Math.hypot(q[0],q[1],q[2]);depth/=cp.length;
   depth-=f.bias||0;
   const layer=f.kind==='outside'?0:(f.kind==='floor'||f.kind==='wall'||f.kind==='ceil'||f.kind==='glass')?1:f.kind==='rug'?1.5:2;
   list.push({f,cp,depth,cen,layer});
  }
  list.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);
  for(const it of list){
   const f=it.f,pts=it.cp.map(scr);
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();
   if(f.kind==='glass'){drawGlass(c,sc,sun,f,pts);continue}
   if(f.kind==='lamp'){c.fillStyle=rgb([255,226,170]);c.fill();continue}
   if(f.kind==='firebox'){c.fillStyle='#120a06';c.fill();drawFire(c,sc);continue}
   let L=lightAt(sc,sun,f,it.cen);
   if(f.kind==='outside'){const d=sun.dayL*(1-sc.weather.storm*.5);L=[.15+d*.7+sc.weather.flash,.15+d*.7+sc.weather.flash,.18+d*.75+sc.weather.flash]}
   const col=[f.col[0]*Math.min(1.35,L[0]),f.col[1]*Math.min(1.35,L[1]),f.col[2]*Math.min(1.35,L[2])];
   c.fillStyle=rgb(col);c.fill();
   if(f.kind==='floor'||f.kind==='wall'){c.strokeStyle=rgb(dk(col,.82),.6);c.lineWidth=1;c.stroke()}
   if(f.kind==='rug'){c.strokeStyle=rgb(dk(col,1.25),.5);c.lineWidth=2;c.stroke()}
   if(f.isCatSeat){}
  }
  drawCat(c,sc,sun);
  drawSteam(c,sc);
 }
 function drawGlass(c,sc,sun,f,pts){
  // lastra: leggera tinta, riflesso, gocce che scendono
  c.save();c.clip();
  c.fillStyle=rgb([150,180,200],.05+sc.weather.storm*.04);c.fillRect(0,0,RW,RH);
  const xs=pts.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs);
  const rg=c.createLinearGradient(x0,0,x1,RH);rg.addColorStop(.2,'rgba(255,255,255,0)');rg.addColorStop(.32,'rgba(255,255,255,'+(.05+(1-sun.dayL)*.04).toFixed(3)+')');rg.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(0,0,RW,RH);
  // riflesso caldo del camino sul vetro di notte
  if(sun.dayL<.5){const pf=project(sc.cam,f.wall==='n'?[-2.4,.6,2.5]:[3,.6,0]);if(pf){const gl=c.createRadialGradient(pf.x,pf.y,0,pf.x,pf.y,F*.5/pf.z);gl.addColorStop(0,'rgba(255,150,70,'+((.5-sun.dayL)*.16).toFixed(3)+')');gl.addColorStop(1,'rgba(255,150,70,0)');c.fillStyle=gl;c.fillRect(0,0,RW,RH)}}
  const {x0:X0,x1:X1,z0:Z0,z1:Z1,h}=ROOM;
  for(const d of sc.drops){
   if(d.wall!==f.wall)continue;
   const wp=f.wall==='n'?[X0+(X1-X0)*d.u,h*d.v,Z1-.005]:[X1-.005,h*d.v,Z0+(Z1-Z0)*d.u];
   const q=project(sc.cam,wp);if(!q)continue;
   const r=Math.max(.6,d.r*F/q.z);
   if(d.trail>0){const qt=project(sc.cam,f.wall==='n'?[wp[0],wp[1]+d.trail*h,wp[2]]:[wp[0],wp[1]+d.trail*h,wp[2]]);if(qt){c.strokeStyle='rgba(200,220,235,.18)';c.lineWidth=Math.max(.5,r*.6);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(qt.x,qt.y);c.stroke()}}
   c.fillStyle='rgba(20,30,40,.35)';c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill();
   c.fillStyle='rgba(230,240,250,.55)';c.fillRect(q.x-r*.35,q.y-r*.45,Math.max(.6,r*.4),Math.max(.6,r*.4));
  }
  c.restore();
 }
 function stepDrops(sc,dt){
  const w=sc.weather;
  for(let i=0;i<sc.drops.length;i++){const d=sc.drops[i];
   d.life-=dt;
   if(d.run){const sp=d.sp*(1+w.wind*.4);d.v-=sp*dt;d.trail=Math.min(.18,d.trail+sp*dt*.6);d.u+=(Math.sin(sc.time*3+i)*.0008);if(Math.random()<dt*.4)d.run=false}
   else{d.trail=Math.max(0,d.trail-dt*.05);if(d.r>.012&&Math.random()<dt*(.2+w.storm*.8))d.run=true}
   if(d.v<-.02||d.life<=0){sc.drops[i]=newDrop(sc,d.wall,true);sc.drops[i].r*=.5+w.storm}
  }
  if(Math.random()<dt*w.storm*6){const k=Math.floor(Math.random()*sc.drops.length);sc.drops[k]=newDrop(sc,Math.random()<.5?'n':'e',true)}
 }
 function drawFire(c,sc){
  const q=project(sc.cam,[-2.45,.3,0]);if(!q)return;
  const s=F/q.z,t=sc.time;
  // braci
  c.fillStyle='rgba(120,30,10,1)';c.fillRect(q.x-.45*s,q.y-.02*s,.9*s,.05*s);
  for(let i=0;i<8;i++){c.fillStyle='rgba(255,'+(90+((i*37+((t*8)|0))%80))+',30,.9)';c.fillRect(q.x+(-.4+i*.11)*s,q.y-.03*s,.06*s,.03*s)}
  // tronchi
  c.fillStyle='#3a2416';c.save();c.translate(q.x,q.y-.05*s);c.rotate(-.12);c.fillRect(-.38*s,-.05*s,.76*s,.1*s);c.rotate(.26);c.fillRect(-.36*s,-.12*s,.72*s,.09*s);c.restore();
  c.save();c.globalCompositeOperation='lighter';
  if(sc.fire.length<70)for(let k=0;k<4;k++)sc.fire.push({x:(Math.random()-.5)*.7,y:0,vy:.25+Math.random()*.35,life:0,max:.5+Math.random()*.6,w:.05+Math.random()*.08});
  for(let i=sc.fire.length-1;i>=0;i--){const p=sc.fire[i];p.life+=1/60;p.y+=p.vy/60;p.x*=.985;p.x+=Math.sin(t*9+i)*.002;if(p.life>p.max){sc.fire.splice(i,1);continue}
   const k=p.life/p.max,col=k<.3?[255,240,170]:k<.6?[255,160,60]:[220,70,30],a=(1-k)*.55;
   c.fillStyle=rgb(col,a.toFixed(2));c.beginPath();c.ellipse(q.x+p.x*s,q.y-(p.y+.05)*s,p.w*s*(1-k*.5),p.w*s*(1.8-k),0,0,TAU);c.fill()}
  const gl=c.createRadialGradient(q.x,q.y-.2*s,0,q.x,q.y-.2*s,.9*s);gl.addColorStop(0,'rgba(255,150,60,.35)');gl.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=gl;c.fillRect(q.x-s,q.y-1.1*s,2*s,1.6*s);
  // scintille
  for(let i=0;i<5;i++){const k=((t*.7+i*.21)%1),px=q.x+Math.sin(i*3+t)*.2*s,py=q.y-(.1+k*.6)*s;c.fillStyle='rgba(255,200,120,'+(1-k).toFixed(2)+')';c.fillRect(px,py,1,1)}
  c.restore();
 }
 function drawSteam(c,sc){
  const q=project(sc.cam,[.2,.55,.85]);if(!q)return;const s=F/q.z;
  for(let i=0;i<5;i++){const k=((sc.time*.25+i/5)%1);c.fillStyle='rgba(235,235,240,'+(.22*(1-k)).toFixed(2)+')';c.beginPath();c.arc(q.x+Math.sin(sc.time*1.5+i*2)*.03*s*(1+k*2),q.y-k*.35*s,(.012+k*.03)*s,0,TAU);c.fill()}
 }
 /* ───────── il gatto ───────── */
 const CAT=[.5,.47,-.25];
 function drawCat(c,sc,sun){
  const q=project(sc.cam,CAT);if(!q){sc.catScreen=null;return}
  const s=F/q.z,K=sc.cat,t=sc.time,breath=1+Math.sin(t*(sc.petting>0?2.2:1.6))*.035,L=lightAt(sc,sun,{n:[0,1,0]},CAT),lt=c2=>[c2[0]*Math.min(1.3,L[0]+.15),c2[1]*Math.min(1.3,L[1]+.15),c2[2]*Math.min(1.3,L[2]+.15)];
  sc.catScreen={x:q.x,y:q.y-.12*s,r:.28*s};
  c.save();
  if(sc.cam.z<-.5){const a=project(sc.cam,[-1.25,.95,-.48]),b=project(sc.cam,[1.15,.95,-.48]);if(a&&b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,ux=dx/l*1e4,uy=dy/l*1e4;c.beginPath();c.moveTo(a.x-ux,a.y-uy);c.lineTo(b.x+ux,b.y+uy);c.lineTo(b.x+ux+uy,b.y+uy-ux);c.lineTo(a.x-ux+uy,a.y-uy-ux);c.closePath();c.clip()}}
  c.translate(q.x,q.y);
  // ombra
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,.01*s,.3*s,.06*s,0,0,TAU);c.fill();
  // coda che avvolge il corpo
  const tw=Math.sin(t*(sc.petting>0?3:.7))*.04;c.strokeStyle=rgb(lt(K.b));c.lineWidth=.06*s;c.lineCap='round';c.beginPath();c.moveTo(.2*s,-.05*s);c.quadraticCurveTo(.32*s,.02*s,.05*s+tw*s,.03*s);c.quadraticCurveTo(-.15*s,.04*s,-.22*s+tw*s,-.02*s);c.stroke();
  // corpo a pagnotta
  c.fillStyle=rgb(lt(K.a));c.beginPath();c.ellipse(0,-.1*s,.25*s*breath,.13*s*breath,0,0,TAU);c.fill();
  c.fillStyle=rgb(lt(K.b),.6);for(let i=0;i<3;i++){c.beginPath();c.ellipse((-.1+i*.09)*s,-.18*s,.03*s,.06*s,.4,0,TAU);c.fill()}
  c.fillStyle=rgb(lt(K.belly),.8);c.beginPath();c.ellipse(-.05*s,-.04*s,.12*s,.04*s,0,0,TAU);c.fill();
  // testa (si solleva ogni tanto e ti guarda)
  const look=sc.catLook,hx=-.2*s,hy=(-.14-.06*look)*s;
  c.fillStyle=rgb(lt(K.a));c.beginPath();c.ellipse(hx,hy,.1*s,.085*s,0,0,TAU);c.fill();
  // orecchie
  const tw2=Math.sin(t*.9)>.97?.03:0;
  for(const sx of [-1,1]){c.beginPath();c.moveTo(hx+sx*.03*s,hy-.06*s);c.lineTo(hx+sx*(.085+tw2)*s,hy-.15*s);c.lineTo(hx+sx*.095*s,hy-.03*s);c.closePath();c.fill();
   c.fillStyle=rgb([230,160,160],.7);c.beginPath();c.moveTo(hx+sx*.05*s,hy-.06*s);c.lineTo(hx+sx*.08*s,hy-.12*s);c.lineTo(hx+sx*.085*s,hy-.05*s);c.fill();c.fillStyle=rgb(lt(K.a))}
  // occhi: chiusi che ronfano, socchiusi quando ti guarda, lento battito
  const open=look>.5&&sc.catBlink<=0&&sc.petting<=0;
  if(open){for(const sx of [-1,1]){c.fillStyle='#d8c040';c.beginPath();c.ellipse(hx+sx*.04*s,hy-.005*s,.022*s,.016*s,0,0,TAU);c.fill();c.fillStyle='#111';c.fillRect(hx+sx*.04*s-.004*s,hy-.018*s,.008*s,.026*s)}}
  else{c.strokeStyle='rgba(30,20,20,.85)';c.lineWidth=Math.max(1,.012*s);for(const sx of [-1,1]){c.beginPath();c.arc(hx+sx*.04*s,hy-.01*s,.02*s,.2,PI-.2);c.stroke()}}
  c.fillStyle='#d88a8a';c.fillRect(hx-.008*s,hy+.025*s,.016*s,.012*s);
  c.strokeStyle='rgba(240,240,240,.55)';c.lineWidth=1;for(const sx of [-1,1])for(const dy of [0,.015]){c.beginPath();c.moveTo(hx+sx*.03*s,hy+.03*s+dy*s);c.lineTo(hx+sx*.13*s,hy+.02*s+dy*2*s);c.stroke()}
  // mano che accarezza
  if(sc.petting>0){const k=(Math.sin(sc.petStroke)*.5+.5),px=(-.15+k*.28)*s,py=(-.24+Math.sin(k*PI)*.02)*s;
   c.fillStyle='rgba(230,190,160,.95)';c.beginPath();c.ellipse(px,py,.07*s,.035*s,-.15,0,TAU);c.fill();for(let i=0;i<4;i++){c.beginPath();c.ellipse(px+(.04+i*.012)*s,py+(-.02+i*.012)*s,.035*s,.011*s,.5,0,TAU);c.fill()}
   const a=Math.min(1,sc.petting);c.fillStyle='rgba(255,220,230,'+(.8*a).toFixed(2)+')';c.font=Math.max(8,.07*s)+'px monospace';c.textAlign='center';c.fillText('♥',hx+Math.sin(t*2)*.05*s,hy-.2*s-((t*.6)%1)*.15*s);
   c.fillStyle='rgba(255,240,220,'+(.6*a).toFixed(2)+')';c.font=Math.max(7,.05*s)+'px monospace';c.fillText('prrr',.15*s,-.3*s-((t*.5)%1)*.1*s)}
  else if(look<.3&&(t%9)<3){c.fillStyle='rgba(230,230,255,.5)';c.font=Math.max(7,.05*s)+'px monospace';c.textAlign='center';c.fillText('z',hx-.1*s,hy-.15*s-((t%3)/3)*.1*s)}
  c.restore();
 }
 function stepCat(sc,dt){
  sc.petting=Math.max(0,sc.petting-dt*.7);sc.petStroke+=dt*(sc.petting>0?4.5:0);
  sc.catLookT-=dt;if(sc.catLookT<=0){sc.catLookT=7+Math.random()*12;sc.catLookTarget=Math.random()<.45?1:0}
  sc.catLook+=((sc.catLookTarget||0)-sc.catLook)*Math.min(1,dt*1.5);
  sc.catBlink-=dt;if(sc.catLook>.5&&sc.catBlink<-3&&Math.random()<dt*.4)sc.catBlink=.8; // lento battito di ciglia
  const d=Math.hypot(sc.cam.x-CAT[0],sc.cam.z-CAT[2]);petBtn.style.display=d<2.3?'block':'none';
  Snd.purr(clamp(.06+sc.petting*.5,0,.6)/(1+d*d*.25),sc.petting>0);
 }
 /* ───────── movimento ───────── */
 const SOLID=[[-1.5,-.8,1.4,.2],[-.65,.5,.65,1.2],[-3,-1,-2.3,1.45],[-2.25,-2.5,-.55,-2.05],[2.4,-2.3,2.75,-1.85],[-2.8,1.95,-2.3,2.4]];
 function stepMove(sc,dt){
  const cam=sc.cam,sp=1.4,fx=Math.sin(cam.yaw),fz=Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  let vx=(fx*-joy.y+rx*joy.x)*sp,vz=(fz*-joy.y+rz*joy.x)*sp;
  if(keys.w)vx+=fx*sp,vz+=fz*sp;if(keys.s)vx-=fx*sp,vz-=fz*sp;if(keys.d)vx+=rx*sp,vz+=rz*sp;if(keys.a)vx-=rx*sp,vz-=rz*sp;
  if(keys.ArrowLeft)cam.yaw-=dt*1.6;if(keys.ArrowRight)cam.yaw+=dt*1.6;
  let nx=clamp(cam.x+vx*dt,ROOM.x0+.3,ROOM.x1-.3),nz=clamp(cam.z+vz*dt,ROOM.z0+.3,ROOM.z1-.3);
  for(const [a,b,c2,d] of SOLID){const pad=.22;if(nx>a-pad&&nx<c2+pad&&nz>b-pad&&nz<d+pad){if(!(cam.x>a-pad&&cam.x<c2+pad))nx=cam.x;else nz=cam.z}}
  const moving=Math.hypot(nx-cam.x,nz-cam.z)>1e-4;cam.x=nx;cam.z=nz;
  sc.bob=(sc.bob||0)+(moving?dt*7:0);cam.y=1.62+(moving?Math.sin(sc.bob)*.02:0);
 }
 /* ───────── audio sintetizzato ───────── */
 const Snd=(()=>{
  let ctx=null,master=null,parts=null,muted=false,timer=0;
  function noiseBuf(){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;d[i]=w;}return b}
  function brownBuf(){const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}return b}
  function src(buf){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.start(ctx.currentTime+Math.random()*.5);return s}
  function chain(...n){for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]}
  function start(){
   try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=ctx||new C();if(ctx.state==='suspended')ctx.resume()}catch(e){return}
   if(parts)return;
   master=ctx.createGain();master.gain.value=muted?0:.9;master.connect(ctx.destination);
   const wn=noiseBuf(),bn=brownBuf();
   const mk=(type,f,q)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;if(q)b.Q.value=q;return b};
   const g=v=>{const x=ctx.createGain();x.gain.value=v;return x};
   // vento: rumore marrone filtrato, raffiche e sibilo
   const wind=g(0),windF=mk('bandpass',400,.8);chain(src(bn),windF,wind,master);
   const howl=g(0),howlF=mk('bandpass',900,14);chain(src(wn),howlF,howl,master);
   // pioggia sul vetro e sul tetto
   const rain=g(0);chain(src(wn),mk('highpass',900),mk('lowpass',7000),rain,master);
   const roof=g(0);chain(src(bn),mk('lowpass',500),roof,master);
   // camino: rombo morbido
   const fire=g(0);chain(src(bn),mk('lowpass',260),fire,master);
   // fusa: rumore in banda bassa modulato a ~25 Hz
   const purr=g(0),purrAM=g(0),lfo=ctx.createOscillator();lfo.frequency.value=25;lfo.type='sine';const lfoG=g(.5);lfo.connect(lfoG);lfoG.connect(purrAM.gain);lfo.start();
   purrAM.gain.value=.5;chain(src(bn),mk('lowpass',180),mk('highpass',40),purrAM,purr,master);
   parts={wind,windF,howl,howlF,rain,roof,fire,purr,wn,bn};
   timer=setInterval(crackles,70);
  }
  function crackles(){
   if(!ctx||!parts||!S)return;
   const t=ctx.currentTime,dF=Math.hypot(S.cam.x+2.4,S.cam.z),vol=.5/(1+dF*dF*.15);
   if(Math.random()<.45){const s=ctx.createBufferSource();s.buffer=parts.wn;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1500+Math.random()*3500;f.Q.value=1.5;const g2=ctx.createGain();
    const a=vol*(.15+Math.random()*.5);g2.gain.setValueAtTime(a,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.015+Math.random()*.05);s.connect(f);f.connect(g2);g2.connect(master);s.start(t,Math.random()*1.5);s.stop(t+.09)}
   // gocce sul vetro
   if(Math.random()<S.weather.storm*.5){const o=ctx.createOscillator(),g2=ctx.createGain();o.frequency.value=2000+Math.random()*2500;g2.gain.setValueAtTime(.015*S.weather.storm,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.04);o.connect(g2);g2.connect(master);o.start(t);o.stop(t+.05)}
  }
  function update(sc){
   if(!ctx||!parts)return;const t=ctx.currentTime,w=sc.weather,dF=Math.hypot(sc.cam.x+2.4,sc.cam.z);
   const set=(p,v,k=.3)=>p.setTargetAtTime(v,t,k);
   set(parts.wind.gain,.06+w.wind*.32);set(parts.windF.frequency,250+w.wind*500+w.gust*600,.5);
   set(parts.howl.gain,w.gust*.06*w.storm);set(parts.howlF.frequency,700+w.gust*900+Math.sin(sc.time*.7)*120,.4);
   set(parts.rain.gain,.02+w.storm*.22);set(parts.roof.gain,.03+w.storm*.18);
   set(parts.fire.gain,.32/(1+dF*dF*.12));
  }
  function purr(v,pet){if(!ctx||!parts)return;parts.purr.gain.setTargetAtTime(v*(pet?1.6:1)*(.85+.15*Math.sin(performance.now()/380)),ctx.currentTime,.25)}
  function thunder(delay,power){
   if(!ctx||!parts)return;const t=ctx.currentTime+delay;
   const s=ctx.createBufferSource();s.buffer=parts.bn;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(60,t+3.5);
   const g2=ctx.createGain();g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(1.4*power,t+.08);g2.gain.exponentialRampToValueAtTime(.5*power,t+.9);g2.gain.exponentialRampToValueAtTime(.0001,t+4.5);
   s.connect(f);f.connect(g2);g2.connect(master);s.start(t,Math.random()*2);s.stop(t+4.6);
   if(power>.8){const c2=ctx.createBufferSource();c2.buffer=parts.wn;const h=ctx.createBiquadFilter();h.type='highpass';h.frequency.value=1200;const g3=ctx.createGain();g3.gain.setValueAtTime(.5,t);g3.gain.exponentialRampToValueAtTime(.0001,t+.25);c2.connect(h);h.connect(g3);g3.connect(master);c2.start(t);c2.stop(t+.3)}
  }
  function stop(){clearInterval(timer);timer=0;if(master){try{master.gain.setTargetAtTime(0,ctx.currentTime,.2)}catch(e){}const m=master;setTimeout(()=>{try{m.disconnect()}catch(e){}},800)}parts=null;master=null}
  function toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.9,ctx.currentTime,.1);return muted}
  return {start,update,purr,thunder,stop,toggle};
 })();
 /* ───────── input ───────── */
 const joy={x:0,y:0},keys={};let look=null,joyId=null;
 cv.addEventListener('pointerdown',e=>{
  if(!S)return;e.preventDefault();
  const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*RW/r.width,py=(e.clientY-r.top)*RH/r.height;
  const cs=S.catScreen;if(cs&&Math.hypot(px-cs.x,py-cs.y)<Math.max(cs.r,14)){pet(1.4);look={id:e.pointerId,x:e.clientX,y:e.clientY,pet:true};return}
  look={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture?.(e.pointerId)}catch(_){}
 });
 cv.addEventListener('pointermove',e=>{
  if(!S||!look||look.id!==e.pointerId)return;
  const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;
  if(look.pet){pet(.35);return}
  S.cam.yaw+=dx*.006;S.cam.pitch=clamp(S.cam.pitch-dy*.005,-1.1,1.0);
 });
 const endLook=e=>{if(look&&look.id===e.pointerId)look=null};
 cv.addEventListener('pointerup',endLook);cv.addEventListener('pointercancel',endLook);
 cv.addEventListener('wheel',e=>{if(S){e.preventDefault();S.cam.pitch=clamp(S.cam.pitch-e.deltaY*.001,-1.1,1)}},{passive:false});
 joyEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();joyId=e.pointerId;try{joyEl.setPointerCapture?.(e.pointerId)}catch(_){}moveJoy(e)});
 joyEl.addEventListener('pointermove',e=>{if(joyId===e.pointerId)moveJoy(e)});
 const endJoy=e=>{if(joyId!==e.pointerId)return;joyId=null;joy.x=joy.y=0;knob.style.transform=''};
 joyEl.addEventListener('pointerup',endJoy);joyEl.addEventListener('pointercancel',endJoy);
 function moveJoy(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=r.width/2,l=Math.min(1,Math.hypot(dx,dy)/m),a=Math.atan2(dy,dx);joy.x=Math.cos(a)*l;joy.y=Math.sin(a)*l;knob.style.transform='translate('+(joy.x*m*.55)+'px,'+(joy.y*m*.55)+'px)'}
 addEventListener('keydown',e=>{if(!S)return;if(e.key==='Escape'){closeFortress();return}keys[e.key.length===1?e.key.toLowerCase():e.key]=true});
 addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
 function pet(v){if(!S)return;S.petting=Math.min(2,S.petting+v);S.catLookTarget=0}
 petBtn.addEventListener('click',()=>{pet(2);if(S){const q=project(S.cam,CAT);if(!q||q.x<0||q.x>RW){S.cam.yaw=Math.atan2(CAT[0]-S.cam.x,CAT[2]-S.cam.z);S.cam.pitch=-.45}}});
 root.querySelector('#fzexit').addEventListener('click',()=>closeFortress());
 root.querySelector('#fztime').addEventListener('click',e=>{if(!S)return;S.fast=!S.fast;e.currentTarget.textContent=S.fast?'⏸ Tempo reale':'⏩ Tempo'});
 root.querySelector('#fzsound').addEventListener('click',e=>{e.currentTarget.textContent=Snd.toggle()?'🔇':'🔊'});
 /* ───────── ciclo ───────── */
 let last=0;
 function frame(now){
  if(!S){raf=0;return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,last?(now-last)/1000:0);last=now;
  S.time+=dt;S.day+=dt*S.dayRate*(S.fast?24:1);
  stepWeather(S,dt);stepMove(S,dt);stepDrops(S,dt);stepCat(S,dt);Snd.update(S);
  const sun=sunState(S);
  cx2.setTransform(cv.width/RW,0,0,cv.height/RH,0,0);cx2.imageSmoothingEnabled=false;
  drawExterior(cx2,S,sun);
  drawInterior(cx2,S,sun);
  // vignetta calda
  const vg=cx2.createRadialGradient(RW/2,RH/2,RH*.25,RW/2,RH/2,RH*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,4,0,.45)');cx2.fillStyle=vg;cx2.fillRect(0,0,RW,RH);
  const hh=Math.floor(((S.day%1)*24+24)%24),mm=Math.floor(((S.day%1)*1440)%60);
  const tl=root.querySelector('#fztitle small');if(tl)tl.textContent=S.env.planet+' · '+S.env.name+' · '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+' · '+(S.weather.storm>.6?'tempesta':S.weather.storm>.3?'pioggia':S.weather.fog>.3?'nebbia':'quiete')+' · vento '+Math.round(S.weather.wind*90)+' km/h';
 }
 function openFortress(si,pi){
  const site=siteFor(si,pi);if(!site)return;
  S=makeScene(site);resize();
  root.querySelector('#fztitle').innerHTML='🏔️ Fortezza della solitudine<small></small>';
  root.classList.add('on');hintEl.style.opacity='1';setTimeout(()=>{hintEl.style.opacity='0'},5000);
  Snd.start();last=0;if(!raf)raf=requestAnimationFrame(frame);
  try{if(!state.fortressVisits)state.fortressVisits={};state.fortressVisits[si+':'+pi]=(state.fortressVisits[si+':'+pi]||0)+1}catch(e){}
 }
 function closeFortress(){if(!S)return;S=null;root.classList.remove('on');Snd.stop();if(raf)cancelAnimationFrame(raf);raf=0;joy.x=joy.y=0}
 window.openFortress=openFortress;window.closeFortress=closeFortress;window.fortressScene=()=>S;
})();

