/* ───────── v6.23 · Leviatani spaziali ─────────
   Dieci specie (palette LEV): colori scuri, gusti, carattere, comportamento, corteggiamento e prole.
   - Vivono migliaia di anni; la taglia cresce con l'età: da quella di una nave di classe 1 fino, di rado, a più di un pianeta.
   - Pacifici se nessuno li molesta. In battaglia chi li colpisce li fa infuriare contro la propria flotta; se a colpirli
     sei tu, se ne ricordano per un po' (occhi rossi, ti seguono, entrano infuriati nelle battaglie in quel sistema).
   - Branchi liberi in un sistema su sei; abbracciapianeti attorno a un pianeta su quaranta; un simbionte attorno a una
     stella su cinquanta; pellegrini in migrazione tra la nostra galassia e le vicine (mappa della galassia).
   - Stagione degli amori: le coppie danzano a spirale; finita la stagione nasce un piccolo che segue la madre e cresce
     (1 giorno di gioco = 1 anno di vita del leviatano).
   API: window.__levSpecies, window.__leviathans(), window.__levHere(), window.__levDbg(). Il bestiario (src/54) le legge. */
(function(){
 'use strict';
 const TAU=Math.PI*2,clampV=(v,a,b)=>v<a?a:v>b?b:v;
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rn=n=>hs(n)/4294967296;
 /* ══════════ palette delle specie ══════════ */
 // shape: whale | serpent | manta | ring | jelly | armor | lyre | geode | pilgrim · hab: outer | inner | shadow | planet | star | drift | debris | ship | belt | migrate
 const LEV=[
  {k:'balena',n:'Balena del vuoto',body:'#22364a',glow:'#7fe9ff',shape:'whale',seg:14,fat:1,hab:'outer',life:4200,min:40,max:320,pod:[2,5],calves:1,period:60,
   diet:'ghiaccio delle comete e polvere fredda',char:'placida e malinconica',beh:'nuota in branco lungo le orbite esterne e canta: i ricevitori di bordo gracchiano quando passa',
   mate:'la coppia nuota affiancata in larghi cerchi sincroni, accendendo le macchie luminose a turno',prole:'un solo piccolo a stagione, che nuota sotto la pinna della madre per secoli'},
  {k:'serpe',n:'Serpe delle maree solari',body:'#46202c',glow:'#ffb36b',shape:'serpent',seg:24,fat:.55,hab:'inner',life:2600,min:30,max:260,pod:[1,2],calves:3,period:45,
   diet:'plasma dei brillamenti stellari',char:'irrequieta e gelosa del suo tratto di cielo, ma non attacca',beh:'si avvolge vicino alla stella e cavalca le maree di plasma',
   mate:'due serpi si annodano l’una all’altra in una spirale stretta che dura giorni',prole:'tre piccoli che nascono dalla corona della stella e si disperdono presto'},
  {k:'manta',n:'Manta d’ombra',body:'#2c2846',glow:'#c49bff',shape:'manta',seg:8,fat:1.4,hab:'shadow',life:6000,min:35,max:240,pod:[1,3],calves:1,period:70,
   diet:'luce delle stelle filtrata dalle ali',char:'timidissima',beh:'si nasconde nel cono d’ombra dei pianeti e si allontana se una nave si avvicina',
   mate:'le ali si sovrappongono in una danza lenta, finché le due ombre sembrano una sola',prole:'un cucciolo che viaggia sul dorso della madre'},
  {k:'cingimondo',n:'Cingimondo',body:'#243622',glow:'#9cff9a',shape:'ring',seg:30,fat:.7,hab:'planet',life:20000,min:260,max:900,pod:[1,1],calves:0,period:400,
   diet:'l’umidità delle alte atmosfere',char:'sonnolento, quasi immobile per secoli',beh:'si avvolge attorno a un pianeta come un anello vivente e gira lentissimo',
   mate:'si accoppia una volta ogni mille anni, quando due anelli si incrociano sullo stesso mondo',prole:'germogli che si staccano e vanno a dormire attorno alle lune vicine'},
  {k:'corona',n:'Corona vivente',body:'#3a1c10',glow:'#ffd36b',shape:'ring',seg:40,fat:.8,hab:'star',life:100000,min:500,max:1400,pod:[1,1],calves:0,period:999,
   diet:'il calore della sua stella, in cambio dell’idrogeno che le porta dalle nubi',char:'antica e indifferente',beh:'vive in simbiosi con una stella su cinquanta, avvolta attorno a lei',
   mate:'nessuno l’ha mai visto accoppiarsi',prole:'ogni qualche secolo una scintilla le si stacca dal corpo e se ne va'},
  {k:'medusa',n:'Medusa abissale',body:'#1e2e3e',glow:'#6bf0ff',shape:'jelly',seg:1,fat:1,hab:'drift',life:1200,min:22,max:150,pod:[5,11],calves:2,period:30,
   diet:'gas e polvere delle nebulose',char:'passiva: si lascia portare dalle correnti',beh:'fluttua in sciami e pulsa di luce',
   mate:'lo sciame lampeggia tutto insieme, sempre più in fretta',prole:'polipi minuscoli che restano attaccati allo sciame'},
  {k:'spazzino',n:'Spazzino corazzato',body:'#3a2e24',glow:'#ff8a5a',shape:'armor',seg:10,fat:1.1,hab:'debris',life:3000,min:28,max:220,pod:[1,3],calves:2,period:50,
   diet:'il metallo dei relitti e i rottami delle battaglie',char:'opportunista e curioso',beh:'pascola nelle nubi di rottami e segue le navi per vedere se lasciano qualcosa',
   mate:'i maschi si prendono a testate, poi la coppia pascola insieme',prole:'due piccoli che imparano a rosicchiare i rottami'},
  {k:'cantore',n:'Cantore dei fasci',body:'#2a2240',glow:'#ff7ad9',shape:'lyre',seg:12,fat:.75,hab:'ship',life:1800,min:25,max:170,pod:[1,2],calves:1,period:40,
   diet:'onde radio e segnali delle navi',char:'curiosissimo e giocherellone',beh:'si avvicina alle navi e le accompagna a distanza, ascoltando le comunicazioni',
   mate:'duetti di cinguettii radio che si sentono anche a bordo',prole:'un piccolo che imita i segnali delle navi'},
  {k:'geode',n:'Geode errante',body:'#24303a',glow:'#bff6ff',shape:'geode',seg:8,fat:1.45,hab:'belt',life:9000,min:45,max:380,pod:[1,2],calves:1,period:120,
   diet:'i minerali degli asteroidi',char:'lento e testardo',beh:'pascola nelle fasce di asteroidi, con cristalli che gli crescono sul dorso',
   mate:'una volta ogni mille anni i cristalli di due geodi si fondono',prole:'un uovo di pietra lasciato nella fascia, che si schiude dopo secoli'},
  {k:'pellegrino',n:'Pellegrino intergalattico',body:'#1c2034',glow:'#a8c4ff',shape:'pilgrim',seg:18,fat:.9,hab:'migrate',life:30000,min:60,max:420,pod:[4,8],calves:1,period:90,
   diet:'nulla: vive delle riserve accumulate in millenni',char:'solenne, sempre in viaggio',beh:'migra in mandrie tra una galassia e l’altra e attraversa i sistemi di confine',
   mate:'si accoppia durante il viaggio, senza fermarsi',prole:'i piccoli nascono in volo e crescono dentro la mandria'}];
 const NAMES=['Vecchio Re','Madre Grigia','L’Ospite','Senzanome','Cicatrice','Lanterna','Il Lento','Vedova d’Ambra','Coro','Sette Lune','Ossa Bianche','Il Pellegrino','Ninnananna','Zanna di Brina','La Sposa','Tuono Sordo','Occhio Lungo','Ruggine','Ultimo Canto','Mareggiata','Fumo','Antica','Brace','Silenzio','Pietra Viva','Velo','Re dei Pozzi','Nonna Luna','Ferro Dolce','Eco'];
 const SP=Object.fromEntries(LEV.map(s=>[s.k,s]));
 window.__levSpecies=LEV.map(s=>({k:s.k,n:s.n,diet:s.diet,char:s.char,beh:s.beh,mate:s.mate,prole:s.prole,life:s.life,col:s.body}));

 /* ══════════ chi vive dove ══════════ */
 let nameN=0;const nameFor=h=>NAMES[(h+nameN++*7)%NAMES.length];
 const sizeAt=(sp,age)=>sp.min+(sp.max-sp.min)*(1-Math.exp(-age/(sp.life*.33)));
 function edgeSystem(i){try{const s=systems[i];let far=0;for(const o of systems)far=Math.max(far,Math.hypot(o.x,o.y));return Math.hypot(s.x,s.y)>far*.82}catch(e){return false}}
 const pods=new Map();
 function podsOf(si){
  if(pods.has(si))return pods.get(si);
  const out=[],s=systems[si];if(!s||!s.planets||!s.planets.length||(typeof charterSystemId!=='undefined'&&si===charterSystemId)){pods.set(si,out);return out}
  const mk=(sp,h,n,extra)=>{const P={id:'L'+si+'_'+out.length,si,sp,seed:h,members:[],off:hs(h+9)%sp.period,ph:rn(h+4)*TAU,dir:rn(h+6)<.5?-1:1,spd:.004+rn(h+3)*.006,...extra};
   for(let i=0;i<n;i++){const age=i===0&&rn(h+50)<.12?sp.life*(.85+rn(h+51)*.14):sp.life*(.15+rn(h+60+i)*.6);P.members.push({id:P.id+'_'+i,age,sex:i%2?'m':'f',name:i<2||n<4?nameFor(hs(h+i*13)):null,k:i})}
   out.push(P);return P};
  // simbionte di una stella su cinquanta
  {const h=hs(si*131+7);if(h%50===0)mk(SP.corona,h,1,{attach:'star'})}
  // abbracciapianeti
  s.planets.forEach((p,j)=>{const h=hs(si*977+j*31+5);if(!p.gone&&h%40===0)mk(SP.cingimondo,h,1,{attach:'planet',pj:j})});
  // branco libero in un sistema su sei
  {const h=hs(si*7919+311);if(h%6===0){const free=['balena','serpe','manta','medusa','spazzino','cantore','geode','balena','spazzino','medusa'],sp=SP[free[hs(h)%free.length]];
   const n=sp.pod[0]+hs(h+2)%(sp.pod[1]-sp.pod[0]+1);mk(sp,h,n,{})}}
  // mandria di pellegrini che attraversa i sistemi di confine
  {const h=hs(si*313+17);if(h%5===0&&edgeSystem(si)){const sp=SP.pellegrino;mk(sp,h,sp.pod[0]+hs(h+2)%(sp.pod[1]-sp.pod[0]+1),{cross:true})}}
  pods.set(si,out);return out;
 }
 window.__leviathans=()=>{const out=[];for(let i=0;i<systems.length;i++)for(const P of podsOf(i))for(const m of P.members)if(m.name)out.push({si:i,name:m.name,kind:P.sp.n,k:P.sp.k,age:Math.round(m.age+(state.day||0)),system:systems[i].name,attach:P.attach||null});return out};
 /* ══════════ stagioni, piccoli, età ══════════ */
 const day=()=>state.day||0;
 function season(P){const t=(day()+P.off)%P.sp.period;return t<4}
 function calvesOf(P){const sp=P.sp,out=[];if(!sp.calves)return out;
  const moms=P.members.filter(m=>m.sex==='f'&&P.members.some(x=>x.sex==='m'));
  for(const mom of moms){const lastEnd=Math.floor((day()+P.off-4)/sp.period)*sp.period-P.off+4;
   for(let c=0;c<2;c++){const born=lastEnd-c*sp.period;if(born<1||born>day())continue;const age=day()-born;
    for(let j=0;j<sp.calves;j++)out.push({mom,age:age+j*.3,id:mom.id+'_c'+born+'_'+j,j,calf:true})}}
  return out}
 /* ══════════ posizione sulla mappa del sistema ══════════ */
 const RT=new Map(); // stato di movimento per individuo
 function sysRadii(si){let R=900,first=null;try{for(const p of activePlanets(systems[si])){const q=planetPos(p),r=Math.hypot(q.x,q.y)+p.size*systemPlanetScale;R=Math.max(R,r)}}catch(e){}
  let belt=null;try{const a=asteroids();if(a&&a.length)belt=Math.hypot(a[0].pos.x,a[0].pos.y)}catch(e){}return {R,belt}}
 function anchorOf(P,t){
  const si=P.si,sp=P.sp,{R,belt}=sysRadii(si);let sun=380;try{sun=sunRadiusFor(systems[si])}catch(e){}
  if(P.attach==='star')return {x:0,y:0,ring:sun*1.32,rot:t*.01};
  if(P.attach==='planet'){try{const p=systems[si].planets[P.pj],q=planetPos(p);return {x:q.x,y:q.y,ring:p.size*systemPlanetScale*1.35,rot:t*.02*P.dir}}catch(e){return null}}
  if(P.cross){const L=R+2200,per=420,k=((t/per+P.ph/TAU)%1)*2-1,a=P.ph;return {x:Math.cos(a)*L*k-Math.sin(a)*R*.3,y:Math.sin(a)*L*k+Math.cos(a)*R*.3,a}}
  let r=R+520+rn(P.seed+9)*300;
  if(sp.hab==='inner')r=sun*2.6+rn(P.seed+9)*sun;
  if(sp.hab==='belt'&&belt)r=belt+(rn(P.seed+9)-.5)*200;
  const a=P.ph+P.dir*t*P.spd*(sp.hab==='inner'?2.2:1);
  let x=Math.cos(a)*r,y=Math.sin(a)*r*.9;
  if(sp.hab==='shadow'){try{const ps=activePlanets(systems[si]),p=ps[hs(P.seed)%ps.length],q=planetPos(p),L=Math.hypot(q.x,q.y)||1,d=p.size*systemPlanetScale*2.4+80*Math.sin(t*.05+P.ph);x=q.x+q.x/L*d;y=q.y+q.y/L*d}catch(e){}}
  if(sp.hab==='debris'){try{const cl=(state.debrisClouds||{})[si];if(cl&&cl.length){const c=cl[hs(P.seed)%cl.length];x=c.x+Math.cos(t*.03+P.ph)*260;y=c.y+Math.sin(t*.03+P.ph)*140}}catch(e){}}
  if(sp.hab==='drift'){x+=Math.sin(t*.02+P.ph)*400;y+=Math.cos(t*.017+P.ph)*300}
  return {x,y}}
 const grudge=id=>{const g=(state.levGrudge||{})[id];return g&&day()-g<15};
 function layout(P,t,dt){
  const A=anchorOf(P,t);if(!A)return [];const sp=P.sp,list=[];
  if(A.ring!=null){const m=P.members[0];list.push({m,ring:A.ring,cx:A.x,cy:A.y,rot:A.rot,size:sizeAt(sp,m.age+day())});return list}
  // dove vuole andare il branco: curiosi verso la nave, timidi lontano, rancorosi addosso
  let tx=A.x,ty=A.y;const lead=P.members[0],dS=Math.hypot(state.x-A.x,state.y-A.y),angry=P.members.some(m=>grudge(m.id));
  if(state.system===P.si){
   if(angry&&dS<4000){tx=state.x+120;ty=state.y+80}
   else if((sp.hab==='ship'||sp.k==='spazzino')&&dS<1800){const k=Math.atan2(A.y-state.y,A.x-state.x);tx=state.x+Math.cos(k)*380;ty=state.y+Math.sin(k)*380}
   else if(sp.hab==='shadow'&&dS<900){const k=Math.atan2(A.y-state.y,A.x-state.x);tx=A.x+Math.cos(k)*900;ty=A.y+Math.sin(k)*900}}
  let R0=RT.get(P.id);if(!R0){R0={x:tx,y:ty,a:A.a||0};RT.set(P.id,R0)}
  const k=Math.min(1,dt*(angry?.9:.35));const ox=R0.x,oy=R0.y;R0.x+=(tx-R0.x)*k;R0.y+=(ty-R0.y)*k;
  const vx=R0.x-ox,vy=R0.y-oy;if(Math.hypot(vx,vy)>.02)R0.a+=Math.atan2(Math.sin(Math.atan2(vy,vx)-R0.a),Math.cos(Math.atan2(vy,vx)-R0.a))*Math.min(1,dt*1.5);
  else if(A.a!=null)R0.a=A.a;else R0.a+=dt*.05*P.dir;
  const dance=season(P),sz0=sizeAt(sp,lead.age+day());
  P.members.forEach((m,i)=>{const size=sizeAt(sp,m.age+day());let x=R0.x,y=R0.y,a=R0.a;
   if(i>0){const row=Math.ceil(i/2),side=i%2?1:-1,back=row*sz0*1.6,lat=side*row*sz0*.9*(sp.k==='medusa'?1.6:1);
    x=R0.x-Math.cos(a)*back-Math.sin(a)*lat;y=R0.y-Math.sin(a)*back+Math.cos(a)*lat;
    x+=Math.sin(t*.4+i)*sz0*.2;y+=Math.cos(t*.37+i)*sz0*.2;
    if(dance&&m.sex==='m'){const mom=P.members[i-1]||lead,mp=list[i-1]||{x:R0.x,y:R0.y};const ang=t*(sp.k==='serpe'?1.6:.8)+i;x=mp.x+Math.cos(ang)*size*1.3;y=mp.y+Math.sin(ang)*size*1.3;a=ang+Math.PI/2}}
   list.push({m,x,y,a,size,dance:dance&&P.members.length>1,angry:grudge(m.id)})});
  for(const c of calvesOf(P)){const mm=list.find(q=>q.m===c.mom);if(!mm)continue;const size=sizeAt(sp,c.age)*.9,off=sp.k==='manta'&&c.age<3?0:mm.size*(.9+c.j*.5);
   list.push({m:c,x:mm.x-Math.cos(mm.a)*off+Math.sin(t*1.1+c.j)*size*.4,y:mm.y-Math.sin(mm.a)*off+Math.cos(t*.9+c.j)*size*.4,a:mm.a,size,calf:true})}
  return list}
 /* ══════════ disegno ══════════ */
 function drawBeast(c,x,y,ang,size,sp,t,angry,alpha,glowK){
  const A=alpha==null?1:alpha,body=sp.body,glow=sp.glow;c.save();c.globalAlpha=A;
  const halo=c.createRadialGradient(x,y,0,x,y,size*2.6);halo.addColorStop(0,glow+(glowK>1?'33':'18'));halo.addColorStop(1,glow+'00');c.fillStyle=halo;c.beginPath();c.arc(x,y,size*2.6,0,TAU);c.fill();
  if(sp.shape==='jelly'){const pul=1+Math.sin(t*2.4+x*.01)*.12;c.fillStyle=body;c.beginPath();c.ellipse(x,y,size*.7*pul,size*.55/pul,ang,Math.PI*.5,Math.PI*1.5,false);c.closePath();c.fill();
   c.strokeStyle=glow;c.globalAlpha=A*.5;c.lineWidth=Math.max(.8,size*.04);for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(x-Math.sin(ang)*i*size*.22,y+Math.cos(ang)*i*size*.22);for(let s=1;s<=6;s++){const d=s*size*.22,w=Math.sin(t*2+s+i)*size*.08;c.lineTo(x-Math.cos(ang)*d-Math.sin(ang)*(i*size*.22+w),y-Math.sin(ang)*d+Math.cos(ang)*(i*size*.22+w))}c.stroke()}
   c.globalAlpha=A*(.5+.4*Math.sin(t*3+y));c.fillStyle=glow;c.beginPath();c.arc(x,y,size*.16,0,TAU);c.fill();c.restore();return}
  const seg=sp.seg,step=size*(sp.shape==='serpent'?.26:sp.shape==='pilgrim'?.3:.34),waveA=sp.shape==='serpent'?.32:.12,pts=[];
  for(let i=0;i<seg;i++){const w=Math.sin(t*1.3-i*.45)*size*waveA*(i/seg);pts.push({x:x-Math.cos(ang)*i*step-Math.sin(ang)*w,y:y-Math.sin(ang)*i*step+Math.cos(ang)*w})}
  // pinne e ali
  c.fillStyle=body;
  if(sp.shape==='manta'||sp.shape==='whale'||sp.shape==='pilgrim'){const p=pts[Math.floor(seg*.3)],span=size*(sp.shape==='manta'?2.1:sp.shape==='pilgrim'?1.3:1.5),fl=Math.sin(t*1.2)*.25;
   for(const sd of [1,-1]){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+Math.cos(ang+sd*(1.9+fl))*span,p.y+Math.sin(ang+sd*(1.9+fl))*span);c.lineTo(p.x-Math.cos(ang)*size*.9,p.y-Math.sin(ang)*size*.9);c.closePath();c.fill()}}
  if(sp.shape==='pilgrim'||sp.shape==='lyre'){const p=pts[seg-1];for(const sd of [1,-1]){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-Math.cos(ang+sd*.5)*size*1.4,p.y-Math.sin(ang+sd*.5)*size*1.4);c.lineTo(p.x-Math.cos(ang)*size*.4,p.y-Math.sin(ang)*size*.4);c.closePath();c.fill()}}
  for(let i=seg-1;i>=0;i--){const p=pts[i],k=1-i/seg,r=size*sp.fat*(.28+.72*Math.sin(Math.min(1,(i+1)/(seg*.35))*Math.PI/2))*(.45+.55*k)*(sp.shape==='serpent'?.6:1);
   c.fillStyle=sp.shape==='armor'&&i%2?shade(body,.8):body;c.beginPath();c.ellipse(p.x,p.y,r,r*.82,ang,0,TAU);c.fill();
   if(sp.shape==='geode'&&i%2===0){c.fillStyle=glow;c.globalAlpha=A*.7;c.beginPath();c.moveTo(p.x-Math.sin(ang)*r*.3,p.y+Math.cos(ang)*r*.3);c.lineTo(p.x-Math.sin(ang)*r*1.2+Math.cos(ang)*r*.2,p.y+Math.cos(ang)*r*1.2+Math.sin(ang)*r*.2);c.lineTo(p.x+Math.cos(ang)*r*.4,p.y+Math.sin(ang)*r*.4);c.fill();c.globalAlpha=A}
   if(i%2===0&&sp.shape!=='geode'){c.fillStyle=glow;c.globalAlpha=A*(.3+.35*Math.sin(t*2+i))*(glowK||1);for(const sd of [1.6,-1.6]){c.beginPath();c.arc(p.x+Math.cos(ang+sd)*r*.5,p.y+Math.sin(ang+sd)*r*.5,Math.max(.8,r*.12),0,TAU);c.fill()}c.globalAlpha=A}}
  if(sp.shape==='lyre'){c.strokeStyle=glow;c.globalAlpha=A*.6;c.lineWidth=Math.max(.6,size*.03);for(const sd of [1,-1]){c.beginPath();c.moveTo(pts[0].x,pts[0].y);c.quadraticCurveTo(pts[0].x+Math.cos(ang+sd*.6)*size*1.2,pts[0].y+Math.sin(ang+sd*.6)*size*1.2,pts[0].x+Math.cos(ang+sd*.25)*size*1.7,pts[0].y+Math.sin(ang+sd*.25)*size*1.7);c.stroke()}c.globalAlpha=A}
  const e=pts[0];c.fillStyle=angry?'#ff3020':glow;c.beginPath();c.arc(e.x+Math.cos(ang)*size*.25+Math.cos(ang+1.2)*size*.2,e.y+Math.sin(ang)*size*.25+Math.sin(ang+1.2)*size*.2,Math.max(1,size*.06),0,TAU);c.fill();
  if(angry){c.globalAlpha=.35+.25*Math.sin(t*9);c.strokeStyle='#ff3020';c.lineWidth=Math.max(1,size*.04);c.beginPath();c.arc(x,y,size*1.5,0,TAU);c.stroke()}
  c.restore()}
 function shade(hex,f){const n=parseInt(hex.slice(1),16);return 'rgb('+Math.round((n>>16)*f)+','+Math.round(((n>>8)&255)*f)+','+Math.round((n&255)*f)+')'}
 // anello vivente attorno a un pianeta o a una stella: il corpo segue la circonferenza, la testa avanza piano
 function drawRing(c,cx,cy,R,rot,size,sp,t,glowK){
  const seg=sp.seg,arc=TAU*.86,th=Math.min(size*.16,R*.09);c.save();
  const halo=c.createRadialGradient(cx,cy,R*.8,cx,cy,R*1.25);halo.addColorStop(0,sp.glow+'00');halo.addColorStop(.5,sp.glow+'18');halo.addColorStop(1,sp.glow+'00');c.fillStyle=halo;c.beginPath();c.arc(cx,cy,R*1.25,0,TAU);c.fill();
  for(let i=seg-1;i>=0;i--){const a=rot-i/seg*arc,w=Math.sin(t*.6-i*.4)*th*.4,r=th*(.5+.5*Math.sin(Math.min(1,(i+1)/(seg*.2))*Math.PI/2))*(1-i/seg*.5);
   const x=cx+Math.cos(a)*(R+w),y=cy+Math.sin(a)*(R+w)*.92;c.fillStyle=sp.body;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
   if(i%3===0){c.fillStyle=sp.glow;c.globalAlpha=(.3+.3*Math.sin(t+i))*(glowK||1);c.beginPath();c.arc(x,y,Math.max(1,r*.25),0,TAU);c.fill();c.globalAlpha=1}}
  const hx=cx+Math.cos(rot)*R,hy=cy+Math.sin(rot)*R*.92;c.fillStyle=sp.glow;c.beginPath();c.arc(hx+Math.cos(rot+1.57)*th*.3,hy+Math.sin(rot+1.57)*th*.3,Math.max(1.2,th*.12),0,TAU);c.fill();
  c.restore()}
 window.__levDraw={drawBeast,SP};
 /* ══════════ mappa del sistema ══════════ */
 let lastT=performance.now();const tapList=[];
 if(typeof draw==='function'){const _draw=draw;draw=function(){_draw.apply(this,arguments);
  try{if(state.mode!=='system')return;const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;tapList.length=0;
   const P0=podsOf(state.system);if(!P0.length)return;const t=now/1000,cam=systemCameraCenter(),z=state.zoom,inB=battle&&!battle.result&&battle.system===state.system;
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   for(const P of P0){const L=layout(P,t,dt);
    for(const q of L){
     if(q.ring!=null){const sx=(q.cx-cam.x)*z+W/2,sy=(q.cy-cam.y)*z+H/2,R=q.ring*z;if(sx+R*1.4<0||sy+R*1.4<0||sx-R*1.4>W||sy-R*1.4>H)continue;
      drawRing(ctx,sx,sy,R,q.rot,Math.max(8,q.size*z),P.sp,t,season(P)?1.8:1);
      tapList.push({x:sx+Math.cos(q.rot)*R,y:sy+Math.sin(q.rot)*R*.92,r:Math.max(24,q.size*z*.3),P,m:q.m});
      if(z>.12){ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(180,240,200,.85)';ctx.fillText('🐋 '+q.m.name+' · '+P.sp.n,sx,sy+R*1.05+14)}continue}
     if(inB&&battle.levId===q.m.id)continue;
     const sx=(q.x-cam.x)*z+W/2,sy=(q.y-cam.y)*z+H/2,sz=Math.max(q.calf?3:6,q.size*z);if(sx<-sz*4||sy<-sz*4||sx>W+sz*4||sy>H+sz*4)continue;
     drawBeast(ctx,sx,sy,q.a,sz,P.sp,t,q.angry,.95,q.dance?1.9:1);
     tapList.push({x:sx,y:sy,r:Math.max(20,sz),P,m:q.m,calf:q.calf});
     if(q.m.name&&!q.calf&&sz>9){ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle=q.angry?'rgba(255,140,120,.9)':'rgba(150,230,255,.85)';ctx.fillText('🐋 '+q.m.name+' · '+P.sp.n,sx,sy+sz*1.7+12)}}}
   ctx.restore()}catch(e){}}}
 // tocco su un leviatano: chi è, quanti anni ha, cosa mangia
 try{let down=null;C.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}},true);
  C.addEventListener('pointerup',e=>{const d0=down;down=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system')return;
   const r=C.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
   for(const q of tapList){if(Math.hypot(q.x-sx,q.y-sy)<q.r){const sp=q.P.sp,age=Math.round(q.m.age+(q.calf?0:day()));
     toast('🐋 '+(q.calf?'Piccolo di '+(q.m.mom.name||sp.n):(q.m.name||sp.n)+' · '+sp.n)+' · '+age.toLocaleString('it-IT')+' anni · '+(season(q.P)&&!q.calf?'in amore':'mangia '+sp.diet));
     e.stopImmediatePropagation();return}}},true)}catch(e){}
 window.__levHere=()=>podsOf(state.system);
 window.__levDbg=()=>podsOf(state.system).map(P=>({sp:P.sp.k,attach:P.attach||null,n:P.members.length,calves:calvesOf(P).length,pos:RT.get(P.id)||anchorOf(P,performance.now()/1000),season:season(P)}));
 /* ══════════ mappa della galassia: mandrie di pellegrini in migrazione ══════════ */
 if(typeof drawGalaxy==='function'){const _ng=drawGalaxy;drawGalaxy=function(){const r=_ng.apply(this,arguments);
  try{const t=performance.now()/1000,sp=SP.pellegrino,z=state.galaxyZoom||1;ctx.save();ctx.translate(W/2-state.galaxyX*z,H/2-state.galaxyY*z);ctx.scale(z,z);
   for(let h=0;h<3;h++){const g=neighbourGalaxies[(h*2+1)%neighbourGalaxies.length],L=Math.hypot(g.x,g.y),ux=g.x/L,uy=g.y/L,a0=galaxyRadius*1.05,a1=L-g.size*.9,per=900+h*300,k=((t/per)+h*.37)%1,dirOut=h%2===0;
    const d=a0+(a1-a0)*(dirOut?k:1-k),cx=ux*d-uy*400*(h-1),cy=uy*d+ux*400*(h-1),ang=Math.atan2(uy,ux)+(dirOut?0:Math.PI);
    const U=Math.max(1,16/(110*z));for(let i=0;i<6;i++){const row=Math.ceil(i/2),side=i%2?1:-1,size=(i===0?110:70+((h*7+i*3)%4)*10)*(i>4?.45:1)*U;
     drawBeast(ctx,cx-Math.cos(ang)*row*170*U-Math.sin(ang)*side*row*110*U,cy-Math.sin(ang)*row*170*U+Math.cos(ang)*side*row*110*U,ang,size,sp,t,false,.85,1)}
    if(z>.02){ctx.save();ctx.font=(12/z)+'px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(170,195,255,.8)';ctx.fillText('🐋 Pellegrini in migrazione verso '+(dirOut?g.name:'la nostra galassia'),cx,cy+260*U);ctx.restore()}}ctx.restore()}catch(e){try{ctx.restore()}catch(_){}}
  return r}}
 /* ══════════ battaglie ══════════ */
 if(typeof deployBattle==='function'){const _d=deployBattle;deployBattle=function(config){
  const r=_d.apply(this,arguments);
  try{const b=battle;if(!b||b.result||b.lev||b.boarding)return r;
   const P0=podsOf(state.system).filter(P=>!P.attach),cand=[];for(const P of P0)for(const m of P.members)cand.push({P,m});
   const mad=cand.find(c=>grudge(c.m.id));
   if(!mad&&Math.random()>(cand.length?.5:.06))return r;
   const pick=mad||(cand.length?cand.sort((a,c)=>c.m.age-a.m.age)[0]:null);
   const sp=pick?pick.P.sp:SP[['balena','serpe','manta','spazzino','cantore','geode'][Math.floor(Math.random()*6)]],age=pick?pick.m.age+day():sp.life*(.2+Math.random()*.5);
   const all=b.allies.concat(b.enemies);let cx=0,cy=0;for(const u of all){cx+=u.x;cy+=u.y}cx/=all.length;cy/=all.length;
   const big=combatWidth>1000,L=big?1500:360,a=Math.random()*TAU,size=big?clampV(sizeAt(sp,age),40,280):clampV(sizeAt(sp,age)*.25,14,60);
   b.lev={x:cx+Math.cos(a)*L,y:cy+Math.sin(a)*L,tx:cx-Math.cos(a)*L,ty:cy-Math.sin(a)*L,size,sp,name:pick&&pick.m.name||'',id:pick?pick.m.id:null,ang:a+Math.PI,
    spd:(L*2)/(big?75:60),hurt:{ally:0,hostile:0},angry:mad?'ally':null,calm:mad?b.time+30:0,bites:0,biteAt:0,lt:b.time};
   if(pick)b.levId=pick.m.id;
   combatLog(b,'🐋 '+(pick&&pick.m.name?pick.m.name+', '+sp.n.toLowerCase():'Un leviatano')+(mad?' ti riconosce e punta dritto su di te':' attraversa il campo di battaglia'))}catch(e){}
  return r}}
 if(typeof advanceCombatShot==='function'){const _s=advanceCombatShot;advanceCombatShot=function(b,shot,dt){
  const alive=_s.apply(this,arguments);const L=b&&b.lev;if(!alive||!L||L.gone)return alive;
  if(Math.hypot(shot.x-L.x,shot.y-L.y)>L.size*1.05)return alive;
  const side=shot.hostile?'hostile':'ally';L.hurt[side]+=shot.damage||5;try{combatEffect(b,shot.x,shot.y,L.sp.glow,'hit')}catch(e){}
  if(!L.angry&&L.hurt[side]>=45){L.angry=side;L.calm=b.time+26;L.bites=0;
   if(side==='ally'&&L.id){(state.levGrudge??={})[L.id]=day()}
   try{combatLog(b,'🐋 '+(L.name||'Il leviatano')+' si infuria contro '+(side==='ally'?'la tua flotta':'la flotta nemica'));if(typeof playSfx==='function')playSfx('hit')}catch(e){}}
  return false}}
 function stepLev(b){const L=b.lev;if(!L||L.gone)return;const dt=Math.max(0,Math.min(.1,b.time-L.lt));L.lt=b.time;if(!dt)return;
  let tx=L.tx,ty=L.ty,sp=L.spd;
  if(L.angry&&(b.time>L.calm||L.bites>=6)){L.angry=null;L.hurt={ally:0,hostile:0}}
  if(L.angry){const pool=(L.angry==='ally'?b.allies:b.enemies).filter(u=>u.hull>0&&!u.fled);
   if(pool.length){const t=pool.sort((u,v)=>Math.hypot(u.x-L.x,u.y-L.y)-Math.hypot(v.x-L.x,v.y-L.y))[0];tx=t.x;ty=t.y;sp=L.spd*2.4;
    if(Math.hypot(t.x-L.x,t.y-L.y)<L.size+(t.radius||12)+6&&b.time>L.biteAt){L.biteAt=b.time+1.4;L.bites++;
     try{damageCombatShip(b,t,{damage:Math.round(18+(t.maxHull||100)*.1*Math.min(2,L.size/120)),torpedo:true,x:t.x,y:t.y,tint:'#ff5a3a',shooter:null,angle:Math.atan2(t.y-L.y,t.x-L.x)})}catch(e){}}}else L.angry=null}
  const want=Math.atan2(ty-L.y,tx-L.x);let d=want-L.ang;d=Math.atan2(Math.sin(d),Math.cos(d));L.ang+=clampV(d,-dt*1.1,dt*1.1);
  L.x+=Math.cos(L.ang)*sp*dt;L.y+=Math.sin(L.ang)*sp*dt;
  if(!L.angry&&Math.hypot(L.x-L.tx,L.y-L.ty)<L.size*2)L.gone=true}
 if(typeof drawBattleArena==='function'){const _a=drawBattleArena;drawBattleArena=function(c,b){
  const r=_a.apply(this,arguments);try{const L=b&&b.lev;if(L&&!L.gone){if(!b.result)stepLev(b);drawBeast(c,L.x,L.y,L.ang,L.size,L.sp,b.time,!!L.angry,1,1)}}catch(e){}return r}}
})();
