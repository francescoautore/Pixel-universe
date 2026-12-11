/* ═══ v5.9.5 · Navi abbandonate ═══
   Ogni galassia nasconde 3-4 relitti, più scuri e malridotti di qualunque altra nave, alla deriva vicino al bordo
   esterno di un sistema. Si abbordano con torcia e pistola laser: dentro, corridoi bui e creature orribili.
   Se le uccidi tutte il baule nella stiva si apre e porti a casa una tecnologia utile.
   Comandi da sparatutto: levetta sinistra per muoverti, levetta destra per mirare, grilletto accanto alla destra. */
(function(){
 const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
 const hs=n=>{n=(n^61)^(n>>>16);n=Math.imul(n,9);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);n^=n>>>15;return n>>>0};
 const rnd=k=>hs(k|0)/4294967296;
 const NAMES=['Ossario','Lamento','Vedova Grigia','Requiem','Marea Nera','Eco di Ferro','Silenzio Rosso','Carcassa','Ultima Veglia','Sudario','Nostromo Cieco','Orfana','Gola Fredda','Pietà','Lanterna Spenta','Agonia'];
 /* ───────── dove sono: 3-4 per galassia, ai margini dei sistemi ───────── */
 let cache=null;
 function allDerelicts(){
  if(cache&&cache.n===systems.length)return cache.list;
  const groups=new Map();
  for(let i=0;i<systems.length;i++){let g=-1;try{g=galaxyOfSystem(i)}catch(e){}if(!groups.has(g))groups.set(g,[]);groups.get(g).push(i)}
  const list=[];
  for(const [g,ids] of groups){
   let wh=7;const nm=String(systems[0]&&systems[0].name||'');for(let i=0;i<nm.length;i++)wh=(wh*31+nm.charCodeAt(i))|0;
   const base=hs(wh*31+(g+7)*977+4242);
   const n=3+(base%2),pool=ids.slice();
   for(let k=0;k<n&&pool.length;k++){const j=hs(base+k*131)%pool.length,si=pool.splice(j,1)[0];
    const seed=hs(base+si*7919);list.push({id:'d'+g+'_'+si,si,g,seed,name:NAMES[seed%NAMES.length]+' '+(['I','II','III','IV','V','VII','IX'][hs(seed)%7]),ang:rnd(seed+3)*TAU})}
  }
  cache={n:systems.length,list};return list;
 }
 const doneMap=()=>(state.derelictsDone??={});
 function here(){if(state.mode!=='system')return [];const gone=state.derelictGone||{},moved=state.derelictPos||{};return allDerelicts().filter(d=>!gone[d.id]&&(moved[d.id]?moved[d.id].si:d.si)===state.system)}
 function posOf(d){
  const T=state.tow;if(T&&T.kind==='derelict'&&T.id===d.id&&T.pos)return T.pos;
  const mv=state.derelictPos&&state.derelictPos[d.id];if(mv&&mv.si===state.system)return {x:mv.x,y:mv.y};
  if(d._pos&&d._sys===state.system&&d._day===state.day)return d._pos;
  let R=420;try{for(const p of activePlanets(current())){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y)+p.size*systemPlanetScale)}}catch(e){}
  R+=260+rnd(d.seed+9)*160;d._pos={x:Math.cos(d.ang)*R,y:Math.sin(d.ang)*R};d._sys=state.system;d._day=state.day;return d._pos;
 }
 /* ───────── generatore dello scafo: scuro, squarciato, asimmetrico ───────── */
 const sprCache=new Map();
 function hullSprite(d){
  if(sprCache.has(d.id))return sprCache.get(d.id);
  const W=56,H=80,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),r=k=>rnd(d.seed+k*17);
  const pal=[['#17191d','#24272d','#33363c','#3d2a22'],['#141416','#1f2024','#2c2b2e','#402418'],['#121518','#1c2126','#2a3036','#2f2a26']][d.seed%3];
  // scafo: blocchi sovrapposti lungo l'asse, poi rotture
  const segs=5+Math.floor(r(1)*4);let y=6;
  for(let i=0;i<segs;i++){const h=6+Math.floor(r(10+i)*10),w=10+Math.floor(r(20+i)*(i===0?10:26)),x=W/2-w/2+Math.floor((r(30+i)-.5)*6);
   c.fillStyle=pal[1+(i%2)];c.fillRect(x,y,w,h);c.fillStyle=pal[0];c.fillRect(x,y+h-2,w,2);c.fillStyle=pal[3];if(r(40+i)<.6)c.fillRect(x+2+Math.floor(r(41+i)*(w-6)),y+1,3+Math.floor(r(42+i)*5),h-3);
   if(r(50+i)<.55){const ww=6+Math.floor(r(51+i)*10),side=r(52+i)<.5?-1:1;c.fillStyle=pal[2];c.fillRect(side<0?x-ww:x+w,y+2,ww,Math.max(3,h-6))}
   y+=h-1;if(y>H-10)break}
  // motori spenti
  c.fillStyle='#0b0c0e';for(let k=0;k<3;k++)c.fillRect(W/2-9+k*7,Math.min(H-6,y),5,4);
  // squarci: buchi neri e bordi strappati
  c.globalCompositeOperation='destination-out';
  for(let k=0;k<5+Math.floor(r(60)*5);k++){const hx=8+r(61+k)*(W-16),hy=8+r(71+k)*(H-16),hr=2+r(81+k)*5;c.beginPath();for(let a=0;a<8;a++){const rr=hr*(.5+r(91+k*8+a)*.8),aa=a/8*TAU;a?c.lineTo(hx+Math.cos(aa)*rr,hy+Math.sin(aa)*rr):c.moveTo(hx+Math.cos(aa)*rr,hy+Math.sin(aa)*rr)}c.fill()}
  c.globalCompositeOperation='source-atop';
  // ruggine e colature
  for(let k=0;k<40;k++){c.fillStyle=k%3?'rgba(90,45,25,.45)':'rgba(10,10,12,.6)';c.fillRect(Math.floor(r(200+k)*W),Math.floor(r(260+k)*H),1+Math.floor(r(320+k)*2),2+Math.floor(r(380+k)*5))}
  c.globalCompositeOperation='source-over';
  // luci d'emergenza (accese a intermittenza nel disegno)
  const lights=[];for(let k=0;k<4;k++)lights.push({x:10+r(400+k)*(W-20),y:10+r(410+k)*(H-20),red:r(420+k)<.75,ph:r(430+k)*TAU});
  const o={cv,lights,W,H};sprCache.set(d.id,o);return o;
 }
 /* ───────── sulla mappa del sistema ───────── */
 const _draw=draw;
 draw=function(){
  _draw.apply(this,arguments);
  try{
   if(state.mode!=='system')return;const list=here();if(!list.length)return;
   const cam=systemCameraCenter(),z=state.zoom,t=performance.now()/1000,done=doneMap();
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   for(const d of list){
    const p=posOf(d),sx=(p.x-cam.x)*z+W/2,sy=(p.y-cam.y)*z+H/2,sp=hullSprite(d),sc=Math.max(.35,z)*1.25;
    if(sx<-120||sy<-120||sx>W+120||sy>H+120)continue;
    // alone freddo e qualche detrito che le gira attorno
    const g=ctx.createRadialGradient(sx,sy,0,sx,sy,60*sc);g.addColorStop(0,'rgba(70,20,20,.16)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(sx,sy,60*sc,0,TAU);ctx.fill();
    for(let k=0;k<9;k++){const a=t*.05*(k%2?1:-1)+rnd(d.seed+k)*TAU,rr=(30+rnd(d.seed+k*3)*30)*sc;ctx.fillStyle='rgba(60,58,56,.8)';ctx.fillRect(sx+Math.cos(a)*rr,sy+Math.sin(a)*rr*.7,2,2)}
    ctx.save();ctx.translate(sx,sy);ctx.rotate(d.ang+t*.02);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=done[d.id]?.6:1;
    ctx.drawImage(sp.cv,-sp.W/2*sc,-sp.H/2*sc,sp.W*sc,sp.H*sc);
    for(const L of sp.lights){const on=Math.sin(t*2.3+L.ph)>.55&&!done[d.id];if(!on)continue;ctx.fillStyle=L.red?'#ff2a1a':'#5cff8a';ctx.fillRect((L.x-sp.W/2)*sc-1,(L.y-sp.H/2)*sc-1,2*sc,2*sc);
     ctx.globalAlpha=.35;ctx.beginPath();ctx.arc((L.x-sp.W/2)*sc,(L.y-sp.H/2)*sc,5*sc,0,TAU);ctx.fill();ctx.globalAlpha=done[d.id]?.6:1}
    ctx.restore();
    ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle=done[d.id]?'rgba(160,160,160,.7)':'rgba(255,120,110,.9)';ctx.fillText((done[d.id]?'☠ ':'☠ ')+d.name+(done[d.id]?' · saccheggiata':''),sx,sy+sp.H/2*sc+12);
   }
   ctx.restore();
  }catch(e){}
 };
 // tocco sulla nave abbandonata (prima della gestione normale della mappa)
 let down=null;
 C.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}},true);
 C.addEventListener('pointerup',e=>{
  const d0=down;down=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10)return;
  if(state.mode!=='system'||(typeof battle!=='undefined'&&battle&&!battle.result))return;
  const r=C.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,cam=systemCameraCenter(),z=state.zoom;
  for(const d of here()){const p=posOf(d),dx=(p.x-cam.x)*z+W/2-sx,dy=(p.y-cam.y)*z+H/2-sy;if(Math.hypot(dx,dy)<Math.max(26,40*Math.max(.35,z))){e.stopImmediatePropagation();e.preventDefault();menu(d);return}}
 },true);
 function menu(d){
  const p=posOf(d),dist=Math.hypot(state.x-p.x,state.y-p.y),done=doneMap()[d.id];
  const html='<h2>☠ '+d.name+'</h2><p>Una nave abbandonata alla deriva ai margini del sistema. Lo scafo è squarciato, le luci d’emergenza lampeggiano ancora. Dai sensori arrivano rumori che non sono del metallo.</p>'+
   (done?'<p class="muted">L’hai già ripulita: nella stiva non resta niente.</p>':'<p class="muted">Dentro: corridoi bui e creature ostili. Se le elimini tutte, il baule nella stiva è tuo.</p>')+
   '<div class="actions">'+(dist<320&&!(state.tow&&state.tow.id===d.id)?'<button onclick="__towHook(\'derelict\',\''+d.id+'\')">🪝 Aggancia col cavo e traina</button>':'')+(dist<300?'<button onclick="__derBoard(\''+d.id+'\')">🔦 Abborda con torcia e pistola laser</button>':'<button onclick="__derGo(\''+d.id+'\')">🚀 Avvicinati per abbordare</button>')+'</div>';
  openMenu('derelict:'+d.id,()=>menu(d),html);
 }
 const byId=id=>allDerelicts().find(d=>d.id===id);
 window.__derGo=id=>{const d=byId(id);if(!d)return;const p=posOf(d);setTarget({x:p.x+Math.cos(d.ang+.6)*120,y:p.y+Math.sin(d.ang+.6)*120},'derelict',id)};
 window.__derPos=id=>{const d=byId(id);return d?posOf(d):null};window.__derById=byId;window.__derSprite=d=>hullSprite(d);
 window.__derArrive=id=>{const d=byId(id);if(d)menu(d)};
 /* v5.9.8 · squadra d'abbordaggio: fino a 3 tra equipaggio armato, guardie dell'hangar e creature di bordo */
 function squadCandidates(){
  const out=[];
  try{for(const sh of state.ships){if(sh.escortLease)continue;
   (sh.crew?.members||[]).forEach((m,i)=>{if(out.filter(o=>o.kind==='crew').length<12)out.push({key:'c:'+sh.uid+':'+i,kind:'crew',name:m.name,sub:(m.role||'Equipaggio')+' · '+sh.name,seed:m.seed||hs(i+7)})});
  }}catch(e){}
  try{if(state.ships.some(sh=>!sh.escortLease&&moduleLevel(sh,'hangar')>0))['Vega','Rourke','Nakamura'].forEach((n,i)=>out.push({key:'g:'+i,kind:'guard',name:'Guardia '+n,sub:'Squadra di sicurezza dell’hangar',seed:9100+i}))}catch(e){}
  try{for(const sh of state.ships){if(sh.escortLease)continue;for(const cr of (biologicalStorage(sh).creatures||[])){let busy=false;try{busy=creatureBusy(sh.uid,cr.id)}catch(e){}if(busy)continue;
   out.push({key:'b:'+sh.uid+':'+cr.id,kind:'creature',name:cr.name,sub:(cr.trained?'Addestrata':'Non addestrata')+' · '+sh.name,cr,trained:!!cr.trained,seed:cr.seed||cr.id})}}}catch(e){}
  return out;
 }
 window.__derBoard=id=>{const d=byId(id);if(!d)return;const list=squadCandidates();
  if(!list.length){try{close()}catch(e){}start(d,[]);return}
  const ic={crew:'🧑‍🚀',guard:'🛡️',creature:'🧬'};
  const html='<h2>🔦 Squadra d’abbordaggio</h2><p>Scegli fino a <b>3</b> compagni armati che salgono con te sulla '+d.name+'. Durante l’esplorazione puoi mandarne uno pochi metri avanti a farti da scudo (le creature solo se addestrate).</p>'+
   '<div id="dxSquadList" style="display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow:auto">'+list.map((c,i)=>'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-i="'+i+'" onchange="__derSquadLimit(this)"> '+ic[c.kind]+' <span><b>'+c.name+'</b><br><small>'+c.sub+'</small></span></label>').join('')+'</div>'+
   '<div class="actions"><button onclick="__derSquadGo(\''+id+'\')">🔦 Abborda</button><button onclick="__derSquadGo(\''+id+'\',1)">Vai da solo</button></div>';
  window.__derSquadList=list;openMenu('derelictSquad:'+id,()=>window.__derBoard(id),html);
 };
 window.__derSquadLimit=el=>{const on=[...document.querySelectorAll('#dxSquadList input:checked')];if(on.length>3){el.checked=false;toast('Al massimo 3 compagni')}};
 window.__derSquadGo=(id,alone)=>{const d=byId(id);if(!d)return;const list=window.__derSquadList||[];
  const pick=alone?[]:[...document.querySelectorAll('#dxSquadList input:checked')].map(el=>list[+el.dataset.i]).filter(Boolean).slice(0,3);
  try{close()}catch(e){}start(d,pick)};

 /* ═════════ interno: sparatutto horror in prima persona (raycasting) ═════════ */
 const css=document.createElement('style');css.textContent=`
#dx{position:fixed;inset:0;z-index:60;background:#000;display:none;touch-action:none;user-select:none;-webkit-user-select:none}
#dx.on{display:block}
#dxcv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#dxtop{position:absolute;left:10px;right:10px;top:10px;display:flex;justify-content:space-between;align-items:center;color:#d6e2f6;font:12px monospace;pointer-events:none}
#dxtop b{background:rgba(6,12,28,.72);border:1px solid #2a4a7a;border-radius:8px;padding:5px 9px;font-weight:normal}
#dx button{all:unset;cursor:pointer;color:#dde8ff;background:rgba(8,16,36,.74);border:2px solid #3a5a8a;border-radius:12px;padding:7px 11px;font:13px monospace;text-align:center;pointer-events:auto}
.dxstick{position:absolute;bottom:34px;width:132px;height:132px;border-radius:50%;background:rgba(10,18,40,.32);border:2px solid rgba(120,160,255,.45);touch-action:none}
.dxstick i{position:absolute;left:38px;top:38px;width:56px;height:56px;border-radius:50%;background:rgba(120,160,255,.45);border:2px solid #cfe0ff;pointer-events:none}
#dxL{left:20px}#dxR{right:20px;display:none!important}
#dx button::before,#dx button::after{display:none!important}
#dxF{position:absolute;right:164px;bottom:58px;width:72px;height:72px;border-radius:50%;text-align:center;font:30px/72px monospace;background:rgba(16,32,80,.82);border:2px solid #7fa8ff;touch-action:none;cursor:pointer}
#dxF:active{background:rgba(220,60,40,.9)}
#dxAct{position:absolute!important;left:50%;bottom:190px;transform:translateX(-50%);display:none}
#dxSend{position:absolute;right:168px;bottom:144px;display:none;color:#dde8ff;background:rgba(8,16,36,.8);border:2px solid #3a5a8a;border-radius:12px;padding:7px 11px;font:13px monospace;cursor:pointer}
#dxPick .pk{color:#dde8ff;background:rgba(8,16,36,.86);border:2px solid #3a5a8a;border-radius:12px;padding:7px 11px;font:13px monospace;cursor:pointer}
#dxPick{position:absolute;right:12px;bottom:190px;display:none;flex-direction:column;gap:6px;align-items:flex-end}
#dxPick.on{display:flex}
#dxSquad{position:absolute;left:12px;top:150px;color:#d6e2f6;font:11px monospace;line-height:1.5;text-shadow:0 0 4px #000;pointer-events:none}
#dxMsg{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);color:#d8e6ff;font:15px monospace;text-align:center;text-shadow:0 0 8px #000;pointer-events:none;opacity:0;transition:opacity .4s;width:86%}
`;document.head.appendChild(css);
 const root=document.createElement('div');root.id='dx';
 root.innerHTML='<canvas id="dxcv"></canvas><div id="dxtop"><span></span><span style="display:flex;gap:6px;align-items:center"><b id="dxhp"></b><b id="dxleft"></b><button id="dxX">🚪 Fuggi</button></span></div><div id="dxMsg"></div><button id="dxAct"></button><div id="dxSend" role="button">➡️ Avanti</div><div id="dxPick"></div><div id="dxSquad"></div><div class="dxstick" id="dxL"><i></i></div><div id="dxF" role="button" title="Spara">🔫</div><div class="dxstick" id="dxR"><i></i></div>';
 document.body.appendChild(root);
 const cv=root.querySelector('#dxcv'),dc=cv.getContext('2d'),msgEl=root.querySelector('#dxMsg'),actBtn=root.querySelector('#dxAct');
 // levette: sinistra = movimento, destra = mira; il grilletto spara (tienilo premuto per raffiche)
 function stick(el,out){let id=null;const k=el.querySelector('i');
  const set=e=>{const b=el.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),R=b.width/2-12;if(m>R){dx*=R/m;dy*=R/m}out.x=dx/R;out.y=dy/R;k.style.transform='translate('+dx+'px,'+dy+'px)'};
  el.addEventListener('pointerdown',e=>{id=e.pointerId;el.setPointerCapture(id);set(e);e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e)});
  const end=e=>{if(e.pointerId!==id)return;id=null;out.x=out.y=0;k.style.transform=''};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 }
 window.__twinStick=stick;
 const mv={x:0,y:0},aim={x:0,y:0},keys={};let trig=false;
 stick(root.querySelector('#dxL'),mv);stick(root.querySelector('#dxR'),aim);
 // v6.12 · niente levetta destra: si guarda trascinando il dito sullo schermo, un tocco spara dove hai toccato
 {let sw=null;
  cv.addEventListener('pointerdown',e=>{if(!G)return;sw={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  cv.addEventListener('pointermove',e=>{if(!G||!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,w=cv.getBoundingClientRect().width||360;G.pa+=dx/w*1.8;sw.moved+=Math.abs(dx)+Math.abs(e.clientY-sw.y);sw.x=e.clientX;sw.y=e.clientY});
  const up=e=>{if(!G||!sw||e.pointerId!==sw.id)return;const tap=sw.moved<12&&performance.now()-sw.t<350,r=cv.getBoundingClientRect();
   if(tap&&G.cool<=0){const sx=(e.clientX-r.left)/r.width*2-1;shoot(G.pa+Math.atan(sx*.62),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}sw=null};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{sw=null})}
 const fb=root.querySelector('#dxF');
 fb.addEventListener('pointerdown',e=>{trig=true;fb.setPointerCapture(e.pointerId);e.preventDefault()});
 const fe=()=>{trig=false};fb.addEventListener('pointerup',fe);fb.addEventListener('pointercancel',fe);
 addEventListener('keydown',e=>{if(!G)return;keys[e.key.toLowerCase()]=true;if(e.key===' ')trig=true;if(e.key==='Escape')finish('flee')});
 addEventListener('keyup',e=>{if(!G)return;keys[e.key.toLowerCase()]=false;if(e.key===' ')trig=false});
 root.querySelector('#dxX').addEventListener('click',()=>{if(G)finish(G.won?'won':'flee')});
 actBtn.addEventListener('click',()=>{if(G&&G.act)G.act()});
 const sendBtn=root.querySelector('#dxSend'),pickEl=root.querySelector('#dxPick');
 const canLead=c=>!c.down&&(c.kind!=='creature'||c.trained);
 sendBtn.addEventListener('click',()=>{if(!G)return;const ok=G.squad.filter(canLead);
  if(!ok.length){toast(G.squad.some(c=>c.kind==='creature'&&!c.trained&&!c.down)?'🧬 La creatura non è addestrata: non obbedisce a «avanti»':'Nessuno può andare avanti');return}
  if(ok.length===1){sendAhead(ok[0]);return}
  pickEl.innerHTML=ok.map(c=>'<div class="pk" role="button" data-n="'+G.squad.indexOf(c)+'">'+(c.kind==='creature'?'🧬 ':c.kind==='guard'?'🛡️ ':'🧑‍🚀 ')+c.name.split(' ')[0]+(c.sent?' · richiama':'')+'</div>').join('');pickEl.classList.toggle('on')});
 pickEl.addEventListener('click',e=>{const b=e.target.closest('.pk');if(!b||!G)return;pickEl.classList.remove('on');sendAhead(G.squad[+b.dataset.n])});
 // un compagno avanza di qualche metro nella direzione in cui guardi e tiene la posizione per proteggerti; se è già avanti, torna
 function sendAhead(c){if(!c||c.down)return;
  if(c.sent){c.sent=null;msg('↩️ '+c.name.split(' ')[0]+' torna con te',1400);return}
  const ca=Math.cos(G.pa),sa=Math.sin(G.pa),dir=Math.abs(ca)>Math.abs(sa)?[Math.sign(ca),0]:[0,Math.sign(sa)];
  c.sent={x:Math.floor(c.x)+.5,y:Math.floor(c.y)+.5,dir,cells:0,engaged:false};c.cx=Math.floor(c.x);c.cy=Math.floor(c.y);
  msg((c.kind==='creature'?'🧬 ':'➡️ ')+c.name.split(' ')[0]+' avanza in esplorazione davanti a te',1600)}
 // v5.9.9: l'esploratore segue il corridoio cella per cella; quando vede un alieno si ferma, urla per attirarlo e si difende
 function scoutStep(c){
  const S=c.sent;if(S.engaged||S.hold)return;
  if(Math.hypot(c.x-S.x,c.y-S.y)>.15)return;
  for(const o of G.monsters){if(o.dead)continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<6.5&&los(c.x,c.y,o.x,o.y)){S.engaged=true;
   const n=c.name.split(' ')[0],cry=c.kind==='creature'?'🧬 '+n+' ruggisce e attira le creature!':'📣 '+n+': «Contatto! Qui, venite qui!»';msg(cry,2200);sfx.screech();
   for(const m of G.monsters){if(m.dead)continue;if(Math.hypot(m.x-c.x,m.y-c.y)<9){m.alert=true;m.lure=c}}return}}
  if(S.cells>=14){S.hold=true;msg('📻 '+c.name.split(' ')[0]+': «Qui sembra libero. Tengo la posizione.»',1800);return}
  const ix=Math.floor(S.x),iy=Math.floor(S.y),open=(dx,dy)=>!G.M.g[(iy+dy)*G.M.N+ix+dx];
  let [dx,dy]=S.dir;
  if(!open(dx,dy)){const L=[-dy,dx],Rr=[dy,-dx];const opts=[L,Rr].filter(v=>open(v[0],v[1]));if(opts.length){[dx,dy]=opts[(S.cells+ix)%opts.length]}else{S.hold=true;return}}
  S.dir=[dx,dy];S.x=ix+dx+.5;S.y=iy+dy+.5;S.cells++;
 }

 /* ── audio sintetizzato ── */
 let AC=null;
 function au(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
 function tone(f0,f1,dur,type,vol){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur)}
 function noise(dur,vol,lp){const a=au();if(!a)return;const n=a.sampleRate*dur,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}
 const sfx={laser:()=>tone(1400,180,.18,'square',.06),hit:()=>{noise(.18,.25,900);tone(120,50,.25,'sawtooth',.08)},
  screech:()=>{tone(900,240,.7,'sawtooth',.07);tone(1300,420,.6,'square',.035);noise(.5,.12,3000)},hurt:()=>{noise(.25,.3,500);tone(90,40,.3,'sine',.25)},
  die:()=>{noise(.6,.25,600);tone(200,30,.8,'sawtooth',.08)},chest:()=>{tone(300,600,.3,'triangle',.08);setTimeout(()=>tone(600,1200,.4,'triangle',.07),250)},
  beat:()=>tone(60,40,.18,'sine',.35)};

 /* ── generatori: pianta della nave, pareti, mostri ── */
 function makeMap(seed){
  const N=21,g=new Uint8Array(N*N).fill(1),r=k=>rnd(seed+k*13);let ki=0;
  const st=[[1,1]];g[1*N+1]=0;
  while(st.length){const [x,y]=st[st.length-1],dirs=[[2,0],[-2,0],[0,2],[0,-2]].sort(()=>r(ki++)-.5);let moved=false;
   for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(nx>0&&ny>0&&nx<N-1&&ny<N-1&&g[ny*N+nx]){g[(y+dy/2)*N+x+dx/2]=0;g[ny*N+nx]=0;st.push([nx,ny]);moved=true;break}}
   if(!moved)st.pop()}
  // stanze e passaggi in più, per non avere solo un labirinto
  for(let k=0;k<6;k++){const cx=3+Math.floor(r(500+k)*(N-6)),cy=3+Math.floor(r(600+k)*(N-6));for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)g[y*N+x]=0}
  for(let k=0;k<18;k++){const x=1+Math.floor(r(700+k)*(N-2)),y=1+Math.floor(r(800+k)*(N-2));if(x%2!==y%2)g[y*N+x]=0}
  // pareti: 1 pannelli, 2 grata arrugginita, 3 pannello insanguinato; luci rosse d'emergenza
  for(let i=0;i<N*N;i++)if(g[i]){const v=r(900+i);g[i]=v<.15?3:v<.45?2:1}
  // distanze dall'ingresso (per mettere il baule in fondo e i mostri lontani)
  const dist=bfs(g,N,1,1);let far=0,fx=1,fy=1;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=dist[y*N+x];if(d>far&&d<1e8){far=d;fx=x;fy=y}}
  const reds=[];for(let k=0;k<7;k++){const x=1+Math.floor(r(1000+k)*(N-2)),y=1+Math.floor(r(1100+k)*(N-2));if(!g[y*N+x])reds.push({x:x+.5,y:y+.5,ph:r(1200+k)*TAU})}
  return {N,g,dist,chest:{x:fx+.5,y:fy+.5},reds};
 }
 function bfs(g,N,sx,sy){const d=new Float32Array(N*N).fill(1e9),q=[[sx,sy]];d[sy*N+sx]=0;
  while(q.length){const [x,y]=q.shift(),v=d[y*N+x]+1;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,i=ny*N+nx;if(nx<0||ny<0||nx>=N||ny>=N||g[i])continue;if(d[i]>v){d[i]=v;q.push([nx,ny])}}}return d}
 const TEX=32;
 function makeTex(seed){
  const out=[];
  for(let t=0;t<4;t++){const a=new Uint32Array(TEX*TEX),r=k=>rnd(seed+t*999+k);
   for(let y=0;y<TEX;y++)for(let x=0;x<TEX;x++){
    let v,R,G,B;
    if(t===0){v=46+((x%16===0||y%16===0)?-18:0)+((x%16===2&&y%16===2)||(x%16===13&&y%16===13)?28:0)+r(y*TEX+x)*10;R=v*.78;G=v*.9;B=v*1.12}
    else if(t===1){const bar=(x%4===0||y%8===0);v=bar?30:58+r(y*TEX+x)*14;R=v*.42;G=v*.6;B=v*1.05}
    else if(t===2){v=44+((x%16===0||y%16===0)?-16:0)+r(y*TEX+x)*8;R=v;G=v;B=v+4;const bl=Math.max(0,1-Math.hypot(x-16-r(1)*6,(y-8)*.7)/10)+(y>8&&Math.abs(x-14-r(2)*4)<1.5&&r(y)<.8?.8:0);R+=bl*70;G-=bl*20;B-=bl*20}
    else{v=24+r(y*TEX+x)*10+((x+y)%6===0?8:0);R=v*.8;G=v*.88;B=v*1.12}
    a[y*TEX+x]=(255<<24)|(clamp(B|0,0,255)<<16)|(clamp(G|0,0,255)<<8)|clamp(R|0,0,255)}
   out.push(a)}
  return out;
 }
 function makeMonster(seed,kind){
  const S=32,frames=[];
  const pal=[[[190,170,150],[120,90,80]],[[110,140,100],[60,80,55]],[[150,110,160],[80,55,90]],[[170,80,70],[90,30,30]]][kind%4];
  for(let f=0;f<3;f++){const cv=document.createElement('canvas');cv.width=S;cv.height=S;const c=cv.getContext('2d'),r=k=>rnd(seed+kind*311+k*7);
   if(f===2){ // morto: una pozza di carne
    c.fillStyle='rgb(70,10,8)';c.beginPath();c.ellipse(16,28,13,4,0,0,TAU);c.fill();c.fillStyle='rgb('+pal[1].join(',')+')';for(let k=0;k<6;k++)c.fillRect(6+r(k)*20,24+r(k+9)*5,3,2);frames.push(c.getImageData(0,0,S,S));continue}
   const bw=10+r(1)*6,bh=9+r(2)*6,by=14+(f?1:0);
   // zampe / tentacoli
   c.strokeStyle='rgb('+pal[1].join(',')+')';c.lineWidth=2;for(let k=0;k<4+Math.floor(r(3)*3);k++){const a=Math.PI*.15+k/6*Math.PI*.7,sw=(f?1:-1)*(k%2?2:-2);c.beginPath();c.moveTo(16+Math.cos(a)*bw*.6,by+bh*.4);c.quadraticCurveTo(16+Math.cos(a)*bw*1.1+sw,by+bh*.9,16+Math.cos(a)*bw*1.3+sw,31);c.stroke()}
   // corpo bitorzoluto
   for(let k=0;k<7;k++){const x=16+(r(10+k)-.5)*bw,y=by+(r(20+k)-.5)*bh,rr=3+r(30+k)*5;c.fillStyle='rgb('+pal[k%2?0:1].map(v=>v*(0.8+r(40+k)*.3)|0).join(',')+')';c.beginPath();c.arc(x,y,rr,0,TAU);c.fill()}
   c.fillStyle='rgb('+pal[0].join(',')+')';c.beginPath();c.ellipse(16,by,bw*.75,bh*.6,0,0,TAU);c.fill();
   // occhi: troppi, a caso
   const ne=2+Math.floor(r(50)*5);for(let k=0;k<ne;k++){const x=11+r(51+k)*10,y=by-bh*.35+r(61+k)*bh*.4,er=1+r(71+k)*1.6;c.fillStyle='#f4f0d8';c.beginPath();c.arc(x,y,er,0,TAU);c.fill();c.fillStyle='#c4120a';c.fillRect(x-.6,y-.6,1.3,1.3)}
   // bocca piena di denti
   const mw=6+r(80)*6,my=by+bh*.2;c.fillStyle='#1a0303';c.beginPath();c.ellipse(16,my,mw*.6,2.2+(f?1:0),0,0,TAU);c.fill();c.fillStyle='#efe6c8';for(let k=0;k<6;k++){const x=16-mw*.5+k*mw/5;c.fillRect(x,my-2,1,1.6);c.fillRect(x+.5,my+.8+(f?1:0),1,1.4)}
   // macchie
   for(let k=0;k<10;k++){c.fillStyle='rgba(60,10,10,.5)';c.fillRect(6+r(90+k)*20,8+r(100+k)*18,1,1)}
   frames.push(c.getImageData(0,0,S,S))}
  return frames;
 }
 function chestSprite(open){const cv=document.createElement('canvas');cv.width=32;cv.height=32;const c=cv.getContext('2d');
  c.fillStyle='#1c2a44';c.fillRect(5,16,22,13);c.fillStyle='#2c4068';c.fillRect(5,16,22,3);c.fillStyle='#8a8a90';c.fillRect(5,22,22,2);c.fillRect(10,16,2,13);c.fillRect(20,16,2,13);
  if(open){c.fillStyle='#141e34';c.fillRect(5,10,22,6);c.fillStyle='#8cf0ff';c.fillRect(9,14,14,3)}else{c.fillStyle='#22355a';c.fillRect(4,11,24,6);c.fillStyle='#ffcf5a';c.fillRect(15,18,3,4)}
  return c.getImageData(0,0,32,32)}

 /* ── stato della partita ── */
 let G=null,raf=0,last=0;
 function start(d,squad){
  const M=makeMap(d.seed),tex=makeTex(d.seed),kinds=[0,1,2,3].sort((a,b)=>rnd(d.seed+a)-rnd(d.seed+b)).slice(0,2);
  const monsters=[],free=[];for(let y=1;y<M.N-1;y++)for(let x=1;x<M.N-1;x++)if(!M.g[y*M.N+x]&&M.dist[y*M.N+x]>6)free.push([x,y]);
  const n=6+Math.floor(rnd(d.seed+77)*4);
  for(let k=0;k<n&&free.length;k++){const j=Math.floor(rnd(d.seed+300+k)*free.length),[x,y]=free.splice(j,1)[0],kind=kinds[k%2],big=rnd(d.seed+400+k)<.2;
   monsters.push({x:x+.5,y:y+.5,hp:big?150:70,max:big?150:70,big,kind,sp:(big?1.05:1.5)+rnd(d.seed+500+k)*.5,cd:0,alert:false,ph:rnd(d.seed+600+k)*TAU,dead:0,hurt:0})}
  // il guardiano davanti al baule
  monsters.push({x:M.chest.x,y:M.chest.y-.01,hp:220,max:220,big:true,kind:kinds[0],sp:1.1,cd:0,alert:false,ph:0,dead:0,hurt:0,boss:true});
  const sprites={};for(const k of kinds)sprites[k]=makeMonster(d.seed,k);
  const comps=(squad||[]).map((c,i)=>makeComp(c,i));
  G={d,M,tex,monsters,sprites,squad:comps,beams:[],chestImg:[chestSprite(false),chestSprite(true)],px:1.5,py:1.5,pa:0,hp:100,cool:0,flash:0,shot:0,shake:0,red:0,t:0,won:false,opened:false,distAt:-1,distP:null,scare:4+rnd(d.seed+9)*4,act:null,beat:0,bob:0};
  // guarda verso il primo corridoio libero
  for(const [a,dx,dy] of [[0,1,0],[Math.PI/2,0,1]])if(!M.g[(1+dy)*M.N+1+dx]){G.pa=a;break}
  for(const c of comps){c.x=1.5;c.y=1.5}
  root.classList.add('on');resize();sendBtn.style.display=comps.length?'block':'none';pickEl.classList.remove('on');
  msg('🔦 Sei a bordo della '+d.name+(comps.length?' con '+comps.map(c=>c.name.split(' ')[0]).join(', '):'')+'. Il silenzio non è vuoto.',3500);
  au();sfx.beat();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  try{if(typeof music!=='undefined'&&music&&music.master)window.__dxMusic=music.master.gain.value}catch(e){}
 }
 function humanSprite(guard,seed){const cv=document.createElement('canvas');cv.width=32;cv.height=32;const c=cv.getContext('2d'),suit=guard?'#2c3036':['#3a5578','#5a4a78','#3d6a5a','#6a5a3a'][seed%4],skin=['#e9c3a0','#c98f62','#8d5a3b','#f1d2b6'][(seed>>2)%4];
  c.fillStyle='#1a1a1e';c.fillRect(12,26,3,6);c.fillRect(17,26,3,6);c.fillStyle=suit;c.fillRect(11,14,10,13);c.fillRect(9,15,3,9);c.fillRect(20,15,3,9);
  c.fillStyle=guard?'#40454c':skin;c.fillRect(12,6,8,8);if(guard){c.fillStyle='#ff3a2a';c.fillRect(13,9,6,2)}else{c.fillStyle='#1d1d22';c.fillRect(13,9,2,1);c.fillRect(17,9,2,1)}
  c.fillStyle='#bfc6cf';c.fillRect(11,14,10,2);c.fillStyle='#222';c.fillRect(20,19,7,3);c.fillStyle='#ff6a50';c.fillRect(26,20,2,1);
  c.fillStyle='rgba(255,240,200,.9)';c.fillRect(9,17,2,2);return c.getImageData(0,0,32,32)}
 function creatureSprite(cr){const cv=document.createElement('canvas');cv.width=64;cv.height=64;const c=cv.getContext('2d');try{drawArenaCreature(c,cr,32,60,1.25,1)}catch(e){c.fillStyle='#7a9a6a';c.fillRect(20,30,24,24)}return c.getImageData(0,0,64,64)}
 function makeComp(c,i){
  const o={...c,idx:i,hp:0,max:0,cd:0,sent:null,down:false,x:1.5,y:1.5,sp:2.4,dmg:16,rate:.75,range:7,img:null};
  if(c.kind==='guard'){o.max=110;o.dmg=22;o.rate=.6;o.img=humanSprite(true,c.seed)}
  else if(c.kind==='crew'){o.max=75;o.dmg=16;o.rate=.75;o.img=c.key&&typeof novelCast!=='undefined'&&novelCast[c.key]&&window.__pxPerson?npcImg(c.key):humanSprite(false,c.seed)}
  else{let p=null;try{p=creatureProfile(c.cr)}catch(e){}o.max=Math.round(60+(p?p.endurance*.6:30));o.dmg=Math.round(12+(p?p.force*.45:10));o.sp=2.2+(p?p.speed*.012:.4);o.rate=.85;o.range=.95;o.melee=true;o.img=creatureSprite(c.cr)}
  o.hp=o.max;return o;
 }
 function msg(t,ms){msgEl.textContent=t;msgEl.style.opacity='1';clearTimeout(msg.t);msg.t=setTimeout(()=>{msgEl.style.opacity='0'},ms||2500)}
 function finish(how){
  if(!G)return;const d=G.d;
  try{if(G.opened)state.derelictOpened=(state.derelictOpened||0)+1;window.dispatchEvent(new CustomEvent('pu-derelict',{detail:{id:d.id,how,opened:!!G.opened,custom:!!d.custom}}))}catch(e){}
  if(how==='dead'){const loss=Math.min(Math.floor(state.credits*.05),2500);state.credits-=loss;toast('💀 Sei fuggito a stento dalla '+d.name+(loss?' · −'+loss+' cr in equipaggiamento perso':''))}
  else if(how==='flee'&&!G.opened)toast('🚪 Sei tornato sulla nave: la '+d.name+' è ancora infestata');
  try{for(const c of G.squad){if(c.kind==='creature'&&c.cr){c.cr.xp=(c.cr.xp||0)+(c.down?1:3)+Math.min(4,c.kills||0)}}
   const hurt=G.squad.filter(c=>c.down&&c.kind!=='creature');if(hurt.length)toast('🩹 '+hurt.map(c=>c.name.split(' ')[0]).join(', ')+' ferit'+(hurt.length>1?'i':'o')+': li hai riportati a bordo')}catch(e){}
  G=null;cancelAnimationFrame(raf);root.classList.remove('on');actBtn.style.display='none';sendBtn.style.display='none';pickEl.classList.remove('on');root.querySelector('#dxSquad').textContent='';
  try{save(0,false);updateUI()}catch(e){}
 }
 function openChest(){
  if(!G||G.opened)return;G.opened=true;sfx.chest();doneMap()[G.d.id]=state.day;
  try{window.dispatchEvent(new CustomEvent('pu-derelict-open',{detail:{id:G.d.id,custom:!!G.d.custom}}))}catch(e){}
  const out=[];try{out.push(window.relicLootRaw('ignota',[50,38,12],'tech'))}catch(e){}
  try{out.push(window.relicLootRaw('ignota',[50,38,12],Math.random()<.5?'art':undefined))}catch(e){}
  const c=600+Math.floor(rnd(G.d.seed+5)*1400);state.credits+=c;out.push('+'+c+' cr');
  try{log('☠ Baule della '+G.d.name+': '+out.join(' · '))}catch(e){}
  msg('📦 Il baule si apre: '+out.join(' · '),6000);
  actBtn.textContent='🚀 Torna alla tua nave';G.act=()=>finish('won');
  try{save(0,false)}catch(e){}
 }
 /* ── logica ── */
 const solid=(x,y)=>{const M=G.M,ix=Math.floor(x),iy=Math.floor(y);return ix<0||iy<0||ix>=M.N||iy>=M.N||M.g[iy*M.N+ix]>0};
 function moveBody(o,dx,dy,r){if(!solid(o.x+dx+Math.sign(dx)*r,o.y)&&!solid(o.x+dx+Math.sign(dx)*r,o.y+r*.9)&&!solid(o.x+dx+Math.sign(dx)*r,o.y-r*.9))o.x+=dx;if(!solid(o.x,o.y+dy+Math.sign(dy)*r)&&!solid(o.x+r*.9,o.y+dy+Math.sign(dy)*r)&&!solid(o.x-r*.9,o.y+dy+Math.sign(dy)*r))o.y+=dy}
 function los(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d*4);for(let i=1;i<n;i++){const t=i/n;if(solid(ax+(bx-ax)*t,ay+(by-ay)*t))return false}return true}
 function step(dt){
  const M=G.M;G.t+=dt;G.cool-=dt;G.flash=Math.max(0,G.flash-dt*6);G.red=Math.max(0,G.red-dt*1.6);G.shake=Math.max(0,G.shake-dt*3);
  // mira: levetta destra (o frecce)
  let ax=aim.x;if(keys.arrowleft)ax-=1;if(keys.arrowright)ax+=1;G.pa+=ax*Math.abs(ax)*dt*2.6;
  // movimento: levetta sinistra (o WASD), relativo allo sguardo
  let fx=-mv.y,sx=mv.x;if(keys.w||keys.arrowup)fx+=1;if(keys.s||keys.arrowdown)fx-=1;if(keys.a)sx-=1;if(keys.d)sx+=1;
  const m=Math.hypot(fx,sx);if(m>1){fx/=m;sx/=m}
  const ca=Math.cos(G.pa),sa=Math.sin(G.pa),sp=2.3*dt,p={x:G.px,y:G.py};
  moveBody(p,(ca*fx-sa*sx)*sp,(sa*fx+ca*sx)*sp,.22);G.px=p.x;G.py=p.y;G.bob+=m*dt*9;
  // sparo
  if(trig&&G.cool<=0)shoot();
  // mappa delle distanze dal giocatore (per l'inseguimento)
  const cell=Math.floor(G.py)*M.N+Math.floor(G.px);if(cell!==G.distAt){G.distAt=cell;G.distP=bfs(M.g,M.N,Math.floor(G.px),Math.floor(G.py))}
  let near=99,alive=0;
  for(const o of G.monsters){
   if(o.dead){o.dead+=dt;continue}alive++;o.hurt=Math.max(0,o.hurt-dt*3);
   const dx=G.px-o.x,dy=G.py-o.y,d=Math.hypot(dx,dy);near=Math.min(near,d);
   if(!o.alert&&(d<5.5&&los(o.x,o.y,G.px,G.py)||d<1.6)){o.alert=true;if(G.scare>0){G.scare=0;sfx.screech();G.shake=1;msg('😱 Qualcosa ti ha visto.',1800)}else if(Math.random()<.4)sfx.screech()}
   if(!o.alert){o.ph+=dt;const w=.35*dt;const tx=o.x+Math.cos(o.ph*.7)*w,ty=o.y+Math.sin(o.ph*.9)*w;moveBody(o,tx-o.x,ty-o.y,.3);continue}
   o.cd-=dt;
   // il bersaglio è il più vicino tra te e i compagni in piedi (chi va avanti ti protegge)
   let tgt=null,td=d;if(o.lure&&!o.lure.down&&G.squad.includes(o.lure)){tgt=o.lure;td=Math.hypot(tgt.x-o.x,tgt.y-o.y)}else o.lure=null;
   if(!tgt)for(const c of G.squad){if(c.down)continue;const cd2=Math.hypot(c.x-o.x,c.y-o.y);if(cd2<td-.3&&(cd2<1.2||los(o.x,o.y,c.x,c.y))){td=cd2;tgt=c}}
   if(tgt){if(td>.75){const vx=(tgt.x-o.x)/td,vy=(tgt.y-o.y)/td;moveBody(o,vx*o.sp*dt,vy*o.sp*dt,o.big?.36:.28)}else if(o.cd<=0){o.cd=o.big?1.3:1.0;tgt.hp-=(o.big?18:11)+Math.floor(Math.random()*7);tgt.hurt=1;sfx.hurt();if(tgt.hp<=0){tgt.hp=0;tgt.down=true;tgt.sent=null;msg('⚠️ '+tgt.name.split(' ')[0]+' è a terra!',1800)}}continue}
   if(d>.75){
    let vx=dx/d,vy=dy/d;
    if(!los(o.x,o.y,G.px,G.py)&&G.distP){const ix=Math.floor(o.x),iy=Math.floor(o.y);let best=G.distP[iy*M.N+ix],bx=0,by=0;for(const [ex,ey] of [[1,0],[-1,0],[0,1],[0,-1]]){const v=G.distP[(iy+ey)*M.N+ix+ex];if(v<best){best=v;bx=ex;by=ey}}if(bx||by){vx=(ix+.5+bx-o.x);vy=(iy+.5+by-o.y);const L=Math.hypot(vx,vy)||1;vx/=L;vy/=L}}
    const wob=Math.sin(G.t*3+o.ph)*.35;moveBody(o,(vx-vy*wob)*o.sp*dt,(vy+vx*wob)*o.sp*dt,o.big?.36:.28);
   }else if(o.cd<=0){o.cd=o.big?1.3:1.0;const dmg=(o.big?16:9)+Math.floor(Math.random()*7);G.hp-=dmg;G.red=1;G.shake=.8;sfx.hurt();if(G.hp<=0){G.hp=0;msg('💀 Ti hanno preso. Strisci fino al portello…',2600);const g=G;setTimeout(()=>{if(G===g)finish('dead')},2200);G.dying=true}}
  }
  stepSquad(dt);
  // battito che accelera quando sono vicini
  G.beat-=dt;if(near<4&&G.beat<=0){sfx.beat();G.beat=.25+near*.18}
  if(!alive&&!G.won){G.won=true;msg('🗝️ È finita. Il baule nella stiva ti aspetta.',4000)}
  // azione contestuale: baule
  const dc2=Math.hypot(G.px-M.chest.x,G.py-M.chest.y);
  if(!G.opened&&dc2<1.3){actBtn.style.display='block';if(G.won){actBtn.textContent='📦 Apri il baule';G.act=openChest}else{actBtn.textContent='🔒 Il baule è sigillato: eliminali tutti';G.act=null}}
  else if(G.opened){actBtn.style.display='block'}
  else actBtn.style.display='none';
 }
 function stepSquad(dt){
  const M=G.M,ca=Math.cos(G.pa),sa=Math.sin(G.pa);G.beams=G.beams.filter(b=>(b.t-=dt)>0);
  G.squad.forEach((c,i)=>{
   c.hurt=Math.max(0,(c.hurt||0)-dt*3);if(c.down)return;c.cd-=dt;
   // obiettivo: il punto avanzato oppure un posto dietro di te
   let gx,gy;if(c.sent){scoutStep(c);gx=c.sent.x;gy=c.sent.y}else{const side=(i-(G.squad.length-1)/2)*.55;gx=G.px-ca*.85-sa*side;gy=G.py-sa*.85+ca*side;if(solid(gx,gy)){gx=G.px-ca*.5;gy=G.py-sa*.5}}
   // bersaglio
   let tg=null,td=1e9;for(const o of G.monsters){if(o.dead)continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<(c.melee?5:c.range)&&d<td&&los(c.x,c.y,o.x,o.y)){td=d;tg=o}}
   if(c.melee&&tg&&(c.trained||c.sent||td<2.2)){gx=tg.x;gy=tg.y}
   const dx=gx-c.x,dy=gy-c.y,dl=Math.hypot(dx,dy);
   if(dl>.25){let vx=dx/dl,vy=dy/dl;
    if(!los(c.x,c.y,gx,gy)&&G.distP&&!c.sent){const ix=Math.floor(c.x),iy=Math.floor(c.y);let best=G.distP[iy*M.N+ix],bx=0,by=0;for(const [ex,ey] of [[1,0],[-1,0],[0,1],[0,-1]]){const v=G.distP[(iy+ey)*M.N+ix+ex];if(v<best){best=v;bx=ex;by=ey}}if(bx||by){vx=ix+.5+bx-c.x;vy=iy+.5+by-c.y;const L=Math.hypot(vx,vy)||1;vx/=L;vy/=L}}
    const sp=c.sp*dt*Math.min(1,dl*1.5);moveBody(c,vx*sp,vy*sp,.22)}
   if(tg&&c.cd<=0){
    if(c.melee){if(td<c.range){c.cd=c.rate;tg.hp-=c.dmg;tg.hurt=1;tg.alert=true;sfx.hit()}}
    else{c.cd=c.rate+Math.random()*.2;const hitp=Math.random()<.8;if(hitp){tg.hp-=c.dmg;tg.hurt=1;tg.alert=true}G.beams.push({a:{x:c.x,y:c.y},b:{x:tg.x,y:tg.y},t:.12});tone(1100,240,.12,'square',.025)}
    if(tg.hp<=0&&!tg.dead){tg.dead=.001;c.kills=(c.kills||0)+1;sfx.die();msg('✔ '+c.name.split(' ')[0]+' ne ha abbattuto uno',1300)}
   }
  });
  const sq=root.querySelector('#dxSquad');sq.innerHTML=G.squad.map(c=>(c.kind==='creature'?'🧬 ':c.kind==='guard'?'🛡️ ':'🧑‍🚀 ')+c.name.split(' ')[0]+' '+(c.down?'· a terra':'❤ '+Math.round(c.hp))+(c.sent?' · avanti':'')).join('<br>');
 }
 function shoot(dir,tx,ty){
  const A=dir??G.pa;G.cool=.26;G.flash=1;G.shot=.12;G.shotTo=tx!=null?[tx,ty]:null;sfx.laser();
  // il primo mostro vicino alla mira (il centro, o il punto toccato), davanti al muro
  const wallD=castDist(A);let best=null,bd=1e9;
  for(const o of G.monsters){if(o.dead)continue;const dx=o.x-G.px,dy=o.y-G.py,d=Math.hypot(dx,dy);if(d>wallD+.2)continue;
   let da=Math.atan2(dy,dx)-A;da=((da+Math.PI*3)%TAU)-Math.PI;const tol=Math.atan((o.big?.42:.3)/d);if(Math.abs(da)<tol&&d<bd){bd=d;best=o}}
  G.beam=best?bd:wallD;
  if(best){best.hp-=34;best.hurt=1;best.alert=true;sfx.hit();if(best.hp<=0){best.dead=.001;sfx.die();const left=G.monsters.filter(o=>!o.dead).length;if(left)msg(best.boss?'Il guardiano è a terra.':'Ne restano '+left+'.',1400)}}
 }
 function castDist(a){const M=G.M,dx=Math.cos(a),dy=Math.sin(a);let mx=Math.floor(G.px),my=Math.floor(G.py);const ddx=Math.abs(1/dx),ddy=Math.abs(1/dy);let stx,sty,sdx,sdy;
  if(dx<0){stx=-1;sdx=(G.px-mx)*ddx}else{stx=1;sdx=(mx+1-G.px)*ddx}if(dy<0){sty=-1;sdy=(G.py-my)*ddy}else{sty=1;sdy=(my+1-G.py)*ddy}
  for(let i=0;i<64;i++){if(sdx<sdy){sdx+=ddx;mx+=stx;if(M.g[my*M.N+mx])return sdx-ddx}else{sdy+=ddy;my+=sty;if(M.g[my*M.N+mx])return sdy-ddy}}return 30}
 /* ── resa: raycasting a bassa risoluzione, luce della torcia, sangue e luci d'emergenza ── */
 let RW=180,RH=360,buf=null,u32=null,zb=null,low=document.createElement('canvas'),lc=low.getContext('2d');
 function resize(){const w=innerWidth,h=innerHeight;cv.width=Math.round(w*Math.min(2,devicePixelRatio||1));cv.height=Math.round(h*Math.min(2,devicePixelRatio||1));RW=w>h?320:180;RH=Math.round(RW*h/w);low.width=RW;low.height=RH;buf=lc.createImageData(RW,RH);u32=new Uint32Array(buf.data.buffer);zb=new Float32Array(RW)}
 addEventListener('resize',()=>{if(G)resize()});
 function light(d,sx){ // torcia: forte al centro, cala con la distanza e verso i bordi dello schermo
  const flick=.92+.08*Math.sin(G.t*23)*Math.sin(G.t*7.3),cone=1-Math.min(1,Math.abs(sx-.5)*1.5)**2*.75;
  return clamp(1.15/(1+d*d*.42)*flick*cone,0,1.2)+.015}
 function render(){
  const M=G.M,N=M.N,ca=Math.cos(G.pa),sa=Math.sin(G.pa),fov=.62,plx=-sa*fov,ply=ca*fov,half=RH/2+Math.sin(G.bob)*1.5*Math.min(1,Math.hypot(mv.x,mv.y)+0)+(G.shake?(Math.random()-.5)*G.shake*6:0);
  // soffitto e pavimento: buio che si apre solo vicino
  for(let y=0;y<RH;y++){const fl=y>half,rd=Math.abs(y-half)||1,d=(RH*.5)/rd,L=light(d,.5)*(fl?.55:.32);const base=fl?[24,30,42]:[18,22,30];
   const R=base[0]*L|0,Gc=base[1]*L|0,B=base[2]*L|0,col=(255<<24)|(B<<16)|(Gc<<8)|R;u32.fill(col,y*RW,y*RW+RW)}
  // pareti
  for(let x=0;x<RW;x++){
   const cx=2*x/RW-1,rx=ca+plx*cx,ry=sa+ply*cx;let mx=Math.floor(G.px),my=Math.floor(G.py);const ddx=Math.abs(1/rx),ddy=Math.abs(1/ry);let stx,sty,sdx,sdy,side=0,hit=0;
   if(rx<0){stx=-1;sdx=(G.px-mx)*ddx}else{stx=1;sdx=(mx+1-G.px)*ddx}if(ry<0){sty=-1;sdy=(G.py-my)*ddy}else{sty=1;sdy=(my+1-G.py)*ddy}
   for(let i=0;i<64&&!hit;i++){if(sdx<sdy){sdx+=ddx;mx+=stx;side=0}else{sdy+=ddy;my+=sty;side=1}if(mx<0||my<0||mx>=N||my>=N){hit=1;break}hit=M.g[my*N+mx]}
   const perp=side?sdy-ddy:sdx-ddx,pd=Math.max(.05,perp);zb[x]=pd;
   const lh=Math.round(RH/pd),y0=Math.max(0,Math.round(half-lh/2)),y1=Math.min(RH,Math.round(half+lh/2));
   let wx=side?G.px+pd*rx:G.py+pd*ry;wx-=Math.floor(wx);const tx=Math.floor(wx*TEX),T=G.tex[(hit||1)-1]||G.tex[0];
   let L=light(pd,x/RW)*(side?.78:1);
   // luci rosse d'emergenza che pulsano
   let rr=0;for(const r of M.reds){const hx=(side?G.px+pd*rx:mx+.5),hy=(side?my+.5:G.py+pd*ry),dd=Math.hypot(hx-r.x,hy-r.y);if(dd<2.2)rr+=(1-dd/2.2)*(.5+.5*Math.sin(G.t*3+r.ph))*.8}
   for(let y=y0;y<y1;y++){const ty=Math.floor((y-(half-lh/2))/lh*TEX)&(TEX-1),c=T[ty*TEX+tx];const R=(c&255)*L+rr*120,Gc=((c>>8)&255)*L+rr*10,B=((c>>16)&255)*L+rr*8;u32[y*RW+x]=(255<<24)|(Math.min(255,B)<<16)|(Math.min(255,Gc)<<8)|Math.min(255,R)}
  }
  // sprite: mostri e baule, dal più lontano
  const spr=[];for(const o of G.monsters)spr.push({x:o.x,y:o.y,o});for(const n of G.npcs||[])spr.push({x:n.x,y:n.y,n});spr.push({x:M.chest.x,y:M.chest.y,chest:1});for(const c of G.squad)spr.push({x:c.x,y:c.y,c});
  const inv=1/(plx*sa-ca*ply);
  for(const s of spr)s.d=(s.x-G.px)**2+(s.y-G.py)**2;spr.sort((a,b)=>b.d-a.d);
  for(const s of spr){
   const rx=s.x-G.px,ry=s.y-G.py,tx=inv*(sa*rx-ca*ry),ty=inv*(-ply*rx+plx*ry);if(ty<=.1)continue;
   const sxp=Math.round(RW/2*(1+tx/ty)),o=s.o,cc=s.c,big=o&&o.big?1.45:1,size=Math.round(RH/ty*(s.n?.95:s.chest?.55:cc?(cc.melee?.75:.82):.8*big)),img=s.n?(s.n.talk>G.t&&Math.floor(G.t*7)%2&&s.n.img2?s.n.img2:s.n.img):s.chest?G.chestImg[G.opened?1:0]:cc?cc.img:G.sprites[o.kind][o.dead?2:(Math.floor(G.t*6+o.ph)%2)],IW=img.width,IH=img.height;
   const top=Math.round(half+RH/ty*.5-size*(cc&&cc.down?.35:1)),L=Math.max(s.n?.55:0,light(Math.sqrt(s.d),sxp/RW))*(cc&&cc.down?.5:1)*(s.n&&s.n.talk>G.t?1.15:1),hurt=o?o.hurt:cc?cc.hurt||0:0,squash=cc&&cc.down?.35:1;
   const fade=o&&o.dead?Math.max(0,1-o.dead/6):1;if(fade<=0)continue;
   const ghost=cc&&Math.abs(sxp-RW/2)<size*.75&&Math.sqrt(s.d)<4.5?.28:1; // i compagni non coprono il centro della visuale
   for(let x=Math.max(0,sxp-size/2|0);x<Math.min(RW,sxp+size/2);x++){if(ty>=zb[x])continue;const u=Math.floor((x-(sxp-size/2))/size*IW);if(u<0||u>=IW)continue;
    for(let y=Math.max(0,top);y<Math.min(RH,top+size*squash);y++){const v=Math.floor((y-top)/(size*squash)*IH),i=(v*IW+u)*4,a=img.data[i+3];if(a<40)continue;
     let R=img.data[i]*L+hurt*140,Gc=img.data[i+1]*L,B=img.data[i+2]*L;if(s.chest&&G.won&&!G.opened){R+=20;Gc+=30+20*Math.sin(G.t*4);B+=40}
     if(ghost<1){const q=u32[y*RW+x];R=R*ghost+(q&255)*(1-ghost);Gc=Gc*ghost+((q>>8)&255)*(1-ghost);B=B*ghost+((q>>16)&255)*(1-ghost)}
     u32[y*RW+x]=(255<<24)|(Math.min(255,B*fade)<<16)|(Math.min(255,Gc*fade)<<8)|Math.min(255,R*fade)}}
  }
  lc.putImageData(buf,0,0);
  // raggi laser dei compagni
  if(G.beams.length){const P=(wx,wy)=>{const rx=wx-G.px,ry=wy-G.py,tx=inv*(sa*rx-ca*ry),ty=inv*(-ply*rx+plx*ry);return ty>.15?{x:RW/2*(1+tx/ty),y:half+RH/ty*.05,ty}:null};
   lc.save();lc.globalCompositeOperation='lighter';for(const b of G.beams){const a=P(b.a.x,b.a.y),e=P(b.b.x,b.b.y);if(!a||!e)continue;lc.strokeStyle='rgba(255,90,70,.9)';lc.lineWidth=1;lc.beginPath();lc.moveTo(a.x,a.y);lc.lineTo(e.x,e.y);lc.stroke()}lc.restore()}
  const W2=cv.width,H2=cv.height;dc.imageSmoothingEnabled=false;dc.drawImage(low,0,0,W2,H2);
  // alone della torcia e vignetta
  const g=dc.createRadialGradient(W2/2,H2*.5,W2*.08,W2/2,H2*.5,Math.max(W2,H2)*.62);g.addColorStop(0,'rgba(255,230,180,.07)');g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.92)');dc.fillStyle=g;dc.fillRect(0,0,W2,H2);
  // raggio laser e pistola
  const k=W2/360,gx=W2*.62+Math.sin(G.bob*.5)*6*k,gy=H2*.86+Math.abs(Math.cos(G.bob*.5))*5*k+(G.shot>0?8*k:0);
  if(G.shot>0){G.shot-=1/60;dc.save();dc.globalCompositeOperation='lighter';dc.strokeStyle='rgba(255,70,60,.9)';dc.lineWidth=3*k;dc.beginPath();dc.moveTo(gx-8*k,gy-36*k);dc.lineTo(G.shotTo?W2*G.shotTo[0]:W2/2,G.shotTo?H2*G.shotTo[1]:H2*.5);dc.stroke();dc.strokeStyle='rgba(255,220,200,.9)';dc.lineWidth=1*k;dc.stroke();
   const hx=G.shotTo?W2*G.shotTo[0]:W2/2,hy=G.shotTo?H2*G.shotTo[1]:H2/2,rg=dc.createRadialGradient(hx,hy,0,hx,hy,30*k);rg.addColorStop(0,'rgba(255,120,90,.8)');rg.addColorStop(1,'rgba(255,60,40,0)');dc.fillStyle=rg;dc.fillRect(hx-30*k,hy-30*k,60*k,60*k);dc.restore()}
  dc.fillStyle='#1c1d22';dc.fillRect(gx-14*k,gy-30*k,26*k,60*k);dc.fillStyle='#34363d';dc.fillRect(gx-12*k,gy-40*k,16*k,14*k);dc.fillStyle='#5a5d66';dc.fillRect(gx-11*k,gy-44*k,8*k,6*k);
  dc.fillStyle=G.cool>0?'#ff5a3a':'#ff9a6a';dc.fillRect(gx-2*k,gy-24*k,4*k,10*k);
  if(G.flash>0){dc.fillStyle='rgba(255,140,100,'+(G.flash*.35).toFixed(2)+')';dc.beginPath();dc.arc(gx-7*k,gy-44*k,18*k*G.flash,0,TAU);dc.fill()}
  // mirino
  dc.strokeStyle='rgba(255,200,180,.55)';dc.lineWidth=1.5*k;dc.beginPath();dc.moveTo(W2/2-7*k,H2/2);dc.lineTo(W2/2-2*k,H2/2);dc.moveTo(W2/2+2*k,H2/2);dc.lineTo(W2/2+7*k,H2/2);dc.moveTo(W2/2,H2/2-7*k);dc.lineTo(W2/2,H2/2-2*k);dc.moveTo(W2/2,H2/2+2*k);dc.lineTo(W2/2,H2/2+7*k);dc.stroke();
  // ferite
  if(G.red>0){dc.fillStyle='rgba(150,0,0,'+(G.red*.45).toFixed(2)+')';dc.fillRect(0,0,W2,H2)}
  if(G.hp<35){const p=.18+.12*Math.sin(G.t*6);const vg=dc.createRadialGradient(W2/2,H2/2,W2*.2,W2/2,H2/2,W2*.8);vg.addColorStop(0,'rgba(120,0,0,0)');vg.addColorStop(1,'rgba(120,0,0,'+p.toFixed(2)+')');dc.fillStyle=vg;dc.fillRect(0,0,W2,H2)}
  tracker(W2,H2,k);
  minimap(W2,H2,k);
  // grana
  dc.fillStyle='rgba(255,255,255,.025)';for(let i=0;i<120;i++)dc.fillRect(Math.random()*W2,Math.random()*H2,2,2);
  root.querySelector('#dxhp').textContent='❤ '+Math.max(0,Math.round(G.hp));
  const left=G.monsters.filter(o=>!o.dead).length;root.querySelector('#dxleft').textContent=left?'👁 '+left+' creature':'🗝️ via libera';
 }
 /* ── localizzatore di movimento in stile «Aliens»: ventaglio piccolo e trasparente nell'angolo in alto ──
    un'onda parte ogni 1,4 s; i bersagli in movimento compaiono quando l'onda li raggiunge, il bip sale di tono se sono vicini */
 const TR_RANGE=12,TR_SPAN=Math.PI*.8;
 // minimappa in alto a destra: celle viste (nebbia), orientata con la prua in alto
 function minimap(W2,H2,k){
  const M=G.M,N=M.N;G.seen??=new Uint8Array(N*N);
  if(!(G.mmT=(G.mmT||0)+1)||G.mmT%6===0){const ix=Math.floor(G.px),iy=Math.floor(G.py);
   for(let y=Math.max(0,iy-4);y<=Math.min(N-1,iy+4);y++)for(let x=Math.max(0,ix-4);x<=Math.min(N-1,ix+4);x++){if(G.seen[y*N+x])continue;
    const d=Math.hypot(x+.5-G.px,y+.5-G.py);if(d<1.6)G.seen[y*N+x]=1;else if(d<4.5){const ex=x+.5-(x+.5-G.px)*.55/d,ey=y+.5-(y+.5-G.py)*.55/d;if(los(G.px,G.py,ex,ey))G.seen[y*N+x]=1}}}
  const S=104*k,x0=W2-S-10*k,y0=52*k,cx=x0+S/2,cy=y0+S/2,cell=S/13,c=dc;
  c.save();c.globalAlpha=.85;c.fillStyle='rgba(4,10,22,.72)';c.strokeStyle='rgba(120,170,255,.5)';c.lineWidth=1.2*k;
  c.beginPath();c.rect(x0,y0,S,S);c.fill();c.stroke();c.clip();
  c.translate(cx,cy);c.rotate(-G.pa-Math.PI/2);c.translate(-G.px*cell,-G.py*cell);
  const ix=Math.floor(G.px),iy=Math.floor(G.py);
  for(let y=Math.max(0,iy-10);y<=Math.min(N-1,iy+10);y++)for(let x=Math.max(0,ix-10);x<=Math.min(N-1,ix+10);x++){if(!G.seen[y*N+x])continue;
   c.fillStyle=M.g[y*N+x]?'#24406e':'rgba(60,90,140,.35)';c.fillRect(x*cell,y*cell,cell+.5,cell+.5)}
  c.fillStyle='#5cff8a';c.fillRect(1.15*cell,1.15*cell,cell*.7,cell*.7);
  const ch=M.chest;if(G.seen[Math.floor(ch.y)*N+Math.floor(ch.x)]){c.fillStyle=G.opened?'#7a8a9a':'#ffcf5a';c.fillRect((ch.x-.3)*cell,(ch.y-.3)*cell,cell*.6,cell*.6)}
  for(const q of G.squad){if(q.down)continue;c.fillStyle='#7fd7ff';c.beginPath();c.arc(q.x*cell,q.y*cell,cell*.22,0,TAU);c.fill()}
  c.restore();
  c.save();c.fillStyle='#ffffff';c.translate(cx,cy);c.beginPath();c.moveTo(0,-cell*.55);c.lineTo(cell*.38,cell*.4);c.lineTo(-cell*.38,cell*.4);c.closePath();c.fill();c.restore();
 }
 function tracker(W2,H2,k){
  const T=G.tr??={next:.8,pulse:-1,blips:[]};
  T.next-=1/60;
  if(T.next<=0){T.next=1.4;T.pulse=0;tone(1180,1150,.07,'sine',.05);T.hit=false}
  const prevR=T.pulse>=0?T.pulse*TR_RANGE:-1;
  if(T.pulse>=0){T.pulse+=1/60/.9;if(T.pulse>1)T.pulse=-1}
  const curR=T.pulse>=0?T.pulse*TR_RANGE:-1;
  if(curR>=0)for(const o of G.monsters){if(o.dead)continue;const dx=o.x-G.px,dy=o.y-G.py,d=Math.hypot(dx,dy);if(d>TR_RANGE||d<prevR||d>=curR)continue;
   let da=Math.atan2(dy,dx)-G.pa;da=((da+Math.PI*3)%TAU)-Math.PI;
   const moving=o.alert||Math.sin(G.t*1.3+o.ph)>-.2;if(!moving)continue;
   T.blips.push({a:da,d,t:G.t});if(!T.hit){T.hit=true;const f=900+(1-d/TR_RANGE)*1300;setTimeout(()=>tone(f,f*.98,.09,'sine',.06),60)}}
  T.blips=T.blips.filter(b=>G.t-b.t<1.3);
  // disegno
  const R=56*k,cx=16*k+R,cy=46*k+R*.98,c=dc;c.save();
  c.globalAlpha=.62;
  c.fillStyle='rgba(6,18,14,.42)';c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,-Math.PI/2-TR_SPAN/2,-Math.PI/2+TR_SPAN/2);c.closePath();c.fill();
  c.strokeStyle='rgba(150,240,200,.55)';c.lineWidth=1*k;c.stroke();
  for(const f of [.33,.66])c.beginPath(),c.arc(cx,cy,R*f,-Math.PI/2-TR_SPAN/2,-Math.PI/2+TR_SPAN/2),c.stroke();
  c.setLineDash([2*k,3*k]);c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,cy-R);c.stroke();c.setLineDash([]);
  if(T.pulse>=0){c.strokeStyle='rgba(190,255,225,'+(.75*(1-T.pulse)).toFixed(2)+')';c.lineWidth=1.6*k;c.beginPath();c.arc(cx,cy,R*T.pulse,-Math.PI/2-TR_SPAN/2,-Math.PI/2+TR_SPAN/2);c.stroke()}
  let nearest=null;
  for(const b of T.blips){const age=(G.t-b.t)/1.3,inside=Math.abs(b.a)<=TR_SPAN/2,aa=inside?b.a:Math.sign(b.a)*TR_SPAN/2,r=Math.min(1,b.d/TR_RANGE)*R,x=cx+Math.sin(aa)*r,y=cy-Math.cos(aa)*r;
   c.fillStyle='rgba(220,255,235,'+((1-age)*(inside?.95:.45)).toFixed(2)+')';c.beginPath();c.arc(x,y,(inside?3.2:2)*k*(1.2-age*.4),0,TAU);c.fill();
   if(inside&&(!nearest||b.d<nearest))nearest=b.d}
  c.fillStyle='rgba(160,245,205,.8)';c.font=(9*k)+'px monospace';c.textAlign='center';
  c.fillText(nearest!=null?(nearest*2.2).toFixed(1)+' m':'· · ·',cx,cy+11*k);
  c.restore();
 }
 function frame(now){
  if(!G)return;raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;
  if(!G.dying)step(dt);else{G.t+=dt;G.red=Math.min(1,G.red+dt)}
  render();
 }
 // v6.7 · regia: i personaggi delle storie compaiono a bordo, in piedi davanti a te (sprite in pixel coi colori dei volti)
 function npcImg(key,talk){const cv=document.createElement('canvas');cv.width=64;cv.height=64;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;try{const L=window.__pxLook(key),h=L.child?50:62,m=typeof novelCast!=='undefined'&&novelCast[key],fh=m&&window.__faceHead?window.__faceHead(m,talk?'open':null):null;window.__pxPerson(c,32,63,h,L,{talk:false,bubble:false,face:fh})}catch(e){c.fillStyle='#888';c.fillRect(24,16,16,46)}return c.getImageData(0,0,64,64)}
 function freeAhead(dist){const ca=Math.cos(G.pa),sa=Math.sin(G.pa);for(let d=dist;d>.6;d-=.2){const x=G.px+ca*d,y=G.py+sa*d;if(!solid(x,y)&&!solid(x+.25,y)&&!solid(x-.25,y)&&!solid(x,y+.25)&&!solid(x,y-.25))return [x,y]}return [G.px+ca*.8,G.py+sa*.8]}
 const dxStage={
  active:()=>!!G,host:()=>root,
  actor(key,o){if(!G)return null;G.npcs=G.npcs||[];let n=G.npcs.find(q=>q.key===key);if(n)return n;const sq=G.squad.find(c=>c.key===key);if(sq)return sq;
   const k=G.npcs.length,[x,y]=o&&o.at?[o.at.x,o.at.y]:freeAhead(3-k*.2);const side=(k%2?1:-1)*Math.ceil(k/2)*.45,ca=Math.cos(G.pa),sa=Math.sin(G.pa);
   n={key,x:x-sa*side,y:y+ca*side,img:npcImg(key),img2:npcImg(key,true),talk:0};G.npcs.push(n);return n},
  swap(from,to){if(!G||!G.npcs)return;const n=G.npcs.find(q=>q.key===from);if(n){n.key=to;n.img=npcImg(to);n.img2=npcImg(to,true)}},
  talk(key,sec){if(!G)return;const n=(G.npcs||[]).find(q=>q.key===key);if(n)n.talk=G.t+(sec||3)},
  face(key){if(!G)return;const n=(G.npcs||[]).find(q=>q.key===key)||G.squad.find(c=>c.key===key);if(n){G.pa=Math.atan2(n.y-G.py,n.x-G.px)}},
  remove(key){if(G&&G.npcs)G.npcs=G.npcs.filter(q=>q.key!==key)}
 };
 window.__dxStage=dxStage;
 window.__derelicts={all:allDerelicts,here,start:id=>{const d=byId(id)||allDerelicts()[0];start(d)},startCustom:(d,squad)=>start({...d,custom:true},squad||[]),finish,get G(){return G}};

 /* ═════════ stessi comandi da sparatutto nella caccia sul pianeta ═════════
    levetta sinistra: movimento (già presente) · levetta destra: mira · grilletto accanto alla levetta destra */
 try{
  const s3=document.getElementById('s3');
  if(s3){
   const st=document.createElement('style');st.textContent=
    '#s3aim{position:absolute;right:20px;bottom:26px;width:128px;height:128px;border-radius:50%;background:rgba(10,24,44,.4);border:2px solid rgba(127,215,255,.5);touch-action:none}'+
    '#s3aim i{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:rgba(127,215,255,.55);border:2px solid #cfeaff;pointer-events:none}'+
    '#s3btns{bottom:176px!important}#s3fire{position:fixed!important;right:162px;bottom:48px;width:70px!important;height:70px!important;font:30px/66px monospace!important;background:rgba(80,20,20,.75)!important;border-color:#ff8a70!important}';
   document.head.appendChild(st);
   /* v6.58: niente più levetta destra nella caccia: a sinistra ti muovi e giri, col dito sul bersaglio spari */
   const a=document.createElement('div');a.id='s3aim';a.innerHTML='<i></i>';a.style.display='none';s3.appendChild(a);
   const fire=document.getElementById('s3fire');if(fire)s3.appendChild(fire); // il grilletto esce dalla colonna e va accanto alla levetta
   const A={x:0,y:0};stick(a,A);
   let lt=0;const tick=t=>{requestAnimationFrame(tick);const dt=Math.min(.05,lt?(t-lt)/1000:0);lt=t;
    if(!document.body.classList.contains('s3-on')||(!A.x&&!A.y))return;const S3=window.__s3;if(!S3||!S3.aim)return;S3.aim(A.x*Math.abs(A.x)*dt,A.y*Math.abs(A.y)*dt)};
   requestAnimationFrame(tick);
  }
 }catch(e){console.warn('twin-stick s3',e)}
})();
