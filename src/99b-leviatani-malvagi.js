/* v6.49 · Leviatani malvagi. Dieci creature nemiche, una sola per galassia alla volta: quando la distruggi, dopo qualche giorno
   ne compare un'altra (di specie diversa). Ognuna ha una forma e una malvagità sua. Il Polipo d'Ossidiana si aggrappa ai pianeti:
   si perdono i contatti con gli abitanti, tasse e introiti vanno a lui, e con quel denaro genera navi organiche che infestano
   il suo sistema; conquista altri pianeti dello stesso sistema (non può cambiare sistema). Stato in state.evil. API window.__evil */
(function(){
 if(typeof draw!=='function'||typeof deployBattle!=='function')return;
 const TAU=Math.PI*2,day=()=>Math.floor(state.day||0),fmt=n=>Math.round(n).toLocaleString('it-IT');
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'};
 const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const W2S=(x,y)=>{const cam=systemCameraCenter(),z=state.zoom;return {x:(x-cam.x)*z+W/2,y:(y-cam.y)*z+H/2}};
 const B=(id,label,dis)=>'<button id="'+id+'"'+(dis?' disabled':'')+'>'+label+'</button>';
 const menu=(key,show,html,binds)=>{openMenu(key,show,html);for(const [id,fn] of Object.entries(binds||{})){const el=document.getElementById(id);if(el)el.onclick=fn}};
 const gOf=si=>{try{return String(galaxyOfSystem(si))}catch(e){return '-1'}};
 const outer=si=>{let R=1400;try{for(const p of activePlanets(systems[si])){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y))}}catch(e){}return R};

 /* ══════ le dieci specie (scartate le forme più scontate: drago, idra, ragno, squalo, verme gigante, pipistrello, teschio, balena nera, serpente di fuoco, kraken generico) ══════ */
 const EV={
  polipo:{n:'Polipo d’Ossidiana',t:'«la Mano che Tace»',body:'#1a1020',glow:'#b04cff',hp:1.3,
   lore:'Non mangia pianeti: li tiene. Avvolge un mondo con otto braccia di vetro nero e da quel momento nessuna voce ne esce più. Le tasse continuano a partire, ma arrivano a lui, e con quel denaro si fa crescere dei figli di carne e metallo.',
   ill:'Si aggrappa ai pianeti: niente contatti con gli abitanti, tasse e introiti vanno a lui. Con quel denaro genera navi organiche che infestano il sistema e conquista altri pianeti, ma non può lasciare il sistema.'},
  usuraio:{n:'L’Usuraio',t:'«il Creditore delle Stelle»',body:'#4a3c18',glow:'#ffd36b',hp:1,
   lore:'Una collana di sfere d’oro annerito infilate su un filo vivo, come un pallottoliere. Ogni sfera è un debito che qualcuno non ha pagato. Si nutre di interessi.',
   ill:'Chi entra nel suo sistema paga un pedaggio: il 10% dei crediti (fino a 4.000).'},
  cucitrice:{n:'La Cucitrice d’Orbite',t:'',body:'#8a93a4',glow:'#ff4a6a',hp:.9,
   lore:'Un ago lungo come una luna, con un occhio sulla cruna, che si trascina dietro un filo rosso. Cuce le orbite dei pianeti l’una all’altra: nel suo sistema nulla arriva e nulla parte.',
   ill:'Le rotte delle tue navi verso o da quel sistema si fermano: i viaggi non si completano finché lei vive.'},
  ladro:{n:'Il Ladro di Nomi',t:'',body:'#d8d2c4',glow:'#7af0ff',hp:.85,
   lore:'Un anello cavo, pallido, con sei volti vuoti sul bordo e nessuno al centro. Dove passa, le persone dimenticano come si chiamano, e poi dimenticano quello che sapevano fare.',
   ill:'I capitani delle tue navi nel suo sistema perdono ogni giorno esperienza di maestria.'},
  corolla:{n:'La Corolla Nera',t:'',body:'#140909',glow:'#ff3a2a',hp:1.2,
   lore:'Un fiore di otto petali neri chiuso attorno alla stella del sistema. Beve la luce dal centro: le colonie vedono un sole sempre più spento.',
   ill:'Si chiude attorno alla stella: le tue colonie in quel sistema rendono la metà.'},
  nodo:{n:'Il Nodo',t:'«Tre che non si lasciano»',body:'#22321f',glow:'#9cff5a',hp:1.1,
   lore:'Tre corpi annodati fra loro da così tanto tempo che nessuno dei tre ricorda di essere stato libero. Annodano anche lo spazio: da lì è difficile uscire.',
   ill:'Saltare via dal suo sistema costa il triplo.'},
  campanaro:{n:'Il Campanaro',t:'',body:'#5a3a20',glow:'#ffb060',hp:1.1,
   lore:'Una campana di bronzo vivo con dentro un batacchio che non smette di oscillare. Ogni rintocco attraversa la galassia e scuote i motori di tutte le navi.',
   ill:'Ogni giorno i motori delle tue navi in quella galassia si consumano un po’.'},
  architetto:{n:'L’Architetto d’Ossa',t:'',body:'#cfc6b0',glow:'#ffffff',hp:1,
   lore:'Un’impalcatura di ossa che cammina, con un cranio piccolo in mezzo come un capocantiere. Costruisce gabbie attorno ai pianeti, e dentro le gabbie la gente se ne va.',
   ill:'Ingabbia un pianeta del suo sistema: la popolazione cala del 3% al giorno.'},
  sarto:{n:'Il Sarto di Scafi',t:'',body:'#4a4f58',glow:'#6bd0ff',hp:1.2,
   lore:'Si veste delle navi che mangia: il suo corpo è cucito con lamiere di cento scafi diversi, e da un oblò guarda fuori qualcosa che non ha mai avuto un nome.',
   ill:'Cresce ogni giorno di più e spesso tende un agguato a chi entra nel suo sistema.'},
  vedova:{n:'La Vedova del Silenzio',t:'',body:'#4a2e66',glow:'#c8b0ff',hp:.95,
   lore:'Un velo lungo e scuro senza volto. Mangia i suoni: nel suo sistema le navi non sentono più gli ordini, le radio tacciono, i cannonieri sparano alla cieca.',
   ill:'In battaglia nel suo sistema le tue navi perdono il 30% di precisione.'}};
 const KEYS=Object.keys(EV);

 /* ══════ disegno: ang = direzione del muso, s = grandezza ══════ */
 function drawEvil(c,x,y,ang,s,k,t,al){const sp=EV[k];if(!sp)return;c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=al==null?1:al;c.lineCap='round';c.lineJoin='round';
  const G=sp.glow,Bd=sp.body,halo=c.createRadialGradient(0,0,0,0,0,s*2.2);halo.addColorStop(0,rgba(G,.16));halo.addColorStop(1,rgba(G,0));c.fillStyle=halo;c.beginPath();c.arc(0,0,s*2.2,0,TAU);c.fill();
  const eye=(ex,ey,r)=>{c.fillStyle=rgba(G,.9);c.beginPath();c.ellipse(ex,ey,r,r*.55,0,0,TAU);c.fill();c.fillStyle='#000';c.beginPath();c.ellipse(ex,ey,r*.2,r*.5,0,0,TAU);c.fill()};
  switch(k){
   case 'polipo':{for(let i=0;i<8;i++){const a0=Math.PI+(i-3.5)*.32;let px=Math.cos(a0)*s*.3,py=Math.sin(a0)*s*.3;
     for(let j=1;j<=10;j++){const u=j/10,a=a0+Math.sin(t*1.6+i+u*4)*.5*u,nx=px+Math.cos(a)*s*.17,ny=py+Math.sin(a)*s*.17;c.strokeStyle='#3a2450';c.lineWidth=s*.26*(1-u*.8);c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();c.strokeStyle='rgba(150,110,190,.35)';c.lineWidth=s*.06*(1-u*.8);c.beginPath();c.moveTo(px,py-s*.04);c.lineTo(nx,ny-s*.04);c.stroke();px=nx;py=ny;if(j%2===0){c.fillStyle=rgba(G,.6);c.beginPath();c.arc(px,py,s*.035*(1-u*.5),0,TAU);c.fill()}}}
    const g=c.createRadialGradient(s*.15,-s*.1,0,0,0,s*.75);g.addColorStop(0,'#3c2850');g.addColorStop(1,Bd);c.fillStyle=g;c.beginPath();c.ellipse(s*.18,0,s*.62,s*.45,0,0,TAU);c.fill();
    c.strokeStyle=rgba(G,.35);c.lineWidth=s*.02;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-s*.3,(i-1.5)*s*.15);c.lineTo(s*.6,(i-1.5)*s*.08);c.stroke()}eye(-s*.05,-s*.22,s*.09);eye(-s*.05,s*.22,s*.09);break}
   case 'usuraio':{const n=9;c.strokeStyle=rgba(G,.6);c.lineWidth=s*.03;c.beginPath();for(let i=0;i<n;i++){const u=i/(n-1),px=s*.9-u*s*2.6,py=Math.sin(t*1.2-u*4)*s*.25*u;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();
    for(let i=n-1;i>=0;i--){const u=i/(n-1),px=s*.9-u*s*2.6,py=Math.sin(t*1.2-u*4)*s*.25*u,r=s*(.34-u*.18);const g=c.createRadialGradient(px-r*.3,py-r*.3,0,px,py,r);g.addColorStop(0,'#b89a4a');g.addColorStop(1,Bd);c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();
     c.strokeStyle=rgba('#1a1408',.7);c.lineWidth=s*.02;c.beginPath();c.moveTo(px,py-r*1.5);c.lineTo(px,py+r*1.5);c.stroke()}
    c.fillStyle=rgba(G,.95);c.fillRect(s*.95,-s*.04,s*.18,s*.08);break}
   case 'cucitrice':{c.strokeStyle=rgba(G,.8);c.lineWidth=s*.04;c.beginPath();for(let i=0;i<=30;i++){const u=i/30,px=-s*1.1-u*s*2.4,py=Math.sin(t*2-u*9)*s*.35*u;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();
    for(let i=1;i<8;i++){const u=i/8,px=-s*1.1-u*s*2.4,py=Math.sin(t*2-u*9)*s*.35*u;c.beginPath();c.moveTo(px-s*.06,py-s*.1);c.lineTo(px+s*.06,py+s*.1);c.stroke()}
    const g=c.createLinearGradient(0,-s*.15,0,s*.15);g.addColorStop(0,'#d8dee8');g.addColorStop(.5,Bd);g.addColorStop(1,'#3a4050');c.fillStyle=g;c.beginPath();c.moveTo(s*1.4,0);c.lineTo(-s*1.1,-s*.16);c.quadraticCurveTo(-s*1.25,0,-s*1.1,s*.16);c.closePath();c.fill();
    c.fillStyle='#050608';c.beginPath();c.ellipse(-s*.85,0,s*.16,s*.06,0,0,TAU);c.fill();eye(-s*.85,0,s*.06);break}
   case 'ladro':{for(let i=0;i<3;i++){c.strokeStyle=rgba(G,.25-i*.06);c.lineWidth=s*.05;c.beginPath();c.moveTo(-s*.9,(i-1)*s*.3);c.bezierCurveTo(-s*1.5,(i-1)*s*.3+Math.sin(t*2+i)*s*.3,-s*1.9,(i-1)*s*.5,-s*2.4,(i-1)*s*.4+Math.sin(t*1.5+i)*s*.3);c.stroke()}
    c.fillStyle=Bd;c.beginPath();c.arc(0,0,s,0,TAU);c.arc(0,0,s*.55,0,TAU,true);c.fill('evenodd');c.strokeStyle=rgba(G,.5);c.lineWidth=s*.03;c.beginPath();c.arc(0,0,s*.55,0,TAU);c.stroke();
    for(let i=0;i<6;i++){const a=i/6*TAU+t*.2,fx=Math.cos(a)*s*.78,fy=Math.sin(a)*s*.78;c.fillStyle='#8f887a';c.beginPath();c.ellipse(fx,fy,s*.14,s*.17,a,0,TAU);c.fill();c.fillStyle='#14120e';
     c.beginPath();c.arc(fx+Math.cos(a+1.57)*s*.05,fy+Math.sin(a+1.57)*s*.05,s*.025,0,TAU);c.arc(fx-Math.cos(a+1.57)*s*.05,fy-Math.sin(a+1.57)*s*.05,s*.025,0,TAU);c.fill();c.beginPath();c.ellipse(fx-Math.cos(a)*s*.06,fy-Math.sin(a)*s*.06,s*.05,s*.02,a+1.57,0,TAU);c.fill()}
    break}
   case 'corolla':{for(let i=0;i<8;i++){const a=i/8*TAU+Math.sin(t*.7+i)*.08,o=.25+.1*Math.sin(t*.9+i*1.3);c.save();c.rotate(a);const g=c.createLinearGradient(s*o,0,s*1.6,0);g.addColorStop(0,'#5a1410');g.addColorStop(.6,'#2a0806');g.addColorStop(1,'#100303');c.fillStyle=g;
      c.beginPath();c.moveTo(s*o,0);c.bezierCurveTo(s*.7,-s*.45,s*1.4,-s*.35,s*1.65,0);c.bezierCurveTo(s*1.4,s*.35,s*.7,s*.45,s*o,0);c.fill();c.strokeStyle=rgba(G,.45);c.lineWidth=s*.025;c.stroke();c.beginPath();c.moveTo(s*o,0);c.lineTo(s*1.55,0);c.stroke();c.restore()}
    c.fillStyle='#000';c.beginPath();c.arc(0,0,s*.3,0,TAU);c.fill();c.fillStyle=rgba(G,.85);for(let i=0;i<14;i++){const a=i/14*TAU+t*.4;c.beginPath();c.moveTo(Math.cos(a)*s*.3,Math.sin(a)*s*.3);c.lineTo(Math.cos(a+.11)*s*.18,Math.sin(a+.11)*s*.18);c.lineTo(Math.cos(a+.22)*s*.3,Math.sin(a+.22)*s*.3);c.fill()}break}
   case 'nodo':{const P=(u,ph)=>{const a=u*TAU,r=s*(.55+.25*Math.cos(3*a+ph));return [Math.cos(2*a+ph*.3)*r,Math.sin(2*a+ph*.3)*r]};
    for(let b=0;b<3;b++){const ph=b*TAU/3+t*.15;c.strokeStyle=b===0?Bd:b===1?'#2f4429':'#1a2817';c.lineWidth=s*.2;c.beginPath();for(let i=0;i<=40;i++){const [px,py]=P(i/40*.34+b/3,0);i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();
     c.strokeStyle=rgba(G,.3);c.lineWidth=s*.03;c.stroke();const [hx,hy]=P(.34+b/3,0);c.fillStyle=Bd;c.beginPath();c.arc(hx,hy,s*.16,0,TAU);c.fill();eye(hx,hy,s*.07)}break}
   case 'campanaro':{c.rotate(Math.PI/2);const sw=Math.sin(t*2.2)*.35;c.fillStyle=Bd;c.beginPath();c.moveTo(-s*.35,-s*.9);c.quadraticCurveTo(0,-s*1.15,s*.35,-s*.9);c.quadraticCurveTo(s*.55,-s*.2,s*.95,s*.6);c.lineTo(-s*.95,s*.6);c.quadraticCurveTo(-s*.55,-s*.2,-s*.35,-s*.9);c.fill();
    c.strokeStyle=rgba(G,.5);c.lineWidth=s*.03;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-s*(.45+i*.15),-s*.4+i*s*.3);c.lineTo(s*(.45+i*.15),-s*.4+i*s*.3);c.stroke()}
    c.strokeStyle='#2a1a0c';c.lineWidth=s*.06;c.beginPath();c.moveTo(0,-s*.7);const cx2=Math.sin(sw)*s*.9,cy2=-s*.7+Math.cos(sw)*s*1.2;c.lineTo(cx2,cy2);c.stroke();c.fillStyle=rgba(G,.9);c.beginPath();c.arc(cx2,cy2,s*.14,0,TAU);c.fill();
    const ph=(t*.6)%1;c.strokeStyle=rgba(G,.4*(1-ph));c.lineWidth=s*.04;c.beginPath();c.arc(0,s*.2,s*(1+ph*1.2),0,Math.PI);c.stroke();break}
   case 'architetto':{c.strokeStyle=Bd;c.lineWidth=s*.07;const pts=[];for(let i=0;i<7;i++){const u=i/6,px=s*.9-u*s*2.2;pts.push([px,-s*(.5-.2*u)+Math.sin(t+i)*s*.03],[px,s*(.5-.2*u)+Math.cos(t+i)*s*.03])}
    for(let i=0;i<pts.length-2;i++){c.beginPath();c.moveTo(...pts[i]);c.lineTo(...pts[i+2]);c.stroke();c.beginPath();c.moveTo(...pts[i]);c.lineTo(...pts[i+1]);c.stroke()}
    for(let i=0;i<pts.length;i+=2){const [x0,y0]=pts[i],L=s*.35*(1+.3*Math.sin(t*2+i));c.beginPath();c.moveTo(x0,y0);c.lineTo(x0-s*.1,y0-L);c.moveTo(x0,pts[i+1][1]);c.lineTo(x0-s*.1,pts[i+1][1]+L);c.stroke()}
    c.fillStyle='#e8e0cc';c.beginPath();c.arc(s*.1,0,s*.22,0,TAU);c.fill();c.fillStyle='#14100a';c.beginPath();c.arc(s*.17,-s*.08,s*.05,0,TAU);c.arc(s*.17,s*.08,s*.05,0,TAU);c.fill();c.fillRect(s*.25,-s*.06,s*.06,s*.12);break}
   case 'sarto':{const pal=['#4a4f58','#6a3a2a','#3a4a5a','#5a5a48','#2e3640','#704a30'];c.save();c.beginPath();c.ellipse(0,0,s*1.2,s*.62,0,0,TAU);c.clip();
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){c.fillStyle=pal[(i*3+j*5)%pal.length];c.fillRect(-s*1.2+i*s*.48,-s*.62+j*s*.42,s*.5,s*.44)}
    c.strokeStyle='#c9b08a';c.lineWidth=s*.02;c.setLineDash([s*.05,s*.04]);for(let i=1;i<5;i++){c.beginPath();c.moveTo(-s*1.2+i*s*.48,-s*.7);c.lineTo(-s*1.2+i*s*.48,s*.7);c.stroke()}for(let j=1;j<3;j++){c.beginPath();c.moveTo(-s*1.3,-s*.62+j*s*.42);c.lineTo(s*1.3,-s*.62+j*s*.42);c.stroke()}c.setLineDash([]);c.restore();
    c.fillStyle='#2a2e34';c.fillRect(-s*1.55,-s*.25,s*.4,s*.18);c.fillRect(-s*1.55,s*.07,s*.4,s*.18);c.fillStyle=rgba(G,.6+.3*Math.sin(t*5));c.beginPath();c.arc(-s*1.6,-s*.16,s*.07,0,TAU);c.arc(-s*1.6,s*.16,s*.07,0,TAU);c.fill();
    c.strokeStyle='#8a8f98';c.lineWidth=s*.03;c.beginPath();c.moveTo(-s*.2,-s*.6);c.lineTo(-s*.4,-s*1.05);c.stroke();c.fillStyle='#1a1d22';c.beginPath();c.arc(s*.75,0,s*.2,0,TAU);c.fill();c.strokeStyle='#b8bcc4';c.lineWidth=s*.04;c.stroke();eye(s*.75,0,s*.12);break}
   case 'vedova':{const g=c.createLinearGradient(s*.8,0,-s*2.4,0);g.addColorStop(0,rgba(Bd,.95));g.addColorStop(1,rgba(Bd,0));c.fillStyle=g;c.beginPath();c.moveTo(s*.9,0);
    c.bezierCurveTo(s*.6,-s*.7,-s*.6,-s*.9+Math.sin(t)*s*.2,-s*2.4,-s*.6+Math.sin(t*1.3)*s*.4);for(let i=0;i<8;i++){const u=i/7,yy=-s*.6+u*s*1.2;c.lineTo(-s*(2.4+.25*Math.sin(t*2+i)),yy+Math.sin(t*1.3+u*3)*s*.4)}
    c.bezierCurveTo(-s*.6,s*.9+Math.sin(t)*s*.2,s*.6,s*.7,s*.9,0);c.fill();c.strokeStyle=rgba(G,.25);c.lineWidth=s*.02;for(let i=0;i<4;i++){c.beginPath();c.moveTo(s*.5,(i-1.5)*s*.15);c.quadraticCurveTo(-s*.8,(i-1.5)*s*.4,-s*2,(i-1.5)*s*.35+Math.sin(t+i)*s*.2);c.stroke()}
    c.fillStyle='rgba(0,0,0,.85)';c.beginPath();c.ellipse(s*.45,0,s*.28,s*.34,0,0,TAU);c.fill();break}}
  c.restore()}
 // i figli del Polipo: navi organiche, piccoli polipi con lo scafo di carne e placche
 function drawBrood(c,x,y,ang,s,t,al){c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=al==null?1:al;c.lineCap='round';
  for(let i=0;i<4;i++){const a0=Math.PI+(i-1.5)*.35;c.strokeStyle='#2a1832';c.lineWidth=s*.14;c.beginPath();let px=-s*.2,py=(i-1.5)*s*.12;c.moveTo(px,py);for(let j=1;j<=6;j++){const u=j/6;px+=Math.cos(a0+Math.sin(t*3+i+u*3)*.5)*s*.16;py+=Math.sin(a0+Math.sin(t*3+i+u*3)*.5)*s*.16;c.lineTo(px,py)}c.stroke()}
  c.fillStyle='#2e1c3c';c.beginPath();c.ellipse(s*.1,0,s*.5,s*.3,0,0,TAU);c.fill();c.fillStyle='#5a4a62';c.fillRect(-s*.05,-s*.28,s*.3,s*.1);c.fillRect(-s*.05,s*.18,s*.3,s*.1);
  c.fillStyle='rgba(176,76,255,.95)';c.beginPath();c.arc(s*.38,0,s*.08,0,TAU);c.fill();c.restore()}
 const spriteCache=new Map();
 function sprite(k,brood){const key=k+(brood?'b':'');if(spriteCache.has(key))return spriteCache.get(key);const cv=document.createElement('canvas');cv.width=cv.height=brood?96:160;const c=cv.getContext('2d');
  if(brood)drawBrood(c,48,48,-Math.PI/2,40,1.2,1);else drawEvil(c,80,80,-Math.PI/2,k==='usuraio'||k==='cucitrice'?34:44,k,1.3,1);spriteCache.set(key,cv);return cv}

 /* ══════ stato ══════ */
 const ST=()=>{const S=state.evil??={g:{},next:{},killed:[],n:0};S.g??={};S.next??={};S.killed??=[];return S};
 const galaxies=()=>{const out=['-1'];try{for(const k of Object.keys(window.__GX||{}))out.push(String(k))}catch(e){}return out};
 const alive=gk=>ST().g[gk]||null;
 const evilHere=si=>{const E=ST().g[gOf(si)];return E&&E.si===si?E:null};
 function pickSystem(gk,k,seed){const cand=[];for(let i=0;i<systems.length;i++){const s=systems[i];if(!s||!s.planets||s.planets.length<2||gOf(i)!==gk)continue;if(i===0||i===state.system||(typeof charterSystemId!=='undefined'&&i===charterSystemId))continue;
   if(k==='polipo'||k==='architetto'){if(!s.planets.some(p=>!p.gone&&p.population>0))continue}cand.push(i)}
  if(!cand.length)return null;return cand[hs(seed)%cand.length]}
 function spawn(gk){const S=ST(),last=(S.killed.filter(x=>x.g===gk).slice(-1)[0]||{}).k,seed=hs((S.n+1)*7919+day()*31+(+gk+2)*131);
  const pool=KEYS.filter(k=>k!==last);let k=pool[seed%pool.length];let si=pickSystem(gk,k,seed);if(si==null){k='usuraio';si=pickSystem(gk,k,seed)}if(si==null)return;
  S.n++;const E={id:'ev'+S.n,k,si,born:day(),seed,brood:0,tre:0,pl:[],last:day(),grow:0,cage:null};
  if(k==='polipo'){const ps=systems[si].planets.filter(p=>!p.gone&&p.population>0);if(ps.length)E.pl=[ps[hs(seed+3)%ps.length].id]}
  if(k==='architetto'){const ps=systems[si].planets.filter(p=>!p.gone&&p.population>0);if(ps.length)E.cage=ps[hs(seed+5)%ps.length].id}
  S.g[gk]=E;try{log('☠️ Nella '+(gk==='-1'?'nostra galassia':'galassia vicina')+' si è svegliato '+EV[k].n+' · '+systems[si].name)}catch(e){}}
 function ensure(){const S=ST();if(day()<8)return;/* i primi giorni di una partita nuova sono tranquilli */for(const gk of galaxies()){if(S.g[gk])continue;if(S.next[gk]!=null&&day()<S.next[gk])continue;spawn(gk)}}

 /* ══════ economia e malvagità quotidiane ══════ */
 const pKey=(si,pi)=>si+':'+pi;
 function estIncome(si,p){const key=pKey(si,p.id),tax=Math.round(20+Math.min(250,(p.population||0)/400));if(state.owned&&state.owned.includes(key)){try{return tax+_rev(state.colonies&&state.colonies[key])}catch(e){return tax+45}}return tax}
 function tagColonies(){const S=ST();for(const c of Object.values(state.colonies||{})){if(c){delete c.infested;delete c.dimmed}}
  for(const E of Object.values(S.g)){if(E.k==='polipo')for(const pi of E.pl){const key=pKey(E.si,pi);if(state.owned&&state.owned.includes(key)){state.colonies??={};const c=state.colonies[key]??={};c.infested=E.id}}
   if(E.k==='corolla')for(const key of state.owned||[]){if(+key.split(':')[0]===E.si){state.colonies??={};const c=state.colonies[key]??={};c.dimmed=E.id}}}}
 const shipsIn=si=>state.ships.filter((s,i)=>i===0?state.system===si:(s.home===si||s.destination===si||(s.role==='Scorta'&&state.system===si)));
 function evilDaily(){const S=ST();ensure();
  for(const [gk,E] of Object.entries(S.g)){const sys=systems[E.si];if(!sys)continue;
   switch(E.k){
    case 'polipo':{E.pl=E.pl.filter(pi=>{const p=sys.planets[pi];return p&&!p.gone&&p.population>0});
     let inc=0;for(const pi of E.pl)inc+=estIncome(E.si,sys.planets[pi]);E.tre+=inc;E.inc=inc;const cap=Math.min(16,3+E.pl.length*3);
     while(E.tre>=180&&E.brood<cap){E.tre-=180;E.brood++}
     if(day()-(E.lastConq||E.born)>=6&&E.brood>=3){const free=sys.planets.filter(p=>!p.gone&&p.population>0&&!E.pl.includes(p.id));if(free.length){const p=free[hs(E.seed+day())%free.length];E.pl.push(p.id);E.lastConq=day();
       const mine=state.owned&&state.owned.includes(pKey(E.si,p.id));try{(mine?toast:log)('🐙 '+EV.polipo.n+' afferra '+p.name+(mine?': perdi i contatti con la tua colonia':' ('+sys.name+')'))}catch(e){}}}
     if(!E.pl.length&&E.brood<=0){}break}
    case 'cucitrice':for(let i=1;i<state.ships.length;i++){const s=state.ships[i];if(s.escortLease)continue;if(s.destination===E.si||s.home===E.si){s.progress=0;s.stitched=day()}}break;
    case 'ladro':try{for(const s of shipsIn(E.si)){const c=s.crew&&s.crew.members&&s.crew.members[0];if(c&&c.mastery)for(const a in c.mastery)c.mastery[a]=Math.max(0,c.mastery[a]-3)}}catch(e){}break;
    case 'campanaro':try{for(let i=0;i<state.ships.length;i++){const s=state.ships[i];const si=i===0?state.system:s.home;if(si==null||gOf(si)!==gk||!s.crew)continue;s.crew.condition=Math.max(40,(s.crew.condition??100)-3)}}catch(e){}break;
    case 'architetto':{const p=sys.planets[E.cage];if(p&&p.population>0)p.population=Math.max(0,Math.floor(p.population*.97));break}
    case 'sarto':E.grow=Math.min(30,(E.grow||0)+1);break}}
  tagColonies()}
 const _daily=daily;daily=function(){const r=_daily.apply(this,arguments);try{evilDaily()}catch(e){}return r};
 const _rev=colonyRevenue;colonyRevenue=function(c){const v=_rev.apply(this,arguments);try{if(c&&c.infested&&Object.values(ST().g).some(E=>E.id===c.infested))return 0;if(c&&c.dimmed&&Object.values(ST().g).some(E=>E.id===c.dimmed))return Math.round(v*.5)}catch(e){}return v};
 const infestedBy=(si,pi)=>{const E=evilHere(si);return E&&E.k==='polipo'&&E.pl.includes(pi)?E:null};

 /* ══════ battaglie ══════ */
 try{if(window.__enemyScale){window.__enemyScale.RATIO.evilLev=.8;window.__enemyScale.RATIO.evilBrood=.45}}catch(e){}
 function fight(gk,brood){const E=alive(gk);if(!E||state.system!==E.si)return;if(battle&&!battle.result)return;try{close()}catch(e){}
  const sp=EV[E.k],grow=1+(E.grow||0)*.03;
  if(brood){const n=Math.max(1,Math.min(6,E.brood));deployBattle({kind:'evilBrood',evilG:gk,enemy:-1,shipRole:'Pirata',npcSeed:E.seed%97,color:'#b04cff',count:n,hull:60,shield:14,power:16,reward:120*n,name:'Figli del Polipo'});return}
  const n=1+(E.k==='polipo'?Math.min(7,E.brood):2);
  deployBattle({kind:'evilLev',evilG:gk,enemy:-1,shipRole:'Militare',npcSeed:E.seed%97,color:sp.glow,count:n,hull:Math.round(260*sp.hp*grow),shield:Math.round(60*sp.hp),power:Math.round(48*grow),reward:4000+(E.tre||0),name:sp.n})}
 const _dep=deployBattle;deployBattle=function(cfg){const r=_dep.apply(this,arguments);
  try{const b=battle;if(b&&!b.result&&cfg&&b.evilG!=null&&!b.evilStyled){b.evilStyled=1;const E=alive(b.evilG);if(E)b.evilK=b.kind==='evilLev'?E.k:null;
    b.enemies.forEach((u,i)=>{if(b.kind==='evilLev'&&i===0&&E){u.sprite=sprite(E.k);u.name=EV[E.k].n;u.size=E.k==='polipo'||E.k==='corolla'?230:200;u.radius=54;u.hull=u.maxHull=Math.round((u.maxHull||u.hull)*1.4);u.torpedoes=false;u.missiles=[]}
     else{const k=E?E.k:'polipo';u.sprite=k==='polipo'?sprite('polipo',true):sprite(k);u.name=k==='polipo'?'Figlio del Polipo':'Frammento di '+EV[k].n;u.size=k==='polipo'?60:70;u.radius=15;u.torpedoes=false;u.missiles=[]}})}
   if(b&&!b.result&&!b.silenced){const E=evilHere(state.system);if(E&&E.k==='vedova'){b.silenced=1;for(const u of b.allies||[])if(u.accuracy)u.accuracy*=.7;try{combatLog(b,'🤫 La Vedova del Silenzio mangia i suoni: le tue navi sparano alla cieca')}catch(e){}}}}catch(e){}
  return r};
 const _fin=finishBattle;finishBattle=function(outcome){const b=battle,done=!b||b.result;const r=_fin.apply(this,arguments);
  try{if(!done&&b&&b.evilG!=null&&outcome==='victory'){const E=alive(b.evilG);if(E){
    if(b.kind==='evilBrood'){E.brood=Math.max(0,E.brood-b.enemies.length);toast('🐙 Hai distrutto '+b.enemies.length+' figli del Polipo · ne restano '+E.brood)}
    else destroy(b.evilG)}}}catch(e){}return r};
 function destroy(gk){const S=ST(),E=S.g[gk];if(!E)return;delete S.g[gk];S.killed.push({g:gk,k:E.k,d:day(),si:E.si});S.next[gk]=day()+4;tagColonies();
  try{toast('☠️ '+EV[E.k].n+' è stato distrutto! '+(E.k==='polipo'&&E.pl.length?'I pianeti di '+systems[E.si].name+' tornano a parlare. ':'')+'Fra qualche giorno, altrove, se ne sveglierà un altro.')}catch(e){}
  try{log('☠️ '+EV[E.k].n+' distrutto a '+systems[E.si].name)}catch(e){}try{window.__levTrophy&&window.__levTrophy({k:'evil',name:EV[E.k].n})}catch(e){}save(0,false)}

 /* ══════ scheda ══════ */
 function evilMenu(gk){const E=alive(gk);if(!E)return;const sp=EV[E.k],sys=systems[E.si],near=state.system===E.si;
  let h='<h2>☠️ '+esc(sp.n)+'</h2>'+(sp.t?'<p class="muted">'+esc(sp.t)+'</p>':'')+'<p>'+esc(sp.lore)+'</p><p><b>Cosa fa:</b> '+esc(sp.ill)+'</p><p>Sistema: <b>'+esc(sys.name)+'</b> · sveglio da '+(day()-E.born)+' giorni</p>';
  if(E.k==='polipo'){const names=E.pl.map(pi=>sys.planets[pi]&&sys.planets[pi].name).filter(Boolean);h+='<p>🪐 Pianeti afferrati: <b>'+(names.length?esc(names.join(', ')):'nessuno')+'</b> · introiti che gli vanno '+fmt(E.inc||0)+' cr al giorno · figli in volo: <b>'+E.brood+'</b></p>'}
  if(E.k==='sarto')h+='<p>Cresciuto di '+(E.grow||0)+' giorni di scafi mangiati.</p>';
  h+='<p class="muted">Ce n’è uno solo per galassia: distrutto lui, fra qualche giorno se ne sveglia un altro.</p><div class="actions">';const b={};
  if(near){h+=B('evA','⚔️ Attacca '+esc(sp.n));b.evA=()=>fight(gk,false);if(E.k==='polipo'&&E.brood>0){h+=B('evB','🐙 Attacca i suoi figli ('+Math.min(6,E.brood)+')');b.evB=()=>fight(gk,true)}}
  else h+='<p>Raggiungi '+esc(sys.name)+' per affrontarlo.</p>';
  h+='</div>';menu('evil:'+gk,()=>evilMenu(gk),h,b)}

 /* ══════ mondi afferrati dal Polipo: niente contatti ══════ */
 const _sl=showLocation;showLocation=function(a){try{const p=a&&a.p;if(p){const E=infestedBy(state.system,p.id);if(E){const gk=gOf(E.si);
    menu('lostPlanet:'+p.id,()=>showLocation(a),'<h2>📵 '+esc(p.name)+'</h2><p>Nessun contatto con gli abitanti. Le braccia di vetro nero del <b>'+esc(EV.polipo.n)+'</b> avvolgono il pianeta: le comunicazioni tacciono, il mercato è chiuso, tasse e introiti vanno a lui.</p><div class="actions">'+B('lpGo','✦ Raggiungi')+B('lpEv','☠️ Il Polipo')+'</div>',
     {lpGo:()=>{try{setTarget(a.pos,a.kind,p.id)}catch(e){}},lpEv:()=>evilMenu(gk)});return}}}catch(e){}return _sl.apply(this,arguments)};
 const _mk=market;market=function(p){try{if(p&&infestedBy(state.system,p.id)){toast('📵 Nessun contatto con gli abitanti di '+p.name);return}}catch(e){}return _mk.apply(this,arguments)};

 /* ══════ salti: pedaggio dell'Usuraio, Nodo, agguato del Sarto, avviso all'arrivo ══════ */
 if(typeof jump==='function'){const _j=jump;jump=function(id,cost){const from=state.system;try{const E=evilHere(from);if(E&&E.k==='nodo'&&cost>0&&id!==from){cost=Math.round(cost*3);toast('🪢 Il Nodo trattiene la nave: il salto costa il triplo')}}catch(e){}
  const r=_j.call(this,id,cost);
  try{if(state.system!==from){const E=evilHere(state.system);if(E){const sp=EV[E.k];
    if(E.k==='usuraio'){const fee=Math.min(4000,Math.floor((state.credits||0)*.1));state.credits-=fee;toast('💰 '+sp.n+' riscuote il pedaggio: −'+fmt(fee)+' cr')}
    else toast('☠️ Qui vive '+sp.n+': '+sp.ill);
    if(E.k==='sarto'&&Math.random()<.4)setTimeout(()=>{try{if(state.system===E.si&&!(battle&&!battle.result)){toast('🧵 '+sp.n+' esce dai rottami: agguato!');fight(gOf(E.si),false)}}catch(e){}},2500)}}}catch(e){}
  return r}}

 /* ══════ disegno in mappa ══════ */
 const marks=[];let lastAmbush=0;
 function bossPos(E,t){const sys=systems[E.si];
  if(E.k==='polipo'&&E.pl.length){const p=sys.planets[E.pl[0]];if(p){const q=planetPos(p),R=(p.size||10)*systemPlanetScale;return {x:q.x,y:q.y,ang:Math.atan2(q.y,q.x),s:R*.9,at:p}}}
  if(E.k==='corolla')return {x:0,y:0,ang:t*.05,s:520};
  if(E.k==='architetto'&&E.cage!=null){const p=sys.planets[E.cage];if(p&&!p.gone){const q=planetPos(p),R=(p.size||10)*systemPlanetScale;return {x:q.x+R*1.5,y:q.y,ang:t*.1,s:R*.7}}}
  const R=outer(E.si)*.7,a=(E.seed%628)/100+t*.012;return {x:Math.cos(a)*R,y:Math.sin(a)*R,ang:a+Math.PI/2,s:(E.k==='sarto'?200*(1+(E.grow||0)*.02):190)}}
 const _draw=draw;draw=function(){const r=_draw.apply(this,arguments);marks.length=0;
  try{const t=performance.now()/1000,z=state.zoom;
   if(state.mode==='system'&&!(battle&&!battle.result)){const E=evilHere(state.system);if(E){ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);const P=bossPos(E,t),p=W2S(P.x,P.y),s=Math.max(10,P.s*z);
     // il polipo avvolge il suo pianeta; gli altri pianeti afferrati portano un braccio di vetro nero
     if(E.k==='polipo'){for(const pi of E.pl.slice(1)){const pl=systems[E.si].planets[pi];if(!pl)continue;const q=planetPos(pl),qs=W2S(q.x,q.y),R=Math.max(4,(pl.size||10)*systemPlanetScale*z);
       ctx.strokeStyle='rgba(30,16,40,.9)';ctx.lineWidth=Math.max(1.5,R*.25);for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(qs.x,qs.y,R*(1.02+k*.05),t*.4+k*2.1,t*.4+k*2.1+2.2);ctx.stroke()}
       ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(200,140,255,.9)';ctx.fillText('📵 '+pl.name,qs.x,qs.y+R+14)}}
     drawEvil(ctx,p.x,p.y,P.ang+Math.PI,s,E.k,t,.95);
     ctx.font='11px monospace';ctx.textAlign='center';ctx.fillStyle=rgba(EV[E.k].glow,.95);ctx.fillText('☠️ '+EV[E.k].n,p.x,p.y-s*1.7-8);marks.push({kind:'boss',x:p.x,y:p.y,r:Math.max(36,s*1.3),wx:P.x,wy:P.y,E});
     // i figli: navi organiche che girano attorno ai pianeti afferrati e pattugliano il sistema
     if(E.k==='polipo'&&E.brood>0){const n=Math.min(16,E.brood);for(let i=0;i<n;i++){const pi=E.pl[i%Math.max(1,E.pl.length)],pl=pi!=null&&systems[E.si].planets[pi];const c0=pl?planetPos(pl):{x:0,y:0};
       const rr=(i%3===2?outer(E.si)*.45:((pl&&pl.size)||10)*systemPlanetScale*(2.2+(i%4)*.5)),a=t*(.05+.02*(i%3))*(i%2?1:-1)+i*2.4,wx=c0.x+Math.cos(a)*rr,wy=c0.y+Math.sin(a)*rr,q=W2S(wx,wy),bs=Math.max(6,40*z);
       drawBrood(ctx,q.x,q.y,a+(i%2?1:-1)*Math.PI/2,bs,t+i,.95);marks.push({kind:'brood',x:q.x,y:q.y,r:Math.max(22,bs*1.4),E});
       if(Math.hypot(wx-state.x,wy-state.y)<420&&Date.now()-lastAmbush>60000&&!state.docked){lastAmbush=Date.now();setTimeout(()=>{try{if(!(battle&&!battle.result)&&state.system===E.si){toast('🐙 I figli del Polipo ti attaccano!');fight(gOf(E.si),true)}}catch(e){}},50)}}}
     ctx.restore()}}
   else if(state.mode==='galaxy'){const zz=state.galaxyZoom,ox=W/2-state.galaxyX*zz,oy=H/2-state.galaxyY*zz;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    for(const E of Object.values(ST().g)){const s=systems[E.si];if(!s)continue;let known=true;try{known=systemKnown(E.si)}catch(e){}if(!known)continue;const x=ox+s.x*zz,y=oy+s.y*zz;
     const pulse=.6+.4*Math.sin(t*3);ctx.strokeStyle=rgba(EV[E.k].glow,.8*pulse);ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,10+4*pulse,0,TAU);ctx.stroke();ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('☠️',x,y-14);
     ctx.font='10px monospace';ctx.fillStyle=rgba(EV[E.k].glow,.9);ctx.fillText(EV[E.k].n,x,y+24)}ctx.restore()}
  }catch(e){try{ctx.restore()}catch(_){}}return r};
 try{let down=null;C.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}},true);
  C.addEventListener('pointerup',e=>{const d0=down;down=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system')return;if(battle&&!battle.result)return;
   const r=C.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
   for(const mk of marks){if(Math.hypot(mk.x-sx,mk.y-sy)>mk.r)continue;e.stopImmediatePropagation();const gk=gOf(mk.E.si);
    if(mk.kind==='brood'){fight(gk,true);return}evilMenu(gk);return}},true)}catch(e){}

 /* ══════ v6.50 · in battaglia ognuno ha un attacco suo e piega le regole dell'arena ══════ */
 const alv=u=>u&&u.hull>0,allies=b=>(b.allies||[]).filter(alv),near=(u,list)=>{let best=null,bd=1e18;for(const v of list){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<bd){bd=d;best=v}}return best};
 const hit=(b,u,dmg,tint)=>{u._evAcc=(u._evAcc||0)+dmg;if(u._evAcc<1)return;const d=Math.floor(u._evAcc);u._evAcc-=d;try{damageCombatShip(b,u,{damage:d,hostile:true,x:u.x,y:u.y,tint:tint||'#ff5a5a',angle:0})}catch(e){u.hull-=d}};
 const fxAt=(b,x,y,t,ty)=>{try{combatEffect(b,x,y,t,ty||'hit')}catch(e){}};
 const clog=(b,s)=>{try{combatLog(b,s)}catch(e){}};
 function ghostSprite(k){const key=k+'g';if(spriteCache.has(key))return spriteCache.get(key);const s=sprite(k),cv=document.createElement('canvas');cv.width=s.width;cv.height=s.height;const c=cv.getContext('2d');c.globalAlpha=.12;c.drawImage(s,0,0);spriteCache.set(key,cv);return cv}
 function evilStep(b,dt){const B=b.enemies[0];if(!alv(B))return;const k=b.evilK,M=b.mech??={t:0,ev:0},A=allies(b);if(!A.length)return;M.t+=dt;const T=b.time;
  switch(k){
   case 'polipo':{// l'abbraccio: un braccio afferra una nave, la trascina verso la bocca e la stritola
    if(!M.grab&&T>(M.next||4)){const v=near(B,A);if(v&&Math.hypot(v.x-B.x,v.y-B.y)<900){M.grab=v;M.until=T+3.5;clog(b,'🐙 Il Polipo afferra '+v.name+' con un braccio di vetro nero!')}M.next=T+7}
    if(M.grab){const v=M.grab;if(!alv(v)||T>M.until){M.grab=null;break}v.disabledUntil=T+.15;const dx=B.x-v.x,dy=B.y-v.y,L=Math.hypot(dx,dy)||1;if(L>B.radius+v.radius+8){v.x+=dx/L*130*dt;v.y+=dy/L*130*dt}hit(b,v,(5+v.maxHull*.012)*dt*4,'#b04cff')}break}
   case 'usuraio':{// le sfere della collana partono come proiettili che inseguono; e ogni tanto riscuote gli interessi
    if(T>(M.next||3)){M.next=T+6;for(let i=0;i<3;i++){const v=A[(i+Math.floor(T))%A.length],a=Math.atan2(v.y-B.y,v.x-B.x)+(i-1)*.6;b.bolts.push({x:B.x,y:B.y,angle:a,speed:110,maxSpeed:230,turn:2.4,ttl:9,hostile:true,damage:14,missile:true,cls:'S',target:v,shooter:B,tint:'#ffd36b',trail:[],armed:.2})}
     const fee=Math.min(400,Math.floor((state.credits||0)*.01));if(fee>0){state.credits-=fee;b.usury=(b.usury||0)+fee;clog(b,'💰 L’Usuraio riscuote gli interessi: −'+fmt(fee)+' cr')}}break}
   case 'cucitrice':{// cuce due tue navi: si avvicinano e si dividono le ferite
    if(!M.pair&&T>(M.next||4)&&A.length>1){const a1=near(B,A),a2=near(a1,A.filter(u=>u!==a1));if(a2){M.pair=[a1,a2];M.until=T+6;M.h=[a1.hull,a2.hull];clog(b,'🧵 La Cucitrice cuce '+a1.name+' a '+a2.name+': ora soffrono insieme')}M.next=T+9}
    if(M.pair){const [u,v]=M.pair;if(!alv(u)||!alv(v)||T>M.until){M.pair=null;break}const du=M.h[0]-u.hull,dv=M.h[1]-v.hull;if(du>0)v.hull-=du*.6;if(dv>0)u.hull-=dv*.6;M.h=[u.hull,v.hull];
     const dx=v.x-u.x,dy=v.y-u.y,L=Math.hypot(dx,dy)||1;if(L>60){u.x+=dx/L*60*dt;u.y+=dy/L*60*dt;v.x-=dx/L*60*dt;v.y-=dy/L*60*dt}}break}
   case 'ladro':{// ruba il nome di una nave: per qualche secondo il capitano non sa più chi è e spara ai compagni
    if(!M.thief&&T>(M.next||5)&&A.length>1){const pool=A.filter(u=>!u.flagship);const v=pool[Math.floor(Math.random()*pool.length)];if(v){M.thief=v;M.until=T+4;clog(b,'🎭 Il Ladro di Nomi ruba il nome di '+v.name+': spara ai compagni!')}M.next=T+10}
    if(M.thief){const v=M.thief;if(!alv(v)||T>M.until){M.thief=null;break}v.disabledUntil=T+.15;if(T>(M.shot||0)){M.shot=T+.5;const o=near(v,A.filter(u=>u!==v));if(o)b.bolts.push({x:v.x,y:v.y,angle:Math.atan2(o.y-v.y,o.x-v.x),speed:340,ttl:1.6,hostile:true,damage:6+(v.power||10)*.25,shooter:v,tint:'#7af0ff'})}}break}
   case 'corolla':{// la gravità del fiore: tutto scivola verso la bocca, e vicino alla bocca si brucia
    for(const v of A){const dx=B.x-v.x,dy=B.y-v.y,L=Math.hypot(dx,dy)||1,f=Math.max(0,1-L/2600)*32;v.x+=dx/L*f*dt;v.y+=dy/L*f*dt;if(L<B.radius+120){hit(b,v,5*dt,'#ff3a2a');if(Math.random()<dt*3)fxAt(b,v.x,v.y,'#ff3a2a')}}
    for(const s of b.bolts){if(s.hostile)continue;const dx=B.x-s.x,dy=B.y-s.y,L=Math.hypot(dx,dy)||1;if(L<700){s.angle+=Math.atan2(Math.sin(Math.atan2(dy,dx)-s.angle),Math.cos(Math.atan2(dy,dx)-s.angle))*dt*.6}}break}
   case 'nodo':{// lo spazio si annoda: chi si allontana troppo rientra dal lato opposto
    const R=950;for(const v of A){const dx=v.x-B.x,dy=v.y-B.y,L=Math.hypot(dx,dy);if(L>R){v.x=B.x-dx/L*(R-40);v.y=B.y-dy/L*(R-40);fxAt(b,v.x,v.y,'#9cff5a','burst');if(!M.said){M.said=1;clog(b,'🪢 Il Nodo annoda lo spazio: chi fugge riappare dall’altra parte')}}}
    if(T>(M.next||6)&&A.length>1){M.next=T+9;const i=Math.floor(Math.random()*A.length),j=(i+1)%A.length,u=A[i],v=A[j];[u.x,v.x]=[v.x,u.x];[u.y,v.y]=[v.y,u.y];u.disabledUntil=v.disabledUntil=T+1.2;clog(b,'🪢 '+u.name+' e '+v.name+' si ritrovano uno al posto dell’altro')}break}
   case 'campanaro':{// rintocco: un'onda che spegne i motori e spinge via
    if(!M.wave&&T>(M.next||3)){M.wave={t0:T,hit:new Set()};M.next=T+5;try{window.playSfx&&window.playSfx('ion')}catch(e){}}
    if(M.wave){const r=(T-M.wave.t0)/1.6*1500;if(r>1500){M.wave=null;break}M.wave.r=r;for(const v of A){if(M.wave.hit.has(v))continue;const dx=v.x-B.x,dy=v.y-B.y,L=Math.hypot(dx,dy)||1;if(Math.abs(L-r)<40){M.wave.hit.add(v);v.disabledUntil=T+1.2;v.x+=dx/L*150;v.y+=dy/L*150;hit(b,v,7,'#ffb060')}}}break}
   case 'architetto':{// muri d'ossa che fermano i tuoi colpi; vanno abbattuti
    const Wl=b.walls??=[];if(T>(M.next||2.5)&&Wl.length<4){M.next=T+6;const v=near(B,A);if(v){const a=Math.atan2(v.y-B.y,v.x-B.x),d=Math.min(420,Math.hypot(v.x-B.x,v.y-B.y)*.5),cx=B.x+Math.cos(a)*d,cy=B.y+Math.sin(a)*d,px=-Math.sin(a)*140,py=Math.cos(a)*140;Wl.push({x1:cx-px,y1:cy-py,x2:cx+px,y2:cy+py,hp:70});clog(b,'🦴 L’Architetto alza un muro d’ossa')}}
    break}
   case 'sarto':{// lancia le lamiere che indossa; ogni tua nave distrutta diventa sua armatura
    if(T>(M.next||2)){M.next=T+3.5;const v=near(B,A);if(v)b.bolts.push({x:B.x,y:B.y,angle:Math.atan2(v.y-B.y,v.x-B.x),speed:260,ttl:3,hostile:true,damage:18,shooter:B,tint:'#9aa3ad'})}
    const dead=(b.allies||[]).filter(u=>u.hull<=0&&!u.sewn);for(const u of dead){u.sewn=1;B.maxHull=Math.round(B.maxHull*1.12);B.hull=Math.min(B.maxHull,B.hull+B.maxHull*.15);clog(b,'🧵 Il Sarto si cuce addosso lo scafo di '+u.name)}break}
   case 'vedova':{// sparisce: finché è invisibile i colpi le passano attraverso; si mostra solo per pochi istanti
    const vis=((T%6)<1.4);B.sprite=vis?sprite('vedova'):ghostSprite('vedova');M.vis=vis;break}}}
 // prima del passo: muri d'ossa contro i tuoi colpi, invisibilità della Vedova
 if(typeof stepCombat==='function'){const _sc=stepCombat;stepCombat=function(b,dt){let keep=null;
  try{if(b&&b.kind==='evilLev'&&b.evilK){const B=b.enemies[0];
    if(b.walls&&b.walls.length){for(const s of b.bolts){if(s.hostile||s.ttl<=0)continue;const nx=s.x+Math.cos(s.angle||0)*(s.speed||300)*dt*2,ny=s.y+Math.sin(s.angle||0)*(s.speed||300)*dt*2;for(const w of b.walls){if(w.hp<=0)continue;if(segX(s.x,s.y,nx,ny,w.x1,w.y1,w.x2,w.y2)){w.hp-=s.damage||5;s.ttl=0;fxAt(b,s.x,s.y,'#e8e0cc');break}}}b.walls=b.walls.filter(w=>w.hp>0)}
    if(b.evilK==='vedova'&&alv(B)&&b.mech&&!b.mech.vis)keep=B.hull}}catch(e){}
  const r=_sc.apply(this,arguments);
  try{if(b&&b.kind==='evilLev'&&b.evilK){if(keep!=null&&b.enemies[0].hull>0)b.enemies[0].hull=Math.max(b.enemies[0].hull,keep);if(!r)evilStep(b,dt)}}catch(e){}
  return r}}
 function segX(ax,ay,bx,by,cx,cy,dx,dy){const d=(bx-ax)*(dy-cy)-(by-ay)*(dx-cx);if(!d)return false;const u=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))/d,v=((cx-ax)*(by-ay)-(cy-ay)*(bx-ax))/d;return u>=0&&u<=1&&v>=0&&v<=1}
 // disegno degli effetti nell'arena
 if(typeof drawBattleArena==='function'){const _ba=drawBattleArena;drawBattleArena=function(c,b){const r=_ba.apply(this,arguments);
  try{if(b&&b.kind==='evilLev'&&b.evilK){const B=b.enemies[0],M=b.mech||{},t=b.time,G=EV[b.evilK].glow;if(!alv(B))return r;c.save();c.lineCap='round';
    switch(b.evilK){
     case 'polipo':if(M.grab&&alv(M.grab)){const v=M.grab,mx=(B.x+v.x)/2+Math.sin(t*4)*40,my=(B.y+v.y)/2+Math.cos(t*3)*40;c.strokeStyle='#2c1a3c';c.lineWidth=14;c.beginPath();c.moveTo(B.x,B.y);c.quadraticCurveTo(mx,my,v.x,v.y);c.stroke();c.strokeStyle=rgba(G,.6);c.lineWidth=3;c.stroke();c.beginPath();c.arc(v.x,v.y,v.radius+10,0,TAU);c.stroke()}break;
     case 'cucitrice':if(M.pair){const [u,v]=M.pair;c.strokeStyle='#ff4a6a';c.lineWidth=2.5;c.beginPath();for(let i=0;i<=16;i++){const k=i/16,x=u.x+(v.x-u.x)*k,y=u.y+(v.y-u.y)*k+Math.sin(k*12+t*6)*10;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}break;
     case 'ladro':if(M.thief&&alv(M.thief)){const v=M.thief;c.fillStyle='#d8d2c4';c.beginPath();c.ellipse(v.x,v.y-v.radius-16,12,15,0,0,TAU);c.fill();c.fillStyle='#14120e';c.beginPath();c.arc(v.x-4,v.y-v.radius-18,2.2,0,TAU);c.arc(v.x+4,v.y-v.radius-18,2.2,0,TAU);c.fill();c.strokeStyle=rgba(G,.7);c.lineWidth=2;c.beginPath();c.arc(v.x,v.y,v.radius+8,0,TAU);c.stroke()}break;
     case 'corolla':for(let i=0;i<5;i++){const R=(((t*.35+i/5)%1))*1400;c.strokeStyle=rgba(G,.18*(1-R/1400));c.lineWidth=2;c.beginPath();for(let a=0;a<=TAU+.01;a+=.2){const rr=R*(1+.06*Math.sin(a*8+t*2));const x=B.x+Math.cos(a+t*.3)*rr,y=B.y+Math.sin(a+t*.3)*rr;a?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}break;
     case 'nodo':c.strokeStyle=rgba(G,.25);c.setLineDash([10,14]);c.lineWidth=3;c.beginPath();c.arc(B.x,B.y,950,t*.1,t*.1+TAU);c.stroke();c.setLineDash([]);break;
     case 'campanaro':if(M.wave&&M.wave.r){c.strokeStyle=rgba(G,.6*(1-M.wave.r/1500));c.lineWidth=8;c.beginPath();c.arc(B.x,B.y,M.wave.r,0,TAU);c.stroke()}break;
     case 'architetto':for(const w of b.walls||[]){c.strokeStyle='#6f6656';c.lineWidth=16;c.beginPath();c.moveTo(w.x1,w.y1);c.lineTo(w.x2,w.y2);c.stroke();c.strokeStyle='#e8e0cc';c.lineWidth=10;c.stroke();const n=7;for(let i=0;i<=n;i++){const x=w.x1+(w.x2-w.x1)*i/n,y=w.y1+(w.y2-w.y1)*i/n;c.fillStyle='#e8e0cc';c.beginPath();c.arc(x,y,7,0,TAU);c.fill()}c.fillStyle='rgba(255,255,255,.7)';c.font='10px monospace';c.textAlign='center';c.fillText('🦴 '+Math.ceil(w.hp),(w.x1+w.x2)/2,(w.y1+w.y2)/2-14)}break;
     case 'sarto':for(let i=0;i<5;i++){const a=t*.8+i*TAU/5,x=B.x+Math.cos(a)*(B.radius+40),y=B.y+Math.sin(a)*(B.radius+40);c.save();c.translate(x,y);c.rotate(a*2);c.fillStyle=['#4a4f58','#6a3a2a','#3a4a5a','#5a5a48','#704a30'][i];c.fillRect(-9,-6,18,12);c.restore()}break;
     case 'vedova':if(!M.vis){c.fillStyle='rgba(200,176,255,.06)';c.beginPath();c.arc(B.x,B.y,B.radius*2.4,0,TAU);c.fill()}break}
    c.restore()}}catch(e){try{c.restore()}catch(_){}}return r}}
 window.__evil={EV,state:ST,ensure,spawn,destroy,fight,menu:evilMenu,daily:evilDaily,drawEvil,drawBrood,sprite,here:evilHere,
  // per le prove: fa comparire una specie precisa in un sistema
  force:(k,si)=>{const gk=gOf(si);const S=ST();delete S.g[gk];S.next[gk]=0;spawn(gk);const E=S.g[gk];if(E){E.k=k;E.si=si;E.pl=[];E.cage=null;const ps=systems[si].planets.filter(p=>!p.gone&&p.population>0);if(k==='polipo'&&ps.length)E.pl=[ps[0].id];if(k==='architetto'&&ps.length)E.cage=ps[0].id}tagColonies();return E}};
 setTimeout(()=>{try{if(state&&systems)ensure()}catch(e){}},4000);
})();
