/* v6.37 · Fortezza: modellini dei leviatani sconfitti appesi in galleria, pupazzo del tuo leviatano sul letto,
   stendersi sul letto col gatto, leggere a letto e addormentarsi.
   Hook in src/49: window.__fzDecor(sc,H) a fine costruzione, window.__fzDecorTap(px,py), window.__fzBed (step, libTap);
   trofei registrati da src/93 (campionati) e src/84 (Fossa) con window.__levTrophy, più i leviatani abbattuti (state.levDead by:'player'). */
(function(){
 const LD=()=>window.__levDraw;
 let H=null,decor={trophies:[],plush:null,bed:null};
 const hex=h=>{h=String(h||'#888').replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
 const mix=(a,b,t)=>a.map((v,i)=>Math.round(v*(1-t)+b[i]*t));
 const css=(c,a)=>a==null?'rgb('+c.join(',')+')':'rgba('+c.join(',')+','+a+')';
 const today=()=>{try{return Math.floor(state.day||0)}catch(e){return 0}};

 /* ── registro dei trofei ── */
 window.__levTrophy=function(t){try{if(!t||!t.k)return;const L=state.levTrophies??=[];
  if(L.some(x=>x.name===t.name&&x.day===today()))return;
  L.push({k:t.k,name:t.name||'Leviatano',owner:t.owner||'',how:t.how||'',day:today()});if(L.length>40)L.splice(0,L.length-40);
  try{toast('🏅 Il modellino di '+(t.name||'un leviatano')+' ti aspetta nella galleria della Fortezza')}catch(e){}}catch(e){}};
 function trophyList(){const out=(state.levTrophies||[]).slice();
  for(const [id,d] of Object.entries(state.levDead||{}))if(d&&d.by==='player'&&d.k&&!out.some(x=>x.name===d.name&&x.k===d.k))out.push({k:d.k,name:d.name||'Leviatano',how:'abbattuto in battaglia',day:d.day||0,id});
  return out.sort((a,b)=>(a.day||0)-(b.day||0))}

 /* ── modellino: il leviatano su un sostegno d'ottone, targhetta col nome ── */
 const tCache=new Map();
 function trophyArt(t){const key=t.k+'|'+t.name;if(tCache.has(key))return tCache.get(key);
  const W=240,Hh=160,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const c=cv.getContext('2d');
  const sp=LD()&&LD().SP[t.k];
  // ombra sul legno
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(W/2+6,Hh*.47,W*.36,Hh*.2,0,0,Math.PI*2);c.fill();
  // sostegni d'ottone
  c.fillStyle='#b8913e';c.fillRect(W*.38,Hh*.5,4,Hh*.28);c.fillRect(W*.6,Hh*.48,4,Hh*.3);c.fillStyle='#e6c66e';c.fillRect(W*.38,Hh*.5,1,Hh*.28);c.fillRect(W*.6,Hh*.48,1,Hh*.3);
  if(sp){try{const shape=sp.shape,s=shape==='ring'?30:shape==='serpent'?22:shape==='jelly'?28:shape==='pilgrim'?22:27;
   const ang=shape==='ring'||shape==='jelly'?0:-.12;c.save();LD().drawBeast(c,W*.5+(shape==='ring'||shape==='jelly'?0:s*1.25),Hh*.4,ang,s,sp,2.4,false,1,1.6);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,240,220,.12)';c.fillRect(0,0,W,Hh*.78);c.restore()}catch(e){}}
  // targhetta
  const py=Hh*.8;c.fillStyle='#7a5a22';c.fillRect(W*.2,py,W*.6,Hh*.15);c.fillStyle='#d6b25a';c.fillRect(W*.2+2,py+2,W*.6-4,Hh*.15-4);
  c.fillStyle='#3a2810';c.font='bold 13px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
  let nm=t.name;while(c.measureText(nm).width>W*.56&&nm.length>4)nm=nm.slice(0,-2)+'…';c.fillText(nm,W/2,py+Hh*.075);
  tCache.set(key,cv);return cv}

 /* ── pupazzo: versione morbida e buffa del tuo leviatano ── */
 const pCache=new Map();
 function plushArt(k){if(pCache.has(k))return pCache.get(k);
  const sp=(LD()&&LD().SP[k])||{body:'#22364a',glow:'#7fe9ff',shape:'whale'},S0=128,cv=document.createElement('canvas');cv.width=S0;cv.height=S0;const c=cv.getContext('2d');
  const b=hex(sp.body),g=hex(sp.glow),fab=mix(mix(b,g,.42),[255,255,255],.22),dark=mix(fab,[0,0,0],.28),belly=mix(fab,[255,250,240],.55),sh=sp.shape;
  const E=(x,y,rx,ry,col,rot)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2);c.fill()};
  const stitch=(x0,y0,x1,y1)=>{c.strokeStyle=css(mix(g,[255,255,255],.3),.8);c.setLineDash([3,3]);c.lineWidth=1.4;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+8,x1,y1);c.stroke();c.setLineDash([])};
  E(64,118,40,6,'rgba(0,0,0,.22)');
  if(sh==='jelly'){ // medusa: cupola e tentacoli a salsicciotto
   for(let i=0;i<5;i++){c.strokeStyle=css(fab);c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(36+i*14,84);c.quadraticCurveTo(30+i*14+(i%2?8:-8),102,38+i*14,114);c.stroke()}
   E(64,66,42,32,css(fab));E(64,80,40,10,css(dark))}
  else if(sh==='manta'){E(64,80,54,22,css(dark));E(64,74,50,24,css(fab));E(64,84,26,14,css(belly));c.fillStyle=css(fab);c.beginPath();c.moveTo(60,96);c.quadraticCurveTo(64,122,70,110);c.lineTo(68,96);c.fill()}
  else if(sh==='ring'){c.strokeStyle=css(fab);c.lineWidth=18;c.beginPath();c.ellipse(64,80,40,26,0,0,Math.PI*2);c.stroke();c.strokeStyle=css(dark);c.lineWidth=4;c.beginPath();c.ellipse(64,80,48,34,0,.3,2.8);c.stroke();E(64,62,30,26,css(fab))}
  else{ // balena, serpe, spazzino, geode, ecc.: pagnotta morbida con la coda
   const long=sh==='serpent'||sh==='pilgrim';
   c.fillStyle=css(fab);c.beginPath();c.moveTo(100,84);c.quadraticCurveTo(122,60,124,46);c.quadraticCurveTo(112,70,96,76);c.quadraticCurveTo(116,84,124,100);c.quadraticCurveTo(104,96,98,90);c.fill(); // coda
   E(62,78,long?52:46,long?30:36,css(fab));E(58,92,long?34:30,14,css(belly));
   E(40,98,12,7,css(dark),.5);E(84,98,12,7,css(dark),-.5); // pinnette
   if(sh==='armor'||sh==='geode'){for(let i=0;i<4;i++){c.fillStyle=css(sh==='geode'?mix(g,[255,255,255],.35):dark);c.beginPath();c.moveTo(38+i*14,52-(i%2)*3);c.lineTo(44+i*14,36-(i%2)*4);c.lineTo(50+i*14,54);c.fill()}}
   if(sh==='lyre'){c.strokeStyle=css(g);c.lineWidth=3;for(const s of [-1,1]){c.beginPath();c.moveTo(64+s*10,48);c.quadraticCurveTo(64+s*28,24,64+s*14,14);c.stroke()}}
  }
  // macchie luminose ricamate
  for(const [x,y,r] of [[78,64,4],[88,72,3],[44,62,3]]){E(x,y,r,r,css(mix(g,[255,255,255],.25)))}
  stitch(30,78,96,78);
  // faccia: occhioni, guance, sorriso
  const ey=sh==='jelly'?64:sh==='ring'?60:70;
  for(const ex of [48,74]){E(ex,ey,9,10,'#1a1420');E(ex+3,ey-4,3.2,3.2,'#ffffff');E(ex-2,ey+3,1.5,1.5,'rgba(255,255,255,.8)')}
  E(38,ey+12,6,3.5,'rgba(255,130,150,.55)');E(84,ey+12,6,3.5,'rgba(255,130,150,.55)');
  c.strokeStyle='#1a1420';c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(61,ey+10,5,.2,Math.PI-.2);c.stroke();
  // etichetta di stoffa
  c.fillStyle='#f4ecd8';c.fillRect(96,96,14,10);c.fillStyle='#c44';c.fillRect(98,99,10,2);
  pCache.set(k,cv);return cv}

 /* quad con immagine verticale: centro, normale orizzontale, larghezza e altezza (src/49 lo disegna con trasformazione affine) */
 function imgQuad(sc,cx,cy,cz,nx,nz,w,h,img,zone,extra){const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const rx=-nz,rz=nx,hw=w/2;
  const P=(u,v)=>[cx+rx*u,cy+v,cz+rz*u];
  const f={pts:[P(hw,-h/2),P(-hw,-h/2),P(-hw,h/2),P(hw,h/2)],col:[120,120,120],kind:'solid',n:[nx,0,nz],img,zone,lvl:0,bias:.08,...(extra||{})};
  sc.faces.push(f);return f}

 window.__fzDecor=function(sc,h){H=h;decor={trophies:[],plush:null,bed:null};if(sc.modules)return;
  const {WG,ROOM,GAL,box}=h,z0=ROOM.z0;
  // trofei sulla parete sud della galleria (doppia altezza), sopra il quadro: due file da tre
  const L=trophyList().slice(-6),cols=[-6.7,-5.8,-4.9],rows=[2.6,3.55];
  L.forEach((t,i)=>{const x=cols[i%3],y=rows[Math.floor(i/3)],w=.86,hh=.62,n0=sc.faces.length;
   box(sc,x-w/2,y-hh/2,z0,x+w/2,y+hh/2,z0+.05,[[64,42,26],[50,32,20],[58,38,24],[58,38,24],[54,36,22],[54,36,22]],'solid','tnsew');
   box(sc,x-w/2+.03,y-hh/2+.03,z0+.05,x+w/2-.03,y+hh/2-.03,z0+.055,[[34,40,44],[30,36,40]],'solid','n');
   for(let i2=n0;i2<sc.faces.length;i2++)sc.faces[i2].zone='g';
   imgQuad(sc,x,y,z0+.075,0,1,w-.06,hh-.06,trophyArt(t),'g');
   decor.trophies.push({x,y,z:z0+.08,t})});
  // pupazzo sul letto, seduto sul cuscino di destra e girato verso la stanza
  const BF=WG.BF,pet=state.levPet||state.levPetGone,k=pet&&pet.k||'balena';
  decor.plush={x:-5.62,y:BF+.88,z:2.08,name:pet?pet.name:'Balenotta',k,own:!!pet};
  imgQuad(sc,-5.62,BF+.88,2.08,1,-.8,.36,.36,plushArt(k),'b',{lvl:1,bias:.12});
  decor.bed={x0:-6.75,x1:-5.35,z0:.65,z1:2.75,y:BF+.6};
 };

 /* ── tocchi: trofei, pupazzo, letto ── */
 const sq=()=>{try{const A=window.__fzAudioCtx||(window.__fzAudioCtx=new (window.AudioContext||window.webkitAudioContext)());const o=A.createOscillator(),g=A.createGain(),t=A.currentTime;o.type='triangle';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(1500,t+.08);o.frequency.exponentialRampToValueAtTime(700,t+.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.26)}catch(e){}};
 const near=(px,py,p,r)=>{const q=H.project(p);return q&&q.z<6&&Math.hypot(q.x-px,q.y-py)<Math.max(14,H.F()/q.z*r)};
 window.__fzDecorTap=function(px,py){try{const S=window.fortressScene&&window.fortressScene();if(!S||!H||S.outside||S.modules)return false;
  if(S.lie)return false;
  const zb=S.cam.x<H.ROOM.x0&&S.cam.y>H.WG.BF+.8;
  if(S.cam.y<H.ROOM.h+.15||S.cam.x>=H.ROOM.x0){for(const T of decor.trophies)if(near(px,py,[T.x,T.y,T.z],.32)){const t=T.t,sp=LD()&&LD().SP[t.k],all=trophyList().length;
   toast('🏅 '+t.name+' · '+(sp?sp.n:'leviatano')+(t.how?' · '+t.how:'')+(t.owner?' (di '+t.owner+')':'')+(t.day?' · giorno '+t.day:'')+(all>6?' · '+all+' trofei in tutto':''));return true}}
  if(zb&&decor.plush&&near(px,py,[decor.plush.x,decor.plush.y,decor.plush.z],.2)){sq();toast(decor.plush.own?'🧸 Il pupazzo di '+decor.plush.name+': qualcuno l’ha cucito con gli occhi troppo grandi. Squitta.':'🧸 Una balenotta di pezza. Chissà chi l’ha lasciata qui.');return true}
  if(zb&&decor.bed){const B=decor.bed;for(const [x,z] of [[(B.x0+B.x1)/2,1.2],[(B.x0+B.x1)/2,1.9],[B.x0+.3,1.5],[B.x1-.3,1.5]])if(near(px,py,[x,B.y,z],.25)){lie(false);return true}}
 }catch(e){}return false};

 /* ── a letto ── */
 const root=()=>document.getElementById('fortress');
 let bar=null,pick=null,veil=null;
 function ui(){const R=root();if(!R)return;
  if(!document.getElementById('fzbedcss')){const st=document.createElement('style');st.id='fzbedcss';st.textContent=
   '#fzbed{position:absolute;left:12px;bottom:34px;z-index:9;display:none;gap:6px;flex-wrap:wrap;max-width:70%}#fzbed button,#fzbedpick button{background:rgba(20,16,28,.82);color:#f3ead8;border:1px solid rgba(255,230,180,.35);border-radius:10px;padding:8px 11px;font:13px system-ui}'+
   '#fzbedpick{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9;display:none;flex-direction:column;gap:8px;background:rgba(14,12,20,.9);padding:14px;border-radius:14px;border:1px solid rgba(255,230,180,.25)}'+
   '#fzsleep{position:absolute;inset:0;z-index:20;background:#04030a;opacity:0;pointer-events:none;transition:opacity 1.6s;display:flex;align-items:center;justify-content:center;color:#cfd6ff;font:15px Georgia,serif;text-align:center;padding:30px}#fzsleep.on{opacity:1;pointer-events:auto}'+
   '#fortress.lying #fzjoy,#fortress.lying #fzstand{display:none!important}';document.head.appendChild(st)}
  if(!bar||!R.contains(bar)){bar=document.createElement('div');bar.id='fzbed';bar.innerHTML='<button data-b="read">📚 Leggi</button><button data-b="sleep">😴 Dormi</button><button data-b="up">🧍 Alzati</button>';R.appendChild(bar);
   bar.addEventListener('pointerdown',e=>e.stopPropagation());
   bar.addEventListener('click',e=>{e.stopPropagation();const b=e.target.dataset&&e.target.dataset.b;if(b==='read'){try{window.__fzLib.openShelf()}catch(x){}}else if(b==='sleep')sleep();else if(b==='up')getUp()})}
  if(!pick||!R.contains(pick)){pick=document.createElement('div');pick.id='fzbedpick';pick.innerHTML='<button data-p="shelf">📚 Scegli un libro</button><button data-p="bed">🛏️ Leggi a letto, col gatto</button><button data-p="x">✕</button>';R.appendChild(pick);
   pick.addEventListener('pointerdown',e=>e.stopPropagation());
   pick.addEventListener('click',e=>{e.stopPropagation();const p=e.target.dataset&&e.target.dataset.p;if(!p)return;pick.style.display='none';if(p==='shelf')try{window.__fzLib.openShelf()}catch(x){}else if(p==='bed'){lie(true)}})}
  if(!veil||!R.contains(veil)){veil=document.createElement('div');veil.id='fzsleep';R.appendChild(veil);veil.addEventListener('pointerdown',e=>e.stopPropagation())}}
 function lie(read){const S=window.fortressScene&&window.fortressScene();if(!S||S.lie)return;ui();
  const B=decor.bed||{x0:-6.75,x1:-5.35},cx=(B.x0+B.x1)/2-.12,BF=H.WG.BF;
  S.lie={x:cx,y:BF+.98,z:2.32,cat:[cx+.05,BF+.62,1.45],catOn:false,t:0,ret:{x:S.cam.x,z:S.cam.z,yaw:S.cam.yaw}};
  Object.assign(S.cam,{x:cx,y:BF+.98,z:2.32,yaw:Math.PI,pitch:-.2});root().classList.add('lying');bar.style.display='flex';
  toast('🛏️ Ti stendi sul letto. Il fuoco scoppietta.');
  if(read)setTimeout(()=>{try{if(S.lie)window.__fzLib.openShelf()}catch(e){}},700)}
 function getUp(){const S=window.fortressScene&&window.fortressScene();if(!S||!S.lie)return;const r=S.lie.ret;S.lie=null;
  const BF=H.WG.BF;Object.assign(S.cam,{x:-5.0,z:1.5,y:BF+1.62,yaw:-Math.PI/2,pitch:0});S.wing=true;S.catMode='beside';S.catT=3;
  root().classList.remove('lying');if(bar)bar.style.display='none'}
 const DREAMS=['Sogni una balena che canta sotto il pavimento di vetro. Il gatto la sente anche lui.','Sogni la Fortezza che migra, piano, mentre tu dormi dentro.','Sogni un libro che si scrive da solo, una riga per ogni stella che hai visitato.','Sogni il tuo leviatano piccolo come un gatto, acciambellato sul cuscino.','Sogni il mare sotto la scogliera, e nessuno che ti chiede niente.','Non sogni niente. È la cosa più bella che ti succeda da settimane.'];
 function sleep(){const S=window.fortressScene&&window.fortressScene();if(!S||!S.lie||S.lie.sleeping)return;ui();S.lie.sleeping=true;
  const pet=state.levPet&&state.levPet.name;let d=DREAMS[Math.floor(Math.random()*DREAMS.length)];if(pet&&Math.random()<.35)d='Sogni '+pet+' che nuota attorno alla montagna, e ti aspetta.';
  try{const R=root(),cl=R&&R.querySelector('[data-a=close]');if(R&&R.classList.contains('reading')&&cl)cl.click()}catch(e){}
  veil.innerHTML='<div>💤<br><br><i>'+d+'</i></div>';veil.classList.add('on');
  if(S.lie){S.lie.catOn=true}
  setTimeout(()=>{try{const ph=S.day%1;S.day=Math.floor(S.day)+(ph>.28?1:0)+.28;S.weather&&(S.weather.storm=Math.min(S.weather.storm||0,.3))}catch(e){}
   veil.classList.remove('on');if(S.lie){S.lie.sleeping=false;S.cam.pitch=-.3}
   toast('☀️ Ti svegli. '+(S.catName||'Il gatto')+' dorme ancora acciambellato sulla coperta.');
   state.fzSleeps=(state.fzSleeps||0)+1},5200)}
 window.__fzBed={
  step(sc,dt){const L=sc.lie;if(!L)return;L.t+=dt;
   const k=window.keys||{};if(k.w||k.s||k.a||k.d){getUp();return}
   sc.cam.x=L.x;sc.cam.z=L.z;sc.cam.y=L.y+Math.sin(L.t*.9)*.006;sc.cam.pitch=Math.max(-1.05,Math.min(.6,sc.cam.pitch))},
  libTap(){const S=window.fortressScene&&window.fortressScene();if(!S||S.modules)return false;ui();if(S.lie)return false;pick.style.display='flex';return true},
  lie:read=>lie(!!read),getUp,sleep,decor:()=>decor,plushArt,trophyArt
 };
 // se la Fortezza si chiude mentre sei a letto
 setInterval(()=>{try{const S=window.fortressScene&&window.fortressScene(),R=root();if((!S||!S.lie)&&R&&R.classList.contains('lying')){R.classList.remove('lying');if(bar)bar.style.display='none'}}catch(e){}},1000);
})();
