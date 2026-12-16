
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
  const seaStack=p.world!=='gas'&&p.type!==3&&(p.world==='ocean'||R(seed+21)<.3);
  const env={seaStack,lavaCol:st?.v?.crack||'#ff6e28',type:p.type,world:p.world||'',cold,coast:seaStack||best.coast||p.world==='ocean',gas:p.world==='gas',lava:p.type===3,desert:p.type===1&&!cold,forest:p.type===2,
   style:seaStack?'brutal':cold||R(seed+9)<.5?(R(seed+11)<.55?'wood':'brutal'):(R(seed+12)<.5?'wood':'brutal'),catCoat:Math.floor(R(seed+13)*4),seed,name:best.name,planet:p.name,sys:systems[si].name,
   sky2:(systems[si].planets.filter(q=>q!==p&&!q.gone)[0]||null)};
  // v5.9b · panorama coi colori veri del pianeta: si campiona la superficie del globo intorno alla Fortezza
  try{const GC=window.__globeColor;if(GC&&!env.gas){
   const acc={near:[0,0,0,0],far:[0,0,0,0],sea:[0,0,0,0]};
   for(let k=0;k<72;k++){const ring=k<24?.012:k<48?.05:.12,a=k*2.39996+R(seed+600+k)*.4,lat=best.lat+Math.cos(a)*ring*(.4+R(seed+700+k)*.6),lon=best.lon+Math.sin(a)*ring/Math.max(.25,Math.cos(best.lat));
    const c=GC(si,pi,vec(lat,lon));if(!c)continue;const t=c[3]===1?acc.sea:k<24?acc.near:acc.far;t[0]+=c[0];t[1]+=c[1];t[2]+=c[2];t[3]++}
   const avg=t=>t[3]?[t[0]/t[3],t[1]/t[3],t[2]/t[3]]:null;
   const near=avg(acc.near)||avg(acc.far),far=avg(acc.far)||near,sea=avg(acc.sea);
   if(near)env.pal={ground:near,far,rock:near.map(v=>v*.62+40*.38),sea};
  }}catch(e){}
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
 function visitSurfaceFortress(){
  if(surfacePlanet==null||surfaceSystem==null||!document.getElementById('surfaceView').classList.contains('active'))return;
  if(surfaceBattle||surfaceAftermath){toast('Concludi le operazioni in corso sulla superficie');return}
  openFortress(surfaceSystem,surfacePlanet);
 }
 window.visitSurfaceFortress=visitSurfaceFortress;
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
   downAt=null;setTimeout(visitSurfaceFortress,30);
  },true);
 }
 /* ───────── interfaccia ───────── */
 const css=document.createElement('style');css.textContent=`
#fortress{position:fixed;inset:0;z-index:60;display:none;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}
#fortress.on{display:block}
#fzLandscape{display:none;position:absolute;z-index:8;right:12px;bottom:44px;max-width:51%;text-align:right;color:#e9fff0;font:12px monospace}
#fzLandscape span{display:block;background:#112627df;padding:7px;margin-bottom:6px;border-radius:6px}
#fzLandscape button{margin:3px}
#fortress.landscape #fzLandscape{display:block}
#fortress.landscape #fzview,#fortress.landscape #fzparty,#fortress.landscape #fzpet,#fortress.landscape #fzhint{display:none!important}
#fortress.photo #fzLandscape,#fortress.photo #fzBeachAction{display:none!important}
body:has(#fortress.on) #toast{z-index:96}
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
#fortress.photo #fztop,#fortress.photo #fzjoy,#fortress.photo #fzpet,#fortress.photo #fzhint{display:none!important}
#fortress.out #fzpet{display:none!important}
#fortress.reading #fzpet{z-index:7;bottom:auto;top:62px}
#fzhint{position:absolute;left:50%;bottom:160px;transform:translateX(-50%);color:#ffe9cf;font:11px monospace;background:rgba(0,0,0,.45);padding:4px 8px;border-radius:6px;pointer-events:none;transition:opacity 1.2s;white-space:nowrap}
`;document.head.appendChild(css);
 const root=document.createElement('div');root.id='fortress';
 root.innerHTML='<canvas id="fzcv"></canvas><div id="fztop"><span id="fztitle"></span><div><button id="fzparty">🎉 Invita amici</button><button id="fzmusic" title="Telecomando del jukebox">🎵</button><button id="fzview">🛋️ Entra</button><button id="fzphoto">📷</button><button id="fzsound">🔊</button><button id="fztime">⏩ Tempo</button><button id="fzexit">← Esci</button></div></div><div id="fzjoy"><i></i></div><button id="fzpet">🐈 Accarezza Micu</button><div id="fzhint">Trascina per guardarti intorno · joystick per camminare · tocca Micu, il gatto</div>';
 document.body.appendChild(root);
 const cv=root.querySelector('#fzcv'),cx2=cv.getContext('2d'),joyEl=root.querySelector('#fzjoy'),knob=joyEl.querySelector('i'),petBtn=root.querySelector('#fzpet'),hintEl=root.querySelector('#fzhint');
 let RW=320,RH=640,F=300,SC=1;
 // Alta risoluzione: la scena resta disegnata in coordinate RW×RH, ma la tela ha SC volte i pixel (fino ai pixel reali dello schermo, max 3×, max ~3 Mpx)
 function resize(){const k=Math.min(1,340/Math.max(1,innerWidth));RW=Math.max(200,Math.round(innerWidth*k));RH=Math.max(200,Math.round(innerHeight*k));const dev=innerWidth*(window.devicePixelRatio||1)/RW;SC=Math.max(1,Math.min(2,dev,Math.sqrt(1.5e6/(RW*RH)))*(window.__fzQS||1)); /* v5.9.4: un po' meno definizione (prima max 3×, ~3 Mpx) */cv.width=Math.round(RW*SC);cv.height=Math.round(RH*SC);F=(RW/2)/Math.tan(.66)}
 addEventListener('resize',()=>{if(S)resize()});
 /* ───────── stato della scena ───────── */
 let S=null,raf=0;
 const ROOM={x0:-3.45,x1:3.45,z0:-2.875,z1:2.875,h:2.8,h2:2.6}; // v5.9.14: interni +15% (i mobili restano dov'erano, si spostano solo le pareti e ciò che vi è appoggiato)
 // v6.8 · la casa e il tetto sono saliti di tre piani: il monolite poggia 9 m più in basso (anche mare e approdo scendono)
 const LIFT=9,GY=-6-LIFT;
 const GAL={x0:-7.25,dz0:-2.85,dz1:2.85,dh:2.33}; // v6.19: galleria aperta sul soggiorno (open space), resta solo il camino passante
 // v6.14 · ala alta sopra la galleria: arco al piano di sopra, terrazzino sul vuoto, scala, camera da letto
 const WG={NW:2,PZ0:-.48,PZ1:.38,BX:-4.55,AZ0:-.52,AZ1:.38,AY:1.85,AR:.45,BZ0:-1.4,BZ1:.45,LZ:2.25,BF:4.6,BT:7.3,SILL:1}; // v5.9.13: galleria ricavata nell'ala ovest del monolite, porta in fondo alla parete ovest // v5.9.5: quota del pianoro (prima -3): la fortezza è sollevata di 3 m su un basamento monolitico
 function makeScene(site){
  const e=site.env,sd=e.seed;
  const wood=e.style==='wood';
  const P={
   wall:wood?[150,104,66]:[132,130,124],wall2:wood?[128,86,52]:[118,116,110],floor:wood?[122,80,48]:[96,96,94],floor2:wood?[108,70,40]:[88,88,86],
   ceil:wood?[110,74,44]:[120,118,112],beam:wood?[84,54,30]:[100,98,94],stone:wood?[110,104,98]:[92,92,90],stone2:wood?[92,86,80]:[80,80,78],
   sofa:[[150,62,52],[60,90,120],[96,110,70],[170,150,120]][sd%4],rug:[[150,110,70],[90,60,80],[60,80,90]][sd%3],frame:wood?[70,46,28]:[46,46,46]};
  const cats=[{a:[150,150,155],b:[95,95,100],belly:[220,220,222]},{a:[214,140,70],b:[170,96,44],belly:[240,220,190]},{a:[40,38,40],b:[24,22,24],belly:[60,58,60]},{a:[235,232,226],b:[200,170,140],belly:[250,248,244]}];
  const sc={site,env:e,P,cat:{a:[132,134,142],b:[92,94,102],belly:[236,236,234],muzzle:[244,243,240]},catName:'Micu',faces:[],t0:performance.now(),time:0,
   cam:{x:1.9,y:1.62,z:.5,yaw:-.62,pitch:-.08},vel:{x:0,z:0},
   day:R(sd+31)*.4+.62,dayRate:1/420,fast:false,
   weather:{storm:.85,target:.85,next:20,fog:0,fogT:0,wind:.7,gust:0,flash:0,bolt:null,boltT:0},
   drops:[],rain:[],flakes:[],fire:[],steam:[],shoot:null,
   petting:0,petStroke:0,catLook:0,catLookT:6,catBlink:0,purrBoost:0,
   stars:Array.from({length:180},(_,i)=>({az:R(sd+i*7)*TAU,el:Math.asin(R(sd+i*7+1))*.95+.02,m:R(sd+i*7+2)})),
   clouds:Array.from({length:26},(_,i)=>({az:R(sd+i*11)*TAU,el:.05+R(sd+i*11+1)*.42,w:.18+R(sd+i*11+2)*.35,h:.03+R(sd+i*11+3)*.06,d:R(sd+i*11+4)})),
   ridges:[0,1,2,3].map(L=>({amp:[.34,.22,.13,.07][L]*(e.cold||e.desert?1.25:1)*(e.gas?.15:1)*(e.desert&&L<2?.6:1),base:[-.01,-.015,-.03,-.06][L],seed:sd+L*97,dist:[1,.7,.45,.2][L]})),
   trees:(e.forest||e.cold)&&!e.seaStack?Array.from({length:60},(_,i)=>({az:R(sd+i*13)*TAU,el:-.03-R(sd+i*13+1)*.12,h:.03+R(sd+i*13+2)*.05,ph:R(sd+i*13+3)*TAU})):[],
   coastAz:R(sd+77)*TAU};
  buildRoom(sc);
  for(let i=0;i<70;i++)sc.drops.push(newDrop(sc,i<35?'n':'e',true));
  return sc;
 }
 function newDrop(sc,wall,anywhere){return {wall,u:Math.random(),v:anywhere?Math.random():1.02,r:.006+Math.random()*.014,run:Math.random()<.35,sp:.02+Math.random()*.08,trail:0,life:3+Math.random()*12}}
 /* ── geometria: facce con colore, normale e tipo ── */
 // v6.16 · nessuna superficie a un solo strato: pareti, pavimenti e soffitti hanno un retro 10 cm più indietro (spessore)
 const THICK=.1;
 function quad(sc,pts,col,kind,extra){const n=normalOf(pts);
  if((kind==='floor'||kind==='wall'||kind==='ceil')&&!(extra&&extra.back)&&sc.faces!==undefined&&!sc.noThick){
   const bp=pts.slice().reverse().map(p=>[p[0]-n[0]*THICK,p[1]-n[1]*THICK,p[2]-n[2]*THICK]);
   quad(sc,bp,dk(col,.92),kind,{...(extra||{}),back:1,nosub:1})}
  if(pts.length===4&&(kind==='floor'||kind==='wall'||kind==='ceil')&&!(extra&&extra.nosub)){
   const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),nu=Math.max(1,Math.ceil(L(pts[0],pts[1])/1.05)),nv=Math.max(1,Math.ceil(L(pts[1],pts[2])/1.05));
   if(nu*nv>1){const P=(u,v)=>{const a=pts[0],b=pts[1],c2=pts[2],d=pts[3];return [0,1,2].map(k=>(a[k]*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c2[k]*u)*v)};
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)sc.faces.push({pts:[P(i/nu,j/nv),P((i+1)/nu,j/nv),P((i+1)/nu,(j+1)/nv),P(i/nu,(j+1)/nv)],col,kind,n,sub:1,...(extra||{})});return}}
  sc.faces.push({pts,col,kind:kind||'solid',n,...(extra||{})})}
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
  for(const bz of [-1.4,0,1.4])box(sc,x0,h-.22,bz-.11,x1,h,bz+.11,[P.beam,P.beam,dk(P.beam,.9),dk(P.beam,.8),P.beam,P.beam],'solid','bnsew');
  // parete ovest (camino) e sud (porta, libreria): fasce a doghe o cassero
  const bands=7;
  for(let i=0;i<bands;i++){const ya=h*i/bands,yb=h*(i+1)/bands;
   if(yb<=GAL.dh+.01){wallXHole(sc,x0,[1,0,0],ya,yb,z0,GAL.dz0,i%2?P.wall:P.wall2);quad(sc,[[x0,ya,z1],[x0,ya,GAL.dz1],[x0,yb,GAL.dz1],[x0,yb,z1]],i%2?P.wall:P.wall2,'wall')}
   else quad(sc,[[x0,ya,z1],[x0,ya,z0],[x0,yb,z0],[x0,yb,z1]],i%2?P.wall:P.wall2,'wall');   // ovest, normale +x
   quad(sc,[[x0,ya,z0],[x1,ya,z0],[x1,yb,z0],[x0,yb,z0]],i%2?P.wall2:P.wall,'wall');   // sud, normale +z
  }
  // porta
  quad(sc,[[1.3,0,z0+.012],[2.3,0,z0+.012],[2.3,2.1,z0+.012],[1.3,2.1,z0+.012]],[20,24,30],'doorgap',{bias:.03});   // v5.9c: vano della porta (si vede quando si apre)
  const nD=sc.faces.length;
  quad(sc,[[1.3,0,z0+.02],[2.3,0,z0+.02],[2.3,2.1,z0+.02],[1.3,2.1,z0+.02]],wood?[92,58,32]:[70,70,68],'solid',{bias:.04});
  quad(sc,[[2.12,1.0,z0+.03],[2.18,1.0,z0+.03],[2.18,1.12,z0+.03],[2.12,1.12,z0+.03]],[200,170,90],'solid',{bias:.08});
  sc.doorF=sc.faces.slice(nD).map(f=>({f,pts:f.pts.map(p=>p.slice()),n:f.n.slice()}));
  // v6.17 · camino passante: focolare aperto sia verso il soggiorno sia verso la galleria, cornice di pietra sui due lati
  {const X=x0,st=[P.stone,P.stone2,dk(P.stone,.9),dk(P.stone,.85),P.stone,P.stone];
   box(sc,X-.6,0,FH.z0-.3,X+.6,FH.y0,FH.z1+.3,st,'solid','tnsew');                          // piano del focolare
   box(sc,X-.16,FH.y1,FH.z0-.22,X+.16,FH.y1+.34,FH.z1+.22,st,'solid','tbnsew');            // architrave
   for(const [za,zb] of [[FH.z0-.22,FH.z0],[FH.z1,FH.z1+.22]])box(sc,X-.16,FH.y0,za,X+.16,FH.y1,zb,st,'solid','nsew');
   box(sc,X-.2,FH.y1+.34,FH.z0-.3,X+.2,FH.y1+.42,FH.z1+.3,wood?[96,62,36]:[70,70,70],'solid','tbnsew'); // mensola
   qo(sc,[[X+.17,FH.y0,FH.z0],[X+.17,FH.y0,FH.z1],[X+.17,FH.y1,FH.z1],[X+.17,FH.y1,FH.z0]],[18,12,10],'firebox',[1,0,0],{bias:.1});
   qo(sc,[[X-.17,FH.y0,FH.z0],[X-.17,FH.y0,FH.z1],[X-.17,FH.y1,FH.z1],[X-.17,FH.y1,FH.z0]],[18,12,10],'firebox',[-1,0,0],{bias:.1,gal:1});
   sc.faces[sc.faces.length-1].zone='g';
   // canna fumaria dritta che sale dall'architrave fino al solaio, sui due lati del muro
   box(sc,X-.24,FH.y1+.42,-.42,X+.24,ROOM.h-.4,.42,st,'solid','nsew');box(sc,X,ROOM.h-.4,-.42,X+.24,ROOM.h-.12,.42,st,'solid','nse')}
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
  box(sc,2.35,0,1.95,2.75,.4,2.3,[[150,90,60],[120,70,45]],'solid','tnsew');
  for(let i=0;i<6;i++){const a=i*TAU/6,lx=2.55+Math.cos(a)*.18,lz=2.12+Math.sin(a)*.18;quad(sc,[[2.55,.4,2.12],[lx,1.05+R(i)*.3,lz],[lx+Math.cos(a+1.4)*.08,.9,lz+Math.sin(a+1.4)*.08]],[60+i*6,120+i*5,60],'leaf')}
  // vetrate: telaio (montanti) e lastre. Nord z=z1, est x=x1
  const fr=P.frame,nF0=sc.faces.length;
  for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4;box(sc,x-.05,0,z1-.05,x+.05,h,z1+.05,fr,'solid','nsew')}
  for(let i=0;i<=4;i++){const z=z0+(z1-z0)*i/4;box(sc,x1-.05,0,z-.05,x1+.05,h,z+.05,fr,'solid','nsew')}
  const SL=WG.SILL;box(sc,x0,SL-.04,z1-.06,x1,SL+.04,z1+.06,fr,'solid','tbns');box(sc,x0,h-.08,z1-.06,x1,h,z1+.06,fr,'solid','bns');
  box(sc,x1-.06,SL-.04,z0,x1+.06,SL+.04,z1,fr,'solid','tbew');box(sc,x1-.06,h-.08,z0,x1+.06,h,z1,fr,'solid','bew');
  for(let i=nF0;i<sc.faces.length;i++)sc.faces[i].shell=true;
  // v6.14 · le vetrate scendono fino a 1 m da terra: sotto, cemento scuro
  sillWalls(sc,0,h);
  quad(sc,[[x1,SL,z1],[x0,SL,z1],[x0,h,z1],[x1,h,z1]],[170,200,215],'glass',{wall:'n'});
  quad(sc,[[x1,SL,z0],[x1,SL,z1],[x1,h,z1],[x1,h,z0]],[170,200,215],'glass',{wall:'e'});
  // palafitte esterne e terrazzino (visibili guardando in basso)
  box(sc,x0-.3,GY-.05,z0-.3,x1-.6,-.7,z1-.6,[[112,110,104],[96,94,90]],'outside','nsew'); /* v5.9.5: basamento del monolite (visibile guardando in basso) */
  buildGallery(sc);buildUpper(sc);buildWing(sc);buildReveals(sc);buildReadingChair(sc);buildTrophies(sc);try{window.__fzDecor&&window.__fzDecor(sc,{box,quad,dk,project:p=>project(sc.cam,p),F:()=>F,WG,ROOM,GAL})}catch(e){console.warn(e)}buildJukebox(sc);
  box(sc,-2.7,0,1.92,-2.4,.07,2.18,[[200,60,60],[160,40,40]],'solid','tnsew');box(sc,-2.67,.07,1.95,-2.43,.075,2.15,[150,100,60],'solid','t'); // ciotola di Micu
 }
 /* v5.9.13 · galleria nell'ala ovest: stessa altezza del piano terra, vetrata a nord sul panorama,
    tavolo con la mappa stellare luminosa, panca davanti al vetro, teche con cristalli, lampade, un quadro e una pianta */
 // v6.17 · camino passante al piano terra: apertura nel muro tra soggiorno e galleria
 const FH={y0:.22,y1:1.2,z0:-.66,z1:.66};
 function wallXHole(sc,x,out,ya,yb,za,zb,col){
  if(yb<=FH.y0||ya>=FH.y1||zb<=FH.z0||za>=FH.z1){qo(sc,[[x,ya,za],[x,ya,zb],[x,yb,zb],[x,yb,za]],col,'wall',out);return}
  if(za<FH.z0)qo(sc,[[x,ya,za],[x,ya,FH.z0],[x,yb,FH.z0],[x,yb,za]],col,'wall',out);
  if(zb>FH.z1)qo(sc,[[x,ya,FH.z1],[x,ya,zb],[x,yb,zb],[x,yb,FH.z1]],col,'wall',out);
  const a=Math.max(za,FH.z0),b=Math.min(zb,FH.z1);
  if(ya<FH.y0)qo(sc,[[x,ya,a],[x,ya,b],[x,FH.y0,b],[x,FH.y0,a]],col,'wall',out);
  if(yb>FH.y1)qo(sc,[[x,FH.y1,a],[x,FH.y1,b],[x,yb,b],[x,yb,a]],col,'wall',out);
 }
 const SILLC=[50,51,54]; // v6.15: grigio scuro brutalista
 function sillWalls(sc,y,hh,gal){const {x0,x1,z0,z1}=ROOM,SL=WG.SILL;
  if(gal){qo(sc,[[GAL.x0,y,z1-.002],[x0,y,z1-.002],[x0,y+SL,z1-.002],[GAL.x0,y+SL,z1-.002]],SILLC,'wall',[0,0,-1],{tex:'concrete'});return}
  qo(sc,[[x0,y,z1-.002],[x1,y,z1-.002],[x1,y+SL,z1-.002],[x0,y+SL,z1-.002]],SILLC,'wall',[0,0,-1],{tex:'concrete'});
  qo(sc,[[x1-.002,y,z0],[x1-.002,y,z1],[x1-.002,y+SL,z1],[x1-.002,y+SL,z0]],SILLC,'wall',[-1,0,0],{tex:'concrete'});
 }
 // parete con arco a tutto sesto (senza porta) sul piano x: out = normale verso chi guarda
 const archY=z=>{const zc=(WG.AZ0+WG.AZ1)/2,d=z-zc;return WG.AY+Math.sqrt(Math.max(0,WG.AR*WG.AR-d*d))};
 function archWall(sc,x,out,y0,y1,za,zb,c1,c2,bands){
  const {AZ0,AZ1}=WG,nb=bands||1;
  for(let i=0;i<nb;i++){const ya=y0+(y1-y0)*i/nb,yb=y0+(y1-y0)*(i+1)/nb,col=i%2?c1:c2;
   qo(sc,[[x,ya,za],[x,ya,AZ0],[x,yb,AZ0],[x,yb,za]],col,'wall',out);
   qo(sc,[[x,ya,AZ1],[x,ya,zb],[x,yb,zb],[x,yb,AZ1]],col,'wall',out);
   const top=y0+archY(AZ0)+WG.AR; // sopra la chiave dell'arco: fascia intera
   if(ya>=y0+WG.AY+WG.AR-.001)qo(sc,[[x,ya,AZ0],[x,ya,AZ1],[x,yb,AZ1],[x,yb,AZ0]],col,'wall',out)}
  const N=9,yk=y0+WG.AY+WG.AR,yTop=Math.min(y1,y0+Math.ceil((WG.AY+WG.AR)/((y1-y0)/nb)-1e-6)*((y1-y0)/nb));
  for(let k=0;k<N;k++){const a=AZ0+(AZ1-AZ0)*k/N,b=AZ0+(AZ1-AZ0)*(k+1)/N;qo(sc,[[x,y0+archY(a),a],[x,y0+archY(b),b],[x,yTop,b],[x,yTop,a]],c1,'wall',out,{nosub:1})}
 }
 function archReveal(sc,x,y0,col){const {AZ0,AZ1}=WG,t=.11,N=9;
  qo(sc,[[x-t,y0,AZ0],[x+t,y0,AZ0],[x+t,y0+WG.AY,AZ0],[x-t,y0+WG.AY,AZ0]],col,'solid',[0,0,1]);
  qo(sc,[[x-t,y0,AZ1],[x+t,y0,AZ1],[x+t,y0+WG.AY,AZ1],[x-t,y0+WG.AY,AZ1]],col,'solid',[0,0,-1]);
  for(let k=0;k<N;k++){const a=AZ0+(AZ1-AZ0)*k/N,b=AZ0+(AZ1-AZ0)*(k+1)/N;qo(sc,[[x-t,y0+archY(a),a],[x+t,y0+archY(a),a],[x+t,y0+archY(b),b],[x-t,y0+archY(b),b]],dk(col,.9),'solid',[0,-1,0])}
  qo(sc,[[x-t,y0+.004,AZ0],[x-t,y0+.004,AZ1],[x+t,y0+.004,AZ1],[x+t,y0+.004,AZ0]],col,'floor',[0,1,0]);
 }
 function railX(sc,z,xa,xb,y,col){for(let x=xa+.04;x<=xb-.02;x+=.42)box(sc,x-.02,y,z-.02,x+.02,y+1,z+.02,col,'solid','nsew');box(sc,xa,y+.96,z-.035,xb,y+1.02,z+.035,dk(col,1.25),'solid','tbns');box(sc,xa,y+.48,z-.012,xb,y+.5,z+.012,col,'solid','tbns')}
 function railZ(sc,x,za,zb,y,col){for(let z=za+.04;z<=zb-.02;z+=.42)box(sc,x-.02,y,z-.02,x+.02,y+1,z+.02,col,'solid','nsew');box(sc,x-.035,y+.96,za,x+.035,y+1.02,zb,dk(col,1.25),'solid','tbew');box(sc,x-.012,y+.48,za,x+.012,y+.5,zb,col,'solid','tbew')}
 const SOLIDW=[];
 /* v6.20 · muri spessi 1 m: dietro ogni vetrata si vedono gli sguinci (spalle, davanzale e architrave profondi 1 m)
    e le lame di cemento da 10 cm allineate ai montanti. Facce 'rev': luce del giorno, non ridisegnate dall'esterno */
 const REV=1,LAMA=.1,REVC=[[96,96,99],[88,88,91]];
 function buildReveals(sc){
  const {x0,x1,z0,z1,h}=ROOM,U=h,H2=ROOM.h2,SL=WG.SILL,{BX,BF,BT}=WG,GX=GAL.x0;
  const rv=(pts,out,col,zone,lvl)=>{const a=sc.faces.length;qo(sc,pts,col,'wall',out,{nosub:1,back:1,rev:1,tex:'concrete'});for(let i=a;i<sc.faces.length;i++){if(zone)sc.faces[i].zone=zone;sc.faces[i].lvl=lvl}};
  const C0=REVC[0],C1=REVC[1],up=dk(C0,1.08),dn=dk(C1,.8);
  // vetrata nord (z=z1) da xa a xb: davanzale, architrave, spalle dove c'è muro, lame sui montanti
  const north=(xa,xb,ya,yb,jw,je,fins,zone,lvl,cornerE)=>{const xe=cornerE?xb+REV:xb;
   rv([[xa,ya,z1],[xa,ya,z1+REV],[xe,ya,z1+REV],[xe,ya,z1]],[0,1,0],up,zone,lvl);
   rv([[xa,yb,z1],[xe,yb,z1],[xe,yb,z1+REV],[xa,yb,z1+REV]],[0,-1,0],dn,zone,lvl);
   if(jw)rv([[xa,ya,z1],[xa,yb,z1],[xa,yb,z1+REV],[xa,ya,z1+REV]],[1,0,0],C1,zone,lvl);
   if(je)rv([[xb,ya,z1],[xb,yb,z1],[xb,yb,z1+REV],[xb,ya,z1+REV]],[-1,0,0],C1,zone,lvl);
   for(const x of fins){const a=x-LAMA/2,b=x+LAMA/2;
    rv([[a,ya,z1],[a,yb,z1],[a,yb,z1+REV],[a,ya,z1+REV]],[-1,0,0],C0,zone,lvl);
    rv([[b,ya,z1],[b,yb,z1],[b,yb,z1+REV],[b,ya,z1+REV]],[1,0,0],C0,zone,lvl);
    rv([[a,ya,z1+REV],[b,ya,z1+REV],[b,yb,z1+REV],[a,yb,z1+REV]],[0,0,1],C1,zone,lvl)}};
  // vetrata est (x=x1) da z0 a z1, spalla sul muro sud
  const east=(ya,yb,fins,lvl)=>{
   rv([[x1,ya,z0],[x1,ya,z1],[x1+REV,ya,z1],[x1+REV,ya,z0]],[0,1,0],up,null,lvl);
   rv([[x1,yb,z0],[x1+REV,yb,z0],[x1+REV,yb,z1],[x1,yb,z1]],[0,-1,0],dn,null,lvl);
   rv([[x1,ya,z0],[x1+REV,ya,z0],[x1+REV,yb,z0],[x1,yb,z0]],[0,0,1],C1,null,lvl);
   for(const z of fins){const a=z-LAMA/2,b=z+LAMA/2;
    rv([[x1,ya,a],[x1+REV,ya,a],[x1+REV,yb,a],[x1,yb,a]],[0,0,-1],C0,null,lvl);
    rv([[x1,ya,b],[x1+REV,ya,b],[x1+REV,yb,b],[x1,yb,b]],[0,0,1],C0,null,lvl);
    rv([[x1+REV,ya,a],[x1+REV,ya,b],[x1+REV,yb,b],[x1+REV,yb,a]],[1,0,0],C1,null,lvl)}};
  const mx=[1,2,3].map(i=>x0+(x1-x0)*i/4),mz=[1,2,3].map(i=>z0+(z1-z0)*i/4),mg=[1,2].map(i=>GX+(x0-GX)*i/3);
  north(GX,x0,SL,h,true,false,mg,'g',0,false);                 // galleria
  north(x0,x1,SL,h,false,false,[x0,...mx],null,0,true);        // soggiorno (angolo nord-est tutto vetro)
  east(SL,h,mz,0);
  north(x0,x1,U+SL,U+H2,true,false,mx,null,1,true);            // piano di sopra
  east(U+SL,U+H2,mz,1);
  north(GX,BX,BF+SL,BT,true,true,[1,2].map(i=>GX+(BX-GX)*i/3),'b',1,false); // camera da letto
 }
 function buildWing(sc){
  const P=sc.P,{z0,z1}=ROOM,U=ROOM.h,X0=ROOM.x0,GX=GAL.x0,{BX,BZ0,BZ1,LZ,BF,BT}=WG,SL=WG.SILL,wood=sc.env.style==='wood';
  const tag=(from,zn)=>{for(let i=from;i<sc.faces.length;i++){sc.faces[i].zone=zn;sc.faces[i].lvl=1}};
  const iron=[38,38,42],K=SILLC;
  /* ── vano scala ('s'): terrazzino sul vuoto della galleria, scala fino al pianerottolo, lucernario ── */
  let a=sc.faces.length;
  quad(sc,[[BX,U,BZ0],[BX,U,BZ1],[X0,U,BZ1],[X0,U,BZ0]],P.floor,'floor');
  // v6.16: soletta del terrazzino più spessa (40 cm) con i bordi chiusi
  qo(sc,[[BX,U-.4,BZ0],[X0,U-.4,BZ0],[X0,U,BZ0],[BX,U,BZ0]],dk(P.beam,.9),'solid',[0,0,-1]);
  qo(sc,[[BX,U-.4,BZ1],[X0,U-.4,BZ1],[X0,U,BZ1],[BX,U,BZ1]],dk(P.beam,.85),'solid',[0,0,1]);
  railX(sc,BZ0+.03,BX,X0,U,iron);
  const N=8,rise=(BF-U)/N,run=(LZ-BZ1)/N;
  for(let i=0;i<N;i++){const za=BZ1+i*run,yt=U+(i+1)*rise;box(sc,BX+.02,Math.max(U-.4,yt-rise-.22),za,X0-.02,yt,za+run+.03,[P.floor,dk(P.floor,.6),dk(P.floor,.85),dk(P.floor,.8),P.floor2,P.floor2],'solid','tbnsew')}
  quad(sc,[[BX,BF,LZ],[BX,BF,z1],[X0,BF,z1],[X0,BF,LZ]],P.floor2,'floor');
  box(sc,BX,BF-.25,LZ,X0,BF,z1,[P.floor,dk(P.beam,.85),dk(P.beam,.9),dk(P.beam,.9),dk(P.beam,.88),P.floor],'solid','bse');
  // v6.20 · tolto il muro tra i cabinati e il vano scala: ringhiere sul bordo del solaio, lungo la scala e sul pianerottolo
  qo(sc,[[X0,U-.12,z0],[X0,U-.12,BZ0],[X0,U,BZ0],[X0,U,z0]],dk(P.beam,.9),'solid',[-1,0,0]);   // bordo del solaio sul vuoto della galleria
  railZ(sc,X0-.03,z0,BZ0,U,iron);
  for(let i=0;i<=N;i+=2){const z=BZ1+i*run+.1,y=U+i*rise;box(sc,X0-.05,y,z-.02,X0-.01,y+1,z+.02,iron,'solid','nsew')}
  for(const o of [1,-1])qo(sc,[[X0-.03,U+.96,BZ1],[X0-.03,BF+.96,LZ],[X0-.03,BF+1.02,LZ],[X0-.03,U+1.02,BZ1]],dk(iron,1.25),'solid',[o,0,0]);
  for(const o of [1,-1])qo(sc,[[X0-.03,U+.48,BZ1],[X0-.03,BF+.48,LZ],[X0-.03,BF+.5,LZ],[X0-.03,U+.5,BZ1]],iron,'solid',[o,0,0]);
  railZ(sc,X0-.03,LZ,z1-.02,BF,iron);
const bands=9;for(let i=0;i<bands;i++){const ya=U+(BT-U)*i/bands,yb=U+(BT-U)*(i+1)/bands,c1=i%2?P.wall:P.wall2;
   qo(sc,[[BX,ya,z1],[X0,ya,z1],[X0,yb,z1],[BX,yb,z1]],c1,'wall',[0,0,-1]);
   qo(sc,[[BX,ya,z0],[X0,ya,z0],[X0,yb,z0],[BX,yb,z0]],c1,'wall',[0,0,1]);
}
  // v6.15: niente muro di lato alla scala: ringhiera sul vuoto della galleria
  railZ(sc,BX+.03,BZ0,BZ1,U,iron);
  for(let i=0;i<=N;i+=2){const z=BZ1+i*run+.1,y=U+i*rise;box(sc,BX+.01,y,z-.02,BX+.05,y+1,z+.02,iron,'solid','nsew')}
  for(const o of [1,-1])qo(sc,[[BX+.03,U+.96,BZ1],[BX+.03,BF+.96,LZ],[BX+.03,BF+1.02,LZ],[BX+.03,U+1.02,BZ1]],dk(iron,1.25),'solid',[o,0,0]);
  for(const o of [1,-1])qo(sc,[[BX+.03,U+.48,BZ1],[BX+.03,BF+.48,LZ],[BX+.03,BF+.5,LZ],[BX+.03,U+.5,BZ1]],iron,'solid',[o,0,0]);
  quad(sc,[[BX,BT,z0],[X0,BT,z0],[X0,BT,z1],[BX,BT,z1]],[170,200,215],'glass',{wall:'sky'});
  for(const bz of [z0+.05,-1.4,0,1.4,z1-.05])box(sc,BX,BT-.12,bz-.05,X0,BT,bz+.05,P.frame,'solid','bnsew');
  box(sc,BX-.02,BT-.12,z0,BX+.08,BT,z1,P.frame,'solid','be');box(sc,X0-.05,BT-.12,z0,X0+.05,BT,z1,P.frame,'solid','bew');
  // filo di lampadine a incandescenza sul muro della scala: ganci e campate che si incurvano
  {const hooks=[z0+.05,-1.4,0,1.4,z1-.05],wire=[],bulbs=[],xm=(BX+X0)/2;
   for(let h=0;h<hooks.length-1;h++){const za=hooks[h],zb=hooks[h+1];
    for(let k=0;k<=12;k++){const t=k/12,z=za+(zb-za)*t,y=BT-.14-Math.sin(t*PI)*.55;wire.push([xm+Math.sin(t*PI)*.12*(h%2?1:-1),y,z])}}
   for(let i=1;i<wire.length-1;i+=2)bulbs.push([wire[i][0],wire[i][1]-.05,wire[i][2]]);
   sc.wire=wire;sc.bulbs=bulbs}
  tag(a,'s');
  // v6.16 · il lucernario si allarga di 1 m sopra la stanza del jukebox: nicchia nel soffitto fino al vetro
  {const NX=X0+WG.NW,TOP=ROOM.h+ROOM.h2;a=sc.faces.length;
   for(let i=0;i<3;i++){const ya=TOP+(BT-TOP)*i/3,yb=TOP+(BT-TOP)*(i+1)/3,col=i%2?P.wall:P.wall2;
     qo(sc,[[NX,ya,z0],[NX,ya,z1],[NX,yb,z1],[NX,yb,z0]],col,'wall',[-1,0,0]);
    qo(sc,[[X0,ya,z0],[NX,ya,z0],[NX,yb,z0],[X0,yb,z0]],col,'wall',[0,0,1]);
    qo(sc,[[X0,ya,z1],[NX,ya,z1],[NX,yb,z1],[X0,yb,z1]],col,'wall',[0,0,-1]);}
   qo(sc,[[NX-.002,TOP-.2,z0],[NX-.002,TOP-.2,z1],[NX-.002,TOP,z1],[NX-.002,TOP,z0]],dk(P.beam,.9),'solid',[-1,0,0]); // spigolo del solaio
   quad(sc,[[X0,BT,z0],[NX,BT,z0],[NX,BT,z1],[X0,BT,z1]],[170,200,215],'glass',{wall:'sky'});
   for(const bz of [z0+.05,-1.4,0,1.4,z1-.05])box(sc,X0,BT-.12,bz-.05,NX,BT,bz+.05,P.frame,'solid','bnsew');
   box(sc,NX-.08,BT-.12,z0,NX+.02,BT,z1,P.frame,'solid','bw');
   for(let i=a;i<sc.faces.length;i++)sc.faces[i].lvl=1;
   // pozzo nel tetto alzato sopra il lucernario: le pareti di cemento che si vedono oltre il vetro
   a=sc.faces.length;const RTOP=ROOM.h+ROOM.h2+3.3+4,KC=[[92,92,94],[84,84,87]];
   for(let i=0;i<5;i++){const ya=BT+(RTOP-BT)*i/5,yb=BT+(RTOP-BT)*(i+1)/5,col=KC[i%2];
    qo(sc,[[BX,ya,z0],[BX,ya,z1],[BX,yb,z1],[BX,yb,z0]],col,'wall',[1,0,0],{tex:'concrete'});
    qo(sc,[[NX,ya,z0],[NX,ya,z1],[NX,yb,z1],[NX,yb,z0]],col,'wall',[-1,0,0],{tex:'concrete'});
    qo(sc,[[BX,ya,z0],[NX,ya,z0],[NX,yb,z0],[BX,yb,z0]],col,'wall',[0,0,1],{tex:'concrete'});
    qo(sc,[[BX,ya,z1],[NX,ya,z1],[NX,yb,z1],[BX,yb,z1]],col,'wall',[0,0,-1],{tex:'concrete'});}
   for(let i=a;i<sc.faces.length;i++){sc.faces[i].zone='k';sc.faces[i].lvl=1}}
  // intradosso del terrazzino, visto dalla galleria
  a=sc.faces.length;quad(sc,[[BX,U-.4,BZ0],[X0,U-.4,BZ0],[X0,U-.4,BZ1],[BX,U-.4,BZ1]],P.ceil,'ceil');
  qo(sc,[[BX,U-.4,BZ0],[BX,U-.4,BZ1],[BX,U,BZ1],[BX,U,BZ0]],dk(P.beam,.88),'solid',[-1,0,0]);
  // trave di bordo e mensole di cemento che reggono il terrazzino dal muro
  const CB=[[96,96,98],[78,78,82],[88,88,90],[84,84,86],[90,90,92],[80,80,84]];
  box(sc,BX,U-.75,BZ0,BX+.3,U-.4,BZ1,CB,'solid','bnsew');box(sc,BX+.3,U-.75,BZ0,X0,U-.4,BZ0+.3,CB,'solid','bnsew');
  for(let i=a;i<sc.faces.length;i++)sc.faces[i].zone='g';
  /* ── camera da letto ('b') ── */
  a=sc.faces.length;
  for(let i=0;i<4;i++){const xa=GX+(BX-GX)*i/4,xb=GX+(BX-GX)*(i+1)/4;quad(sc,[[xa,BF,z0],[xa,BF,z1],[xb,BF,z1],[xb,BF,z0]],i%2?P.floor:P.floor2,'floor')}
  quad(sc,[[GX,BT,z0],[BX,BT,z0],[BX,BT,z1],[GX,BT,z1]],P.ceil,'ceil');
  for(const bz of [-1.3,1.1])box(sc,GX,BT-.2,bz-.1,BX,BT,bz+.1,[P.beam,P.beam,dk(P.beam,.9),dk(P.beam,.8),P.beam,P.beam],'solid','bnsew');
  // parete sud con il camino grande il doppio di quello del piano terra
  for(let i=0;i<6;i++){const ya=BF+(BT-BF)*i/6,yb=BF+(BT-BF)*(i+1)/6;qo(sc,[[GX,ya,z0],[BX,ya,z0],[BX,yb,z0],[GX,yb,z0]],i%2?P.wall:P.wall2,'wall',[0,0,1])}
  const cx=(GX+BX)/2;
  box(sc,cx-1.3,BF,z0,cx+1.3,BF+.3,z0+.95,[P.stone,P.stone2],'solid','tnew');
  box(sc,cx-1.15,BF+.3,z0,cx+1.15,BF+2.2,z0+.8,[P.stone,P.stone,P.stone2,P.stone2,P.stone,P.stone],'solid','tnew');
  box(sc,cx-.85,BF+2.2,z0,cx+.85,BT,z0+.6,[P.stone2,P.stone,P.stone2,P.stone2,dk(P.stone,.95),P.stone],'solid','new');
  box(sc,cx-1.25,BF+2.14,z0,cx+1.25,BF+2.3,z0+.98,wood?[96,62,36]:[70,70,70],'solid','tbnew');
  qo(sc,[[cx-1,BF+.42,z0+.802],[cx+1,BF+.42,z0+.802],[cx+1,BF+1.82,z0+.802],[cx-1,BF+1.82,z0+.802]],[18,12,10],'firebox',[0,0,1],{bias:.1,fireAt:[cx,BF+.47,z0+.75],fireK:2});
  sc.bedFire=[cx,BF+.9,z0+1.0];
  // vetrata alle spalle del letto (nord) e vetrata di lato (ovest), da 1 m in su; sotto cemento scuro
  const fr=P.frame,nF=sc.faces.length;
  for(let i=0;i<=3;i++){const x=GX+(BX-GX)*i/3;box(sc,x-.05,BF+SL,z1-.05,x+.05,BT,z1+.05,fr,'solid','nsew')}
  box(sc,GX,BF+SL-.04,z1-.06,BX,BF+SL+.04,z1+.06,fr,'solid','tbns');
  for(let i=nF;i<sc.faces.length;i++)sc.faces[i].shell=true;
  qo(sc,[[GX,BF,z1-.002],[BX,BF,z1-.002],[BX,BF+SL,z1-.002],[GX,BF+SL,z1-.002]],K,'wall',[0,0,-1],{tex:'concrete'});
  for(let i=0;i<6;i++){const ya=BF+(BT-BF)*i/6,yb=BF+(BT-BF)*(i+1)/6;qo(sc,[[GX,ya,z0],[GX,ya,z1],[GX,yb,z1],[GX,yb,z0]],i%2?P.wall:P.wall2,'wall',[1,0,0])} // v6.20: parete ovest piena
  quad(sc,[[BX,BF+SL,z1],[GX,BF+SL,z1],[GX,BT,z1],[BX,BT,z1]],[170,200,215],'glass',{wall:'bn'});
  // v6.20 · la grande libreria della galleria continua nella camera, sulla parete ovest di fronte alla scala che sale
  {const LZ0=-1.82,LZ1=2.12,TOP=BT-.3,D=.34,xf=GX+D,wd2=wood?[[92,60,36],[70,46,28],[84,54,32],[80,52,30],[88,58,34],[76,50,30]]:[[62,60,58],[48,46,44],[56,54,52],[52,50,48],[58,56,54],[50,48,46]];
   box(sc,GX,BF,LZ0-.06,xf,TOP,LZ0,wd2,'solid','tnse');box(sc,GX,BF,LZ1,xf,TOP,LZ1+.06,wd2,'solid','tnse');box(sc,GX,TOP,LZ0-.06,xf+.03,TOP+.08,LZ1+.06,wd2,'solid','tbnse');
   const BC=[[120,40,36],[40,70,110],[46,96,64],[150,120,60],[90,50,100],[180,160,120],[60,60,64],[140,80,40],[30,50,60],[170,60,50]];
   let k=11;for(let y=BF;y<TOP-.3;y+=.42){box(sc,GX,y,LZ0,xf,y+.04,LZ1,wd2,'solid','tbe');
    for(let z=LZ0+.02;z<LZ1-.05;){const w=.18+((k*37)%7)*.03,ht=.26+((k*13)%5)*.022,c=BC[(k*7+Math.floor(y*3))%BC.length];
     qo(sc,[[xf-.04,y+.04,Math.min(z+w,LZ1-.02)],[xf-.04,y+.04,z],[xf-.04,y+.04+ht,z],[xf-.04,y+.04+ht,Math.min(z+w,LZ1-.02)]],c,'solid',[1,0,0],{bias:.04});z+=w+.01;k++}}
   // scala da biblioteca appoggiata
   const lz=-.55;for(const dz of [-.18,.18])qo(sc,[[GX+.95,BF,lz+dz],[xf+.02,TOP-.15,lz+dz],[xf+.05,TOP-.15,lz+dz],[GX+.98,BF,lz+dz]],[70,44,26],'solid',[0,0,dz<0?-1:1]);
   for(let i=1;i<6;i++){const t=i/6;box(sc,GX+.95-(.95-D)*t-.02,BF+(TOP-.15-BF)*t,lz-.18,GX+.95-(.95-D)*t+.02,BF+(TOP-.15-BF)*t+.03,lz+.18,[70,44,26],'solid','tnse')}
   sc.bedLib={x:xf,z0:LZ0,z1:LZ1,y0:BF,top:TOP}}
  // ringhiera al posto del muro, sul vano scala (affaccio sui piani di sotto)
  railZ(sc,BX+.03,z0,LZ,BF,iron);
  // letto matrimoniale con la testata contro la vetrata
  const bx0=-6.75,bx1=-5.35,bz0=.65,bz1=2.75,wd=wood?[[110,72,42],[86,56,32]]:[[64,62,60],[48,46,44]];
  box(sc,bx0,BF,bz0,bx1,BF+.34,bz1,wd,'solid','tnsew');
  box(sc,bx0+.03,BF+.34,bz0+.03,bx1-.03,BF+.55,bz1-.04,[[236,232,224],[210,206,198]],'solid','tnsew');
  box(sc,bx0-.02,BF+.55,bz0,bx1+.02,BF+.62,2.0,[[150,60,52],[120,46,40],[140,54,46],[140,54,46],[130,50,42],[130,50,42]],'solid','tnsew');
  for(const px of [bx0+.1,(bx0+bx1)/2+.03])box(sc,px,BF+.55,2.2,px+.57,BF+.72,2.65,[[246,244,238],[220,218,210]],'solid','tnsew');
  box(sc,bx0-.05,BF,bz1,bx1+.05,BF+1.12,bz1+.1,wd,'solid','tnsew');
  // comodino con abat-jour, tappeto
  box(sc,-7.15,BF,2.2,-6.75,BF+.5,2.7,wd,'solid','tnsew');box(sc,-7.02,BF+.5,2.4,-6.88,BF+.56,2.52,[40,40,40],'solid','tnsew');
  box(sc,-7.1,BF+.56,2.33,-6.8,BF+.8,2.6,[[250,224,170],[255,236,196]],'lamp','tnsew');
  quad(sc,[[-6.9,BF+.012,-.7],[-6.9,BF+.012,.55],[-4.9,BF+.012,.55],[-4.9,BF+.012,-.7]],dk(P.rug,1.05),'rug');
  // poltrona davanti al camino
  box(sc,-6.6,BF,-1.55,-6.0,BF+.42,-.95,[[150,120,90],[120,94,70]],'solid','tnsew');box(sc,-6.6,BF+.42,-.95,-6.0,BF+.95,-.8,[[150,120,90],[120,94,70]],'solid','tnsew');
  tag(a,'b');
  SOLIDW.length=0;SOLIDW.push([bx0-.05,bz0,bx1+.05,bz1+.1],[-7.2,2.15,-6.7,2.75],[cx-1.3,z0,cx+1.3,z0+.98],[-6.65,-1.6,-5.95,-.75],[GX,-1.9,GX+.42,2.2],[GX+.75,-.8,GX+1.05,-.3]);
 }
 function buildGallery(sc){
  const gF0=sc.faces.length;try{buildGallery0(sc)}finally{for(let i=gF0;i<sc.faces.length;i++)if(!sc.faces[i].zone)sc.faces[i].zone='g'}
 }
 function buildGallery0(sc){
  const P=sc.P,{z0,z1,h}=ROOM,X0=GAL.x0,X1=ROOM.x0,wood=sc.env.style==='wood';
  for(let i=0;i<5;i++){const a=X0+(X1-X0)*i/5,b=X0+(X1-X0)*(i+1)/5;quad(sc,[[a,0,z0],[a,0,z1],[b,0,z1],[b,0,z0]],i%2?P.floor:P.floor2,'floor')}
  // v6.15: la galleria sale fino al pavimento della camera da letto (doppia altezza), aperta sulla scala
  {const B=WG.BF-.25;quad(sc,[[X0,B,z0],[WG.BX,B,z0],[WG.BX,B,z1],[X0,B,z1]],P.ceil,'ceil');
   for(let i=0;i<4;i++){const ya=h+(B-h)*i/4,yb=h+(B-h)*(i+1)/4,col=i%2?P.wall:P.wall2;
    qo(sc,[[X0,ya,z0],[X0,ya,z1],[X0,yb,z1],[X0,yb,z0]],col,'wall',[1,0,0]);
    qo(sc,[[X0,ya,z0],[WG.BX,ya,z0],[WG.BX,yb,z0],[X0,yb,z0]],col,'wall',[0,0,1]);
    qo(sc,[[X0,ya,z1],[WG.BX,ya,z1],[WG.BX,yb,z1],[X0,yb,z1]],col,'wall',[0,0,-1]);}
   qo(sc,[[WG.BX,B,z0],[WG.BX,B,z1],[WG.BX,WG.BF,z1],[WG.BX,WG.BF,z0]],dk(P.beam,.9),'solid',[1,0,0]);}
  const bands=7;
  for(let i=0;i<bands;i++){const ya=h*i/bands,yb=h*(i+1)/bands,c1=i%2?P.wall:P.wall2,c2=i%2?P.wall2:P.wall;
   quad(sc,[[X0,ya,z1],[X0,ya,z0],[X0,yb,z0],[X0,yb,z1]],c1,'wall');                 // ovest
   quad(sc,[[X0,ya,z0],[X1,ya,z0],[X1,yb,z0],[X0,yb,z0]],c2,'wall');                 // sud
   const e=X1-.012;                                                                     // retro della parete della casa, col varco
   if(yb<=GAL.dh+.01){wallXHole(sc,e,[-1,0,0],ya,yb,z0,GAL.dz0,c1);quad(sc,[[e,ya,GAL.dz1],[e,ya,z1],[e,yb,z1],[e,yb,GAL.dz1]],c1,'wall')}
   else quad(sc,[[e,ya,z0],[e,ya,z1],[e,yb,z1],[e,yb,z0]],c1,'wall');
  }
  // stipiti e architrave del varco
  const fr=P.frame;box(sc,X1-.08,0,GAL.dz0-.07,X1+.08,GAL.dh,GAL.dz0,fr,'solid','nsew');box(sc,X1-.08,0,GAL.dz1,X1+.08,GAL.dh,GAL.dz1+.07,fr,'solid','nsew');box(sc,X1-.08,GAL.dh-.08,GAL.dz0,X1+.08,GAL.dh,GAL.dz1,fr,'solid','tbew');
  // vetrata nord
  const nF0=sc.faces.length;
  for(let i=0;i<=3;i++){const x=X0+(X1-X0)*i/3;box(sc,x-.05,0,z1-.05,x+.05,h,z1+.05,fr,'solid','nsew')}
  box(sc,X0,WG.SILL-.04,z1-.06,X1,WG.SILL+.04,z1+.06,fr,'solid','tbns');box(sc,X0,h-.08,z1-.06,X1,h,z1+.06,fr,'solid','bns');
  for(let i=nF0;i<sc.faces.length;i++)sc.faces[i].shell=true;
  sillWalls(sc,0,h,true);
  quad(sc,[[X1,WG.SILL,z1],[X0,WG.SILL,z1],[X0,h,z1],[X1,h,z1]],[170,200,215],'glass',{wall:'n'});
  // tappeto e panca davanti al vetro
  quad(sc,[[-6.2,.012,-1.3],[-6.2,.012,1.5],[-3.6,.012,1.5],[-3.6,.012,-1.3]],dk(P.rug,.85),'rug');
  const so=P.sofa,so2=dk(so,.82),lg=wood?[70,48,30]:[60,60,60];
  // v6.12 · niente più panca accanto al ping pong: passaggio libero
  // v5.9.16 · ascensore per l'hangar sotto la montagna (parete ovest della galleria, angolo nord)
  {const x=X0+.015,za=1.62,zb=2.42,H=2.25,st=[150,156,164],st2=[118,124,132],fr2=[60,62,68];
   box(sc,X0,0,za-.12,X0+.1,H+.2,za,fr2,'solid','tnsew');box(sc,X0,0,zb,X0+.1,H+.2,zb+.12,fr2,'solid','tnsew');box(sc,X0,H,za,X0+.1,H+.2,zb,fr2,'solid','tbew');
   const zm=(za+zb)/2;
   quad(sc,[[x+.09,0,zm],[x+.09,0,za],[x+.09,H,za],[x+.09,H,zm]],st,'solid',{bias:.02});
   quad(sc,[[x+.09,0,zb],[x+.09,0,zm],[x+.09,H,zm],[x+.09,H,zb]],st2,'solid',{bias:.02});
   quad(sc,[[x+.1,0,zm+.006],[x+.1,0,zm-.006],[x+.1,H,zm-.006],[x+.1,H,zm+.006]],[30,32,36],'solid',{bias:.04});
   // pulsantiera e indicatore ▼ illuminati
   box(sc,X0,1.05,za-.32,X0+.04,1.45,za-.16,[40,42,48],'solid','tnsew');
   quad(sc,[[X0+.045,1.18,za-.2],[X0+.045,1.18,za-.28],[X0+.045,1.3,za-.28],[X0+.045,1.3,za-.2]],[255,190,90],'solid',{bias:.05,led:1});
   quad(sc,[[X0+.115,H+.06,zm+.08],[X0+.115,H+.06,zm-.08],[X0+.115,H+.15,zm-.08],[X0+.115,H+.15,zm+.08]],[255,120,60],'solid',{bias:.05,led:1});
   sc.elev={x:X0+.1,y:1.2,z:zm};
   if(!SOLID.__elev){SOLID.__elev=1;SOLID.push([X0,za-.15,X0+.35,zb+.15])}}
  // tavolo da ping pong (al posto della mappa stellare): lungo l'asse z, rete a metà
  {const tx0=-5.6,tx1=-4.1,tz0=-2.25,tz1=.49,ty=.76,tm=(tz0+tz1)/2,leg=wood?[70,48,30]:[50,52,56];
   for(const [lx,lz] of [[tx0+.12,tz0+.25],[tx1-.18,tz0+.25],[tx0+.12,tz1-.31],[tx1-.18,tz1-.31]])box(sc,lx,0,lz,lx+.06,ty-.03,lz+.06,leg,'solid','nsew');
   box(sc,tx0,ty-.03,tz0,tx1,ty,tz1,[[26,92,70],[18,64,48]],'solid','tnsew');
   const W=[235,240,235],y=ty+.004,e=.02;
   quad(sc,[[tx0,y,tz0],[tx0,y,tz1],[tx0+e,y,tz1],[tx0+e,y,tz0]],W,'solid',{bias:.06});
   quad(sc,[[tx1-e,y,tz0],[tx1-e,y,tz1],[tx1,y,tz1],[tx1,y,tz0]],W,'solid',{bias:.06});
   quad(sc,[[tx0,y,tz0],[tx0,y,tz0+e],[tx1,y,tz0+e],[tx1,y,tz0]],W,'solid',{bias:.06});
   quad(sc,[[tx0,y,tz1-e],[tx0,y,tz1],[tx1,y,tz1],[tx1,y,tz1-e]],W,'solid',{bias:.06});
   const cx=(tx0+tx1)/2;quad(sc,[[cx-.006,y,tz0],[cx-.006,y,tz1],[cx+.006,y,tz1],[cx+.006,y,tz0]],W,'solid',{bias:.06});
   box(sc,tx0-.05,ty,tm-.008,tx1+.05,ty+.15,tm+.008,[[225,225,225],[200,200,200]],'solid','tnsew');
   for(const px of [tx0-.05,tx1+.03])box(sc,px,ty-.04,tm-.02,px+.02,ty+.16,tm+.02,[40,40,40],'solid','tnsew');
   // racchette e pallina appoggiate
   quad(sc,[[cx-.5,y+.01,tz0+.35],[cx-.5,y+.01,tz0+.5],[cx-.35,y+.01,tz0+.5],[cx-.35,y+.01,tz0+.35]],[200,40,40],'solid',{bias:.08});
   quad(sc,[[cx+.35,y+.01,tz1-.5],[cx+.35,y+.01,tz1-.35],[cx+.5,y+.01,tz1-.35],[cx+.5,y+.01,tz1-.5]],[30,30,30],'solid',{bias:.08});
   box(sc,cx+.1,y,tz0+.7,cx+.14,y+.04,tz0+.74,[250,250,240],'solid','tnsew');
   sc.pong={x:cx,y:ty,z:tm};}
  // v6.19 · grande libreria a tutta altezza sulla parete ovest della galleria, coi libri veri del gioco
  {const LZ0=-2.6,LZ1=1.35,TOP=WG.BF-.4,D=.34,xf=X0+D,wd=sc.env.style==='wood'?[[92,60,36],[70,46,28],[84,54,32],[80,52,30],[88,58,34],[76,50,30]]:[[62,60,58],[48,46,44],[56,54,52],[52,50,48],[58,56,54],[50,48,46]];
   box(sc,X0,0,LZ0-.06,xf,TOP,LZ0,wd,'solid','tnse');box(sc,X0,0,LZ1,xf,TOP,LZ1+.06,wd,'solid','tnse');box(sc,X0,TOP,LZ0-.06,xf+.03,TOP+.08,LZ1+.06,wd,'solid','tbnse');
   const BC=[[120,40,36],[40,70,110],[46,96,64],[150,120,60],[90,50,100],[180,160,120],[60,60,64],[140,80,40],[30,50,60],[170,60,50]];
   let k=0;for(let y=0;y<TOP-.3;y+=.42){box(sc,X0,y,LZ0,xf,y+.04,LZ1,wd,'solid','tbe');
    for(let z=LZ0+.02;z<LZ1-.05;){const w=.18+((k*37)%7)*.03,ht=.26+((k*13)%5)*.022,c=BC[(k*7+Math.floor(y*3))%BC.length];
     qo(sc,[[xf-.04,y+.04,Math.min(z+w,LZ1-.02)],[xf-.04,y+.04,z],[xf-.04,y+.04+ht,z],[xf-.04,y+.04+ht,Math.min(z+w,LZ1-.02)]],c,'solid',[1,0,0],{bias:.04});z+=w+.01;k++}}
   // scala da biblioteca appoggiata
   for(const dz of [-.18,.18])qo(sc,[[X0+1.1,0,-.7+dz],[xf+.02,TOP-.2,-.7+dz],[xf+.05,TOP-.2,-.7+dz],[X0+1.13,0,-.7+dz]],[70,44,26],'solid',[0,0,dz<0?-1:1]);
   for(let i=1;i<9;i++){const t=i/9;box(sc,X0+1.1-(1.1-D)*t-.02,(TOP-.2)*t,-.88,X0+1.1-(1.1-D)*t+.02,(TOP-.2)*t+.03,-.52,[70,44,26],'solid','tnse')}
   sc.bigLib={x:xf,z0:LZ0,z1:LZ1,top:TOP}}
  // lampade a stelo
  for(const [lx,lz] of [[-6.45,-2.1],[-6.9,2.66]]){box(sc,lx-.08,0,lz-.08,lx+.08,.04,lz+.08,[40,40,40],'solid','tnsew');box(sc,lx-.015,.04,lz-.015,lx+.015,1.5,lz+.015,[50,50,50],'solid','nsew');box(sc,lx-.18,1.5,lz-.18,lx+.18,1.76,lz+.18,[[240,214,160],[255,236,190]],'lamp','nsew')}
  // quadro sulla parete sud
  box(sc,-5.9,1.0,z0,-4.1,2.1,z0+.04,fr,'solid','n');
  quad(sc,[[-5.8,1.62,z0+.05],[-4.2,1.62,z0+.05],[-4.2,2.0,z0+.05],[-5.8,2.0,z0+.05]],[230,170,120],'solid',{bias:.06});
  quad(sc,[[-5.8,1.35,z0+.05],[-4.2,1.35,z0+.05],[-4.2,1.62,z0+.05],[-5.8,1.62,z0+.05]],[110,80,120],'solid',{bias:.06});
  quad(sc,[[-5.8,1.1,z0+.05],[-4.2,1.1,z0+.05],[-4.2,1.35,z0+.05],[-5.8,1.35,z0+.05]],[50,70,60],'solid',{bias:.06});
  // pianta
  box(sc,-4.2,0,-2.3,-3.8,.4,-1.95,[[150,90,60],[120,70,45]],'solid','tnsew');
  for(let i=0;i<6;i++){const a=i*TAU/6,lx=-4.0+Math.cos(a)*.18,lz=-2.12+Math.sin(a)*.18;quad(sc,[[-4.0,.4,-2.12],[lx,1.1+R(i+40)*.3,lz],[lx+Math.cos(a+1.4)*.08,.9,lz+Math.sin(a+1.4)*.08]],[60+i*6,120+i*5,60],'leaf')}
  if(!SOLID.__gal){SOLID.__gal=1;SOLID.push([-5.6,-2.25,-4.1,.49],[X0,-2.66,X0+.42,1.41],[X0+.9,-.95,X0+1.2,-.45],[-6.65,-2.3,-6.25,-1.9],[-6.65,1.85,-6.25,2.25],[-4.25,-2.35,-3.75,-1.9])}
 }
 /* ───────── v5.9 · secondo piano: scala, libreria sotto la scala, salotto, tavolo e cabinati anni '80 ─────────
    La scala sale lungo la parete sud da ovest (in basso) a est (in alto). Sotto la parte alta c'è la libreria a
    gradoni. Di sopra: tavolo da pranzo con sei sedie e lampada a sospensione, salotto con divano, tavolino,
    tappeto e cuscini a terra, poltroncina davanti alla vetrata nord-est, tre cabinati da sala giochi. */
 const ST={xa:-2.0,xb:1.5,za:ROOM.z0+.02,zb:ROOM.z0+.88},LIB=[[-1,-.35,.5],[-.35,.3,1.02],[.3,.95,1.54],[.95,1.25,1.98]];
 const stairH=x=>clamp((x-ST.xa)/(ST.xb-ST.xa),0,1)*ROOM.h;
 function qo(sc,pts,col,kind,out,extra){let n=normalOf(pts);if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)pts=pts.slice().reverse();quad(sc,pts,col,kind,extra)}
 const ARCADE=[{z:2.15,body:[28,26,40],side:[200,40,120],mq:[255,80,180],game:0,name:'GALAXY RAID'},{z:1.45,body:[24,30,36],side:[40,170,220],mq:[90,220,255],game:1,name:'MAZE MUNCH'},{z:.8,body:[36,28,24],side:[240,170,40],mq:[255,200,80],game:2,name:'NEON RACER'}];
 // colore medio dello scafo dell'ammiraglia (dallo sprite vero), per dipingere il modellino
 function flagshipTint(){
  try{const sp=spriteForShip(state.ships[0],0),w=sp.width,h=sp.height,d=sp.getContext('2d').getImageData(0,0,w,h).data;let r=0,g=0,b=0,n=0;
   for(let i=0;i<d.length;i+=4)if(d[i+3]>200){r+=d[i];g+=d[i+1];b+=d[i+2];n++}
   if(n){const k=210/Math.max(1,r/n,g/n,b/n);return [r/n*k,g/n*k,b/n*k]}}catch(e){} // tinta schiarita: è un modellino verniciato
  return [150,160,175];
 }
 const MODEL={x:.62,y:LIB[2][2],z:ROOM.z0+.19}; // sopra il ripiano più capiente sotto la scala
 // v6.21 · il modellino è legato alla nave vera: usura dei motori = crepe e un'ala scheggiata; nave perduta = modellino spezzato
 function modelLook(){const sh=state.ships&&state.ships[0],cond=sh&&sh.crew&&sh.crew.condition!=null?sh.crew.condition:100,mb=state.modelBroken,broken=!!(mb&&(state.day-mb.day)<3);
  return {wear:clamp((100-cond)/100,0,1),broken,sig:(sh&&sh.uid)+'|'+Math.floor((100-cond)/20)+'|'+broken}}
 function buildFlagshipModel(sc,P){
  const a0=sc.faces.length,L=modelLook();sc.modelSig=L.sig;
  const {x,y:Y,z}=MODEL,hull0=flagshipTint(),hull=L.broken?dk(hull0,.55):dk(hull0,1-L.wear*.35),lt=dk(hull,1.18),dark=dk(hull,.62),warm=[255,206,140],crack=[22,18,16];
  const B=(x0,y0,z0,x1,y1,z1,col,kind,sides)=>box(sc,x+x0,Y+y0,z+z0,x+x1,Y+y1,z+z1,col,kind,sides);
  B(-.22,0,-.11,.22,.04,.09,dk(P.frame,.7),'solid','tnsew');          // base di legno
  B(-.19,.04,-.09,.19,.052,.07,L.broken?[90,70,50]:warm,L.broken?'solid':'lamp','tnsew'); // piastra luminosa (spenta se la nave è perduta)
  if(L.broken){
   // spezzato in due: la prua resta sull'asta inclinata, la poppa è caduta sulla base
   B(-.015,.052,-.02,.015,.1,0,[60,58,54],'solid','nsew');
   B(-.02,.1,-.035,.18,.15,.035,[lt,dark,hull,hull,lt,dark],'solid');
   B(.18,.11,-.025,.24,.14,.025,[lt,dark,lt,lt,lt,lt],'solid');
   B(.08,.15,-.02,.15,.17,.02,[[90,110,130],[60,80,100]],'solid','tnsew');
   B(-.03,.1,-.036,-.018,.15,.036,crack,'solid','ewns');
   B(-.2,.052,-.05,-.04,.09,.03,[dark,dark,hull,hull,lt,dark],'solid','tnsew');
   B(-.2,.09,-.006,-.15,.13,.006,[lt,dark,hull,hull,lt,dark],'solid','tnsew');
   B(-.12,.052,.04,-.02,.062,.12,[hull,dark,dark,dark,hull,dark],'solid','tnsew');
  }else{
   B(-.015,.052,-.02,.015,.12,0,[60,58,54],'solid','nsew');              // asta
   B(-.2,.12,-.035,.18,.17,.035,[lt,dark,hull,hull,lt,dark],'solid');   // fusoliera
   B(.18,.13,-.025,.24,.16,.025,[lt,dark,lt,lt,lt,lt],'solid');         // prua
   B(.08,.17,-.02,.15,.19,.02,[[150,200,235],[90,130,170]],'solid','tnsew'); // cabina
   if(L.wear>.45){B(-.1,.135,-.14,.04,.15,0,[hull,dark,dark,dark,hull,dark],'solid');B(-.06,.135,0,.04,.15,.09,[hull,dark,dark,dark,hull,dark],'solid')} // ala scheggiata
   else B(-.1,.135,-.14,.04,.15,.14,[hull,dark,dark,dark,hull,dark],'solid'); // ali
   B(-.2,.17,-.006,-.14,.23,.006,[lt,dark,hull,hull,lt,dark],'solid','tnsew'); // deriva
   B(-.215,.125,-.03,-.2,.165,.03,L.wear>.7?[120,80,60]:[255,170,90],L.wear>.7?'solid':'lamp','tnsew'); // ugelli
   if(L.wear>.2){const n=Math.ceil(L.wear*4);for(let i=0;i<n;i++){const cx=-.15+i*.08,y0=.125+((i*7)%3)*.01;
    for(const o of [-1,1])qo(sc,[[x+cx,Y+y0,z+o*.0365],[x+cx+.012,Y+y0,z+o*.0365],[x+cx+.03,Y+y0+.045,z+o*.0365],[x+cx+.018,Y+y0+.045,z+o*.0365]],crack,'solid',[0,0,o],{bias:.03});
    qo(sc,[[x+cx-.01,Y+.1705,z-.02],[x+cx+.03,Y+.1705,z-.02],[x+cx+.03,Y+.1705,z+.02],[x+cx-.01,Y+.1705,z+.02]],crack,'solid',[0,1,0],{bias:.03})}}
  }
  for(let i=a0;i<sc.faces.length;i++){sc.faces[i].model=1;if(sc.faces[i].bias==null)sc.faces[i].bias=.02}
 }
 // se mentre sei nella Fortezza la nave cambia (usura, perdita, nuova ammiraglia) il modellino si aggiorna, con uno schiocco
 setInterval(()=>{try{if(!S||S.modules||!S.faces)return;const L=modelLook();if(S.modelSig==null||L.sig===S.modelSig)return;
  S.faces=S.faces.filter(f=>!f.model);buildFlagshipModel(S,S.P);try{Snd.crash&&Snd.crash(.3,0,6)}catch(e){}}catch(e){}},2000);
 function buildUpper(sc){
  const P=sc.P,{x0,x1,z0,z1,h}=ROOM,H2=ROOM.h2,U=h,wood=sc.env.style==='wood',lv=(from,v)=>{for(let i=from;i<sc.faces.length;i++)sc.faces[i].lvl=v};
  // scala a giorno: dodici pedate, cosciale e corrimano verso la stanza
  let n0=sc.faces.length;const N=12,rise=h/N,run=(ST.xb-ST.xa)/N;
  for(let i=0;i<N;i++){const xa=ST.xa+i*run,yt=(i+1)*rise;box(sc,xa,yt-.1,ST.za,xa+run+.02,yt,ST.zb,[P.floor,dk(P.floor,.6),dk(P.floor,.85),dk(P.floor,.8),P.floor2,P.floor2],'solid','tbnsew')}
  qo(sc,[[ST.xa,0,ST.zb+.01],[ST.xb,h-.3,ST.zb+.01],[ST.xb,h,ST.zb+.01],[ST.xa,.3,ST.zb+.01]],dk(P.frame,1.1),'solid',[0,0,1]);
  for(const i of [1,5,9])box(sc,ST.xa+i*run+.1,(i+1)*rise,ST.zb+.02,ST.xa+i*run+.15,(i+1)*rise+.9,ST.zb+.07,P.frame,'solid','nsew');
  for(const o of [1,-1])qo(sc,[[ST.xa,.9,ST.zb+.045],[ST.xb,h+.9,ST.zb+.045],[ST.xb,h+.96,ST.zb+.045],[ST.xa,.96,ST.zb+.045]],dk(P.frame,1.2),'solid',[0,0,o]);
  lv(n0,2);for(let i=n0;i<sc.faces.length;i++)sc.faces[i].stairs=true;
  // libreria a gradoni sotto la scala
  n0=sc.faces.length;
  const bookCols=[[150,40,40],[40,80,130],[200,170,80],[60,110,70],[120,70,130],[210,200,180],[90,60,40],[30,30,34]];let k=0;
  for(const [a,b,top] of LIB){
   box(sc,a,0,z0,b,top,z0+.38,[P.frame,P.frame,dk(P.frame,.7),P.frame,P.frame,P.frame],'solid','tnew');
   // v5.9b: scaffali pieni zeppi — un ripiano ogni 32 cm, libri dritti e ogni tanto una pila coricata
   for(let y=.08;y<top-.14;y+=.32){box(sc,a+.02,y-.03,z0,b-.02,y,z0+.36,P.frame,'solid','tn');let x=a+.035;
    while(x<b-.05){const rr=R(sc.env.seed+k*3+2),room=top-y-.05;
     if(rr<.12&&b-x>.2){const n=2+(R(sc.env.seed+k*5)*3|0),pw=.16+R(sc.env.seed+k*7)*.05;for(let j=0;j<n;j++){const th=.035+R(sc.env.seed+k*11+j)*.02,yy=y+j*.045;if(yy+th>y+Math.min(.27,room))break;quad(sc,[[x,yy,z0+.34],[x+pw,yy,z0+.34],[x+pw,yy+th,z0+.34],[x,yy+th,z0+.34]],bookCols[(k+j)%bookCols.length],'solid',{bias:.03})}x+=pw+.01;k++;continue}
     const w=.035+R(sc.env.seed+k*3)*.04,hh=Math.min(.2+R(sc.env.seed+k*3+1)*.08,room);if(hh>.1)quad(sc,[[x,y,z0+.34],[x+w,y,z0+.34],[x+w,y+hh,z0+.34],[x,y+hh,z0+.34]],dk(bookCols[k%bookCols.length],.85+R(sc.env.seed+k)*.3),'solid',{bias:.03});x+=w+.004;k++}}
  }
  // v5.9.1: modellino della nave ammiraglia sopra la libreria, su una base che si illumina di luce calda
  buildFlagshipModel(sc,P);
  // soffitto del piano terra con il vano scala, e pavimento del piano di sopra
  const XS=[x0,ST.xa,ST.xa+(ST.xb-ST.xa)*.25,ST.xa+(ST.xb-ST.xa)*.5,ST.xa+(ST.xb-ST.xa)*.75,ST.xb,2.25,x1];
  for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],inHole=a>=ST.xa-.01&&b<=ST.xb+.01,za=inHole?ST.zb:z0;
   quad(sc,[[a,h-.12,za],[b,h-.12,za],[b,h-.12,z1],[a,h-.12,z1]],P.ceil,'ceil');} // v6.17: solaio spesso tra i due piani
  n0=sc.faces.length;
  for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],inHole=a>=ST.xa-.01&&b<=ST.xb+.01,za=inHole?ST.zb:z0;
   quad(sc,[[a,U,za],[a,U,z1],[b,U,z1],[b,U,za]],i%2?P.floor:P.floor2,'floor');}
  quad(sc,[[ST.xa,U-.25,ST.zb],[ST.xb,U-.25,ST.zb],[ST.xb,U,ST.zb],[ST.xa,U,ST.zb]],dk(P.beam,.9),'solid');
  qo(sc,[[ST.xa,U-.25,z0],[ST.xa,U-.25,ST.zb],[ST.xa,U,ST.zb],[ST.xa,U,z0]],dk(P.beam,.9),'solid',[1,0,0]);qo(sc,[[ST.xb,U-.25,z0],[ST.xb,U-.25,ST.zb],[ST.xb,U,ST.zb],[ST.xb,U,z0]],dk(P.beam,.9),'solid',[-1,0,0]); // bordo del solaio sul vano
  // pareti, soffitto e travi di sopra
  const bands=6;
  for(let i=0;i<bands;i++){const ya=U+H2*i/bands,yb=U+H2*(i+1)/bands;
   quad(sc,[[x0,ya,z0],[x1,ya,z0],[x1,yb,z0],[x0,yb,z0]],i%2?P.wall2:P.wall,'wall');}
  // v6.20: niente più muro dietro i cabinati: la stanza si apre sul vano scala dell'ala, con una ringhiera (in buildWing)
quad(sc,[[x0+WG.NW,U+H2,z0],[x1,U+H2,z0],[x1,U+H2,z1],[x0+WG.NW,U+H2,z1]],P.ceil,'ceil'); // v6.16: nicchia verso il lucernario lungo il muro ovest
  for(const bz of [-1.2,1.2])box(sc,x0+WG.NW,U+H2-.2,bz-.1,x1,U+H2,bz+.1,[P.beam,P.beam,dk(P.beam,.9),dk(P.beam,.8),P.beam,P.beam],'solid','bnsew');
  // canna fumaria che attraversa il piano
  // v6.14: la canna fumaria corre nel muro, al suo posto c'è l'arco verso l'ala alta
  // parapetto del vano scala
  for(let x=ST.xa+.1;x<ST.xb-.55;x+=.9)box(sc,x-.025,U,ST.zb-.03,x+.025,U+.95,ST.zb+.02,P.frame,'solid','nsew');
  box(sc,ST.xa,U+.92,ST.zb-.04,ST.xb-.6,U+.98,ST.zb+.03,dk(P.frame,1.2),'solid','tbnsew');
  box(sc,ST.xa-.04,U,ST.za,ST.xa+.03,U+.98,ST.zb,dk(P.frame,1.1),'solid','tbew');
  // tavolo da pranzo, sei sedie, lampada a sospensione
  const tw=wood?[[118,78,46],[92,60,34]]:[[70,70,68],[54,54,52]],ch=wood?[[100,66,40],[80,52,30]]:[[44,44,46],[34,34,36]];
  box(sc,-1.3,U+.7,.7,.7,U+.76,1.7,tw,'solid','tbnsew');
  for(const [lx,lz] of [[-1.22,.78],[.58,.78],[-1.22,1.58],[.58,1.58]])box(sc,lx,U,lz,lx+.06,U+.7,lz+.06,dk(tw[1],.9),'solid','nsew');
  const chair=(cx,cz,face)=>{box(sc,cx-.22,U+.44,cz-.22,cx+.22,U+.49,cz+.22,ch,'solid','tbnsew');
   for(const [dx,dz] of [[-.2,-.2],[.17,-.2],[-.2,.17],[.17,.17]])box(sc,cx+dx,U,cz+dz,cx+dx+.03,U+.44,cz+dz+.03,dk(ch[1],.9),'solid','nsew');
   const bx=face==='n'?[cx-.22,cz-.24,cx+.22,cz-.2]:face==='s'?[cx-.22,cz+.2,cx+.22,cz+.24]:face==='e'?[cx-.24,cz-.22,cx-.2,cz+.22]:[cx+.2,cz-.22,cx+.24,cz+.22];
   box(sc,bx[0],U+.49,bx[1],bx[2],U+1.0,bx[3],ch,'solid','tnsew');};
  sc.chairs=[[-.85,.3,'n'],[.25,.3,'n'],[-.85,2.1,'s'],[.25,2.1,'s'],[1.1,1.2,'w']];
  for(const [cx,cz,f] of sc.chairs)chair(cx,cz,f);
  box(sc,-.32,U+.77,1.12,-.24,U+.95,1.2,[[240,236,220],[220,214,196]],'solid','tnsew');            // candela
  box(sc,-.31,U+1.55,1.14,-.27,U+H2,1.18,[40,40,40],'solid','nsew');                               // cavo
  box(sc,-.55,U+1.4,.95,-.03,U+1.58,1.38,[[250,220,160],[255,236,196]],'lamp','tbnsew');           // paralume
  // salotto: tappeto, divano rivolto a nord, tavolino, cuscini a terra, poltroncina alla vetrata
  quad(sc,[[1.2,U+.012,-.7],[1.2,U+.012,1.45],[2.95,U+.012,1.45],[2.95,U+.012,-.7]],dk(P.rug,1.1),'rug');
  const so=dk(P.sofa,.9),so2=dk(so,.82);
  box(sc,2.0,U,-1.55,2.95,U+.42,-.8,[so,so2,so2,so2,so2,so2],'solid','tnsew');
  box(sc,2.0,U+.42,-1.55,2.95,U+.92,-1.3,[so,so2,so,so2,so2,so2],'solid','tnsew');
  box(sc,1.85,U,-1.55,2.0,U+.65,-.75,[so,so2],'solid','tnsew');
  box(sc,1.75,U+.32,-.05,2.65,U+.4,.6,wood?[[110,72,42],[90,58,32]]:[[60,60,58],[48,48,46]],'solid','tnsew');
  for(const [lx,lz] of [[1.8,0],[2.55,0],[1.8,.5],[2.55,.5]])box(sc,lx,U,lz,lx+.05,U+.32,lz+.05,[60,44,30],'solid','nsew');
  box(sc,1.35,U,.75,1.8,U+.14,1.2,[[170,80,60],[140,60,44]],'solid','tnsew');box(sc,2.0,U,.85,2.45,U+.14,1.3,[[60,100,140],[44,80,110]],'solid','tnsew');
  const ac=[[150,120,90],[120,94,70]];
  box(sc,2.15,U,1.55,2.85,U+.4,2.25,ac,'solid','tnsew');box(sc,2.15,U+.4,1.55,2.85,U+.95,1.7,ac,'solid','tnsew');
  box(sc,2.1,U,1.55,2.2,U+.62,2.25,ac,'solid','tnsew');box(sc,2.8,U,1.55,2.9,U+.62,2.25,ac,'solid','tnsew');
  box(sc,2.25,U+.4,1.75,2.75,U+.46,2.2,[[210,190,160],[180,160,130]],'solid','tnsew');                // coperta piegata
  sc.armchair=[2.5,U+.45,1.95];
  box(sc,2.7,U,-.2,2.78,U+1.4,-.12,[50,50,50],'solid','nsew');box(sc,2.55,U+1.4,-.35,2.93,U+1.65,.03,[[240,214,160],[255,236,190]],'lamp','nsew');
  // tre cabinati anni '80 sulla parete ovest, rivolti a est
  for(const a of ARCADE){const z=a.z,X=x0+.05;
   box(sc,X,U,z-.34,X+.72,U+.95,z+.34,[a.body,dk(a.body,.6),a.side,a.side,a.body,a.body],'solid','tnsew');
   box(sc,X+.62,U+.95,z-.32,X+.86,U+1.02,z+.32,[[30,30,34],[20,20,22]],'solid','tnsew');
   box(sc,X+.7,U+1.02,z-.2,X+.74,U+1.1,z-.16,[20,20,20],'solid','tnsew');
   for(const [bz,bc] of [[.02,[230,40,40]],[.12,[240,200,40]],[.22,[40,160,230]]])box(sc,X+.7,U+1.02,z+bz-.03,X+.76,U+1.05,z+bz+.03,bc,'solid','tnsew');
   box(sc,X,U+.95,z-.34,X+.55,U+1.75,z+.34,[a.body,a.body,a.side,a.side,a.body,a.body],'solid','tnsw');
   box(sc,X,U+1.75,z-.34,X+.75,U+1.98,z+.34,[a.body,a.body,a.mq,a.mq,a.mq,a.body],'marquee','tbnsew');
   quad(sc,[[X+.56,U+1.08,z+.27],[X+.56,U+1.08,z-.27],[X+.56,U+1.66,z-.27],[X+.56,U+1.66,z+.27]],[10,10,14],'screen',{bias:.05,game:a.game,glow:a.mq,mq:a});
  }
  // vetrate del piano di sopra: telaio e lastre
  const fr=P.frame,nF=sc.faces.length;
  for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4;box(sc,x-.05,U,z1-.05,x+.05,U+H2,z1+.05,fr,'solid','nsew')}
  for(let i=0;i<=4;i++){const z=z0+(z1-z0)*i/4;box(sc,x1-.05,U,z-.05,x1+.05,U+H2,z+.05,fr,'solid','nsew')}
  const SL=WG.SILL;box(sc,x0,U+SL-.04,z1-.06,x1,U+SL+.04,z1+.06,fr,'solid','tbns');box(sc,x0,U+H2-.08,z1-.06,x1,U+H2,z1+.06,fr,'solid','bns');
  box(sc,x1-.06,U+SL-.04,z0,x1+.06,U+SL+.04,z1,fr,'solid','tbew');box(sc,x1-.06,U+H2-.08,z0,x1+.06,U+H2,z1,fr,'solid','bew');
  for(let i=nF;i<sc.faces.length;i++)sc.faces[i].shell=true;
  sillWalls(sc,U,H2);
  quad(sc,[[x1,U+SL,z1],[x0,U+SL,z1],[x0,U+H2,z1],[x1,U+H2,z1]],[170,200,215],'glass',{wall:'n2'});
  quad(sc,[[x1,U+SL,z0],[x1,U+SL,z1],[x1,U+H2,z1],[x1,U+H2,z0]],[170,200,215],'glass',{wall:'e2'});
  lv(n0,1);
 }
 /* luce del piano di sopra: lampada sul tavolo, lampada a stelo, schermi dei cabinati, finestre */
 function lightUp(sc,sun,f,cen){
  const w=sc.weather,dayL=sun.dayL*(1-w.storm*.55),U=ROOM.h;
  const pt=(px,py,pz,k,fall)=>{const dx=px-cen[0],dy=py-cen[1],dz=pz-cen[2],d2=dx*dx+dy*dy+dz*dz,dl=Math.sqrt(d2)||1;return k/(1+d2*fall)*(.3+.7*clamp((f.n[0]*dx+f.n[1]*dy+f.n[2]*dz)/dl,0,1))};
  const pend=pt(-.3,U+1.45,1.17,1.1,.35),fl=pt(2.74,U+1.5,-.16,.65,.4);
  let ar=[0,0,0];if(J.cur>=0){const h=(sc.time*60)%360,c3=[.5+.5*Math.cos(h*PI/180),.5+.5*Math.cos((h-120)*PI/180),.5+.5*Math.cos((h-240)*PI/180)],k=pt(-2.4,U+1.1,-1.05,.42,1.6);ar[0]+=k*c3[0];ar[1]+=k*c3[1];ar[2]+=k*c3[2]}
  for(const a of ARCADE){const k=pt(x0a+.7,U+1.35,a.z,.35,1.4);ar[0]+=k*a.mq[0]/255;ar[1]+=k*a.mq[1]/255;ar[2]+=k*a.mq[2]/255}
  const win=dayL*(.35+.4*clamp(-f.n[2]*.7-f.n[0]*.5+.3,0,1))+.05,sky=mix([70,80,110],[230,235,245],sun.dayL);
  const bl=boltLight(sc,sun,f,cen);return [win*sky[0]/255+pend+fl+ar[0]+w.flash*.5+bl*.86+.05,win*sky[1]/255+pend*.8+fl*.82+ar[1]+w.flash*.5+bl*.9+.05,win*sky[2]/255+pend*.55+fl*.55+ar[2]+w.flash*.6+bl+.07];
 }
 const x0a=-3;
 /* schermi dei cabinati: tre giochi animati, disegnati nel quadrilatero dello schermo */
 function drawScreen(c,sc,f,pts){
  const t=sc.time,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),X=Math.min(...xs),Y=Math.min(...ys),W=Math.max(...xs)-X,H=Math.max(...ys)-Y;
  c.save();c.clip();c.fillStyle='#06060c';c.fillRect(X,Y,W,H);
  const px=Math.max(.5,W/28);
  if(f.game===0){for(let r=0;r<3;r++)for(let i=0;i<6;i++){const ox=Math.sin(t*1.2)*W*.12;c.fillStyle=['#ff4fb4','#7cf','#ffe066'][r];c.fillRect(X+W*.12+i*W*.13+ox,Y+H*.12+r*H*.14+((t*2|0)%2)*px,px*2.4,px*1.6)}
   c.fillStyle='#9f9';c.fillRect(X+W*.45+Math.sin(t*.9)*W*.3,Y+H*.84,px*3,px*1.4);c.fillStyle='#fff';c.fillRect(X+W*.5+Math.sin(t*.9)*W*.3,Y+H*(.8-((t*1.5)%1)*.6),px*.6,px*1.6)}
  else if(f.game===1){c.strokeStyle='#3355ff';c.lineWidth=Math.max(.5,px*.7);for(let i=0;i<4;i++)c.strokeRect(X+W*(.08+i*.08),Y+H*(.08+i*.08),W*(.84-i*.16),H*(.84-i*.16));
   c.fillStyle='#ffd23f';const a=(t*.35)%1,gx=X+W*(.12+.76*a),gy=Y+H*.12;c.beginPath();c.arc(gx,gy,px*1.6,.4*Math.abs(Math.sin(t*9)),TAU-.4*Math.abs(Math.sin(t*9)));c.lineTo(gx,gy);c.fill();
   c.fillStyle='#f55';c.fillRect(X+W*(.12+.76*((a+.3)%1)),Y+H*.1,px*2.2,px*2.2);c.fillStyle='#fff';for(let i=0;i<10;i++)c.fillRect(X+W*(.1+i*.08),Y+H*.27,px*.5,px*.5)}
  else{const hz=Y+H*.38;c.fillStyle='#24104a';c.fillRect(X,Y,W,hz-Y);c.fillStyle='#ff5ea0';c.beginPath();c.arc(X+W*.5,hz,W*.16,PI,0);c.fill();c.fillStyle='#0b0418';c.fillRect(X,hz,W,Y+H-hz);
   c.strokeStyle='#d24bff';c.lineWidth=Math.max(.5,px*.5);for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(X+W*.5+i*W*.03,hz);c.lineTo(X+W*.5+i*W*.32,Y+H);c.stroke()}
   for(let i=0;i<5;i++){const k=((t*.8+i/5)%1),y=hz+(Y+H-hz)*k*k;c.beginPath();c.moveTo(X,y);c.lineTo(X+W,y);c.stroke()}
   c.fillStyle='#4ff';c.fillRect(X+W*.44+Math.sin(t*1.3)*W*.15,Y+H*.8,W*.12,H*.07)}
  c.fillStyle='rgba(255,255,255,.04)';for(let y=Y;y<Y+H;y+=Math.max(1,px))c.fillRect(X,y,W,Math.max(.4,px*.3)); // righe del tubo catodico
  c.restore();
 }
 /* ── texture procedurali: venature del legno, cassero del cemento, intonaco, tessuto, roccia ──
    ogni texture copre 2 m × 2 m (128 px al metro) e si applica con una trasformazione affine per faccia */
 const TEX={},TPM=128;
 function texRng(seed){let x=seed|0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)%10000)/10000}}
 function makeTex(name){
  const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d'),r=texRng(name.length*977+name.charCodeAt(0)*31);
  const dot=(x,y,w,h,a,light)=>{c.fillStyle=light?'rgba(255,250,240,'+a+')':'rgba(0,0,0,'+a+')';c.fillRect(x,y,w,h)};
  if(name==='plank'){ // listoni lungo v, giunti sfalsati, venature e nodi
   const pw=32;for(let i=0;i<8;i++){const x=i*pw,tone=r()*.12-.06;dot(x,0,pw,256,Math.abs(tone).toFixed(3),tone>0);
    c.strokeStyle='rgba(40,20,5,.16)';c.lineWidth=1;for(let k=0;k<7;k++){const gx=x+3+r()*(pw-6);c.beginPath();c.moveTo(gx,0);for(let y=0;y<=256;y+=16)c.lineTo(gx+Math.sin(y*.05+k+i)*2.2+(r()-.5)*.8,y);c.stroke()}
    c.strokeStyle='rgba(255,230,190,.07)';for(let k=0;k<4;k++){const gx=x+3+r()*(pw-6);c.beginPath();c.moveTo(gx,0);for(let y=0;y<=256;y+=16)c.lineTo(gx+Math.sin(y*.04+k)*1.8,y);c.stroke()}
    if(r()<.6){const ky=r()*256,kx=x+6+r()*(pw-12);c.strokeStyle='rgba(50,25,8,.35)';for(let k=1;k<4;k++){c.beginPath();c.ellipse(kx,ky,k*1.6,k*3.2,0,0,TAU);c.stroke()}}
    dot(x,0,1.5,256,.45);dot(x+1.5,0,1,256,.08,true);
    const j1=(i*73)%256;dot(x,j1,pw,1.5,.4);dot(x,(j1+128)%256,pw,1.5,.4)}}
  else if(name==='concrete'||name==='ceilc'){ // cassero: impronta delle tavole, pori, fori dei tiranti, colature
   for(let i=0;i<5000;i++){const a=(r()*.09).toFixed(3);dot(r()*256,r()*256,1,1,a,r()<.35)}
   for(let i=0;i<60;i++){dot(r()*256,r()*256,2,2,.22)}
   if(name==='concrete'){for(let y=0;y<256;y+=26){dot(0,y,256,1,.18);dot(0,y+1,256,1,.06,true);for(let x=0;x<256;x+=2)if(r()<.5)dot(x,y+2+r()*22,2,1,.05)}
    for(const [x,y] of [[64,52],[192,52],[64,182],[192,182]]){c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.arc(x+.8,y+.8,2,0,TAU);c.fill()}
    for(let i=0;i<5;i++){const x=r()*256,g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(0,0,0,.08)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,0,3+r()*6,100+r()*150)}}}
  else if(name==='clap'){ // perline orizzontali di legno
   for(let y=0;y<256;y+=21){const tone=r()*.14-.07;dot(0,y,256,21,Math.abs(tone).toFixed(3),tone>0);dot(0,y,256,2,.35);dot(0,y+2,256,1,.1,true);
    c.strokeStyle='rgba(40,20,5,.14)';for(let k=0;k<5;k++){const gy=y+4+r()*14;c.beginPath();c.moveTo(0,gy);for(let x=0;x<=256;x+=16)c.lineTo(x,gy+Math.sin(x*.05+k+y)*1.5);c.stroke()}}}
  else if(name==='fabric'){for(let y=0;y<256;y+=3)dot(0,y,256,1,.09);for(let x=0;x<256;x+=3)dot(x,0,1,256,.06,true);for(let i=0;i<2500;i++)dot(r()*256,r()*256,1,1,(r()*.08).toFixed(3),r()<.5);
   c.strokeStyle='rgba(255,240,220,.12)';c.lineWidth=3;c.strokeRect(14,14,228,228);c.strokeStyle='rgba(0,0,0,.14)';c.lineWidth=2;c.strokeRect(22,22,212,212);
   for(let i=0;i<8;i++){c.save();c.translate(128,128);c.rotate(i*PI/4);c.strokeStyle='rgba(0,0,0,.1)';c.beginPath();c.moveTo(0,20);c.lineTo(10,50);c.lineTo(0,80);c.lineTo(-10,50);c.closePath();c.stroke();c.restore()}}
  else if(name==='grain'){for(let i=0;i<14;i++){const y=r()*256;c.strokeStyle='rgba(30,15,5,'+(.06+r()*.08).toFixed(3)+')';c.lineWidth=.8+r();c.beginPath();c.moveTo(0,y);for(let x=0;x<=256;x+=16)c.lineTo(x,y+Math.sin(x*.03+i)*4);c.stroke()}for(let i=0;i<1500;i++)dot(r()*256,r()*256,1,1,(r()*.05).toFixed(3),r()<.4)}
  else if(name==='speck'){for(let i=0;i<2600;i++)dot(r()*256,r()*256,1,1,(r()*.07).toFixed(3),r()<.45)}
  else if(name==='ripple'){for(let i=0;i<90;i++){const x=r()*256,y=r()*256,l=10+r()*26;c.strokeStyle=r()<.5?'rgba(255,255,255,'+(.08+r()*.12).toFixed(3)+')':'rgba(0,10,20,'+(.1+r()*.12).toFixed(3)+')';c.lineWidth=.8+r()*1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-3-r()*4,x+l,y);c.stroke();c.beginPath();c.moveTo(x+256,y);c.quadraticCurveTo(x+256+l/2,y-4,x+256+l,y);c.stroke()}}
  else if(name==='foam'){for(let k=0;k<9;k++){let x=r()*256,y=r()*256;for(let i=0;i<60;i++){x+=4+r()*5;y+=(r()-.5)*7;const rx=2+r()*7,ry=1+r()*2.5;for(const ox of [0,-256,256])for(const oy of [0,-256,256]){c.fillStyle='rgba(255,255,255,'+(.25+r()*.45).toFixed(3)+')';c.beginPath();c.ellipse(x%256+ox,y%256+oy,rx,ry,0,0,TAU);c.fill()}}}
   for(let i=0;i<500;i++){c.fillStyle='rgba(255,255,255,'+(r()*.35).toFixed(3)+')';c.fillRect(r()*256,r()*256,1.5,1)}}
  else if(name==='rock'){ // roccia: fratture, licheni, sale
   for(let i=0;i<4000;i++){const a=(r()*.12).toFixed(3);dot(r()*256,r()*256,1+(r()<.2),1,a,r()<.35)}
   c.lineWidth=1;for(let i=0;i<22;i++){let x=r()*256,y=r()*256;c.strokeStyle='rgba(0,0,0,'+(.15+r()*.2).toFixed(3)+')';c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(r()-.5)*40;y+=r()*22;c.lineTo(x,y)}c.stroke()}
   for(let i=0;i<30;i++){c.fillStyle='rgba('+(r()<.5?'120,140,90':'200,190,150')+','+(.08+r()*.1).toFixed(3)+')';c.beginPath();c.arc(r()*256,r()*256,2+r()*7,0,TAU);c.fill()}}
  const pat=c.createPattern(cv,'repeat');return TEX[name]={cv,pat};
 }
 const tex=n=>TEX[n]||makeTex(n);
 function texFor(sc,f){
  if(f.tex)return f.tex;
  if(f.kind==='floor')return 'plank';
  if(f.kind==='wall')return sc.env.style==='wood'?'clap':'concrete';
  if(f.kind==='ceil')return sc.env.style==='wood'?'clap':'ceilc';
  if(f.kind==='rug')return 'fabric';
  if(f.kind==='rock'||f.kind==='ground'||f.kind==='path')return 'rock';
  if(f.kind==='stair')return sc.env.style==='wood'?'grain':'speck';
  if(f.kind==='solid'||f.kind==='shell'||f.kind==='outside'||f.kind==='roof'){if(f.texN!==undefined)return f.texN;const c=f.col,sat=Math.max(...c)-Math.min(...c);f.texN=c[0]>c[2]+18&&sat>25?'grain':'speck';if(f.kind==='shell'||f.kind==='roof')f.texN='concrete';return f.texN}
  return null;
 }
 // applica la texture alla faccia il cui percorso è già pronto nel contesto
 function texAffine(c,sc,cen,U,V,name,alpha,du,dv){
  const e=.25,pc=project(sc.cam,cen),pu=project(sc.cam,[cen[0]+U[0]*e,cen[1]+U[1]*e,cen[2]+U[2]*e]),pv=project(sc.cam,[cen[0]+V[0]*e,cen[1]+V[1]*e,cen[2]+V[2]*e]);
  if(!pc||!pu||!pv)return;const ax2=(pu.x-pc.x)/e,ay2=(pu.y-pc.y)/e,bx=(pv.x-pc.x)/e,by=(pv.y-pc.y)/e;if(Math.abs(ax2*by-ay2*bx)<.5)return;
  const u0=cen[0]*U[0]+cen[1]*U[1]+cen[2]*U[2]+(du||0),v0=cen[0]*V[0]+cen[1]*V[1]+cen[2]*V[2]+(dv||0);
  c.save();c.globalAlpha=alpha;c.transform(ax2/TPM,ay2/TPM,bx/TPM,by/TPM,pc.x-ax2*u0-bx*v0,pc.y-ay2*u0-by*v0);c.fillStyle=tex(name).pat;c.fill();c.restore();
 }
 function applyTex(c,sc,f,cen,n,lum,pts){
  const name=texFor(sc,f);if(!name)return;
  if(f.kind==='solid'){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}if((x1-x0)*(y1-y0)<500)return}
  const ax=Math.abs(n[0]),ay=Math.abs(n[1]),U=ay>.7?[1,0,0]:ax>.7?[0,0,1]:[1,0,0],V=ay>.7?[0,0,1]:[0,1,0];
  const e=.25,pc=project(sc.cam,cen),pu=project(sc.cam,[cen[0]+U[0]*e,cen[1]+U[1]*e,cen[2]+U[2]*e]),pv=project(sc.cam,[cen[0]+V[0]*e,cen[1]+V[1]*e,cen[2]+V[2]*e]);
  if(!pc||!pu||!pv)return;
  const ax2=(pu.x-pc.x)/e,ay2=(pu.y-pc.y)/e,bx=(pv.x-pc.x)/e,by=(pv.y-pc.y)/e;if(Math.abs(ax2*by-ay2*bx)<1)return;
  const u0=cen[0]*U[0]+cen[1]*U[1]+cen[2]*U[2],v0=cen[0]*V[0]+cen[1]*V[1]+cen[2]*V[2];
  c.save();c.globalAlpha=clamp(lum*1.05,.18,1)*(f.kind==='solid'?.8:1);c.transform(ax2/TPM,ay2/TPM,bx/TPM,by/TPM,pc.x-ax2*u0-bx*v0,pc.y-ay2*u0-by*v0);c.fillStyle=tex(name).pat;c.fill();c.restore();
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
   w.target=r<(sc.env.seaStack?.72:.45)?.75+Math.random()*.25:r<.75?.35+Math.random()*.3:.05+Math.random()*.2;
   w.fogT=Math.random()<.35?.4+Math.random()*.5:0;
   w.next=40+Math.random()*70;
  }
  w.storm+=(w.target-w.storm)*Math.min(1,dt*.05);
  w.fog+=(w.fogT-w.fog)*Math.min(1,dt*.04);
  w.gust=Math.max(0,w.gust-dt*.4);if(Math.random()<dt*.25)w.gust=Math.random()*(.4+w.storm*.6);
  w.wind=.3+w.storm*.55+w.gust*.5+Math.sin(sc.time*.37)*.08;
  w.flash=Math.max(0,w.flash-dt*2.6);w.glow=Math.max(0,(w.glow||0)-dt*2.2);
  if(w.storm>.55&&Math.random()<dt*(w.storm-.5)*.22){lightning(sc)}
  if(w.bolt){w.boltT-=dt;const tt=sc.time-w.bolt.t0;let I=0;for(const p of w.bolt.pulses)if(tt>=p)I=Math.max(I,Math.exp(-(tt-p)*13));w.bolt.I=I;if(I>(w.glow||0)){w.glow=I;w.glowAz=w.bolt.az}w.flash=Math.max(w.flash,I*(w.bolt.sheet?.45:.6+.4*w.bolt.near));if(w.boltT<=0)w.bolt=null}
 }
 /* fulmini: canale principale ramificato, più colpi di ritorno che fanno pulsare la luce, lampi "a lenzuolo"
    dentro le nubi; il tuono arriva in ritardo secondo la distanza e dalla direzione del fulmine */
 function boltBranch(az,el,dir,len,depth,out){const pts=[[az,el]];let a=az,e=el;
  for(let i=0;i<len;i++){a+=dir*.004+(Math.random()-.5)*.032;e-=.011+Math.random()*.02;pts.push([a,e]);if(e<-.03)break;
   if(depth<2&&i>2&&Math.random()<.13)boltBranch(a,e,(Math.random()<.5?-1:1)*(1.5+Math.random()*2.5),5+(Math.random()*10|0),depth+1,out)}
  out.push({pts,depth});return out}
 function lightning(sc){
  const w=sc.weather,near=Math.random(),sheet=Math.random()<.33,az=sc.cam.yaw+(Math.random()-.5)*(sheet?2.6:1.7);
  const pulses=[0,.07+Math.random()*.05];if(Math.random()<.65)pulses.push(.17+Math.random()*.1);if(Math.random()<.3)pulses.push(.34+Math.random()*.12);
  w.bolt={az,near,sheet,t0:sc.time,pulses,I:0,branches:sheet?[]:boltBranch(az,.42+Math.random()*.14,(Math.random()-.5)*2,44,0,[])};w.boltT=1.2;
  Snd.thunder(sheet?2.4+(1-near)*4:.12+(1-near)*3.4,sheet?.35+near*.3:.55+near*.5,Math.sin(az-sc.cam.yaw),!sheet&&near>.72);
 }
 /* ───────── esterno (sfondo) ───────── */
 function ridgeH(r,az){let h=0,f=1,a=1,n=0;for(let o=0;o<5;o++){const v=1-Math.abs(Math.sin(az*f*2.5+r.seed*.31+o*1.7)*.7+Math.sin(az*f*5.3+r.seed*.17+o)*.3);h+=v*v*a;n+=a;f*=2.07;a*=.48}return r.base+r.amp*(h/n)*1.5}
 /* nuvole vere: sagome morbide fatte di sbuffi, illuminate dall'alto e scure sotto, con bordi sfrangiati */
 const CLOUD_SHAPES=[],cloudTint=new Map();
 function cloudShape(i){if(CLOUD_SHAPES[i])return CLOUD_SHAPES[i];const W=256,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),r=texRng(i*7919+13);
  const n=34+(r()*16|0),flat=H*.78;
  for(let k=0;k<n;k++){const t=r(),x=W*(.12+.76*t),top=Math.sin(t*PI)*(.55+r()*.35),rad=H*(.12+.22*top*(.6+r()*.6)),y=Math.min(flat-rad*.45,flat-top*H*.42+r()*H*.08);
   const g=c.createRadialGradient(x,y,rad*.1,x,y,rad);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,rad,0,TAU);c.fill()}
  // sfrangiatura: piccoli sbuffi sul bordo
  for(let k=0;k<30;k++){const t=r(),x=W*(.1+.8*t),rad=H*(.08+r()*.1),y=flat-rad*.3-Math.sin(t*PI)*H*.25*r();const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
  c.globalCompositeOperation='destination-out';const fb=c.createLinearGradient(0,flat-6,0,H);fb.addColorStop(0,'rgba(0,0,0,0)');fb.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=fb;c.fillRect(0,flat-6,W,H);
  return CLOUD_SHAPES[i]=cv}
 function cloudSprite(k,lit,shd){const si=(k.si??=(k.d*997|0)%7),q=v=>v.map(x=>(x/10|0)*10),key=si+':'+q(lit)+':'+q(shd);let cv=cloudTint.get(key);if(cv)return cv;
  if(cloudTint.size>90)cloudTint.clear();const sh=cloudShape(si);cv=document.createElement('canvas');cv.width=sh.width;cv.height=sh.height;const c=cv.getContext('2d');
  c.drawImage(sh,0,0);c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,0,0,cv.height);g.addColorStop(0,rgb(lit));g.addColorStop(.45,rgb(mix(lit,shd,.35)));g.addColorStop(.85,rgb(shd));c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);
  // volume: rilievo luminoso sugli sbuffi alti
  const rg=c.createRadialGradient(cv.width*.45,cv.height*.25,4,cv.width*.45,cv.height*.3,cv.width*.4);rg.addColorStop(0,rgb(mix(lit,[255,255,255],.25),.45));rg.addColorStop(1,rgb(lit,0));c.fillStyle=rg;c.fillRect(0,0,cv.width,cv.height);
  cloudTint.set(key,cv);return cv}
 const PB={cv:document.createElement('canvas')};
 function drawPixelBolt(c,b,P){
  const I=b.I,PX=Math.max(3,Math.round(RW/150)),gw=Math.ceil(RW/PX),gh=Math.ceil(RH/PX);
  if(PB.cv.width!==gw||PB.cv.height!==gh){PB.cv.width=gw;PB.cv.height=gh;PB.c=PB.cv.getContext('2d');PB.img=PB.c.createImageData(gw,gh)}
  const d=PB.img.data;d.fill(0);
  const put=(x,y,r,g,bl,a)=>{if(x<0||y<0||x>=gw||y>=gh)return;const o=(y*gw+x)*4;if(d[o+3]>=a)return;d[o]=r;d[o+1]=g;d[o+2]=bl;d[o+3]=a};
  // bagliore a blocchi attorno all'origine nella nube
  const o0=P(b.az,b.sheet?.32:(b.branches.length?b.branches[b.branches.length-1].pts[0][1]:.45));
  if(o0){const R=(b.sheet?18:11)*(.6+b.near*.6),cx=o0[0]/PX|0,cy=o0[1]/PX|0;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const k=1-Math.hypot(x,y)/R;if(k<=0)continue;const q=Math.round(k*4)/4;put(cx+x,cy+y,170,175,255,Math.round(q*90*I))}}
  const line=(x0,y0,x1,y1,core,wide)=>{x0|=0;y0|=0;x1|=0;y1|=0;const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
   for(let n=0;n<4000;n++){
    if(wide){put(x0-1,y0,120,130,255,Math.round(150*I));put(x0+1,y0,120,130,255,Math.round(150*I));put(x0,y0-1,120,130,255,Math.round(110*I))}
    put(x0,y0,core[0],core[1],core[2],Math.round(255*Math.min(1,I*1.3)));if(wide>1)put(x0+1,y0,235,240,255,Math.round(230*I));
    if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
  for(const br of b.branches){const pts=br.pts.map(p=>P(p[0],p[1])).filter(Boolean);if(pts.length<2)continue;
   const core=br.depth===0?[255,255,255]:br.depth===1?[215,222,255]:[170,180,255],wide=br.depth===0?(b.near>.6?2:1):0;
   for(let i=1;i<pts.length;i++)line(pts[i-1][0]/PX,pts[i-1][1]/PX,pts[i][0]/PX,pts[i][1]/PX,core,wide);
   if(br.depth===0){const e=pts[pts.length-1],ex=e[0]/PX|0,ey=e[1]/PX|0,R=4+b.near*4|0;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const k=1-Math.hypot(x,y)/R;if(k>0)put(ex+x,ey+y,220,225,255,Math.round(Math.round(k*3)/3*140*I))}}}
  PB.c.putImageData(PB.img,0,0);
  c.save();c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=false;c.drawImage(PB.cv,0,0,gw*PX,gh*PX);c.restore();
 }
 /* ───────── v5.9b · cielo: coltre di nubi omogenea ─────────
    Ispirata a un cielo di stratocumuli al tramonto: un'unica coltre grigio-azzurra con rilievi, zone più sottili
    e luminose, e sotto, all'orizzonte, una fascia arancio-rosa. I colori cambiano col clima del luogo. */
 const DECK_PAL={
  temperate:{shd:[70,80,104],lit:[172,182,204],glow:[252,150,108],sky:[120,150,196]},
  cold:{shd:[90,104,130],lit:[210,222,240],glow:[246,168,196],sky:[150,180,220]},
  desert:{shd:[116,94,88],lit:[234,200,170],glow:[255,148,76],sky:[200,170,150]},
  forest:{shd:[68,82,90],lit:[162,176,178],glow:[242,160,112],sky:[120,150,170]},
  lava:{shd:[56,36,36],lit:[130,90,80],glow:[255,92,40],sky:[120,70,60]},
  gas:{shd:[98,78,124],lit:[214,184,214],glow:[255,170,140],sky:[170,140,200]}};
 function deckTex(sc){
  if(sc.deckTex)return sc.deckTex;
  const N=256,T=new Float32Array(N*N),rr=texRng(sc.env.seed*31+7);
  // rumore a valori periodico (si ripete senza cuciture) sommato su 5 ottave, più onde lunghe per i "rulli" dello strato
  const lat=(n)=>{const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=rr();return g};
  const oct=[[4,.8],[8,1],[16,.75],[32,.5],[64,.28],[128,.12]].map(([n,a])=>({n,a,g:lat(n)}));
  const sm=t=>t*t*(3-2*t);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,ws=0;
   for(const o of oct){const fx=x/N*o.n,fy=y/N*o.n,x0=fx|0,y0=fy|0,tx=sm(fx-x0),ty=sm(fy-y0),n=o.n,x1=(x0+1)%n,y1=(y0+1)%n;
    const a=o.g[y0*n+x0],b=o.g[y0*n+x1],c=o.g[y1*n+x0],d=o.g[y1*n+x1];v+=(a+(b-a)*tx+(c-a+(a-b-c+d)*tx)*ty)*o.a;ws+=o.a}
   v/=ws;const roll=.5+.5*Math.sin((x/N)*TAU*5+v*5.5);T[y*N+x]=v*.85+roll*.15}
  // normalizza 0..1
  let mn=1,mx=0;for(const v of T){if(v<mn)mn=v;if(v>mx)mx=v}for(let i=0;i<T.length;i++)T[i]=(T[i]-mn)/(mx-mn||1);
  const blur=(A,r)=>{const B=new Float32Array(N*N),C2=new Float32Array(N*N),k=2*r+1;
   for(let y=0;y<N;y++){let a=0;for(let x=-r;x<=r;x++)a+=A[y*N+((x+N)%N)];for(let x=0;x<N;x++){B[y*N+x]=a/k;a+=A[y*N+((x+r+1)%N)]-A[y*N+((x-r+N)%N)]}}
   for(let x=0;x<N;x++){let a=0;for(let y=-r;y<=r;y++)a+=B[((y+N)%N)*N+x];for(let y=0;y<N;y++){C2[y*N+x]=a/k;a+=B[((y+r+1)%N)*N+x]-B[((y-r+N)%N)*N+x]}}
   return C2};
  T.m1=blur(T,2);T.m2=blur(T.m1,5);T.m3=blur(T.m2,12);
  return sc.deckTex=T;
 }
 const DK={cv:document.createElement('canvas')};
 function drawDeck(c,sc,sun,top,hor,yH){
  const T=deckTex(sc),N=256,w=sc.weather,cam=sc.cam,e=sc.env;
  const pal=DECK_PAL[e.lava?'lava':e.gas?'gas':e.cold?'cold':e.desert?'desert':e.forest?'forest':'temperate'];
  const dayL=sun.dayL,night=1-dayL,storm=w.storm;
  const lum=.16+.84*dayL;
  let shd=mix(dk(pal.shd,lum),[16,20,32],night*.55),lit=mix(dk(pal.lit,.2+.8*dayL),[34,40,58],night*.5);
  shd=mix(shd,dk([58,62,70],lum),storm*.55);lit=mix(lit,dk([120,126,134],lum),storm*.6);
  if(w.flash>0){shd=mix(shd,[200,205,230],w.flash*.6);lit=mix(lit,[240,242,255],w.flash*.7)}
  const glowK=clamp(sun.dusk*1.15*(1-storm*.55)+(e.lava?.45:0),0,1),glow=pal.glow;
  // fascia calda all'orizzonte dietro le nubi
  if(glowK>.02&&yH>0&&yH<RH*1.5){const g=c.createLinearGradient(0,yH-F*.42,0,yH);g.addColorStop(0,rgb(glow,0));g.addColorStop(.55,rgb(glow,(.6*glowK).toFixed(3)));g.addColorStop(1,rgb(mix(glow,[255,226,150],.5),(.9*glowK).toFixed(3)));c.fillStyle=g;c.fillRect(0,yH-F*.42,RW,F*.42)}
  // copertura: col bel tempo la coltre si apre in squarci, con la burrasca è chiusa e bassa
  const cov=clamp(.5-storm*.62-(e.seaStack?.06:0),-.2,.6);
  const PX=Math.max(2,Math.round(RW/140)),gw=Math.ceil(RW/PX),gh=Math.max(1,Math.min(Math.ceil(RH/PX),Math.ceil(yH/PX)+1));
  if(yH<=0)return;
  // la coltre cambia lentamente: se la camera è ferma si ricalcola un fotogramma sì e uno no
  const keyCam=cam.yaw.toFixed(3)+':'+cam.pitch.toFixed(3)+':'+gh;DK.n=(DK.n||0)+1;
  if(DK.key===keyCam&&DK.n%2&&DK.sc===sc&&!(w.bolt&&w.bolt.I>.02)&&!(w.flash>0)){c.save();c.imageSmoothingEnabled=true;c.drawImage(DK.cv,0,0,gw*PX,gh*PX);c.restore();return}
  DK.key=keyCam;DK.sc=sc;
  if(DK.cv.width!==gw||DK.cv.height!==gh){DK.cv.width=gw;DK.cv.height=gh;DK.c=DK.cv.getContext('2d');DK.img=DK.c.createImageData(gw,gh)}
  const d=DK.img.data;
  const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  sc.deckU=(sc.deckU||0)+w.wind*.0016;sc.deckV=(sc.deckV||0)+w.wind*.0005;
  const sx=Math.sin(sun.az),sz=Math.cos(sun.az),sunUp=Math.max(0,sun.el),ce=Math.cos(sun.el),sdx=Math.sin(sun.az)*ce,sdy=Math.sin(sun.el),sdz=Math.cos(sun.az)*ce;
  const bolt=w.bolt&&w.bolt.I>.02?w.bolt:null,bx=bolt?Math.sin(bolt.az):0,bz=bolt?Math.cos(bolt.az):0;
  const SCL=120,su=sx*2.2,sv=sz*2.2;
  const sampA=(A,u,v)=>{u=((u%N)+N)%N;v=((v%N)+N)%N;const x0=u|0,y0=v|0,fx=u-x0,fy=v-y0,x1=(x0+1)%N,y1=(y0+1)%N;const a=A[y0*N+x0],b=A[y0*N+x1],c2=A[y1*N+x0],dd=A[y1*N+x1];return a+(b-a)*fx+(c2-a+(a-b-c2+dd)*fx)*fy};
  // livello di dettaglio: più la nube è lontana (impronta del pixel grande), più si legge una trama sfocata
  let LV=[T,T.m1,T.m2,T.m3];const samp=(u,v,f)=>{const l=Math.min(2.999,Math.max(0,Math.log2(Math.max(1,f)))),i=l|0,t=l-i;const a=sampA(LV[i],u,v);return t<.02?a:a+(sampA(LV[i+1],u,v)-a)*t};
  for(let j=0;j<gh;j++){const yr=-((j+.5)*PX-RH/2)/F;
   for(let i=0;i<gw;i++){const o=(j*gw+i)*4,xr=((i+.5)*PX-RW/2)/F;
    const vy=yr*cp+sp,zr=-yr*sp+cp,vx=xr*cy+zr*sy,vz=-xr*sy+zr*cy;
    if(vy<=.004){d[o+3]=0;continue}
    const hl=Math.hypot(vx,vz),el=Math.atan2(vy,hl),u=vx/vy,v=vz/vy,dist=hl/vy;
    const tu=u*SCL*.85+sc.deckU*N,tv=v*SCL*1.1+sc.deckV*N;
    // impronta del pixel sulla trama: cresce col quadrato della distanza sul piano delle nubi
    const fp=SCL*PX/F*(1+dist*dist)/Math.max(.05,Math.hypot(vx,vy,vz))*.9;
    const den=samp(tu,tv,fp),rel=den-samp(tu+su*(1+fp*.5),tv+sv*(1+fp*.5),fp);
    let a=clamp((den-cov)/.16,0,1);a=a*a*(3-2*a);
    // lontano la coltre si addensa e sfuma nella foschia
    const hz=clamp((dist-5)/22,0,1);a=Math.max(a,hz*clamp(.85-cov,0,1));
    let k=clamp(.4+rel*5.5+(1-den)*.45,0,1);
    // controluce: bordi sottili verso il sole si accendono
    const toSun=Math.max(0,(vx*sdx+vy*sdy+vz*sdz)/Math.hypot(vx,vy,vz));const sil=Math.pow(toSun,14)*(1-den)*(1-storm*.7)*clamp(sunUp*6+.3,0,1);
    let r=shd[0]+(lit[0]-shd[0])*k,g=shd[1]+(lit[1]-shd[1])*k,b=shd[2]+(lit[2]-shd[2])*k;
    r+=255*sil*1.2;g+=235*sil*1.1;b+=200*sil;
    // pancia delle nubi accesa dalla fascia dell'orizzonte (forte dal lato del sole)
    if(glowK>.01){const side=.35+.65*Math.max(0,(vx*sx+vz*sz)/(hl||1)),gk=glowK*Math.exp(-el*6.5)*side*(1-k*.45);r+=(glow[0]-r)*gk;g+=(glow[1]-g)*gk;b+=(glow[2]-b)*gk}
    if(bolt){const bd=Math.max(0,(vx*bx+vz*bz)/(hl||1)),bk=bolt.I*Math.pow(bd,8)*(bolt.sheet?.9:.6);r+=(236-r)*bk;g+=(238-g)*bk;b+=(255-b)*bk}
    // foschia verso l'orizzonte
    const fz=hz*.75;r+=(hor[0]-r)*fz;g+=(hor[1]-g)*fz;b+=(hor[2]-b)*fz;
    // al tramonto la coltre si solleva dall'orizzonte e lascia vedere la fascia calda (come nella foto di riferimento)
    const open=glowK*Math.exp(-el*11)*.9;
    d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=Math.round(255*a*(1-hz*.25)*(1-open));
   }}
  DK.c.putImageData(DK.img,0,0);
  c.save();c.imageSmoothingEnabled=true;c.drawImage(DK.cv,0,0,gw*PX,gh*PX);c.restore();
 }
 function drawExterior(c,sc,sun){
  const cam=sc.cam,{top,hor}=skyColors(sc,sun),w=sc.weather;
  const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  // proiezione di una direzione (azimut da nord verso est, elevazione)
  const P=(az,el)=>{const ce=Math.cos(el),vx=Math.sin(az)*ce,vy=Math.sin(el),vz=Math.cos(az)*ce,xr=vx*cy-vz*sy,zr=vx*sy+vz*cy,yr=vy*cp-zr*sp,z2=vy*sp+zr*cp;if(z2<.12)return null;return [RW/2+xr/z2*F,RH/2-yr/z2*F]};
  const span=a=>{let d=a-cam.yaw;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<1.5};
  // cielo
  const h0=P(cam.yaw,0),yH=h0?h0[1]:(cam.pitch>0?RH*2:-RH),t1=P(cam.yaw,1.2),yTop=t1?t1[1]:-RH;
  const g=c.createLinearGradient(0,Math.min(yTop,yH-1),0,yH);g.addColorStop(0,rgb(top));g.addColorStop(1,rgb(hor));c.fillStyle=g;c.fillRect(0,0,RW,RH);
  const ovc=clamp((w.storm-.3)/.45,0,1),night=1-sun.dayL,clear=(1-w.storm*.85)*(1-ovc*.95);
   try{window.__fzSkyRing&&window.__fzSkyRing(c,sc,P,sun,clear)}catch(e){} // v6.24: un cingimondo attorno al pianeta della Fortezza si vede in cielo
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
  // v5.9b · niente più nuvolette: una coltre continua di nubi (strato su un piano, in prospettiva), colorata dal clima,
  // con squarci più chiari, ombre morbide, controluce del sole e la fascia calda dell'orizzonte sotto le nubi
  drawDeck(c,sc,sun,top,hor,yH);
  // fulmine in pixel art: canale disegnato pixel per pixel su una griglia grossa, poi ingrandito a blocchi
  if(w.bolt&&w.bolt.I>.02&&span(w.bolt.az))drawPixelBolt(c,w.bolt,P);
  const fogC=mix(hor,[180,184,190],w.fog*.6);
  const landBase=sc.env.pal?(sc.env.cold?mix(sc.env.pal.far,[230,236,244],.5):sc.env.pal.far):sc.env.cold?[230,236,244]:sc.env.desert?[196,140,90]:sc.env.lava?[44,36,36]:sc.env.forest?[52,84,56]:sc.env.gas?[230,190,160]:[96,100,92];
  // mare sotto l'orizzonte
  if(sc.env.coast||sc.env.world==='ocean'||sc.env.gas){
   const seaTone=sc.env.pal?.sea?mix([8,16,30],sc.env.pal.sea,.25+.75*sun.dayL):mix([8,16,30],[40,90,130],sun.dayL);
   const sea=sc.env.gas?mix([150,110,120],fogC,.3):sc.env.seaStack?fogC:mix(seaTone,fogC,.25+w.fog*.4);
   c.fillStyle=rgb(sea);c.fillRect(0,Math.max(0,yH),RW,RH);
   if(sc.env.seaStack&&!sc.outside&&sc.seaY!=null){c.save();drawSea(c,sc,sun,fogC,hor);c.restore()}else{
   c.fillStyle=rgb(mix(sea,[230,240,250],.35),.5);
   for(let i=0;i<70;i++){const el=-.01-Math.pow(R(i*5),2)*.6,az=cam.yaw+(R(i*5+1)-.5)*2.6+Math.sin(sc.time*.8+i)*.01,q=P(az,el);if(!q)continue;c.fillRect(q[0],q[1],2+R(i)*6,1)}
   }
   if(w.bolt&&w.bolt.I>.05&&!w.bolt.sheet&&span(w.bolt.az)){c.fillStyle='rgba(225,228,255,'+(.3*w.bolt.I).toFixed(3)+')';for(let i=0;i<22;i++){const q=P(w.bolt.az+(Math.random()-.5)*.03,-.01-i*.018);if(q)c.fillRect(q[0]-(2+i*.5),q[1],4+i,1)}}
   if(sun.el>-.05&&span(sun.az)){c.fillStyle=rgb([255,220,170],(.35*(1-w.storm*.8)).toFixed(2));for(let i=0;i<24;i++){const q=P(sun.az,-.01-i*.02);if(q)c.fillRect(q[0]-(3+i*.6)+Math.sin(sc.time*3+i)*3,q[1],6+i*1.2,1)}}
  }
  // catene montuose, dalla più lontana
  const ridgePath=(r,L,fn)=>{const pts=[];for(let a=-1.55;a<=1.55;a+=.025){const az=cam.yaw+a;let h=ridgeH(r,az);if(fn)h=fn(az,h);const q=P(az,h);if(q)pts.push(q)}return pts};
  sc.ridges.forEach((r,L)=>{
   if(sc.env.gas||sc.env.seaStack)return;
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
  if(sc.outside){sc.fogC=fogC;return}
  weatherFx(c,sc,sun,fogC);
 }
 function weatherFx(c,sc,sun,fogC){
  const w=sc.weather,cam=sc.cam,cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  const P=(az,el)=>{const ce=Math.cos(el),vx=Math.sin(az)*ce,vy=Math.sin(el),vz=Math.cos(az)*ce,xr=vx*cy-vz*sy,zr=vx*sy+vz*cy,yr=vy*cp-zr*sp,z2=vy*sp+zr*cp;if(z2<.12)return null;return [RW/2+xr/z2*F,RH/2-yr/z2*F]};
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
 function boltLight(sc,sun,f,cen){
  const w=sc.weather,b=w.bolt,gl=w.glow||0;if((!b||b.I<.01)&&gl<.01)return 0;
  const az=b?b.az:(w.glowAz||0),I=Math.max(b?b.I:0,gl*.35),dx=Math.sin(az),dz=Math.cos(az),dy=.35,dl=Math.hypot(dx,dy,dz);
  const face=.3+.7*clamp((f.n[0]*-dx+f.n[1]*.6+f.n[2]*-dz)/dl,0,1)+.5*clamp(-(f.n[0]*dx+f.n[2]*dz),0,1);
  // quanto la luce passa dalle vetrate: più vicino alla vetrata che guarda il fulmine, più luce
  const nw=clamp(dz,0,1)*clamp(1-(ROOM.z1-cen[2])/7,.25,1),ew=clamp(dx,0,1)*clamp(1-(ROOM.x1-cen[0])/8,.25,1),sk=.25;
  const k=(b&&b.sheet?1.1:1.5+(b?b.near:.5)*1.6)*(.4+.6*(1-sun.dayL));
  return I*k*face*(Math.max(nw,ew)+sk);
 }
 function lightAt(sc,sun,f,cen){
  const w=sc.weather,dayL=sun.dayL*(1-w.storm*.55),flick=.82+.18*Math.sin(sc.time*13.1)*Math.sin(sc.time*7.7+1)+.05*Math.sin(sc.time*31);
  const fx=ROOM.x0,fy=.6,fz=0,dx=fx-cen[0],dy=fy-cen[1],dz=fz-cen[2],d2=dx*dx+dy*dy+dz*dz,dl=Math.sqrt(d2)||1;
  const facing=clamp((f.n[0]*dx+f.n[1]*dy+f.n[2]*dz)/dl,0,1);
  const fire=flick*1.6/(1+d2*.35)*(.25+.75*facing);
  const lx=2.52,ly=1.62,lz=-2.08,ex=lx-cen[0],ey=ly-cen[1],ez=lz-cen[2],e2=ex*ex+ey*ey+ez*ez,el=Math.sqrt(e2)||1;
  const lamp=.7/(1+e2*.4)*(.3+.7*clamp((f.n[0]*ex+f.n[1]*ey+f.n[2]*ez)/el,0,1));
  const win=dayL*(.35+.4*clamp(-f.n[2]*.7-f.n[0]*.5+.3,0,1))+.05;
  const sky=mix([70,80,110],[230,235,245],sun.dayL);
  // v5.9.1: luce calda del modellino dell'ammiraglia sulla libreria
  const mx=MODEL.x-cen[0],my=MODEL.y+.1-cen[1],mz=MODEL.z+.26-cen[2],m2=mx*mx+my*my+mz*mz,ml=Math.sqrt(m2)||1;
  const mdl=(.75+.1*Math.sin(sc.time*1.3))/(1+m2*1.8)*(.3+.7*clamp((f.n[0]*mx+f.n[1]*my+f.n[2]*mz)/ml,0,1));
  const bl=boltLight(sc,sun,f,cen),r=win*sky[0]/255+fire*1.0+lamp*1.0+mdl+w.flash*.5+bl*.86,g=win*sky[1]/255+fire*.62+lamp*.82+mdl*.72+w.flash*.5+bl*.9,b=win*sky[2]/255+fire*.32+lamp*.55+mdl*.38+w.flash*.6+bl;
  return [r+.05,g+.05,b+.07];
 }
 function lightWing(sc,sun,f,cen){
  const w=sc.weather,dayL=sun.dayL*(1-w.storm*.55),{BF,BT,BX}=WG;
  const pt=(px,py,pz,k,fall)=>{const dx=px-cen[0],dy=py-cen[1],dz=pz-cen[2],d2=dx*dx+dy*dy+dz*dz,dl=Math.sqrt(d2)||1;return k/(1+d2*fall)*(.3+.7*clamp((f.n[0]*dx+f.n[1]*dy+f.n[2]*dz)/dl,0,1))};
  const flick=.82+.18*Math.sin(sc.time*12.3)*Math.sin(sc.time*6.9+2)+.05*Math.sin(sc.time*29);
  const bf=sc.bedFire||[-5.9,BF+.9,-1.9],fire=pt(bf[0],bf[1],bf[2],2.1*flick,.32);
  let bulbs=0;for(const [z,y] of [[-.9,ROOM.h+2],[.6,ROOM.h+2.3],[1.5,BF+1.6],[2.5,BF+2]])bulbs+=pt(ROOM.x0-.1,y,z,.34,.9);
  const lamp=pt(-6.95,BF+.7,2.45,.55,.8);
  const sky=mix([70,80,110],[230,235,245],sun.dayL),win=dayL*(.3+.35*clamp(f.n[1]*.6+.4,0,1))*(cen[0]>BX?1.1:.9)+.04;
  const bl=boltLight(sc,sun,f,cen)*.7;
  return [win*sky[0]/255+fire+bulbs*1.0+lamp+w.flash*.5+bl*.86+.05,win*sky[1]/255+fire*.6+bulbs*.78+lamp*.85+w.flash*.5+bl*.9+.05,win*sky[2]/255+fire*.3+bulbs*.42+lamp*.6+w.flash*.6+bl+.07];
 }
 function drawBulbs(c,sc,clips,CL){
  const cam=sc.cam,W=sc.wire,B=sc.bulbs;if(!W||!B)return;
  c.save();
  if(clips){for(const k of clips){const ps=k==='void'?CL.void:[CL[k]];if(!ps||!ps[0]){c.restore();return}c.beginPath();for(const pp of ps){c.moveTo(pp[0][0],pp[0][1]);for(let i=1;i<pp.length;i++)c.lineTo(pp[i][0],pp[i][1]);c.closePath()}c.clip()}}
  if(cam.x>ROOM.x0+.02&&!clips){c.restore();return}
  c.strokeStyle='rgba(20,18,16,.85)';c.lineWidth=.8;c.beginPath();let pen=false;
  for(const p of W){const q=project(cam,p);if(!q){pen=false;continue}if(!pen){c.moveTo(q.x,q.y);pen=true}else c.lineTo(q.x,q.y)}c.stroke();
  c.globalCompositeOperation='lighter';
  B.forEach((p,i)=>{const q=project(cam,p);if(!q||q.z>14)return;const r=Math.max(.7,.028*F/q.z),fl=.85+.15*Math.sin(sc.time*3+i*1.7);
   const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r*7);g.addColorStop(0,'rgba(255,190,100,'+(.5*fl).toFixed(3)+')');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.fillRect(q.x-r*7,q.y-r*7,r*14,r*14);
   c.fillStyle='rgba(255,236,190,'+fl.toFixed(3)+')';c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill()});
  c.restore();
 }
 // v6.14 · zone dell'ala alta: chi sta dove vede le altre zone solo attraverso le aperture (arco, vuoto sulla galleria, ringhiera)
 function wingZone(sc){const c=sc.cam;if(sc.outside)return 'o';if(c.x<ROOM.x0){if(c.y<ROOM.h+.15)return 'g';return c.x<WG.BX&&c.y>WG.BF+.8?'b':'s'}return 'h'}
 function wingClips(cam){const U=ROOM.h,{x0,z0,z1}=ROOM,{BX,BZ0,BZ1,BF,BT,AZ0,AZ1}=WG,P=pts=>{const q=clipNear(pts.map(p=>toCam(cam,p)));return q.length>=3?q.map(scr):null};
  const arc=[[x0,U-.12,z0],[x0,U-.12,z1],[x0,BT,z1],[x0,BT,z0]]; // v6.20: parete aperta (ringhiera) tra i cabinati e il vano scala
  const pos=pp=>{if(!pp)return pp;let a=0;for(let i=0;i<pp.length;i++){const p=pp[i],q=pp[(i+1)%pp.length];a+=p[0]*q[1]-q[0]*p[1]}return a<0?pp.slice().reverse():pp};
  const v=[P([[BX,U,z0],[x0,U,z0],[x0,U,BZ0],[BX,U,BZ0]]),P([[BX,U,BZ1],[x0,U,BZ1],[x0,U,z1],[BX,U,z1]]),P([[BX,U,z0],[BX,U,z1],[BX,BF,z1],[BX,BF,z0]])].filter(Boolean).map(pos);
  return {arch:P(arc),void:v.length?v:null,rail:P([[BX,BF,z0],[BX,BF,z1],[BX,BT+.3,z1],[BX,BT+.3,z0]])}}
 function drawInterior(c,sc,sun,only,view){
  const cam=sc.cam,list=[],up=view?view==='u':cam.y>ROOM.h+.15,strict=!!view,wz=view?'v':wingZone(sc),inW=wz==='s'||wz==='b';
  let CL=null;const clipsOk=k=>{CL=CL||wingClips(cam);return k.every(x=>CL[x])};
  for(const f of (sc.pfaces&&sc.pfaces.length?sc.faces.concat(sc.pfaces):sc.faces)){
   if(only&&!only(f))continue;
   const lvl=f.lvl||0;
   const cen=[0,0,0];for(const p of f.pts){cen[0]+=p[0];cen[1]+=p[1];cen[2]+=p[2]}cen[0]/=f.pts.length;cen[1]/=f.pts.length;cen[2]/=f.pts.length;
   let zone=f.zone;if(!zone&&f.kind==='person'&&cen[0]<ROOM.x0)zone='g';
   let clips=null;
   if(inW){
    if(zone==='s')clips=wz==='b'?['rail']:null;
    else if(zone==='b')clips=wz==='s'?['rail']:null;
    else if(zone==='k')clips=wz==='b'?['rail']:null;
    else if(zone==='g')clips=wz==='s'?['void']:['rail','void'];
    else{if(lvl!==1)continue;clips=wz==='b'?['rail','arch']:['arch']}
   }else if(zone==='k'){if(view)continue;if(wz==='h'&&up)clips=null;else if(wz==='g')clips=['void'];else continue;
   }else if(zone==='s'||zone==='b'){
    if(view)continue;
    if(wz==='h'&&up)clips=zone==='s'?['arch']:['arch','rail'];
    else if(wz==='g')clips=zone==='s'?['void']:['void','rail'];
    else continue;
   }else if(zone==='g'&&wz==='h'&&up){clips=['arch','void']}
   else if(!zone&&lvl===1&&wz==='g'&&!view){clips=['void','arch']}
   else{
    if(lvl===1&&!up&&strict)continue;
    if(lvl===0&&up&&(strict||f.kind==='outside'||f.terrace))continue;
   }
   if(clips&&!clipsOk(clips))continue;
   // eliminazione delle facce posteriori (tranne vetro, foglie)
   if(f.kind!=='glass'&&f.kind!=='leaf'){const v=[cam.x-cen[0],cam.y-cen[1],cam.z-cen[2]];if(v[0]*f.n[0]+v[1]*f.n[1]+v[2]*f.n[2]<=0)continue}
   const cp=clipNear(f.pts.map(p=>toCam(cam,p)));if(cp.length<3)continue;
   let depth=0;for(const q of cp)depth+=Math.hypot(q[0],q[1],q[2]);depth/=cp.length;
   depth-=f.bias||0;
   const layer=f.kind==='outside'?0:(f.kind==='floor'||f.kind==='wall'||f.kind==='ceil'||f.kind==='glass')?1:f.kind==='rug'?1.5:2;
   // v6.15: dal piano di sopra, ciò che sta sotto si vede solo dal vano scala; dal piano terra, il piano di sopra solo da lì (niente buchi sul panorama)
   const below=!clips&&!strict&&!zone&&((up&&lvl===2&&Math.max(...f.pts.map(p=>p[1]))<ROOM.h-.01)||(up&&lvl===0)||(!up&&lvl===1&&!(f.kind==='ceil'||f.kind==='wall')));
   list.push({f,cp,depth,cen,layer,below,clips});
  }
  // v5.9c: il vano scala visto dall'alto, per ritagliare i gradini che stanno sotto il pavimento
  let hole=null;if(!strict){const hp=clipNear([[ST.xa,ROOM.h,ROOM.z0],[ST.xb,ROOM.h,ROOM.z0],[ST.xb,ROOM.h,ST.zb],[ST.xa,ROOM.h,ST.zb]].map(p=>toCam(cam,p)));hole=hp.length>=3?hp.map(scr):[]}
  {const w=sc.weather,b=w.bolt;if(b&&b.I>.05&&!sc.outside&&!inW){const fy=up?ROOM.h+.01:.01,hh=up?ROOM.h2:ROOM.h,dx=Math.sin(b.az),dz=Math.cos(b.az),dy=.42,{x0,x1,z0,z1}=ROOM;
   const panes=[];if(dz>.15)for(let i=0;i<4;i++){const a=x0+.1+i*1.5,e=a+1.3;panes.push([[a,fy+.15,z1],[e,fy+.15,z1],[e,fy+hh-.2,z1],[a,fy+hh-.2,z1]])}
   if(dx>.15)for(let i=0;i<3;i++){const a=z0+.1+i*1.65,e=a+1.45;panes.push([[x1,fy+.15,a],[x1,fy+.15,e],[x1,fy+hh-.2,e],[x1,fy+hh-.2,a]])}
   const k=b.I*(b.sheet?.22:.3+b.near*.25)*(.35+.65*(1-sun.dayL));
   for(const pn of panes){let poly=pn.map(p=>{const t=(p[1]-fy)/dy;return [p[0]-dx*t,fy,p[2]-dz*t]});
    for(const [ax,lo,hi] of [[0,x0,x1],[2,z0,z1]]){for(const [lim,sg] of [[lo,1],[hi,-1]]){const o=[];for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length],ia=(A[ax]-lim)*sg>=0,ib=(B[ax]-lim)*sg>=0;if(ia)o.push(A);if(ia!==ib){const t=(lim-A[ax])/(B[ax]-A[ax]);o.push([A[0]+(B[0]-A[0])*t,fy,A[2]+(B[2]-A[2])*t])}}poly=o;if(poly.length<3)break}if(poly.length<3)break}
    if(poly.length<3)continue;const cp=clipNear(poly.map(p=>toCam(cam,p)));if(cp.length>=3)list.push({boltPane:1,cp,layer:1.2,depth:0,k})}}}
  if(!up&&sc.wet>.01){const wz=ROOM.z0+.25+2.3*sc.wet,poly=[[.4,.008,ROOM.z0+.03],[ROOM.x1-.05,.008,ROOM.z0+.03],[ROOM.x1-.05,.008,wz*.8+ROOM.z0*.2],[2.4,.008,wz],[1.2,.008,wz*.9+ROOM.z0*.1],[.4,.008,wz*.6+ROOM.z0*.4]];const cp=clipNear(poly.map(p=>toCam(cam,p)));if(cp.length>=3)list.push({puddle:1,cp,layer:1.6,depth:0})}
  list.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);
  for(const it of list){
   if(it.puddle){const pp=it.cp.map(scr),k=sc.wet;c.save();c.beginPath();c.moveTo(pp[0][0],pp[0][1]);for(let i=1;i<pp.length;i++)c.lineTo(pp[i][0],pp[i][1]);c.closePath();
    c.fillStyle='rgba(28,40,56,'+(.32*k).toFixed(3)+')';c.fill();c.clip();c.globalCompositeOperation='lighter';
    const xs=pp.map(p=>p[0]),ys=pp.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    for(let i=0;i<7;i++){const yy=y0+(y1-y0)*((i+.5)/7)+Math.sin(sc.time*1.7+i)*2;c.fillStyle='rgba(190,215,240,'+(.08*k).toFixed(3)+')';c.fillRect(x0,yy,(x1-x0),1.2)}
    c.restore();continue}
   if(it.boltPane){const pp=it.cp.map(scr);c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(pp[0][0],pp[0][1]);for(let i=1;i<pp.length;i++)c.lineTo(pp[i][0],pp[i][1]);c.closePath();c.fillStyle='rgba(200,212,255,'+Math.min(.6,it.k).toFixed(3)+')';c.fill();c.restore();continue}
   const drawIt=()=>{
   const f=it.f,pts=it.cp.map(scr);
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();
   if(f.img){const I=f.img,cx=(f.pts[0][0]+f.pts[2][0])/2,cz=(f.pts[0][2]+f.pts[2][2])/2;if((sc.cam.x-cx)*f.n[0]+(sc.cam.z-cz)*f.n[2]<=0)return;const Q=f.pts.map(p=>project(sc.cam,p));if(Q.some(q=>!q))return;const a=[Q[2].x,Q[2].y],b=[Q[3].x,Q[3].y],d=[Q[1].x,Q[1].y];c.save();c.transform((b[0]-a[0])/I.width,(b[1]-a[1])/I.width,(d[0]-a[0])/I.height,(d[1]-a[1])/I.height,a[0],a[1]);c.imageSmoothingEnabled=false;if(f.alpha!=null)c.globalAlpha=f.alpha;c.drawImage(I,0,0);c.restore();return}
   if(f.kind==='glass'){drawGlass(c,sc,sun,f,pts);return}
   if(f.kind==='lamp'){c.fillStyle=rgb([255,226,170]);c.fill();return}
   if(f.kind==='screen'){drawScreen(c,sc,f,pts);return}
   if(f.kind==='neon'||f.kind==='jpanel'||f.kind==='jglass'){drawJukeFace(c,sc,f,pts);return}
   if(f.kind==='marquee'){c.fillStyle=rgb(mix(f.col,[255,255,255],.15));c.fill();return}
   if(f.kind==='firebox'){c.fillStyle='#120a06';c.fill();c.save();c.clip();drawFlames(c,sc,pts,f);c.restore();return}
   if(f.kind==='doorgap'){if(!sc.doorOpen)return;const sk=skyColors(sc,sun),ys=pts.map(p=>p[1]),g=c.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys));g.addColorStop(0,rgb(sk.top));g.addColorStop(.75,rgb(sk.hor));g.addColorStop(1,rgb(dk(sc.fogC||sk.hor,.55)));c.fillStyle=g;c.fill();return}
   let L=(f.zone==='s'||f.zone==='b'||f.zone==='k')?lightWing(sc,sun,f,it.cen):(f.lvl===1)?lightUp(sc,sun,f,it.cen):lightAt(sc,sun,f,it.cen);
   if(f.kind==='outside'||f.rev){const d=sun.dayL*(1-sc.weather.storm*.5);L=[.15+d*.7+sc.weather.flash,.15+d*.7+sc.weather.flash,.18+d*.75+sc.weather.flash]}
   const col=[f.col[0]*Math.min(1.35,L[0]),f.col[1]*Math.min(1.35,L[1]),f.col[2]*Math.min(1.35,L[2])];
   if(f.alpha!=null&&f.alpha<1){c.globalAlpha=f.alpha;c.fillStyle=rgb(col);c.fill();c.globalAlpha=1;return}
   c.fillStyle=rgb(col);c.fill();
   if(f.kind!=='person'&&sc.texOn!==false)applyTex(c,sc,f,it.cen,f.n,(L[0]+L[1]+L[2])/3,pts);
   if(f.kind==='person'){c.strokeStyle=rgb(col);c.lineWidth=.5;c.stroke()}
   if((f.kind==='floor'||f.kind==='wall')&&!f.sub){c.strokeStyle=rgb(dk(col,.82),.6);c.lineWidth=1;c.stroke()}
   if(f.kind==='rug'){c.strokeStyle=rgb(dk(col,1.25),.5);c.lineWidth=2;c.stroke()}
   };
   if(it.clips){c.save();for(const k of it.clips){const ps=k==='void'?CL.void:[CL[k]];c.beginPath();for(const pp of ps){c.moveTo(pp[0][0],pp[0][1]);for(let i=1;i<pp.length;i++)c.lineTo(pp[i][0],pp[i][1]);c.closePath()}c.clip()}drawIt();c.restore();continue}
   if(it.below){if(!hole||hole.length<3)continue;c.save();c.beginPath();c.moveTo(hole[0][0],hole[0][1]);for(let i=1;i<hole.length;i++)c.lineTo(hole[i][0],hole[i][1]);c.closePath();c.clip();drawIt();c.restore()}else drawIt();
  }
  if(inW){sc.catScreen=null;try{drawBulbs(c,sc,wz==='b'?['rail']:null,CL||(CL=wingClips(cam)))}catch(e){}if(wz==='b'&&sc.catMode==='bed')try{drawCat(c,sc,sun)}catch(e){}return}
  try{if(!view&&(wz==='g'||(wz==='h'&&up)))drawBulbs(c,sc,wz==='g'?['void']:['arch'],CL||(CL=wingClips(cam)))}catch(e){}
  {const cy=catPt(sc)[1],cl=cy>ROOM.h-.1?1:cy>1.3?2:0;if(cl===2||(cl===1)===up)drawCat(c,sc,sun);else sc.catScreen=null}
  if(!up)drawSteam(c,sc);
  if(!up&&!view)drawGift(c,sc);
  if(!up&&!view&&sc.blown&&sc.doorOpen){ // raffiche di pioggia e foglie che entrano dalla porta spalancata
   const st=sc.weather.storm,n=Math.round(18+st*60);c.save();c.lineWidth=1;
   for(let i=0;i<n;i++){const ph=(sc.time*(.9+(i%5)*.13)+i*.618)%1,x=1.35+((i*37)%100)/100*.9+Math.sin(sc.time*3+i)*.15,y=.1+((i*53)%100)/100*2.0-ph*.6,z=ROOM.z0+.05+ph*2.6;
    const q=project(cam,[x,y,z]),q2=project(cam,[x-.03,y+.08,z-.12]);if(!q||!q2)continue;
    c.strokeStyle=st>.3?'rgba(200,215,235,'+(.5*(1-ph)).toFixed(2)+')':'rgba(150,130,90,'+(.6*(1-ph)).toFixed(2)+')';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q2.x,q2.y);c.stroke()}
   c.restore()}
  if(!view)drawPeopleFx(c,sc);
  if(!view)try{drawElevSign(c,sc)}catch(e){}
  if(!view)try{drawStageFx(c,sc)}catch(e){}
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
 /* fuoco realistico: brace pulsante, ciocchi carbonizzati con crepe incandescenti, lingue di fiamma a strati
    (nucleo quasi bianco, corpo arancio, punte rosse che si staccano), base azzurrina, scintille che salgono a spirale */
 // v6.17 · fiamme come un'immagine nel vano del focolare: lingue sinuose con le punte verso l'alto, sempre visibili
 function drawFlames(c,sc,pts,f){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),X=Math.min(...xs),Y=Math.min(...ys),W=Math.max(...xs)-X,H=Math.max(...ys)-Y,t=sc.time+(f.gal?1.7:0);
  if(W<2||H<2)return;
  const base=Y+H*.9,bg=c.createLinearGradient(0,Y,0,Y+H);bg.addColorStop(0,'#0c0604');bg.addColorStop(.7,'#3a1606');bg.addColorStop(1,'#7a2e0a');c.fillStyle=bg;c.fillRect(X,Y,W,H);
  c.save();c.globalCompositeOperation='lighter';
  const gl=c.createRadialGradient(X+W/2,base,0,X+W/2,base,W*.6);gl.addColorStop(0,'rgba(255,140,40,.55)');gl.addColorStop(1,'rgba(255,80,10,0)');c.fillStyle=gl;c.fillRect(X,Y,W,H);
  const tongue=(cx,w,h,ph,cols,a)=>{const sw=Math.sin(t*3.1+ph)*w*.55,sw2=Math.sin(t*4.7+ph*1.7)*w*.35,tip=base-h*(.82+.18*Math.sin(t*6+ph*2.3));
   const g=c.createLinearGradient(0,base,0,tip);g.addColorStop(0,cols[0]);g.addColorStop(.45,cols[1]);g.addColorStop(1,cols[2]);c.fillStyle=g;c.globalAlpha=a;
   c.beginPath();c.moveTo(cx-w/2,base);c.bezierCurveTo(cx-w*.6+sw2,base-h*.35,cx-w*.15+sw,base-h*.7,cx+sw*1.3,tip);c.bezierCurveTo(cx+w*.2+sw,base-h*.65,cx+w*.6+sw2,base-h*.3,cx+w/2,base);c.closePath();c.fill()};
  const N=9;for(let i=0;i<N;i++){const u=(i+.5)/N,cx=X+W*(.1+.8*u),h=H*(.45+.4*Math.sin(Math.PI*u))*(.8+.2*Math.sin(t*2.3+i*1.9));
   tongue(cx,W*.17,h,i*1.37,['rgba(255,120,30,.95)','rgba(230,60,10,.7)','rgba(160,20,0,0)'],.8)}
  for(let i=0;i<6;i++){const u=(i+.5)/6,cx=X+W*(.2+.6*u),h=H*(.3+.28*Math.sin(Math.PI*u))*(.85+.15*Math.sin(t*3.3+i));
   tongue(cx,W*.11,h,i*2.1+5,['rgba(255,250,210,1)','rgba(255,200,60,.85)','rgba(255,120,20,0)'],.9)}
  c.globalAlpha=1;
  for(let i=0;i<10;i++){const k=(t*.6+i*.137)%1,ex=X+W*(.2+.6*((i*.618)%1))+Math.sin(t*2+i)*W*.05,ey=base-k*H*.95;c.fillStyle='rgba(255,'+(150+((i*40)%100))+',60,'+(1-k).toFixed(2)+')';c.fillRect(ex,ey,Math.max(1,W*.012),Math.max(1,W*.012))}
  c.restore();
  // ceppi in controluce
  c.fillStyle='#1a0f08';for(const [u,w] of [[.28,.34],[.58,.32]]){c.beginPath();c.ellipse(X+W*u+W*w/2-W*.1,base+H*.03,W*w/2,H*.045,-.08,0,TAU);c.fill()}
 }
 function drawFire(c,sc,at,k){
  const q=project(sc.cam,at||[-2.45,.3,0]);if(!q)return;
  const s=F/q.z*(k||1),t=sc.time,X=q.x,Y=q.y,N=(i,a,b,k)=>Math.sin(t*a+i*1.7)*.5+Math.sin(t*b+i*3.1+1)*.3+Math.sin(t*k+i*.7)*.2;
  // fondo del focolare annerito, scaldato dal fuoco
  const bg=c.createRadialGradient(X,Y-.15*s,0,X,Y-.15*s,.75*s);bg.addColorStop(0,'rgba(120,48,16,.9)');bg.addColorStop(.6,'rgba(40,16,8,.9)');bg.addColorStop(1,'rgba(10,6,4,1)');c.fillStyle=bg;c.fillRect(X-s,Y-1.2*s,2*s,1.4*s);
  // letto di brace
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<36;i++){const u=((i*.618)%1-.5)*.86,v=(i*.37)%1*.05,b=.55+.45*N(i,3.1,5.7,1.3),r=(.012+(i%5)*.004)*s;
   c.fillStyle='rgba(255,'+(70+b*120|0)+','+(10+b*30|0)+','+(.35+.5*b).toFixed(2)+')';c.beginPath();c.arc(X+u*s,Y+(.01-v)*s,r,0,TAU);c.fill()}
  c.restore();
  // ciocchi: legno carbonizzato con crepe che pulsano
  const log=(cx,cy,len,th,rot,k)=>{c.save();c.translate(X+cx*s,Y+cy*s);c.rotate(rot);
   const g=c.createLinearGradient(0,-th*s/2,0,th*s/2);g.addColorStop(0,'#5a3a26');g.addColorStop(.5,'#2a1810');g.addColorStop(1,'#120a06');c.fillStyle=g;
   c.beginPath();c.ellipse(0,0,len*s/2,th*s/2,0,0,TAU);c.fill();
   c.fillStyle='#6a4a30';c.beginPath();c.ellipse(len*s/2-.01*s,0,.012*s+th*s*.18,th*s/2,0,0,TAU);c.fill();
   c.globalCompositeOperation='lighter';for(let j=0;j<5;j++){const b=.5+.5*N(j+k*7,4.3,2.1,7.7),x0=(-.4+j*.18)*len*s;c.strokeStyle='rgba(255,'+(90+b*110|0)+',30,'+(.25+.6*b).toFixed(2)+')';c.lineWidth=Math.max(.6,.008*s);c.beginPath();c.moveTo(x0,-th*s*.1);c.lineTo(x0+.05*len*s,th*s*.25);c.lineTo(x0+.02*len*s,th*s*.4);c.stroke()}
   c.restore()};
  log(-.04,-.04,.78,.11,-.1,0);log(.03,-.1,.72,.1,.16,1);log(0,-.16,.5,.085,-.04,2);
  // fiamme
  c.save();c.globalCompositeOperation='lighter';
  const tongue=(x0,w,h,i,cols,al)=>{const sw=N(i,6.3,9.1,2.7)*.06*s,top=Y-.12*s-h*s,mid=Y-.12*s-h*s*.45;
   const g=c.createLinearGradient(0,Y-.08*s,0,top);g.addColorStop(0,cols[0]);g.addColorStop(.35,cols[1]);g.addColorStop(.75,cols[2]);g.addColorStop(1,'rgba(160,30,10,0)');
   c.globalAlpha=al;c.fillStyle=g;c.beginPath();const bx=X+x0*s;c.moveTo(bx-w*s/2,Y-.06*s);
   c.bezierCurveTo(bx-w*s*.75,mid,bx+sw*.4-w*s*.15,top+h*s*.25,bx+sw,top);
   c.bezierCurveTo(bx+sw*.4+w*s*.15,top+h*s*.25,bx+w*s*.75,mid,bx+w*s/2,Y-.06*s);c.closePath();c.fill()};
  for(let i=0;i<9;i++){const x0=(-.34+i*.085)+N(i,1.3,2.2,.7)*.02,h=(.32+.26*(1-Math.abs(x0)*1.8))*(.75+.35*N(i,7.3,4.1,11.3));
   tongue(x0,.15,h,i,['rgba(255,170,60,.9)','rgba(255,110,25,.7)','rgba(200,50,15,.4)'],.55);
   tongue(x0,.08,h*.72,i+20,['rgba(255,250,220,.95)','rgba(255,215,120,.8)','rgba(255,140,40,.4)'],.7);}
  // punte che si staccano e salgono
  if(sc.fire.length<40&&Math.random()<.5)sc.fire.push({x:(Math.random()-.5)*.5,y:.25+Math.random()*.15,vy:.35+Math.random()*.3,life:0,max:.35+Math.random()*.3,w:.025+Math.random()*.03});
  for(let i=sc.fire.length-1;i>=0;i--){const p=sc.fire[i];p.life+=1/60;p.y+=p.vy/60;p.x+=Math.sin(t*7+i)*.002;if(p.life>p.max){sc.fire.splice(i,1);continue}
   const k=p.life/p.max;c.globalAlpha=(1-k)*.5;c.fillStyle=k<.4?'#ffb050':'#e04a18';c.beginPath();c.ellipse(X+p.x*s,Y-(p.y+.1)*s,p.w*s*(1-k*.6),p.w*s*2*(1-k*.4),0,0,TAU);c.fill()}
  c.globalAlpha=1;
  // base azzurrina dove il gas brucia meglio
  for(let i=0;i<4;i++){const x0=-.25+i*.17;c.fillStyle='rgba(90,140,255,'+(.12+.08*N(i,5,3,8)).toFixed(2)+')';c.beginPath();c.ellipse(X+x0*s,Y-.12*s,.06*s,.025*s,0,0,TAU);c.fill()}
  // bagliore e scintille a spirale
  const gl=c.createRadialGradient(X,Y-.25*s,0,X,Y-.25*s,.95*s);const fl=.8+.2*N(0,9,13,5);gl.addColorStop(0,'rgba(255,150,60,'+(.32*fl).toFixed(2)+')');gl.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=gl;c.fillRect(X-s,Y-1.2*s,2*s,1.7*s);
  for(let i=0;i<9;i++){const k=((t*.55+i*.137)%1),px=X+(Math.sin(i*3+t*2+k*6)*.12+((i*.29)%1-.5)*.4)*s,py=Y-(.12+k*.75)*s;c.fillStyle='rgba(255,'+(170+k*60|0)+',110,'+(1-k).toFixed(2)+')';c.fillRect(px,py,Math.max(1,.006*s),Math.max(1,.006*s))}
  c.restore();
 }
 function drawSteam(c,sc){
  const q=project(sc.cam,[.2,.55,.85]);if(!q)return;const s=F/q.z;
  for(let i=0;i<5;i++){const k=((sc.time*.25+i/5)%1);c.fillStyle='rgba(235,235,240,'+(.22*(1-k)).toFixed(2)+')';c.beginPath();c.arc(q.x+Math.sin(sc.time*1.5+i*2)*.03*s*(1+k*2),q.y-k*.35*s,(.012+k*.03)*s,0,TAU);c.fill()}
 }
 /* ───────── il gatto ───────── */
 const CAT=[.5,.47,-.25],catPt=sc=>sc&&sc.catPos||CAT;
 // v6.4 · insegna «HANGAR» luminosa sopra l'ascensore, distesa sulla parete in prospettiva
 let elevSignCv=null;
 function drawElevSign(c,sc){
  const E=sc.elev;if(!E||sc.outside||sc.cam.y>ROOM.h||sc.cam.x>ROOM.x0+.4)return;
  if(!elevSignCv){elevSignCv=document.createElement('canvas');elevSignCv.width=160;elevSignCv.height=32;const k=elevSignCv.getContext('2d');
   k.fillStyle='rgba(20,18,16,.92)';k.fillRect(0,0,160,32);k.strokeStyle='rgba(255,170,80,.55)';k.lineWidth=2;k.strokeRect(2,2,156,28);
   k.font='bold 20px monospace';k.textAlign='center';k.textBaseline='middle';k.shadowColor='#ffa040';k.shadowBlur=8;k.fillStyle='#ffd08a';k.fillText('HANGAR',80,17);k.shadowBlur=0;k.fillText('HANGAR',80,17)}
  const x=E.x+.03,y0=2.5,y1=2.72,w=.4,za=E.z-w,zb=E.z+w;
  const A=project(sc.cam,[x,y1,za]),B=project(sc.cam,[x,y1,zb]),C=project(sc.cam,[x,y0,za]);
  if(!A||!B||!C||A.z>9)return;
  // la parete guarda verso +x: da dentro la galleria zb sta a sinistra
  const W=elevSignCv.width,H=elevSignCv.height;
  c.save();c.setTransform((B.x-A.x)/W,(B.y-A.y)/W,(C.x-A.x)/H,(C.y-A.y)/H,A.x,A.y);
  c.globalAlpha=clamp(1.4-A.z*.12,.3,1);c.drawImage(elevSignCv,0,0);c.restore();
 }
 window.__fzSky=()=>{try{if(!S)return null;const sun=sunState(S);return {...skyColors(S,sunState(S)),sun,env:S.env,storm:S.weather.storm,time:S.time}}catch(e){return null}};
 function drawCat(c,sc,sun){
  if(sc.catMode==='lap'){sc.catScreen=null;return}
  const CP=catPt(sc),q=project(sc.cam,CP);if(!q){sc.catScreen=null;return}
  const s=F/q.z,K=sc.cat,t=sc.time,breath=1+Math.sin(t*(sc.petting>0?2.2:1.6))*.035,L=CP[1]>ROOM.h-.1?lightUp(sc,sun,{n:[0,1,0]},CP):lightAt(sc,sun,{n:[0,1,0]},CP),lt=c2=>[c2[0]*Math.min(1.3,L[0]+.15),c2[1]*Math.min(1.3,L[1]+.15),c2[2]*Math.min(1.3,L[2]+.15)];
  sc.catScreen={x:q.x,y:q.y-.12*s,r:.28*s};
  c.save();
  if(sc.catWalk){c.translate(q.x,q.y);drawCatWalk(c,sc,s,lt);c.restore();return}
  if(sc.catMode==='sofa'&&sc.cam.z<-.5){const a=project(sc.cam,[-1.25,.95,-.48]),b=project(sc.cam,[1.15,.95,-.48]);if(a&&b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,ux=dx/l*1e4,uy=dy/l*1e4;c.beginPath();c.moveTo(a.x-ux,a.y-uy);c.lineTo(b.x+ux,b.y+uy);c.lineTo(b.x+ux+uy,b.y+uy-ux);c.lineTo(a.x-ux+uy,a.y-uy-ux);c.closePath();c.clip()}}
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
  // musetto bianco (e un po' di bianco sul petto)
  c.fillStyle=rgb(lt(K.muzzle||K.belly));c.beginPath();c.ellipse(hx,hy+.035*s,.055*s,.04*s,0,0,TAU);c.fill();
  c.beginPath();c.moveTo(hx-.018*s,hy+.005*s);c.lineTo(hx,hy-.045*s);c.lineTo(hx+.018*s,hy+.005*s);c.closePath();c.fill();
  c.beginPath();c.ellipse(hx+.04*s,hy+.1*s,.06*s,.05*s,0,0,TAU);c.fill();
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
  stepCatAI(sc,dt);const CP=catPt(sc),d=sc.catMode==='lap'?.4:Math.hypot(sc.cam.x-CP[0],sc.cam.z-CP[2])+Math.abs(sc.cam.y-1.62-CP[1]+.4);petBtn.style.display=d<2.3&&!sc.onSt&&!sc.outside&&!sc.catWalk?'block':'none';
  const lap=sc.catMode==='lap';
  Snd.purr(clamp(.1+sc.petting*.8,0,1)*(lap?2.4:1)/(1+d*d*.25),sc.petting>0);
  sc.meowT=(sc.meowT??(15+Math.random()*25))-dt;
  if(sc.meowT<=0){sc.meowT=60;if(!sc.outside&&!sc.party){const q=project(sc.cam,CP);try{Snd.meow(clamp(.5/(1+d*d*.12),.06,.5),q?(q.x/RW-.5)*1.6:0)}catch(e){}}}
 }
 /* ── Micu: alla festa guarda tutti dall'alto di un cabinato e ogni tanto scende a mangiare dalla ciotola;
    quando sei solo ti si siede in grembo se sei seduto, o accanto a te se stai in piedi ── */
 const BOWL=[-2.55,.06,2.05];
 function catRoute(sc,from,to){
  const lv=p=>p[1]>ROOM.h-.3?1:0,U=ROOM.h,pts=[];
  if(lv(from)!==lv(to)){const top=[ST.xb+.3,U,-2.05],bot=[ST.xa-.35,0,-2.05];if(lv(from)===1)pts.push(top,[ST.xb-.1,U-.05,-2.05],[ST.xa+.15,.1,-2.05],bot);else pts.push(bot,[ST.xa+.15,.1,-2.05],[ST.xb-.1,U-.05,-2.05],top)}
  pts.push(to);return pts;
 }
 function catGo(sc,to,mode){const from=catPt(sc).slice();if(Math.hypot(from[0]-to[0],from[1]-to[1],from[2]-to[2])<.05){sc.catMode=mode;return}
  // salto giù da un mobile: prima a terra lì sotto
  const pre=[];if(from[1]>.6&&from[1]<ROOM.h-.3||from[1]>ROOM.h+.6){const fy=from[1]>ROOM.h-.3?ROOM.h:0;pre.push([from[0]+.5,fy,from[2]])}
  const end=to[1]>.6&&to[1]<ROOM.h-.3||to[1]>ROOM.h+.6?[[to[0]+.5,to[1]>ROOM.h-.3?ROOM.h:0,to[2]],to]:[to];
  const mid=catRoute(sc,pre.length?pre[pre.length-1]:from,end[0]);
  sc.catPath=pre.concat(mid.slice(0,-1),end);sc.catNextMode=mode;sc.catMode='walk';sc.catPos=from;
 }
 function stepCatAI(sc,dt){
  sc.catPos=sc.catPos||CAT.slice();sc.catMode=sc.catMode||'sofa';sc.catT=(sc.catT||0)-dt;
  if(sc.lie){sc.lie.t0=sc.lie.t0||performance.now();if(!sc.lie.catOn&&performance.now()-sc.lie.t0>2200&&!sc.party){sc.lie.catOn=true;try{toast('🐈 '+sc.catName+' salta sul letto e si acciambella accanto a te')}catch(e){}}if(sc.lie.catOn){sc.catWalk=false;sc.catPath=null;sc.catMode='bed';sc.catPos=sc.lie.cat.slice()}return}
  if(sc.catMode==='bed'){sc.catMode='beside';sc.catT=3}
  if(sc.sit&&!sc.party&&!sc.outside&&sc.catMode!=='lap'){sc.catSitT=(sc.catSitT??2.5)-dt;if(sc.catSitT<=0){sc.catMode='lap';sc.catWalk=false;sc.catPath=null;sc.catSitT=null;toast('🐈 '+sc.catName+' ti salta in grembo')}}else if(!sc.sit)sc.catSitT=null;
  if(sc.catMode==='lap'&&sc.sit)return;
  if(sc.catMode==='walk'&&sc.catPath&&sc.catPath.length){
   const p=sc.catPos,q=sc.catPath[0],dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],d=Math.hypot(dx,dy,dz),st=Math.min(d,dt*(Math.abs(dy)>.5&&Math.hypot(dx,dz)<.8?3:1.15));
   if(d<.02){p[0]=q[0];p[1]=q[1];p[2]=q[2];sc.catPath.shift();if(!sc.catPath.length){sc.catMode=sc.catNextMode||'sofa';sc.catWalk=false;sc.catT=sc.catMode==='bowl'?7+Math.random()*4:4}}
   else{p[0]+=dx/d*st;p[1]+=dy/d*st;p[2]+=dz/d*st;sc.catWalk=true;sc.catDir=dx}
   return;
  }
  sc.catWalk=false;
  const U=ROOM.h,party=!!sc.party,arc=ARCADE[1];
  if(sc.outside){return}
  if(party){
   if(sc.catMode==='bowl'){if(sc.catT<=0)catGo(sc,[-2.72,U+1.99,arc.z],'arcade');return}
   if(sc.catMode!=='arcade'){catGo(sc,[-2.72,U+1.99,arc.z],'arcade');sc.catT=50+Math.random()*40;return}
   if(sc.catT<=0)catGo(sc,BOWL.slice(),'bowl');return;
  }
  // da solo (o con Lira): grembo se sei seduto, accanto a te se stai in piedi
  if(sc.sit){if(sc.catMode!=='lap'){if(sc.catT<=0){sc.catMode='lap';sc.catLook=0;sc.catLookTarget=0}}return}
  if(sc.catMode==='lap'){sc.catMode='beside';sc.catPos=[sc.cam.x+Math.cos(sc.cam.yaw)*.5,sc.cam.y>U?U:0,sc.cam.z-Math.sin(sc.cam.yaw)*.5];sc.catT=3;return}
  if(sc.catMode==='bowl'&&sc.catT>0)return;
  const fl=sc.onSt?null:(sc.level?U:0);if(fl==null)return;
  const want=[clamp(sc.cam.x+Math.cos(sc.cam.yaw)*.55+Math.sin(sc.cam.yaw)*.45,ROOM.x0+.3,ROOM.x1-.3),fl,clamp(sc.cam.z-Math.sin(sc.cam.yaw)*.55+Math.cos(sc.cam.yaw)*.45,ROOM.z0+.3,ROOM.z1-.3)];
  const p=catPt(sc),catFl=p[1]>U-.3?U:0;
  // v6.4 · Micu ti raggiunge solo quando cambi piano (o quando ti siedi): per il resto se ne sta dove si trova
  if(catFl!==fl&&sc.catT<=0){catGo(sc,want,'beside');sc.catT=2}
 }
 function drawCatWalk(c,sc,s,lt){
  const K=sc.cat,t=sc.time,dir=(project(sc.cam,[sc.catPos[0]+(sc.catDir||0),sc.catPos[1],sc.catPos[2]])||{x:0}).x<0?1:1,ph=t*9;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,.01*s,.28*s,.05*s,0,0,TAU);c.fill();
  c.strokeStyle=rgb(lt(K.b));c.lineWidth=.04*s;c.lineCap='round';
  for(const [x0,k] of [[-.14,0],[-.08,PI],[.1,PI*.5],[.16,PI*1.5]]){const sw=Math.sin(ph+k)*.05;c.beginPath();c.moveTo(x0*s,-.1*s);c.lineTo((x0+sw)*s,0);c.stroke()}
  c.fillStyle=rgb(lt(K.a));c.beginPath();c.ellipse(0,-.13*s,.22*s,.075*s,0,0,TAU);c.fill();
  c.strokeStyle=rgb(lt(K.b));c.lineWidth=.045*s;c.beginPath();c.moveTo(.2*s,-.15*s);c.quadraticCurveTo(.32*s,-.3*s,.26*s,-.38*s+Math.sin(t*3)*.02*s);c.stroke();
  const hx=-.24*s,hy=-.2*s;c.fillStyle=rgb(lt(K.a));c.beginPath();c.ellipse(hx,hy,.09*s,.075*s,0,0,TAU);c.fill();
  for(const sx of [-1,1]){c.beginPath();c.moveTo(hx+sx*.03*s,hy-.05*s);c.lineTo(hx+sx*.08*s,hy-.13*s);c.lineTo(hx+sx*.085*s,hy-.03*s);c.fill()}
  c.fillStyle=rgb(lt(K.muzzle||K.belly));c.beginPath();c.ellipse(hx-.02*s,hy+.03*s,.05*s,.035*s,0,0,TAU);c.fill();
  c.fillStyle='#d8c040';for(const sx of [-1,1]){c.beginPath();c.ellipse(hx+sx*.035*s,hy-.005*s,.016*s,.012*s,0,0,TAU);c.fill()}
  sc.catScreen=null;
 }
 // Micu in grembo: in basso al centro, sotto al libro se leggi
 function drawLapCat(c,sc,sun){
  const K=sc.cat,t=sc.time,s=RW*1.05,x=RW*.5,y=RH+RW*.04,br=1+Math.sin(t*(sc.petting>0?2.2:1.6))*.03,L=lightAt(sc,sun,{n:[0,1,0]},[sc.cam.x,sc.cam.y-.8,sc.cam.z]),lt=c2=>[c2[0]*Math.min(1.3,L[0]+.2),c2[1]*Math.min(1.3,L[1]+.2),c2[2]*Math.min(1.3,L[2]+.2)];
  c.save();c.translate(x,y);
  c.fillStyle=rgb(lt(K.a));c.beginPath();c.ellipse(0,-.08*s,.3*s*br,.14*s*br,0,0,TAU);c.fill();
  c.fillStyle=rgb(lt(K.b),.55);for(let i=0;i<4;i++){c.beginPath();c.ellipse((-.15+i*.1)*s,-.17*s,.03*s,.06*s,.4,0,TAU);c.fill()}
  c.strokeStyle=rgb(lt(K.b));c.lineWidth=.06*s;c.lineCap='round';c.beginPath();c.moveTo(.27*s,-.06*s);c.quadraticCurveTo(.3*s,.02*s,.05*s,.0);c.stroke();
  const hx=-.22*s,hy=-.12*s;c.fillStyle=rgb(lt(K.a));c.beginPath();c.ellipse(hx,hy,.1*s,.08*s,-.3,0,TAU);c.fill();
  for(const sx of [-1,1]){c.beginPath();c.moveTo(hx+sx*.03*s,hy-.06*s);c.lineTo(hx+sx*.08*s,hy-.14*s);c.lineTo(hx+sx*.09*s,hy-.03*s);c.fill()}
  c.fillStyle=rgb(lt(K.muzzle));c.beginPath();c.ellipse(hx-.01*s,hy+.03*s,.055*s,.04*s,0,0,TAU);c.fill();
  c.strokeStyle='rgba(30,20,20,.8)';c.lineWidth=Math.max(1,.008*s);for(const sx of [-1,1]){c.beginPath();c.arc(hx+sx*.035*s,hy-.005*s,.016*s,.2,PI-.2);c.stroke()}
  if(sc.petting>0){const k=(Math.sin(sc.petStroke)*.5+.5),px=(-.18+k*.34)*s,py=(-.2+Math.sin(k*PI)*.02)*s;
   c.fillStyle='rgba(230,190,160,.95)';c.beginPath();c.ellipse(px,py,.08*s,.04*s,-.15,0,TAU);c.fill();for(let i=0;i<4;i++){c.beginPath();c.ellipse(px+(.045+i*.013)*s,py+(-.022+i*.013)*s,.04*s,.012*s,.5,0,TAU);c.fill()}}
  c.fillStyle='rgba(255,240,220,.55)';c.font=Math.max(7,.03*s)+'px monospace';c.textAlign='center';c.fillText(sc.petting>0?'♥ prrr':'prrr',.1*s,-.27*s-((t*.5)%1)*.05*s);
  c.restore();
  sc.catScreen={x:x-.05*s,y:y-.1*s,r:.25*s};
 }
 /* ───────── movimento ───────── */
 const SOLID=[[ROOM.x0-.65,-.98,ROOM.x0,.98],[-1.5,-.8,1.4,.2],[-.65,.5,.65,1.2],[ROOM.x0,-1,ROOM.x0+.7,1.45],[ST.xa+.35,ROOM.z0,.2,ST.zb],[.2,ROOM.z0,1.6,ROOM.z0+.4],[2.4,-2.3,2.75,-1.85],[2.3,1.85,2.8,2.35],[-1.85,.45,-1.05,1.35]];
 const SOLID1=[[ROOM.x0,.4,ROOM.x0+.85,2.55],[ROOM.x0,-1.5,ROOM.x0+.7,-.6],[-1.45,.05,1.35,2.35],[1.85,-1.6,2.95,-.75],[1.7,-.1,2.7,.65],[2.1,1.5,2.95,2.45],[-2.0,ROOM.z0,.9,ST.zb+.07]];
 // v6.14 · camminare nell'ala alta: terrazzino, scala, pianerottolo, camera da letto (in salita e in discesa)
 function wingFloor(x,z){const {BX,BZ1,LZ,BF}=WG,U=ROOM.h;if(x<BX-.02)return BF;if(z<=BZ1)return U;if(z>=LZ)return BF;return U+(z-BZ1)/(LZ-BZ1)*(BF-U)}
 function wingOk(x,z){const {BX,BZ0,BZ1,LZ,AZ0,AZ1}=WG,X0=ROOM.x0,GX=GAL.x0,{z0,z1}=ROOM,m=.22;
  const inR=(a,b,c2,d)=>x>=a&&x<=c2&&z>=b&&z<=d;
const ok=inR(X0-.3,WG.PZ0,X0+.35,WG.PZ1)||inR(BX+m,BZ0+m,X0-m,BZ1+.02)||inR(BX+m,BZ1-.02,X0-m,LZ+.02)||inR(BX-.4,LZ-.02,X0-m,z1-m)||inR(GX+m,z0+m,BX-m,z1-m);
  if(!ok)return false;
  if(x<BX)for(const [a,b,c2,d] of SOLIDW){const p=.14;if(x>a-p&&x<c2+p&&z>b-p&&z<d+p)return false}
  return true}
 function stepWing(sc,vx,vz,dt){
  const cam=sc.cam;let nx=cam.x+vx*dt,nz=cam.z+vz*dt;
if(nx>ROOM.x0+.3&&nz>WG.PZ0-.04&&nz<WG.PZ1+.04){sc.wing=false;sc.level=1;cam.x=Math.min(nx,ROOM.x1-.3);cam.z=nz;cam.y=ROOM.h+1.62;return}
  if(!wingOk(nx,nz)){if(wingOk(nx,cam.z))nz=cam.z;else if(wingOk(cam.x,nz))nx=cam.x;else{nx=cam.x;nz=cam.z}}
  const moving=Math.hypot(nx-cam.x,nz-cam.z)>1e-4;cam.x=nx;cam.z=nz;
  sc.bob=(sc.bob||0)+(moving?dt*7:0);cam.y=wingFloor(cam.x,cam.z)+1.62+(moving?Math.sin(sc.bob)*.02:0);
 }
 function stepMove(sc,dt){
  const cam=sc.cam,sp=1.4,fx=Math.sin(cam.yaw),fz=Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  let vx=(fx*-joy.y+rx*joy.x)*sp,vz=(fz*-joy.y+rz*joy.x)*sp;
  if(keys.w)vx+=fx*sp,vz+=fz*sp;if(keys.s)vx-=fx*sp,vz-=fz*sp;if(keys.d)vx+=rx*sp,vz+=rz*sp;if(keys.a)vx-=rx*sp,vz-=rz*sp;
  if(keys.ArrowLeft)cam.yaw-=dt*1.6;if(keys.ArrowRight)cam.yaw+=dt*1.6;
  sc.level=sc.level||0;
  if(sc.lie&&window.__fzBed){window.__fzBed.step(sc,dt);return}
  if(sc.wing){stepWing(sc,vx,vz,dt);return}
  // v6.14: dal piano di sopra, attraverso l'arco, si passa all'ala alta
  if(sc.level===1&&!sc.onSt&&!sc.sit){const tx=cam.x+vx*dt,tz=cam.z+vz*dt;if(tx<ROOM.x0+.32&&tz>WG.PZ0&&tz<WG.PZ1&&vx<0){sc.wing=true;stepWing(sc,vx,vz,dt);return}}
  let nx=clamp(cam.x+vx*dt,ROOM.x0+.3,ROOM.x1-.3),nz=clamp(cam.z+vz*dt,ROOM.z0+.3,ROOM.z1-.3);
  // v5.9.13: galleria a ovest, raggiungibile dal varco in fondo alla parete ovest
  if(sc.level===0&&!sc.onSt){const tx=cam.x+vx*dt,tz=cam.z+vz*dt,inGal=cam.x<ROOM.x0+.25,door=tz>GAL.dz0+.1&&tz<GAL.dz1-.1;
   if(inGal||(tx<ROOM.x0+.3&&door)){nx=clamp(tx,GAL.x0+.3,ROOM.x1-.3);nz=clamp(tz,ROOM.z0+.3,ROOM.z1-.3);
    if(nx>ROOM.x0-.3&&nx<ROOM.x0+.3)nz=clamp(nz,GAL.dz0+.1,GAL.dz1-.1)}}
  if(sc.sit){const st=sc.sit;if(keys.w||keys.s||keys.a||keys.d){standUp();return}cam.x=st.x;cam.z=st.z;cam.y=st.lvl*ROOM.h+st.seat+.74;return}
  // v5.9: in fondo alla scala c'era una «barriera invisibile»: appena scesi si veniva rimessi sulla scala (che blocca il
  // movimento verso la stanza) e da lì si riscendeva, all'infinito. Ora si sale solo attraversando davvero il primo gradino
  // o entrando di lato dai gradini bassi, e dai primi gradini si può scendere di lato verso la stanza.
  if(sc.onSt){
   if(nx>ST.xb+.05){sc.onSt=false;sc.level=1}
   else if(nx<ST.xa-.05){sc.onSt=false;sc.level=0}
   else if(nx<ST.xa+.35&&nz>ST.zb-.15&&vz>0){sc.onSt=false;sc.level=0}
   else nz=clamp(nz,ST.za+.25,ST.zb-.15);
  }
  else if(sc.level===0&&nz<ST.zb&&nz>ST.za&&((cam.x<ST.xa-.02&&nx>=ST.xa-.02)||(nx>=ST.xa-.02&&nx<ST.xa+.35&&nz<ST.zb-.2&&cam.z>=ST.zb-.2))){sc.onSt=true;nz=clamp(nz,ST.za+.25,ST.zb-.15)}
  else if(sc.level===1&&nz<ST.zb+.05&&nx<ST.xb&&nx>ST.xb-.4&&cam.x>=ST.xb-.05){sc.onSt=true;nz=clamp(nz,ST.za+.25,ST.zb-.15)}
  if(!sc.onSt)for(const [a,b,c2,d] of (sc.level?SOLID1:SOLID)){const pad=.14;if(nx>a-pad&&nx<c2+pad&&nz>b-pad&&nz<d+pad){if(!(cam.x>a-pad&&cam.x<c2+pad))nx=cam.x;else nz=cam.z}}
  const moving=Math.hypot(nx-cam.x,nz-cam.z)>1e-4;cam.x=nx;cam.z=nz;
  sc.bob=(sc.bob||0)+(moving?dt*7:0);const fy=sc.onSt?stairH(cam.x):sc.level*ROOM.h;cam.y=fy+1.62+(moving?Math.sin(sc.bob)*.02:0);
 }
 /* ───────── audio sintetizzato (v5.8: stereo, riverbero, mare, interno ovattato) ─────────
    Tutto generato al volo con Web Audio, nessun file. Due bus: "fuori" (vento, pioggia, mare, tuoni)
    che da dentro passa da un filtro passa-basso come attraverso i vetri, e "dentro" (fuoco, fusa, gocce
    sui vetri). Riverbero a convoluzione con risposta all'impulso generata, compressore finale. */
 const Snd=(()=>{
  let ctx=null,master=null,parts=null,muted=false,timer=0;
  const VOLB=.9,vol=()=>VOLB*(typeof audioMix==='function'?audioMix().sfx:1);
  window.addEventListener('audiomix',()=>{try{if(master&&!muted)master.gain.setTargetAtTime(vol(),ctx.currentTime,.1)}catch(e){}});
  function stereoBuf(sec,gen){const b=ctx.createBuffer(2,ctx.sampleRate*sec,ctx.sampleRate);for(let ch=0;ch<2;ch++)gen(b.getChannelData(ch));return b}
  const white=d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
  const pink=d=>{let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}};
  const brown=d=>{let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}};
  // le code dei buffer in loop sfumano nell'inizio, così il loop non "clicca"
  function seam(b){const n=Math.floor(ctx.sampleRate*.05);for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch),L=d.length;for(let i=0;i<n;i++){const k=i/n;d[L-n+i]=d[L-n+i]*(1-k)+d[i]*k}}return b}
  function impulse(sec,decay){return stereoBuf(sec,d=>{for(let i=0;i<d.length;i++){const t=i/d.length;d[i]=(Math.random()*2-1)*Math.pow(1-t,decay)*(i<ctx.sampleRate*.01?i/(ctx.sampleRate*.01):1)}})}
  function src(buf,rate){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;if(rate)s.playbackRate.value=rate;s.start(ctx.currentTime,Math.random()*(buf.duration-.1));return s}
  function chain(...n){for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]}
  const mk=(type,f,q)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;return b};
  const g=v=>{const x=ctx.createGain();x.gain.value=v;return x};
  const pan=v=>{const p=ctx.createStereoPanner?ctx.createStereoPanner():null;if(p)p.pan.value=v;return p||g(1)};
  function start(){
   try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=ctx||new C();if(ctx.state==='suspended')ctx.resume()}catch(e){return}
   if(parts)return;
   const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3.5;comp.attack.value=.01;comp.release.value=.3;
   master=g(muted?0:vol());chain(master,comp,ctx.destination);
   const verb=ctx.createConvolver();verb.buffer=impulse(3.2,3.2);const verbOut=g(.5);chain(verb,verbOut,master);
   const room=ctx.createConvolver();room.buffer=impulse(.9,4);const roomOut=g(.35);chain(room,roomOut,master);
   const WN=seam(stereoBuf(3,white)),PN=seam(stereoBuf(4,pink)),BN=seam(stereoBuf(5,brown));
   // bus "fuori": da dentro è ovattato dai vetri
   const outBus=g(1),outLP=mk('lowpass',16000,.5);chain(outBus,outLP,master);const outSend=g(.25);outLP.connect(outSend);outSend.connect(verb);
   const inBus=g(1);inBus.connect(master);const inSend=g(.3);inBus.connect(inSend);inSend.connect(room);
   // vento: due strati di rumore marrone con risonanza mobile e panorama che deriva
   const wind=g(0),windF=mk('bandpass',380,.7),windP=pan(0);chain(src(BN,.9),windF,windP,wind,outBus);
   const wind2=g(0),wind2F=mk('bandpass',900,1.2),wind2P=pan(0);chain(src(PN,1.1),wind2F,wind2P,wind2,outBus);
   const howl=g(0),howlF=mk('bandpass',900,18),howlP=pan(0);chain(src(WN),howlF,howlP,howl,outBus);
   // pioggia: letto di rumore rosa + scrosci sul tetto
   const rain=g(0);chain(src(PN,1.3),mk('highpass',700,.5),mk('peaking',4200,1),mk('lowpass',11000),rain,outBus);
   const roof=g(0);chain(src(BN,1.6),mk('bandpass',420,.6),roof,outBus);
   // mare: risacca profonda + fruscio della schiuma, modulati dall'onda
   const sea=g(0);chain(src(BN,.7),mk('lowpass',380,.6),sea,outBus);
   const surf=g(0),surfF=mk('bandpass',1300,.5);chain(src(PN,.85),surfF,surf,outBus);
   // camino: rombo morbido che pulsa
   const fire=g(0),fireF=mk('lowpass',240,.8);chain(src(BN,1.2),fireF,fire,inBus);
   // fusa: rumore in banda bassa modulato a ~25 Hz
   const purr=g(0),purrAM=g(.5),lfo=ctx.createOscillator();lfo.frequency.value=25;lfo.type='sine';const lfoG=g(.5);lfo.connect(lfoG);lfoG.connect(purrAM.gain);lfo.start();
   chain(src(BN),mk('lowpass',170),mk('highpass',38),purrAM,purr,inBus);
   parts={wind,windF,windP,wind2,wind2F,wind2P,howl,howlF,howlP,rain,roof,sea,surf,surfF,fire,fireF,purr,outLP,outBus,inBus,verb,room,WN,PN,BN};
   timer=setInterval(grains,60);
  }
  // grani brevi: scoppiettii, ciocchi, gocce sui vetri
  function burst(buf,bus,f,q,a,dec,p,lp){const t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=buf;const fl=mk(lp?'lowpass':'bandpass',f,q),gg=ctx.createGain(),pp=pan(p||0);gg.gain.setValueAtTime(a,t);gg.gain.exponentialRampToValueAtTime(.0001,t+dec);chain(s,fl,gg,pp,bus);s.start(t,Math.random()*(buf.duration-.3));s.stop(t+dec+.05)}
  function grains(){
   if(!ctx||!parts||!S)return;
   const inside=!S.outside,dF=Math.hypot(S.cam.x+2.4,S.cam.z),vol=(inside?.55:.06)/(1+dF*dF*.15),fp=clamp((S.cam.x+2.4)*-.15,-.8,.8);
   if(Math.random()<.5)burst(parts.WN,parts.inBus,1400+Math.random()*4200,1.8,vol*(.12+Math.random()*.5),.012+Math.random()*.05,fp);
   if(Math.random()<.05)burst(parts.BN,parts.inBus,180+Math.random()*120,.9,vol*2.2,.18+Math.random()*.2,fp,true); // ciocco che si assesta
   const st=S.weather.storm;
   if(inside&&Math.random()<st*.6){const t=ctx.currentTime,o=ctx.createOscillator(),gg=ctx.createGain(),pp=pan(Math.random()*1.6-.8);o.type='sine';const f0=1800+Math.random()*2600;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.6,t+.05);gg.gain.setValueAtTime(.02*st,t);gg.gain.exponentialRampToValueAtTime(.0001,t+.06);chain(o,gg,pp,parts.inBus);o.start(t);o.stop(t+.07)}
   if(!inside&&Math.random()<st*.5)burst(parts.WN,parts.outBus,3000+Math.random()*5000,2,.05*st,.03,Math.random()*1.6-.8);
  }
  function update(sc){
   if(!ctx||!parts)return;const t=ctx.currentTime,w=sc.weather,inside=!sc.outside,dF=Math.hypot(sc.cam.x+2.4,sc.cam.z);
   const set=(p,v,k=.3)=>p.setTargetAtTime(v,t,k);
   set(parts.outLP.frequency,inside?650+w.storm*250:16000,.4);set(parts.outBus.gain,inside?.7:1,.4);
   set(parts.wind.gain,(.05+w.wind*.3)*(inside?1:1.25));set(parts.windF.frequency,230+w.wind*420+w.gust*650+Math.sin(sc.time*.23)*60,.5);
   set(parts.wind2.gain,w.gust*.12+w.storm*.04);set(parts.wind2F.frequency,700+w.gust*1500+Math.sin(sc.time*.41)*200,.4);
   if(parts.windP.pan){set(parts.windP.pan,Math.sin(sc.time*.11)*.5,1);set(parts.wind2P.pan,Math.sin(sc.time*.17+2)*.7,1);set(parts.howlP.pan,Math.sin(sc.time*.07+1)*.6,1)}
   set(parts.howl.gain,w.gust*.05*w.storm*(inside?1.2:.8));set(parts.howlF.frequency,650+w.gust*1000+Math.sin(sc.time*.7)*140,.4);
   set(parts.rain.gain,(.015+w.storm*.2)*(inside?.8:1.2));set(parts.roof.gain,(.02+w.storm*.16)*(inside?1.2:.5));
   const seaK=sc.env.seaStack?1:sc.env.coast?.3:0,sw=.5+.5*Math.sin(sc.time*.75)*Math.sin(sc.time*.31+1);
   set(parts.sea.gain,seaK*(.18+w.storm*.35)*(.55+.45*sw),.25);set(parts.surf.gain,seaK*(.03+w.storm*.1)*(.3+.7*sw),.2);set(parts.surfF.frequency,900+sw*900,.3);
   const fl=.85+.15*Math.sin(sc.time*3.1)*Math.sin(sc.time*1.7);
   set(parts.fire.gain,(inside?.34:.03)*fl/(1+dF*dF*.12),.15);set(parts.fireF.frequency,200+fl*90,.2);
  }
  function purr(v,pet){if(!ctx||!parts)return;parts.purr.gain.setTargetAtTime((S&&S.outside?0:v)*(pet?1.6:1)*(.85+.15*Math.sin(performance.now()/380)),ctx.currentTime,.25)}
  // tuono: se il fulmine è vicino, prima lo schianto lacerante (crepitii a raffica), poi il boato profondo;
  // dopo, un rotolare di brontolii che si allontanano e girano nel riverbero, dalla direzione del lampo
  function thunder(delay,power,pn=0,close=false){
   if(!ctx||!parts)return;const t0=ctx.currentTime+delay,P0=clamp(pn,-.9,.9);
   const send=(node,amt)=>{const sd=g(amt);node.connect(sd);sd.connect(parts.verb)};
   if(close){
    for(let k=0;k<10;k++){const t=t0+k*(.008+Math.random()*.03),s0=ctx.createBufferSource();s0.buffer=parts.WN;const h=mk('highpass',1800+Math.random()*2500,.7),gg=ctx.createGain(),pp=pan(clamp(P0+(Math.random()-.5)*.3,-1,1));
     gg.gain.setValueAtTime(.0001,t);gg.gain.exponentialRampToValueAtTime(.7*power*(1-k*.06),t+.004);gg.gain.exponentialRampToValueAtTime(.0001,t+.05+Math.random()*.06);chain(s0,h,gg,pp,parts.outBus);send(gg,.5);s0.start(t,Math.random()*2);s0.stop(t+.15)}
    const o=ctx.createOscillator(),og=ctx.createGain(),op=pan(P0);o.type='sine';o.frequency.setValueAtTime(90,t0+.05);o.frequency.exponentialRampToValueAtTime(32,t0+1.6);
    og.gain.setValueAtTime(.0001,t0+.04);og.gain.exponentialRampToValueAtTime(.9*power,t0+.09);og.gain.exponentialRampToValueAtTime(.0001,t0+2.2);chain(o,og,op,parts.outBus);send(og,.4);o.start(t0+.04);o.stop(t0+2.3);
   }
   const n=3+Math.floor(Math.random()*4);
   for(let k=0;k<n;k++){const t=t0+(close?.12:0)+k*(.22+Math.random()*.7),pw=power*(1-k*.13)*(close?.9:1);
    const s0=ctx.createBufferSource();s0.buffer=parts.BN;const f0=(close?1400:900)-k*120,f=mk('lowpass',f0,.6);f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(45,t+4+k*.6);
    const gg=ctx.createGain(),pp=pan(clamp(P0+(Math.random()-.5)*(.4+k*.15),-1,1));gg.gain.setValueAtTime(.0001,t);gg.gain.exponentialRampToValueAtTime(1.05*pw,t+.05+k*.06+(close?0:.15));gg.gain.exponentialRampToValueAtTime(.38*pw,t+1.1);gg.gain.exponentialRampToValueAtTime(.0001,t+5.5+k*.5);
    chain(s0,f,gg,pp,parts.outBus);send(gg,.75);s0.start(t,Math.random()*3);s0.stop(t+6.5+k*.5)}
   // sub-basso che fa vibrare i vetri
   const sb=ctx.createBufferSource();sb.buffer=parts.BN;const lf=mk('lowpass',90,.9),sg=ctx.createGain();sg.gain.setValueAtTime(.0001,t0);sg.gain.exponentialRampToValueAtTime(.8*power,t0+.3);sg.gain.exponentialRampToValueAtTime(.0001,t0+4.5);chain(sb,lf,sg,parts.outBus);sb.start(t0,Math.random()*3);sb.stop(t0+4.6);
  }
  // onda che si infrange sullo scoglio: tonfo profondo, esplosione di schiuma, risacca che si ritira
  function crash(power,p,dist){
   if(!ctx||!parts)return;const t=ctx.currentTime,a=clamp(power,.2,1.6)/(1+(dist||15)*.03);
   const s=ctx.createBufferSource();s.buffer=parts.BN;const f=mk('lowpass',600,.8);f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(90,t+1.4);
   const gg=ctx.createGain(),pp=pan(p||0);gg.gain.setValueAtTime(.0001,t);gg.gain.exponentialRampToValueAtTime(1.2*a,t+.05);gg.gain.exponentialRampToValueAtTime(.0001,t+1.8);chain(s,f,gg,pp,parts.outBus);s.start(t,Math.random()*3);s.stop(t+1.9);
   const s2=ctx.createBufferSource();s2.buffer=parts.PN;const f2=mk('bandpass',2200,.6);f2.frequency.setValueAtTime(3200,t+.04);f2.frequency.exponentialRampToValueAtTime(900,t+2.6);
   const g2=ctx.createGain(),p2=pan(clamp((p||0)*.7,-1,1));g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(.55*a,t+.12);g2.gain.exponentialRampToValueAtTime(.0001,t+2.8);chain(s2,f2,g2,p2,parts.outBus);
   const sd=g(.5);g2.connect(sd);sd.connect(parts.verb);s2.start(t,Math.random()*3);s2.stop(t+2.9);
  }
  function stop(){clearInterval(timer);timer=0;if(master){try{master.gain.setTargetAtTime(0,ctx.currentTime,.2)}catch(e){}const m=master;setTimeout(()=>{try{m.disconnect()}catch(e){}},800)}parts=null;master=null}
  function duck(on){if(master&&ctx)master.gain.setTargetAtTime(on||muted?0:vol(),ctx.currentTime,.3)}
  function toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:vol(),ctx.currentTime,.1);return muted}
  // pagina che si gira: fruscio di carta
  // Registrazioni CC0 di Kerzoven, Cat Purr & Meow (OpenGameArt), incorporate per l'ascolto offline.
  const calls=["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"];
  const decoded=new Map();let lastCall=-1;
  async function meow(v,pn,aboard=false){
   const audio=ctx,bus=aboard?audio?.destination:parts?.inBus;
   if(!bus||(!aboard&&muted))return;
   const index=lastCall<0?Math.floor(Math.random()*4):(lastCall+1+Math.floor(Math.random()*3))%4;
   lastCall=index;
   try{
    if(!decoded.has(index))decoded.set(index,audio.decodeAudioData(Uint8Array.from(atob(calls[index]),c=>c.charCodeAt(0)).buffer));
    const buffer=await decoded.get(index);
    if(!aboard&&(parts?.inBus!==bus||muted))return;
    if(aboard&&!document.body.classList.contains('walk-on'))return;
    const source=audio.createBufferSource(),gain=g(Math.min(1,v*1.6)),position=pan(clamp(pn||0,-.8,.8));
    source.buffer=buffer;chain(source,gain,position,bus);
    source.onended=()=>{source.disconnect();gain.disconnect();position.disconnect()};source.start();
   }catch(e){decoded.delete(index)}
  }
  let shipPurr=null,shipPetAt=-Infinity;
  function playAboard(){
   const volume=vol(),now=performance.now();
   if(volume<=0||now-shipPetAt<1800)return;
   try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    ctx??=new C({latencyHint:'playback'});
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    shipPetAt=now;meow(.42*volume,0,true);
    shipPurr??=seam(stereoBuf(2,brown));
    const time=ctx.currentTime,noise=ctx.createBufferSource(),pulse=ctx.createOscillator(),pulseGain=g(.45),amp=g(.55),fade=g(0);
    const low=mk('lowpass',170),high=mk('highpass',38);
    noise.buffer=shipPurr;pulse.frequency.value=25;
    chain(pulse,pulseGain,amp.gain);chain(noise,low,high,amp,fade,ctx.destination);
    fade.gain.setValueAtTime(0,time);
    fade.gain.linearRampToValueAtTime(.42*volume,time+.35);
    fade.gain.setValueAtTime(.42*volume,time+1.15);
    fade.gain.linearRampToValueAtTime(0,time+1.8);
    noise.onended=()=>{for(const node of [noise,pulse,pulseGain,low,high,amp,fade])node.disconnect()};
    pulse.start();pulse.stop(time+1.8);noise.start(time);noise.stop(time+1.8);
   }catch(e){}
  }
  function page(){if(!ctx||!parts)return;burst(parts.PN,parts.inBus,2600,.7,.16,.22,(Math.random()-.5)*.4);setTimeout(()=>{try{burst(parts.WN,parts.inBus,4200,1,.05,.08,0)}catch(e){}},120)}
  // v5.9.9 · canto di balena in lontananza (sostituisce il verso etereo): lamenti lenti che scivolano, armoniche,
  // un filtro passa-basso «subacqueo» e tanto riverbero. Dura al massimo 6 secondi.
  function call(){
   if(!ctx||!parts)return;const t=ctx.currentTime,pp=pan(Math.random()*1.4-.7),out=g(0),lp=mk('lowpass',1400,.7);
   const dur=4.2+Math.random()*1.6;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.3,t+.9);out.gain.setValueAtTime(.3,t+dur-1.4);out.gain.exponentialRampToValueAtTime(.0001,t+dur);
   chain(out,lp,pp,parts.outBus);const sd=g(1.1);lp.connect(sd);sd.connect(parts.verb);
   // due o tre frasi: un lamento basso che sale e ricade, poi un richiamo più acuto
   const units=[[95+Math.random()*40,1.9,.9],[260+Math.random()*80,.75,1.25],[140+Math.random()*50,1.3,.7]].slice(0,2+(Math.random()*2|0));
   let at=t+.1;const span=(dur-.4)/units.length;
   units.forEach(([f,up,down],u)=>{
    for(const [mul,amp,type] of [[1,1,'sine'],[2,.28,'triangle'],[3,.09,'sine']]){
     const o=ctx.createOscillator(),og=g(0);o.type=type;
     o.frequency.setValueAtTime(f*mul,at);o.frequency.exponentialRampToValueAtTime(f*mul*up,at+span*.55);o.frequency.exponentialRampToValueAtTime(f*mul*down,at+span*.95);
     og.gain.setValueAtTime(.0001,at);og.gain.exponentialRampToValueAtTime(amp*.5,at+span*.3);og.gain.exponentialRampToValueAtTime(.0001,at+span);
     const v=ctx.createOscillator(),vg=g(f*mul*.006);v.frequency.value=3+Math.random()*2;v.connect(vg);vg.connect(o.frequency);v.start(at);v.stop(at+span+.05);
     chain(o,og,out);o.start(at);o.stop(at+span+.05)}
    at+=span;
   });
   // il soffio dell'acqua
   const b=ctx.createBufferSource();b.buffer=parts.PN;const bf=mk('bandpass',380,1.2),bg=g(0);bg.gain.setValueAtTime(.0001,t);bg.gain.exponentialRampToValueAtTime(.04,t+1);bg.gain.exponentialRampToValueAtTime(.0001,t+dur);chain(b,bf,bg,out);b.start(t,Math.random()*2);b.stop(t+dur+.05);
  }
  let nextCall=0;
  function maybeCall(sc){if(!ctx||!parts)return;const now=ctx.currentTime;if(!nextCall)nextCall=now+40+Math.random()*50;if(now>nextCall){nextCall=now+180+Math.random()*150;if(!sc.env.gas)call()}} // al massimo una volta ogni 3 minuti
  return {start,update,duck,purr,meow,playAboard,thunder,crash,stop,toggle,page,call,maybeCall,ctxRef:()=>ctx,inBusRef:()=>parts&&parts.inBus};
 })();
 window.playMicuAboard=Snd.playAboard;
 /* ───────── v6.12 · la piscina al piano −6 in 3D: dentro il basamento del monolite, si cammina, si nuota, si va sotto ─────────
    Vasca calda 6 × 10 m, pareti di cemento a casseri, vetrata a tutta parete che gira sugli angoli (il panorama vero della
    Fortezza: drawExterior), gole di luce colorata (state.poolLight), vapore che sale dall'acqua, interruttore luci/musica,
    porte dell'ascensore in fondo. Audio, luci e musica restano in src/71 (window.__fzPool). */
 const PL={HW:4.6,BACK:12.8,CEIL:4,PX:3,PZ0:2.4,PZ1:12.4,PD:1.5,WY:-.06,solid:[],sw:[4.58,1.33,1.55],door:[0,1.15,.03]};
 const originalPool={...PL};
 function poolLC(){try{const L=window.__fzPool.lights,i=((state.poolLight|0)%L.length+L.length)%L.length;return L[i][1]}catch(e){return [255,168,88]}}
 function buildPool(sc){
  const outdoor=sc?.pool?.outdoor;
  const out=[],{HW,BACK,CEIL,PX,PZ0,PZ1,PD,WY}=PL;PL.solid=[];
  const q=(pts,col,kind,o,ex)=>{let n=normalOf(pts);if(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0){pts=pts.slice().reverse();n=n.map(v=>-v)}out.push({pts,col,kind,n,...(ex||{})})};
  const stone=outdoor?[146,114,81]:[66,63,60],cop=outdoor?[220,180,136]:[118,111,100],conc=[74,72,70],ceilC=[44,43,44],tile=[50,104,114],metal=[24,25,28];
  const fl=(x0,x1,z0,z1,y,col,tx)=>q([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col,'pfloor',[0,1,0],{tex:tx||'concrete'});
  // ponte di pietra intorno alla vasca, bordo chiaro, canaletta del bordo a sfioro verso il vetro
  fl(-HW,HW,0,PZ0-.35,0,stone);fl(-HW,-PX-.35,PZ0-.35,BACK,0,stone);fl(PX+.35,HW,PZ0-.35,BACK,0,stone);
  fl(-PX-.35,PX+.35,PZ0-.35,PZ0,0,cop,'speck');fl(-PX-.35,-PX,PZ0,PZ1,0,cop,'speck');fl(PX,PX+.35,PZ0,PZ1,0,cop,'speck');
  fl(-PX-.35,PX+.35,PZ1,BACK,-.12,[26,30,34],'speck');
  const GZ=BACK-4.6;
  if(!outdoor){
  // guscio di cemento: soffitto, fondo con l'ascensore, pareti laterali fino all'angolo vetrato
  q([[-HW,CEIL,0],[HW,CEIL,0],[HW,CEIL,BACK],[-HW,CEIL,BACK]],ceilC,'pwall',[0,-1,0],{tex:'ceilc'});
  q([[-HW,0,0],[HW,0,0],[HW,CEIL,0],[-HW,CEIL,0]],conc,'pwall',[0,0,1],{tex:'concrete'});
  for(const s of [-1,1])q([[s*HW,0,0],[s*HW,0,GZ],[s*HW,CEIL,GZ],[s*HW,CEIL,0]],dk(conc,s<0?.9:1),'pwall',[-s,0,0],{tex:'concrete'});
  // vetrata: tutta la parete di fondo e gli ultimi 4,6 m dei lati
  q([[-HW,0,BACK],[HW,0,BACK],[HW,CEIL,BACK],[-HW,CEIL,BACK]],[150,180,200],'pglass',[0,0,-1]);
  for(const s of [-1,1])q([[s*HW,0,GZ],[s*HW,0,BACK],[s*HW,CEIL,BACK],[s*HW,CEIL,GZ]],[150,180,200],'pglass',[-s,0,0]);
  const mf=(x0,x1,y0,y1,z)=>q([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],metal,'pmetal',[0,0,-1]);
  for(const x of [-HW+.04,-1.55,1.55,HW-.04])mf(x-.035,x+.035,0,CEIL,BACK-.015);mf(-HW,HW,0,.09,BACK-.015);mf(-HW,HW,CEIL-.1,CEIL,BACK-.015);
  for(const s of [-1,1]){const x=s*(HW-.015),ms=(z0,z1,y0,y1)=>q([[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],metal,'pmetal',[-s,0,0]);
   for(const z of [GZ+.03,GZ+2.3])ms(z-.035,z+.035,0,CEIL);ms(GZ,BACK,0,.09);ms(GZ,BACK,CEIL-.1,CEIL)}
  // porte dell'ascensore nel muro di fondo
  q([[-.86,0,.008],[.86,0,.008],[.86,2.46,.008],[-.86,2.46,.008]],[30,30,32],'pobj',[0,0,1]);
  for(const [a,b] of [[-.72,-.01],[.01,.72]])q([[a,0,.016],[b,0,.016],[b,2.32,.016],[a,2.32,.016]],[84,88,94],'pobj',[0,0,1]);
  q([[-.3,2.56,.012],[.3,2.56,.012],[.3,2.74,.012],[-.3,2.74,.012]],[255,190,110],'pled',[0,0,1],{fixed:1});
  // interruttore sulla parete destra
  q([[HW-.012,1.05,1.32],[HW-.012,1.05,1.78],[HW-.012,1.62,1.78],[HW-.012,1.62,1.32]],[24,24,27],'pswitch',[-1,0,0]);
  }else{
   const base=sc.env.desert?[166,107,76]:[123,126,104];
   for(let i=0;i<16;i++){
    const side=i%2?1:-1,z=.56+i*.69+R(sc.env.seed+i*43)*.45,x=side*(HW+.58+R(sc.env.seed+i*89)*.9),h=i>8?.65+R(i+sc.env.seed)*1.01:1.04+R(i+sc.env.seed)*2.12;
    addBoulder(x,-.48,z,.7+R(i+325)*.78,1.08,h,sc.env.seed+i*151,base,(pts,col,n)=>q(pts,col,'pobj',n,{tex:'rock'}));
   }
   for(let i=0;i<12;i++){
    const side=i%2?1:-1,z=BACK+2.6+Math.floor(i/2)*3.2,x=side*(5.2+i*.92),h=1.1+R(sc.env.seed+i*97)*1.7;
    addBoulder(x,-4.1,z,2.1,2.8,h,sc.env.seed+i*213,dk(base,.84),(pts,col,n)=>q(pts,col,'pobj',n,{tex:'rock'}));
   }
  }
  // vasca: pareti, fondo, acqua
  q([[-PX,-PD,PZ0],[-PX,-PD,PZ1],[-PX,0,PZ1],[-PX,0,PZ0]],tile,'pbasin',[1,0,0],{tex:'speck'});
  q([[PX,-PD,PZ0],[PX,-PD,PZ1],[PX,0,PZ1],[PX,0,PZ0]],tile,'pbasin',[-1,0,0],{tex:'speck'});
  q([[-PX,-PD,PZ0],[PX,-PD,PZ0],[PX,0,PZ0],[-PX,0,PZ0]],tile,'pbasin',[0,0,1],{tex:'speck'});
  q([[-PX,-PD,PZ1],[PX,-PD,PZ1],[PX,WY,PZ1],[-PX,WY,PZ1]],dk(tile,.8),'pbasin',[0,0,-1],{tex:'speck'});
  q([[-PX,-PD,PZ0],[PX,-PD,PZ0],[PX,-PD,PZ1],[-PX,-PD,PZ1]],dk(tile,.9),'pbasin',[0,1,0],{tex:'speck'});
  q([[-PX,WY,PZ0],[PX,WY,PZ0],[PX,WY,PZ1],[-PX,WY,PZ1]],[0,0,0],'pwater',[0,1,0]);
  // gole di luce: a filo pavimento e a soffitto lungo le pareti, faretti sott'acqua nella vasca
  for(const s of [-1,1]){const x=s*(HW-.01);
   q([[x,.015,.2],[x,.015,GZ-.1],[x,.07,GZ-.1],[x,.07,.2]],[0,0,0],'pled',[-s,0,0]);
   const xc=s*(HW-.3);if(!outdoor)q([[xc-.04,CEIL-.012,.3],[xc+.04,CEIL-.012,.3],[xc+.04,CEIL-.012,BACK-.3],[xc-.04,CEIL-.012,BACK-.3]],[0,0,0],'pled',[0,-1,0]);
   for(let z=PZ0+1.2;z<PZ1-.5;z+=2.1){const xb=s*(PX-.01);q([[xb,-.62,z-.14],[xb,-.62,z+.14],[xb,-.48,z+.14],[xb,-.48,z-.14]],[0,0,0],'pled',[-s,0,0],{uw:1})}}
  q([[-HW+.2,.015,.01],[HW-.2,.015,.01],[HW-.2,.07,.01],[-HW+.2,.07,.01]],[0,0,0],'pled',[0,0,1]);
  // due lettini di legno scuro col telo chiaro sul ponte di sinistra
  const box=(x0,x1,y0,y1,z0,z1,col,kind)=>{const c1=dk(col,.8);
   q([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],col,kind,[0,1,0]);
   q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],c1,kind,[0,0,1]);q([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],c1,kind,[0,0,-1]);
   q([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],dk(col,.9),kind,[1,0,0]);q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],dk(col,.9),kind,[-1,0,0])};
  for(const z0 of [4.2,6.9]){box(-4.32,-3.68,0,.3,z0,z0+1.85,[58,42,32],'pobj');box(-4.28,-3.72,.3,.37,z0+.05,z0+1.45,[196,186,168],'pobj');
   const zb=z0+1.45;q([[-4.28,.37,zb],[-3.72,.37,zb],[-3.72,.78,zb+.4],[-4.28,.78,zb+.4]],[186,176,158],'pobj',[0,1,-1]);PL.solid.push([-4.4,-3.6,z0-.05,z0+1.9])}
  // un vaso con una pianta scura nell'angolo vetrato a destra
  box(3.85,4.35,0,.55,BACK-.75,BACK-.25,[40,40,42],'pobj');
  {const cx=4.1,cz=BACK-.5;for(let i=0;i<7;i++){const a=i/7*TAU,l=.55+(i%3)*.15;q([[cx,.55,cz],[cx+Math.cos(a)*.18,.55+l,cz+Math.sin(a)*.18],[cx+Math.cos(a)*.42,.5+l*.7,cz+Math.sin(a)*.42]],[34,70,46],'pleaf',[Math.cos(a),.4,Math.sin(a)])}}
  PL.solid.push([3.75,4.45,BACK-.85,BACK-.15]);
  for(const f of out){f.cen=[0,0,0];for(const p of f.pts){f.cen[0]+=p[0]/f.pts.length;f.cen[1]+=p[1]/f.pts.length;f.cen[2]+=p[2]/f.pts.length}}
  return out;
 }
 function poolLight(sc,sun,f,cen){
  if(sc.pool?.outdoor&&cen[1]>=0){const lum=.47+sun.dayL*(.33+.31*Math.max(0,f.n[1])+.11*f.n[2]);return [lum*1.07,lum,lum*.92]}
  const L=poolLC(),day=sun.dayL*(1-sc.weather.storm*.5),sky=skyColors(sc,sun).hor,{HW,BACK,CEIL,PX,PZ0,PZ1}=PL,k=v=>v/255;
  const side=Math.exp(-(HW-Math.abs(cen[0]))*.85),vert=cen[1]<1.3?1.2:cen[1]>CEIL-1.3?1:.6,cove=.5*side*vert*(.94+.06*Math.sin(sc.time*.6));
  const win=day*(.16+.8*Math.exp(-(BACK-cen[2])*.2))*(.45+.55*clamp(.3-f.n[2],0,1.3));
  const over=Math.abs(cen[0])<PX+1.4&&cen[2]>PZ0-1.2&&cen[2]<PZ1+.4,pool=cen[1]<0?.55:over?(cen[1]>CEIL-.1?.3:.07):0;
  const fl=sc.weather.flash*.6*Math.exp(-(BACK-cen[2])*.18);
  return [.13+cove*k(L[0])+pool*k(L[0])*.6+win*k(sky[0])+fl,.12+cove*k(L[1])+pool*k(L[1])*.8+win*k(sky[1])+fl,.14+cove*k(L[2])+pool*k(L[2])*.95+win*k(sky[2])+fl];
 }
 function drawPool3D(c,sc,sun){
  const cam=sc.cam,P=sc.pool,list=[],under=cam.y<PL.WY,L=poolLC(),sk=skyColors(sc,sun);
  if(!sc.poolF)sc.poolF=buildPool(sc);
  for(const f of sc.poolF){
   if(f.kind!=='pglass'&&f.kind!=='pwater'&&f.kind!=='pleaf'){const v=[cam.x-f.cen[0],cam.y-f.cen[1],cam.z-f.cen[2]];if(v[0]*f.n[0]+v[1]*f.n[1]+v[2]*f.n[2]<=0)continue}
   if(under&&!(f.kind==='pbasin'||f.kind==='pwater'||(f.kind==='pled'&&f.uw)))continue;
   const cp=clipNear(f.pts.map(p=>toCam(cam,p)));if(cp.length<3)continue;
   let d=0;for(const p of cp)d+=Math.hypot(p[0],p[1],p[2]);d/=cp.length;
   const layer=f.kind==='pbasin'?0:f.kind==='pled'&&f.uw?.2:f.kind==='pwater'?(under?3:.5):(f.kind==='pfloor'||f.kind==='pwall'||f.kind==='pglass')?1:f.kind==='pled'?1.6:1.5;
   list.push({f,cp,d,layer});
  }
  list.sort((a,b)=>a.layer-b.layer||b.d-a.d);
  for(const it of list){const f=it.f,pts=it.cp.map(scr);
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();
   if(f.kind==='pglass'){c.save();c.clip();c.fillStyle=rgb([150,180,200],.05+sc.weather.storm*.05);c.fillRect(0,0,RW,RH);
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const rg=c.createLinearGradient(x0,y0,x1,y1);rg.addColorStop(.25,'rgba(255,255,255,0)');rg.addColorStop(.33,'rgba(255,255,255,'+(.04+(1-sun.dayL)*.04).toFixed(3)+')');rg.addColorStop(.41,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(x0,y0,x1-x0,y1-y0);
    const gl=c.createLinearGradient(0,y1-(y1-y0)*.3,0,y1);gl.addColorStop(0,rgb(L,0));gl.addColorStop(1,rgb(L,.14*(1.2-sun.dayL)));c.fillStyle=gl;c.fillRect(x0,y0,x1-x0,y1-y0);
    if(sc.weather.storm>.15){c.fillStyle='rgba(200,215,235,.3)';const n=Math.floor(70*sc.weather.storm);for(let k=0;k<n;k++){const rx=x0+((k*97.13+sc.time*.6)%1)*(x1-x0),ry=y0+((k*.618+sc.time*.35*(1+k%3*.3))%1)*(y1-y0);c.fillRect(rx,ry,1,2)}}
    c.restore();continue}
   if(f.kind==='pwater'){c.save();c.clip();const deep=mix([8,42,60],L,.24);c.fillStyle=rgb(deep,under?.3:.58);c.fillRect(0,0,RW,RH);
    if(!under){const ys=pts.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,rgb(mix(sk.hor,[255,255,255],.12),.55));g.addColorStop(.45,rgb(mix(sk.top,deep,.5),.22));g.addColorStop(1,rgb(deep,0));c.fillStyle=g;c.fillRect(0,y0,RW,y1-y0+1)}
    c.globalCompositeOperation='lighter';
    for(let k=0;k<40;k++){const z=PL.PZ0+.3+((k*.618)%1)*(PL.PZ1-PL.PZ0-.6),x=((k*.377+sc.time*.02*(1+k%3))%1)*2*PL.PX-PL.PX,w=.18+.4*((k*7)%5)/5;
     const a=project(cam,[x-w,PL.WY,z]),b=project(cam,[x+w,PL.WY,z]);if(!a||!b)continue;c.strokeStyle=rgb(mix(L,[255,255,255],.5),(.1+.1*Math.sin(sc.time*2+k)).toFixed(3));c.lineWidth=1;c.beginPath();c.moveTo(a.x,a.y+Math.sin(sc.time*1.7+k)*.5);c.lineTo(b.x,b.y);c.stroke()}
    for(const r of P.rip){const ce=project(cam,[r.x,PL.WY,r.z]);if(!ce)continue;const rr=r.r*F/ce.z;c.strokeStyle=rgb(mix(L,[255,255,255],.6),(.35*(1-r.r/2)).toFixed(3));c.beginPath();c.ellipse(ce.x,ce.y,rr,rr*Math.max(.12,Math.abs((cam.y-PL.WY)/Math.max(.5,ce.z))),0,0,TAU);c.stroke()}
    c.restore();continue}
   if(f.kind==='pled'){c.fillStyle=rgb(f.fixed?f.col:mix(L,[255,255,255],.45));c.fill();continue}
   if(f.kind==='pswitch'){c.fillStyle='#18181b';c.fill();continue}
   const Lm=poolLight(sc,sun,f,f.cen),col=[f.col[0]*Math.min(1.4,Lm[0]),f.col[1]*Math.min(1.4,Lm[1]),f.col[2]*Math.min(1.4,Lm[2])];
   c.fillStyle=rgb(col);c.fill();
   if(f.tex&&sc.texOn!==false)applyTex(c,sc,f,f.cen,f.n,(Lm[0]+Lm[1]+Lm[2])/3,pts);
   if(f.kind==='pfloor'||f.kind==='pwall'){c.strokeStyle=rgb(dk(col,.8),.5);c.lineWidth=1;c.stroke()}
  }
  // luce che sale sul cemento dalle gole e faretti nella vasca
  c.save();c.globalCompositeOperation='lighter';
  if(!under&&!P.outdoor)for(const s of [-1,1])for(let z=.9;z<PL.BACK-4.8;z+=1.3){const b=project(cam,[s*(PL.HW-.05),.05,z]),t=project(cam,[s*(PL.HW-.05),1.9,z]);if(!b||!t||b.z>14)continue;const w=.5*F/b.z,hgt=Math.max(1,b.y-t.y);
   c.save();c.translate(b.x,b.y);c.scale(1,hgt/w);const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,rgb(L,.26));g.addColorStop(.45,rgb(L,.09));g.addColorStop(1,rgb(L,0));c.fillStyle=g;c.beginPath();c.arc(0,0,w,PI,TAU);c.fill();c.restore()}
  for(const f of sc.poolF)if(f.uw){const q=project(cam,f.cen);if(q&&q.z<16)glow(c,q,(under?1.4:.9)*F/q.z,mix(L,[255,255,255],.3),under?.4:.22)}
  {const q=project(cam,[0,2.65,.05]);if(q)glow(c,q,.8*F/q.z,[255,190,110],.2)}
  c.restore();
  // v6.13: bagnanti (solo durante una festa) — corpo visibile sotto il pelo dell'acqua, testa fuori
  try{drawSwimmers(c,sc,cam,under,L)}catch(e){}
  try{drawPoolPet(c,sc,cam,under,L)}catch(e){}
  // vapore leggero che sale dall'acqua calda
  if(!under)for(const p of P.steam){const q=project(cam,[p.x,p.y,p.z]);if(!q||q.z<.3)continue;const r=p.r*F/q.z;if(r<.6)continue;const a=.11*Math.sin(Math.PI*p.life/p.max);if(a<=.003)continue;
   const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'rgba(236,236,242,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(236,236,242,0)');c.fillStyle=g;c.fillRect(q.x-r,q.y-r,r*2,r*2)}
  // sott'acqua: tutto vira al colore della luce, lame di luce dall'alto, bolle
  if(under){const deep=mix([4,30,46],L,.3),g=c.createLinearGradient(0,0,0,RH);g.addColorStop(0,rgb(mix(deep,[220,235,255],.35),.55));g.addColorStop(.5,rgb(deep,.5));g.addColorStop(1,rgb(dk(deep,.4),.7));c.fillStyle=g;c.fillRect(0,0,RW,RH);
   c.save();c.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const x=((k*.29+sc.time*.02)%1)*RW;c.fillStyle=rgb(mix(L,[255,255,255],.5),.05);c.beginPath();c.moveTo(x,0);c.lineTo(x+RW*.08,0);c.lineTo(x+RW*.2+k*6,RH);c.lineTo(x+RW*.05,RH);c.fill()}c.restore();
   c.strokeStyle='rgba(220,240,255,.6)';for(const b of P.bub){c.beginPath();c.arc(b.x*RW,b.y*RH,b.r,0,TAU);c.stroke()}}
 }
 // v6.44: il leviatano allevato in piscina: nuota sott'acqua (visto attraverso il pelo dell'acqua), entra con un tuffo, viene a curiosare e sale a respirare
 let petCv=null;
 function drawPoolPet(c,sc,cam,under,Lc){
  const pet=state.levPet,LDv=window.__levDraw;if(!pet||!LDv)return;const sp=LDv.SP[pet.k];if(!sp)return;
  const P=sc.pool,now=sc.time,{PX,PZ0,PZ1,WY}=PL;let Q=P.pet;
  if(!Q){Q=P.pet={x:-.4,z:PZ0+.7,y:WY-.05,ang:Math.PI/2,v:.9,tx:.6,tz:PZ0+4.5,tt:now+5,lt:now,sw:0,br:now+9,bt:0};for(let k=0;k<7;k++)P.rip.push({x:-.4+(Math.random()-.5)*.7,z:PZ0+.7+(Math.random()-.5)*.7,r:.06+k*.1});for(let k=0;k<14;k++)P.bub&&P.bub.push&&P.bub.length<60&&P.bub.push({x:.3+Math.random()*.4,y:.9+Math.random()*.1,r:1+Math.random()*2,v:.1+Math.random()*.12});try{window.__levCall&&window.__levCall(pet.k,.3,40)}catch(e){}}
  const dt=Math.min(.1,Math.max(0,now-Q.lt));Q.lt=now;
  const age=Math.max(1,Math.floor(state.day||0)-(pet.born||0)),len=Math.max(1.7,Math.min(3.6,1.7+age/120));
  // dove andare: a volte verso di te (curiosità), a volte un punto a caso della vasca
  if(now>Q.tt||Math.hypot(Q.tx-Q.x,Q.tz-Q.z)<.45){const cur=Math.random()<.55;Q.tx=cur?Math.max(-PX+.7,Math.min(PX-.7,cam.x+(Math.random()-.5)*2)):(Math.random()*2-1)*(PX-.8);Q.tz=cur?Math.max(PZ0+.8,Math.min(PZ1-.8,cam.z+1.6+Math.random()*1.6)):PZ0+.9+Math.random()*(PZ1-PZ0-1.8);Q.tt=now+5+Math.random()*5}
  let want=Math.atan2(Q.tz-Q.z,Q.tx-Q.x);
  // pareti: la testa gira prima di toccarle
  const hx=Q.x+Math.cos(Q.ang)*.9,hz=Q.z+Math.sin(Q.ang)*.9;if(Math.abs(hx)>PX-.35||hz<PZ0+.35||hz>PZ1-.35)want=Math.atan2((PZ0+PZ1)/2-Q.z,-Q.x);
  const da=Math.atan2(Math.sin(want-Q.ang),Math.cos(want-Q.ang));Q.ang+=Math.max(-1.3*dt,Math.min(1.3*dt,da));
  const vt=.55*(1-.5*Math.min(1,Math.abs(da)/1.5));Q.v+=(vt-Q.v)*Math.min(1,dt*1.5);Q.x+=Math.cos(Q.ang)*Q.v*dt;Q.z+=Math.sin(Q.ang)*Q.v*dt;
  Q.x=Math.max(-PX+.25,Math.min(PX-.25,Q.x));Q.z=Math.max(PZ0+.25,Math.min(PZ1-.25,Q.z));Q.sw+=dt*(.8+Q.v*2.4);
  // respiro: ogni tanto sale fino al pelo dell'acqua, poi torna giù
  if(now>Q.br){Q.bt=now;Q.br=now+11+Math.random()*9}
  const bk=Q.bt?(now-Q.bt)/3:9,breathe=bk<1?Math.sin(Math.PI*bk):0,deep=WY-(.42+.18*Math.sin(now*.35))*(1-breathe)-.06*breathe;Q.y+=(deep-Q.y)*Math.min(1,dt*2);
  if(breathe>.6&&Math.random()<dt*6)P.rip.push({x:Q.x+Math.cos(Q.ang)*.15,z:Q.z+Math.sin(Q.ang)*.15,r:.06});
  if(Math.random()<dt*1.2)P.rip.push({x:Q.x-Math.cos(Q.ang)*len*.6,z:Q.z-Math.sin(Q.ang)*len*.6,r:.05});
  // il corpo, disegnato visto dall'alto e poi adagiato sul piano dell'acqua alla sua profondità
  const N=256;if(!petCv){petCv=document.createElement('canvas');petCv.width=petCv.height=N}const ox=petCv.getContext('2d');ox.setTransform(1,0,0,1,0,0);ox.clearRect(0,0,N,N);
  const hu=N*.82,s=N*.2;LDv.drawBeast(ox,hu,N/2,0,s,sp,Q.sw,false,1,2.4);
  {const mx=hu-s*1.75,mg=ox.createRadialGradient(mx,N/2,N*.18,mx,N/2,N*.5);mg.addColorStop(0,'rgba(0,0,0,1)');mg.addColorStop(1,'rgba(0,0,0,0)');ox.globalCompositeOperation='destination-in';ox.fillStyle=mg;ox.fillRect(0,0,N,N);ox.globalCompositeOperation='source-over'}
  const depthK=Math.max(0,Math.min(1,(WY-Q.y)/.6));if(!under){ox.globalCompositeOperation='source-atop';ox.fillStyle=rgb(mix([8,42,60],Lc,.24),.12+.25*depthK);ox.fillRect(0,0,N,N);ox.globalCompositeOperation='source-over'}
  const mpp=len/(N*.7),D=[Math.cos(Q.ang),Math.sin(Q.ang)],Nn=[-Math.sin(Q.ang),Math.cos(Q.ang)];
  // si gira un po' sul fianco verso chi guarda (come fanno i cetacei curiosi): il corpo resta leggibile anche visto di taglio
  const sideC=(cam.x-Q.x)*Nn[0]+(cam.z-Q.z)*Nn[1]>=0?1:-1,roll=.95,cr=Math.cos(roll),sr=Math.sin(roll)*sideC;
  const W3=(u,v)=>{const a=(u-hu)*mpp,b=(v-N/2)*mpp;return [Q.x+a*D[0]+b*Nn[0]*cr,Q.y-b*sr,Q.z+a*D[1]+b*Nn[1]*cr]};
  const pc=project(cam,W3(N/2,N/2)),pu=project(cam,W3(N,N/2)),pv=project(cam,W3(N/2,N));if(!pc||!pu||!pv||pc.z<.4)return;
  const a=(pu.x-pc.x)/(N/2),b=(pu.y-pc.y)/(N/2),c2=(pv.x-pc.x)/(N/2),d=(pv.y-pc.y)/(N/2);
  c.save();c.globalAlpha=under?1:.75+.2*(1-depthK);const wob=under?0:Math.sin(now*2.3)*.6;c.transform(a,b,c2,d,pc.x-a*N/2-c2*N/2+wob,pc.y-b*N/2-d*N/2);c.drawImage(petCv,0,0);c.restore();
  // bagliore della pelle che arriva al pelo dell'acqua
  if(!under){const q=project(cam,[Q.x,WY,Q.z]);if(q&&q.z>.3){c.save();c.globalCompositeOperation='lighter';const r=len*.8*F/q.z,g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,rgb(hexRgb(sp.glow),.16*(1-depthK*.5)));g.addColorStop(1,rgb(hexRgb(sp.glow),0));c.fillStyle=g;c.beginPath();c.ellipse(q.x,q.y,r,r*Math.max(.15,Math.abs((cam.y-WY)/Math.max(.5,q.z))),0,0,TAU);c.fill();c.restore()}}
 }
 function hexRgb(h){const n=parseInt(String(h||'#ff9ec7').slice(1),16);return [n>>16&255,n>>8&255,n&255]}
 const SUITS=['#1d3a6a','#8a1f3a','#1f6a5a','#2a2a30','#c8642a','#5a2a7a','#d0b040'];
 function swimLook(w){if(w.look)return w.look;let L0=null;try{L0=window.__pxLook(w.key||w.m)}catch(e){}L0=L0||{skin:'#d8a283',hair:'#3a2418',top:'#354452',legs:'#262832',f:false,lip:'#b86a60'};
  w.look={...L0,top:SUITS[w.i%SUITS.length],legs:L0.skin};return w.look}
 function swimFace(w,tk){if(!window.__faceHead||!w.m)return null;const now=performance.now();return window.__faceHead(w.m,tk&&Math.floor(now/130)%2?'open':null,!tk&&((now/1000+w.i*1.7)%4)<.12)}
 let swimCv=null;function swimBuf(w,h){if(!swimCv)swimCv=document.createElement('canvas');if(swimCv.width<w)swimCv.width=w;if(swimCv.height<h)swimCv.height=h;return swimCv}
 function drawSwimmers(c,sc,cam,under,Lc){
  const P=sc.pool;if(!P||!P.swimmers)return;const deep=mix([8,42,60],Lc,.24),now=performance.now();
  const list=P.swimmers.map(w=>({w,q:project(cam,[w.x,PL.WY-1.15,w.z]),qw:project(cam,[w.x,PL.WY,w.z])})).filter(o=>o.q&&o.qw&&o.q.z>.35).sort((a,b)=>b.q.z-a.q.z);
  for(const {w,q,qw} of list){w.scr=null;const Lk=swimLook(w),hh=(Lk.child?1.4:1.72)*F/q.z,tk=now<w.talkUntil,face=swimFace(w,tk),cl=qw.y-q.y;
   if(under){window.__pxPerson(c,q.x,q.y,hh,Lk,{talk:false,bubble:false,noShadow:true,face,swim:1});w.scr={x:q.x,y:q.y,h:hh,wy:qw.y};continue}
   // parte sommersa: si vede attraverso l'acqua, più tenue e tinta del colore della vasca
   {const bw=Math.ceil(hh*1.2),bh=Math.ceil(hh*1.3),oc=swimBuf(bw,bh),ox=oc.getContext('2d');ox.clearRect(0,0,bw,bh);
    window.__pxPerson(ox,bw/2,bh-2,hh,Lk,{talk:false,bubble:false,noShadow:true,swim:1});
    ox.globalCompositeOperation='source-atop';ox.fillStyle=rgb(deep,.45);ox.fillRect(0,0,bw,bh);ox.globalCompositeOperation='source-over';
    c.save();c.beginPath();c.rect(q.x-hh,qw.y,hh*2,hh*1.2);c.clip();c.globalAlpha=.7;const wob=Math.sin(sc.time*2.2+w.i)*hh*.012;c.drawImage(oc,0,0,bw,bh,q.x-bw/2+wob,q.y-bh+2,bw,bh);c.globalAlpha=1;
   c.globalCompositeOperation='lighter';c.strokeStyle=rgb(mix(Lc,[255,255,255],.5),.12);for(let k=0;k<3;k++){const yy=qw.y+(q.y-qw.y)*(.2+k*.27)+Math.sin(sc.time*2+k+w.i)*1.5;c.beginPath();c.moveTo(q.x-hh*.25,yy);c.quadraticCurveTo(q.x,yy+3,q.x+hh*.25,yy);c.stroke()}
   c.restore()}
   // spalle e testa fuori dall'acqua
   window.__pxPerson(c,q.x,q.y,hh,Lk,{talk:tk,clip:cl,noShadow:true,face,swim:1});
   c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(q.x,qw.y,hh*.22,hh*.04,0,0,TAU);c.stroke();
   w.scr={x:q.x,y:q.y,h:hh,wy:qw.y}}
 }
 function partySwimmers(sc){
  const P=sc.pool;if(!P)return;
  if(!sc.party){if(P.swimmers&&P.swimmers.length){P.swimmers=[];try{if(talkEl.classList.contains('on')&&P.talkWith)talkEl.classList.remove('on')}catch(e){}}return}
  if(P.swimmers&&P.swimmers.length)return;
  const ppl=(sc.party.people||[]).filter(p=>p.g&&p.fade!==-1),out=[];let comp=null;try{comp=window.__fzPool&&window.__fzPool.companion&&window.__fzPool.companion()}catch(e){}
  const pick=[];if(comp){const g=ppl.find(p=>p.g.key===comp);pick.push(g?g.g:{id:'st:'+comp,key:comp,name:(novelCast[comp]||{}).name||comp,kind:'story',seed:(novelCast[comp]||{}).seed})}
  for(const p of ppl){if(pick.length>=6)break;if(!pick.some(g=>g.id===p.g.id))pick.push(p.g)}
  const spots=[[1.3,4.6],[-1.4,5.5],[.4,6.6],[-.6,8.2],[1.6,8.9],[-1.7,7.2]];
  pick.forEach((g,i)=>{const m=g.key&&typeof novelCast!=='undefined'?novelCast[g.key]:g.member||{name:g.name,seed:g.seed||7,species:g.species??3,role:g.role||'Pilota'};
   out.push({i,g,key:g.key||null,m,bx:spots[i%6][0],bz:spots[i%6][1],x:spots[i%6][0],z:spots[i%6][1],ph:Math.random()*20,talkUntil:0,scr:null})});
  P.swimmers=out;if(out.length)toast('🎉 '+out.length+' ospiti sono scesi in piscina');
 }
 const POOL_OPEN=['Vieni, l’acqua è perfetta.','Se mi schizzi, ti affogo. Con affetto.','Da qui il temporale sembra lontanissimo.','Non uscirei più. Mai più.','Chi ha avuto l’idea di una piscina dentro una montagna? Genio.','Cambia colore alle luci, dai.'];
 function stepPool(sc,dt){
  const P=sc.pool,cam=sc.cam,{HW,BACK,PX,PZ0,PZ1,WY}=PL,FP=window.__fzPool,sw=FP?FP.swim():0;P.t+=dt;
  let jx=joy.x,jy=joy.y;if(keys.w||keys.ArrowUp)jy-=1;if(keys.s||keys.ArrowDown)jy+=1;if(keys.d)jx+=1;if(keys.a)jx-=1;if(keys.ArrowLeft)cam.yaw-=dt*1.6;if(keys.ArrowRight)cam.yaw+=dt*1.6;
  const sp=sw?.95:1.4,fx=Math.sin(cam.yaw),fz=Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw),vx=(fx*-jy+rx*jx)*sp,vz=(fz*-jy+rz*jx)*sp;
  let nx=cam.x+vx*dt,nz=cam.z+vz*dt;const inB=(x,z,m)=>Math.abs(x)<PX-m&&z>PZ0+m&&z<PZ1-m;
  P.cool=Math.max(0,(P.cool||0)-dt);
  if(sw){nx=clamp(nx,-PX+.35,PX-.35);nz=clamp(nz,PZ0+.35,PZ1-.4)}
  else{
   if(P.lastSw&&inB(cam.x,cam.z,-.3)){const dl=PX-Math.abs(cam.x),db=cam.z-PZ0;if(dl<db){nx=Math.sign(cam.x||1)*(PX+.7)}else nz=PZ0-.7;cam.x=nx;cam.z=nz;P.cool=1.2} // appena uscito dall'acqua: sul ponte
   nx=clamp(nx,-HW+.3,HW-.3);nz=clamp(nz,.4,BACK-.35);
   for(const b of PL.solid){const pad=.2;if(nx>b[0]-pad&&nx<b[1]+pad&&nz>b[2]-pad&&nz<b[3]+pad){if(!(cam.x>b[0]-pad&&cam.x<b[1]+pad))nx=cam.x;else nz=cam.z}}
   if(inB(nx,nz,.02)){if(!P.cool&&FP){FP.setSwim(1);P.cool=.6;nx=clamp(nx,-PX+.4,PX-.4);nz=clamp(nz,PZ0+.4,PZ1-.4);toast('🏊 Sei in acqua: è calda · «Sotto» per immergerti');poolUi()}else{nx=cam.x;nz=cam.z}}}
  P.lastSw=sw;if((P.uiT=(P.uiT||0)+dt)>.5){P.uiT=0;poolUi()}  const moving=Math.hypot(vx,vz)>.05;cam.x=nx;cam.z=nz;P.bob=(P.bob||0)+dt*(moving?(sw?3.2:7):(sw?1.3:0));
  const want=sw===0?1.62+(moving?Math.sin(P.bob)*.02:0):sw===1?WY+.3+Math.sin(P.bob)*.03:WY-.8+Math.sin(P.bob)*.05;cam.y+=(want-cam.y)*Math.min(1,dt*(sw?3:9));
  if(sw===2){P.under=(P.under||0)+dt;if(P.under>8){FP.setSwim(1);toast('Riemergi a prendere fiato');poolUi()}}else P.under=0;
  try{FP._P.camY=cam.y<WY?-1:1}catch(e){}
  // vapore, cerchi d'onda, bolle
  if(P.steam.length<(P.outdoor?12:46)&&Math.random()<dt*(P.outdoor?4:15))P.steam.push({x:(Math.random()*2-1)*(PX-.2),y:WY+.05,z:PZ0+.3+Math.random()*(PZ1-PZ0-.6),r:.22+Math.random()*.35,life:0,max:4+Math.random()*4,vx:(Math.random()-.5)*.12});
  for(const p of P.steam){p.life+=dt;p.y+=dt*.2;p.r+=dt*.08;p.x+=p.vx*dt}P.steam=P.steam.filter(p=>p.life<p.max);
  if(sw===1&&Math.random()<dt*(moving?3:1))P.rip.push({x:cam.x+(Math.random()-.5)*.2,z:cam.z+(Math.random()-.5)*.2,r:.08});
  if(P.comp&&Math.random()<dt*.8)P.rip.push({x:P.comp.x,z:P.comp.z,r:.08});
  for(const r of P.rip)r.r+=dt*.6;P.rip=P.rip.filter(r=>r.r<2);
  if(sw===2&&Math.random()<dt*6)P.bub.push({x:.35+Math.random()*.3,y:1.02,r:1+Math.random()*2,v:.12+Math.random()*.15});
  for(const b of P.bub){b.y-=b.v*dt;b.x+=Math.sin(P.t*4+b.r*9)*.001}P.bub=P.bub.filter(b=>b.y>-.05);
  partySwimmers(sc);
  for(const w of P.swimmers||[]){const busy=P.talkWith===w&&talkEl.classList.contains('on');if(!busy){w.x=clamp(w.bx+.7*Math.sin(P.t*.13+w.ph),-PX+.45,PX-.45);w.z=clamp(w.bz+.9*Math.sin(P.t*.09+w.ph*1.3),PZ0+.5,PZ1-.6)}
   if(Math.random()<dt*.5)P.rip.push({x:w.x,z:w.z,r:.08})}
  if(P.talkWith&&!talkEl.classList.contains('on'))P.talkWith=null;
 }
 const poolUiEl=document.createElement('div');poolUiEl.id='fzpoolui';
 poolUiEl.innerHTML='<div class="pb"><button data-a="up">⬆ Torna su</button><button data-a="hangar">⬇ Hangar</button><button data-a="dive">🤿 Sotto</button><button data-a="out">🧍 Esci dall’acqua</button></div><div class="ph"></div>';
 {const st=document.createElement('style');st.textContent='#fzpoolui{display:none;position:absolute;left:0;right:0;bottom:14px;z-index:5;pointer-events:none;text-align:center}#fortress.pool #fzpoolui{display:block}'+
  '#fzpoolui .pb{display:flex;gap:6px;justify-content:flex-end;padding:0 10px;flex-wrap:wrap}#fzpoolui button{pointer-events:auto}#fzpoolui .ph{margin-top:6px;color:#e8dccd;font:11px monospace;text-shadow:0 1px 3px #000}'+
  '#fortress.pool #fzparty,#fortress.pool #fzview,#fortress.pool #fzpet,#fortress.pool #fzhint,#fortress.pool #fzmusic,#fortress.pool #fzboom{display:none!important}';document.head.appendChild(st)}
 function poolUi(){if(!S||!S.pool)return;const sw=window.__fzPool?window.__fzPool.swim():0,b=a=>poolUiEl.querySelector('[data-a="'+a+'"]');
  b('up').textContent=S.pool.outdoor?'↩ Torna alle terme':'⬆ Torna su';
  b('up').style.display=sw?'none':'';b('hangar').style.display=sw||S.pool.outdoor?'none':'';b('dive').style.display=sw?'':'none';b('dive').textContent=sw===2?'⬆ Riemergi':'🤿 Sotto';b('out').style.display=sw?'':'none';
  poolUiEl.querySelector('.ph').textContent=S.pool.say&&S.pool.t<S.pool.sayT?'«'+S.pool.say+'»':sw?'Joystick per nuotare · trascina per guardarti intorno':S.pool.outdoor?'Vasca panoramica · cammina fino al bordo per entrare in acqua':'Cammina fino al bordo per entrare in acqua · interruttore a destra: luci e musica'}
 poolUiEl.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!S||!S.pool)return;e.stopPropagation();e.preventDefault();const a=b.dataset.a,FP=window.__fzPool;
  if(a==='up')exitPool();else if(a==='hangar'){exitPool(true);try{window.__fzHangarGo&&window.__fzHangarGo('hangar')}catch(e){}}
  else if(a==='dive'&&FP){FP.setSwim(FP.swim()===2?1:2)}else if(a==='out'&&FP){FP.setSwim(0)}poolUi()});
 root.appendChild(poolUiEl);
 function enterPool(){if(!S)return;if(S.outside)setOutside(false);if(S.sit)try{standUp()}catch(e){}
  const outdoor=hotSite(S.env);
  Object.assign(PL,originalPool,S.modules?.cfg.pool,outdoor?{HW:5.1,PX:3.25,BACK:12.4,PZ1:12.1}:{});
  S.poolPrev=S.cam;S.cam={x:0,y:1.62,z:.95,yaw:0,pitch:-.1};
  const FP=window.__fzPool;S.pool={outdoor,t:0,steam:[],rip:[],bub:[],comp:null,say:null,sayT:0};
  S.poolF=buildPool(S);S.pool.swimmers=[];try{FP&&FP.start();FP&&FP.setSwim&&FP.setSwim(0)}catch(e){} // v6.13: senza festa la piscina è vuota
  for(let i=0;i<30;i++)stepPool(S,.1);S.cam.x=0;S.cam.z=.95;S.cam.y=1.62;
  root.classList.add('pool');joyEl.style.display='';try{window.__fzDuck&&window.__fzDuck(true)}catch(e){}poolUi();
  try{state.poolVisits=(state.poolVisits||0)+1}catch(e){}toast(outdoor?'🏊 Piscina all’aperto · terrazza tra le rocce':'🏊 Piscina calda nella roccia')}
 function exitPool(quiet){if(!S||!S.pool)return;try{window.__fzPool&&window.__fzPool.stop()}catch(e){}
  S.pool=null;root.classList.remove('pool');S.cam=S.poolPrev||S.cam;S.poolPrev=null;
  if(S.elev&&!S.modules){Object.assign(S.cam,{x:S.elev.x+.95,z:S.elev.z,y:1.62,yaw:PI/2,pitch:0});S.level=0;S.onSt=false}
  if(!quiet)try{window.__fzDuck&&window.__fzDuck(false)}catch(e){}}
 function poolTap(px,py){const P=S.pool,FP=window.__fzPool,cam=S.cam;
  // v6.13: tocca la testa di chi è in acqua per parlarci
  for(const w of (P.swimmers||[]).slice().sort((a,b)=>(b.scr?b.scr.h:0)-(a.scr?a.scr.h:0))){const r=w.scr;if(!r)continue;
   if(Math.abs(px-r.x)<Math.max(14,r.h*.3)&&py>r.y-r.h*1.2&&py<Math.max(r.wy,r.y-r.h*.6)+8){
    P.talkWith=w;const prox={g:{...w.g,pool:true},set talkUntil(v){w.talkUntil=v>0?performance.now()+3000:0},get talkUntil(){return w.talkUntil}};
    try{openTalk(prox)}catch(e){console.error(e)}w.talkUntil=performance.now()+3200;return true}}
  const sw=!P.outdoor&&project(cam,PL.sw);if(sw&&sw.z<6&&Math.abs(px-sw.x)<Math.max(14,F/sw.z*.3)&&Math.abs(py-sw.y)<Math.max(16,F/sw.z*.35)){
   if(py<sw.y){state.poolLight=((state.poolLight|0)+1)%((FP&&FP.lights||[0]).length||1)}else{state.poolMusic=!state.poolMusic}
   try{FP.click&&FP.click()}catch(e){}try{toast('💡 '+(FP.lights[((state.poolLight|0)%FP.lights.length)][0])+(state.poolMusic?' · ♪ musica':''))}catch(e){}return true}
  const dq=!P.outdoor&&project(cam,PL.door);if(dq&&dq.z<7&&Math.abs(px-dq.x)<Math.max(16,F/dq.z*.75)&&Math.abs(py-dq.y)<Math.max(20,F/dq.z*1.2)){exitPool();return true}
  if(FP&&FP.swim()===0){const wp=[[-PL.PX,PL.WY,PL.PZ0],[PL.PX,PL.WY,PL.PZ0],[PL.PX,PL.WY,PL.PZ1],[-PL.PX,PL.WY,PL.PZ1]],cp=clipNear(wp.map(p=>toCam(cam,p)));
   if(cp.length>2){const pp=cp.map(scr);let inside=false;for(let i=0,j=pp.length-1;i<pp.length;j=i++){const a=pp[i],b=pp[j];if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])inside=!inside}
    if(inside&&Math.hypot(cam.x-clamp(cam.x,-PL.PX,PL.PX),cam.z-clamp(cam.z,PL.PZ0,PL.PZ1))<2.2){FP.setSwim(1);cam.x=clamp(cam.x,-PL.PX+.5,PL.PX-.5);cam.z=clamp(cam.z,PL.PZ0+.5,PL.PZ1-.5);toast('🏊 Sei in acqua: è calda');poolUi();return true}}}
  return false}
 window.__fzPool3D={enter:enterPool,exit:exitPool,active:()=>!!(S&&S.pool),PL};
 /* ───────── input ───────── */
 const joy={x:0,y:0},keys={};let look=null,joyId=null;
 cv.addEventListener('pointerdown',e=>{
  if(!S)return;e.preventDefault();
  const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*RW/r.width,py=(e.clientY-r.top)*RH/r.height;
  if(S.landscape){look={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture?.(e.pointerId);return}
  if(S.pool){if(poolTap(px,py))return;look={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture?.(e.pointerId)}catch(_){}return}
  if(root.classList.contains('photo')){root.classList.remove('photo');return}
  if(!S.outside&&S.modules){
   const at=S.modules.roomAt(S.cam.x,S.cam.z),p=hitPerson(px,py);
   if(p&&S.modules.roomAt(p.x,p.z)===at&&Math.hypot(p.x-S.cam.x,p.z-S.cam.z)<3){openTalk(p);return}
  }
  if(!S.outside&&!S.modules){const hp=hitPerson(px,py);S.pendTalk=hp?{p:hp,x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}:null; // v6.18: si parla solo con un tocco sulla testa, non mentre ti guardi intorno
   if(window.__fzDecorTap&&window.__fzDecorTap(px,py))return;
   if(hitGift(px,py)){takeGift();return}
   if(hitJuke(px,py)){tapJuke();return}
   {const g=hitArcade(px,py);if(g>=0&&window.__fzArcade){window.__fzArcade(g);return}}
   if(S&&S.elev&&S.cam.y<ROOM.h&&S.cam.x<ROOM.x0+.2&&window.__fzHangar){const q=project(S.cam,[S.elev.x,S.elev.y,S.elev.z]);if(q&&q.z<4.5&&Math.abs(q.x-px)<Math.max(18,F/q.z*.45)&&Math.abs(q.y-py)<Math.max(24,F/q.z*.9)){window.__fzHangar();return}}
   if(hitLibrary(px,py)||hitBigLib(px,py)){if(S.cam.y>WG.BF-.2&&window.__fzBed&&window.__fzBed.libTap())return;openShelf();return}
   if(hitDoor(px,py)){tapDoor();return}
   if(!S.sit){const st=hitSeat(px,py);if(st){sitOn(st);return}}
   for(const t of S.trophies||[]){if((S.cam.y>ROOM.h+.15)!==true)break;const q=project(S.cam,[t.x,t.y,t.z]);if(q&&q.z<4&&Math.hypot(q.x-px,q.y-py)<Math.max(14,F/q.z*.25)){toast('🦌 '+t.name+' · '+S.env.planet);return}}}
  if(talkEl.classList.contains('on'))talkEl.classList.remove('on');
  const cs=S.catScreen;if(!S.outside&&cs&&Math.hypot(px-cs.x,py-cs.y)<Math.max(cs.r,14)){pet(1.4);look={id:e.pointerId,x:e.clientX,y:e.clientY,pet:true};return}
  look={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture?.(e.pointerId)}catch(_){}
 });
 cv.addEventListener('pointermove',e=>{
  if(!S||!look||look.id!==e.pointerId)return;
  const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;
  if(look.pet){pet(.35);return}
  if(S.landscape){S.cam.yaw+=dx*.006;S.cam.pitch=clamp(S.cam.pitch-dy*.005,-1.1,1);return}
  if(S.outside&&S.walk){S.walk.ly+=dx*.006;S.walk.lp=clamp(S.walk.lp-dy*.005,-1.1,1.0);return}
  if(S.outside){const o=S.orb;o.yaw+=dx*.006;o.el=clamp(o.el+dy*.004,-.04,.95);o.idle=0;return}
  S.cam.yaw+=dx*.006;S.cam.pitch=clamp(S.cam.pitch-dy*.005,-1.1,1.0);
 });
 const endLook=e=>{if(look&&look.id===e.pointerId)look=null;
  const pt=S&&S.pendTalk;if(pt&&pt.id===e.pointerId){S.pendTalk=null;if(e.type==='pointerup'&&Math.hypot(e.clientX-pt.x,e.clientY-pt.y)<10&&performance.now()-pt.t<450&&!talkEl.classList.contains('on'))openTalk(pt.p)}};
 cv.addEventListener('pointerup',endLook);cv.addEventListener('pointercancel',endLook);
 cv.addEventListener('wheel',e=>{if(S&&S.outside&&S.walk){e.preventDefault();return}if(S&&S.outside){e.preventDefault();S.orb.dist=clamp(S.orb.dist*(1+e.deltaY*.001),6.5,48);S.orb.idle=0;return}if(S){e.preventDefault();S.cam.pitch=clamp(S.cam.pitch-e.deltaY*.001,-1.1,1)}},{passive:false});
 joyEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();joyId=e.pointerId;try{joyEl.setPointerCapture?.(e.pointerId)}catch(_){}moveJoy(e)});
 joyEl.addEventListener('pointermove',e=>{if(joyId===e.pointerId)moveJoy(e)});
 const endJoy=e=>{if(joyId!==e.pointerId)return;joyId=null;joy.x=joy.y=0;knob.style.transform=''};
 joyEl.addEventListener('pointerup',endJoy);joyEl.addEventListener('pointercancel',endJoy);
 function moveJoy(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=r.width/2,l=Math.min(1,Math.hypot(dx,dy)/m),a=Math.atan2(dy,dx);joy.x=Math.cos(a)*l;joy.y=Math.sin(a)*l;knob.style.transform='translate('+(joy.x*m*.55)+'px,'+(joy.y*m*.55)+'px)'}
 addEventListener('keydown',e=>{if(!S)return;if(e.key==='Escape'){closeFortress();return}keys[e.key.length===1?e.key.toLowerCase():e.key]=true});
 addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
 function pet(v){if(!S)return;if(!S.petting){Snd.meow(.35,0);S.meowT=40}S.petting=Math.min(2,S.petting+v);S.catLookTarget=0}
 petBtn.addEventListener('click',()=>{pet(2);if(S&&S.catMode!=='lap'){const P2=catPt(S),q=project(S.cam,P2);if(!q||q.x<0||q.x>RW){S.cam.yaw=Math.atan2(P2[0]-S.cam.x,P2[2]-S.cam.z);S.cam.pitch=-.45}}});
 root.querySelector('#fzexit').addEventListener('click',()=>closeFortress());
 const viewBtn=root.querySelector('#fzview');
 function setOutside(on){
  if(!S)return;if(S.landscape)exitLandscape();S.outside=on;if(!on&&S.walk)leaveWalk();S.walk=null;root.classList.remove('walking');
  if(on){S.icam=S.icam||S.cam;S.cam=S.ocam;orbitCam(S)}else{S.cam=S.icam}
  root.classList.toggle('out',on);try{talkEl.classList.remove('on')}catch(e){}viewBtn.textContent=on?'🛋️ Entra':'🏡 Fuori';
  hintEl.textContent=on?'Trascina per girarle intorno · joystick: ruota e avvicina · 📷 foto':'Trascina per guardarti intorno · joystick per camminare · tocca Micu, il gatto';
  clearTimeout(setOutside.t);if(hintOnce(on?'out':'in')){hintEl.style.opacity='1';setOutside.t=setTimeout(()=>{hintEl.style.opacity='0'},5000)}else hintEl.style.opacity='0';
 }
 // v6.26: le scritte d'aiuto ricorrenti compaiono solo la prima volta
 function hintOnce(k){const H=state.hintSeen??={};if(H[k])return false;H[k]=1;return true}
 viewBtn.addEventListener('click',()=>setOutside(!(S&&S.outside)));
 root.querySelector('#fzphoto').addEventListener('click',e=>{e.stopPropagation();root.classList.add('photo')});
 root.querySelector('#fztime').addEventListener('click',e=>{if(!S)return;S.fast=!S.fast;e.currentTarget.textContent=S.fast?'⏸ Tempo reale':'⏩ Tempo'});
 root.querySelector('#fzsound').addEventListener('click',e=>{e.currentTarget.textContent=Snd.toggle()?'🔇':'🔊'});
 /* ───────── v5.8 · vista esterna: la fortezza vista da fuori, curata come una fotografia ─────────
    Uno sperone di roccia sospeso sulla nebbia (o sul mare), la casa sulle palafitte, tetto a capanna,
    camino in pietra col fumo piegato dal vento, vetrate che riflettono il cielo di giorno e brillano di
    caldo la notte. Luce del sole con ombre, controluce, foschia per distanza, bagliori, grana e
    correzione colore cinematografica. La camera gira lentamente da sola quando non la tocchi. */
 const HT=[.2,2.0,.1];
 function extColors(e){
  const wood=e.style==='wood';
  return {wall:wood?[[124,84,52],[110,73,45]]:[[148,146,140],[136,134,128]],
   roof:e.cold?[226,232,242]:wood?[70,52,42]:[84,84,88],fascia:wood?[58,40,26]:[66,66,68],
   stone:[108,100,92],stone2:[88,82,76],
   top:e.pal&&!e.cold?e.pal.ground:e.cold?[222,230,240]:e.desert?[196,150,102]:e.lava?[52,44,42]:e.forest?[72,102,60]:e.gas?[150,128,140]:[106,114,90],
   rock:e.pal?(e.cold?mix(e.pal.rock,[118,122,132],.5):e.pal.rock):e.cold?[118,122,132]:e.desert?[168,116,76]:e.lava?[44,37,37]:e.gas?[122,104,118]:[100,94,88]};
 }
 function faceTo(L,pts,col,kind,out,extra){let n=normalOf(pts);if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){pts=pts.slice().reverse();n=normalOf(pts)}L.push({pts,col,kind,n,...(extra||{})})}
 /* v5.9b · sentiero scavato nella scogliera: scende a spirale lungo lo sperone.
    Con il mare finisce su un approdo di pietra a pelo d'acqua; senza mare entra in una grotta illuminata da un fuoco. */
 /* v5.9c · dalla porta si esce su un pianerottolo e una scala di legno scende lungo la parete sud fino al pianoro */
 function buildDoorStair(sc,L,C){
  const door=L.find(f=>f.kind==='door');const xs=door?door.pts.map(p=>p[0]):[1,1.9],dz=door?door.pts[0][2]:ROOM.z0-.14;
  const xa=Math.min(...xs),xb=Math.max(...xs),wood=false;sc.leds=[];
  const zf=sc.nicheZ??dz,plank=wood?[118,82,50]:[120,118,112],dark=dk(plank,.7),post=wood?[70,52,36]:[90,90,88],zO=zf-.95,zI=zf-.06,EYE=1.6;
  const top=(a,b,y)=>faceTo(L,[[a,y,zO],[b,y,zO],[b,y,zI],[a,y,zI]],plank,'stair',[0,1,0]);
  // pianerottolo davanti alla porta
  top(xa-.2,xb+.25,0);faceTo(L,[[xa-.2,-.14,zO],[xb+.25,-.14,zO],[xb+.25,0,zO],[xa-.2,0,zO]],dark,'stair',[0,0,-1]);
  // v6.8 · la scala scende a rampe alterne lungo la parete sud (il monolite ora è alto il triplo)
  const N=Math.round(-GY/.2),rise=.2,run=sc.env.seaStack?.2:.24,FL=3,P=Math.ceil(N/FL),BW=1.05,route=[[ (xa+xb)/2,EYE,dz-.5],[(xa+xb)/2,EYE,zf-.5],[xa-.05,EYE,zf-.5]];
  const xW=xa-.2,xE=xW-P*run;let last=null;
  for(let i=0;i<N;i++){const f=Math.floor(i/P),j=i%P,dir=f%2?1:-1,xs=f%2?xE:xW,x1=xs+dir*j*run,x0=x1+dir*run,y=-(i+1)*rise,zo=zO-f*BW,zi=zI-f*BW;
   const lo=Math.min(x0,x1),hi=Math.max(x0,x1);
   faceTo(L,[[lo,y,zo],[hi,y,zo],[hi,y,zi],[lo,y,zi]],plank,'stair',[0,1,0]);
   faceTo(L,[[x1,y,zo],[x1,y,zi],[x1,y+rise,zi],[x1,y+rise,zo]],dk(plank,.82),'stair',[-dir,0,0]);   // alzata
   faceTo(L,[[lo,y-.06,zo],[hi,y-.06,zo],[hi,y,zo],[lo,y,zo]],dark,'stair',[0,0,-1]);
   if(i%3===0){const px=x1+dir*.05;faceTo(L,[[px-.03,y,zo+.04],[px+.03,y,zo+.04],[px+.03,y+.95,zo+.04],[px-.03,y+.95,zo+.04]],post,'stair',[0,0,-1])}
   if(i%3===1){for(const zz of [zo+.1,zi-.16]){faceTo(L,[[x1-dir*.004,y+.05,zz],[x1-dir*.004,y+.05,zz+.06],[x1-dir*.004,y+.1,zz+.06],[x1-dir*.004,y+.1,zz]],[255,200,130],'stair',[-dir,0,0],{led:1});sc.leds.push([x1-dir*.06,y+.07,zz+.03])}}
   if(i%5===4){const x=(x0+x1)/2;faceTo(L,[[x-.06,GY,zo+.3],[x+.06,GY,zo+.3],[x+.06,y,zo+.3],[x-.06,y,zo+.3]],post,'stair',[0,0,-1])}
   route.push([(x0+x1)/2,y+EYE,(zo+zi)/2]);
   // pianerottolo di svolta in fondo alla rampa: unisce questa rampa alla successiva, più fuori
   if(j===P-1&&i<N-1){const xa2=dir<0?x0-.9:x0,xb2=dir<0?x0:x0+.9,zo2=zo-BW;
    faceTo(L,[[xa2,y,zo2],[xb2,y,zo2],[xb2,y,zi],[xa2,y,zi]],plank,'stair',[0,1,0]);faceTo(L,[[xa2,y-.14,zo2],[xb2,y-.14,zo2],[xb2,y,zo2],[xa2,y,zo2]],dark,'stair',[0,0,-1]);
    faceTo(L,[[(xa2+xb2)/2-.06,GY,zo2+.1],[(xa2+xb2)/2+.06,GY,zo2+.1],[(xa2+xb2)/2+.06,y,zo2+.1],[(xa2+xb2)/2-.06,y,zo2+.1]],post,'stair',[0,0,-1]);
    route.push([(xa2+xb2)/2,y+EYE,(zo+zi)/2]);route.push([(xa2+xb2)/2,y+EYE,(zo2+zo)/2+.05])}
   last={x0,x1,dir,zo,zi,y};
  }
  // corrimano esterno di ogni rampa
  for(let f=0;f<FL;f++){const dir=f%2?1:-1,xs=f%2?xE:xW,n=Math.min(P,N-f*P);if(n<=0)break;const xe2=xs+dir*n*run,ys=-f*P*rise,ye=-(f*P+n)*rise,zo=zO-f*BW;
   faceTo(L,[[xs,ys+.9,zo+.04],[xe2,ye+.9,zo+.04],[xe2,ye+.96,zo+.04],[xs,ys+.96,zo+.04]],post,'stair',[0,0,-1]);
   faceTo(L,[[xs,ys-.2,zo],[xe2,ye-.2,zo],[xe2,ye,zo],[xs,ys,zo]],dk(dark,.9),'stair',[0,0,-1])}
  const xe=last.x0;
  const foot=[xe+last.dir*(sc.env.seaStack?.15:.35),GY,(last.zo+last.zi)/2];route.push([foot[0],GY+EYE,foot[2]]);
  sc.walkStart=route;return foot;
 }
 function buildCliffPath(sc,L,rings,cx,cz,C,foot){
  const e=sc.env,sd=e.seed,sea=!!e.seaStack;
  const rAt=y=>{for(let k=0;k<rings.length-1;k++){const [ya,ra]=rings[k],[yb,rb]=rings[k+1];if(y<=ya&&y>=yb)return ra+(rb-ra)*(ya-y)/(ya-yb)}return rings[rings.length-1][1]};
  // il sentiero parte dal bordo del pianoro, proprio dove arriva la scala della porta
  const yEnd=sea?-11.55-LIFT:GY-5.2,turns=sea?1.05:.72,a0=foot?Math.atan2(foot[2]-cz,(foot[0]-cx)/1.12)+.25:R(sd+901)*TAU,steps=sea?52:30;
  const route=(sc.walkStart||[]).slice(),EYE=1.6;
  const stone=mix(C.rock,[150,140,128],.35),dark=dk(stone,.72);
  sc.pathPts=[];
  for(let i=0;i<steps;i++){
   const t=i/(steps-1),y=GY-.08+(yEnd-GY+.08)*t,a=a0+t*turns*TAU,r=rAt(y)*1.07+.2;
   const ca=Math.cos(a),sa=Math.sin(a),tx=-sa,tz=ca; // radiale e tangente
   const w=Math.max(.42,r*1.12*turns*TAU/(steps-1)/2+.08),inr=r-.75,out=r+.32,y0=y-.16;
   const P=(rr,tt,yy)=>[cx+(ca*rr+tx*tt)*1.12,yy,cz+sa*rr+tz*tt];
   const top=[P(inr,-w,y),P(out,-w,y),P(out,w,y),P(inr,w,y)];
   faceTo(L,top,dk(stone,.93+R(sd+950+i)*.12),'path',[0,1,0]);
   faceTo(L,[P(out,-w,y0),P(out,w,y0),P(out,w,y),P(out,-w,y)],dark,'path',[ca,0,sa]);
   faceTo(L,[P(inr,-w,y0),P(out,-w,y0),P(out,-w,y),P(inr,-w,y)],dk(dark,.9),'path',[-tx,0,-tz]);
   faceTo(L,[P(inr,w,y0),P(out,w,y0),P(out,w,y),P(inr,w,y)],dk(dark,.9),'path',[tx,0,tz]);
   // paletti con la corda ogni 4 gradini, sul lato verso il vuoto
   if(i%3===1){for(const tt of [-w+.06,w-.12]){const a1=P(inr+.02,tt,y+.04),a2=P(inr+.02,tt+.06,y+.04),a3=P(inr+.02,tt+.06,y+.09),a4=P(inr+.02,tt,y+.09);faceTo(L,[a1,a2,a3,a4],[255,200,130],'path',[ca,0,sa],{led:1});sc.leds.push(P(inr+.08,tt+.03,y+.07))}} // LED caldi ogni 3 gradini, ai lati
   if(i%4===0){const b=P(out-.06,0,y),pw=.04;faceTo(L,[[b[0]-pw,y,b[2]],[b[0]+pw,y,b[2]],[b[0]+pw,y+.55,b[2]],[b[0]-pw,y+.55,b[2]]],[70,52,36],'path',[ca,0,sa])}
   sc.pathPts.push(P(out-.06,0,y+.5));
   const m=P((inr+out)/2+.05,0,y);route.push([m[0],y+EYE,m[2]]);
  }
  const tEnd=a0+turns*TAU,ce=Math.cos(tEnd),se=Math.sin(tEnd),rEnd=rAt(yEnd)*1.07+.2;
  const Q=(rr,tt,yy)=>[cx+(ce*rr-se*tt)*1.12,yy,cz+se*rr+ce*tt];
  if(sea){
   // approdo: una lastra di pietra a pelo d'acqua e un palo d'ormeggio
   const y=-11.62-LIFT,top=[Q(rEnd-.6,-1.1,y),Q(rEnd+1.6,-1.1,y),Q(rEnd+1.6,1.1,y),Q(rEnd-.6,1.1,y)];
   faceTo(L,top,dk(stone,.85),'path',[0,1,0]);
   faceTo(L,[Q(rEnd+1.6,-1.1,y-.5),Q(rEnd+1.6,1.1,y-.5),Q(rEnd+1.6,1.1,y),Q(rEnd+1.6,-1.1,y)],dk(stone,.6),'path',[ce,0,se]);
   const b=Q(rEnd+1.35,.8,y);faceTo(L,[[b[0]-.07,y,b[2]],[b[0]+.07,y,b[2]],[b[0]+.07,y+.9,b[2]],[b[0]-.07,y+.9,b[2]]],[64,46,32],'path',[ce,0,se]);
   sc.caveFire=null;sc.caveRoom=null;
   {const m=Q(rEnd+.9,0,y);route.push([m[0],y+EYE,m[2]])}sc.walkEnd={kind:'sea',look:[ce,se]};
  }else{
   // v6.5 · la grotta è una stanza brutalista: un cubo di cemento scavato nella roccia, aperto verso il vuoto,
   // con una poltrona che guarda le intemperie e luci a scomparsa che lavano le pareti verso l'alto
   const y=yEnd-.05,rr=rAt(y)*1.07+.07,HW2=2.1,D=4.6,HH=3.1,u0=rr-D,u1=rr+.05,OW=1.25,OH=2.45;
   const conc=mix([92,90,88],stone,.25),concD=dk(conc,.78),concL=dk(conc,1.08);
   const R1=(pts,col,out,ex)=>faceTo(L,pts,col,'path',out,{room:1,...(ex||{})});
   const inw=[-ce,0,-se];
   // pavimento, soffitto, fondo, pareti laterali (rivolti verso l'interno)
   R1([Q(u0,-HW2,y),Q(u1,-HW2,y),Q(u1,HW2,y),Q(u0,HW2,y)],dk(conc,.7),[0,1,0]);
   R1([Q(u0,-HW2,y+HH),Q(u1,-HW2,y+HH),Q(u1,HW2,y+HH),Q(u0,HW2,y+HH)],dk(conc,.55),[0,-1,0]);
   R1([Q(u0,-HW2,y),Q(u0,HW2,y),Q(u0,HW2,y+HH),Q(u0,-HW2,y+HH)],conc,[ce,0,se]);
   for(const sd of [-1,1])R1([Q(u0,sd*HW2,y),Q(u1,sd*HW2,y),Q(u1,sd*HW2,y+HH),Q(u0,sd*HW2,y+HH)],sd<0?concD:concL,[-se*sd*-1,0,ce*sd*-1]);
   // parete verso il vuoto con il vano rettangolare (vista dentro e fuori)
   for(const [a,b,c2,d] of [[-HW2,-OW,0,HH],[OW,HW2,0,HH],[-OW,OW,OH,HH]]){
    R1([Q(u1,a,y+c2),Q(u1,b,y+c2),Q(u1,b,y+d),Q(u1,a,y+d)],concD,inw);
    faceTo(L,[Q(u1+.02,a,y+c2),Q(u1+.02,b,y+c2),Q(u1+.02,b,y+d),Q(u1+.02,a,y+d)],dk(conc,.9),'path',[ce,0,se],{room:2})}
   // spalle del vano: lo spessore del muro
   for(const sd of [-1,1])faceTo(L,[Q(u1,sd*OW,y),Q(u1+.35,sd*OW,y),Q(u1+.35,sd*OW,y+OH),Q(u1,sd*OW,y+OH)],concD,'path',[se*sd,0,-ce*sd],{room:2});
   faceTo(L,[Q(u1,-OW,y+OH),Q(u1+.35,-OW,y+OH),Q(u1+.35,OW,y+OH),Q(u1,OW,y+OH)],dk(conc,.6),'path',[0,-1,0],{room:2});
   // segni dei casseri sulle pareti: listelli scuri orizzontali
   for(let k=1;k<5;k++){const yy=y+k*HH/5;for(const sd of [-1,1])R1([Q(u0,sd*(HW2-.005),yy),Q(u1,sd*(HW2-.005),yy),Q(u1,sd*(HW2-.005),yy+.02),Q(u0,sd*(HW2-.005),yy+.02)],dk(conc,.6),[-se*sd*-1,0,ce*sd*-1]);
    R1([Q(u0+.005,-HW2,yy),Q(u0+.005,HW2,yy),Q(u0+.005,HW2,yy+.02),Q(u0+.005,-HW2,yy+.02)],dk(conc,.62),[ce,0,se])}
   // luci a scomparsa: gole luminose a filo pavimento lungo le pareti, la luce sale sul cemento
   sc.caveUp=[];
   const strip=(ua,ub,ta,tb,out)=>{R1([Q(ua,ta,y+.005),Q(ub,tb,y+.005),Q(ub,tb,y+.06),Q(ua,ta,y+.06)],[255,196,120],out,{led:1})};
   strip(u0+.03,u0+.03,-HW2+.1,HW2-.1,[ce,0,se]);for(const sd of [-1,1])strip(u0+.2,u1-.3,sd*(HW2-.03),sd*(HW2-.03),[-se*sd*-1,0,ce*sd*-1]);
   for(let k=0;k<5;k++)sc.caveUp.push({p:Q(u0+.06,-HW2+.45+k*(HW2*2-.9)/4,y+.05),n:[ce,0,se]});
   for(const sd of [-1,1])for(let k=0;k<4;k++)sc.caveUp.push({p:Q(u0+.5+k*(D-1.1)/3,sd*(HW2-.06),y+.05),n:[-se*sd*-1,0,ce*sd*-1]});
   // poltrona di cuoio rivolta verso il vano (e verso la tempesta), tappeto scuro, tavolino
   const boxQ=(ua,ub,ta,tb,ya,yb,col)=>{const c1=dk(col,.82);
    R1([Q(ua,ta,yb),Q(ub,ta,yb),Q(ub,tb,yb),Q(ua,tb,yb)],col,[0,1,0]);
    faceTo(L,[Q(ub,ta,ya),Q(ub,tb,ya),Q(ub,tb,yb),Q(ub,ta,yb)],col,'path',[ce,0,se],{room:1});
    faceTo(L,[Q(ua,ta,ya),Q(ua,tb,ya),Q(ua,tb,yb),Q(ua,ta,yb)],c1,'path',[-ce,0,-se],{room:1});
    faceTo(L,[Q(ua,ta,ya),Q(ub,ta,ya),Q(ub,ta,yb),Q(ua,ta,yb)],c1,'path',[se,0,-ce],{room:1});
    faceTo(L,[Q(ua,tb,ya),Q(ub,tb,ya),Q(ub,tb,yb),Q(ua,tb,yb)],c1,'path',[-se,0,ce],{room:1})};
   const ua=u0+1.25,lea=[128,74,44];
   R1([Q(ua-.6,-1.1,y+.01),Q(ua+2.1,-1.1,y+.01),Q(ua+2.1,1.1,y+.01),Q(ua-.6,1.1,y+.01)],[44,38,36],[0,1,0]);
   boxQ(ua,ua+.82,-.5,.5,y,y+.42,lea);                 // seduta
   boxQ(ua-.08,ua+.16,-.5,.5,y+.42,y+1.12,dk(lea,.9));  // schienale
   for(const sd of [-1,1])boxQ(ua+.02,ua+.8,sd>0?.4:-.58,sd>0?.58:-.4,y+.42,y+.66,dk(lea,.95)); // braccioli
   boxQ(ua+.3,ua+.7,.85,1.2,y,y+.5,[40,40,42]);
   boxQ(u1-1.2,u1-.9,HW2-.08,HW2-.02,y+1.0,y+1.4,[30,30,32]);R1([Q(u1-1.13,HW2-.085,y+1.12),Q(u1-.97,HW2-.085,y+1.12),Q(u1-.97,HW2-.085,y+1.26),Q(u1-1.13,HW2-.085,y+1.26)],[255,40,30],[se,0,-ce],{led:1}); // pulsante d'autodistruzione       // tavolino di cemento
   // v6.12 · la stanza è dentro la montagna: uno sperone di roccia la avvolge (sopra, ai lati, sotto) e si fonde col pendio
   {const rk=dk(C.rock,.82),T=HW2+.7,ub=u0-.6,R2_=(pts,col,out)=>faceTo(L,pts,col,'path',out,{room:2});
    for(const [a,b,c2,d] of [[-T,-HW2,-1.2,HH+.6],[HW2,T,-1.2,HH+.6],[-HW2,HW2,-1.2,0],[-HW2,HW2,HH,HH+.6]])R2_([Q(u1+.03,a,y+c2),Q(u1+.03,b,y+c2),Q(u1+.03,b,y+d),Q(u1+.03,a,y+d)],dk(rk,.95),[ce,0,se]);
    for(const sd of [-1,1])R2_([Q(u1+.03,sd*T,y-1.2),Q(u1+.03,sd*T,y+HH+.6),Q(ub,sd*(T+1.4),y+HH+3.8),Q(ub,sd*(T+1.4),y-5.5)],dk(rk,sd<0?.78:.9),[-se*sd,0,ce*sd]);
    R2_([Q(u1+.03,-T,y+HH+.6),Q(u1+.03,T,y+HH+.6),Q(ub,T+1.4,y+HH+3.8),Q(ub,-T-1.4,y+HH+3.8)],dk(rk,1.05),[ce*.6,1,se*.6]);
    R2_([Q(u1+.03,-T,y-1.2),Q(ub,-T-1.4,y-5.5),Q(ub,T+1.4,y-5.5),Q(u1+.03,T,y-1.2)],dk(rk,.62),[ce*.6,-1,se*.6])}
   sc.caveFire=null;sc.caveRoom={u0,u1,rr,y,HW2,OW,OH,cx,cz,ce,se,ua};sc.caveN=[ce,0,se];
   {const m=Q(rr+1.2,0,y);route.push([m[0],y+EYE,m[2]]);const m2=Q(rr-.6,0,y);route.push([m2[0],y+EYE,m2[2]]);const m3=Q(ua+.5,0,y);route.push([m3[0],y+1.18,m3[2]])}
   sc.walkEnd={kind:'cave',look:[ce,se]};
  }
  // lunghezze cumulative del percorso a piedi (porta → scala → pianoro → sentiero → fondo)
  let acc=0;sc.walkRoute=route.map((p,i)=>{if(i)acc+=Math.hypot(p[0]-route[i-1][0],p[1]-route[i-1][1],p[2]-route[i-1][2]);return {p,s:acc}});
  sc.cliffAxis=[cx,cz];sc.caveSin=sc.caveRoom?sc.walkRoute[sc.walkRoute.length-2].s:null;
 }
 function inCave(sc){const C=sc.caveRoom;if(!C)return false;const dx=(sc.cam.x-C.cx)/1.12,dz=sc.cam.z-C.cz,u=dx*C.ce+dz*C.se,t=-dx*C.se+dz*C.ce;return u<C.u1+.02&&u>C.u0-.2&&Math.abs(t)<C.HW2+.2&&sc.cam.y<C.y+3.4}
 function drawSteps(c,sc,sun,steps,fogC){
  const C=sc.caveRoom,inside=C&&inCave(sc);let clip=null;
  if(C&&!inside){const Q=(u,t,y)=>[C.cx+(C.ce*u-C.se*t)*1.12,y,C.cz+C.se*u+C.ce*t];const pts=[Q(C.u1,-C.OW,C.y),Q(C.u1,C.OW,C.y),Q(C.u1,C.OW,C.y+C.OH),Q(C.u1,-C.OW,C.y+C.OH)].map(p=>toCam(sc.cam,p));const cp=clipNear(pts);if(cp.length>2)clip=cp.map(scr)}
  // v6.12 · i gradini e lo sperone sul lato opposto della montagna non si vedono attraverso la roccia
  const A=sc.cliffAxis;let cr=null;if(A){const dx=(sc.cam.x-A[0])/1.12,dz=sc.cam.z-A[1],d=Math.hypot(dx,dz);if(d>12&&!inside)cr=[dx/d,dz/d]}
  for(const it of steps){if(it.f.kind!=='path')continue;
   if(cr&&it.f.room!==1){const P=it.f.pts;let mx=0,mz=0;for(const q of P){mx+=q[0];mz+=q[2]}mx/=P.length;mz/=P.length;const ux=(mx-A[0])/1.12,uz=mz-A[1],l=Math.hypot(ux,uz);if(l>9&&(ux*cr[0]+uz*cr[1])/l<-.3)continue}
   if(it.f.room===1&&!inside){if(!clip)continue;c.save();c.beginPath();clip.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.clip();drawFace(c,sc,sun,it,fogC);c.restore();continue}
   if(it.f.room===2&&inside)continue;
   drawFace(c,sc,sun,it,fogC)}
 }
 // lame di luce calda che salgono sulle pareti della stanza nella roccia
 function caveUplights(c,sc){const C=sc.caveRoom;if(!C||!sc.walk)return;const inside=inCave(sc);if(!inside)return;
  c.save();c.globalCompositeOperation='lighter';
  for(const L of sc.caveUp||[]){const b=project(sc.cam,L.p),t=project(sc.cam,[L.p[0],L.p[1]+2.4,L.p[2]]);if(!b||!t)continue;const w=.38*F/b.z,wt=.7*F/t.z;
   const g=c.createLinearGradient(0,b.y,0,t.y);g.addColorStop(0,'rgba(255,190,110,.42)');g.addColorStop(.35,'rgba(255,170,90,.16)');g.addColorStop(1,'rgba(255,160,80,0)');c.fillStyle=g;
   c.beginPath();c.moveTo(b.x-w/2,b.y);c.lineTo(b.x+w/2,b.y);c.lineTo(t.x+wt/2,t.y);c.lineTo(t.x-wt/2,t.y);c.closePath();c.fill();glow(c,b,.5*F/b.z,[255,190,120],.35)}
  c.restore()}
 function buildOutside(sc){
  const e=sc.env,sd=e.seed,C=extColors(e),{x0,x1,z0,z1}=ROOM,h=ROOM.h+ROOM.h2,L=[],B={faces:L};sc.ext=L;
  const boxL=(a,b,c2,d,f,g,col,kind,sides)=>box(B,a,b,c2,d,f,g,col,kind,sides);
  const cx=.3,cz=.2,N=16;
  // sperone di roccia: anelli irregolari che si allargano verso il basso
  const rings=e.seaStack?[[GY,12.2],[GY-.4,12.5],[-8-LIFT,12.8],[-10-LIFT,13.3],[-12.6-LIFT,14.0]]:[[GY,13.2],[GY-.45,13.7],[GY-3.5,14.6],[GY-11,16.4],[GY-33,19.6]];
  if(e.seaStack){sc.seaY=-12-LIFT;sc.stackBase=null}
  const ring=rings.map(([y,r],k)=>Array.from({length:N},(_,j)=>{const a=j/N*TAU,rr=r*(1+(R(sd+k*31+j*7)-.5)*(k?.3:.16));return [cx+Math.cos(a)*rr*1.12,y+(k?(R(sd+k*13+j)-.5)*.9:(R(sd+j*5)-.5)*.2),cz+Math.sin(a)*rr]}));
  sc.plateau=ring[0];
  const ctr=[cx,GY+.06,cz];
  for(let j=0;j<N;j++)faceTo(L,[ctr,ring[0][j],ring[0][(j+1)%N]],dk(C.top,.96+R(sd+j*3)*.05),'ground',[0,1,0]);
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<N;j++){
   const a=ring[k][j],b=ring[k][(j+1)%N],c2=ring[k+1][(j+1)%N],d=ring[k+1][j];
   const base=k===0?mix(C.top,C.rock,.55):C.rock,shade=(.84+R(sd+k*57+j*11)*.22)*(1-k*.08);
   faceTo(L,[a,b,c2,d],dk(base,shade),'rock',[(a[0]+b[0])/2-cx,0,(a[2]+b[2])/2-cz]);
  }
  if(e.seaStack)sc.stackBase=ring[ring.length-1];
  // massi e alberi sul pianoro, lontani dalla casa
  const free=(x,z)=>!(x>x0-5.4&&x<x1+1.4&&z>z0-4.6&&z<z1+1.4);
  if(!e.seaStack)for(let i=0;i<9;i++){const a=R(sd+300+i)*TAU,r=8+R(sd+310+i)*4,x=cx+Math.cos(a)*r*1.12,z=cz+Math.sin(a)*r;if(!free(x,z))continue;const s=.22+R(sd+320+i)*.42,col=dk(C.rock,.95+R(sd+330+i)*.15);boxL(x-s,GY-.05,z-s*.8,x+s,GY+s*1.1,z+s*.8,[col,dk(col,.7),dk(col,.9),dk(col,.85),dk(col,.95),dk(col,.8)],'boulder','tnsew')}
  if(!e.seaStack&&(e.forest||e.cold||(!e.desert&&!e.lava&&!e.gas))){
   const tc=e.cold?[38,62,56]:[34,64,40],snow=[228,236,244];
   for(let i=0;i<9;i++){const a=R(sd+400+i)*TAU,r=8.5+R(sd+410+i)*3.6,x=cx+Math.cos(a)*r*1.12,z=cz+Math.sin(a)*r;if(!free(x,z))continue;
    const hg=1.7+R(sd+420+i)*1.6,wd=.45+R(sd+430+i)*.25,y=GY;
    boxL(x-.07,y,z-.07,x+.07,y+.45,z+.07,[64,48,36],'tree','nsew');
    [[.18,1],[.45,.74],[.7,.48]].forEach(([lv,f],t)=>{const yb=y+hg*lv,yt=y+hg*Math.min(1,lv+.42),ww=wd*f,col=e.cold&&t===2?mix(tc,snow,.55):dk(tc,.9+t*.08);
     const q=[[x-ww,yb,z-ww],[x+ww,yb,z-ww],[x+ww,yb,z+ww],[x-ww,yb,z+ww]];
     for(let s=0;s<4;s++){const p=q[s],p2=q[(s+1)%4];faceTo(L,[p,p2,[x,yt,z]],dk(col,.86+s*.05),'tree',[(p[0]+p2[0])/2-x,.25,(p[2]+p2[2])/2-z])}});
   }
  }
  const finish=()=>{const foot=buildDoorStair(sc,L,C);buildCliffPath(sc,L,rings,cx,cz,C,foot)};
  {buildBrutal(sc,L,boxL);finish();
   if(sc.variant){
    const tip=sc.walkRoute.at(-1).p,dir=sc.walkEnd.look,x=tip[0]+dir[0]*.65,z=tip[2]+dir[1]*.65,y=tip[1]-1.56;
    sc.radioPoint=[x,y+.98,z];
    boxL(x-.11,y,z-.11,x+.11,y+.95,z+.11,[58,84,89],'path');
    boxL(x-.22,y+.73,z-.2,x+.22,y+1.02,z+.2,[124,216,222],'path');
   }
   return} // v5.9.5: tutte le fortezze sono un monolite
  // pavimento sospeso
  boxL(x0-.12,-.36,z0-.12,x1+.06,-.02,z1+.06,[C.fascia,dk(C.fascia,.7),dk(C.fascia,.95),dk(C.fascia,.85),C.fascia,C.fascia],'shell','bnsew');
  // pareti esterne a doghe (ovest e sud)
  const strips=9;
  for(let i=0;i<strips;i++){const ya=-.02+(h+.1)*i/strips,yb=-.02+(h+.1)*(i+1)/strips,col=C.wall[i%2];
   faceTo(L,[[x0-.12,ya,z0-.12],[x0-.12,ya,z1+.06],[x0-.12,yb,z1+.06],[x0-.12,yb,z0-.12]],col,'shell',[-1,0,0]);
   faceTo(L,[[x0-.12,ya,z0-.12],[x1+.06,ya,z0-.12],[x1+.06,yb,z0-.12],[x0-.12,yb,z0-.12]],dk(col,.97),'shell',[0,0,-1]);}
  // porta, finestrella e lanterna sul lato sud
  faceTo(L,[[1.0,0,z0-.14],[1.9,0,z0-.14],[1.9,2.15,z0-.14],[1.0,2.15,z0-.14]],dk(C.fascia,.85),'door',[0,0,-1],{bias:.6});
  faceTo(L,[[-2.1,1.05,z0-.14],[-1.2,1.05,z0-.14],[-1.2,1.85,z0-.14],[-2.1,1.85,z0-.14]],[170,200,215],'win',[0,0,-1],{bias:.6});
  boxL(.72,1.88,z0-.3,.88,2.08,z0-.14,[255,214,150],'lantern','tnsew');
  sc.lantern=[.8,1.98,z0-.3];sc.smallWin=[-1.65,1.45,z0-.15];
  // tetto a capanna con gronde, sottotetto, timpani e colmo
  const rh=h+1.45,ye=h+.12,ex0=x0-.14,ex1=x1+.55,zs=z0-.62,zn=z1+.62,zm=(z0+z1)/2;
  faceTo(L,[[ex0,ye,zs],[ex1,ye,zs],[ex1,rh,zm],[ex0,rh,zm]],C.roof,'roof',[0,1,-1]);
  faceTo(L,[[ex0,ye,zn],[ex1,ye,zn],[ex1,rh,zm],[ex0,rh,zm]],dk(C.roof,.97),'roof',[0,1,1]);
  faceTo(L,[[ex0,ye-.13,zs],[ex1,ye-.13,zs],[ex1,rh-.13,zm],[ex0,rh-.13,zm]],dk(C.fascia,.75),'shell',[0,-1,.6]);
  faceTo(L,[[ex0,ye-.13,zn],[ex1,ye-.13,zn],[ex1,rh-.13,zm],[ex0,rh-.13,zm]],dk(C.fascia,.75),'shell',[0,-1,-.6]);
  faceTo(L,[[ex0,ye-.15,zs],[ex1,ye-.15,zs],[ex1,ye,zs],[ex0,ye,zs]],C.fascia,'shell',[0,0,-1]);
  faceTo(L,[[ex0,ye-.15,zn],[ex1,ye-.15,zn],[ex1,ye,zn],[ex0,ye,zn]],C.fascia,'shell',[0,0,1]);
  for(const [ex,o] of [[ex0,-1],[ex1,1]]){
   faceTo(L,[[ex,ye-.15,zs],[ex,ye,zs],[ex,rh,zm],[ex,rh-.15,zm]],C.fascia,'shell',[o,0,0]);
   faceTo(L,[[ex,ye-.15,zn],[ex,ye,zn],[ex,rh,zm],[ex,rh-.15,zm]],C.fascia,'shell',[o,0,0]);
  }
  faceTo(L,[[x0-.12,h+.08,z0-.12],[x0-.12,h+.08,z1+.06],[x0-.12,rh-.1,zm]],C.wall[0],'shell',[-1,0,0]);
  faceTo(L,[[x1+.06,h-.02,z0-.12],[x1+.06,h-.02,z1+.06],[x1+.06,rh-.1,zm]],C.wall[1],'shell',[1,0,0]);
  faceTo(L,[[x0-.12,h-.02,z1+.06],[x1+.06,h-.02,z1+.06],[x1+.06,h+.5,z1+.06],[x0-.12,h+.5,z1+.06]],C.fascia,'shell',[0,0,1]);
  faceTo(L,[[x0-.12,h+.08,z0-.12],[x1+.06,h+.08,z0-.12],[x1+.06,h+.5,z0-.12],[x0-.12,h+.5,z0-.12]],C.wall[1],'shell',[0,0,-1]);
  boxL(ex0,rh-.04,zm-.09,ex1,rh+.07,zm+.09,C.fascia,'roof','tnsew');
  // camino in pietra addossato al timpano ovest
  const cx0=x0-.88,cx1=x0-.16,cz0=-.42,cz1=.38;
  boxL(cx0,-.45,cz0,cx1,rh+.6,cz1,[C.stone,C.stone2,C.stone,dk(C.stone,.92),C.stone,dk(C.stone2,.95)],'shell','tnsew');
  boxL(cx0-.08,rh+.6,cz0-.08,cx1+.08,rh+.74,cz1+.08,dk(C.stone2,.8),'shell','tbnsew');
  sc.chimTop=[(cx0+cx1)/2,rh+.8,(cz0+cz1)/2];
  // ringhiera del terrazzino
  const rc=dk(C.fascia,1.1);
  for(let x=x0;x<=x1+.7;x+=1.1)boxL(x-.03,-.02,z1+.63,x+.03,.95,z1+.69,rc,'rail','nsew');
  for(let z=z0;z<=z1+.7;z+=1.1)boxL(x1+.63,-.02,z-.03,x1+.69,.95,z+.03,rc,'rail','nsew');
  boxL(x0,.92,z1+.62,x1+.7,.98,z1+.7,rc,'rail','tnsew');
  boxL(x1+.62,.92,z0,x1+.7,.98,z1+.7,rc,'rail','tew');
  sc.shadowPts=[[x0-.9,-.36,z0-.6],[x1+.7,-.36,z0-.6],[x0-.9,-.36,z1+.7],[x1+.7,-.36,z1+.7],[ex0,ye,zs],[ex1,ye,zs],[ex0,ye,zn],[ex1,ye,zn],[ex0,rh,zm],[ex1,rh,zm],sc.chimTop];
  finish();
 }
 /* ── stile brutalista (solo alcune fortezze: quelle con env.style==='brutal'). Vedi docs/art-direction-fortezza.md
    Masse ortogonali in cemento a vista, lastra del tetto spessa e molto sporgente, casa a sbalzo su un unico nucleo,
    setti verticali profondi davanti ai vetri, parapetto pieno, ciminiera a torre, porta in acciaio corten. ── */
 function buildBrutal(sc,L,boxL){
  // v6.15 · cemento grigio scuro brutalista per tutti gli esterni
  const e=sc.env,{x0,x1,z0,z1}=ROOM,h=ROOM.h+ROOM.h2,K=sc.variant?[[...modularPlans[sc.variant].wall],dk(modularPlans[sc.variant].wall,.86)]:[[92,92,94],[85,85,88]],Kd=sc.variant?dk(K[0],.67):[62,62,65],kc=f=>dk(K[0],f);
  const W=x0-.32,S=z0-1.32,XN=x1+1,ZN=z1+1; // v6.20: muri spessi 1 m anche davanti alle vetrate (sguinci profondi 1 m) // filo esterno di pareti e lastra (v6.15: muro sud spesso 1 m in più verso fuori)
  // v5.9.5 · monolite: un unico blocco di cemento, più largo del 50% verso ovest, sollevato di 3 m, con un tetto alto;
  // la casa è ricavata all'interno e si affaccia a nord e a est
  // v5.9.13: il monolite cresce in larghezza e in profondità (pianta quasi quadrata), non solo in lunghezza
  const MW=W-(x1+.72-W)*.55-1,MS=z0-.32-2.7,RT=sc.variant==='mare'?h+2.35:h+3.3+4,NX0=1.0,NX1=2.3,NY=2.6;sc.nicheZ=MS;
  const KS=[kc(.93),Kd,kc(.9),kc(.82),kc(.88),kc(.84)];
  // ala ovest: basamento pieno, pilastro all'angolo, e la galleria interna che si affaccia a nord (vetrata a z1, come la casa)
  boxL(MW,GY-.1,S,W,-.02,ZN,KS,'shell','tnw');
  if(sc.variant==='mare'){
   for(const a of [W,XN-1.6])boxL(a,GY-.1,S+.5,a+1.6,-.64,ZN-.5,KS,'shell','nsew');
  }else boxL(W,GY-.1,S,XN,-.72,ZN,KS,'shell','ne');                    // v6.8 · sotto la casa: il basamento è un cubo chiuso
  boxL(MW,-.02,S,GAL.x0,h+.1,ZN,KS,'shell','nw');
  faceTo(L,[[GAL.x0,-.02,z1+.06],[GAL.x0,-.02,ZN],[GAL.x0,ROOM.h,ZN],[GAL.x0,ROOM.h,z1+.06]],kc(.8),'shell',[1,0,0]);
  boxL(GAL.x0,ROOM.h,S,W,h+.1,ZN,KS,'shell','nb');                // piano di sopra dell'ala: pieno, sopra la galleria
  boxL(MW,GY-.1,MS,NX0,h+.1,S,KS,'shell','sw');                   // ala sud, a sinistra dell'ingresso
  boxL(NX1,GY-.1,MS,XN,h+.1,S,KS,'shell','se');                   // ala sud, a destra dell'ingresso
  boxL(NX0,NY,MS,NX1,h+.1,S,KS,'shell','sb');                     // architrave sopra la nicchia d'ingresso
  boxL(NX0,GY-.1,MS,NX1,-.02,S,KS,'shell','st');                  // sotto il pavimento della nicchia
  faceTo(L,[[NX0,-.02,MS],[NX0,-.02,S],[NX0,NY,S],[NX0,NY,MS]],kc(.78),'shell',[1,0,0]);   // pareti della nicchia
  faceTo(L,[[NX1,-.02,MS],[NX1,-.02,S],[NX1,NY,S],[NX1,NY,MS]],kc(.74),'shell',[-1,0,0]);
  faceTo(L,[[NX0,-.02,S],[1.2,-.02,S],[1.2,NY,S],[NX0,NY,S]],kc(.7),'shell',[0,0,-1]);     // fondo della nicchia attorno alla porta
  faceTo(L,[[2.1,-.02,S],[NX1,-.02,S],[NX1,NY,S],[2.1,NY,S]],kc(.7),'shell',[0,0,-1]);
  faceTo(L,[[1.2,2.2,S],[2.1,2.2,S],[2.1,NY,S],[1.2,NY,S]],kc(.7),'shell',[0,0,-1]);
  // lastra del pavimento a sbalzo: fianchi e intradosso; in alto solo le parti fuori dalle vetrate (il terrazzino)
  boxL(W,-.72,S,XN,-.02,ZN,[K[0],dk(Kd,.75),kc(.9),kc(.84),kc(.94),kc(.86)],'shell','bnsew');
  faceTo(L,[[W,-.02,z1+.06],[XN,-.02,z1+.06],[XN,-.02,ZN],[W,-.02,ZN]],kc(.97),'shell',[0,1,0]);
  faceTo(L,[[x1+.06,-.02,S],[XN,-.02,S],[XN,-.02,z1+.06],[x1+.06,-.02,z1+.06]],kc(.95),'shell',[0,1,0]);
  // pareti cieche in cemento a vista: casseri orizzontali, colature più scure verso il basso
  const strips=11;
  for(let i=0;i<strips;i++){const ya=GY-.1+(h+.2-GY)*i/strips,yb=GY-.1+(h+.2-GY)*(i+1)/strips,col=dk(K[i%2],.84+.16*Math.min(1,i/5));
   for(const [a2,b2] of [[MW,NX0],[NX1,XN]])faceTo(L,[[a2,ya,MS-.01],[b2,ya,MS-.01],[b2,yb,MS-.01],[a2,yb,MS-.01]],dk(col,.97),'shell',[0,0,-1],{bias:.02});}
  boxL(W,ROOM.h-.06,z1+.06,x0,h+.1,ZN,[kc(.95),kc(.7),kc(.92),kc(.86),kc(.8),kc(.84)],'shell','nbe'); // spalla della vetrata del piano di sopra
  faceTo(L,[[W,-.02,z1+.06],[x0,-.02,z1+.06],[x0,ROOM.h-.06,z1+.06],[W,ROOM.h-.06,z1+.06]],kc(.88),'shell',[0,0,1]);
  faceTo(L,[[x1+.06,-.02,S],[x1+.06,-.02,z0],[x1+.06,h+.08,z0],[x1+.06,h+.08,S]],kc(.9),'shell',[1,0,0]);
  // setti verticali profondi davanti alle vetrate (allineati ai montanti); l'angolo nord-est resta libero
  // v6.20: lame da 10 cm allineate ai montanti, profonde 1 m (si vedono anche da dentro)
  {const LC=[kc(.95),kc(.7),kc(.92),kc(.86),kc(.9),kc(.84)];
   for(let i=1;i<4;i++){const x=x0+(x1-x0)*i/4;boxL(x-.05,-.02,z1+.06,x+.05,h+.1,ZN,LC,'shell','nsew')}
   boxL(x0-.05,-.02,z1+.06,x0+.05,ROOM.h,ZN,LC,'shell','nsew');
   for(let i=1;i<3;i++){const x=GAL.x0+(x0-GAL.x0)*i/3;boxL(x-.05,-.02,z1+.06,x+.05,ROOM.h,ZN,LC,'shell','nsew')}
   for(let i=1;i<4;i++){const z=z0+(z1-z0)*i/4;boxL(x1+.06,-.02,z-.05,XN,h+.1,z+.05,LC,'shell','nsew')}
   boxL(x1+.06,-.02,S,XN,h+.1,z0,LC,'shell','nse');}   // spalla sud della vetrata est
  // fascia del solaio intermedio, a sbalzo come un balcone
  boxL(W,ROOM.h-.06,z1+.06,XN,ROOM.h+.22,ZN,[kc(.98),kc(.72),kc(.93),kc(.86),kc(.92),kc(.86)],'shell','tbnsew');
  boxL(x1+.06,ROOM.h-.06,S,XN,ROOM.h+.22,z1+.06,[kc(.98),kc(.72),kc(.93),kc(.86),kc(.92),kc(.86)],'shell','tbnsew');
  // v6.20: sotto le vetrate il muro è pieno e profondo 1 m (al posto del terrazzino col parapetto)
  {const SC=[kc(1),kc(.8),kc(.93),kc(.86),kc(.92),kc(.86)],SL=WG.SILL;
   for(const [y0,xa] of [[-.02,GAL.x0],[ROOM.h+.22,x0]]){const yt=(y0<0?0:ROOM.h)+SL;
    boxL(xa,y0,z1+.06,XN,yt,ZN,SC,'shell','tnsew');boxL(x1+.06,y0,z0,XN,yt,z1+.06,SC,'shell','tse')}}
  // lastra del tetto: spessa, piatta, molto sporgente sopra le vetrate
  // v6.14 · tetto alto ricavato attorno alla camera da letto e al vano scala: vetrate rientranti a nord e a ovest, lucernario
  {const RC=[e.cold?[226,232,242]:kc(.92),dk(Kd,.68),kc(.95),kc(.86),kc(.93),kc(.84)],Y0=h+.1,{BX,BF,BT,SILL}=WG,GX=GAL.x0,YS=BF+SILL,ZE=ZN+.35,XE=XN+.35;
   const R=(a,b,c2,d,f,g)=>{if(d-a>.01&&f-b>.01&&g-c2>.01)boxL(a,b,c2,d,f,g,RC,'roof','tbnsew')};
   const NX=x0+WG.NW;R(MW,BT,MS,BX,RT,ZE);R(NX,BT,MS,XE,RT,ZE);R(BX,BT,MS,NX,RT,z0);R(BX,BT,z1,NX,RT,ZE);      // lastra sopra, col pozzo del lucernario (v6.16: 1 m più largo)
   R(NX,Y0,MS,XE,BT,ZE);R(x0,Y0,MS,NX,BT,z0);R(x0,Y0,z1,NX,BT,ZE);R(MW,Y0,MS,x0,BT,z0);R(BX,Y0,z1,x0,BT,ZE);R(MW,Y0,z0,GX,BT,-.4);         // fasce piene
   R(GX,Y0,z1,BX,YS,ZE);R(MW,Y0,-.4,GX,YS,ZE);                                                    // davanzali in cemento sotto le vetrate
   faceTo(L,[[GX,YS,z1+.01],[BX,YS,z1+.01],[BX,BT,z1+.01],[GX,BT,z1+.01]],[170,200,215],'win',[0,0,1],{bias:.3});
   R(MW,YS,-.4,GX,BT,ZE); // v6.20: parete ovest della camera piena (dentro c'è la libreria)
   for(let i=1;i<3;i++){const x=GX+(BX-GX)*i/3;boxL(x-.05,YS,z1+.02,x+.05,BT,z1+1,RC,'shell','nsew')} // lame della camera
   faceTo(L,[[BX,BT+.01,z0],[NX,BT+.01,z0],[NX,BT+.01,z1],[BX,BT+.01,z1]],[170,200,215],'win',[0,1,0],{bias:.3});
  // v6.20: i davanzali sottili sono diventati muri pieni profondi 1 m (vedi sopra)
  }
  // ciminiera sopra il camino della camera da letto
  const cx0=(GAL.x0+WG.BX)/2-.5,cx1=cx0+1,cz0=ROOM.z0-.9,cz1=ROOM.z0+.1;
  boxL(cx0,RT,cz0,cx1,RT+.7,cz1,[kc(.9),Kd,kc(.92),kc(.82),kc(.95),kc(.85)],'shell','tnsew');
  sc.chimTop=[(cx0+cx1)/2,RT+.75,(cz0+cz1)/2];
  // ingresso: porta in corten, lama di luce sopra; finestra a nastro sul lato sud
  faceTo(L,[[1.2,0,S-.01],[2.1,0,S-.01],[2.1,2.2,S-.01],[1.2,2.2,S-.01]],[128,66,40],'door',[0,0,-1],{bias:.6});
  // v6.15 · passaggio della porta attraverso il muro più spesso
  faceTo(L,[[1.3,-.01,S],[2.3,-.01,S],[2.3,-.01,z0],[1.3,-.01,z0]],kc(.7),'shell',[0,1,0],{bias:.3});
  faceTo(L,[[1.3,0,S],[1.3,0,z0],[1.3,2.1,z0],[1.3,2.1,S]],kc(.62),'shell',[1,0,0],{bias:.3});
  faceTo(L,[[2.3,0,S],[2.3,0,z0],[2.3,2.1,z0],[2.3,2.1,S]],kc(.62),'shell',[-1,0,0],{bias:.3});
  faceTo(L,[[1.3,2.1,S],[2.3,2.1,S],[2.3,2.1,z0],[1.3,2.1,z0]],kc(.55),'shell',[0,-1,0],{bias:.3});
  boxL(1.05,2.34,S-.07,2.25,2.4,S-.01,[255,214,150],'lantern','tnsew');
  faceTo(L,[[-4.6,1.55,MS-.02],[-.6,1.55,MS-.02],[-.6,1.85,MS-.02],[-4.6,1.85,MS-.02]],[170,200,215],'win',[0,0,-1],{bias:.6});
  sc.lantern=[1.65,2.37,S-.1];sc.smallWin=[-2.6,1.7,MS-.03];
  if(sc.variant)addModularExterior(sc,boxL,RT);
  sc.shadowPts=[[MW,GY,MS],[XN,GY,MS],[MW,GY,ZN],[XN,-.72,ZN],[MW,RT,MS],[XN+.35,RT,MS],[MW,RT,ZN+.35],[XN+.35,RT,ZN+.35],[cx0,RT+.7,cz0],[cx1,RT+.7,cz1]];
 }
 /* ── mare in burrasca attorno allo scoglio: superficie a onde, schiuma, onde che si infrangono ── */
 function waveH(sc,x,z){const A=.3+sc.weather.storm*1.15,t=sc.time;return A*(.55*Math.sin(.28*x+.17*z-1.15*t)+.3*Math.sin(.45*z-.21*x-1.6*t+1.3)+.15*Math.sin(.9*x+.7*z-2.5*t+.5))}
 // v5.9b · mare più definito: anelli raddoppiati vicino alla Fortezza e 112 spicchi (prima 18×72)
 const SEA_R=(()=>{const r=[3.2,4.2,5.3,6.5,8,9.7,11.6,14,17,21,26,33,42,55,72,95,130,180],o=[];for(let i=0;i<r.length;i++){o.push(r[i]);if(i<r.length-1&&r[i]<30)o.push((r[i]+r[i+1])/2)}return o})(),SEA_A=96;
 function drawSea(c,sc,sun,fogC,hor){
  const cam=sc.cam,w=sc.weather,day=sun.dayL,sd=sunDir(sun),sunK=clamp(sun.el*4,0,1)*(1-w.storm*.8),A=.3+w.storm*1.15,Y=sc.seaY,cx=.3,cz=.2;
  const deep=sc.env.pal?.sea?mix([3,10,16],dk(sc.env.pal.sea,.55),day):mix([3,10,16],[12,38,52],day),skyR=mix(hor,[150,160,170],w.storm*.4),list=[],NR=SEA_R.length;
  const P=(r,a)=>{const x=cx+Math.cos(a)*r*1.1,z=cz+Math.sin(a)*r;return [x,Y+waveH(sc,x,z),z]};
  const grid=SEA_R.map(r=>Array.from({length:SEA_A},(_,j)=>P(r,j/SEA_A*TAU)));
  const foamC=mix([150,160,168],[236,242,246],day*.8+.2),trans=mix([20,70,72],[60,140,130],day);
  // colore per vertice (normale dai vicini): poi ogni faccia sfuma tra i suoi bordi, niente sfaccettature
  const vc=grid.map((row,i)=>row.map((p,j)=>{
   const a=grid[Math.max(0,i-1)][j],b=grid[Math.min(NR-1,i+1)][j],l=row[(j+SEA_A-1)%SEA_A],r2=row[(j+1)%SEA_A];
   const ex=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ez=[r2[0]-l[0],r2[1]-l[1],r2[2]-l[2]];let n=[ex[1]*ez[2]-ex[2]*ez[1],ex[2]*ez[0]-ex[0]*ez[2],ex[0]*ez[1]-ex[1]*ez[0]];const nl=Math.hypot(...n)||1;n=[n[0]/nl,n[1]/nl,n[2]/nl];if(n[1]<0)n=[-n[0],-n[1],-n[2]];
   const v=[cam.x-p[0],cam.y-p[1],cam.z-p[2]],dist=Math.hypot(...v)||1;v[0]/=dist;v[1]/=dist;v[2]/=dist;
   const nv=Math.max(0,n[0]*v[0]+n[1]*v[1]+n[2]*v[2]),fres=Math.pow(1-nv,3);
   let col=mix(deep,skyR,.1+fres*.62);const rel=n[0]*.62+n[2]*.38;col=dk(col,clamp(1+rel*1.3,.62,1.45));
   const hh=p[1]-Y;if(hh>A*.25)col=mix(col,trans,clamp((hh/A-.25)*.6,0,.35)*(.4+day*.6));
   const rf=[2*nv*n[0]-v[0],2*nv*n[1]-v[1],2*nv*n[2]-v[2]],spec=Math.pow(Math.max(0,rf[0]*sd[0]+rf[1]*sd[1]+rf[2]*sd[2]),36)*sunK;
   col=[col[0]+255*spec*.9,col[1]+235*spec*.9,col[2]+200*spec*.9];
   const crest=clamp((hh/A-.5)*2.4,0,1)*(.35+w.storm*.55),near=i===0?.25+.2*Math.sin(sc.time*1.7+p[0]):0;
   col=mix(col,foamC,Math.max(crest*.75,near));
   if(w.flash>0)col=mix(col,[220,226,240],w.flash*.6);
   col=mix(col,fogC,clamp(Math.pow(dist/150,.8)+w.fog*.4+w.storm*.1,0,1));
   return {col,crest,near}}));
  for(let i=0;i<NR-1;i++)for(let j=0;j<SEA_A;j++){
   const j1=(j+1)%SEA_A,pts=[grid[i][j],grid[i][j1],grid[i+1][j1],grid[i+1][j]];
   const cp=clipNear(pts.map(p=>toCam(cam,p)));if(cp.length<3)continue;
   let depth=0;for(const q of cp)depth+=Math.hypot(q[0],q[1],q[2]);depth/=cp.length;
   list.push({pts,cp,depth,i,j,j1});
  }
  list.sort((a,b)=>b.depth-a.depth);
  for(const it of list){
   const {i,j,j1}=it,A0=vc[i][j],A1=vc[i][j1],B0=vc[i+1][j],B1=vc[i+1][j1];
   const ca=mix(A0.col,A1.col,.5),cb=mix(B0.col,B1.col,.5),sp=it.cp.map(scr);pathPts(c,sp);
   const pa=project(cam,[(it.pts[0][0]+it.pts[1][0])/2,(it.pts[0][1]+it.pts[1][1])/2,(it.pts[0][2]+it.pts[1][2])/2]),pb=project(cam,[(it.pts[2][0]+it.pts[3][0])/2,(it.pts[2][1]+it.pts[3][1])/2,(it.pts[2][2]+it.pts[3][2])/2]);
   if(pa&&pb&&Math.abs(pa.x-pb.x)+Math.abs(pa.y-pb.y)>2){const g=c.createLinearGradient(pa.x,pa.y,pb.x,pb.y);g.addColorStop(0,rgb(ca));g.addColorStop(1,rgb(cb));c.fillStyle=g;c.strokeStyle=g}else{c.fillStyle=rgb(mix(ca,cb,.5));c.strokeStyle=c.fillStyle}
   c.fill();c.lineWidth=.7;c.stroke();
   if(it.depth<38&&sc.texOn!==false){const cen=[(it.pts[0][0]+it.pts[2][0])/2,(it.pts[0][1]+it.pts[2][1])/2,(it.pts[0][2]+it.pts[2][2])/2],fade=1-it.depth/38,t=sc.time,lum=(.35+day*.65);
    texAffine(c,sc,cen,[1,0,0],[0,0,1],'ripple',fade*.7*lum,t*.35,-t*.22);
    const fo=Math.max(A0.crest,A1.crest,B0.crest,B1.crest,A0.near*1.4);if(fo>.05)texAffine(c,sc,cen,[1,0,0],[0,0,1],'foam',Math.min(1,fo*1.3)*fade*(.5+day*.5),t*.18+cen[0]*.05,-t*.3)}
  }
 }
 function stepSpray(sc,dt){
  if(!sc.stackBase)return;const w=sc.weather,s=sc.spray||(sc.spray=[]);
  sc.nextCrash=(sc.nextCrash??1)-dt;
  if(sc.nextCrash<=0){
   sc.nextCrash=(1.3+Math.random()*2.6)/(.45+w.storm);
   const b=sc.stackBase,j=Math.floor(Math.random()*b.length),p=b[j],cx=.3,cz=.2,ox=p[0]-cx,oz=p[2]-cz,ol=Math.hypot(ox,oz)||1,pw=.4+w.storm*.9+Math.random()*.4;
   for(let i=0;i<90;i++){const sp=(1.5+Math.random()*3.5)*pw,up=(2.5+Math.random()*4.5)*pw,sideA=(Math.random()-.5)*1.4,ca=Math.cos(sideA),sa=Math.sin(sideA),dx=(ox*ca-oz*sa)/ol,dz=(ox*sa+oz*ca)/ol;
    s.push({x:p[0]+dx*.4,y:sc.seaY+.2,z:p[2]+dz*.4,vx:dx*sp,vy:up,vz:dz*sp,a:0,l:1+Math.random()*1.6,r:.08+Math.random()*.16})}
   try{const q=project(sc.cam,p),pan=q?clamp((q.x/RW-.5)*1.6,-1,1):0,dist=Math.hypot(sc.cam.x-p[0],sc.cam.y-p[1],sc.cam.z-p[2]);Snd.crash(pw*(sc.outside?1:.6),pan,dist)}catch(e){}
  }
  for(const q of s){q.a+=dt;q.vy-=9.8*dt;q.vx*=1-dt*.6;q.vz*=1-dt*.6;q.vx+=w.wind*dt*2.2;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=dt*.35}
  sc.spray=s.filter(q=>q.a<q.l&&q.y>sc.seaY-1);
 }
 function drawFoamSpray(c,sc,sun,fogC,near){
  const b=sc.stackBase;if(!b)return;const cam=sc.cam,dR=Math.hypot(cam.x-.3,cam.y-sc.seaY-2,cam.z-.2),side=z=>near?z<dR:z>=dR,day=sun.dayL,w=sc.weather,cx=.3,cz=.2,fc=mix([160,168,176],[240,244,248],day*.8+.2);
  // schiuma che lambisce la base
  for(let j=0;j<b.length;j++){const p=b[j],p2=b[(j+1)%b.length],k=.5+.4*Math.sin(sc.time*1.3+j*1.7)+w.storm*.5;
   const out=(q,m)=>{const x=cx+(q[0]-cx)*m,z=cz+(q[2]-cz)*m;return [x,sc.seaY+waveH(sc,x,z)+.05,z]};
   const pts=[out(p,.96),out(p2,.96),out(p2,1+k*.09),out(p,1+k*.09)].map(q=>project(cam,q));if(pts.some(q=>!q)||!side((pts[0].z+pts[1].z)/2))continue;
   c.fillStyle=rgb(mix(fc,fogC,.15),(.32+.2*Math.sin(sc.time*2+j)).toFixed(2));c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(const q of pts)c.lineTo(q.x,q.y);c.closePath();c.fill()}
  // spruzzi
  const L=[];for(const q of sc.spray||[]){const pr=project(cam,[q.x,q.y,q.z]);if(pr&&side(pr.z))L.push([pr,q])}
  L.sort((a,b)=>b[0].z-a[0].z);
  for(const [pr,q] of L){const k=q.a/q.l,a=(1-k)*.38*Math.min(1,q.a*6);c.fillStyle=rgb(mix(fc,fogC,clamp(pr.z/90,0,.5)),a.toFixed(3));c.beginPath();c.arc(pr.x,pr.y,Math.max(.6,q.r*F/pr.z),0,TAU);c.fill()}
 }
 /* ── luce esterna: sole (con caldo al tramonto), cielo, luna, lampi e il calore che esce dai vetri ── */
 function sunDir(sun){return [Math.sin(sun.az)*Math.cos(sun.el),Math.sin(sun.el),Math.cos(sun.az)*Math.cos(sun.el)]}
 function lightOut(sc,sun,n,cen){
  const w=sc.weather,st=w.storm,day=sun.dayL,sd=sunDir(sun);
  const sunK=clamp(sun.el*4,0,1)*(1-st*.85)*(1-w.fog*.5);
  const scol=mix([1,.96,.88],[1,.6,.36],sun.dusk);
  const dif=Math.max(0,n[0]*sd[0]+n[1]*sd[1]+n[2]*sd[2])*sunK*1.15;
  const ambK=((.09+.42*day)*(.62+.38*n[1])+day*.16*(1-Math.max(0,n[1])))*(1-st*.2); // + luce riflessa dal suolo sulle pareti in ombra
  const acol=mix(mix([.3,.36,.62],[.6,.68,.86],day),[.55,.56,.6],st*.6);
  const moonK=(1-day)*.24*(1-st*.8)*Math.max(0,-(n[0]*sd[0]+n[1]*sd[1]+n[2]*sd[2]));
  let warm=0;const {x0,x1,z0,z1}=ROOM;
  if(day<.85&&cen[1]<.6){
   const dn=cen[2]>z1-.2&&cen[0]>x0-.6&&cen[0]<x1+1.2?Math.max(0,1-(cen[2]-z1)/3.4):0,de=cen[0]>x1-.2&&cen[2]>z0-.6&&cen[2]<z1+1.2?Math.max(0,1-(cen[0]-x1)/3.4):0;
   const flick=.85+.15*Math.sin(sc.time*11.3)*Math.sin(sc.time*6.1+1);
   warm=Math.max(dn,de)*(.85-day)*(n[1]>.3?1:.45)*1.15*flick;
  }
  const fl=w.flash*.9;
  return [scol[0]*dif+acol[0]*ambK+moonK*.6+warm+fl,scol[1]*dif+acol[1]*ambK+moonK*.72+warm*.6+fl,scol[2]*dif+acol[2]*ambK+moonK*.98+warm*.28+fl];
 }
 const pathPts=(c,pts)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath()};
 function hull(P0){const p=P0.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(p.length<3)return p;const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}up.pop();lo.pop();return lo.concat(up)}
 function prep(sc,f,cull,out){
  const cam=sc.cam,cen=[0,0,0];for(const p of f.pts){cen[0]+=p[0];cen[1]+=p[1];cen[2]+=p[2]}cen[0]/=f.pts.length;cen[1]/=f.pts.length;cen[2]/=f.pts.length;
  const n=out?[-f.n[0],-f.n[1],-f.n[2]]:f.n;
  if(cull&&(cam.x-cen[0])*n[0]+(cam.y-cen[1])*n[1]+(cam.z-cen[2])*n[2]<=0)return null;
  const cp=clipNear(f.pts.map(p=>toCam(cam,p)));if(cp.length<3)return null;
  let depth=0;for(const q of cp)depth+=Math.hypot(q[0],q[1],q[2]);depth=depth/cp.length-(f.bias||0);
  return {f,cp,cen,depth,n};
 }
 function plateauClip(c,sc){const pts=[];for(const p of sc.plateau){const q=project(sc.cam,p);if(!q)return false;pts.push([q.x,q.y])}pathPts(c,pts);c.clip();return true}
 function drawFace(c,sc,sun,it,fogC){
  const f=it.f,pts=it.cp.map(scr);pathPts(c,pts);
  if(f.led){const k=clamp(1.15-sun.dayL,.35,1);c.fillStyle=rgb([255*k+40*(1-k),200*k+60*(1-k),130*k+60*(1-k)]);c.fill();return}
  if(f.kind==='lantern'){const on=sun.dayL<.6;c.fillStyle=on?'rgb(255,214,150)':'rgb(150,130,100)';c.fill();return}
  if(f.kind==='cave'){const fl=.75+.25*Math.sin(sc.time*9.1)*Math.sin(sc.time*5.7+1);const g=c.createLinearGradient(0,Math.max(...pts.map(p=>p[1])),0,Math.min(...pts.map(p=>p[1])));g.addColorStop(0,rgb(mix([40,18,8],[150,70,26],fl)));g.addColorStop(1,'rgb(10,6,5)');c.fillStyle=g;c.fill();return}
  const L=lightOut(sc,sun,it.n,it.cen),w=sc.weather;
  let col=[f.col[0]*Math.min(1.45,L[0]),f.col[1]*Math.min(1.45,L[1]),f.col[2]*Math.min(1.45,L[2])];
  const fogK=clamp(it.depth/70+w.fog*.4+w.storm*.08,0,.75);col=mix(col,fogC,fogK);
  c.fillStyle=rgb(col);c.fill();
  if(fogK<.6&&sc.texOn!==false)applyTex(c,sc,f,it.cen,it.n,(L[0]+L[1]+L[2])/3*(1-fogK),it.cp.map(scr));
  const edge=f.kind==='shell'||f.kind==='roof'||f.kind==='door'||f.kind==='rail';
  c.strokeStyle=edge?rgb(dk(col,.72),.55):rgb(col);c.lineWidth=edge?.5:.7;c.stroke();
 }
 function glassOut(c,sc,sun,it,top,hor){
  const pts=it.cp.map(scr),cam=sc.cam,n=it.n,cen=it.cen,w=sc.weather,day=sun.dayL;
  const v=[cam.x-cen[0],cam.y-cen[1],cam.z-cen[2]],cos=Math.abs((v[0]*n[0]+v[1]*n[1]+v[2]*n[2])/(Math.hypot(...v)||1));
  const fres=Math.pow(1-cos,2),a=clamp((.12+.6*fres)*(.3+.7*day)*(1-w.storm*.25),.05,.82);
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),xA=Math.min(...xs),xB=Math.max(...xs),yA=Math.min(...ys),yB=Math.max(...ys);
  c.save();pathPts(c,pts);c.clip();
  const g=c.createLinearGradient(0,yA,0,yB);g.addColorStop(0,rgb(top,a.toFixed(3)));g.addColorStop(1,rgb(hor,(a*.75).toFixed(3)));c.fillStyle=g;c.fillRect(xA,yA,xB-xA,yB-yA);
  const s=c.createLinearGradient(xA,yA,xB,yB),hl=(.04+.14*day*(1-w.storm*.6)).toFixed(3);
  s.addColorStop(.22,'rgba(255,255,255,0)');s.addColorStop(.3,'rgba(255,255,255,'+hl+')');s.addColorStop(.37,'rgba(255,255,255,0)');s.addColorStop(.52,'rgba(255,255,255,0)');s.addColorStop(.56,'rgba(255,255,255,'+(hl*.5).toFixed(3)+')');s.addColorStop(.6,'rgba(255,255,255,0)');
  c.fillStyle=s;c.fillRect(xA,yA,xB-xA,yB-yA);
  if(day<.75){c.fillStyle='rgba(255,160,80,'+((.75-day)*.12).toFixed(3)+')';c.fillRect(xA,yA,xB-xA,yB-yA)}
  c.restore();
  pathPts(c,pts);c.strokeStyle='rgba(20,16,12,.5)';c.lineWidth=.6;c.stroke();
 }
 function glow(c,q,r,col,a){if(!q||a<.01)return;const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,rgb(col,a.toFixed(3)));g.addColorStop(.35,rgb(col,(a*.35).toFixed(3)));g.addColorStop(1,rgb(col,0));c.fillStyle=g;c.fillRect(q.x-r,q.y-r,r*2,r*2)}
 function stepSmoke(sc,dt){
  const s=sc.smoke||(sc.smoke=[]),w=sc.weather,t=sc.chimTop;if(!t)return;
  sc.smokeAcc=(sc.smokeAcc||0)+dt*6;
  while(sc.smokeAcc>1){sc.smokeAcc--;s.push({x:t[0]+(Math.random()-.5)*.25,y:t[1],z:t[2]+(Math.random()-.5)*.25,a:0,l:4.5+Math.random()*3,r:.16+Math.random()*.1})}
  for(const p of s){p.a+=dt;const k=p.a/p.l;p.y+=dt*(.6-k*.3);p.x+=dt*w.wind*(.5+k*1.8);p.z+=dt*w.wind*.3*(.3+k);p.r+=dt*.3}
  while(s.length&&s[0].a>s[0].l)s.shift();
 }
 function drawSmoke(c,sc,sun){
  const day=sun.dayL,col=mix([58,58,64],[206,206,212],day),list=[];
  for(const p of sc.smoke||[]){const q=project(sc.cam,[p.x,p.y,p.z]);if(q)list.push([q,p])}
  list.sort((a,b)=>b[0].z-a[0].z);
  for(const [q,p] of list){const k=p.a/p.l,a=.3*(1-k)*Math.min(1,p.a*2),r=p.r*F/q.z;c.fillStyle=rgb(col,a.toFixed(3));c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill()}
 }
 let grainPat=null;
 function grain(c){
  if(!grainPat){const g=document.createElement('canvas');g.width=g.height=128;const x=g.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);grainPat=c.createPattern(g,'repeat')}
  c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.045;c.translate(-Math.random()*128,-Math.random()*128);c.fillStyle=grainPat;c.fillRect(0,0,RW+128,RH+128);c.restore();
 }
 function drawOutside(c,sc,sun){
  if(!sc.ext)buildOutside(sc);
  drawExterior(c,sc,sun);
  const fogC=sc.fogC,{top,hor}=skyColors(sc,sun),cam=sc.cam,w=sc.weather,day=sun.dayL;
  const ground=[],items=[],glass=[];
  const steps=[],axR=Math.hypot((cam.x-.3)/1.12,cam.z-.2);
  for(const f of sc.ext){
   if(f.kind==='path'||f.kind==='stair'){const c0=f.pts[0];const ax=(c0[0]-.3)/1.12,az=c0[2]-.2,bx=(cam.x-.3)/1.12,bz=cam.z-.2;
    // dall'altra parte dello sperone rispetto alla camera: nascosto dalla roccia
    if(f.kind==='path'&&!f.room&&(ax*bx+az*bz)/(Math.hypot(ax,az)*axR||1)<-.05)continue} // v5.9.5: il sentiero dietro lo sperone non si vede più attraverso la roccia
   const it=prep(sc,f,true);if(!it)continue;
   if(f.kind==='path'||f.kind==='stair')steps.push(it);else (f.kind==='ground'||f.kind==='rock'||f.kind==='cave'?ground:items).push(it)}
  for(const f of sc.faces){
   if(f.kind==='glass'){const it=prep(sc,f,true,true);if(it){it.glass=true;glass.push(it);items.push(it)}}
   else if(f.kind==='outside'||f.shell){if(f.terrace&&!sc.boom)continue;const it=prep(sc,f,!(sc.boom&&sc.boom.det));if(it)items.push(it)}
   else if(sc.boom&&sc.boom.det&&!f.gone){const it=prep(sc,f,false);if(it)items.push(it)}
  }
  if(sc.env.seaStack){drawSea(c,sc,sun,fogC,hor);drawFoamSpray(c,sc,sun,fogC,false)}
  ground.sort((a,b)=>b.depth-a.depth);for(const it of ground)drawFace(c,sc,sun,it,fogC);
  steps.sort((a,b)=>b.depth-a.depth);drawSteps(c,sc,sun,steps,fogC);
  for(const it of steps)if(it.f.kind==='stair')items.push(it);
  if(sc.env.seaStack)drawFoamSpray(c,sc,sun,fogC,true);
  // ombra della casa sul pianoro e pozza di luce calda davanti alle vetrate di notte
  c.save();
  if(plateauClip(c,sc)){
   const sk=clamp(sun.el*3,0,1)*(1-w.storm*.85)*(1-w.fog*.7);
   if(sun.el>.04&&sk>.04){const d=sunDir(sun),{x0,x1,z0,z1,h}=ROOM,yg=GY+.05,sp=[];
    const pts=sc.shadowPts||[];
    for(const p of pts){const t=(p[1]-yg)/d[1],q=project(cam,[p[0]-d[0]*t,yg,p[2]-d[2]*t]);if(q)sp.push([q.x,q.y])}
    if(sp.length>2){pathPts(c,hull(sp));c.fillStyle='rgba(12,14,24,'+(.42*sk).toFixed(3)+')';c.fill()}}
   if(day<.8){c.globalCompositeOperation='lighter';const k=(.8-day)*(1-w.fog*.4);
    for(const p of [[0,GY+.05,ROOM.z1+2],[ROOM.x1+2,GY+.05,.2]]){const q=project(cam,p);if(q)glow(c,q,3.4*F/q.z,[255,150,70],.22*k)}}
  }
  c.restore();
  // ciò che sta dietro la casa, poi l'interno visto attraverso i vetri, poi la casa e ciò che le sta davanti
  const dH=Math.hypot(cam.x-HT[0],cam.y-HT[1],cam.z-HT[2]),HOUSE={shell:1,roof:1,door:1,win:1,lantern:1};
  items.sort((a,b)=>b.depth-a.depth);
  const back=items.filter(it=>!it.glass&&!HOUSE[it.f.kind]&&it.depth>dH+1.2),front=items.filter(it=>!back.includes(it));
  for(const it of back)drawFace(c,sc,sun,it,fogC);
  if(!(sc.boom&&sc.boom.det))for(const [view,walls] of [['g',['n','e']],['u',['n2','e2']]]){const gl=glass.filter(it=>walls.includes(it.f.wall));if(!gl.length)continue;
   c.save();c.beginPath();for(const it of gl){const p=it.cp.map(scr);c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()}c.clip();
   drawInterior(c,sc,sun,f=>f.kind!=='outside'&&!f.shell&&!f.rev&&f.kind!=='glass',view);c.restore()}
  for(const it of front){if(it.glass)glassOut(c,sc,sun,it,top,hor);else if(it.f.kind==='win'){pathPts(c,it.cp.map(scr));c.fillStyle='#1e1812';c.fill();glassOut(c,sc,sun,it,top,hor);if(day<.7){pathPts(c,it.cp.map(scr));c.fillStyle='rgba(255,170,90,'+((.7-day)*.8).toFixed(3)+')';c.fill()}}else drawFace(c,sc,sun,it,fogC)}
  // v5.9c · a piedi sotto il bordo del pianoro: la parete di roccia davanti a te nasconde casa, alberi e massi lassù
  if(sc.walk&&cam.y<GY-.4){for(const it of ground)if(it.f.kind==='rock'||it.f.kind==='cave')drawFace(c,sc,sun,it,fogC);drawSteps(c,sc,sun,steps,fogC)}
  try{caveUplights(c,sc)}catch(e){}
  drawSmoke(c,sc,sun);
  // bagliori: vetrate, finestrella e lanterna
  c.save();c.globalCompositeOperation='lighter';
  const night=clamp(.85-day,0,.85),flick=.86+.14*Math.sin(sc.time*9.7)*Math.sin(sc.time*5.3+2);
  if(sc.caveFire){const f=sc.caveFire,n=sc.caveN,see=(cam.x-f[0])*n[0]+(cam.z-f[2])*n[2]>0;const q=see&&project(cam,f);
   if(q){const fl=.78+.22*Math.sin(sc.time*11)*Math.sin(sc.time*6.3+.7);glow(c,q,2.6*F/q.z,[255,140,60],(.35+.4*(1-day))*fl);
    // fiamme a blocchi
    const s=Math.max(1,.09*F/q.z);for(let k=0;k<7;k++){const h=(1-k/7)*(.6+.4*Math.sin(sc.time*13+k*1.7));c.fillStyle=k<2?'rgba(255,240,170,.95)':k<4?'rgba(255,170,60,.9)':'rgba(230,90,30,.8)';c.fillRect(q.x+(k%3-1)*s*1.1+Math.sin(sc.time*8+k)*s*.4,q.y-k*s*1.2*h,s*1.4,s*1.6)}}}
  if(night>0){
   for(const it of glass){const q=project(cam,it.cen);if(q)glow(c,q,3.6*F/q.z,[255,160,80],.3*night*flick)}
   const ql=project(cam,sc.lantern);if(ql)glow(c,ql,1.1*F/ql.z,[255,200,120],.55*night);
   {let n=0;for(const p of sc.leds||[]){if(n>=14||PERF.lvl>=3)break;const q=project(cam,p);if(q&&q.z<28){glow(c,q,.55*F/q.z,[255,190,110],.32*night);n++}}} // pozze di luce dei LED sui gradini
   const qw=project(cam,sc.smallWin);if(qw&&cam.z<ROOM.z0)glow(c,qw,1.2*F/qw.z,[255,170,90],.35*night*flick);
  }
  c.restore();
  // la base dello sperone svanisce nella nebbia (o negli spruzzi del mare)
  // a piedi sul sentiero la nebbia resta lontana, sotto di te: non deve coprire i gradini
  const wk=!!sc.walk,fdx=Math.sin(cam.yaw),fdz=Math.cos(cam.yaw);
  const qb=wk?project(cam,[cam.x+fdx*40,-15-LIFT,cam.z+fdz*40]):project(cam,[HT[0],(sc.caveFire||sc.caveRoom)?GY-6.5:GY-3,HT[2]]),yb=qb?qb.y:RH*(wk?1.2:.75);
  if(yb<RH&&!sc.env.seaStack){const mistC=mix(fogC,[236,240,246],.25*day),sea=sc.env.coast&&!sc.env.gas,mg=c.createLinearGradient(0,yb-RH*.04,0,RH),mk=wk?.45:1;
   mg.addColorStop(0,rgb(mistC,0));mg.addColorStop(.45,rgb(mistC,((sea?.3:.7)*mk).toFixed(2)));mg.addColorStop(1,rgb(mistC,((sea?.5:.94)*mk).toFixed(2)));c.fillStyle=mg;c.fillRect(0,yb-RH*.04,RW,RH);
   c.fillStyle=rgb(mistC,.14);if(!wk)for(let i=0;i<7;i++){const x=((sc.time*(4+i*1.3)*(.4+w.wind)+i*173)%(RW*1.8))-RW*.4,y=yb+(i%4)*RH*.05+Math.sin(sc.time*.3+i)*4;c.beginPath();c.ellipse(x,y,RW*.32,RH*.025,0,0,TAU);c.fill()}}
  if(!(sc.walk&&sc.caveRoom&&inCave(sc)))weatherFx(c,sc,sun,fogC);
  // riflessi della lente quando il sole è in campo
  const sd=sunDir(sun),qs=toCam(cam,[cam.x+sd[0]*1e3,cam.y+sd[1]*1e3,cam.z+sd[2]*1e3]);
  if(qs[2]>0&&sun.el>-.03){const s=scr(qs),on=s[0]>-RW*.1&&s[0]<RW*1.1&&s[1]>-RH*.1&&s[1]<RH*1.1,k=(1-w.storm)*(1-w.fog*.8)*clamp(sun.el*6+.3,0,1);
   if(on&&k>.05){c.save();c.globalCompositeOperation='lighter';const dx=RW/2-s[0],dy=RH/2-s[1],tint=mix([255,220,170],[255,150,90],sun.dusk);
    glow(c,{x:s[0],y:s[1]},RW*.55,tint,.22*k);
    for(const [t,r,a,cl] of [[.35,.05,.10,[255,200,140]],[.7,.025,.14,[160,220,255]],[1.15,.09,.07,[200,160,255]],[1.5,.04,.1,[255,180,120]]])glow(c,{x:s[0]+dx*t,y:s[1]+dy*t},RW*r,cl,a*k);
    c.restore()}}
  // correzione colore: ombre fredde, luci calde (più calde al tramonto)
  c.save();c.globalCompositeOperation='soft-light';const cg=c.createLinearGradient(0,0,0,RH);
  cg.addColorStop(0,'rgba(40,90,150,'+(.35+(1-day)*.15).toFixed(2)+')');cg.addColorStop(.55,'rgba(128,128,128,0)');cg.addColorStop(1,'rgba(255,160,80,'+(.28+sun.dusk*.25).toFixed(2)+')');
  c.fillStyle=cg;c.fillRect(0,0,RW,RH);c.restore();
  grain(c);
 }
 function orbitCam(sc){const o=sc.orb,aim=o.aim||HT,ce=Math.cos(o.el),fx=Math.sin(o.yaw)*ce,fy=-Math.sin(o.el),fz=Math.cos(o.yaw)*ce,c=sc.ocam;c.x=aim[0]-fx*o.dist;c.y=Math.max(-1.5,aim[1]-fy*o.dist);c.z=aim[2]-fz*o.dist;c.yaw=o.yaw;c.pitch=-o.el+.07}
 /* ───────── v5.9c · la porta si apre: si esce a piedi e si scende fino alla grotta o al mare ─────────
    Tocca la porta al piano terra: si apre, esci sul pianerottolo, la scala di legno porta al pianoro e il sentiero
    scende lungo la scogliera. Joystick avanti/indietro per camminare, trascina per guardarti intorno.
    Tornando indietro fino alla porta rientri in casa. */
 function hitDoor(px,py){
  if(!S||S.outside||S.cam.y>ROOM.h+.15||S.doorAnim)return false;
  const z=ROOM.z0+.02,poly=[[1.3,0,z],[2.3,0,z],[2.3,2.1,z],[1.3,2.1,z]].map(p=>project(S.cam,p));if(poly.some(q=>!q))return false;
  if(Math.hypot(S.cam.x-1.8,S.cam.z-z)>4.2)return false;
  let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>py)!==(b.y>py)&&px<(b.x-a.x)*(py-a.y)/(b.y-a.y)+a.x)inside=!inside}
  return inside;
 }
 function setDoor(sc,a){
  sc.doorOpen=a;if(!sc.doorF)return;const ca=Math.cos(a),sa=Math.sin(a),hx=2.3;   // cardine a destra, si apre verso l'interno
  for(const d of sc.doorF){d.f.pts=d.pts.map(p=>{const dx=p[0]-hx,dz=p[2]-(ROOM.z0+.02);return [hx+dx*ca-dz*sa,p[1],ROOM.z0+.02+dx*sa+dz*ca]});d.f.n=[d.n[0]*ca-d.n[2]*sa,0,d.n[0]*sa+d.n[2]*ca]}
 }
 window.__fzDoor=()=>openDoor();
 /* v5.9.5 · da dentro: al primo tocco la tempesta spalanca la porta, entrano vento e pioggia, il pavimento si bagna
    e vieni sbalzato indietro di un metro. Per uscire avanza fino all'uscio e tocca di nuovo la porta. */
 const DOOR_C={x:1.8,z:ROOM.z0};
 function tapDoor(){
  if(!S)return;
  if(!S.blown){
   S.blown=true;S.doorAnim={t:0,dir:2};S.wet=Math.max(S.wet||0,.25+S.weather.storm*.3);
   const dx=S.cam.x-DOOR_C.x,dz=S.cam.z-DOOR_C.z,d=Math.hypot(dx,dz)||1;
   S.push={t:0,fx:S.cam.x,fz:S.cam.z,tx:clamp(S.cam.x+dx/d,ROOM.x0+.4,ROOM.x1-.4),tz:clamp(S.cam.z+dz/d,ROOM.z0+.5,ROOM.z1-.4)};
   try{Snd.crash(1.3,0,1.5)}catch(_){}try{Snd.page()}catch(_){}
   hintEl.textContent='💨 La porta si spalanca: vento e '+(S.weather.storm>.3?'pioggia':'polvere')+' entrano in casa! Avanza fino all’uscio e tocca di nuovo la porta per uscire.';hintEl.style.opacity='1';
   clearTimeout(tapDoor.t);tapDoor.t=setTimeout(()=>{hintEl.style.opacity='0'},6000);
   return;
  }
  if(S.doorAnim)return;
  if(Math.hypot(S.cam.x-DOOR_C.x,S.cam.z-DOOR_C.z)>1.35){toast('🚪 Avvicinati all’uscio per uscire');return}
  enterWalk();
 }
 window.__fzTapDoor=()=>tapDoor();
 function stepGust(sc,dt){
  if(sc.push){const P=sc.push;P.t+=dt;const k=clamp(P.t/.45,0,1),e=1-Math.pow(1-k,3);sc.cam.x=lerp(P.fx,P.tx,e);sc.cam.z=lerp(P.fz,P.tz,e);if(k>=1)sc.push=null}
  if(sc.blown&&!sc.outside)sc.wet=Math.min(1,(sc.wet||0)+dt*(.01+sc.weather.storm*.05));
  else if(sc.wet>0)sc.wet=Math.max(0,sc.wet-dt/90);
 }
 function openDoor(){if(!S)return;S.doorAnim={t:0,dir:1};try{Snd.page()}catch(_){}hintEl.textContent='La porta si apre…';hintEl.style.opacity='1'}
 function stepDoor(sc,dt){
  const A=sc.doorAnim;if(!A)return;A.t+=dt;
  const k=clamp(A.t/.8,0,1),e=k*k*(3-2*k);
  if(A.dir===2){const k2=clamp(A.t/.22,0,1),o=-1.62*k2+(k2>=1?Math.sin((A.t-.22)*22)*Math.exp(-(A.t-.22)*7)*.12:0);setDoor(sc,o);if(A.t>.9){sc.doorAnim=null;setDoor(sc,-1.62)}return} // sbattuta e rimbalzo
  if(A.dir>0){setDoor(sc,-e*1.45);if(k>=1){sc.doorAnim=null;enterWalk()}}
  else{const a0=A.from??-1.45;setDoor(sc,a0*(1-e));if(k>=1){sc.doorAnim=null;setDoor(sc,0)}}
 }
 function enterWalk(){
  if(!S)return;if(!S.ext)buildOutside(S);if(!S.walkRoute){setOutside(true);return}
  S.icam=S.icam||S.cam;S.outside=true;S.cam=S.ocam;S.walk={s:0,ly:0,lp:-.12,yaw:null,arrived:false};walkCam(S,1);
  root.classList.add('out','walking');viewBtn.textContent='🚪 Rientra';
  hintEl.textContent='Joystick avanti per scendere '+(S.env.seaStack?'fino al mare':'fino alla grotta')+' · indietro per tornare alla porta · trascina per guardarti intorno';
  clearTimeout(setOutside.t);if(hintOnce('walk')){hintEl.style.opacity='1';setOutside.t=setTimeout(()=>{hintEl.style.opacity='0'},6000)}else hintEl.style.opacity='0';
 }
 function leaveWalk(){
  S.walk=null;root.classList.remove('walking');
  const ic=S.icam||S.cam;Object.assign(ic,S.modules?{x:0,z:-1.27,yaw:0,pitch:0}:{x:1.8,z:ROOM.z0+.75,yaw:0,pitch:0});S.level=0;S.onSt=false;
  S.doorAnim={t:0,dir:-1,from:S.doorOpen||-1.45};S.blown=false;
 }
 function routeAt(sc,s){
  const R2=sc.walkRoute;if(s<=0)return R2[0].p.slice();const last=R2[R2.length-1];if(s>=last.s)return last.p.slice();
  let i=1;while(i<R2.length&&R2[i].s<s)i++;const a=R2[i-1],b=R2[i],t=(s-a.s)/((b.s-a.s)||1);
  return [a.p[0]+(b.p[0]-a.p[0])*t,a.p[1]+(b.p[1]-a.p[1])*t,a.p[2]+(b.p[2]-a.p[2])*t];
 }
 function walkCam(sc,snap){
  const w=sc.walk,c=sc.ocam,R2=sc.walkRoute,tot=R2[R2.length-1].s,p=routeAt(sc,w.s);
  let ty;
  if(w.s>=tot-.05&&sc.walkEnd){ty=Math.atan2(sc.walkEnd.look[0],sc.walkEnd.look[1])}
  else{const q=routeAt(sc,Math.min(tot,w.s+1.1));ty=Math.atan2(q[0]-p[0],q[2]-p[2]);if(!isFinite(ty))ty=w.yaw||0}
  if(w.yaw==null||snap)w.yaw=ty;else{let d=((ty-w.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;w.yaw+=d*.08}
  const bob=Math.sin(w.s*5.2)*.025;
  c.x=p[0];c.y=p[1]+bob;c.z=p[2];c.yaw=w.yaw+w.ly;c.pitch=w.lp;
 }
 function stepWalk(sc,dt){
  const w=sc.walk;if(!sc.walkRoute){sc.walk=null;return}
  let jx=joy.x,jy=joy.y;if(keys.a||keys.ArrowLeft)jx-=1;if(keys.d||keys.ArrowRight)jx+=1;if(keys.w||keys.ArrowUp)jy-=1;if(keys.s||keys.ArrowDown)jy+=1;
  if(w.free){caveFree(sc,dt,w,jx,jy);return}
  if(sc.caveRoom&&sc.caveSin!=null&&w.s>=sc.caveSin){const C=sc.caveRoom,c=sc.ocam,dx=(c.x-C.cx)/1.12,dz=c.z-C.cz;
   w.free={u:dx*C.ce+dz*C.se,t:-dx*C.se+dz*C.ce,seat:false};w.yaw=c.yaw;w.ly=0;toast('🧱 Sei nella stanza nella roccia: muoviti liberamente, siediti in poltrona');caveFree(sc,dt,w,0,0);return}
  const tot=sc.walkRoute[sc.walkRoute.length-1].s;
  if(Math.abs(jy)>.15){w.s+=-jy*Math.abs(jy)*dt*3.2;if(Math.abs(jy)>.3)w.ly*=Math.pow(.25,dt)}
  if(Math.abs(jx)>.15)w.ly+=jx*dt*1.4;
  if(w.s<-.15){setOutside(false);return}
  if(w.s>=tot){w.s=tot;if(!w.arrived){w.arrived=true;toast(sc.walkEnd&&sc.walkEnd.kind==='sea'?'🌊 Sei sull’approdo, a pelo d’acqua':'🛋️ La stanza nella roccia: la poltrona guarda la tempesta');w.ly=0;if(sc.walkEnd&&sc.walkEnd.kind==='sea')setTimeout(bottle,2600)}}
  else if(w.s<tot-1)w.arrived=false;
  walkCam(sc);
 }
 // v6.12 · dentro la stanza nella roccia si cammina liberamente (joystick: avanti/indietro e gira; trascina per guardarti intorno)
 function caveFree(sc,dt,w,jx,jy){
  const C=sc.caveRoom,c=sc.ocam,F=w.free,Q=(u,t)=>[C.cx+(C.ce*u-C.se*t)*1.12,C.cz+C.se*u+C.ce*t];
  if(F.seat){w.ly+=jx*dt*1.2;if(jy<-.3||jy>.3){F.sh=(F.sh||0)+dt;if(F.sh>.35){F.seat=false;F.sh=0;F.u=C.ua+1.2;F.t=0;F.cool=1}}else F.sh=0}
  else{w.ly+=jx*dt*1.6;F.cool=Math.max(0,(F.cool||0)-dt);
   if(Math.abs(jy)>.12){const yaw=w.yaw+w.ly,sp=-jy*Math.abs(jy)*dt*1.9,dx=Math.sin(yaw)*sp/1.12,dz=Math.cos(yaw)*sp;
    let nu=F.u+dx*C.ce+dz*C.se,nt=F.t-dx*C.se+dz*C.ce;
    if(nu>C.u1-.22&&Math.abs(nt)<C.OW-.15){w.free=null;w.s=sc.caveSin-.3;w.yaw=null;w.ly=0;walkCam(sc,1);return}
    nu=clamp(nu,C.u0+.3,C.u1-.28);nt=clamp(nt,-C.HW2+.3,C.HW2-.3);
    const inTable=nu>C.ua+.15&&nu<C.ua+.85&&nt>.7&&nt<1.35;
    if(!F.cool&&nu>C.ua-.1&&nu<C.ua+.9&&Math.abs(nt)<.62){F.seat=true;F.u=C.ua+.42;F.t=0;w.yaw=Math.atan2(sc.walkEnd.look[0],sc.walkEnd.look[1]);w.ly=0;toast('🛋️ Ti siedi: la poltrona guarda la tempesta · spingi il joystick per alzarti')}
    else if(!inTable&&!(nu>C.ua-.1&&nu<C.ua+.9&&Math.abs(nt)<.62)){F.u=nu;F.t=nt}}}
  const p=Q(F.u,F.t),mv=Math.abs(jy)>.12&&!F.seat;F.ph=(F.ph||0)+(mv?dt*5.2:0);
  c.x=p[0];c.z=p[1];c.y+=((C.y+(F.seat?1.18:1.6)+(mv?Math.sin(F.ph)*.025:0))-c.y)*Math.min(1,dt*8);c.yaw=w.yaw+w.ly;c.pitch=w.lp;
 }
 function stepOrbit(sc,dt){
  const o=sc.orb;o.idle+=dt;o.t+=dt;
  let jx=joy.x,jy=joy.y;if(keys.a||keys.ArrowLeft)jx-=1;if(keys.d||keys.ArrowRight)jx+=1;if(keys.w||keys.ArrowUp)jy-=1;if(keys.s||keys.ArrowDown)jy+=1;
  if(jx||jy){o.idle=0;o.yaw+=jx*dt*1.1;o.dist=clamp(o.dist*(1+jy*dt*.9),8,52)}
  if(o.idle>5){const k=Math.min(1,(o.idle-5)/4);o.yaw+=dt*.04*k;o.el+=((sc.env.seaStack?.18:.13)+.05*Math.sin(o.t*.05)-o.el)*dt*.04*k;o.dist+=((sc.env.seaStack?21:19)+2*Math.sin(o.t*.037)-o.dist)*dt*.03*k}
  o.el=clamp(o.el,-.04,.95);orbitCam(sc);
 }
 const partyBtn=root.querySelector('#fzparty');
 /* ───────── v6.0 · la festa: "Invita amici" ─────────
    Arrivano Lira Venn (Storia 1), i personaggi della storia che hai incontrato, l'equipaggio delle tue navi
    e i capitani che hai aiutato. Persone in 3D con scheletro e pose: a tavola che mangiano, sul divano che
    parlano, ai cabinati che giocano, alle finestre a guardare il meteo, sedute a terra, calici in mano.
    Tocca qualcuno per parlarci: la conversazione dipende dai vostri trascorsi e cambia il vostro legame.
    "Fine festa" li congeda tutti tranne Lira, che da allora resta: in poltroncina alla vetrata con coperta e
    brocca di caffè, oppure davanti al fuoco. */
 // chi hai aiutato: da ora il gioco ricorda il nome del capitano
 try{if(typeof gratitudeForAid==='function'){const _ga=gratitudeForAid;gratitudeForAid=function(faction,amount){
  try{const n=typeof followedContact==='function'?followedContact():null,cap=n&&typeof contactCaptain==='function'?contactCaptain(n):null,name=cap&&cap.name;
   if(name){const H=state.helpedPeople??=[];const old=H.find(h=>h.name===name);
    if(old){old.times=(old.times||1)+1;old.day=state.day}else{H.push({name,faction,species:cap.species??civs[faction]?.speciesId??3,seed:(cap.seed??hash(faction*977+state.day))>>>0,role:cap.role||'Capitano',day:state.day,ship:n.name||'',times:1});if(H.length>12)H.shift()}}}catch(e){}
  return _ga.apply(this,arguments)}}}catch(e){}
 /* ── vettori ── */
 const vs=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],va=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vm=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
 const vd=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vn=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]};
 /* prisma rastremato da A a B: la base è un rettangolo wa×da in A e wb×db in B; facce sempre rivolte all'esterno */
 function prism(L,A,B,side,wa,wb,da,db,col,P){
  const u=vn(vs(B,A)),sv=vn(vs(side,vm(u,vd(side,u)))),dv=vx(u,sv),cn=vm(va(A,B),.5);
  const c=(Q,w,d,i,j)=>[Q[0]+sv[0]*w*.5*i+dv[0]*d*.5*j,Q[1]+sv[1]*w*.5*i+dv[1]*d*.5*j,Q[2]+sv[2]*w*.5*i+dv[2]*d*.5*j];
  const a=[c(A,wa,da,-1,-1),c(A,wa,da,1,-1),c(A,wa,da,1,1),c(A,wa,da,-1,1)],b=[c(B,wb,db,-1,-1),c(B,wb,db,1,-1),c(B,wb,db,1,1),c(B,wb,db,-1,1)];
  const F=(pts,k)=>{let n=normalOf(pts);const fc=pts.reduce((s,p)=>va(s,p),[0,0,0]).map(x=>x/pts.length);if(vd(n,vs(fc,cn))<0){pts=pts.slice().reverse();n=vm(n,-1)}L.push({pts,col:k||col,kind:'person',n,lvl:P.lvl,alpha:P.alpha,pid:P.id})};
  for(let i=0;i<4;i++){const j=(i+1)%4;F([a[i],a[j],b[j],b[i]],i===1?dk(col,.92):null)}
  F([a[3],a[2],a[1],a[0]]);F([b[0],b[1],b[2],b[3]]);
 }
 const toRGBc=document.createElement('canvas').getContext('2d');
 function toRGB(s,fb){try{toRGBc.fillStyle='#000';toRGBc.fillStyle=s;const v=toRGBc.fillStyle;if(v[0]==='#')return [parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)];const m=v.match(/\d+/g);return m?[+m[0],+m[1],+m[2]]:fb}catch(e){return fb}}
 /* ── aspetto ── */
 function lookFor(g){
  try{if(g.kind==='story'&&g.key&&typeof novelCast!=='undefined'&&window.__faceSpec){const m=novelCast[g.key];if(m&&(m.species??3)===3){const sp=window.__faceSpec(m);if(sp){const T=(c,fb)=>toRGB(c,fb||[120,90,70]),f=sp.g==='f'||!!sp.nara,un=sp.uniform||['#354452','#647685','#cedee7'];
   return {skin:sp.nara?[226,176,144]:T(sp.skin[2]),hair:sp.nara?[40,22,24]:T(sp.hair[1]),long:f,top:sp.nara?[70,44,96]:T(un[0]),top2:T(un[1]||un[0]),legs:[38,40,50],shoes:[50,36,28],H:f?1.66:(m.child?1.42:1.76),f,lips:f?T(sp.lip,[200,90,110]):null,eyes:T(sp.iris,[60,40,30]),beard:sp.beard===2?T(sp.hair[0]):null,stubble:sp.beard===1,stache:sp.beard>=3?T(sp.hair[0]):null,goatee:sp.beard===4,earring:!!sp.earring,hstyle:sp.nara?0:(sp.style??0),glasses:sp.glasses||0,gFrame:sp.glasses?T(sp.gFrame,[20,20,24]):null,gTint:sp.glasses?T(sp.gTint,[40,50,60]):null}}}}}catch(e){}
  if(g.kind==='lira')return {skin:[236,200,176],hair:[104,44,28],long:true,top:[30,72,86],top2:[226,220,206],legs:[38,40,50],shoes:[58,38,28],H:1.69,f:true,lips:[176,74,80],eyes:[70,120,90]};
  const sd=(g.seed>>>0)||7;let a=null;try{a=crewAppearance({species:g.species??3,seed:sd,role:g.role||'Pilota',name:g.name,skill:50,xp:0,battles:0})}catch(e){}
  const f=hash(sd+11)%2===0,skin=a?toRGB(Array.isArray(a.skin)?a.skin[2]:a.skin,[214,170,140]):[214,170,140];
  const un=a?.uniform||['#354452','#647685','#cec4a0'];
  // razza aliena: famiglia del corpo (dal piano corporeo o, per le specie della storia, dalla descrizione) e colori della pelle
  let fam=-1,sp=null,sk2=null;try{sp=species[g.species];if(sp&&sp.id!==3){fam=bodyPlans.indexOf(sp.body);const b=String(sp.body||'').toLowerCase();
   if(fam<0)fam=/spor|fung|muff/.test(b)?5:/cristall|silic|vetro|meccan|orolog|pietra/.test(b)?3:/ali|pium|avian|uccell/.test(b)?6:/energ|luce|plasma|ombra|vuoto/.test(b)?7:/acqu|tentacol|medus|mare/.test(b)?4:/insett|chitin|sciame/.test(b)?2:/rett|squam|sauri/.test(b)?1:(hash(sd)%7)+1;
   if(Array.isArray(a?.skin)){sk2=toRGB(a.skin[0],null)}}}catch(e){}
  const alien=fam>0;
  return {fam,alien,skin2:sk2||dk(skin,.7),glow:fam===7,hairless:alien&&fam!==6&&fam!==0,skin,hair:alien?dk(skin,.6):a?toRGB(a.hair,[60,40,30]):[60,40,30],long:!alien&&f&&hash(sd+5)%3!==0,top:toRGB(un[0],[54,68,82]),top2:toRGB(un[1]||un[0],[100,118,133]),legs:dk(toRGB(un[0],[54,68,82]),.7),shoes:[34,30,28],
   H:(f?1.6:1.7)+(hash(sd+3)%18)/100,f,lips:f?[168,84,90]:null,eyes:[40,40,48]};
 }
 /* ── scheletro e pose ── */
 function buildPerson(L,P,t){
  const K=P.look,H=K.H,lv=P.lvl,base=[P.x,P.y,P.z],fw=[Math.sin(P.yaw),0,Math.cos(P.yaw)],rt=[Math.cos(P.yaw),0,-Math.sin(P.yaw)],up=[0,1,0];
  const W=(x,y,z)=>[base[0]+rt[0]*x+fw[0]*z,base[1]+y,base[2]+rt[2]*x+fw[2]*z];
  if(window.fortressAlienMesh?.(L,P,t,W,prism,rt,fw))return;
  const pose=P.pose,ph=P.ph+t,br=Math.sin(ph*1.7)*.006,sway=pose==='stand'||pose==='window'||pose==='arcade'?Math.sin(ph*.6)*.015:0;
  const sitting=pose==='chair'||pose==='sofa'||pose==='floor'||pose==='armchair';
  const sr=P.seat-P.y,hipY=sitting?sr+.07:H*.52,f=K.f; // tutto relativo al pavimento della persona
  // tronco: anche, vita, petto (figura femminile: vita più stretta e fianchi morbidi)
  const lean=pose==='sofa'?-.12:pose==='armchair'?-.1:pose==='arcade'?.12:pose==='chair'?.04:0;
  const hip=W(sway,hipY,0),waist=W(sway,hipY+H*.1,lean*.4),chest=W(sway,hipY+H*.2+br,lean),shoulder=W(sway,hipY+H*.285,lean*1.2),neck=W(sway,hipY+H*.315,lean*1.25);
  const hw=f?.36:.32,ww=f?.25:.29,cw=f?.31:.36;
  prism(L,hip,waist,rt,hw*H/1.7,ww*H/1.7,.2,.18,K.legs,P);
  prism(L,waist,chest,rt,ww*H/1.7,cw*H/1.7,.18,f?.21:.2,K.top,P);
  prism(L,chest,shoulder,rt,cw*H/1.7,(f?.34:.4)*H/1.7,f?.2:.19,.15,K.top,P);
  if(K.top2)prism(L,W(sway,hipY+H*.17,lean+.08),W(sway,hipY+H*.27,lean*1.2+.07),rt,.08,.12,.02,.02,K.top2,P); // camicia sotto la giacca
  prism(L,shoulder,neck,rt,.08,.07,.08,.07,K.skin,P);
  // testa: guarda dove serve
  const hy=P.lookYaw||0,hp=P.lookPitch||0,hf=[Math.sin(P.yaw+hy)*Math.cos(hp),Math.sin(hp),Math.cos(P.yaw+hy)*Math.cos(hp)],hr=[Math.cos(P.yaw+hy),0,-Math.sin(P.yaw+hy)];
  const hb=va(neck,[0,.02,0]),ht=va(hb,[0,.23*H/1.7,0]);
  // v6.10 · testa modellata: un ovoide a 10 spicchi e 7 anelli (mascella, zigomi, fronte, cranio), naso, orecchie,
  // capelli come calotta che segue il cranio, barba come guscio sulla mascella. Niente più scatola.
  const HH=.23*H/1.7,hc0=va(hb,[0,HH*.5,0]),SEG=10,male=!K.f;
  const HF=(pts,col,b)=>{let n=normalOf(pts);const ce=pts.reduce((a,p)=>va(a,p),[0,0,0]).map(x=>x/pts.length);if(vd(n,vs(ce,hc0))<0){pts=pts.slice().reverse();n=vm(n,-1)}L.push({pts,col,kind:'person',n,lvl:lv,alpha:P.alpha,bias:b||0,pid:P.id})};
  // anelli: [altezza 0..1, mezza larghezza, mezza profondità, spostamento in avanti, squadratura]
  const RINGS=male?[[0,.040,.035,.050,3],[.13,.064,.062,.030,3.2],[.30,.072,.085,.012,2.6],[.50,.075,.096,.004,2.2],[.68,.074,.096,0,2.1],[.84,.065,.086,-.006,2],[.96,.042,.058,-.01,2]]
   :[[0,.022,.026,.050,1.5],[.12,.042,.055,.032,1.7],[.28,.064,.082,.014,1.9],[.46,.072,.094,.005,2.1],[.66,.072,.096,0,2.1],[.84,.064,.088,-.006,2],[.96,.042,.060,-.01,2]];
  const ringPt=(r,i,sc)=>{const [yy,rx,rz,fo,pw]=r,a=i/SEG*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),sg=(v)=>Math.sign(v)*Math.pow(Math.abs(v),2/pw);
   const k=sc||1;return va(va(va(hb,[0,yy*HH,0]),vm(hf,(sg(ca)*rz+fo)*k+(1-k)*fo)),vm(hr,sg(sa)*rx*k))};
  const RP=RINGS.map(r=>[...Array(SEG)].map((_,i)=>ringPt(r,i)));
  const front=i=>{const a=i/SEG*Math.PI*2;return Math.cos(a)};
  const skinAt=(ri,i)=>{let c=K.skin;const fr=front(i+.5);if(fr<-.2)c=dk(c,.93);if(K.stubble&&ri<=1&&fr>-.1)c=mix(c,K.hair,.32);return c};
  for(let ri=0;ri<RP.length-1;ri++)for(let i=0;i<SEG;i++){const j=(i+1)%SEG;HF([RP[ri][i],RP[ri][j],RP[ri+1][j],RP[ri+1][i]],skinAt(ri,i))}
  {const top=va(hb,[0,HH*1.0,0]),bot=va(va(hb,[0,-.005,0]),vm(hf,.03)),R6=RP[RP.length-1],R0=RP[0];
   for(let i=0;i<SEG;i++){const j=(i+1)%SEG;HF([R6[i],R6[j],top],K.skin);HF([R0[j],R0[i],bot],dk(K.skin,.85))}}
  // naso e orecchie
  {const nb=va(va(hb,[0,HH*.47,0]),vm(hf,.098)),nt=va(va(hb,[0,HH*.40,0]),vm(hf,.124)),nl=va(va(va(hb,[0,HH*.36,0]),vm(hf,.1)),vm(hr,-.014)),nr=va(va(va(hb,[0,HH*.36,0]),vm(hf,.1)),vm(hr,.014));
   HF([nb,nr,nt],K.skin,.01);HF([nb,nt,nl],dk(K.skin,.94),.01);HF([nl,nt,nr],dk(K.skin,.8),.01);
   for(const sd of [-1,1]){const e0=va(va(hb,[0,HH*.40,0]),vm(hr,sd*.076)),e1=va(va(hb,[0,HH*.62,0]),vm(hr,sd*.078)),bk=vm(hf,-.03);
    HF([va(e0,vm(hf,.012)),va(e1,vm(hf,.012)),va(va(e1,bk),vm(hr,sd*.018)),va(va(e0,bk),vm(hr,sd*.014))],dk(K.skin,.9),.005)}}
  P.meshHead=1;
  const fc=va(vm(va(hb,ht),.5),vm(hf,.09*H/1.7+.006));
  // ── volto espressivo: occhi che sbattono, sopracciglia, bocca che sorride, ride, parla, mastica ──
  const FQ=(pts,col,b)=>L.push({pts,col,kind:'person',n:hf,lvl:lv,alpha:P.alpha,bias:b||.02,pid:P.id});
  const at=(x,y)=>[fc[0]+hr[0]*x,fc[1]+y,fc[2]+hr[2]*x];
  const rect=(x,y,w,h,col,b)=>FQ([at(x-w/2,y-h/2),at(x+w/2,y-h/2),at(x+w/2,y+h/2),at(x-w/2,y+h/2)],col,b);
  const ex=(P.exprT||0)>t?P.expr:P.baseExpr||'smile',talking=P.say&&S&&S.time<P.sayUntil||!!P.talkUntil;
  // v6.8 · i personaggi delle storie hanno il volto dei loro ritratti, dipinto sulla testa (bocca che parla, ciglia che sbattono)
  {const sk=window.__face3D&&String(P.id||'').startsWith('st:')&&window.__faceHead&&typeof novelCast!=='undefined'?novelCast[String(P.id).slice(3)]:null;
   const img=sk?window.__faceHead(sk,talking&&Math.floor(t*8)%2?'open':null,((t+P.ph*3)%4.3)<.13):null;
   if(img){const w=.29*H/1.7,h=w*58/56,hc=va(vm(va(hb,ht),.5),[0,.012,0]),dd=.09*H/1.7+.006,sw=.078*H/1.7;
    // quadrilatero con l'immagine: N = verso cui guarda, U = asse sinistra→destra visto da chi lo guarda
    const Q=(C,N,ww,im,b)=>{const U=[-N[2],0,N[0]],P2=(u,v)=>[C[0]+U[0]*u,C[1]+v,C[2]+U[2]*u];
     L.push({pts:[P2(ww/2,-h/2),P2(-ww/2,-h/2),P2(-ww/2,h/2),P2(ww/2,h/2)],col:K.skin,kind:'person',n:N,lvl:lv,alpha:P.alpha,bias:b,pid:P.id,img:im})};
    const hfH=[hf[0],0,hf[2]],hrH=[hr[0],0,hr[2]],key=sk;
    Q(va(hc,vm(hfH,dd)),hfH,w,img,.05);
    const R2=window.__faceSide(key,'right'),Lf=window.__faceSide(key,'left'),B=window.__faceSide(key,'back');
    if(R2)Q(va(hc,vm(hrH,-sw)),vm(hrH,-1),w,Lf,.045);   // lato sinistro della persona (la faccia guarda verso hf)
    if(Lf)Q(va(hc,vm(hrH,sw)),hrH,w,R2,.045);
    if(B)Q(va(hc,vm(hfH,-dd*.92)),vm(hfH,-1),w,B,.045);
    P.faceTex=1}}
  const blink=((t+P.ph*3)%4.3)<.13,laugh=ex==='laugh',squint=laugh?.5:1;
  const eyeH=blink?.003:(ex==='surprise'?.02:.015)*squint;
  if(K.f){const lash=[22,12,16],lipC=K.lips||[196,96,110];
   for(const sd of [-1,1]){
    if(!blink){FQ([at(sd*.018,.018+eyeH/2+.003),at(sd*.051,.019+eyeH/2+.004),at(sd*.056,.026+eyeH/2),at(sd*.048,.021+eyeH/2+.006),at(sd*.018,.021+eyeH/2+.006)],lash,.034)} // ciglia e codina
    FQ([at(sd*.018,.043),at(sd*.034,.05),at(sd*.052,.044),at(sd*.052,.047),at(sd*.034,.054),at(sd*.018,.047)],dk(K.hair,.75),.031);       // sopracciglio sottile ad arco
    rect(sd*.052,-.016,.024,.014,mix(K.skin,[236,130,140],.28),.021)}                                                                       // guance
   if(!(talking||laugh||ex==='surprise'))rect(0,-.052,.024,.007,mix(lipC,[255,220,220],.18),.032);                                         // labbro inferiore pieno
  }
  for(const sd of [-1,1]){
   rect(sd*.034,.018,K.f?.03:.026,(K.f?eyeH*1.15:eyeH)+.004,[236,232,226],.02);                                   // bianco dell'occhio
   if(!blink)rect(sd*.034+(P.lookYaw||0)*-.004,.018,.013,Math.min(.013,eyeH+.002),K.eyes,.03);  // iride
   const bi=ex==='focus'?-.008:ex==='surprise'||talking?.008:laugh?.006:ex==='sad'?.006:0,bo=ex==='focus'?.006:ex==='sad'?-.006:bi*.5;
   if(!K.f)FQ([at(sd*.016,.04+bi),at(sd*.05,.04+bo),at(sd*.05,.048+bo),at(sd*.016,.048+bi)].map(p=>p),dk(K.hair,.8),.03);  // sopracciglio
  }
  const mc=K.lips||dk(K.skin,.62),my=-.045;
  if(K.stubble)FQ([at(-.06,-.02),at(.06,-.02),at(.045,-.085),at(-.045,-.085)],mix(K.skin,K.hair,.3),.022);
  if(K.stache){rect(0,my+.014,.04,.008,K.stache,.04);if(K.goatee)rect(0,my-.02,.026,.022,K.stache,.04)}
  if(K.glasses){const G=K.gFrame,y=.018;
   for(const sd of [-1,1]){const x=sd*.034;
    if(K.glasses===3||K.glasses===4)rect(x,y,.034,.022,K.gTint,.036);
    rect(x,y+.013,.036,.004,G,.038);if(K.glasses!==5)rect(x,y-.013,.036,.004,G,.038);rect(x-.018,y,.004,.026,G,.038);rect(x+.018,y,.004,.026,G,.038)}
   rect(0,y+.008,.018,.004,G,.038)}
  if(talking||laugh||ex==='surprise'){const open=laugh?.018:ex==='surprise'?.016:.004+Math.abs(Math.sin(t*11))*.012;
   rect(0,my-open*.3,laugh?.044:.03,open+.006,[70,24,28],.03);if(laugh)rect(0,my+.002,.036,.005,[240,236,230],.035)}
  else if(ex==='chew'){const ch=Math.abs(Math.sin(t*6))*.004;rect(0,my,.028,.006+ch,mc,.03)}
  else if(ex==='focus'||ex==='sad'){rect(0,my+(ex==='sad'?-.003:0),.03,.005,mc,.03)}
  else{ // sorriso: angoli della bocca all'insù
   FQ([at(-.026,my+.006),at(-.012,my-.002),at(-.012,my+.004),at(-.026,my+.011)],mc,.03);
   rect(0,my-.001,.026,.006,mc,.03);
   FQ([at(.012,my-.002),at(.026,my+.006),at(.026,my+.011),at(.012,my+.004)],mc,.03);
  }
  if(P.blush)for(const sd of [-1,1])rect(sd*.05,-.012,.022,.012,[232,140,140],.025);
  // ── tratti della razza ──
  if(K.alien){const top=va(ht,[0,.02,0]),S2=K.skin2,up=[0,1,0];
   if(K.fam===1){for(let k=0;k<4;k++){const p0=va(va(top,vm(hf,-.02-k*.05)),[0,-k*.03,0]);prism(L,p0,va(p0,[0,.06,0]),hr,.03,.005,.04,.005,S2,P)}       // rettiloide: cresta di scaglie
    for(const sd of [-1,1])prism(L,va(fc,vm(hr,sd*.055)),va(va(fc,vm(hr,sd*.06)),[0,-.05,0]),hf,.02,.02,.01,.01,S2,P)}
   else if(K.fam===2){for(const sd of [-1,1]){const b0=va(top,vm(hr,sd*.04));prism(L,b0,va(va(b0,vm(hr,sd*.07)),[0,.16,0]),hf,.012,.006,.012,.006,S2,P);prism(L,va(va(b0,vm(hr,sd*.07)),[0,.16,0]),va(va(b0,vm(hr,sd*.1)),[0,.2,0]),hf,.02,.02,.02,.02,S2,P)} // insettoide: antenne
    for(const sd of [-1,1]){const e=va(va(fc,vm(hr,sd*.034)),[0,.02,0]);prism(L,va(e,vm(hf,-.01)),va(e,vm(hf,.012)),hr,.034,.03,.03,.026,[20,24,30],P)}}         // occhi composti
   else if(K.fam===3){for(const [dx,dy,h2] of [[-.05,.0,.14],[.04,.02,.18],[0,-.02,.1]]){const b0=va(va(top,vm(hr,dx)),[0,dy-.03,0]);prism(L,b0,va(b0,[dx*.6,h2,0]),hf,.05,.006,.05,.006,mix(K.skin,[230,240,255],.35),P)} // silicoide: punte di cristallo
    for(const sd of [-1,1]){const sh2=va(shoulder,vm(rt,sd*.2));prism(L,sh2,va(sh2,va(vm(rt,sd*.06),[0,.12,0])),fw,.06,.008,.06,.008,mix(K.skin,[230,240,255],.35),P)}}
   else if(K.fam===4){prism(L,va(top,vm(hf,.02)),va(va(top,vm(hf,-.14)),[0,.1,0]),hr,.012,.006,.12,.04,S2,P);                                    // acquatico: pinna
    for(const sd of [-1,1])prism(L,va(hb,vm(hr,sd*.075)),va(va(hb,vm(hr,sd*.1)),[0,-.14,0]),hf,.03,.012,.02,.01,S2,P)}                              // bargigli
   else if(K.fam===5){prism(L,va(ht,[0,-.02,0]),va(ht,[0,.06,0]),hr,.34,.22,.34,.22,S2,P);                                                         // fungino: cappello
    for(let k=0;k<5;k++){const a2=k*1.26,d=va(va(ht,[0,.065,0]),va(vm(hr,Math.cos(a2)*.08),vm(hf,Math.sin(a2)*.08)));prism(L,d,va(d,[0,.012,0]),hr,.025,.02,.025,.02,[240,236,220],P)}}
   else if(K.fam===6){const bk=va(fc,[0,-.01,0]);prism(L,bk,va(va(bk,vm(hf,.1)),[0,-.03,0]),hr,.05,.008,.04,.006,[222,170,60],P);                   // aviano: becco
    for(let k=0;k<3;k++){const p0=va(top,vm(hf,-.04*k));prism(L,p0,va(va(p0,vm(hf,-.1)),[0,.14-k*.03,0]),hr,.03,.005,.02,.004,dk(S2,1+k*.1),P)}}  // ciuffo di piume
   else if(K.fam===7){P.aura=true}
  }
  // capelli: calotta, e per i capelli lunghi una cascata sulla schiena
  // v5.9b: i capelli non coprono più gli occhi — la calotta parte sopra le sopracciglia e la parte bassa sta solo sulla nuca
  if(!K.hairless){const SC=K.f?1.15:1.1,hair=K.hair,hair2=dk(K.hair,.85),HP=RINGS.map(r=>[...Array(SEG)].map((_,i)=>ringPt(r,i,SC)));
   // davanti i capelli partono dalla fronte (anello 5), ai lati e dietro scendono fino all'orecchio (anello 3) o alla nuca (anello 2)
   for(let ri=1;ri<HP.length-1;ri++)for(let i=0;i<SEG;i++){const j=(i+1)%SEG,fr=front(i+.5),from=fr>.55?5:fr>-.1?(K.f?2:3):(K.long||K.f?1:2);if(ri<from)continue;
    HF([HP[ri][i],HP[ri][j],HP[ri+1][j],HP[ri+1][i]],fr<-.2?hair2:hair,.004)}
   const top=va(hb,[0,HH*1.06,0]),R6=HP[HP.length-1];for(let i=0;i<SEG;i++){const j=(i+1)%SEG;HF([R6[i],R6[j],top],hair,.004)}
   if(!K.f&&!K.long){for(let i=0;i<SEG;i++){const fr=front(i+.5);if(fr>.55){const j=(i+1)%SEG;HF([HP[4][i],HP[4][j],HP[5][j],HP[5][i]],hair,.004)}}} // frangia corta
   if(K.f){const side=(P.ph%2)<1?1:-1,hl=mix(K.hair,[255,240,220],.12);
    // ciuffo di lato: copre metà della fronte con una ciocca inclinata
    {const R5=RINGS[5],RB=[.77,.073,.094,-.002,2.1],RS=[.73,.073,.095,0,2.1],a=ringPt(R5,SEG-1,1.17),b=ringPt(R5,1,1.17),c=ringPt(RS,side>0?1:SEG-1,1.16),d=ringPt(RB,0,1.15),e=ringPt(RB,side>0?SEG-1:1,1.15);HF(side>0?[a,b,c,d,e]:[b,a,c,d,e],hl,.03)}
    // ciocche che incorniciano il viso, fino al mento o alle spalle
    const st=K.hstyle,len=st===2?.13:st===4?0:.3;
    if(len>0)for(const sd of [-1,1]){const t0=va(ringPt(RINGS[4],sd>0?2:SEG-2,1.18),vm(hr,sd*.006)),t1=va(va(t0,[0,-len,0]),vm(hr,sd*.02));prism(L,t0,t1,hf,.042,.03,.03,.022,sd===side?hl:hair,P)}
    if(st===4){const bn=va(va(hb,[0,HH*.95,0]),vm(hf,-.075));prism(L,bn,va(bn,[0,.07,0]),hr,.07,.05,.07,.05,hair,P)}                 // chignon
    if(K.earring)for(const sd of [-1,1]){const e=va(va(hb,[0,HH*.33,0]),vm(hr,sd*.084));prism(L,e,va(e,[0,-.03,0]),hf,.012,.008,.012,.008,[232,196,90],P)}
   }
  }
  if(K.beard){const BP=RINGS.slice(0,4).map(r=>[...Array(SEG)].map((_,i)=>ringPt(r,i,1.06)));
   for(let ri=0;ri<3;ri++)for(let i=0;i<SEG;i++){const fr=front(i+.5);if(fr<-.15)continue;const j=(i+1)%SEG;if(ri===2&&fr>.6)continue;HF([BP[ri][i],BP[ri][j],BP[ri+1][j],BP[ri+1][i]],K.beard,.012)}}
  if(K.long&&K.hstyle!==4&&K.hstyle!==2){const back=vm(hf,-.075);prism(L,va(ht,back),va(va(shoulder,back),[0,-.14,0]),hr,K.f?.19:.17,K.f?.23:.2,.07,.05,K.hair,P)}
  // gambe
  for(const s of [-1,1]){
   const h0=W(sway+s*.09*H/1.7,hipY-.02,0);let knee,ankle;
   if(pose==='chair'||pose==='sofa'||pose==='armchair'){knee=W(s*.11,sr+.06,.44*H/1.7);ankle=W(s*.11,.08,.47*H/1.7)}
   else if(pose==='floor'){knee=W(s*.3,.18,.3);ankle=W(-s*.12,.06,.42)}
   else{const sw=P.walkPh?Math.sin(P.walkPh)*s*.2:0;knee=W(sway+s*.09,H*.27,.02+sw*.55);ankle=W(sway+s*.085,.08+Math.max(0,-Math.cos(P.walkPh||0)*s)*.06*(P.walkPh?1:0),sw)}
   prism(L,h0,knee,rt,(f?.15:.14),.11,.15,.12,K.legs,P);prism(L,knee,ankle,rt,.1,.08,.11,.08,K.legs,P);
   prism(L,va(ankle,[0,-.02,0]),va(va(ankle,vm(fw,.2)),[0,-.03,0]),rt,.09,.08,.07,.06,K.shoes,P);
  }
  // braccia: angoli per posa
  const tt=t+P.ph,eat=(Math.sin(tt*1.3)+1)/2,gest=Math.sin(tt*2.6)*.5+.5;
  const arm=s=>{
   const sh=va(shoulder,va(vm(rt,s*(f?.17:.2)*H/1.7),[0,-.03,0]));let el,ha;
   const L2=v=>va(sh,va(va(vm(rt,v[0]),[0,v[1],0]),vm(fw,v[2])));
   if(pose==='arcade'){el=L2([s*.08,-.2,.2]);ha=L2([s*.06,-.18,.46])}
   else if(P.act==='pong'&&s>0){const sw=P.swing||0;el=L2([.18,-.18,.14]);ha=L2([.26-sw*.3,-.12+sw*.08,.36+sw*.12])}
   else if(P.walkPh&&!sitting){const sw=Math.sin(P.walkPh)*s*.14;el=L2([s*.06,-.28,-sw*.4]);ha=L2([s*.07,-.53,-sw])}
   else if(P.act==='eat'&&s>0){el=L2([.08,-.25,.12]);ha=L2([.05,-.25+eat*.33,.38-eat*.18])}
   else if(P.act==='read'){el=L2([s*.13,-.25,.1]);ha=L2([s*.07,-.24,.34])}
   else if(P.act==='jug'&&s>0){el=L2([.12,-.26,.05]);ha=L2([.08,-.33,.3])}
   else if(P.act==='jug'&&s<0){el=L2([-.12,-.26,.06]);ha=L2([-.02,-.3,.3])}
   else if(P.glass&&s>0){el=L2([.1,-.27,.04]);ha=L2([.07,-.2,.3])}
   else if(P.act==='talk'&&s<0){el=L2([-.12,-.26,.08]);ha=L2([-.14,-.18+gest*.12,.3])}
   else if(pose==='window'&&s<0&&!P.glass){el=L2([-.1,-.27,.06]);ha=L2([.08,-.25,.26])}
   else if(sitting){el=L2([s*.1,-.27,.08]);ha=L2([s*.1,-.37,.34])}
   else{el=L2([s*.06,-.28,.02]);ha=L2([s*.07,-.55,.05])}
   prism(L,sh,el,fw,(f?.08:.09),.07,.08,.07,K.top,P);prism(L,el,ha,fw,.065,.05,.065,.05,K.top,P);
   prism(L,ha,va(ha,vm(vn(vs(ha,el)),.08)),fw,.05,.045,.03,.03,K.skin,P);
   return ha;
  };
  const hR=arm(1),hL=arm(-1);P.hand=hR;
  if(P.act==='pong'){prism(L,hR,va(hR,[0,.06,0]),rt,.02,.02,.02,.02,[90,60,40],P);prism(L,va(hR,[0,.06,0]),va(hR,[0,.2,0]),fw,.15,.15,.012,.012,[190,30,36],P)}
  // oggetti in mano
  if(P.glass){const g0=va(hR,[0,.02,0]);prism(L,g0,va(g0,[0,.09,0]),rt,.012,.012,.012,.012,[220,230,235],P);prism(L,va(g0,[0,.09,0]),va(g0,[0,.16,0]),rt,.035,.06,.035,.06,P.glass==='red'?[150,24,40]:[226,200,120],P)}
  if(P.act==='read'){const b0=vm(va(hR,hL),.5),cv=[[150,40,40],[40,80,130],[60,110,70],[120,70,130]][(P.ph*7|0)%4];prism(L,va(b0,vm(rt,-.11)),va(b0,vm(rt,.11)),fw,.012,.012,.16,.16,[236,228,206],P);prism(L,va(va(b0,vm(rt,-.115)),[0,-.008,0]),va(va(b0,vm(rt,.115)),[0,-.008,0]),fw,.008,.008,.17,.17,cv,P)}
  if(P.act==='jug'){const j0=va(vm(va(hR,hL),.5),[0,-.04,0]);prism(L,j0,va(j0,[0,.17,0]),rt,.09,.07,.09,.07,[40,34,32],P);prism(L,va(j0,[0,.17,0]),va(j0,[0,.2,0]),rt,.06,.05,.06,.05,[70,60,56],P);P.steamAt=va(j0,[0,.22,0])}else P.steamAt=null;
  if(P.blanket==='lap')prism(L,W(0,sr+.12,.05),W(0,sr+.12,.5),rt,.5,.52,.1,.1,[178,128,96],P);
  if(P.blanket==='back')prism(L,W(0,hipY+H*.3,-.05),W(0,.12,-.12),rt,.52,.66,.1,.16,[178,128,96],P);
  P.head=vm(va(hb,ht),.5);
 }
 /* ── posti alla festa ── */
 function partySlots(){
  // ogni posto ha un gruppo: chi gioca, chi mangia, chi legge sulle scale, gruppetti da tre a terra, divani, finestre
  const U=ROOM.h,C=S.chairs||[],yawOf=f=>f==='n'?0:f==='s'?PI:f==='e'?PI/2:-PI/2,L={};
  L.play=ARCADE.map(a=>({act:'play',pose:'arcade',x:ROOM.x0+1.38,y:U,z:a.z,yaw:-PI/2,lvl:1}));
  L.eat=[0,1,4,2,3].map(i=>C[i]).filter(Boolean).map(ch=>({act:'eat',pose:'chair',x:ch[0],y:U,z:ch[1],yaw:yawOf(ch[2]),seat:U+.49,lvl:1}));
  L.sofa=[2.25,2.7].map(x=>({act:'talk',pose:'sofa',x,y:U,z:-1.08,yaw:0,seat:U+.42,lvl:1,glass:'red'}));
  // sulle scale, seduti a leggere (gradini a metà e in alto)
  L.stairs=[-.9,.55].map(x=>{const fy=stairH(x-.3);return {act:'read',pose:'chair',x,y:fy,z:-2.3,yaw:-PI/2,seat:stairH(x)+.02,lvl:2}});
  const group=(cx,cz,y,lvl,r,glass)=>[0,1,2].map(k=>{const a=k*TAU/3+.3,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;return {act:'talk',pose:'floor',x,y,z,yaw:Math.atan2(cx-x,cz-z),seat:y+.12,lvl,glass:k===1?null:glass}});
  L.groupUp=group(1.95,1.0,U,1,.48,'red');
  L.groupDown=group(.35,1.7,0,0,.5,'gold');
  L.window=[{act:'window',pose:'window',x:-2.3,y:U,z:2.12,yaw:0,lvl:1,glass:'gold'},{act:'window',pose:'window',x:1.3,y:0,z:2.05,yaw:0,lvl:0,glass:'red'},{act:'window',pose:'window',x:2.55,y:0,z:.35,yaw:PI/2,lvl:0}];
  L.sofaDown=[-.7,.55].map(x=>({act:'talk',pose:'sofa',x,y:0,z:-.3,yaw:0,seat:.42,lvl:0,glass:'gold'}));
  return L;
 }
 function guestList(){
  const G=[{id:'lira',name:'Lira Venn',kind:'lira',role:'Pilota'}];
  try{const nv=state.novel;const CH=typeof novelChapters!=='undefined'?novelChapters:typeof novelChaptersPiega!=='undefined'?novelChaptersPiega:null;
  if(nv&&CH&&typeof novelCast!=='undefined'){
   const upto=nv.done?CH.length:Math.min(CH.length,(nv.ch||0)+1),cnt={};
   const scan=o=>{if(!o)return;if(Array.isArray(o)){o.forEach(scan);return}if(typeof o==='object'){if(o.who&&o.text)cnt[o.who]=(cnt[o.who]||0)+1;for(const k in o)if(k!=='who'&&typeof o[k]==='object')scan(o[k])}};
   for(let i=0;i<upto;i++)scan(CH[i]);
   Object.keys(cnt).filter(k=>!['lira','diario','elia','padre'].includes(k)&&novelCast[k]).sort((a,b)=>cnt[b]-cnt[a]).slice(0,3)
    .forEach(k=>{const m=novelCast[k];G.push({id:'st:'+k,key:k,name:m.name,kind:'story',species:m.species,seed:m.seed,role:m.role})})}}catch(e){}
  try{const seen=new Set();for(const sh of state.ships||[])for(const m of sh.crew?.members||[]){if(G.filter(g=>g.kind==='crew').length>=5||seen.has(m.name))continue;seen.add(m.name);
   G.push({id:'cr:'+m.name,name:m.name,kind:'crew',member:m,species:m.species,seed:m.seed,role:m.role,ship:sh.name})}}catch(e){}
  for(const h of (state.helpedPeople||[]).slice(-3))G.push({id:'hp:'+h.name,name:h.name,kind:'helped',species:h.species,seed:h.seed,role:h.role,helped:h});
  try{let k=0;const used=new Set(G.map(g=>g.name));while(G.length<18&&k<60){const sd=hash((S&&S.env.seed||7)+k*977+state.day),n=crewGiven[sd%crewGiven.length]+' '+crewFamily[hash(sd+3)%crewFamily.length];k++;if(used.has(n))continue;used.add(n);
   G.push({id:'fr:'+n,name:n,kind:'friend',species:hash(sd+7)%4===0?hash(sd+9)%(species.length||8):3,seed:sd,role:['Pilota','Ingegnere','Addetto ai sensori','Ufficiale di tiro'][sd%4]})}}catch(e){}
  return G.slice(0,18);
 }
 /* ── legami e dialoghi ── */
 const bonds=()=>state.fortressBonds??={};
 function bondOf(g){const B=bonds();if(B[g.id]==null){let b=40;
  if(g.kind==='lira')b=58+(typeof novelTrait==='function'?novelTrait('compassione')*4:0);
  else if(g.kind==='crew')b=30+Math.min(30,(g.member?.battles||0)*3)+Math.min(15,(g.member?.xp||0)/20);
  else if(g.kind==='helped')b=55+Math.min(25,((g.helped?.times||1)-1)*10);
  B[g.id]=clamp(Math.round(b),0,100)}return B[g.id]}
 const trait=()=>{try{return typeof novelDominant==='function'&&state.novel?novelDominant():null}catch(e){return null}};
 const pickL=(a,k)=>a[Math.abs(k|0)%a.length];
 function talkLines(g){
  const b=bondOf(g),tier=b<35?0:b<70?1:2,tr=trait(),seed=hash((g.seed||7)+state.day);
  if(g.kind==='lira'){
   const mem={compassione:'Penso spesso a quando hai appeso la medaglia di tuo padre sopra la cloche. Da quel giorno la nave sembra più nostra.',coraggio:'Ti ricordi quando hai venduto la medaglia per il primo scafo? Ho avuto paura. Poi ho capito che avevi ragione tu.',visione:'Tu guardi sempre più lontano di me. A volte vorrei solo che guardassi qui, per un po’.'};
   return {open:pickL([['Hai visto fuori? Il mare non smette mai. Mi piace, qui dentro.','Ho fatto il caffè. Troppo forte, come sempre.'],['Non ero sicura che mi avresti invitata.','Sono contenta di essere qui. Davvero.'],['Sai che ti stavo aspettando?','Siediti un attimo con me. Solo un attimo.']][tier],seed),
    memory:tr?mem[tr]:'Il primo carico venduto... tuo padre diceva che pesa più di mille ereditati. Aveva ragione.',
    self:pickL(['Prima di volare facevo la meccanica, sai. Le mani sporche di grasso mi calmavano.','Quando sono stanca conto le stelle dal finestrino. Arrivo sempre a sette e mi addormento.','Mi manca la Terra, ma non come pensavo. Mi manca come si sente la pioggia.'],seed>>3)}}
  if(g.kind==='crew'){const m=g.member||{},bt=m.battles||0;
   return {open:pickL([['Comandante. Grazie per l’invito.','Non pensavo che ci fosse una casa, qui.'],['Bella serata, comandante.',bt?'Dopo '+bt+' battaglie, un divano è una vittoria.':'Si sta bene, lontani dai motori.'],['Comandante! Questo posto è incredibile.','Alla salute della '+(g.ship||'nave')+'!']][tier],seed),
    memory:bt?'Ricordo ogni scontro sulla '+(g.ship||'nave')+'. Ne abbiamo fatti '+bt+'. Siamo ancora qui, ed è merito di tutti.':'Non abbiamo ancora combattuto insieme. Spero di non doverlo fare mai, ma sarò pronto.',
    self:pickL(['Come '+(g.role||'membro dell’equipaggio').toLowerCase()+' non dormo molto. Qui però potrei.','A casa avevo un cane che ululava ai lampi. Lo sento ancora quando tuona.','Ho imparato a riparare tutto tranne il caffè di bordo.'],seed>>3)}}
  if(g.kind==='helped'){const h=g.helped||{},fac=civs?.[h.faction]?.name||'la mia gente';
   return {open:pickL([['Sono venuto a dirti grazie, di persona.'],['Senza di te la '+(h.ship||'mia nave')+' sarebbe un relitto.'],['Ormai sei di famiglia, per noi di '+fac+'.']][tier],seed),
    memory:'Il giorno '+(h.day||'?')+' ci hai tirati fuori dai guai. A '+fac+' raccontano ancora la storia.',
    self:pickL(['Commercio da vent’anni. Non avevo mai visto un capitano fermarsi per aiutare.','Mia figlia vuole fare la pilota, dopo quello che hai fatto.'],seed>>3)}}
  const tl={compassione:'Hai un modo gentile di decidere. Non è debolezza: è raro.',coraggio:'Tu non esiti. A volte mi spaventa, più spesso mi convince.',visione:'Tu vedi il disegno dietro le stelle. Lo vedo anch’io, qualche volta.'};
  return {open:pickL([['Una casa sospesa nel nulla. Ti somiglia.'],['Mi fa piacere essere qui.'],['Amico mio. Che bella serata.']][tier],seed),memory:tr?tl[tr]:'La nostra strada si è incrociata per un motivo. Ne sono sicuro.',self:'Nella mia vita ho visto molti mondi. Pochi così silenziosi.'};
 }
 const talkEl=document.createElement('div');talkEl.id='fztalk';root.appendChild(talkEl);
 const tcss=document.createElement('style');tcss.textContent=`#fztalk{position:absolute;left:10px;right:10px;bottom:160px;display:none;background:rgba(14,10,8,.86);border:2px solid #8a6a48;border-radius:12px;padding:10px 12px;color:#ffeedd;font:13px/1.4 monospace;z-index:3}
#fztalk.on{display:block;max-height:42dvh;overflow:auto}#fztalk b{color:#ffd9a8}#fztalk .opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#fztalk .bond{float:right;font-size:11px;opacity:.75}
#fortress.photo #fztalk{display:none!important}`;document.head.appendChild(tcss);
 function openTalk(P){
  if(P.g.kind==='hostage'){openHostageTalk(P);return}
  const g=P.g,T=talkLines(g),b=bondOf(g);if(g.pool)T.open=POOL_OPEN[(Math.random()*POOL_OPEN.length)|0];P.talkUntil=S.time+999;
  const show=(text,opts)=>{talkEl.innerHTML='<span class="bond">'+(b<35?'♡':b<70?'♥':'♥♥')+' '+bondOf(g)+'</span><b>'+g.name+'</b><br>'+text+'<div class="opts"></div>';
   const box=talkEl.querySelector('.opts');for(const [lab,fn] of opts){const bt=document.createElement('button');bt.textContent=lab;bt.onclick=e=>{e.stopPropagation();fn()};box.appendChild(bt)}talkEl.classList.add('on')};
  const done=()=>{talkEl.classList.remove('on');P.talkUntil=0};
  const gain=(d,text)=>{const B=bonds();B[g.id]=clamp((B[g.id]||0)+d,0,100);try{save(0,false)}catch(e){}show(text,[['Ciao',done]])};
  show(T.open,[['🥂 Brindiamo',()=>gain(4,g.kind==='lira'?'«A noi. E a questo posto che non esiste da nessuna parte.»':'«Alla salute!» Il calice tintinna contro il tuo.')],
   ['Ricordi quando…',()=>gain(3,T.memory)],['Parlami di te',()=>gain(2,T.self)],['A dopo',done]]);
 }
 talkEl.addEventListener('click',()=>{try{const w=S&&S.pool&&S.pool.talkWith;if(w)w.talkUntil=performance.now()+3000}catch(e){}});
 /* ── chiacchiere: nuvolette sopra le teste ── */
 const CHAT={eat:['Questo stufato è divino.','Passami il pane?','Chi ha cucinato?','Ancora un po’ di vino?'],talk:['…e allora gli ho detto: atterra tu!','Hai sentito il tuono?','Brindiamo a chi non c’è.','Che posto, eh?','Racconta di quella volta…'],
  play:['Ancora una partita!','Record battuto!','Nooo, l’ultima vita…','Due giocatori?'],window:['Guarda le onde…','Non smette di piovere.','Si vede la tua nave da qui?','Che lampo!']};
 /* ── stato della festa e di Lira ── */
 const P0=()=>S&&S.party;
 function startParty(){
  if(!S)return;const G=guestList(),people=[];
  if(S.modules){
   const M=S.modules,locations=[...M.rooms.values()].filter(r=>['Salotto','Sala musica','Arcade'].includes(r.name));
   const spots=[[-1.42,.84],[1.27,1.08],[.63,-1.45],[-1.3,-1.32]];
   G.slice(0,locations.length*spots.length).forEach((guest,i)=>{
    const room=locations[i%locations.length],[dx,dz]=spots[Math.floor(i/locations.length)];
    people.push(mkPerson(guest,{x:room.x*M.w+dx,y:0,z:room.z*M.d+dz,yaw:Math.atan2(-dx,-dz),lvl:0,pose:'stand',act:'talk',glass:'red'},0));
   });
  }else{
   const L=partySlots();
  // ordine di riempimento: Lira sul divano, poi cabinati, tavola, scale, gruppetti, finestre, altri divani
  const queue=[].concat(L.play,L.eat.slice(0,3),L.stairs,L.groupUp,L.groupDown,L.sofa.slice(1),L.window,L.eat.slice(3),L.sofaDown);
  people.push(mkPerson(G[0],L.sofa[0],0));
  G.slice(1).forEach((g,k)=>{const sl=queue[k];if(sl)people.push(mkPerson(g,sl,0))});
  }
  S.party={people,t0:S.time,nextChat:2};try{playlistJ(['ritmo','alieno'],true)}catch(e){}S.people=people;state.liraStays=true;
  partyBtn.textContent='🌙 Fine festa';toast('🎉 Sono arrivati '+people.length+' ospiti');
 }
 function mkPerson(g,s,alpha){return {id:g.id,g,look:lookFor(g),x:s.x,y:s.y,z:s.z,yaw:s.yaw,seat:s.seat||s.y,lvl:s.lvl,pose:s.pose,act:s.act,glass:s.glass||null,ph:Math.random()*20,alpha,fade:1,lookYaw:0,lookPitch:0}}
 function endParty(){
  if(!S||!S.party)return;
  if(S.modules){S.people=[];S.pfaces=[]}
  for(const p of S.people)if(p.id!=='lira')p.fade=-1;
  S.party=null;talkEl.classList.remove('on');partyBtn.textContent='🎉 Invita amici';toast('🌙 La festa è finita. Lira resta.');
 }
 const LIRA_SPOTS=[{pose:'armchair',x:2.5,y:ROOM.h,z:1.92,yaw:.25,seat:ROOM.h+.45,lvl:1,act:'jug',blanket:'lap'},{pose:'floor',x:-1.75,y:0,z:.15,yaw:-PI/2,seat:.1,lvl:0,act:'jug',blanket:'back'}];
 function openHostageTalk(person){
  const dossier=window.__hostageCaptains?.dossier(person.g.record);
  if(!dossier)return;
  person.talkUntil=S.time+999;
  S.hostageTalk=person;
  const finish=()=>{talkEl.classList.remove('on');person.talkUntil=0;S.hostageTalk=null};
  const paint=(text)=>{
   talkEl.replaceChildren();
   const title=document.createElement('b'),paragraph=document.createElement('p'),options=document.createElement('div');
   title.textContent=dossier.name+' · '+dossier.trade+'/100 mercanteggio';
   paragraph.textContent=text;options.className='opts';
   const tasks=[['Parlami di te',()=>paint(dossier.story)],['Parlami della tua razza',()=>paint(dossier.lore)]];
   if(dossier.hire)tasks.push([dossier.hire.label,()=>{if(dossier.hire.run())finish()}]);
   tasks.push(['Libera',()=>{if(dossier.release())finish()}],['Chiedi riscatto',()=>{if(dossier.ransom())finish()}],['A dopo',finish]);
   for(const [label,action] of tasks){
    const button=document.createElement('button');button.textContent=label;button.onclick=action;options.appendChild(button);
   }
   talkEl.append(title,paragraph,options);
   talkEl.classList.add('on');
  };
  paint(dossier.intro);
 }
 function hostageTerrain(sc,x,z,nx,nz){
  if(sc.modules)return moduleWalkable(sc.modules,x,z,nx,nz);
  if(nx<ROOM.x0+.24||nx>ROOM.x1-.24||nz<ROOM.z0+.24||nz>ROOM.z1-.24)return false;
  return !SOLID.some(([a,b,c,d])=>nx>a-.16&&nx<c+.16&&nz>b-.16&&nz<d+.16);
 }
 function hostageWalk(sc,p){
  const step=.3,queue=[[p.x,p.z]],via=[-1],seen=new Set(['0:0']);
  for(let i=0;i<queue.length&&queue.length<2100;i++){
   const [x,z]=queue[i];
   for(const [dx,dz] of DIRECTIONS){
    const nx=x+step*dx,nz=z+step*dz,key=Math.round((nx-p.x)/step)+':'+Math.round((nz-p.z)/step);
    if(seen.has(key)||!hostageTerrain(sc,x,z,nx,nz))continue;
    via.push(i);queue.push([nx,nz]);seen.add(key);
   }
  }
  const room=sc.modules?.roomAt(p.x,p.z);
  const candidates=queue.map(([x,z],i)=>({i,far:Math.hypot(x-p.x,z-p.z)>1.4,other:room&&sc.modules.roomAt(x,z)!==room})).filter(q=>q.far);
  const other=candidates.filter(q=>q.other),pool=other.length&&Math.random()<.57?other:candidates;
  if(!pool.length)return;
  const path=[];
  for(let i=pool[Math.floor(Math.random()*pool.length)].i;i>0;i=via[i])path.push(queue[i]);
  p.path=path.reverse();
 }
 function stepHostages(){
  const atHome=S.si+':'+S.pi===homeFortressKey();
  const records=atHome?(window.__hostageCaptains?.residents()||[]):[];
  const byId=new Map(records.map(p=>[p.id,p]));
  S.people=(S.people||[]).filter(p=>p.g.kind!=='hostage'||byId.has(p.g.record.id));
  if(S.hostageTalk&&(!byId.has(S.hostageTalk.g.record.id)||!talkEl.classList.contains('on'))){
   S.hostageTalk.talkUntil=0;talkEl.classList.remove('on');S.hostageTalk=null;
  }
  for(const [i,record] of records.entries()){
   let p=S.people.find(p=>p.g.kind==='hostage'&&p.g.record.id===record.id);
   if(!p){
    const points=[[1.35,-1.15],[-1.85,-1.65],[1.8,1.15],[-2.2,1.55],[0,2.1]];
    const [x,z]=[...points.slice(i),...points.slice(0,i)].find(([a,b])=>hostageTerrain(S,a,b,a,b))||points[i];
    const g={id:'hostage:'+record.id,kind:'hostage',record,name:record.name,role:record.role,seed:record.seed,species:record.species};
    p=mkPerson(g,{x,y:0,z,yaw:Math.PI,lvl:0,pose:'stand',act:'wait'},1);
    S.people.push(p);
   }
   if(!p.talkUntil&&!p.path?.length&&S.time>=(p.roamAt||0)){
    hostageWalk(S,p);p.roamAt=S.time+4+Math.random()*5;
   }
  }
 }
 function liraHome(){
  if(!S||S.party||!state.liraStays)return;
  let L=S.people&&S.people.find(p=>p.id==='lira');
  if(!L){const g={id:'lira',name:'Lira Venn',kind:'lira',role:'Pilota'};L=mkPerson(g,LIRA_SPOTS[0],0);S.people=(S.people||[]).concat(L);S.liraNext=S.time+70}
  if(L.fade===0&&S.time>(S.liraNext||0)){L.fade=-1;L.relocate=true}
 }
 function stepPeople(dt){
  if(!S)return;if(!S.modules)liraHome();
  if(!S.outside&&!S.pool&&!S.landscape)stepHostages();
  const ps=S.people||[];
  for(const p of ps){
   if(p.fade>0){p.alpha=Math.min(1,p.alpha+dt*.8);if(p.alpha>=1)p.fade=0}
   else if(p.fade<0){p.alpha=Math.max(0,p.alpha-dt*.9);if(p.alpha<=0){
    if(p.relocate){const k=(S.liraSpot=((S.liraSpot||0)+1)%LIRA_SPOTS.length),s=LIRA_SPOTS[k];Object.assign(p,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,seat:s.seat,lvl:s.lvl,pose:s.pose,act:s.act,blanket:s.blanket,glass:null,relocate:false,fade:1});S.liraNext=S.time+60+Math.random()*60}
    else p.gone=true}}
   if(p.id==='lira'&&!S.party&&!p.blanket){const s=LIRA_SPOTS[S.liraSpot||0];Object.assign(p,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,seat:s.seat,lvl:s.lvl,pose:s.pose,act:s.act,blanket:s.blanket,glass:null})}
   if(p.id==='lira'&&S.party&&p.blanket){p.blanket=null}
   // chi parla guarda il vicino; chi gioca guarda lo schermo; chi è alla finestra guarda fuori
   const tgt=ps.filter(q=>q!==p&&q.lvl===p.lvl&&Math.hypot(q.x-p.x,q.z-p.z)<2.2)[0];
   let ly=Math.sin(S.time*.3+p.ph)*.25;if(tgt&&(p.act==='talk'||p.act==='eat')){let a=Math.atan2(tgt.x-p.x,tgt.z-p.z)-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));ly=clamp(a,-1,1)}
   if(p.talkUntil){let a=Math.atan2(S.cam.x-p.x,S.cam.z-p.z)-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));ly=clamp(a,-1.2,1.2)}
   p.lookYaw+=(ly-p.lookYaw)*Math.min(1,dt*2.5);p.lookPitch=p.pose==='arcade'?-.05:p.act==='read'?-.45:p.act==='jug'?-.08:0;
  }
  for(const p of ps){p.baseExpr=p.act==='play'?'focus':p.act==='read'?'focus':p.act==='eat'?'chew':p.act==='jug'||p.act==='window'?'smile':'smile';p.blush=p.id==='lira'&&!!p.talkUntil;
   if(S.time>(p.exprT||0)+2&&Math.random()<dt*(p.act==='talk'?.25:p.act==='play'?.12:.06)){p.expr=p.act==='play'?(Math.random()<.5?'surprise':'laugh'):p.act==='window'&&S.weather.flash>.3?'surprise':'laugh';p.exprT=S.time+1.2+Math.random()}
   if(S.weather.flash>.5&&p.act==='window'){p.expr='surprise';p.exprT=S.time+.8}}
  for(const p of ps)stepWalkP(p,dt);
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if(a.lvl!==b.lvl)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=.62)continue;
   const ma=a.pose==='stand'&&!a.path?.length&&!(SG.pong&&SG.pong.p===a),mb=b.pose==='stand'&&!b.path?.length&&!(SG.pong&&SG.pong.p===b);if(!ma&&!mb)continue;
   const ux=d>.001?dx/d:Math.cos(i+j),uz=d>.001?dz/d:Math.sin(i+j),push=Math.min(.62-d,dt*1.6),ka=ma&&mb?.5:ma?1:0,kb=ma&&mb?.5:mb?1:0;
   a.x-=ux*push*ka;a.z-=uz*push*ka;b.x+=ux*push*kb;b.z+=uz*push*kb}
  try{stepStage(dt)}catch(e){}
  S.people=ps.filter(p=>!p.gone);
  // nuvolette
  if(S.party){S.party.nextChat-=dt;if(S.party.nextChat<=0){S.party.nextChat=2.5+Math.random()*3;const c=S.people.filter(p=>p.alpha>.9&&CHAT[p.act]);if(c.length){const p=c[Math.floor(Math.random()*c.length)];p.say=pickL(CHAT[p.act],Math.random()*99);p.sayUntil=S.time+3.6}}}
  // facce per il disegno
  const L=[];for(const p of S.people)if(p.alpha>.01)buildPerson(L,p,S.time);S.pfaces=L;
 }
 function drawPeopleFx(c,sc){
  const up=sc.cam.y>ROOM.h+.15;
  for(const p of sc.people||[]){
   if((p.lvl===1)!==up||p.alpha<.05||!p.head)continue;
   if(p.aura){const q=project(sc.cam,va(p.head,[0,-.4,0]));if(q){const r=F/q.z*.55,col=p.look.skin;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'rgba('+col.map(v=>v|0).join(',')+','+(.35*p.alpha*(.8+.2*Math.sin(sc.time*3+p.ph))).toFixed(2)+')');g.addColorStop(1,'rgba('+col.map(v=>v|0).join(',')+',0)');c.fillStyle=g;c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill();c.restore()}}
   if(p.steamAt){const q=project(sc.cam,p.steamAt);if(q){const s=F/q.z;for(let i=0;i<4;i++){const k=((sc.time*.3+i/4)%1);c.fillStyle='rgba(235,235,240,'+(.25*(1-k)*p.alpha).toFixed(2)+')';c.beginPath();c.arc(q.x+Math.sin(sc.time*1.4+i*2)*.02*s,q.y-k*.3*s,(.01+k*.025)*s,0,TAU);c.fill()}}}
   if(p.g.kind==='hostage'){
    const q=project(sc.cam,va(p.head,[0,.24,0]));
    if(q&&q.z<4&&(!sc.modules||sc.modules.roomAt(p.x,p.z)===sc.modules.roomAt(sc.cam.x,sc.cam.z))){
     c.font='8px monospace';c.textAlign='center';c.fillStyle='#ffdc9b';c.strokeStyle='#281e21';c.lineWidth=2;
     c.strokeText(p.g.name,q.x,q.y);c.fillText(p.g.name,q.x,q.y);
    }
   }
   if(p.say&&sc.time<p.sayUntil){const q=project(sc.cam,va(p.head,[0,.22,0]));if(!q||q.x<0||q.x>RW)continue;
    const fs=Math.max(6,Math.min(9,F/q.z*.09));c.font=fs+'px monospace';const tw=c.measureText(p.say).width+8,x=clamp(q.x-tw/2,2,RW-tw-2),y=q.y-fs*1.6;
    c.fillStyle='rgba(255,248,236,.9)';c.beginPath();c.roundRect?c.roundRect(x,y,tw,fs*1.5,4):c.rect(x,y,tw,fs*1.5);c.fill();c.fillStyle='#2a1d14';c.fillText(p.say,x+4,y+fs*1.1)}
  }
 }
 function hitPerson(px,py){let best=null,bd=1e9;for(const p of S.people||[]){if(!p.head||p.alpha<.5)continue;if((p.lvl===1)!==(S.cam.y>ROOM.h+.15))continue;
  for(const at of [p.head]){const q=project(S.cam,at);if(!q)continue;const d=Math.hypot(q.x-px,q.y-py),r=Math.max(7,F/q.z*.14);if(d<r&&d<bd){bd=d;best=p}}}return best}
 /* ───────── v6.1 · la libreria: cinquanta libri veri sul gioco, da leggere seduti ─────────
    I testi nascono dai dati della partita: specie, civiltà, galassie, cataloghi delle navi, manufatti,
    misteri, le due storie (solo se finite), cinque libri "complottisti" che dicono cose vere sul gioco… */
 const RD=(k)=>rand(k);
 const safe=(fn,fb)=>{try{const v=fn();return v==null?fb:v}catch(e){return fb}};
 const pickB=(a,k)=>a[Math.abs(k|0)%a.length];
 const LIB_TOTAL=110; // libri sugli scaffali (50 classici + racconti e lore generati)
 function buildBooks(){
  const B=[],sd=(S&&S.env.seed)||7;
  const add=(title,author,col,pages)=>{pages=pages.filter(Boolean);if(pages.length)B.push({title,author,col,pages})};
  const SP=safe(()=>species,[]),CIV=safe(()=>civs,[]),INV=safe(()=>inventedSpecies,[]),SYS=safe(()=>systems,[]),disc=safe(()=>state.discovered.length,0);
  const pct=v=>Math.round(v)+'/100';
  // illustrazioni tratte dal gioco: disegnate solo quando apri la pagina, nulla viene salvato
  const IMG=(cv,c,x,y,w,h)=>{if(typeof cv==='string'){const im=new Image();im.onload=()=>{c.imageSmoothingEnabled=false;c.drawImage(im,x,y,w,h)};im.src=cv}else if(cv&&cv.width)c.drawImage(cv,x,y,w,h)};
  const port=sp=>{try{return speciesPortrait(sp)}catch(e){return null}};
  const figPortraits=list=>(c,W,H)=>{const n=list.length,w=Math.min(H-10,W/n-10);list.forEach((sp,i)=>{const x=W/2+(i-(n-1)/2)*(w+10)-w/2;c.fillStyle='rgba(60,40,20,.12)';c.fillRect(x-3,2,w+6,w+6);c.imageSmoothingEnabled=false;IMG(port(sp),c,x,5,w,w)})};
  const figPlanets=(si,list)=>(c,W,H)=>{const n=list.length,r=Math.min(H/2-8,W/n/2-8);list.forEach((p,i)=>{try{paintPlanet(c,si,p,W/2+(i-(n-1)/2)*(r*2+14),H/2,r,0,-.6)}catch(e){}})};
  // 1 · atlante delle razze
  {const known=SP.slice(0,96).filter(Boolean);const pages=['Questo atlante raccoglie '+known.length+' specie censite nel braccio. Per ognuna: forma del corpo, ambiente, cultura e indole. I numeri sono misurati dagli osservatori della Repubblica, da 0 a 100.'];
   for(let i=0;i<known.length&&pages.length<14;i+=3)pages.push({fig:figPortraits(known.slice(i,i+3)),x:known.slice(i,i+3).map(x=>'• '+x.name+' — '+(x.body||'?')+', '+(x.habitat||'?')+', cultura '+(x.culture||'?')+'. Aggressività '+pct(x.aggression||0)+', commercio '+pct(x.trade||0)+', scienza '+pct(x.science||0)+'.').join('\n\n')});
   add('Atlante delle razze','Osservatorio della Repubblica',[120,40,40],pages)}
  // 2 · specie leggendarie (una per libro, con il loro segreto)
  for(const x of INV.slice(0,6))add((/^[AEIOU]/i.test(x.name)?'Gli ':'I ')+x.name,'Raccolta di testimonianze',[90,70,130],[{fig:figPortraits([SP[x.id]||x])},x.name+'. Corpo: '+x.body+'. Ambiente: '+x.habitat+'. Cultura: '+x.culture+'.',x.lore,'Le loro navi: '+(x.ships||'mai viste da vicino')+'. Le loro città: '+(x.architecture||'nessuno le ha mai descritte')+'.','Ciò che non dicono:\n\n'+(x.secret||'…')]);
  // 3 · le civiltà
  {const pages=['Le grandi civiltà del braccio, come appaiono oggi, giorno '+safe(()=>state.day,0)+'.'];for(const c of CIV.slice(0,10))pages.push(c.name+'\n\nStato: '+(c.state||'?')+'. Flotta: '+(c.fleetStrength|0)+'. Ricchezza: '+(c.wealth|0)+'. Aggressività '+pct(c.aggression||0)+', commercio '+pct(c.trade||0)+'.\n\n'+((c.history||[]).slice(0,4).join('\n')||'Nessun evento registrato di recente.'));
   add('Cronache delle civiltà','Archivio di Concordia',[40,80,130],pages)}
  // 4 · le origini della galassia
  add('Le origini del braccio','Anonimo, copia del VII secolo',[160,120,60],[
   'Prima delle rotte c’era il silenzio. Gli astronomi contano '+SYS.length+' stelle nel braccio; tu ne hai viste '+disc+'. Le altre aspettano.',
   'I più antichi registri parlano di sei popoli che si divisero il cielo: '+CIV.slice(0,6).map(c=>c.name).join(', ')+'. Nessuno di loro ricorda di essere stato il primo.',
   'La leggenda dice che le stelle nacquero da un canto. I Camminatori del Vuoto ne portano ancora i frammenti: «'+safe(()=>SONG[0].replace(/[«»]/g,''),'Eravamo un coro')+'»',
   'Ogni sistema ha un nome dato due volte: una dai suoi abitanti, una dai cartografi. Il tuo sistema attuale, '+safe(()=>current().name,'?')+', ha un terzo nome che nessuno pronuncia.',
   'Fine del frammento. Il resto del rotolo è bruciato.']);
  // 5 · le altre galassie
  add('Oltre il bordo: le altre galassie','Cartografo Cieco (attribuito)',[30,30,60],[
   'Il nostro braccio non è solo. Oltre il bordo c’è una galassia buia, che i viaggiatori chiamano la Foresta Nera: stelle che non brillano, popoli che trattengono il respiro.',
   'Chi vi entra si espone. Più a lungo resti, più le Sentinelle imparano il tuo nome. È un fatto misurabile: l’esposizione sale a ogni battaglia e scende col tempo e col silenzio.',
   'Si dice che le Arche degli Esuli vaghino tra le due galassie, cariche di chi è fuggito. Si dice anche che la Frontiera non sia un confine, ma una ferita che si richiude piano.',
   'Ascoltare il silenzio è un’arte: nella Foresta, un orecchio paziente riconosce il respiro di una razza nascosta. Una volta al giorno, non di più.']);
  // 6 · registro navale (navi davvero esistenti nel gioco)
  {const fam=safe(()=>catalogueFamilies,[]),pages=['Registro navale. Modelli in produzione, cinque per categoria, dal più piccolo al più potente.'];
   for(const f of fam)pages.push(f[0]+' (stile '+f[1]+')\n\n'+(f[4]||[]).map((n,i)=>(i+1)+'. '+n).join('\n'));
   const mine=safe(()=>state.ships,[]);if(mine.length)pages.push({h:120,fig:(c,W,H)=>{const m=mine.slice(0,3);m.forEach((sh,i)=>{try{paintModularShip(c,sh,W/2+(i-(m.length-1)/2)*W/3.2,H/2,-Math.PI/2,1.6,state.ships.indexOf(sh),0)}catch(e){}})},x:'La tua flotta oggi:\n\n'+mine.map(s=>'• '+s.name+' — '+(s.type!=null&&safe(()=>shipTypes[s.type].name,'')||'scafo')+(s.crew?' · '+s.crew.members.length+' persone':'')).join('\n')});
   add('Registro navale','Cantieri della Repubblica',[60,90,110],pages)}
  // 7 · manufatti
  {const R=safe(()=>relicTech,{}),pages=['Catalogo dei manufatti recuperati dai relitti e dalle rovine. Ognuno funziona davvero: lo sanno i ricettatori.'];
   for(const k in R)pages.push(R[k].name+'\n\nEffetto: '+R[k].effect+'.\nPrezzo di mercato: '+R[k].price+' crediti.');
   pages.push('Il più cercato resta il Cuore di Soglia. '+safe(()=>state.gate&&state.gate.artifact!=null?'Le voci dicono che giaccia a '+systems[state.gate.artifact].name+'.':'Nessuno sa dove giaccia.','Nessuno sa dove giaccia.'));
   add('Manufatti e reliquie','Gilda dei Recuperatori',[180,150,70],pages)}
  // 8 · misteri
  add('Misteri del braccio','Collettivo degli Insonni',[50,20,60],[
   {h:130,fig:(c,W,H)=>{try{c.fillStyle='#05030c';c.fillRect(0,0,W,H);paintYlem(c,W/2,H/2,H*.38,performance.now())}catch(e){}},x:'I. La Piega. Una creatura che dice di averti aspettato. Gli insonni giurano che conta quante volte qualcuno ricarica il mondo.'},
   'II. I Camminatori del Vuoto. Viaggiano da un sistema all’altro lasciando eco. Raccolte sette eco, il canto diventa intero. Ne hai sentite '+safe(()=>state.walker.echoes||0,0)+'.',
   'III. Le sagome nere. Una nave che passa davanti al disco di una stella diventa nera come l’inchiostro. Non è un guasto: è la luce.',
   'IV. Le nubi eterne. Dopo ogni battaglia resta una nube di rottami che gira intorno alla stella per sempre. Contale, e saprai quanto si è combattuto in un sistema.',
   'V. La goccia d’argento. Nessuno ne parla ad alta voce.']);
  // 9 · cinque libri "complottisti" (ma veri)
  add('Ti stanno contando','R. Vell, autopubblicato',[200,30,30],['Ve lo dico da anni: qualcuno tiene il conto delle vostre aggressioni. Ogni conquista pesa sei, ogni attacco a un mercante pesa due. Le difese non pesano niente.','E indovinate chi legge quel conto? Le colombe di luce. Più siete pacifici, più vi parlano e vi aiutano. Più siete violenti, più tacciono.','Ditemi che è una coincidenza.']);
  add('I mercati non mentono (ma voi sì)','Anonimo da Kesh',[30,140,80],['I prezzi non li decide il caso. Ogni pianeta produce qualcosa e ne vende di più: comprate dove nasce, vendete dove manca.','Ve lo vendono come «fortuna del mercante». È aritmetica. Le sei merci — '+safe(()=>goods.join(', '),'')+' — hanno valori di base fissi.','Chi controlla le rotte controlla il pane. Pensateci la prossima volta che vi fermate a una stazione.']);
  add('Le navi hanno memoria','Circolo dei Radioamatori',[90,110,40],['Aiutate una nave e la sua fazione vi vorrà più bene. Non solo lei: anche tutta la sua specie, un po’.','Ora la cosa è peggio: c’è un registro. I nomi dei capitani che aiutate vengono annotati'+(safe(()=>state.helpedPeople.length,0)?' (ce ne sono già '+state.helpedPeople.length+')':'')+'. Un giorno busseranno alla vostra porta. Con una bottiglia.','Io dico: è un complotto della gratitudine.']);
  add('Il buio vi guarda','L. Ombrafissa',[20,20,30],['Nella galassia buia ogni battaglia vi fa più visibili. Lo chiamano «esposizione». Esiste, è un numero, e sale.','Quando è alta, le Sentinelle pattugliano il sistema dove siete. Se non vi trovano, se ne vanno. La prossima volta, forse no.','Spegnete i motori. Ascoltate. Non fidatevi delle stelle che non brillano.']);
  add('Chi ricarica il mondo','Ex-impiegato del Registro',[120,100,160],['C’è chi salva e ricarica, salva e ricarica. Pensa di essere solo.','Non lo è. Un essere che si chiama Ylem tiene il conto dei caricamenti. Ve lo dirà in faccia, prima o poi, con il numero esatto.','Io l’ho sentito con le mie orecchie. Poi ho cambiato lavoro.']);
  // 10 · le due storie, solo se finite
  if(safe(()=>localStorage.getItem('pu_story1_done')==='1',false)){const E=window.__piegaExplain||{},pages=['La Piega di Solaria. Il diario di un pilota che cercava suo padre e trovò il tempo.'];for(const k in E)pages.push(k+'\n\n'+E[k]);add('La Piega di Solaria','Dal diario di bordo',[200,170,110],pages)}
  if(safe(()=>localStorage.getItem('pu_story2_done')==='1',false)&&typeof forestChapters!=='undefined'){const pages=['La Foresta Nera. Cronaca della pioggia d’argento e di ciò che venne dopo.'];for(const ch of forestChapters){const l=ch.intro&&ch.intro[0];pages.push((ch.act?ch.act+'\n':'')+ch.title+(l?'\n\n'+l.text:''))}add('La Foresta Nera','Cronache di Solaria',[30,60,40],pages)}
  // 11 · il canto dei Camminatori
  add('Il canto intero','Trascrizione delle eco',[230,230,240],[{h:150,fig:(c,W,H)=>{c.fillStyle='#070912';c.fillRect(0,0,W,H);try{window.drawWalkerFigure(c,W/2,H*.95,H*.6,performance.now()/1000,1,{cone:false})}catch(e){}},x:'Ciò che i Camminatori portano, eco dopo eco.'}].concat(safe(()=>SONG.map((l,i)=>(i+1)+'.\n\n'+l),[])));
  // 12 · questo pianeta
  {const p=S&&S.env;add('Guida al luogo: '+(p?p.name:'?'),'Ufficio dei luoghi remoti',[70,110,90],[S&&S.si!=null?{h:120,fig:figPlanets(S.si,[SYS[S.si]?.planets?.[S.pi]].filter(Boolean)),x:''}:null,p?'Pianeta '+p.planet+', sistema '+p.sys+'. La fortezza sorge in un luogo chiamato «'+p.name+'».':'',
   p&&p.seaStack?'La fortezza poggia su uno scoglio in mare aperto. Le onde la cercano a ogni burrasca; non l’hanno mai presa.':p&&p.cold?'Qui fa freddo quasi sempre. Il ghiaccio canta di notte, quando si assesta.':'Il vento qui ha un nome per ogni stagione.',
   'Gli animali del luogo hanno un verso che sembra venire dal cielo. Qualcuno li chiama «gli eterei». Ascoltali dalla terrazza, al crepuscolo.']);}
  // 13 · i diari dell'equipaggio
  for(const sh of safe(()=>state.ships,[]).slice(0,2))for(const m of (sh.crew?.members||[]).slice(0,3))add('Diario di '+m.name,m.role+' della '+sh.name,[60+RD(m.seed)*80|0,60,80],[{h:100,fig:(c,W,H)=>{try{const pc=crewPortrait(m);c.imageSmoothingEnabled=false;IMG(pc,c,W/2-45,5,90,90)}catch(e){}},x:''},
   'Giorno '+safe(()=>state.day,0)+'. Sono '+m.role.toLowerCase()+' sulla '+sh.name+'. '+(m.battles?'Ho visto '+m.battles+' battaglie. Le ricordo tutte.':'Non ho ancora visto una battaglia. Spero di non doverla mai raccontare.'),
   'Il comandante parla poco. Ma quando la nave trema, la sua voce è la prima che sento.','Abilità registrata: '+m.skill+'. Esperienza: '+(m.xp|0)+'. I numeri non dicono che a volte, di notte, canto.']);
  // 14 · i manuali dei cabinati
  for(const a of (typeof ARCADE!=='undefined'?ARCADE:[]))add('Manuale di '+a.name,'Neon Systems, 1984',a.mq,['INSERIRE GETTONE.','Usa la leva per muoverti, il pulsante rosso per agire.','Il record della fortezza è di qualcuno che non ha lasciato il nome. Tre lettere: L.V.']);
  // 15 · gli ultimi titoli, per arrivare a cinquanta
  const extra=[
   ['Micu, il gatto della fortezza','Anonimo',[130,132,140],['Si chiama Micu: grigio, col musetto bianco. Non si sa da dove venga. Dorme sul divano, guarda la tempesta, e ti fa le fusa se lo accarezzi.','Ha visto più tramonti di te, da questa finestra.']],
   ['Ricettario dei mondi','Cuoco di bordo',[200,120,60],['Stufato di Cercavena: si cuoce sul motore, sei ore.','Pane di cenere: farina, acqua, la pazienza di chi aspetta un salto.']],
   ['Poesie della burrasca','Lira V.',[40,90,110],['Il mare non sa che sei qui.\nIl mare non sa niente.\nIo sì.','Conta le stelle fino a sette,\npoi dormi.']],
   ['Manuale del motore a salto','Nodo-Sette (annotato)',[80,80,90],['Non saltare finché non sai dove vuoi tornare.','(Nota a margine, scritta storta: «L’ho spento io. Scusa.»)']],
   ['Carte stellari minori','Cartografi di Concordia',[50,70,120],SYS.slice(0,40).filter((s,i)=>i%4===0).map(s=>s.name+(s.planets?' — '+s.planets.length+' pianeti':''))],
   ['Il piccolo libro del silenzio','Anonimo',[230,225,210],['Ascolta.','Ancora.','Ecco.']],
   ['Trattato sulle nubi di rottami','Università di Kesh',[110,110,110],['Ogni scontro lascia una nube che segue l’orbita della sua stella. I pezzi più grandi sono i carichi delle stive, riconoscibili dalla forma.','Le reti traenti li richiamano nel portellone, come una calamita.']],
   ['Lettere mai spedite','Elia Solari',[150,130,100],['Figlio mio, se leggi questa lettera vuol dire che la navetta ti ha portato lontano.','Il medaglione non è un ricordo. È una mappa.']],
   ['Guida alle tempeste','Servizio meteo di Solaria',[70,80,100],['Una tempesta si annuncia con le raffiche, poi la pioggia sul vetro, poi il primo lampo.','Conta i secondi tra il lampo e il tuono: ogni tre secondi, un chilometro.']],
   ['Dizionario delle tessere','I Camminatori',[255,245,220],['Il linguaggio dei Camminatori è fatto di tessere: un inizio, un’osservazione, un consiglio, una chiusa.','Più sei in pace, più tessere ricevi.']],
   ['Atlante dei venti','Anonimo',[100,140,160],['Il vento qui supera spesso i cinquanta chilometri all’ora. Le vetrate sono state progettate per cantare, non per rompersi.']],
   ['Memorie di un contrabbandiere','Firmato «Il Notaio»',[60,40,30],['Ogni debito ha una firma. Alcune firme sono pieghe.']],
  ];
  for(const e of extra){if(B.length>=50)break;add(e[0],e[1],e[2],e[3])}
  // storie delle singole civiltà
  for(const c of CIV.slice(0,6)){if(B.length>=50)break;const sp=SP[c.speciesId];add('Storia di '+c.name,'Storici di '+c.name,toRGB(c.color||'#888',[120,120,120]),[
   c.name+(sp?', popolo di '+sp.name+' ('+(sp.body||'')+').':'.'),'Oggi vivono in '+(c.state||'pace').toLowerCase()+'. La loro flotta conta '+(c.fleetStrength|0)+' unità; la ricchezza è stimata in '+(c.wealth|0)+'.',
   'Indole: aggressività '+pct(c.aggression||0)+', commercio '+pct(c.trade||0)+', scienza '+pct(c.science||0)+', lealtà '+pct(c.loyalty||0)+'.','Ultimi fatti:\n\n'+((c.history||[]).slice(0,6).join('\n')||'Nessuno, e per loro è una buona notizia.')])}
  // il libro di ogni merce
  const GV=safe(()=>commodityValues,[]);safe(()=>goods,[]).forEach((g,i)=>{if(B.length>=50)return;add('Il libro dei '+g,'Gilda dei Mercanti',[[120,100,80],[90,140,70],[60,90,140],[200,120,40],[220,220,210],[140,160,190]][i%6],[g+'. Valore di base: '+(GV[i]||'?')+' crediti per unità.','Si compra dove si produce, si vende dove manca. Chi lo trasporta tra i sistemi giusti si arricchisce in fretta.','Proverbio di bordo: «Una stiva di '+g.toLowerCase()+' vuota pesa più di una piena.»'])});
  // guide ai sistemi che hai visitato
  for(const id of safe(()=>state.discovered.slice(-4),[])){if(B.length>=50)break;const sy=SYS[id];if(!sy)continue;add('Guida a '+sy.name,'Cartografi di Concordia',[50,70,120],[{h:110,fig:figPlanets(id,(sy.planets||[]).filter(p=>!p.gone).slice(0,3)),x:''},sy.name+'. '+(sy.planets?sy.planets.length+' pianeti':'')+'.',(sy.planets||[]).slice(0,8).map(p=>'• '+p.name+(p.population?' · '+p.population+' abitanti':' · disabitato')).join('\n')||'Nessun pianeta noto.'])}
  if(state.liraStays&&B.length<50)add('Taccuino di volo','Lira Venn',[30,72,86],['Qui le notti sono lunghe. Il caffè aiuta, la coperta di più.','Ho ricominciato a contare le stelle dal vetro. Arrivo sempre a sette.','(Ultima pagina, a matita) Grazie per avermi lasciata restare.']);
  for(const g of safe(()=>state.genBooks||[],[]))B.push({title:g.title,author:g.author,col:g.col,pages:g.pages,gen:1,g:'scoperte'});
  // v5.9b · scaffali pieni: i libri buttati spariscono e al loro posto arrivano libri nuovi dal generatore di racconti e lore
  const thrown=new Set(state.booksThrown||[]);
  const base=B.filter(b=>!b.gen&&!thrown.has(b.title)).slice(0,50);
  const lore=window.fortressLoreBooks?window.fortressLoreBooks(sd,LIB_TOTAL-base.length,[...thrown,...base.map(b=>b.title)]):[];
  let n=1;while(base.length+lore.length<LIB_TOTAL){const t='Taccuino senza titolo n. '+n;n++;if(thrown.has(t))continue;lore.push({title:t,author:'—',col:[120,110,100],pages:['Pagine bianche. Qualcuno, un giorno, le riempirà.']})}
  const out=base.concat(lore,B.filter(b=>b.gen&&!thrown.has(b.title)));for(const b of out){b.g=b.g||genreOf(b.title);b.m=b.m||motifOf(b.title)}return out;
 }

 /* ── generi, motivi grafici delle copertine e generatore di libri ── */
 function genreOf(t){t=t.toLowerCase();
  if(/razz|specie|storia di|civilt|popol|repubblica|equipaggio|diario di/.test(t))return 'popoli';
  if(/guida|carte|atlante|galass|stell|sistem|mappa/.test(t))return 'mappe';
  if(/manuale|trattato|motore|nav|flott|tempest|ricett/.test(t))return 'tecnica';
  if(/libro dei|merc|contrabband|gilda/.test(t))return 'commercio';
  if(/poesi|lettere|taccuino|memorie|silenzio|micu|lira/.test(t))return 'memorie';
  return 'misteri';}
 const GEN_NAME={popoli:'Popoli e storie',mappe:'Atlanti e mappe',tecnica:'Tecnica e manuali',commercio:'Commercio',memorie:'Memorie e poesie',misteri:'Misteri e cospirazioni',scoperte:'Scoperte della fortezza',creature:'Creature',avvenimenti:'Avvenimenti',regole:'Regole del gioco',leggi:'Leggi',racconti:'Racconti'};
 function motifOf(t){t=t.toLowerCase();
  if(/razz|specie|popol|equipaggio|diario di/.test(t))return 'eye';
  if(/stell|galass|carte|atlante|sistem|guida/.test(t))return 'stars';
  if(/nav|flott|motore|salto/.test(t))return 'ship';
  if(/tempest|nubi|vent|burrasca|mare/.test(t))return 'storm';
  if(/merc|libro dei|gilda|contrabband/.test(t))return 'coin';
  if(/cospir|segret|piega|mister|ombra|notaio|artefatt|ylem|camminat|tessere/.test(t))return 'eye3';
  if(/micu|gatto/.test(t))return 'cat';
  if(/poesi|lettere|taccuino|silenzio|memorie/.test(t))return 'quill';
  if(/manuale|cabinat|arcade/.test(t))return 'joy';
  if(/ricett/.test(t))return 'pot';
  if(/storia di|civilt|repubblica/.test(t))return 'crown';
  return 'orb';}
 function hashT(t){let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return Math.abs(h)}
 function drawMotif(c,m,cx,cy,r,gold,seed){
  c.save();c.strokeStyle=gold;c.fillStyle=gold;c.lineWidth=Math.max(1,r*.09);c.lineCap='round';c.lineJoin='round';
  const R=(i)=>((Math.sin(seed*12.9898+i*78.233)*43758.5453)%1+1)%1;
  if(m==='stars'){c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();for(let i=0;i<14;i++){const a=R(i)*TAU,d=R(i+40)*r*.9;c.beginPath();c.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*(.03+R(i+80)*.05),0,TAU);c.fill()}c.globalAlpha=.6;c.beginPath();for(let i=0;i<5;i++){const a=R(i)*TAU,d=R(i+40)*r*.9;c[i?'lineTo':'moveTo'](cx+Math.cos(a)*d,cy+Math.sin(a)*d)}c.stroke()}
  else if(m==='eye'||m==='eye3'){c.beginPath();c.moveTo(cx-r,cy);c.quadraticCurveTo(cx,cy-r*.9,cx+r,cy);c.quadraticCurveTo(cx,cy+r*.9,cx-r,cy);c.stroke();c.beginPath();c.arc(cx,cy,r*.32,0,TAU);c.fill();if(m==='eye3'){c.beginPath();c.moveTo(cx,cy-r*1.25);c.lineTo(cx+r*1.1,cy+r*.75);c.lineTo(cx-r*1.1,cy+r*.75);c.closePath();c.stroke();for(let i=0;i<8;i++){const a=i/8*TAU;c.beginPath();c.moveTo(cx+Math.cos(a)*r*1.35,cy+Math.sin(a)*r*1.35);c.lineTo(cx+Math.cos(a)*r*1.6,cy+Math.sin(a)*r*1.6);c.stroke()}}}
  else if(m==='ship'){c.beginPath();c.moveTo(cx,cy-r);c.lineTo(cx+r*.45,cy+r*.5);c.lineTo(cx,cy+r*.25);c.lineTo(cx-r*.45,cy+r*.5);c.closePath();c.fill();c.globalAlpha=.6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(cx+(i-1)*r*.2,cy+r*.45);c.lineTo(cx+(i-1)*r*.25,cy+r*(.8+i%2*.2));c.stroke()}}
  else if(m==='storm'){c.beginPath();c.arc(cx-r*.35,cy-r*.15,r*.4,PI,0);c.arc(cx+r*.2,cy-r*.3,r*.5,PI,0);c.lineTo(cx+r*.75,cy+r*.1);c.lineTo(cx-r*.8,cy+r*.1);c.closePath();c.stroke();c.beginPath();c.moveTo(cx,cy+r*.1);c.lineTo(cx-r*.2,cy+r*.55);c.lineTo(cx+r*.05,cy+r*.5);c.lineTo(cx-r*.15,cy+r*.95);c.stroke()}
  else if(m==='coin'){for(let i=0;i<3;i++){c.beginPath();c.ellipse(cx,cy+r*.5-i*r*.4,r*.7,r*.22,0,0,TAU);c.stroke()}c.font='bold '+(r*.6|0)+'px Georgia';c.textAlign='center';c.fillText('¤',cx,cy-r*.45)}
  else if(m==='cat'){c.beginPath();c.arc(cx,cy+r*.1,r*.6,0,TAU);c.stroke();c.beginPath();c.moveTo(cx-r*.5,cy-r*.2);c.lineTo(cx-r*.45,cy-r*.85);c.lineTo(cx-r*.1,cy-r*.45);c.moveTo(cx+r*.5,cy-r*.2);c.lineTo(cx+r*.45,cy-r*.85);c.lineTo(cx+r*.1,cy-r*.45);c.stroke();c.beginPath();c.arc(cx-r*.22,cy,r*.07,0,TAU);c.arc(cx+r*.22,cy,r*.07,0,TAU);c.fill()}
  else if(m==='quill'){c.beginPath();c.moveTo(cx-r*.6,cy+r*.9);c.quadraticCurveTo(cx+r*.2,cy,cx+r*.7,cy-r*.9);c.quadraticCurveTo(cx-r*.1,cy-r*.5,cx-r*.6,cy+r*.9);c.stroke();c.beginPath();c.moveTo(cx-r*.6,cy+r*.9);c.lineTo(cx+r*.4,cy-r*.5);c.stroke()}
  else if(m==='joy'){c.strokeRect(cx-r*.8,cy,r*1.6,r*.6);c.beginPath();c.moveTo(cx-r*.3,cy);c.lineTo(cx-r*.3,cy-r*.7);c.stroke();c.beginPath();c.arc(cx-r*.3,cy-r*.8,r*.18,0,TAU);c.fill();c.beginPath();c.arc(cx+r*.35,cy+r*.3,r*.13,0,TAU);c.fill()}
  else if(m==='pot'){c.beginPath();c.moveTo(cx-r*.7,cy-r*.1);c.lineTo(cx+r*.7,cy-r*.1);c.lineTo(cx+r*.55,cy+r*.7);c.lineTo(cx-r*.55,cy+r*.7);c.closePath();c.stroke();for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(cx+i*r*.3,cy-r*.3);c.quadraticCurveTo(cx+i*r*.3+r*.15,cy-r*.6,cx+i*r*.3,cy-r*.9);c.stroke()}}
  else if(m==='crown'){c.beginPath();c.moveTo(cx-r*.8,cy+r*.5);c.lineTo(cx-r*.8,cy-r*.4);c.lineTo(cx-r*.4,cy);c.lineTo(cx,cy-r*.7);c.lineTo(cx+r*.4,cy);c.lineTo(cx+r*.8,cy-r*.4);c.lineTo(cx+r*.8,cy+r*.5);c.closePath();c.stroke()}
  else{c.beginPath();c.arc(cx,cy,r*.75,0,TAU);c.stroke();c.beginPath();c.ellipse(cx,cy,r*1.1,r*.3,-.4,0,TAU);c.stroke();c.beginPath();c.arc(cx,cy,r*.2,0,TAU);c.fill()}
  c.restore();
 }
 function drawCover(c,W,H,b){
  const col=b.col,sd=hashT(b.title),g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,rgb(col.map(v=>Math.min(255,v*1.25))));g.addColorStop(1,rgb(dk(col,.45)));
  c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){const w=i%2?255:0;c.fillStyle='rgba('+w+','+w+','+w+','+(.03+((sd>>i%9)&3)*.01)+')';c.fillRect((i*73+sd)%W,(i*137+sd*3)%H,2,1)}
  const lum=col[0]*.3+col[1]*.59+col[2]*.11,gold=lum>170?'#4a3518':'#e8c470';
  c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(8,8,W-16,H-16);c.lineWidth=1;c.strokeRect(13,13,W-26,H-26);
  for(const [x,y] of [[13,13],[W-13,13],[13,H-13],[W-13,H-13]]){c.fillStyle=gold;c.beginPath();c.arc(x,y,3,0,TAU);c.fill()}
  const rg=c.createRadialGradient(W/2,H*.5,4,W/2,H*.5,H*.4);rg.addColorStop(0,'rgba(255,240,200,.18)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(0,0,W,H);
  drawMotif(c,b.m||motifOf(b.title),W/2,H*.55,Math.min(W,H)*.2,gold,sd%997);
  c.fillStyle=gold;c.textAlign='center';let fs=Math.min(20,W/11);c.font='bold '+fs+'px Georgia,serif';
  const words=b.title.split(' '),lines=[];let ln='';for(const w of words){if(c.measureText(ln+' '+w).width>W-40&&ln){lines.push(ln);ln=w}else ln=ln?ln+' '+w:w}lines.push(ln);
  lines.slice(0,3).forEach((l,i)=>c.fillText(l,W/2,30+fs+i*fs*1.15));
  c.font='italic '+(fs*.65)+'px Georgia,serif';c.fillText(b.author,W/2,H-24);
  if(b.gen){c.font='bold 9px monospace';c.fillText('✦ NUOVO ✦',W/2,H*.55+Math.min(W,H)*.34)}
 }
 const spineCache={};
 function spineURL(b,h){const k=b.title+'|'+h;if(spineCache[k])return spineCache[k];const cv=document.createElement('canvas');cv.width=26;cv.height=h;const c=cv.getContext('2d'),col=b.col,sd=hashT(b.title),st=sd%4;
  const g=c.createLinearGradient(0,0,26,0);g.addColorStop(0,rgb(dk(col,.55)));g.addColorStop(.35,rgb(col.map(v=>Math.min(255,v*1.2))));g.addColorStop(1,rgb(dk(col,.5)));c.fillStyle=g;c.fillRect(0,0,26,h);
  const lum=col[0]*.3+col[1]*.59+col[2]*.11,gold=lum>170?'#4a3518':'#e2bd68';c.fillStyle=gold;
  if(st===0){c.fillRect(0,6,26,2);c.fillRect(0,10,26,1);c.fillRect(0,h-10,26,1);c.fillRect(0,h-8,26,2)}
  else if(st===1){c.fillRect(0,4,26,5);c.fillRect(0,h-9,26,5);c.fillStyle=rgb(dk(col,.4));c.fillRect(0,5,26,3);c.fillRect(0,h-8,26,3)}
  else if(st===2){for(const y of [8,h-12])for(let x=2;x<26;x+=5){c.beginPath();c.arc(x,y,1.2,0,TAU);c.fill()}}
  else{c.fillRect(3,3,20,1);c.fillRect(3,h-4,20,1);c.fillRect(3,3,1,h-6);c.fillRect(22,3,1,h-6)}
  c.fillStyle=gold;drawMotif(c,b.m||motifOf(b.title),13,h-22,6,gold,sd%997);
  if(b.gen){c.fillStyle='#fff6c0';c.beginPath();c.arc(13,14,3,0,TAU);c.fill()}
  return spineCache[k]=cv.toDataURL();}
 function markRead(b){
  if(b&&b.secret)try{window.__bookSecret&&window.__bookSecret(b)}catch(e){}
  if(!b||b.letter||b.title.startsWith('Taccuino senza titolo'))return;const R=state.booksRead=state.booksRead||[];if(R.includes(b.title))return;R.push(b.title);if(R.length>140)R.splice(0,R.length-140);
  const g=b.g||genreOf(b.title),all=(BOOKS||buildBooks()).filter(x=>x.g===g&&!x.title.startsWith('Taccuino senza titolo'));
  const done=all.filter(x=>R.includes(x.title)).length;
  if(done<all.length){toast('📖 Letto: '+b.title+' · '+GEN_NAME[g]+' '+done+'/'+all.length);return}
  state.genDone=state.genDone||{};const k=g+':'+(state.genDone[g]||0);state.genDone[g]=(state.genDone[g]||0)+1;
  const nb=genBook(g,hashT(k+(state.day||0)));if(!nb)return;
  state.genBooks=state.genBooks||[];state.genBooks.push(nb);if(state.genBooks.length>12)state.genBooks.shift();
  setTimeout(()=>toast('✨ Hai finito «'+GEN_NAME[g]+'». Sullo scaffale è comparso un libro nuovo: «'+nb.title+'»'),600);
  try{Snd.page();setTimeout(()=>Snd.page(),180)}catch(_){}
 }
 window.fortressGenBook=g=>genBook(g||'misteri',Math.random()*1e6|0);
 function genBook(g,sd){
  const SP=safe(()=>species,[]),CIV=safe(()=>civs,[]),SYS=safe(()=>systems,[]),pick=(a,k)=>a.length?a[(sd+k*7919)%a.length]:null;
  const facts=[];
  const civ=CIV.filter(Boolean);if(civ.length){const agg=civ.slice().sort((a,b)=>(b.aggression||0)-(a.aggression||0))[0],tr=civ.slice().sort((a,b)=>(b.trade||0)-(a.trade||0))[0],rich=civ.slice().sort((a,b)=>(b.wealth||0)-(a.wealth||0))[0];
   facts.push({t:'Perché '+agg.name+' non firma mai la pace',m:'eye3',p:['Tra tutte le civiltà conosciute, '+agg.name+' ha l’indole più bellicosa: aggressività '+Math.round(agg.aggression||0)+' su 100.','Nessuno storico ha mai spiegato perché i loro trattati durano così poco. I registri mostrano solo che, quando la loro flotta cresce, i vicini smettono di commerciare.','C’è chi dice che la guerra, per loro, sia una forma di lutto.']});
   facts.push({t:'Il segreto della ricchezza di '+rich.name,m:'coin',p:[rich.name+' possiede la ricchezza maggiore del braccio: circa '+(rich.wealth|0)+' unità.','Eppure il loro talento commerciale vale solo '+Math.round(rich.trade||0)+' su 100. Da dove arriva tutto quel denaro?','I mercanti di '+tr.name+' hanno una risposta, ma la sussurrano soltanto.']});
   const hist=civ.flatMap(c=>(c.history||[]).slice(0,3).map(h=>c.name+': '+h));if(hist.length)facts.push({t:'Cronache che nessuno ha scritto',m:'quill',p:['Questi fatti sono accaduti davvero, in questa galassia, mentre tu viaggiavi.',hist.slice(0,6).join('\n\n'),'Nessuno ha mai chiesto perché. Ora lo chiedi tu.']})}
  const sy=SYS.filter(s=>s&&s.planets&&s.planets.length);if(sy.length){const big=sy.slice().sort((a,b)=>b.planets.length-a.planets.length)[0],gone=sy.filter(s=>s.planets.some(p=>p.gone));
   facts.push({t:'L’anomalia di '+big.name,m:'stars',p:[big.name+' conta '+big.planets.length+' pianeti: più di qualunque altra stella censita.','Le leggi della formazione planetaria non lo prevedono. I cartografi di Concordia hanno smesso di contarli due volte: ogni volta il numero tornava diverso.']});
   if(gone.length)facts.push({t:'I mondi che mancano',m:'orb',p:['In '+gone.length+' sistemi un pianeta segnato sulle carte non esiste più.',gone.slice(0,5).map(s=>'• '+s.name).join('\n'),'Le orbite vuote sono ancora lì. Qualcosa le percorre ancora.']})}
  facts.push({t:'Le nubi di rottami non si disperdono',m:'storm',p:['Dopo ogni battaglia i rottami restano in orbita attorno alla stella, invece di disperdersi nello spazio come dovrebbero.','Le casse più grandi tornano sempre, prima o poi, verso chi le cerca. Nessun manuale dice perché.']});
  facts.push({t:'Sette stelle dal vetro',m:'stars',p:['Chi guarda il cielo dalla fortezza ne conta sempre sette, anche nelle notti di tempesta, quando le nuvole coprono tutto.','Lira dice che è un’abitudine. Il registro meteorologico dice che quelle notti il cielo era chiuso.']});
  facts.push({t:'Dove dorme Micu',m:'cat',p:['Micu non è mai stato visto entrare nella fortezza. Né uscire.','Alle feste sale sempre sullo stesso cabinato, quello in mezzo, e guarda tutti. Ogni tanto scende a mangiare. Nessuno lo ha mai visto salire.']});
  facts.push({t:'I Camminatori contano i tuoi passi',m:'eye3',p:['I Camminatori parlano solo se li tocchi. Ma prima di parlare hanno già scelto le tessere.','Più sei in pace, più tessere ricevi. Nessuno ha mai detto chi tiene il conto.']});
  const sp=SP.filter(Boolean);if(sp.length){const a=pick(sp,3);facts.push({t:'Cosa sognano i '+a.name,m:'eye',p:[a.name+': '+(a.body||'corpo sconosciuto')+', abitano '+(a.habitat||'luoghi ignoti')+'.','Gli osservatori hanno notato che, nelle notti di tempesta, smettono di comunicare tutti insieme. Nello stesso istante, su pianeti diversi.']})}
  facts.push({t:'Il giorno '+(safe(()=>state.day,0))+' della fortezza',m:'storm',p:['Il mare ha colpito lo scoglio '+(1e4+sd%9e4)+' volte da quando sei arrivato. Qualcuno, nel faro, le ha contate tutte.']});
  const used=new Set((state.genBooks||[]).map(b=>b.title)),pool=facts.filter(f=>!used.has(f.t));if(!pool.length)return null;
  const f=pool[sd%pool.length],cols=[[40,30,70],[90,20,30],[20,60,60],[60,50,20],[30,40,80],[70,30,70]];
  return {title:f.t,author:['Archivio proibito della fortezza','Anonimo, trovato sotto la scala','L.V. (appunti)','Il Notaio','Osservatori di Solaria'][sd%5],col:cols[sd%cols.length],pages:f.p,m:f.m};
 }
 /* ── interfaccia: scaffale e libro aperto (occupa solo la parte bassa: sopra resta il fuoco o la finestra) ── */
 const lcss=document.createElement('style');lcss.textContent=`
#fzshelf,#fzbook{position:absolute;left:0;right:0;bottom:0;display:none;z-index:4}
#fzshelf.on,#fzbook.on{display:block}
#fzshelf{top:22%;background:linear-gradient(#2a1a10ee,#1a0f08f5);border-top:3px solid #6b4a2c;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 8px calc(140px + env(safe-area-inset-bottom));max-height:78dvh}
#fzshelf h3{margin:2px 6px 8px;color:#ffd9a8;font:bold 13px monospace}
#fzshelf .row{display:flex;flex-wrap:wrap;gap:3px;align-items:flex-end;border-bottom:6px solid #4a2f1b;padding:6px 4px 0;margin-bottom:10px}
#fzshelf .sp{all:unset;cursor:pointer;width:28px;height:108px;border-radius:2px 2px 0 0;writing-mode:vertical-rl;transform:rotate(180deg);font:10px Georgia,serif;color:#f6ead2;padding:4px 2px;box-sizing:border-box;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;box-shadow:inset -3px 0 0 rgba(0,0,0,.25),inset 2px 0 0 rgba(255,255,255,.12)}
#fzbook{height:58%;perspective:900px}
#fzbook .bk{position:absolute;left:3%;right:3%;top:0;bottom:4%;background:#3a2414;border-radius:6px;box-shadow:0 -8px 30px rgba(0,0,0,.55);transform:rotateX(14deg);transform-origin:50% 100%;padding:9px 10px 12px}
#fzbook .pages{position:absolute;inset:9px 10px 12px;display:flex;border-radius:3px;overflow:hidden;background:#efe3c8}
#fzbook .pg{flex:1;position:relative;padding:16px 14px 26px;color:#2b2018;font:14px/1.55 Georgia,'Times New Roman',serif;white-space:pre-wrap;overflow:hidden;background:linear-gradient(90deg,#efe3c8 0%,#f6ecd6 60%,#e6d6b6 100%)}
#fzbook .pg.l{background:linear-gradient(90deg,#e8d9bb 0%,#f6ecd6 40%,#efe3c8 92%,#d8c6a2 100%)}
#fzbook .pg.r{box-shadow:inset 14px 0 18px -10px rgba(60,40,20,.45)}
#fzbook .pg .n{position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:11px;color:#7a6650}
#fzbook .pg.cv{padding:6px;background:#2a1a10}#fzbook .pg.cv canvas.fig{height:calc(100% - 4px);width:auto;max-width:100%;margin:0 auto}#fzbook .pg.cv .n{display:none}
#fzbook canvas.fig{display:block;width:100%;height:auto;margin:0 0 8px;border-radius:2px}
#fzbook .pg .t{font:bold 15px Georgia,serif;margin-bottom:8px;color:#5a2a18}
#fzbook .edge{position:absolute;right:-2px;top:12px;bottom:14px;width:6px;background:repeating-linear-gradient(#f3e8d0 0 2px,#d9c8a6 2px 3px);border-radius:0 3px 3px 0}
#fzbook .turn{animation:fzturn .35s ease-in-out}@keyframes fzturn{0%{transform:rotateY(0)}50%{transform:rotateY(-18deg) scaleX(.94)}100%{transform:rotateY(0)}}
#fzbook .ctl{position:absolute;right:12px;top:-34px;display:flex;gap:6px}
#fortress.photo #fzshelf,#fortress.photo #fzbook{display:none!important}
#fortress.reading #fzjoy,#fortress.reading #fzhint{display:none}
#fzbook .endq{display:none;position:absolute;left:8%;right:8%;bottom:14%;z-index:3;background:rgba(26,16,8,.94);border:2px solid #b08a58;border-radius:10px;padding:12px;color:#ffe9cf;font:13px Georgia,serif;text-align:center;flex-wrap:wrap;gap:8px;justify-content:center;box-shadow:0 8px 30px rgba(0,0,0,.6)}
#fzbook .endq.on{display:flex}#fzbook .endq b,#fzbook .endq span{width:100%}`;document.head.appendChild(lcss);
 const shelfEl=document.createElement('div');shelfEl.id='fzshelf';root.appendChild(shelfEl);
 const bookEl=document.createElement('div');bookEl.id='fzbook';bookEl.innerHTML='<div class="ctl"><span style="color:#ffd9a8;font:11px monospace;align-self:center;text-shadow:0 1px 2px #000">↕ trascina per alzare o abbassare</span><button data-a="back">📚 Posa</button><button data-a="throw">🗑️ Butta</button><button data-a="close">✕ Chiudi</button></div><div class="bk"><div class="edge"></div><div class="pages"></div></div><div class="endq"><b>Hai finito il libro.</b><span>Che ne fai?</span><button data-a="back">📚 Posalo sullo scaffale</button><button data-a="throw">🗑️ Buttalo via</button><button data-a="keep">📖 Tienilo in mano</button></div>';root.appendChild(bookEl);
 let BOOKS=null,open=null;
 // v5.9c · il titolo sul dorso si adatta: una riga se ci sta, altrimenti due righe con il carattere più piccolo
 const spMeas=document.createElement('canvas').getContext('2d');
 let spFam=null;
 function fitSpine(el,t,avail){
  if(!spFam){const tb=document.createElement('button');tb.className='sp';shelfEl.appendChild(tb);spFam=getComputedStyle(tb).fontFamily||'monospace';tb.remove()}
  spMeas.font='10px '+spFam;const w10=spMeas.measureText(t).width;
  let fs=Math.min(11,10*avail/w10);
  if(fs>=7.5){el.style.fontSize=fs.toFixed(1)+'px';el.style.whiteSpace='nowrap';el.style.lineHeight='1.1';return}
  // due righe: spezza vicino a metà, su uno spazio
  const mid=t.length/2;let cut=-1,bd=1e9;for(let i=0;i<t.length;i++)if(t[i]===' '&&Math.abs(i-mid)<bd){bd=Math.abs(i-mid);cut=i}
  const a=cut>0?t.slice(0,cut):t,b2=cut>0?t.slice(cut+1):'';const wl=Math.max(spMeas.measureText(a).width,spMeas.measureText(b2).width);
  fs=Math.max(6,Math.min(10,10*avail/wl));el.style.fontSize=fs.toFixed(1)+'px';el.style.whiteSpace='pre';el.style.lineHeight='1.05';el.textContent=b2?a+'\n'+b2:a;
  if(10*avail/wl<6)el.style.textOverflow='ellipsis';
 }
 function openShelf(){
  BOOKS=buildBooks();const R2=state.booksRead||[];shelfEl.innerHTML='<h3>📚 '+(S?.modules?'Biblioteca':'Libreria sotto la scala')+' · '+BOOKS.length+' libri · letti '+BOOKS.filter(b=>R2.includes(b.title)).length+' <button style="float:right" data-a="x">✕</button></h3>';
  for(let r=0;r<BOOKS.length;r+=10){const row=document.createElement('div');row.className='row';
   BOOKS.slice(r,r+10).forEach((b,i)=>{const s=document.createElement('button');s.className='sp';const hh=96+((r+i)*37%28);s.textContent=b.title;s.style.background='url('+spineURL(b,hh)+')';s.style.height=hh+'px';s.style.paddingBottom='30px';fitSpine(s,b.title,hh-38);const lum=b.col[0]*.3+b.col[1]*.59+b.col[2]*.11;s.style.color=lum>170?'#2a1a0a':'#f6ead2';if(R2.includes(b.title))s.style.opacity='.8';s.onclick=e=>{e.stopPropagation();openBook(r+i)};row.appendChild(s)});shelfEl.appendChild(row)}
  shelfEl.querySelector('[data-a=x]').onclick=e=>{e.stopPropagation();shelfEl.classList.remove('on')};
  shelfEl.classList.add('on');
 }
 function paginate(b){const out=[{fig:(c,W,H)=>drawCover(c,W,H,b),h:400,cover:1,x:''}];for(const p0 of b.pages){const isO=p0&&typeof p0==='object',fig=isO?p0.fig:null;let rest=String(isO?p0.x||'':p0),lim=fig?330:520,first=true;while(rest.length>lim){let cut=rest.lastIndexOf(' ',lim);if(cut<150)cut=lim;out.push({x:rest.slice(0,cut),fig:first?fig:null,h:p0.h});first=false;lim=520;rest=rest.slice(cut+1)}out.push({x:rest,fig:first?fig:null,h:isO?p0.h:0})}return out}
 // il libro preso dallo scaffale resta con te: lo porti in giro per la casa e lo riapri quando vuoi
 let carried=null;
 const carryBtn=document.createElement('button');carryBtn.id='fzcarry';carryBtn.style.cssText='position:absolute;right:16px;bottom:100px;display:none;z-index:5;max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';root.appendChild(carryBtn);
 carryBtn.addEventListener('pointerdown',e=>e.stopPropagation());
 carryBtn.addEventListener('click',e=>{e.stopPropagation();if(carried)showBook(carried)});
 // v6.21 · a volte tra gli scogli dell'approdo c'è una bottiglia con una lettera scritta da te, da un'altra piega
 function bottle(){try{if(!S||!S.walk||!S.walk.arrived)return;if(state.bottleDay===state.day||Math.random()>.45)return;state.bottleDay=state.day;
  const b=window.__bottleLetter&&window.__bottleLetter();if(!b)return;b.g=b.g||'racconti';b.m=b.m||'quill';
  toast('🍾 Una bottiglia incastrata tra gli scogli');try{Snd.page()}catch(e){}
  setTimeout(()=>{if(!S)return;carried={b,pages:paginate(b),at:0,asked:1};showBook(carried)},1200)}catch(e){}}
 function openBook(i){shelfEl.classList.remove('on');const b=BOOKS[i];carried={b,pages:paginate(b),at:0};showBook(carried)}
 function showBook(cb){
  open=cb;root.classList.add('reading');carryBtn.style.display='none';
  bookEl.querySelector('.bk').style.background=rgb(dk(cb.b.col,.55));setTilt(0,false);renderBook(false);bookEl.classList.add('on');
 }
 function putBack(){carried=null;carryBtn.style.display='none';bookEl.querySelector('.endq').classList.remove('on');closeBook();toast('📚 Libro posato sullo scaffale');try{Snd.page()}catch(_){}}
 // butta via: il libro sparisce dalla libreria per sempre e al suo posto ne arriva uno nuovo dal generatore
 function throwAway(){
  if(!carried)return;const t=carried.b.title;const T=state.booksThrown=state.booksThrown||[];if(!T.includes(t))T.push(t);if(T.length>400)T.splice(0,T.length-400);
  if(state.genBooks)state.genBooks=state.genBooks.filter(b=>b.title!==t);
  carried=null;carryBtn.style.display='none';bookEl.querySelector('.endq').classList.remove('on');closeBook();BOOKS=buildBooks();
  toast('🗑️ «'+t+'» buttato via. Sullo scaffale ne è comparso un altro.');try{Snd.page()}catch(_){}
 }
 function renderBook(anim){
  const two=innerWidth>=620,P=open.pages,el=bookEl.querySelector('.pages');
  const cell=(k,cls)=>{const p=P[k];if(!p)return '<div class="pg '+cls+'"></div>';return '<div class="pg '+cls+(p.cover?' cv':'')+'">'+(p.t?'<div class="t">'+p.t+'</div>':'')+(p.fig?'<canvas class="fig" data-k="'+k+'" width="300" height="'+(p.h||110)+'"></canvas>':'')+(p.x||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')+'<div class="n">'+(k+1)+' / '+P.length+'</div></div>'};
  el.innerHTML=two?cell(open.at,'l')+cell(open.at+1,'r'):cell(open.at,'r');
  el.querySelectorAll('canvas.fig').forEach(cv=>{const p=P[+cv.dataset.k];try{const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);p.fig(c,cv.width,cv.height)}catch(e){}});
  const endq=bookEl.querySelector('.endq');endq.classList.remove('on');
  if(open.at+(two?2:1)>=P.length){markRead(open.b);if(!open.asked){open.asked=1;setTimeout(()=>{if(open&&open.at+(innerWidth>=620?2:1)>=open.pages.length)endq.classList.add('on')},900)}}
  if(anim){el.classList.remove('turn');void el.offsetWidth;el.classList.add('turn')}
 }
 let drag=null,tilt=0;
 const setTilt=(v,anim)=>{tilt=clamp(v,0,1);const bk=bookEl.querySelector('.bk');bk.style.transition=anim?'transform .35s ease-out':'none';bk.style.transform='translateY('+(tilt*68).toFixed(1)+'%) rotateX('+(14+tilt*52).toFixed(1)+'deg)'};
 bookEl.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.dataset&&e.target.dataset.a)return;drag={y:e.clientY,t:tilt,moved:false,id:e.pointerId};try{bookEl.setPointerCapture(e.pointerId)}catch(_){}});
 bookEl.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=e.clientY-drag.y;if(Math.abs(dy)>8)drag.moved=true;if(drag.moved)setTilt(drag.t+dy/(innerHeight*.45),false)});
 bookEl.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.moved){setTilt(tilt>.45?1:0,true);bookEl.dataset.moved='1';setTimeout(()=>delete bookEl.dataset.moved,50)}else if(tilt>.5){setTilt(0,true);bookEl.dataset.moved='1';setTimeout(()=>delete bookEl.dataset.moved,50)}});
 bookEl.addEventListener('click',e=>{e.stopPropagation();if(!open)return;if(e.target.dataset&&e.target.dataset.a==='close'){closeBook();return}if(e.target.dataset&&e.target.dataset.a==='back'){putBack();return}if(e.target.dataset&&e.target.dataset.a==='throw'){throwAway();return}if(e.target.dataset&&e.target.dataset.a==='keep'){bookEl.querySelector('.endq').classList.remove('on');closeBook();return}if(bookEl.dataset.moved||tilt>.5)return;
  const r=bookEl.getBoundingClientRect(),step=innerWidth>=620?2:1;
  if(e.clientX>r.left+r.width/2){if(open.at+step<open.pages.length){open.at+=step;renderBook(true);try{Snd.page()}catch(_){}}}
  else if(open.at>0){open.at=Math.max(0,open.at-step);renderBook(true);try{Snd.page()}catch(_){}}});
 shelfEl.addEventListener('pointerdown',e=>e.stopPropagation());
 function closeBook(){bookEl.classList.remove('on');root.classList.remove('reading');open=null;if(carried){carryBtn.textContent='📖 '+carried.b.title;carryBtn.style.display='block'}}
 function drawHeldBook(c){
  const b=carried.b,bob=Math.sin((S.bob||0))*2,w=RW*.2,h=RW*.27,x=RW*.72,y=RH*.8+bob;
  c.save();c.translate(x,y);c.rotate(-.22);
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-w/2+4,-h/2+5,w,h);
  c.fillStyle='#efe3c8';c.fillRect(-w/2+3,-h/2+3,w,h);                       // pagine sul taglio
  c.fillStyle=rgb(b.col);c.fillRect(-w/2,-h/2,w,h);                           // copertina
  if(!b.coverCv){b.coverCv=document.createElement('canvas');b.coverCv.width=150;b.coverCv.height=200;drawCover(b.coverCv.getContext('2d'),150,200,b)}c.drawImage(b.coverCv,-w/2,-h/2,w,h);
  c.fillStyle=rgb(dk(b.col,.7));c.fillRect(-w/2,-h/2,w*.1,h);                 // dorso
  c.strokeStyle='rgba(255,230,170,.7)';c.lineWidth=1;c.strokeRect(-w/2+w*.18,-h/2+h*.12,w*.7,h*.3);
  c.fillStyle='rgba(255,236,200,.9)';c.font=Math.max(5,w*.09)+'px Georgia';c.textAlign='center';
  const words=b.title.split(' '),lines=[];let ln='';for(const wd of words){const t=ln?ln+' '+wd:wd;if(c.measureText(t).width>w*.66&&ln){lines.push(ln);ln=wd}else ln=t}if(ln)lines.push(ln);
  lines.slice(0,3).forEach((l,i)=>c.fillText(l,w*.08,-h/2+h*.2+i*w*.11));
  c.restore();
 }
 function hitBigLib(px,py){if(!S||S.outside||S.pool)return false;
  for(const L of [S.cam.y<WG.BF?S.bigLib:null,S.cam.y>WG.BF-.2?S.bedLib:null]){if(!L)continue;
   for(let z=L.z0+.2;z<L.z1;z+=.4)for(let y=(L.y0||0)+.3;y<L.top;y+=.42){const q=project(S.cam,[L.x,y,z]);if(q&&q.z<7&&Math.hypot(q.x-px,q.y-py)<Math.max(10,F/q.z*.2))return true}}return false}
 function hitLibrary(px,py){
  if(!S||S.outside||S.cam.y>ROOM.h+.15)return false;
  for(const [x0,x1,top] of LIB)for(let x=x0+.1;x<x1;x+=.2)for(let y=.15;y<top;y+=.25){const q=project(S.cam,[x,y,ROOM.z0+.36]);if(q&&q.z<4&&Math.hypot(q.x-px,q.y-py)<Math.max(12,F/q.z*.14))return true}
  return false;
 }
 /* ── sedersi: sedie, divani, poltrone ── */
 function seats(){
  const U=ROOM.h,L=[{x:-.7,z:-.35,seat:.42,yaw:0,lvl:0},{x:.5,z:-.35,seat:.42,yaw:0,lvl:0},{x:-1.45,z:.9,seat:.44,yaw:-PI/2,lvl:0,name:'poltrona davanti al fuoco'}];
  for(const ch of S.chairs||[])L.push({x:ch[0],z:ch[1],seat:.49,yaw:ch[2]==='n'?0:ch[2]==='s'?PI:ch[2]==='e'?PI/2:-PI/2,lvl:1});
  for(const x of [2.25,2.7])L.push({x,z:-1.05,seat:.42,yaw:0,lvl:1});
  L.push({x:2.5,z:1.92,seat:.45,yaw:.25,lvl:1,name:'poltroncina'});
  return L.filter(s=>!(S.people||[]).some(p=>p.alpha>.3&&p.lvl===s.lvl&&Math.hypot(p.x-s.x,p.z-s.z)<.3));
 }
 function hitSeat(px,py){
  const lv=S.cam.y>ROOM.h+.15?1:0;let best=null,bd=1e9;
  for(const s of seats()){if(s.lvl!==lv)continue;const q=project(S.cam,[s.x,s.lvl*ROOM.h+s.seat,s.z]);if(!q||q.z>3.2)continue;const d=Math.hypot(q.x-px,q.y-py);if(d<Math.max(16,F/q.z*.3)&&d<bd){bd=d;best=s}}return best}
 const standBtn=document.createElement('button');standBtn.id='fzstand';standBtn.textContent='🧍 Alzati';standBtn.style.cssText='position:absolute;left:18px;bottom:40px;display:none;z-index:5';root.appendChild(standBtn);
 function sitOn(s){S.sit=s;S.level=s.lvl;S.onSt=false;Object.assign(S.cam,{x:s.x,z:s.z,yaw:s.yaw,pitch:-.05});standBtn.style.display='block';joyEl.style.display='none'}
 function standUp(){if(!S||!S.sit)return;const s=S.sit;S.sit=null;S.cam.x=clamp(s.x+Math.sin(s.yaw)*.6,ROOM.x0+.35,ROOM.x1-.35);S.cam.z=clamp(s.z+Math.cos(s.yaw)*.6,ROOM.z0+.35,ROOM.z1-.35);standBtn.style.display='none';joyEl.style.display=''}
 standBtn.addEventListener('click',e=>{e.stopPropagation();standUp()});
 /* ── trofei: teste degli animali del pianeta, sulla parete ── */
 function trophyNames(e){const pre=e.seaStack||e.coast?['Sauro di scogliera','Foca dalle corna','Drago di schiuma']:e.cold?['Cervo di brina','Lupo bianco','Muflone dei ghiacci']:e.desert?['Muflone delle dune','Iena di sale','Orice di vetro']:e.lava?['Toro di cenere','Lucertola di brace','Corvo di lava']:e.forest?['Alce cremisi','Cinghiale di muschio','Lince dei rami']:['Cervo del vento','Bisonte delle piane','Volpe d’ombra'];return pre}
 function buildTrophies(sc){
  const e=sc.env,U=ROOM.h,z=ROOM.z0,names=trophyNames(e),fur=e.cold?[226,222,214]:e.desert?[196,160,112]:e.lava?[70,40,36]:e.seaStack||e.coast?[96,118,130]:e.forest?[110,70,44]:[130,100,70];
  const horn=e.lava?[40,20,18]:[232,220,196],wood=sc.P.frame;sc.trophies=[];
  [[1.55,U+1.7],[2.55,U+1.7],[-1.3,U+1.75]].forEach(([x,y],k)=>{
   const n0=sc.faces.length,col=dk(fur,.9+k*.08);
   box(sc,x-.26,y-.32,z,x+.26,y+.32,z+.05,[wood,wood,dk(wood,.8),wood,dk(wood,.9),dk(wood,.9)],'solid','tnsew');   // targa
   box(sc,x-.13,y-.16,z+.05,x+.13,y+.14,z+.3,[col,dk(col,.7),dk(col,.95),col,dk(col,.85),dk(col,.85)],'solid','tnsew'); // collo e cranio
   box(sc,x-.08,y-.2,z+.28,x+.08,y-.04,z+.52,[col,dk(col,.7),dk(col,.9),col,dk(col,.85),dk(col,.85)],'solid','tnsew');  // muso
   box(sc,x-.035,y-.1,z+.52,x+.035,y-.05,z+.535,[24,20,20],'solid','n');                                                   // naso
   for(const s of [-1,1]){box(sc,x+s*.1,y+.02,z+.27,x+s*.13,y+.05,z+.285,[20,18,16],'solid','n');                         // occhi
    if(k!==1){box(sc,x+s*.1,y+.12,z+.12,x+s*.14,y+.34,z+.16,horn,'solid','tnsew');box(sc,x+s*.12,y+.3,z+.12,x+s*.3,y+.34,z+.16,horn,'solid','tnsew');box(sc,x+s*.26,y+.34,z+.12,x+s*.3,y+.5,z+.16,horn,'solid','tnsew')}
    else box(sc,x+s*.13,y+.08,z+.14,x+s*.22,y+.22,z+.18,dk(col,.8),'solid','tnsew')}                                      // orecchie
   for(let i=n0;i<sc.faces.length;i++)sc.faces[i].lvl=1;
   sc.trophies.push({x,y,z:z+.3,name:names[k]});
  });
 }

 /* poltrona da lettura davanti al fuoco (piano terra), rivolta al camino */
 function buildReadingChair(sc){const c1=[[120,70,52],[96,54,40]],x=-1.45,z=.9;
  box(sc,x-.35,0,z-.35,x+.35,.44,z+.35,c1,'solid','tnsew');box(sc,x+.2,.44,z-.35,x+.38,1.0,z+.35,c1,'solid','tnsew');
  box(sc,x-.35,0,z-.42,x+.35,.62,z-.32,c1,'solid','tnsew');box(sc,x-.35,0,z+.32,x+.35,.62,z+.42,c1,'solid','tnsew');
  box(sc,x-.25,.44,z-.28,x+.15,.5,z+.28,[[200,150,110],[170,120,90]],'solid','tnsew');}

 /* ───────── v6.2 · jukebox anni '90 (piano terra, parete ovest) ─────────
    Toccato da lontano: suona «Musica del gioco alieno · Ritmo» e poi «Musica del gioco alieno».
    Da vicino: plancia di selezione con tutte le musiche del gioco e il disco che esce dalla pila e va sul piatto.
    Alla festa si accende da solo e ripete in loop le due canzoni. */
 const JUKE_A=null;
 const SYN_NAMES={map:'Mappa stellare',solaria:'Solaria',meraviglia:'Meraviglia',mistero:'Mistero',lutto:'Lutto',tensione:'Tensione',orbit:'Battaglia in orbita',ground:'Battaglia a terra'};
 const JT=[{id:'ritmo',name:'Musica del gioco alieno · Ritmo',col:'#ff4fa8',rec:()=>{try{return gameMusicExtra[0]}catch(e){return null}}},{id:'alieno',name:'Musica del gioco alieno',col:'#4fe3ff',rec:()=>safeG(2)},
  {id:'m1',name:'Brano della mappa I',col:'#ffd54f',rec:()=>safeG(0)},{id:'m2',name:'Brano della mappa II',col:'#9dff6a',rec:()=>safeG(1)}]
  .concat(Object.keys(SYN_NAMES).map((k,i)=>{const cut=window.MOOD_CUTS&&window.MOOD_CUTS[k];return {id:'s_'+k,name:SYN_NAMES[k]+(cut?'':' (sintetizzata)'),col:['#c38bff','#ff9e4f','#6affc3','#ff6a6a','#8fb4ff','#ffef6a','#ff7ad1','#7affef'][i],syn:cut?null:k,seg:cut||null}}));
 function segB64(src){try{return src[0]==='x'?gameMusicExtra[+src.slice(1)]:gameMusicData[+src.slice(1)]}catch(e){return null}}
 function safeG(i){try{return gameMusicData[i]||null}catch(e){return null}}
 const J={cur:-1,list:null,loop:false,els:{},nodes:{},seq:null,bus:null,lp:null,muted:false};
 window.addEventListener('audiomix',()=>{try{const mv=typeof audioMix==='function'?audioMix().music:1;if(J.bus)J.bus.gain.setTargetAtTime(.9*mv,J.bus.context.currentTime,.1);for(const k in J.els){const e=J.els[k];if(e&&!J.nodes[k])e.volume=.7*mv}}catch(e){}});
 function jBus(){const ctx=Snd.ctxRef(),inb=Snd.inBusRef();if(!ctx||!inb)return null;
  if(!J.bus||J.bus.context!==ctx||J.inb!==inb){J.inb=inb;J.bus=ctx.createGain();J.bus.gain.value=.9*(typeof audioMix==='function'?audioMix().music:1);J.lp=ctx.createBiquadFilter();J.lp.type='lowpass';J.lp.frequency.value=16000;J.bus.connect(J.lp);J.lp.connect(inb);
   for(const k in J.nodes){try{J.nodes[k].disconnect();J.nodes[k].connect(J.bus)}catch(e){}}}return J.bus}
 function muteGame(on){window.__musicSuspended=!!on;try{if(typeof music!=='undefined'&&music&&music.master){if(on){music.master.gain.setTargetAtTime(0,music.ctx.currentTime,.4);if(typeof stopGameTracks==='function')stopGameTracks(false)}else if(typeof syncMusicVolume==='function')syncMusicVolume()}}catch(e){}J.muted=on}
 function stopJ(keepList){
  for(const k in J.els){const el=J.els[k];try{el.pause()}catch(e){}}
  if(J.seq){clearInterval(J.seq.timer);J.seq=null}
  J.cur=-1;if(!keepList){J.list=null;J.loop=false;if(!S)muteGame(false)}refreshJ();
 }
 function jukeOmen(i){if(!S||S.modules)return;const n=JT.length,sd=(S.env.seed|0)>>>0,wh=sd%n,g0=(sd*7+5)%n,gi=g0===wh?(wh+5)%n:g0,now=performance.now();S.omen=S.omen||{};
  if(i===wh&&!S.env.gas&&now>(S.omen.w||0)){S.omen.w=now+90000;setTimeout(()=>{try{if(S&&J.cur===i)Snd.call()}catch(e){}},5000+Math.random()*4000)}
  if(i===gi&&!S.env.seaStack&&!S.env.gas&&now>(S.omen.g||0)){S.omen.g=now+150000;setTimeout(()=>{try{if(S&&J.cur===i&&!S.giant)S.giantNext=S.time}catch(e){}},14000+Math.random()*8000)}}
 function playJ(i){
  Snd.start();const bus=jBus(),t=JT[i];if(!t)return;stopJ(true);J.cur=i;muteGame(true);try{jukeOmen(i)}catch(e){}
  if(t.rec||t.seg){const b64=t.seg?segB64(t.seg.src):t.rec();if(!b64){nextJ();return}
   let el=J.els[t.id];if(!el){el=new Audio('data:audio/ogg;base64,'+b64);el.preload='auto';J.els[t.id]=el;
    try{if(bus){const src=Snd.ctxRef().createMediaElementSource(el);src.connect(bus);J.nodes[t.id]=src}}catch(e){}
    el.addEventListener('ended',()=>{if(J.cur===i)nextJ()});
    if(t.seg)el.addEventListener('timeupdate',()=>{if(J.cur===i&&el.currentTime>=t.seg.to){if(J.list)nextJ();else el.currentTime=t.seg.from}})}
   el.currentTime=t.seg?t.seg.from:0;el.volume=J.nodes[t.id]?1:.7*(typeof audioMix==='function'?audioMix().music:1);const p=el.play();if(p&&p.catch)p.catch(()=>{});
  }else if(t.syn&&bus){ // le musiche sintetizzate del gioco, suonate dal jukebox
   const ctx=Snd.ctxRef(),score=(typeof soundtrack!=='undefined'&&soundtrack[t.syn])||null;if(!score){nextJ();return}
   const calm=!['orbit','ground','tensione'].includes(t.syn),seq={next:ctx.currentTime+.1,beat:0,start:ctx.currentTime};
   const tone=(note,when,dur,vol,wave='sine',drop=0)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;const hz=440*Math.pow(2,(note-69)/12);o.frequency.value=hz;if(drop)o.frequency.exponentialRampToValueAtTime(hz*drop,when+dur*.42);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(vol*2.2,when+Math.min(.035,dur*.2));g.gain.exponentialRampToValueAtTime(.0001,when+dur);o.connect(g);g.connect(bus);o.start(when);o.stop(when+dur+.01)};
   seq.timer=setInterval(()=>{const now=ctx.currentTime;if(J.list&&now-seq.start>90){nextJ();return}
    while(seq.next<now+.25){const k=seq.beat++%score.notes.length,tt=seq.next,n=score.notes[k],bass=score.bass[Math.floor(k/8)];
     if(n)tone(n,tt,calm?Math.max(.85,score.step*1.6):.23,calm?.1:.09,score.wave);
     if(k%8===0){tone(bass,tt,calm?3.6:1.15,.115,'triangle');tone(bass+19,tt,calm?2.9:1.05,.032)}
     if(!calm&&(k%4===0||t.syn==='ground'&&k%8===6))tone(t.syn==='ground'?35:39,tt,.22,.14,'sine',.45);
     seq.next+=score.step}},75);
   J.seq=seq;
  }
  if(juke.anim==null||juke.anim.i!==i)juke.anim={i,t0:performance.now()};
  refreshJ();
 }
 function nextJ(){if(!J.list){stopJ();return}const pos=J.list.indexOf(J.cur),n=pos+1;if(n<J.list.length)playJ(J.list[n]);else if(J.loop)playJ(J.list[0]);else stopJ()}
 function playlistJ(ids,loop){J.list=ids.map(id=>JT.findIndex(t=>t.id===id)).filter(i=>i>=0);J.loop=!!loop;playJ(J.list[0])}
 // il suono arriva dal jukebox: ovattato da fuori, più basso al piano di sopra
 function stepJ(){if(!J.bus||!S)return;const ctx=Snd.ctxRef();if(!ctx)return;const d=Math.hypot(S.cam.x+2.44,S.cam.z+1.05)+(S.cam.y>ROOM.h+.15?0:2.5);
  J.lp.frequency.setTargetAtTime(S.outside?700:16000,ctx.currentTime,.3);J.bus.gain.setTargetAtTime((S.outside?.55:1)*Math.max(.35,1/(1+d*.12)),ctx.currentTime,.3)}
 /* ── geometria: mobile anni '90 con arco, tubi al neon, vetro, griglia dell'altoparlante ── */
 function buildJukebox(sc){
  const X=ROOM.x0,U=ROOM.h,za=-1.46,zb=-.64,zc=(za+zb)/2,n0=sc.faces.length,ch=[[196,198,206],[150,152,160]],wd=[[120,26,40],[90,18,30]];
  box(sc,X,U,za,X+.62,U+.12,zb,ch,'solid','tnsew');
  box(sc,X,U+.12,za+.04,X+.56,U+1.26,zb-.04,[wd[0],wd[1],dk(wd[0],.85),dk(wd[0],.85),wd[0],wd[0]],'solid','tnsew');
  quad(sc,[[X+.561,U+.2,zb-.12],[X+.561,U+.2,za+.12],[X+.561,U+.76,za+.12],[X+.561,U+.76,zb-.12]],[34,18,22],'solid',{bias:.04});
  for(let y=.25;y<.74;y+=.07)box(sc,X+.562,U+y,za+.13,X+.575,U+y+.018,zb-.13,[170,172,180],'solid','tn');
  quad(sc,[[X+.562,U+.8,zb-.1],[X+.562,U+.8,za+.1],[X+.562,U+1.0,za+.1],[X+.562,U+1.0,zb-.1]],[255,226,170],'jpanel',{bias:.05});
  quad(sc,[[X+.5,U+1.04,zb-.1],[X+.5,U+1.04,za+.1],[X+.5,U+1.48,za+.1],[X+.5,U+1.48,zb-.1]],[20,24,50],'jglass',{bias:.05});
  box(sc,X,U+1.26,za+.06,X+.5,U+1.5,zb-.06,[wd[0],wd[1],dk(wd[0],.85),dk(wd[0],.85),wd[1],wd[0]],'solid','tnsw');
  box(sc,X,U+1.5,za+.16,X+.5,U+1.64,zb-.16,[wd[0],wd[1],dk(wd[0],.8),dk(wd[0],.8),wd[0],wd[0]],'solid','tnsew');
  box(sc,X,U+1.64,za+.3,X+.48,U+1.72,zb-.3,[ch[0],ch[1],ch[1],ch[1],ch[0],ch[0]],'solid','tnsew');
  // tubi al neon: colori che scorrono
  for(const [z,h] of [[za+.02,0],[zb-.06,180]])box(sc,X+.56,U+.14,z,X+.6,U+1.26,z+.04,[255,80,160],'neon','tnsew'),sc.faces.slice(-5).forEach(f=>f.hue=h);
  box(sc,X+.5,U+1.48,za+.12,X+.54,U+1.52,zb-.12,[80,220,255],'neon','tnsew');sc.faces.slice(-5).forEach(f=>f.hue=90);
  box(sc,X+.5,U+1.62,za+.2,X+.53,U+1.66,zb-.2,[80,220,255],'neon','tnsew');sc.faces.slice(-5).forEach(f=>f.hue=270);
  sc.jukeAt=[X+.56,U+.9,zc];for(let k=n0;k<sc.faces.length;k++)sc.faces[k].lvl=1;
 }
 function drawJukeFace(c,sc,f,pts){
  const on=J.cur>=0,t=sc.time;
  if(f.kind==='neon'){const h=((f.hue||0)+t*(on?60:15))%360;c.fillStyle='hsl('+h+',100%,'+(on?66:46)+'%)';c.fill();return}
  if(f.kind==='jpanel'){c.fillStyle=on?'rgb(255,232,182)':'rgb(190,160,120)';c.fill();return}
  // vetro: dietro si vede il disco che gira
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),X0=Math.min(...xs),Y0=Math.min(...ys),W=Math.max(...xs)-X0,H=Math.max(...ys)-Y0;
  c.save();c.clip();const g=c.createLinearGradient(0,Y0,0,Y0+H);g.addColorStop(0,'#1a1440');g.addColorStop(1,'#3a1030');c.fillStyle=g;c.fillRect(X0,Y0,W,H);
  const cx=X0+W/2,cy=Y0+H*.62,r=Math.min(W*.32,H*.45),a=on?t*3.4:0;
  c.fillStyle='#0c0c10';c.beginPath();c.ellipse(cx,cy,r,r*.42,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,255,255,.12)';for(let k=.4;k<1;k+=.15){c.beginPath();c.ellipse(cx,cy,r*k,r*.42*k,0,0,TAU);c.stroke()}
  c.fillStyle=on?JT[J.cur].col:'#555';c.beginPath();c.ellipse(cx,cy,r*.3,r*.13,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(cx+Math.cos(a)*r*.2,cy+Math.sin(a)*r*.08);c.lineTo(cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.38);c.stroke();
  c.fillStyle='rgba(255,255,255,.08)';c.fillRect(X0+W*.1,Y0,W*.12,H);c.restore();
 }
 /* ── plancia di selezione ── */
 const jcss=document.createElement('style');jcss.textContent=`
#fzjuke{position:absolute;left:4%;right:4%;bottom:3%;top:16%;display:none;z-index:6;border-radius:120px 120px 14px 14px;padding:14px 12px 12px;
 background:linear-gradient(180deg,#5a0f22,#2a0712 60%,#16040a);border:4px solid #c9ccd6;box-shadow:0 0 0 3px #ff4fa8,0 0 22px #ff4fa8aa,inset 0 0 30px #000;color:#ffeef8;font:12px monospace;overflow:auto}
#fzjuke.on{display:block}
#fzjuke h3{margin:4px 0 6px;text-align:center;font:bold 15px monospace;letter-spacing:3px;color:#fff;text-shadow:0 0 6px #4fe3ff,0 0 14px #4fe3ff}
#fzjuke canvas{display:block;width:100%;max-width:340px;margin:0 auto 8px;border-radius:90px 90px 8px 8px;border:3px solid #c9ccd6;background:#120c2a}
#fzjuke .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#fzjuke .sel{all:unset;cursor:pointer;background:linear-gradient(#f7f0dc,#e2d6b4);color:#3a1020;border-radius:6px;padding:6px 7px;font:11px Georgia,serif;box-shadow:0 2px 0 #8a7a5a;display:flex;gap:6px;align-items:center}
#fzjuke .sel b{font:bold 11px monospace;color:#fff;background:#c2185b;border-radius:4px;padding:2px 4px;min-width:22px;text-align:center}
#fzjuke .sel.on{outline:2px solid #4fe3ff;box-shadow:0 0 10px #4fe3ff}
#fzjuke .ctl{display:flex;gap:8px;justify-content:center;margin-top:10px}
#fortress.photo #fzjuke{display:none!important}`;document.head.appendChild(jcss);
 const juke=document.createElement('div');juke.id='fzjuke';juke.innerHTML='<h3>✦ JUKEBOX ✦ 1994</h3><canvas width="680" height="300"></canvas><div class="grid"></div><div class="ctl"><button data-a="stop">⏹ Spegni musica</button><button data-a="loop">🔁 Ripeti tutto</button><button data-a="x">✕ Chiudi</button></div>';root.appendChild(juke);
 juke.addEventListener('pointerdown',e=>e.stopPropagation());
 juke.anim=null;
 function refreshJ(){const g=juke.querySelector('.grid');if(!g.childElementCount){JT.forEach((t,i)=>{const b=document.createElement('button');b.className='sel';b.innerHTML='<b>'+'AB'[Math.floor(i/6)]+(i%6+1)+'</b>'+t.name;b.onclick=e=>{e.stopPropagation();J.list=null;J.loop=false;playJ(i)};g.appendChild(b)})}
  g.querySelectorAll('.sel').forEach((b,i)=>b.classList.toggle('on',i===J.cur));juke.querySelector('[data-a=loop]').textContent=J.loop?'🔁 Ripeti: sì':'🔁 Ripeti tutto'}
 juke.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;e.stopPropagation();
  if(a==='x')juke.classList.remove('on');else if(a==='stop')stopJ();else if(a==='loop'){if(J.loop){J.loop=false;J.list=null}else{J.list=JT.map((t,i)=>i);J.loop=true;if(J.cur<0)playJ(0)}refreshJ()}});
 // il vetro della plancia: pila di dischi, il disco scelto esce e scivola al centro sul piatto, poi gira
 function drawPanel(){
  if(!juke.classList.contains('on'))return;requestAnimationFrame(drawPanel);
  const cv=juke.querySelector('canvas'),c=cv.getContext('2d'),W=cv.width,H=cv.height,t=performance.now()/1000;
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#24123e');g.addColorStop(1,'#0c0618');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,79,168,.18)';for(let i=0;i<7;i++){c.fillRect(0,40+i*36,W,1)}
  const slot=i=>({x:60+i*(W-120)/(JT.length-1),y:70}),deck={x:W/2,y:H-78};
  // pila verticale dei dischi (di taglio)
  JT.forEach((tk,i)=>{if(juke.anim&&juke.anim.i===i&&J.cur===i)return;const p=slot(i);c.fillStyle='#0b0b0e';c.fillRect(p.x-5,p.y-44,10,88);c.fillStyle=tk.col;c.fillRect(p.x-5,p.y-12,10,24);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(p.x-5,p.y-44,2,88)});
  // piatto
  c.fillStyle='#8a8f9c';c.beginPath();c.ellipse(deck.x,deck.y+10,150,40,0,0,TAU);c.fill();c.fillStyle='#2a2d36';c.beginPath();c.ellipse(deck.x,deck.y,140,36,0,0,TAU);c.fill();
  if(J.cur>=0){const tk=JT[J.cur],a=juke.anim&&juke.anim.i===J.cur?Math.min(1,(performance.now()-juke.anim.t0)/1400):1,e=a<.5?2*a*a:1-Math.pow(-2*a+2,2)/2,p=slot(J.cur);
   const x=p.x+(deck.x-p.x)*e,y=p.y+(deck.y-6-p.y)*e,flat=Math.max(0,(e-.55)/.45),rx=10+(124-10)*flat,ry=44-(44-32)*flat,rot=flat>=1?t*3:0;
   c.save();c.translate(x,y);c.fillStyle='#08080b';c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.fill();
   if(flat>.5){c.strokeStyle='rgba(255,255,255,.1)';for(let k=.45;k<1;k+=.12){c.beginPath();c.ellipse(0,0,rx*k,ry*k,0,0,TAU);c.stroke()}
    c.fillStyle=tk.col;c.beginPath();c.ellipse(0,0,rx*.32,ry*.32,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(Math.cos(rot)*rx*.62,Math.sin(rot)*ry*.62,rx*.06,ry*.06,0,0,TAU);c.fill()}
   c.restore();
   // braccio della puntina
   const arm=flat>=1?.35:0;c.strokeStyle='#d8dbe4';c.lineWidth=6;c.beginPath();c.moveTo(deck.x+170,deck.y-60);c.lineTo(deck.x+170-Math.cos(arm)*90,deck.y-60+Math.sin(arm)*70+20);c.stroke();
   c.fillStyle='#fff';c.font='bold 22px monospace';c.textAlign='center';c.shadowColor=tk.col;c.shadowBlur=12;c.fillText(tk.name,W/2,H-12);c.shadowBlur=0;
  }else{c.fillStyle='#ffd9ef';c.font='20px monospace';c.textAlign='center';c.fillText('Scegli un disco',W/2,H-12)}
 }
 function openJuke(){refreshJ();juke.classList.add('on');requestAnimationFrame(drawPanel)}
 // telecomando: il jukebox si comanda da qualunque punto della casa (anche da fuori)
 root.querySelector('#fzmusic').addEventListener('click',e=>{e.stopPropagation();if(juke.classList.contains('on'))juke.classList.remove('on');else openJuke()});
 function hitArcade(px,py){if(!S)return -1;
  if(S.cam.y>ROOM.h+.15){for(const a of ARCADE){const q=project(S.cam,[ROOM.x0+.61,ROOM.h+1.37,a.z]);if(q&&q.z<3.2&&Math.abs(q.x-px)<Math.max(14,F/q.z*.3)&&Math.abs(q.y-py)<Math.max(14,F/q.z*.32))return a.game}}
  else if(S.pong){const p=S.pong;for(const dz of [-.9,0,.9]){const q=project(S.cam,[p.x,p.y,p.z+dz]);if(q&&q.z<4.5&&Math.hypot(q.x-px,q.y-py)<Math.max(16,F/q.z*.55))return 3}}
  return -1}
 function hitJuke(px,py){if(!S||!S.jukeAt||S.cam.y<ROOM.h+.15)return false;for(const dy of [-.5,0,.45]){const q=project(S.cam,[S.jukeAt[0],S.jukeAt[1]+dy,S.jukeAt[2]]);if(q&&q.z<9&&Math.hypot(q.x-px,q.y-py)<Math.max(14,F/q.z*.3))return true}return false}
 function tapJuke(){const d=Math.hypot(S.cam.x-S.jukeAt[0],S.cam.z-S.jukeAt[2]);if(d<2.3){openJuke();return}if(J.cur>=0)stopJ();else playlistJ(['ritmo','alieno'],false)}

 partyBtn.addEventListener('click',e=>{e.stopPropagation();if(!S)return;if(S.party)endParty();else startParty()});
 /* ───────── ciclo ───────── */
 let last=0;
 function frame(now){
  if(!S){raf=0;return}
  raf=requestAnimationFrame(frame);
  const raw=last?(now-last)/1000:0,dt=Math.min(.05,raw);last=now;
  perfTick(raw);
  S.time+=dt;{const su=sunState(S);S.day+=dt*S.dayRate*(S.fast?24:1)*(su.el>0?1.5:.5)}
  stepWeather(S,dt);stepDoor(S,dt);stepGust(S,dt);if(S.landscape)stepLandscape(S,dt);else if(S.pool)stepPool(S,dt);else if(S.outside){if(S.walk)stepWalk(S,dt);else stepOrbit(S,dt);stepSmoke(S,dt)}else if(S.modules)stepModules(S,dt);else stepMove(S,dt);
  if(S.env.seaStack&&!S.landscape){if(!S.ext)buildOutside(S);stepSpray(S,dt)}
  try{stepBoom(dt)}catch(e){console.error(e)}if(!S){raf=0;return}
  try{boomBtn.style.display=S.walk&&S.caveRoom&&inCave(S)&&!S.boom?'block':'none'}catch(e){}
  if(S.modules){if(!S.outside&&!S.pool&&!S.landscape)stepPeople(dt);Snd.purr(S.micuUntil>S.time?.62:0,true)}else stepPeople(dt);try{Snd.maybeCall(S);stepJ()}catch(e){}stepDrops(S,dt);if(!S.modules)stepCat(S,dt);Snd.update(S);
  // v6.8 · sotto l'hangar o la piscina la Fortezza non si ridisegna (continua solo a vivere)
  {const hg=document.getElementById('fzHangar');if(hg&&hg.classList.contains('on'))return}
  const sun=sunState(S);
  cx2.setTransform(cv.width/RW,0,0,cv.height/RH,0,0);cx2.imageSmoothingEnabled=false;
  if(S.landscape)drawLandscape(cx2,S,sun);
  else if(S.pool){drawExterior(cx2,S,sun);drawPool3D(cx2,S,sun)}
  else if(S.outside)drawOutside(cx2,S,sun);
  else if(S.modules){drawExterior(cx2,S,sun);drawModules(cx2,S,sun);drawPeopleFx(cx2,S)}
  else{drawExterior(cx2,S,sun);try{drawGiant(cx2,S,sun)}catch(e){}if(S.xray)try{window.__fzXray&&window.__fzXray(cx2,S,{RW,RH,F,cam:S.cam,giant:S.xrayGiant})}catch(e){}S.xrayGiant=null;drawInterior(cx2,S,sun);if(S.catMode==='lap')drawLapCat(cx2,S,sun);if(carried&&!open)drawHeldBook(cx2)}
  try{drawBoomFx(cx2,S)}catch(e){}
  cinema(cx2);
  // vignetta calda
  const vg=cx2.createRadialGradient(RW/2,RH/2,RH*.25,RW/2,RH/2,RH*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,4,0,.55)');cx2.fillStyle=vg;cx2.fillRect(0,0,RW,RH);
  updateModuleUi(S);
  const hh=Math.floor(((S.day%1)*24+24)%24),mm=Math.floor(((S.day%1)*1440)%60);
  const tl=root.querySelector('#fztitle small');if(tl)tl.textContent=S.env.planet+' · '+S.env.name+' · '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+' · '+(S.weather.storm>.6?'tempesta':S.weather.storm>.3?'pioggia':S.weather.fog>.3?'nebbia':'quiete')+' · vento '+Math.round(S.weather.wind*90)+' km/h';
 }
 /* v5.9.9 · il gigante: ogni tanto, se intorno c'è terra, un gigante alto 130 m attraversa il paesaggio,
    si china fino alle vetrate, ti guarda con i suoi occhi enormi, sbatte le palpebre e se ne va */
 const GI={walk:26,bend:10,look:14,rise:6,away:24};
 window.__fzGiant=dir=>{if(S){S.giant=null;S.giantNext=S.time;S.giantDir=dir}};
 function giantStart(sc){
  const north=sc.giantDir?sc.giantDir==='n':Math.random()<.6;sc.giantDir=null;const out=north?[0,1]:[1,0],side=[out[1],-out[0]];
  const head=north?[.3,1.5,ROOM.z1+11.2]:[ROOM.x1+11.2,1.5,.1];
  const P1=[head[0]+out[0]*47.3,head[2]+out[1]*47.3],sgn=Math.random()<.5?-1:1;
  const far=(k)=>{const a=sgn*(.55+k*.2),c=Math.cos(a),s2=Math.sin(a);const v=[out[0]*c-out[1]*s2,out[0]*s2+out[1]*c];return [P1[0]+v[0]*650,P1[1]+v[1]*650]};
  sc.giant={t:0,out,side,P1,from:far(0),to:far(1.4),blink:[3.2,8,12.3].map(x=>x+Math.random()),step:0};
 }
 // v6.13 · regia: il gigante passa davvero lungo le vetrate guardando in basso, verso la roccia (Storia 3)
 window.__fzGiantStory=(dir)=>{if(!S||S.env.seaStack||S.env.gas)return false;try{if(S.outside)setOutside(false)}catch(e){}
  S.giantDir=dir||'n';giantStart(S);const G=S.giant;G.story=true;G.t=0;
  const C=[G.P1[0]+G.out[0]*12,G.P1[1]+G.out[1]*12];G.sa=[C[0]-G.side[0]*170,C[1]-G.side[1]*170];G.sb=[C[0]+G.side[0]*170,C[1]+G.side[1]*170];
  try{const north=G.out[1]>0;camTo({x:S.cam.x,z:S.cam.z,yaw:north?0:PI/2,pitch:.14})}catch(e){}
  try{Snd.call&&Snd.call()}catch(e){}return true};
 // v6.14 · ricolloca il giocatore dove serve per proseguire la missione (Storia 3/4)
 window.__fzPlace=(what)=>{if(!S)return false;try{if(S.pool&&window.__fzPool3D)window.__fzPool3D.exit()}catch(e){}try{if(S.outside&&window.__fzStage)window.__fzStage.enter()}catch(e){}
  if(S.sit)S.sit=null;S.wing=false;S.onSt=false;S.level=0;const c=S.cam;
  if(what==='pong'&&S.pong){c.x=S.pong.x+.2;c.z=1.25;c.yaw=Math.PI;c.pitch=-.12}
  else if(what==='elev'&&S.elev){c.x=GAL.x0+1.3;c.z=S.elev.z;c.yaw=-Math.PI/2;c.pitch=0}
  else{c.x=.2;c.z=-1.2;c.yaw=0;c.pitch=-.05}
  c.y=1.62;return true};
 window.__fzGiantActive=()=>!!(S&&S.giant&&S.giant.story);
 function giantPose(sc,G){
  if(G.story){const D=26,k=G.t/D;if(k>=1)return null;const e=k*k*(3-2*k)*.6+k*.4;
   // v6.18: cammina dritto fino alle vetrate, si ferma e solo allora si china a guardare la roccia
   const kw=.62,w=Math.min(1,k/kw),ew=1-(1-w)*(1-w),sm=(a,b)=>{const x=clamp((k-a)/(b-a),0,1);return x*x*(3-2*x)},cb=.85*(sm(.64,.8)-sm(.93,1));
   return {P:[G.sa[0]+(((G.sa[0]+G.sb[0])/2)-G.sa[0])*ew,G.sa[1]+(((G.sa[1]+G.sb[1])/2)-G.sa[1])*ew],c:cb,face:[G.side[0],G.side[1]],moving:k<kw?.8:0,look:0,T2:0}}
  const t=G.t,T1=GI.walk,T2=T1+GI.bend,T3=T2+GI.look,T4=T3+GI.rise,T5=T4+GI.away;
  let P,c=0,face=[-G.out[0],-G.out[1]],moving=0,look=0;
  const pre=[G.P1[0]+G.out[0]*70,G.P1[1]+G.out[1]*70];
  const lerp2=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  if(t<T1){const k=t/T1;P=lerp2(G.from,pre,k);face=[pre[0]-G.from[0],pre[1]-G.from[1]];moving=1}
  else if(t<T2){const k=(t-T1)/GI.bend,e=k*k*(3-2*k);P=lerp2(pre,G.P1,e);c=e;moving=1-e}
  else if(t<T3){P=G.P1;c=1;look=t-T2}
  else if(t<T4){const k=(t-T3)/GI.rise,e=k*k*(3-2*k);P=lerp2(G.P1,pre,e);c=1-e}
  else if(t<T5){const k=(t-T4)/GI.away;P=lerp2(pre,G.to,k);face=[G.to[0]-pre[0],G.to[1]-pre[1]];moving=1}
  else return null;
  const fl=Math.hypot(face[0],face[1])||1;face=[face[0]/fl,face[1]/fl];
  return {P,c,face,moving,look,T2};
 }
 // il dono del gigante: un cristallo appoggiato sul davanzale profondo, fuori dal vetro
 function giftQ(){const g=state.giantGift;if(!g||!S||S.outside||S.modules||S.pool||S.cam.y>ROOM.h)return null;const q=project(S.cam,g.p);return q&&q.z>.3&&q.z<12?q:null}
 function drawGift(c,sc){const q=giftQ();if(!q)return;const r=Math.max(2,F/q.z*.09),t=sc.time,k=.75+.25*Math.sin(t*2.3);
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(q.x,q.y-r*.6,0,q.x,q.y-r*.6,r*4);g.addColorStop(0,'rgba(150,230,255,'+(.45*k).toFixed(3)+')');g.addColorStop(1,'rgba(120,200,255,0)');c.fillStyle=g;c.fillRect(q.x-r*4,q.y-r*4.6,r*8,r*8);c.restore();
  c.fillStyle='rgba(190,240,255,.92)';c.beginPath();c.moveTo(q.x,q.y-r*1.9);c.lineTo(q.x+r*.55,q.y-r*.7);c.lineTo(q.x+r*.3,q.y);c.lineTo(q.x-r*.3,q.y);c.lineTo(q.x-r*.55,q.y-r*.7);c.closePath();c.fill();
  c.fillStyle='rgba(90,160,210,.9)';c.beginPath();c.moveTo(q.x,q.y-r*1.9);c.lineTo(q.x+r*.55,q.y-r*.7);c.lineTo(q.x+r*.3,q.y);c.lineTo(q.x,q.y-r*.6);c.closePath();c.fill()}
 function hitGift(px,py){const q=giftQ();if(!q)return false;const near=Math.hypot(S.cam.x-state.giantGift.p[0],S.cam.z-state.giantGift.p[2])<3.2;return near&&Math.hypot(q.x-px,q.y+F/q.z*.06-py)<Math.max(16,F/q.z*.2)}
 function takeGift(){const g=state.giantGift;if(!g)return;state.giantGift=null;const out=[];
  try{out.push(window.relicLootRaw('ignota',[30,45,25],Math.random()<.5?'art':'tech'))}catch(e){}
  const cr=500+Math.floor(Math.random()*900);state.credits+=cr;out.push('+'+cr+' cr');
  if((state.giantVisits||0)>=5&&!state.giantMap){state.giantMap=1;try{const here=systems[state.system],ids=systems.map((s,i)=>i).filter(i=>!state.discovered.includes(i)&&systems[i].planets).sort((a,b)=>Math.hypot(systems[a].x-here.x,systems[a].y-here.y)-Math.hypot(systems[b].x-here.x,systems[b].y-here.y)).slice(0,3);for(const i of ids)discoverSystem(i);if(ids.length)out.push('🗺️ '+ids.map(i=>systems[i].name).join(', '))}catch(e){}}
  try{Snd.page()}catch(e){}toast('💎 Il dono del gigante: '+out.join(' · '));try{log('💎 Dono del gigante: '+out.join(' · '));save(0,false)}catch(e){}}
 function drawGiant(c,sc,sun){
  if(sc.env.seaStack||sc.env.gas)return;
  sc.giantNext??=sc.time+90+Math.random()*120;
  if(!sc.giant){if(sc.time>=sc.giantNext&&!sc.outside)giantStart(sc);else return}
  const G=sc.giant;{const nw=performance.now();G.t+=G.story?Math.min(.1,(nw-(G.lt||nw))/1000):1/60;G.lt=nw}
  const pose=giantPose(sc,G);if(!pose){if(G.gift&&!state.giantGift){const north=G.out[1]>0;state.giantGift={n:state.giantVisits||0,p:north?[-.9-Math.random()*1.5,WG.SILL+.02,ROOM.z1+.5]:[ROOM.x1+.5,WG.SILL+.02,-.8+Math.random()*1.4]}}
   sc.giant=null;const fond=Math.min(.6,(state.giantVisits||0)*.12)*(sc.day%1<.25||sc.day%1>.8?1:.4);sc.giantNext=sc.time+(240+Math.random()*240)*(1-fond);return}
  if(!G.story&&pose.look>.5&&!G.counted){G.counted=1;state.giantVisits=(state.giantVisits||0)+1;if(state.giantVisits>=2&&!state.giantGift)G.gift=1}
  const Y0=-30,{P,c:cr,face,moving,look}=pose,a=cr*1.747,side=[face[1],-face[0]];
  const ph=(G.t*1.1)%TAU,sw=Math.sin(ph)*moving;
  // passi: un tonfo cupo quando un piede tocca terra
  const stp=Math.sin(ph)>0;if(moving>.3&&stp!==G.step){G.step=stp;try{const A=Snd.ctxRef();if(A){const o=A.createOscillator(),gg=A.createGain(),d=Math.hypot(P[0],P[1]),v=Math.min(.5,60/Math.max(60,d));o.frequency.setValueAtTime(52,A.currentTime);o.frequency.exponentialRampToValueAtTime(28,A.currentTime+.7);gg.gain.setValueAtTime(v,A.currentTime);gg.gain.exponentialRampToValueAtTime(.001,A.currentTime+.8);o.connect(gg);gg.connect(A.destination);o.start();o.stop(A.currentTime+.85)}}catch(e){}}
  const W3=(x,y,z)=>[x,y,z],at=(b,f,s2,h)=>W3(b[0]+face[0]*f+side[0]*s2,h,b[1]+face[1]*f+side[1]*s2);
  const hipY=Y0+62-22*cr,hip=at(P,0,0,hipY),up=Math.cos(a),fw=Math.sin(a);
  const along=(k)=>at(P,fw*k,0,hipY+up*k),neck=along(40),head=along(48);
  const segs=[];
  // gambe (camminando oscillano, chinato si piegano)
  for(const sg of [-1,1]){const foot=at(P,sw*sg*9-cr*6,sg*7,Y0),knee=at(P,sw*sg*5+cr*10,sg*7.5,Y0+34-14*cr);segs.push([at(P,0,sg*6,hipY),knee,8.5]);segs.push([knee,foot,7])}
  segs.push([hip,neck,19]);
  for(const sg of [-1,1]){const sh=[neck[0]+side[0]*sg*17,neck[1]-2,neck[2]+side[1]*sg*17];
   const hand=cr>.5?at(P,fw*40+4,sg*19,Y0+40+(1-cr)*20):at(P,-sw*sg*8,sg*21,hipY-18);const elb=[(sh[0]+hand[0])/2+side[0]*sg*3,(sh[1]+hand[1])/2,(sh[2]+hand[2])/2+side[1]*sg*3];
   segs.push([sh,elb,6]);segs.push([elb,hand,5])}
  const cam=sc.cam,fogC=sc.fogC||[150,160,170],dist=Math.hypot(P[0],P[1]),fogK=clamp((dist-60)/900,0,.82),sk=sun.dayL;
  const base=mix(mix([46,48,58],[96,90,92],sk*.6),fogC,fogK);
  const items=[];
  for(const [p0,p1,w] of segs){const q0=project(cam,p0),q1=project(cam,p1);if(!q0||!q1)continue;items.push({z:(q0.z+q1.z)/2,q0,q1,w})}
  items.sort((x,y)=>y.z-x.z);
  if(sc.xray){const qh2=project(cam,head),sp2=[];for(let k=0;k<=8;k++){const q=project(cam,along(6+k*4));if(q)sp2.push(q)}sc.xrayGiant={items,head:qh2,spine:sp2}} // v6.31: ossa per i vetri a raggi X
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none';c.lineCap='round';c.lineJoin='round';
  for(const it of items){c.strokeStyle=rgb(dk(base,.92+.08*Math.sin(it.w)));c.lineWidth=Math.max(1,it.w*F/it.z);c.beginPath();c.moveTo(it.q0.x,it.q0.y);c.lineTo(it.q1.x,it.q1.y);c.stroke()}
  const qh=project(cam,head);
  if(qh){const R=9*F/qh.z;c.fillStyle=rgb(base);c.beginPath();c.ellipse(qh.x,qh.y,R*1.5,R*1.05,0,0,TAU);c.fill(); /* v5.9.10: faccia larga, da rettile */
   if(cr>.55){c.fillStyle=rgb(dk(base,.86));for(let k2=0;k2<26;k2++){const a2=k2*2.39,rr=R*(.25+((k2*37)%60)/80);c.beginPath();c.ellipse(qh.x+Math.cos(a2)*rr*1.4,qh.y+Math.sin(a2)*rr*.95,R*.07,R*.05,a2,0,TAU);c.fill()}}
   // il volto, quando ti guarda da vicino
   if(cr>.55){const k=clamp((cr-.55)/.45,0,1),eyes=[-1,1].map(sg=>project(cam,[head[0]+face[0]*7.6+side[0]*sg*5.2,head[1]+.25,head[2]+face[1]*7.6+side[1]*sg*5.2]));
    let lid=0;for(const b of G.blink){const d=look-b;if(d>-.14&&d<.14)lid=1-Math.abs(d)/.14}
    if(look<=0||look>GI.look-.4)lid=Math.max(lid,1-k);
    c.fillStyle=rgb(dk(base,.72));const qb=project(cam,[head[0]+face[0]*8.6,head[1]+2.1,head[2]+face[1]*8.6]);if(qb){for(const sg of [-1,1]){c.beginPath();c.moveTo(qb.x+sg*R*.08,qb.y+R*.04);c.quadraticCurveTo(qb.x+sg*R*.5,qb.y-R*.14,qb.x+sg*R*1.02,qb.y+R*.02);c.lineTo(qb.x+sg*R*1.0,qb.y+R*.1);c.quadraticCurveTo(qb.x+sg*R*.5,qb.y-R*.04,qb.x+sg*R*.08,qb.y+R*.12);c.fill()}} // arcate sopracciliari squamose
    for(const q of eyes){if(!q)continue;const er=1.75*F/q.z;
     const ew=er*1.55,eh=er*.95,ix=clamp((RW/2-q.x)/RW,-.25,.25)*er,iy=clamp((RH/2-q.y)/RH,-.2,.2)*er;
     c.save();c.beginPath();c.moveTo(q.x-ew,q.y+eh*.15);c.quadraticCurveTo(q.x-ew*.2,q.y-eh*1.25,q.x+ew,q.y-eh*.1);c.quadraticCurveTo(q.x+ew*.1,q.y+eh*1.2,q.x-ew,q.y+eh*.15);c.closePath();c.clip(); // occhio a mandorla
     const ig=c.createRadialGradient(q.x+ix,q.y+iy,er*.1,q.x+ix,q.y+iy,ew);ig.addColorStop(0,'rgba(236,214,70,'+k.toFixed(2)+')');ig.addColorStop(.45,'rgba(178,168,40,'+k.toFixed(2)+')');ig.addColorStop(1,'rgba(70,82,22,'+k.toFixed(2)+')');c.fillStyle=ig;c.fillRect(q.x-ew,q.y-eh*1.3,ew*2,eh*2.6);
     c.strokeStyle='rgba(90,60,10,'+(.55*k).toFixed(2)+')';c.lineWidth=Math.max(1,er*.04);for(let v=0;v<14;v++){const a2=v/14*TAU;c.beginPath();c.moveTo(q.x+ix+Math.cos(a2)*er*.25,q.y+iy+Math.sin(a2)*er*.25);c.lineTo(q.x+ix+Math.cos(a2)*ew*.95,q.y+iy+Math.sin(a2)*ew*.95);c.stroke()}
     const pw=er*(.12+.06*Math.sin(look*.7));c.fillStyle='rgba(6,4,2,'+k.toFixed(2)+')';c.beginPath();c.ellipse(q.x+ix,q.y+iy,pw,eh*1.05,0,0,TAU);c.fill(); // pupilla a fessura
     c.fillStyle='rgba(255,255,240,'+(.75*k).toFixed(2)+')';c.beginPath();c.ellipse(q.x+ix-er*.42,q.y+iy-eh*.42,er*.12,er*.07,-.5,0,TAU);c.fill();
     // membrana nittitante: un velo traslucido che scorre di lato prima della palpebra
     const nm=Math.max(0,Math.min(1,lid*1.6));if(nm>0){c.fillStyle='rgba(190,200,170,'+(.55*nm).toFixed(2)+')';c.fillRect(q.x-ew,q.y-eh*1.3,ew*2*nm,eh*2.6)}
     if(lid>.35){const l2=(lid-.35)/.65;c.fillStyle=rgb(dk(base,.82));c.fillRect(q.x-ew,q.y-eh*1.3,ew*2,eh*1.3*l2+eh*.02);c.fillRect(q.x-ew,q.y+eh*1.3*(1-l2),ew*2,eh*1.3)}
     c.restore();
     c.strokeStyle=rgb(dk(base,.55));c.lineWidth=Math.max(1,er*.12);c.beginPath();c.moveTo(q.x-ew,q.y+eh*.15);c.quadraticCurveTo(q.x-ew*.2,q.y-eh*1.25,q.x+ew,q.y-eh*.1);c.quadraticCurveTo(q.x+ew*.1,q.y+eh*1.2,q.x-ew,q.y+eh*.15);c.stroke()}
    const qn=project(cam,[head[0]+face[0]*9,head[1]-2.4,head[2]+face[1]*9]);if(qn){const nr=.5*F/qn.z;c.fillStyle=rgb(dk(base,.5));for(const sg of [-1,1]){c.beginPath();c.ellipse(qn.x+sg*nr*2.4,qn.y,nr*.9,nr*.3,sg*.5,0,TAU);c.fill()}}
    // il respiro appanna il vetro
    if(look>0){const br=.5+.5*Math.sin(look*1.6);c.fillStyle='rgba(220,230,240,'+(.06*br).toFixed(3)+')';c.fillRect(0,0,RW,RH)}
   }}
  c.restore();
  if(look>0&&!G.told){G.told=true;try{Snd.page()}catch(e){}hintEl.textContent='👁️ Un gigante si è chinato sulla casa e ti guarda attraverso il vetro…';hintEl.style.opacity='1';setTimeout(()=>{hintEl.style.opacity='0'},5000)}
 }
 /* v5.9.5 · resa cinematografica: alone (bloom) attorno alle zone luminose, ombre fredde e luci calde */
 const BL={cv:document.createElement('canvas')};
 /* v5.9.12 · prestazioni: il bagliore si calcola su una copia piccola (prima si riduce, poi si sfoca), una volta ogni 3 fotogrammi;
    se all'esterno il telefono fa meno di ~24 fotogrammi al secondo la qualità scende da sola (prima le trame, poi la risoluzione) */
 const PERF={avg:1/60,t:0,lvl:0};
 function perfTick(raw){
  if(!raw||raw>.5)return;PERF.avg+=(raw-PERF.avg)*.05;PERF.t+=raw;if(PERF.t<(window.__puLite?.6:2))return;PERF.t=0;
  const slow=PERF.avg>1/24,fast=PERF.avg<1/50;
  if(slow&&PERF.lvl<3)PERF.lvl++;else if(fast&&PERF.lvl>0&&!S.outside)PERF.lvl=0;
  const LV=Math.max(PERF.lvl,window.__puLite||0); // v6.14: anche il controllo generale degli scatti può alleggerire la Fortezza
  S.texOn=LV<1;const qs=LV>=3?.6:LV>=2?.8:1;
  if((window.__fzQS||1)!==qs){window.__fzQS=qs;resize()}
 }
 const BS={cv:document.createElement('canvas'),n:0};
 function cinema(c){
  try{
   const w=Math.max(8,Math.round(RW/5)),h=Math.max(8,Math.round(RH/5));
   if(BL.cv.width!==w||BL.cv.height!==h){BL.cv.width=w;BL.cv.height=h;BL.x=BL.cv.getContext('2d');BS.cv.width=w;BS.cv.height=h;BS.x=BS.cv.getContext('2d');BS.n=0}
   const b=BL.x;
   if(BS.n++%3===0&&PERF.lvl<3){BS.x.globalCompositeOperation='copy';BS.x.drawImage(cv,0,0,w,h); // prima si riduce, senza filtri
    b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='copy';b.filter='brightness(.75) contrast(2.6) saturate(1.2) blur(3px)';
    b.drawImage(BS.cv,0,0);b.filter='none';b.globalCompositeOperation='source-over'}
   c.save();c.setTransform(cv.width/RW,0,0,cv.height/RH,0,0);c.imageSmoothingEnabled=true;c.globalCompositeOperation='screen';c.globalAlpha=.55;c.drawImage(BL.cv,0,0,RW,RH);
   c.globalAlpha=1;c.globalCompositeOperation='soft-light';const g=c.createLinearGradient(0,0,0,RH);g.addColorStop(0,'rgba(20,90,120,.28)');g.addColorStop(.6,'rgba(128,128,128,0)');g.addColorStop(1,'rgba(255,150,70,.22)');c.fillStyle=g;c.fillRect(0,0,RW,RH);
   c.restore();c.imageSmoothingEnabled=false;
  }catch(e){}
 }
 // Planimetrie delle fortezze secondarie, scelte in base al clima e al seme del pianeta.
 const modularPlans={
  neve:{cells:[[0,0,'Ingresso'],[0,1,'Salotto'],[-1,1,'Biblioteca'],[1,1,'Arcade'],[0,2,'Osservatorio'],[-1,2,'Terme'],[1,2,'Camera'],[1,0,'Sala musica']],w:5.4,d:5.4,wall:[102,121,140],floor:[83,103,119],metal:[41,62,81],linen:[82,130,165],height:3.25,pool:{PX:2.5,BACK:10.2,PZ1:9.75,CEIL:4.7}},
  mare:{cells:[[0,0,'Ingresso'],[1,0,'Arcade'],[2,0,'Salotto'],[2,1,'Osservatorio'],[1,1,'Terme'],[0,1,'Biblioteca'],[3,0,'Camera'],[-1,0,'Sala musica']],w:6.5,d:4.8,wall:[61,97,103],floor:[68,83,79],metal:[37,51,53],linen:[74,117,108],height:3.15,pool:{PX:3.15,BACK:14.4,PZ1:13.9,CEIL:3.6}},
  bosco:{cells:[[0,0,'Ingresso'],[0,1,'Biblioteca'],[1,0,'Salotto'],[2,0,'Osservatorio'],[1,1,'Camera'],[1,2,'Terme'],[0,2,'Sala musica'],[-1,2,'Arcade']],w:5.6,d:5.2,wall:[102,111,73],floor:[116,86,57],metal:[65,61,44],linen:[81,118,71],height:3.45,pool:{PX:2.9,BACK:12.2,PZ1:11.75,CEIL:4.15}},
  canyon:{cells:[[0,0,'Ingresso'],[0,1,'Biblioteca'],[-1,1,'Salotto'],[-1,2,'Terme'],[-2,2,'Arcade'],[-2,3,'Osservatorio'],[0,2,'Camera'],[1,1,'Sala musica']],w:4.8,d:5.1,wall:[143,96,70],floor:[107,76,65],metal:[58,44,47],linen:[149,81,56],height:3.6,pool:{PX:2.65,BACK:10.9,PZ1:10.4,CEIL:5.2}}
 };
 const DIRECTIONS=[[0,1],[1,0],[0,-1],[-1,0]];
 function modularKind(si,pi,e){
  if(`${si}:${pi}`===homeFortressKey())return null;
  if(e.cold)return 'neve';
  if(e.seaStack||e.world==='ocean')return 'mare';
  if(e.forest&&!e.lava)return 'bosco';
  if(e.desert||e.lava)return 'canyon';
  return ['neve','mare','canyon'][e.seed%3];
 }
 function buildModules(sc){
  const cfg=modularPlans[sc.variant],{w,d,height:H,wall,floor,metal,linen}=cfg;
  // La pianta si specchia in base al seme, mantenendo ciascun varco allineato alla stanza vicina.
  const mirror=R(sc.env.seed+741)>.5?-1:1;
  const rooms=new Map(cfg.cells.map(([x,z,name])=>[`${x*mirror}:${z}`,{x:x*mirror,z,name,objects:[]}]));
  const faces=[],obstacles=[],world={faces},gap=1.65;
  const roomAt=(x,z)=>rooms.get(`${Math.floor(x/w+.5)}:${Math.floor(z/d+.5)}`);
  const B=(x,y,z,dx,dy,dz,col,kind)=>box(world,x,y,z,x+dx,y+dy,z+dz,col,kind,'tbnsew');
  for(const room of rooms.values()){
   const x=room.x*w,z=room.z*d,points=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];
   const panel=(a,b,h0,h1,col,kind,normal)=>qo(world,[[a[0],h0,a[1]],[b[0],h0,b[1]],[b[0],h1,b[1]],[a[0],h1,a[1]]],col,kind,normal);
   for(let i=0;i<6;i++)B(x-w/2+i*w/6,-.12,z-d/2,w/6-.009,.12,d,dk(floor,.85+(i%3)*.07),'floor');
   qo(world,points.map(([u,v])=>[x+u,H,z+v]),dk(wall,.56),'ceil',[0,-1,0]);
   for(const [side,[dx,dz]] of DIRECTIONS.entries()){
    const n=[-dx,0,-dz],point=(offset)=>[x+dx*(w/2-.012)+(dz?offset:0),z+dz*(d/2-.012)+(dx?offset:0)];
    const half=dx?d/2:w/2,neighbor=rooms.has(`${room.x+dx}:${room.z+dz}`);
    const vista=!neighbor&&(room.name==='Osservatorio'||room.name==='Salotto')&&side!==2;
    if(neighbor){
     panel(point(-half),point(-gap/2),0,H,wall,'wall',n);panel(point(gap/2),point(half),0,H,wall,'wall',n);
     panel(point(-gap/2),point(gap/2),2.42,H,metal,'wall',n);
    }else if(vista){
     panel(point(-half),point(half),0,.75,wall,'wall',n);panel(point(-half),point(half),H-.29,H,wall,'wall',n);
     for(const k of [-.99,-.48,0,.48,.99])panel(point(k*half-.035),point(k*half+.035),.75,H-.29,metal,'wall',n);
    }else panel(point(-half),point(half),0,H,wall,'wall',n);
   }
   for(const r of [-1,1])B(x-.95,H-.12,z+r*(d/2-.45)-.035,1.9,.05,.07,[255,212,156],'lantern');
   const prop=(dx,y,dz,sx,sy,sz,col,kind='solid')=>B(x+dx,y,z+dz,sx,sy,sz,col,kind);
   const item=(dx,dz,sx,sz)=>obstacles.push([x+dx,z+dz,x+dx+sx,z+dz+sz]);
   const action=(dx,y,dz,text,fn)=>room.objects.push({pt:[x+dx,y,z+dz],text,fn});
   const side=rooms.has(`${room.x-1}:${room.z}`)?1:-1;
   const desk=(dx,dz,label,fn)=>{
    prop(dx-.55,0,dz-.28,1.1,.95,.56,metal);prop(dx-.43,.81,dz-.3,.86,.27,.15,[76,118,124]);
    prop(dx-.34,.94,dz-.31,.68,.045,.02,[255,207,146],'lantern');
    item(dx-.55,dz-.3,1.1,.6);action(dx,1.06,dz,label,fn);
   };
   if(room.name==='Ingresso'){
    desk(1.5,-1.45,'Apri il diario',()=>surveyReport(sc));
    if(sc.variant==='bosco')desk(-1.5,-1,'Esplora il bosco',()=>enterLandscape('bosco'));
    if(sc.env.seaStack&&!sc.env.cold)desk(-1.5,-1,'Scendi alla spiaggia',()=>enterLandscape('spiaggia'));
    action(0,1.12,-d/2+.24,'Esci sul sentiero',()=>{setOutside(true);enterWalk()});
    prop(-.77,0,-d/2+.065,1.54,2.38,.14,metal);
    prop(-.64,2.2,-d/2+.218,1.28,.045,.025,[255,207,146],'lantern');
   }else if(room.name==='Biblioteca'){
    const a=side*(w/2-.39);
    for(const zOff of [-1.25,1.25]){
     prop(a-.21,0,zOff-.66,.42,2.35,1.32,dk(wall,.53));item(a-.21,zOff-.66,.42,1.32);
     for(let row=0;row<5;row++){
      prop(a-.26,row*.44+.15,zOff-.69,.52,.06,1.38,metal);
      for(let j=0;j<10;j++){const h=.16+R(sc.env.seed+row*173+j*13+zOff*100)*.22;prop(a-.23,row*.44+.21,zOff-.62+j*.124,.46,h,.106,[[145,63,59],[161,136,82],[67,105,117],[96,111,72],[159,132,108]][(j+row)%5]);}
     }
     action(a,1.25,zOff,'Sfoglia la biblioteca',openShelf);
    }
    prop(-.57,0,-.55,1.14,.73,1.1,metal);prop(-.66,.73,-.62,1.32,.08,1.24,dk(wall,1.08));item(-.66,-.62,1.32,1.24);
   }else if(room.name==='Salotto'){
    const fy=side*(w/2-.51);
    prop(fy-.31,0,-.73,.62,1.39,1.46,dk(wall,.66));
    prop(fy-.38,1.39,-.83,.76,.14,1.66,wall);
    const fire=[x+fy-side*.326,.63,z];room.fire=fire;
    prop(-.9,0,-1.22,1.8,.55,.67,linen);prop(-.94,.45,-1.26,1.88,.5,.21,dk(linen,.86));
    item(-.94,-1.26,1.88,.75);item(fy-.34,-.78,.68,1.56);
    action(fy,.98,0,'Accendi o spegni il camino',()=>{sc.modules.lit=!sc.modules.lit});
   }else if(room.name==='Arcade'){
    for(let i=0;i<3;i++){
     const a=side*(w/2-.64),b=(i-1)*1.3;
     prop(a-.31,0,b-.43,.62,1.79,.86,metal);prop(a-.37,1.12,b-.38,.74,.5,.76,[[92,224,208],[242,157,86],[194,133,242]][i]);prop(a-.41,.81,b-.39,.82,.16,.78,linen);
     item(a-.4,b-.43,.8,.86);action(a,1.25,b,['Galaxy Raid','Maze Munch','Neon Racer'][i],()=>window.__fzArcade(i));
    }
    prop(-.68,.7,-.65,1.36,.1,1.3,[53,119,108]);prop(-.68,0,-.65,.12,.7,1.3,metal);prop(.56,0,-.65,.12,.7,1.3,metal);
    prop(-.68,.8,-.028,1.36,.12,.056,[146,180,185]);item(-.68,-.65,1.36,1.3);
    action(0,.9,0,'Gioca a ping pong',()=>window.__fzArcade(3));
   }else if(room.name==='Terme'){
    desk(-1.25,0,hotSite(sc.env)?'Esci alla piscina panoramica':'Entra nella piscina termale',enterPool);
    desk(1.25,0,'Scendi nell’hangar',()=>window.__fzHangarGo('hangar'));
    for(const q of [-1,1]){prop(q*1.35-.46,0,.95,.92,.35,1.15,metal);prop(q*1.35-.43,.35,1,.86,.085,1.05,linen);item(q*1.35-.46,.95,.92,1.15)}
   }else if(room.name==='Camera'){
    prop(-.88,0,.62,1.76,.46,1.82,metal);
    prop(-.83,.46,.66,1.66,.26,1.72,[185,172,156]);
    prop(-.82,.72,.68,1.64,.045,1.17,linen);
    for(const a of [-.77,.08])prop(a,.71,1.94,.69,.14,.29,[210,207,200]);
    item(-.88,.62,1.76,1.82);
    prop(1.41,0,1.2,.7,.42,.7,wall);
    prop(1.5,.42,1.3,.52,.2,.4,[129,132,142]);prop(1.54,.56,1.23,.26,.23,.27,[157,158,168]);
    prop(1.59,.62,1.218,.17,.1,.02,[240,236,231]);prop(1.55,.76,1.27,.065,.09,.07,[141,143,151]);prop(1.72,.76,1.27,.065,.09,.07,[141,143,151]);
    item(1.41,1.2,.7,.7);action(1.76,.73,1.43,'Accarezza Micu',()=>{toast('🐈 Micu fa le fusa');Snd.meow(.4,0);sc.micuUntil=sc.time+2.6});
   }else if(room.name==='Sala musica'){
    desk(0,.8,'Scegli un brano al jukebox',openJuke);
    for(const a of [-1.4,1.35]){prop(a,0,-.8,.56,1.72,.42,metal);prop(a+.08,1.19,-.82,.4,.32,.045,wall);prop(a+.06,.4,-.83,.44,.55,.055,dk(wall,.65));item(a,-.83,.56,.45)}
   }else{
    prop(-.47,0,.43,.94,.62,.85,metal);prop(-.19,.62,.64,.38,.84,.42,dk(wall,.78));
    prop(-.35,1.46,.17,.7,.53,1.45,[83,97,109]);prop(-.27,1.53,1.626,.54,.39,.027,[160,213,218]);
    item(-.47,.43,.94,.99);action(0,1.6,.7,'Osserva il cielo',()=>observeSky(sc));
   }
  }
  sc.modules={rooms,roomAt,faces,obstacles,w,d,gap,cfg,lit:true};
 }
 // Le interazioni usano la stanza corrente e la distanza dal mobile.
 const moduleAction=document.createElement('button'),moduleRoom=document.createElement('span'),beachAction=document.createElement('button');
 moduleAction.type='button';moduleAction.hidden=true;
 moduleAction.style.cssText='position:absolute;z-index:7;right:12px;bottom:206px;max-width:48%';
 moduleRoom.style.cssText='position:absolute;top:82px;left:12px;color:#ffe9cf;background:#121923c9;padding:5px 9px;border-radius:6px;font:12px monospace;pointer-events:none';
 moduleRoom.hidden=true;root.append(moduleAction,moduleRoom,beachAction);moduleAction.style.display='none';
 beachAction.type='button';beachAction.textContent='Vai alla spiaggia';beachAction.id='fzBeachAction';
 beachAction.style.cssText='display:none;position:absolute;z-index:7;right:12px;bottom:261px';
 beachAction.onclick=()=>enterLandscape('spiaggia');
 let activeAction=null;
 moduleAction.addEventListener('click',()=>activeAction?.fn());
 function surveyRecord(sc){
  const all=state.fortressSurvey??={};
  return all[`${sc.si}:${sc.pi}`]??={};
 }
 function surveyReport(sc){
  const s=surveyRecord(sc);
  toast((s.sky?'✓ Rilevamento astrale':'◦ Osserva il cielo')+' · '+(s.rock?'✓ Segnale registrato':'◦ Cerca il radiofaro alla fine del sentiero'));
 }
 function observeSky(sc){
  const p=sc.env.sky2;
  if(sc.weather.storm>.72){toast('☁️ La tempesta copre il cielo. Riprova quando si dirada.');return}
  surveyRecord(sc).sky=p?.name||sc.env.sys;
  toast('🔭 Rilevamento registrato nel diario · '+surveyRecord(sc).sky);
 }
 function moduleWalkable(M,x,z,nx,nz){
   const a=M.roomAt(x,z),b=M.roomAt(nx,nz);
   if(!a||!b)return false;
   if(a!==b&&(a.x!==b.x?Math.abs(nz-a.z*M.d):Math.abs(nx-a.x*M.w))>M.gap/2-.15)return false;
   for(const [dx,dz] of DIRECTIONS){
    const outside=dx?Math.abs(nx-b.x*M.w+dx*.17)>M.w/2:Math.abs(nz-b.z*M.d+dz*.17)>M.d/2;
    if(outside&&(!M.rooms.has(`${b.x+dx}:${b.z+dz}`)||(dx?Math.abs(nz-b.z*M.d):Math.abs(nx-b.x*M.w))>M.gap/2-.15))return false;
   }
   return !M.obstacles.some(([x0,z0,x1,z1])=>nx>x0-.15&&nx<x1+.15&&nz>z0-.15&&nz<z1+.15);
 }
 function stepModules(sc,dt){
  const M=sc.modules,p=sc.cam;
  const forward=(keys.w||keys.ArrowUp?1:0)-(keys.s||keys.ArrowDown?1:0)-joy.y;
  const side=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0)+joy.x;
  const x=(Math.sin(p.yaw)*forward+Math.cos(p.yaw)*side)*dt*2.7;
  const z=(Math.cos(p.yaw)*forward-Math.sin(p.yaw)*side)*dt*2.7;
  if(moduleWalkable(M,p.x,p.z,p.x+x,p.z))p.x+=x;
  if(moduleWalkable(M,p.x,p.z,p.x,p.z+z))p.z+=z;
  p.y=1.62+Math.sin(sc.time*10)*Math.min(.022,Math.hypot(x,z)*.4);
 }
 function drawModules(c,sc,sun){
  const M=sc.modules,room=M.roomAt(sc.cam.x,sc.cam.z),lights=room?.fire&&M.lit?room.fire:null;
  const fog=skyColors(sc,sun).hor;
  const guests=(sc.pfaces||[]).filter(f=>!f.img&&M.roomAt(f.pts[0][0],f.pts[0][2])===room);
  const faces=M.faces.concat(guests).map(f=>prep(sc,f,true)).filter(Boolean).sort((a,b)=>b.depth-a.depth);
  for(const it of faces){
   const f=it.f,pts=it.cp.map(scr);pathPts(c,pts);
   const contrast=.92+it.n[1]*.13-it.n[0]*.08+it.n[2]*.03;
   const glow=f.kind==='lantern';
   const warm=room?.name==='Salotto'&&M.lit?.13:.055;
   const ambient=mix(dk(f.col,contrast),[240,177,106],warm);
   c.fillStyle=rgb(glow?f.col:mix(ambient,fog,Math.min(.22,it.depth*.008)));c.fill();
   if(!glow)applyTex(c,sc,f,it.cen,it.n,.71,pts);
   c.strokeStyle=rgb(dk(ambient,.72),.6);c.lineWidth=.48;c.stroke();
  }
  if(lights){
   const q=project(sc.cam,lights);
   if(q){const r=Math.min(60,F/q.z*.38);glow(c,q,r*4,[255,137,67],.45);
    for(let i=0;i<7;i++){const h=(.42+Math.sin(sc.time*9+i*1.9)*.2)*r,x=q.x+(i-3)*r*.18;
     c.fillStyle=i%2?'#ffb156':'#ff793d';c.beginPath();c.moveTo(x-r*.11,q.y+r*.28);c.lineTo(x+r*.16,q.y+r*.28);c.lineTo(x+r*.04,q.y-h);c.fill();}
   }
  }
 }
 function updateModuleUi(sc){
  let nearest=null,d=2.1,roomName='';
  if(sc.modules&&!sc.pool&&!sc.outside&&!talkEl.classList.contains('on')){
   const r=sc.modules.roomAt(sc.cam.x,sc.cam.z);roomName=r?.name||'';
   for(const a of r?.objects||[]){const distance=Math.hypot(sc.cam.x-a.pt[0],sc.cam.z-a.pt[2]);if(distance<d){nearest=a;d=distance}}
   for(const p of sc.people||[]){
    if(p.g.kind!=='hostage'||sc.modules.roomAt(p.x,p.z)!==r)continue;
    const distance=Math.hypot(sc.cam.x-p.x,sc.cam.z-p.z);
    if(distance<d){d=distance;nearest={text:'Parla con '+p.g.name,fn:()=>openTalk(p)}}
   }
  }
  if(sc.modules&&sc.walk&&sc.radioPoint){
   const p=sc.radioPoint,q=project(sc.cam,p),range=Math.hypot(sc.cam.x-p[0],sc.cam.z-p[2]);
   if(q){const c=cx2,r=Math.min(35,F/q.z*.17);glow(c,q,r*4,[103,223,246],.63);c.fillStyle='#9ff8ee';c.fillRect(q.x-r*.36,q.y-r*.36,r*.72,r*.72)}
   if(range<2)nearest={text:'Registra il segnale del radiofaro',fn:()=>{surveyRecord(sc).rock=true;toast('📡 Radiofaro registrato nel diario della spedizione')}};
  }
  const showBeach=!!(sc.modules&&sc.walk&&sc.env.seaStack&&!sc.env.cold&&sc.walk.s>=sc.walkRoute.at(-1).s-3);
  beachAction.style.display=showBeach?'':'none';
  activeAction=nearest;moduleAction.hidden=!nearest;moduleAction.style.display=nearest?'':'none';moduleRoom.hidden=!roomName;moduleRoom.textContent=roomName;
  if(nearest)moduleAction.textContent=nearest.text;
 }
 function addModularExterior(sc,boxL,rt){
  const k=sc.variant,seed=sc.env.seed,p=modularPlans[k],t=R(seed+747);
  const pier=(x,y,z,w,h,d)=>boxL(x,y,z,x+w,y+h,z+d,[p.wall,dk(p.wall,.65),dk(p.wall,.9),dk(p.wall,.78),p.wall,dk(p.wall,.86)],'shell','tbnsew');
  const slab=(x,y,z,w,h,d)=>boxL(x,y,z,x+w,y+h,z+d,[k==='neve'?[231,237,245]:dk(p.wall,1.1),p.metal,p.wall,p.wall,p.wall,p.wall],'roof','tbnsew');
  const win=(x,z,y0,y1,w,dx=0,dz=1)=>faceTo(sc.ext,[[x,y0,z],[x+w*dz,y0,z+w*dx],[x+w*dz,y1,z+w*dx],[x,y1,z]],[155,205,216],'win',[dx,0,dz]);
  if(k==='neve'){
   const shift=t*1.2;
   pier(-7.3,rt-.07,-2.5,8,1.15,5.9);slab(-7.65,rt+1.05,-2.78,8.65,.25,6.45);
   pier(-6.9+shift,rt+1.28,-1.5,4.1,2.25,4.1);slab(-7.1+shift,rt+3.46,-1.7,4.5,.25,4.5);
   win(-6.54+shift,2.61,rt+2,rt+3.1,3.33);
   pier(-10.7,-8,-3.3,3.2,13.4,7.8);slab(-11.1,5.3,-3.55,3.75,.42,8.35);
   win(-10.55,4.52,3.12,4.92,2.95);
   pier(-7.3,-4.65,3.52,6.15,5.6,2.2);slab(-7.55,.88,3.48,6.65,.3,2.45);
  }else if(k==='bosco'){
   const roof=rt+1;
   pier(-7.8,rt-.07,-3.3,9.3,1.07,5.5);slab(-8.1,roof-.05,-3.6,10.05,.34,6.12);
   pier(-7.65,4.32,2.35,7.8,1.92,2.6);slab(-8,6.21,2.12,8.75,.28,3.04);
   win(-7.4,4.96,4.6,5.97,7.51);
   for(let j=0;j<42;j++){
    const a=R(seed+j*62)*TAU,r=10+R(seed+j*89)*3.2,h=2.4+R(seed+j*71)*4.3;
    const x=Math.cos(a)*r*1.11,z=Math.sin(a)*r;
    if(z<-5.4&&x>-4.3&&x<3.8)continue;
    conifer(sc.ext,x,GY,z,h,1.0+h*.22,seed+j*149);
   }
  }else if(k==='mare'){
   const end=9.6+t*1.6;
   for(const y of [0,2.55,5.12])slab(3.8,y,-3.15,end-3.8,.35,7.3);
   for(const x of [4,6.05,8.1,end-.2])pier(x,.15,3.86,.18,5.09,.22);
   for(const y of [.48,2.97]){win(4,4.02,y,y+1.98,end-4);win(end-.04,-3.03,y,y+1.98,7.06,1,0)}
   for(const x of [5.15,end-1.6])pier(x,GY,-.58,1.15,-GY+.1,1.55);
  }else{
   const a=-3.3+t*.9;
   pier(a,rt-.2,-3.2,6.4,3.55,5.45);slab(a-.25,rt+3.15,-3.5,7,.35,6.05);
   pier(a+1.35,rt+3.46,-1.9,3.8,3.5,3.6);
   for(const x of [a+1.35,a+2.55,a+3.75,a+5.0])pier(x,rt+6.9,-1.9,.17,1.72,3.6);
   slab(a+1.05,rt+8.54,-2.17,4.35,.27,4.16);
   win(a+1.38,1.72,rt+7.05,rt+8.5,3.76);
   win(a+.39,2.27,rt+.76,rt+2.61,5.7);
   for(const z of [-2.82,-1.85,-.88])pier(4.09,0,z,1.0,rt+.65,.28);
  }
 }

 function addBoulder(x,y,z,rx,rz,h,seed,col,put){
  const ring=(scale,level)=>Array.from({length:6},(_,i)=>{
   const a=i/6*TAU+R(seed+1)*.52,k=(.81+R(seed+i*11)*.36)*scale;
   return [x+Math.cos(a)*rx*k,y+h*level,z+Math.sin(a)*rz*k];
  });
  const a=ring(1,0),b=ring(.82,.62),t=ring(.48,1);
  for(let i=0;i<6;i++){
   const j=(i+1)%6,n=[(a[i][0]+a[j][0])/2-x,.3,(a[i][2]+a[j][2])/2-z];
   put([a[i],a[j],b[j],b[i]],dk(col,.73+R(seed+i*17)*.32),n);
   put([b[i],b[j],t[j],t[i]],dk(col,.88+R(seed+i*19)*.26),n);
  }
  put(t,dk(col,1.1),[0,1,0]);
 }
 const hotSite=e=>!e.cold&&(e.desert||e.lava||e.world==='ocean');
 const shoreline=x=>.68*Math.cos(x*.235)+.31*Math.sin(x*.59);
 const beachFloor=(x,z)=>clamp((shoreline(x)-z)*.12,-4,.9);
 function groveFloor(x,z){return Math.sin(x*.22)*.42+Math.sin(z*.26+x*.14)*.48}
 function conifer(L,x,y,z,h,r,seed){
  const B={faces:L};box(B,x-.12,y,z-.12,x+.12,y+h*.63,z+.12,[94,65,41],'tree');
  for(const [j,l] of [.24,.46,.66].entries()){
   const radius=r*(1-j*.25),cy=y+h*l,N=6;
   for(let i=0;i<N;i++){
    const a=i/N*TAU,b=(i+1)/N*TAU;
    faceTo(L,[[x+Math.cos(a)*radius,cy,z+Math.sin(a)*radius],[x+Math.cos(b)*radius,cy,z+Math.sin(b)*radius],[x+h*.028,Math.min(y+h,cy+h*.41),z]],dk([55,109,66],.7+R(seed+i*17+j*31)*.42), 'tree',[Math.cos((a+b)/2),.4,Math.sin((a+b)/2)]);
   }
  }
 }
 function enterLandscape(kind){
  const sc=S;if(!sc||sc.landscape)return;
  const sea=kind==='spiaggia',seed=sc.env.seed,L=[],obs=[];
  const old={cam:sc.cam,walk:sc.walk,outside:sc.outside,env:sc.env};
  sc.landscape={kind,sea,old,faces:L,obs,swim:false,dive:0,rings:[],step:0};
  sc.env={...sc.env,coast:sea,seaStack:sea};
  sc.cam={x:0,y:sea?2.45:1.75,z:sea?-7.4:-9,yaw:0,pitch:sea?-.08:-.03};
  sc.outside=true;sc.walk=null;root.classList.add('landscape','out');root.classList.remove('walking');
  if(sea){
   for(let j=0;j<12;j++)for(let i=0;i<20;i++){
    const x=-25+i*2.5,xx=x+2.5,v=j===0?.12: j*1.65,vv=j===0?1.65:(j+1)*1.65;
    const P=(u,d)=>[u,beachFloor(u,shoreline(u)-d),shoreline(u)-d];
    const col=j===0?[153,137,111]:j===1?[189,159,115]:[217,181,125];
    faceTo(L,[P(x,v),P(xx,v),P(xx,vv),P(x,vv)],dk(col,.92+R(seed+i*47+j*71)*.14),'ground',[0,1,0]);
   }
   for(let i=0;i<28;i++){
    const side=i%2?1:-1,x=side*(8+R(seed+i*131)*19),z=-1-R(seed+i*313)*17;
    const r=.55+R(seed+i*37)*2.1,h=(.6+R(seed+i*71)*2.7)*(Math.abs(x)>14?1.6:1);
    addBoulder(x,beachFloor(x,z)-.1,z,r,r*.75,h,seed+i*103,[122,112,101],(pts,col,n)=>faceTo(L,pts,col,'rock',n));
    if(Math.abs(x)<20)obs.push([x,z,r*.78]);
   }
   // Promontori scuri ai lati della baia, sagome della costa oltre la battigia.
   for(const side of [-1,1])for(let i=0;i<9;i++){
    const x=side*(25+i*3.1),z=5+i*3.8,h=3.5+i*.38;
    addBoulder(x,-.62,z,4.1,5.2,h,seed+i*127+side*71,[91,111,104],(pts,col,n)=>faceTo(L,pts,col,'rock',n));
   }
  }else{
   const P=(x,z)=>[x,groveFloor(x,z),z];
   for(let j=0;j<20;j++)for(let i=0;i<20;i++){
    const x=-30+i*3,z=-27+j*3,trail=Math.abs(x-Math.sin(z*.12)*2.1)<2.9;
    faceTo(L,[P(x,z),P(x,z+3),P(x+3,z+3),P(x+3,z)],dk(trail?[133,111,75]:[79,107,61],.8+R(seed+j*139+i*53)*.24),'ground',[0,1,0]);
   }
   for(let i=0;i<100;i++){
    const x=(R(seed+i*153+1)-.5)*57,z=-24+R(seed+i*731+2)*57;
    const y=groveFloor(x,z),size=.75+R(seed+i*914)*1.3;
    if(Math.abs(x-Math.sin(z*.12)*2.1)<2.5)continue;
    conifer(L,x,y,z,size*3.4,size,seed+i*989);obs.push([x,z,.34+size*.12]);
   }
   addBoulder(3,groveFloor(3,12),12,2.4,1.25,2.1,seed,[106,118,100],(pts,col,n)=>faceTo(L,pts,col,'rock',n));obs.push([3,12,1.45]);
  }
  landscapeUi(sc);
  toast(sea?'Segui la sabbia fino all’acqua · joystick per nuotare':'Segui il sentiero tra i pini o esplora il bosco');
 }
 function exitLandscape(){
  if(!S?.landscape)return;
  const {old}=S.landscape;S.landscape=null;Object.assign(S,old);
  root.classList.remove('landscape');root.classList.toggle('walking',!!S.walk);root.classList.toggle('out',S.outside);
 }
 function stepLandscape(sc,dt){
  const g=sc.landscape,cam=sc.cam;
  const f=(keys.w||keys.ArrowUp?1:0)-(keys.s||keys.ArrowDown?1:0)-joy.y;
  const s=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0)+joy.x;
  const v=dt*(g.swim?2:3)/Math.max(1,Math.hypot(s,f));
  const x=clamp(cam.x+(Math.sin(cam.yaw)*f+Math.cos(cam.yaw)*s)*v,g.sea?-22:-27,g.sea?22:27);
  const z=clamp(cam.z+(Math.cos(cam.yaw)*f-Math.sin(cam.yaw)*s)*v,g.sea?-17:-24,g.sea?52:30);
  const free=(x,z)=>!g.obs.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+.19)**2);
  if(free(x,cam.z))cam.x=x;
  if(free(cam.x,z))cam.z=z;
  const prev=g.swim;
  g.swim=g.sea&&cam.z>shoreline(cam.x)+2;
  if(prev!==g.swim){
   g.dive=0;landscapeUi(sc);
   if(g.swim)toast('🌊 Sei in mare · nuota verso la riva per uscire');
  }
  if(g.dive){g.dive-=dt;if(g.dive<0){g.dive=0;landscapeUi(sc)}}
  const land=g.sea?Math.max(-.24,beachFloor(cam.x,cam.z)):groveFloor(cam.x,cam.z);
  const eye=g.swim?g.dive?-.63:.32:land+1.63;
  cam.y+=(eye-cam.y)*Math.min(1,dt*7);cam.y+=Math.sin(sc.time*(g.swim?4:9))*.004*Math.min(1,Math.hypot(f,s));
  g.step+=dt;
  if(g.swim&&g.step>.22&&Math.hypot(f,s)>.1){g.step=0;g.rings.push({x:cam.x,z:cam.z,age:0})}
  for(const r of g.rings)r.age+=dt;
  g.rings=g.rings.filter(r=>r.age<1.6);
 }
 function drawSurf(c,sc,sun){
  const cam=sc.cam,g=sc.landscape,waves=[],distances=[0,.6,1.3,2.2,3.8,6,9,13,19,28,44,68,110,180];
  const colors=[[131,199,179],[60,160,151],[20,103,127],[32,99,131],[80,139,159]];
  const wet=(x,d)=>[x,Math.sin(d*1.47-sc.time*2.4+x*.19)*Math.min(.2,.07+d*.016),shoreline(x)+d];
  if(cam.y<-.12){
   const grad=c.createLinearGradient(0,0,0,RH);grad.addColorStop(0,'#2d99a1');grad.addColorStop(1,'#0c394f');c.fillStyle=grad;c.fillRect(0,0,RW,RH);
   for(let j=0;j<18;j++){const x=((j*.371+sc.time*.018)%1)*RW,y=((j*.617-sc.time*.13%1+1)%1)*RH;c.strokeStyle='#c2efe76e';c.beginPath();c.arc(x,y,1+(j%4),0,TAU);c.stroke()}
   return;
  }
  for(let j=distances.length-2;j>=0;j--)for(let i=0;i<36;i++){
   const x=-126+i*7,xx=x+7,a=distances[j],b=distances[j+1];
   const p=[wet(x,a),wet(xx,a),wet(xx,b),wet(x,b)],cp=clipNear(p.map(q=>toCam(cam,q)));
   if(cp.length<3)continue;
   const shade=.91+.18*Math.sin(a*1.37-sc.time*2.4+x*.2),k=clamp((a<4?a*.36:1+a*.023),0,3.99),i0=Math.floor(k);
   const col=dk(mix(colors[i0],colors[i0+1],k-i0),shade*(.31+.69*sun.dayL));
   const depth=cp.reduce((sum,p)=>sum+Math.hypot(p[0],p[1],p[2]),0)/cp.length;
   waves.push({cp,col,depth});
  }
  waves.sort((a,b)=>b.depth-a.depth);
  for(const o of waves){pathPts(c,o.cp.map(scr));c.fillStyle=rgb(o.col);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.85;c.stroke()}
  for(let j=0;j<4;j++)for(let i=-21;i<21;i++){
   const x=i*1.25,d=.28+j*.68+(.47+Math.sin(sc.time*1.6+x*.23+j))*.23;
   const a=project(cam,wet(x,d)),b=project(cam,wet(x+1.22,d));if(!a||!b)continue;
   c.strokeStyle=rgb([225,249,230],(.68-j*.12)*(.45+sun.dayL*.55));c.lineWidth=Math.max(.65,Math.min(2.2,2.6/a.z));
   c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  for(const o of g.rings){const q=project(cam,[o.x,.015,o.z]);if(!q)continue;const r=F/q.z*(.14+o.age*.41);c.strokeStyle=rgb([215,247,237],.48*(1-o.age/1.6));c.lineWidth=.85;c.beginPath();c.ellipse(q.x,q.y,r,r*.18,0,0,TAU);c.stroke()}
 }
 function drawLandscape(c,sc,sun){
  drawExterior(c,sc,sun);
  const fog=skyColors(sc,sun).hor,g=sc.landscape;
  const faces=g.faces.map(f=>prep(sc,f,true)).filter(Boolean).sort((a,b)=>b.depth-a.depth);
  if(g.sea&&sc.cam.y<-.12){drawSurf(c,sc,sun);return}
  if(g.sea)drawSurf(c,sc,sun);
  for(const it of faces)drawFace(c,sc,sun,it,fog);
  weatherFx(c,sc,sun,fog);
 }
 const landscapeBar=document.createElement('div');
 landscapeBar.id='fzLandscape';
 landscapeBar.innerHTML='<span></span><button type="button" data-action="dive">Immergiti</button><button type="button" data-action="back">Torna al sentiero</button>';
 root.appendChild(landscapeBar);
 landscapeBar.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.action,g=S?.landscape;if(!g)return;
  if(action==='back')exitLandscape();
  else if(action==='dive'&&g.swim){g.dive=g.dive?0:8;landscapeUi(S)}
 });
 function landscapeUi(sc){
  const g=sc.landscape;
  landscapeBar.querySelector('[data-action=back]').textContent=g.old.walk?'Torna al sentiero':'Torna alla fortezza';
  landscapeBar.querySelector('span').textContent=g.sea?(g.swim?'Mare aperto · nuota verso la riva per uscire':'Spiaggia · cammina fino al mare'):'Bosco · esplora a piedi';
  const dive=landscapeBar.querySelector('[data-action=dive]');dive.style.display=g.swim?'':'none';
  dive.textContent=g.dive?'Riemergi':'Immergiti';
 }

 function openFortress(si,pi,{classic=false}={}){
  const site=siteFor(si,pi);if(!site)return;
  if(S)closeFortress();
  partyBtn.textContent='🎉 Invita amici';
  if(!classic)state.fortressHome??=homeFortressKey();
  const env={...site.env};
  S=makeScene({...site,env});S.si=si;S.pi=pi;
  S.variant=classic?null:modularKind(si,pi,env);
  if(S.variant){
   buildModules(S);S.cam={x:0,y:1.62,z:-1.27,yaw:0,pitch:0};S.day=.40;
   if(hotSite(env)||S.variant==='bosco'){
    S.weather.storm=env.world==='ocean'?.32:.16;S.weather.target=S.weather.storm;S.weather.next=34;
   }
  }
  resize();
  S.orb={yaw:-2.45,el:site.env.seaStack?.26:.22,dist:site.env.seaStack?23:21,idle:99,t:0};S.ocam={x:0,y:0,z:0,yaw:0,pitch:0};
  root.querySelector('#fztitle').innerHTML='🏔️ Fortezza della solitudine<small></small>';
  root.classList.add('on');setOutside(true);
  Snd.start();last=0;if(!raf)raf=requestAnimationFrame(frame);
  muteGame(true); // nella fortezza tace la colonna sonora: suona solo il jukebox
  try{if(!state.fortressVisits)state.fortressVisits={};state.fortressVisits[si+':'+pi]=(state.fortressVisits[si+':'+pi]||0)+1}catch(e){}
 }
 function homeFortressKey(){
  const sites=[state.fortressHome,...Object.keys(state.fortressVisits||{})];
  const known=sites.find(key=>{
   if(typeof key!=='string')return false;
   const [si,pi]=key.split(':').map(Number),world=systems[si]?.planets[pi];
   return world&&!world.gone;
  });
  if(known)return known;
  for(const sys of [systems[0],systems[state.system]]){
   const world=sys?.planets.find(p=>!p.gone&&!p.atmosphereOnly&&p.population>0);
   if(world)return sys.id+':'+world.id;
  }
  return null;
 }
 function returnToFortress(){
  if((battle&&!battle.result)||novelSceneRun){toast('Termina prima lo scontro o la scena');return}
  const destination=homeFortressKey();
  if(!destination){toast('Nessuna Fortezza della solitudine disponibile');return}
  const [si,pi]=destination.split(':').map(Number);
  window.walkStop?.();close();
  openFortress(si,pi,{classic:true});setOutside(false);
  state.fortressHome=destination;
 }
 const fortressButton=$('quickDrone');
 fortressButton.id='quickFortress';
 fortressButton.title='Fortezza della solitudine';
 fortressButton.setAttribute('aria-label',fortressButton.title);
 fortressButton.innerHTML='<span class="mission-symbol">🏔️</span>';
 fortressButton.onclick=returnToFortress;

 const baseOpenMenu=openMenu;
 openMenu=function(key,show,html){
  if(key==='minidrones'){
   html=html.replace('Tocca il pulsante ✣ sulla mappa del sistema per ordinare un viaggio. ','')
    .replace('<div class="chips">','<div class="chips">'+btn('✣ Lancia minidroni',()=>{
     state.mode='system';close();quickLaunchDrones();
    }));
  }
  return baseOpenMenu.call(this,key,show,html);
 };
 function closeFortress(){if(!S)return;try{if(S.pool){window.__fzPool&&window.__fzPool.stop();root.classList.remove('pool')}}catch(e){}try{carried=null;carryBtn.style.display='none';stopJ();juke.classList.remove('on');talkEl.classList.remove('on');closeBook();shelfEl.classList.remove('on');standBtn.style.display='none';joyEl.style.display=''}catch(e){}S=null;moduleAction.hidden=true;moduleAction.style.display='none';moduleRoom.hidden=true;try{window.__fzArcadeClose&&window.__fzArcadeClose()}catch(e){}muteGame(false);root.classList.remove('on','photo','out','landscape','walking');beachAction.style.display='none';Snd.stop();if(raf)cancelAnimationFrame(raf);raf=0;joy.x=joy.y=0}
 /* ───────── v6.5 · regia: i personaggi delle storie in carne e ossa nella Fortezza ─────────
    Gli attori sono persone 3D come quelle della festa (con l'aspetto dei loro volti), camminano lungo un percorso,
    parlano (bocca che si muove e nuvoletta), si girano verso di te; la telecamera si sposta da sola quando serve.
    Ping pong vero al tavolo della galleria: la pallina vola, tocchi lo schermo quando arriva per rispondere. */
 const SG={cam:null,pong:null};
 const flY=l=>l===1?ROOM.h:0;
 function stepWalkP(p,dt){
  if((p.g.kind==='hostage'&&p.talkUntil)||!p.path?.length){if(p.walkPh){p.walkPh=0}return}
  const q=p.path[0],dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz);
  if(d<.05){p.path.shift();if(!p.path.length){p.walkPh=0;const e=p.pathEnd||{};if(e.yaw!=null)p.yaw=e.yaw;if(e.pose)p.pose=e.pose;if(e.act)p.act=e.act;p.pathEnd=null;try{e.done&&e.done()}catch(_){}}return}
  const stp=Math.min(d,dt*1.15);p.x+=dx/d*stp;p.z+=dz/d*stp;let a=Math.atan2(dx,dz)-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));p.yaw+=a*Math.min(1,dt*8);p.walkPh=(p.walkPh||0)+dt*7.5;p.pose='stand';
 }
 function stagePerson(key,opt){
  if(!S)return null;opt=opt||{};const id='st:'+key;let p=(S.people||[]).find(q=>q.id===id);
  if(p){if(p.fade<0){p.fade=1}return p}
  const m=typeof novelCast!=='undefined'&&novelCast[key];if(!m)return null;
  const g={id,key,name:m.name,kind:'story',species:m.species??3,seed:m.seed,role:m.role};
  const c=S.cam,lvl=opt.lvl??(S.level||0),d=opt.dist||1.35,ang=c.yaw+(opt.side||0);
  let x=opt.x??c.x+Math.sin(ang)*d,z=opt.z??c.z+Math.cos(ang)*d;
  const inGal=c.x<ROOM.x0+.2&&lvl===0;x=clamp(x,(inGal?GAL.x0:ROOM.x0)+.35,(inGal?ROOM.x0-.3:ROOM.x1-.35));z=clamp(z,ROOM.z0+.35,ROOM.z1-.35);
  for(let k=0;k<10;k++){const near=(S.people||[]).some(q=>q.lvl===lvl&&Math.hypot(q.x-x,q.z-z)<.7);if(!near)break;const a2=ang+(k%2?1:-1)*(.45+k*.22);x=clamp(c.x+Math.sin(a2)*(d+k*.08),(inGal?GAL.x0:ROOM.x0)+.35,(inGal?ROOM.x0-.3:ROOM.x1-.35));z=clamp(c.z+Math.cos(a2)*(d+k*.08),ROOM.z0+.35,ROOM.z1-.35)}
  p=mkPerson(g,{x,y:flY(lvl),z,yaw:Math.atan2(c.x-x,c.z-z),lvl,pose:'stand',act:'talk'},0);
  S.people=(S.people||[]).concat(p);return p;
 }
 function camTo(goal,done){if(!S)return;S.sit&&standUp();SG.cam={...goal,done};
  const lv=goal.lvl??S.level??0;if(lv!==(S.level||0)){S.level=lv;S.onSt=false;S.cam.y=flY(lv)+1.62;S.cam.x=goal.x;S.cam.z=goal.z}}
 function lookAtP(p,done){if(!S||!p)return;const c=S.cam,h=p.head||[p.x,p.y+1.55,p.z];camTo({x:c.x,z:c.z,yaw:Math.atan2(h[0]-c.x,h[2]-c.z),pitch:clamp(Math.atan2(h[1]-c.y,Math.hypot(h[0]-c.x,h[2]-c.z)),-.6,.4)},done)}
 function stepStage(dt){
  if(!S)return;const c=S.cam;
  for(const p of S.people||[])if(p.stageTalk&&S.time>p.stageTalk){p.stageTalk=0;p.talkUntil=0}
  const g=SG.cam;
  if(g){const k=Math.min(1,dt*2.6);c.x+=(g.x-c.x)*k;c.z+=(g.z-c.z)*k;let a=g.yaw-c.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));c.yaw+=a*k;if(g.pitch!=null)c.pitch+=(g.pitch-c.pitch)*k;
   g.t=(g.t||0)+dt;if((Math.hypot(g.x-c.x,g.z-c.z)<.08&&Math.abs(a)<.05)||g.t>3){SG.cam=null;try{g.done&&g.done()}catch(e){console.error(e)}}}
  if(SG.pong)stepPong(dt);
 }
 /* ── ping pong ── */
 const PT=()=>({x:-4.85,y:.76,z0:-2.25,z1:.49});
 let pongPad=null;
 function pongSound(k){try{const ctx=Snd.ctxRef(),bus=Snd.inBusRef();if(!ctx||!bus)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(k==='table'?1700:k==='net'?500:1100,t);o.frequency.exponentialRampToValueAtTime(k==='table'?900:600,t+.05);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.1)}catch(e){}}
 function startPong(key,opt,done){
  if(!S)return;const T=PT(),p=stagePerson(key,{lvl:0,x:T.x+.6,z:T.z0-.4});if(!p)return;
  const dz=(GAL.dz0+GAL.dz1)/2;p.path=(p.x>ROOM.x0-.2?[[ROOM.x0+.45,dz],[ROOM.x0-.6,dz]]:[]).concat([[T.x+.75,T.z0-.45],[T.x+.2,T.z0-.45]]);p.pathEnd={yaw:0,pose:'stand',act:'pong'};p.lvl=0;p.y=0;
  camTo({x:T.x,z:T.z1+.75,yaw:PI,pitch:-.32,lvl:0});
  SG.pong={p,key,me:0,op:0,to:opt?.to||5,t:-2.2,shot:null,state:'wait',server:'op',rally:0,swing:0,done,names:opt?.names||['Tu',(novelCast[key]?.name||'').split(' ')[0]],quips:opt?.quips||{}};
  if(!pongPad){pongPad=document.createElement('div');pongPad.id='fzpongpad';pongPad.style.cssText='position:absolute;inset:60px 0 0 0;z-index:5;display:none;touch-action:none';root.appendChild(pongPad);
   pongPad.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(SG.pong){SG.pong.tapAt=S.time;SG.pong.swing=1}})}
  pongPad.style.display='block';hintEl.textContent='Tocca lo schermo quando la pallina arriva da te';hintEl.style.opacity='1';
 }
 function shotFrom(from,to,dur){return {from,to,t:0,dur,bz:from[2]+(to[2]-from[2])*.62}}
 function ballAt(sh){const k=clamp(sh.t/sh.dur,0,1),T=PT(),x=sh.from[0]+(sh.to[0]-sh.from[0])*k,z=sh.from[2]+(sh.to[2]-sh.from[2])*k,kb=.62;
  let y;if(k<kb){const u=k/kb;y=sh.from[1]+(T.y+.02-sh.from[1])*u+Math.sin(u*PI)*.22}else{const u=(k-kb)/(1-kb);y=T.y+.02+(sh.to[1]-T.y-.02)*u+Math.sin(u*PI)*.18}
  return [x,y,z]}
 function stepPong(dt){
  const G=SG.pong,T=PT(),c=S.cam,p=G.p;G.t+=dt;G.swing=Math.max(0,G.swing-dt*4);p.swing=Math.max(0,(p.swing||0)-dt*4);
  c.x+=(T.x-c.x)*Math.min(1,dt*3);c.z+=(T.z1+.75-c.z)*Math.min(1,dt*3);{let a=PI-c.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));c.yaw+=a*Math.min(1,dt*3);c.pitch+=(-.3-c.pitch)*Math.min(1,dt*3)}
  const meP=[T.x+.12,T.y+.22,T.z1+.18],opP=()=>[p.x+.18,T.y+.22,T.z0-.12];
  const say=(t)=>{p.say=t;p.sayUntil=S.time+2.2};
  if(G.state==='wait'){if(G.t>0&&(!p.path||!p.path.length)){G.state='play';G.rally=0;
    if(G.server==='op'){p.swing=1;G.shot=shotFrom(opP(),[T.x+(Math.random()-.5)*.6,T.y+.2,T.z1+.2],1.05);G.dir='me'}
    else{G.shot=shotFrom(meP,[T.x+(Math.random()-.5)*.6,T.y+.2,T.z0-.15],1.0);G.dir='op';G.swing=1}
    pongSound('hit')}return}
  if(G.state==='point'){if(G.t>1.3){if(G.me>=G.to||G.op>=G.to){finishPong();return}G.state='wait';G.t=-.4;G.server=G.server==='op'?'me':'op'}if(G.shot){G.shot.t+=dt;G.shot.to[1]-=dt*.6}return}
  const sh=G.shot;const was=sh.t/sh.dur;sh.t+=dt;const k=sh.t/sh.dur;if(was<.62&&k>=.62)pongSound('table');
  if(G.dir==='me'){
   const arrive=sh.dur;
   if(G.tapAt!=null&&Math.abs((G.tapAt-(S.time-sh.t))-arrive)<.32&&k>.75){G.tapAt=null;G.rally++;pongSound('hit');
    const fast=Math.max(.62,1-G.rally*.04);G.shot=shotFrom(ballAt(sh),[T.x+(Math.random()-.5)*.9,T.y+.2,T.z0-.15],fast);G.dir='op';return}
   if(G.tapAt!=null&&k<.6)G.tapAt=null; // troppo presto: ritenta
   if(k>1.35){G.op++;G.state='point';G.t=0;say(G.op>=G.to?(G.quips.win||'Partita!'):pick2(['Mia!','Troppo lenta, eh?','Ops, scusa.','Punto!']))}
  }else{
   if(k>=1){const miss=Math.random()<Math.min(.45,.12+G.rally*.05);
    if(miss){G.me++;G.state='point';G.t=0;sh.to=[sh.to[0]+.3,T.y-.6,sh.to[2]-.9];sh.t=sh.dur*.7;say(G.me>=G.to?(G.quips.lose||'Va bene, hai vinto tu.'):pick2(['No!','Bel colpo!','Ancora!','Ma come hai fatto?']))}
    else{p.swing=1;pongSound('hit');G.rally++;G.shot=shotFrom(opP(),[T.x+(Math.random()-.5)*.7,T.y+.2,T.z1+.2],Math.max(.6,1.05-G.rally*.04));G.dir='me';G.tapAt=null}}
  }
 }
 const pick2=a=>a[Math.floor(Math.random()*a.length)];
 function finishPong(){const G=SG.pong;SG.pong=null;if(pongPad)pongPad.style.display='none';hintEl.style.opacity='0';G.p.act='talk';G.p.pose='stand';try{state.arcadePlays=state.arcadePlays||{};state.arcadePlays[3]=(state.arcadePlays[3]||0)+1}catch(e){}try{G.done&&G.done({me:G.me,op:G.op})}catch(e){}}
 function drawStageFx(c,sc){
  const G=SG.pong;if(!G)return;const T=PT();
  if(G.shot){const b=ballAt(G.shot),q=project(sc.cam,b),sh=project(sc.cam,[b[0],T.y+.005,b[2]]);
   if(sh&&b[2]>T.z0&&b[2]<T.z1){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sh.x,sh.y,Math.max(1,F/sh.z*.02),Math.max(1,F/sh.z*.008),0,0,TAU);c.fill()}
   if(q){c.fillStyle='#fffaf0';c.beginPath();c.arc(q.x,q.y,Math.max(1.5,F/q.z*.02),0,TAU);c.fill()}}
  // la tua racchetta in basso a destra
  const sw=G.swing,px=RW*.72-sw*RW*.2,py=RH*.82-sw*RH*.08;c.save();c.translate(px,py);c.rotate(-.5+sw*.9);c.fillStyle='#5a3a24';c.fillRect(-RW*.012,0,RW*.024,RH*.12);c.fillStyle='#b8202a';c.beginPath();c.ellipse(0,-RH*.03,RW*.07,RH*.06,0,0,TAU);c.fill();c.restore();
  const sy=RH*.17;c.fillStyle='rgba(10,10,14,.65)';c.fillRect(RW/2-70,sy,140,22);c.fillStyle='#ffe2b0';c.font='bold 12px monospace';c.textAlign='center';c.fillText(G.names[0]+' '+G.me+' – '+G.op+' '+G.names[1],RW/2,sy+15);
 }
 /* ───────── v6.7 · autodistruzione: il pulsante rosso nella stanza della grotta ─────────
    Conto alla rovescia con le sirene, poi la telecamera esce: la Fortezza esplode, pareti, vetri e arredi saltano in aria
    (le facce vere della scena volano via ruotando e ricadono), palle di fuoco, fumo e scintille. 5 secondi dopo la fine
    si torna alla mappa stellare: «Ho fatto un brutto sogno». Niente è cambiato davvero: la scena si ricostruisce identica. */
 const boomBtn=document.createElement('button');boomBtn.id='fzboom';boomBtn.textContent='☢ Autodistruzione';boomBtn.style.display='none';root.appendChild(boomBtn);
 {const st=document.createElement('style');st.textContent='#fzboom{position:absolute!important;right:16px!important;bottom:118px!important;left:auto!important;top:auto!important;z-index:6!important;padding:10px 14px!important;background:#5a0a0a!important;border:2px solid #ff4a3a!important;color:#ffd0c8!important;font:bold 13px monospace!important;box-shadow:0 0 14px #ff2a1a88}#fzboom.arm{animation:fzb .5s infinite alternate}@keyframes fzb{to{background:#b01010!important}}';document.head.appendChild(st)}
 boomBtn.addEventListener('click',e=>{e.stopPropagation();if(!S||S.boom)return;
  if(!boomBtn.classList.contains('arm')){boomBtn.classList.add('arm');boomBtn.textContent='☢ Sicuro? Tocca ancora';clearTimeout(boomBtn.t);boomBtn.t=setTimeout(()=>{boomBtn.classList.remove('arm');boomBtn.textContent='☢ Autodistruzione'},3500);return}
  boomBtn.classList.remove('arm');boomBtn.style.display='none';S.boom={t:0,det:false,beep:-1,parts:[],sec:[],ended:false};hintEl.textContent='';});
 const DET=3.4,SEQ=8.5,HOLD=5;
 function boomSound(kind){try{const ctx=Snd.ctxRef();if(!ctx)return;const t=ctx.currentTime,out=ctx.destination,g=v=>{const x=ctx.createGain();x.gain.value=v;return x};
  if(kind==='beep'){const o=ctx.createOscillator(),gg=g(0);o.type='square';o.frequency.setValueAtTime(880,t);o.frequency.setValueAtTime(660,t+.18);gg.gain.setValueAtTime(.0001,t);gg.gain.exponentialRampToValueAtTime(.18,t+.01);gg.gain.exponentialRampToValueAtTime(.0001,t+.38);o.connect(gg);gg.connect(out);o.start(t);o.stop(t+.4);return}
  // detonazione: sotto profondo, colpo di rumore che si apre e si chiude, crepitii
  const o=ctx.createOscillator(),og=g(0);o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(24,t+3.5);og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(kind==='big'?.9:.4,t+.04);og.gain.exponentialRampToValueAtTime(.0001,t+(kind==='big'?4.5:2));o.connect(og);og.connect(out);o.start(t);o.stop(t+5);
  const n=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.2);
  const s=ctx.createBufferSource();s.buffer=n;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(5000,t);f.frequency.exponentialRampToValueAtTime(220,t+3);const ng=g(kind==='big'?.8:.35);s.connect(f);f.connect(ng);ng.connect(out);s.start(t);
  try{Snd.thunder(.05,kind==='big'?1.4:.7,0,true)}catch(e){}
 }catch(e){}}
 function detonate(sc){
  const E=[.2,1.4,.1],R2=()=>Math.random();
  for(const f of sc.faces){if(f.kind==='glass'&&R2()<.5){f.gone=1;continue}
   const c=[0,0,0];for(const p of f.pts){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2]}c[0]/=f.pts.length;c[1]/=f.pts.length;c[2]/=f.pts.length;
   const dx=c[0]-E[0],dy=c[1]-E[1],dz=c[2]-E[2],dl=Math.hypot(dx,dy,dz)||1,sp=(5+R2()*11)*(f.shell||f.kind==='outside'?1.15:1);
   const ax=vn([R2()-.5,R2()-.5,R2()-.5]);
   f.boom={p0:f.pts.map(p=>p.slice()),c,v:[dx/dl*sp,dy/dl*sp*.6+5+R2()*7,dz/dl*sp],ax,w:(R2()-.5)*9,delay:R2()*.25}}
  const parts=sc.boom.parts;for(let i=0;i<260;i++){const a=R2()*TAU,b=R2()*PI-PI/2,s2=(R2()<.7?6:14)*(.4+R2()),kind=i<150?'fire':i<220?'smoke':'spark';
   parts.push({p:[E[0]+(R2()-.5)*3,E[1]+(R2()-.5)*2,E[2]+(R2()-.5)*3],v:[Math.cos(a)*Math.cos(b)*s2,Math.abs(Math.sin(b))*s2*.8+(kind==='smoke'?2:3),Math.sin(a)*Math.cos(b)*s2],life:0,max:kind==='smoke'?5+R2()*4:kind==='spark'?1.2+R2():1+R2()*1.6,kind,r:kind==='smoke'?1.2+R2()*1.5:.8+R2()*1.4})}
  sc.weather.flash=1;boomSound('big');
 }
 function rot(p,ax,a){const c=Math.cos(a),s=Math.sin(a),d=vd(ax,p),x=vx(ax,p);return [p[0]*c+x[0]*s+ax[0]*d*(1-c),p[1]*c+x[1]*s+ax[1]*d*(1-c),p[2]*c+x[2]*s+ax[2]*d*(1-c)]}
 function stepBoom(dt){
  const sc=S,B=sc&&sc.boom;if(!B)return;B.t+=dt;
  if(!B.det){const sec=Math.floor(B.t);if(sec!==B.beep&&B.t<DET){B.beep=sec;boomSound('beep')}
   if(B.t>=DET-.4&&!B.out){B.out=true;if(sc.walk){sc.walk=null;root.classList.remove('walking')}sc.outside=true;sc.cam=sc.ocam;root.classList.add('out');sc.orb.dist=32;sc.orb.el=.2;sc.orb.idle=0;orbitCam(sc)}
   if(B.t>=DET){B.det=true;B.t0=B.t;detonate(sc);[1.1,1.9,2.8].forEach(k=>B.sec.push({at:B.t+k,done:false}))}}
  if(B.det){const tau=B.t-B.t0;
   for(const f of sc.faces){const b=f.boom;if(!b)continue;const t=Math.max(0,tau-b.delay),pts=[];
    for(const p of b.p0){const r=rot([p[0]-b.c[0],p[1]-b.c[1],p[2]-b.c[2]],b.ax,b.w*t);pts.push([b.c[0]+r[0]+b.v[0]*t,b.c[1]+r[1]+b.v[1]*t-4.9*t*t,b.c[2]+r[2]+b.v[2]*t])}
    f.pts=pts;f.n=normalOf(pts)}
   for(const s2 of B.sec)if(!s2.done&&B.t>=s2.at){s2.done=true;boomSound('small');sc.weather.flash=.6;const E=[(Math.random()-.5)*6,Math.random()*3,(Math.random()-.5)*5];for(let i=0;i<60;i++){const a=Math.random()*TAU,s3=3+Math.random()*7;B.parts.push({p:E.slice(),v:[Math.cos(a)*s3,2+Math.random()*6,Math.sin(a)*s3],life:0,max:.8+Math.random(),kind:'fire',r:.6+Math.random()})}}
   for(const q of B.parts){q.life+=dt;q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt;const k=q.kind==='smoke'?.6:q.kind==='spark'?0:1.6;q.v[0]*=1-dt*k;q.v[2]*=1-dt*k;q.v[1]+=(q.kind==='spark'?-9:q.kind==='smoke'?1.2:-.5)*dt;if(q.kind!=='spark')q.r+=dt*(q.kind==='smoke'?1.1:.9)}
   B.parts=B.parts.filter(q=>q.life<q.max);
   // fumo che continua a salire dalle rovine
   if(tau<SEQ+HOLD&&Math.random()<dt*14)B.parts.push({p:[(Math.random()-.5)*6,GY+.3,(Math.random()-.5)*5],v:[(Math.random()-.5)*.6,2+Math.random()*1.5,(Math.random()-.5)*.6],life:0,max:5,kind:'smoke',r:.8+Math.random()});
   if(tau<SEQ&&Math.random()<dt*10)B.parts.push({p:[(Math.random()-.5)*5,GY+.2,(Math.random()-.5)*4],v:[0,1.5,0],life:0,max:.9,kind:'fire',r:.5+Math.random()*.6});
   // scossa della telecamera
   const sh=Math.max(0,1-tau/2.5)*.9;sc.ocam.x+=(Math.random()-.5)*sh;sc.ocam.y+=(Math.random()-.5)*sh;sc.ocam.z+=(Math.random()-.5)*sh;
   if(tau>SEQ+HOLD&&!B.ended){B.ended=true;B.fade=0}
   if(B.ended){B.fade+=dt;if(B.fade>.7){const go=()=>{try{const m={who:'diario',text:'Ho fatto un brutto sogno.'};if(typeof novelScene==='function')novelScene([m],()=>{},'mistero','');else toast('😮‍💨 Ho fatto un brutto sogno.')}catch(e){}};closeFortress();setTimeout(go,600)}}}
 }
 function drawBoomFx(c,sc){
  const B=sc.boom;if(!B)return;const cam=sc.cam;
  if(!B.det){const a=.18+.18*Math.sin(B.t*9);c.fillStyle='rgba(255,20,10,'+a.toFixed(3)+')';c.fillRect(0,0,RW,RH);
   const n=Math.max(1,Math.ceil(3-B.t*3/DET));c.fillStyle='rgba(255,220,210,.95)';c.font='bold '+Math.round(RH*.16)+'px monospace';c.textAlign='center';c.fillText(String(n),RW/2,RH*.5);c.font='bold '+Math.round(RH*.035)+'px monospace';c.fillText('AUTODISTRUZIONE',RW/2,RH*.34);return}
  const tau=B.t-B.t0;
  for(const q of B.parts){if(q.kind!=='smoke')continue;const p=project(cam,q.p);if(!p)continue;const k=Math.sin(Math.PI*q.life/q.max),r=Math.max(2,F/p.z*q.r);const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'rgba(30,26,24,'+(k*.55).toFixed(3)+')');g.addColorStop(1,'rgba(30,26,24,0)');c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2)}
  c.save();c.globalCompositeOperation='lighter';
  if(tau<2.2){const q=project(cam,[.2,1.6,.1]);if(q){const r=F/q.z*(1.5+tau*6),a=Math.max(0,1-tau/2.2);const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'rgba(255,250,220,'+a.toFixed(3)+')');g.addColorStop(.3,'rgba(255,180,80,'+(a*.8).toFixed(3)+')');g.addColorStop(.7,'rgba(220,60,20,'+(a*.45).toFixed(3)+')');g.addColorStop(1,'rgba(120,20,10,0)');c.fillStyle=g;c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill()}}
  for(const q of B.parts){if(q.kind==='smoke')continue;const p=project(cam,q.p);if(!p)continue;const k=1-q.life/q.max,r=Math.max(1,F/p.z*q.r*(q.kind==='spark'?.08:1));
   if(q.kind==='spark'){c.fillStyle='rgba(255,220,150,'+k.toFixed(2)+')';c.fillRect(p.x,p.y,Math.max(1,r),Math.max(1,r));continue}
   const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'rgba(255,230,160,'+(k*.9).toFixed(3)+')');g.addColorStop(.5,'rgba(255,120,40,'+(k*.55).toFixed(3)+')');g.addColorStop(1,'rgba(160,30,10,0)');c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2)}
  c.restore();
  if(tau<.25){c.fillStyle='rgba(255,250,235,'+(1-tau/.25).toFixed(3)+')';c.fillRect(0,0,RW,RH)}
  if(B.ended){c.fillStyle='rgba(0,0,0,'+Math.min(1,B.fade/.7).toFixed(3)+')';c.fillRect(0,0,RW,RH)}
 }
 window.__fzBoom=()=>{if(S&&!S.boom){S.boom={t:0,det:false,beep:-1,parts:[],sec:[],ended:false}}};
 window.__fzWalkAt=k=>{if(!S)return;enterWalk();if(S.walk&&S.walkRoute){S.walk.s=S.walkRoute[S.walkRoute.length-1].s*k;walkCam(S,1)}};
 window.__fzStage={
  scene:()=>S,inside:()=>!!S&&!S.outside,enter(){if(S&&S.pool)exitPool();if(S&&S.outside)setOutside(false)},
  actor:(key,opt)=>stagePerson(key,opt),
  find:key=>S&&(S.people||[]).find(q=>q.id==='st:'+key),
  talk(key,sec,text){const p=stagePerson(key);if(!p)return;p.talkUntil=S.time+999;p.stageTalk=S.time+(sec||3);if(text!=null){p.say=text;p.sayUntil=S.time+(sec||3)}},
  walk(key,path,end){const p=stagePerson(key);if(!p)return;p.path=path.map(v=>v.slice());p.pathEnd=end||null},
  pose(key,o){const p=stagePerson(key);if(p)Object.assign(p,o)},
  remove(key){const p=S&&(S.people||[]).find(q=>q.id==='st:'+key);if(p)p.fade=-1},
  lookAt(key,done){lookAtP(stagePerson(key),done)},
  camTo,pong:startPong,pongActive:()=>!!SG.pong,
  pongSkip(){if(SG.pong){SG.pong.me=SG.pong.to;finishPong()}},
  spots:()=>({pong:PT(),door:[ROOM.x0,(GAL.dz0+GAL.dz1)/2],room:ROOM,gal:GAL,arcade:ARCADE.map(a=>({x:ROOM.x0+1.38,z:a.z,lvl:1}))}),
  hint(t){hintEl.textContent=t;hintEl.style.opacity=t?'1':'0'}
 };
 window.__fzLib={markRead:b=>markRead(b),buildBooks:()=>buildBooks(),openShelf:()=>openShelf(),openBook:i=>{BOOKS=BOOKS||buildBooks();openBook(i)},sitOn:s=>sitOn(s)};window.openFortress=openFortress;window.closeFortress=closeFortress;window.fortressScene=()=>S;window.__fzDuck=on=>{try{Snd.duck(on)}catch(e){}};window.fortressLightning=()=>{if(S)lightning(S)};
})();

