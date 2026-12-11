/* ═══ v6.2 · Volti umani vivi ═══
   Tutti i personaggi umani (equipaggio, capitani, governatori, cast delle storie) hanno un volto generato dal loro
   seme sul modello di Nara: donne e uomini diversi (viso, capelli, occhi, labbra, barba, età, nei, orecchini).
   Nei menu e nelle storie il volto è vivo: sbatte le ciglia, la testa respira e si muove appena, le labbra seguono
   la voce (registrata o del dispositivo) e l'espressione segue il tono della battuta.
   Leggero: base 72×80 disegnata una volta e messa in cache; ogni fotogramma ridisegna solo occhi, sopracciglia e
   bocca, e solo per i ritratti visibili, a 15 fotogrammi al secondo. ═══ */
(function(){
 'use strict';
 if(typeof crewPortrait!=='function')return;
 const W=72,H=80;
 const FEM=new Set(['Sena','Yuna','Lira','Mara','Iria','Tessa','Naia','Vega','Nara','Elia','Madre','Sela']);
 const MASC=new Set(['Ari','Tarek','Ivo','Nadir','Jalen','Orin','Kian','Vel','Rui','Emil','Ammiraglio','Leo','Teo','Jun']);
 const hsh=n=>{n=(n>>>0)^0x9e3779b9;n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0};
 function genderOf(m){const first=String(m.name||'').split(/[\s·,]+/)[0];if(FEM.has(first))return 'f';if(MASC.has(first))return 'm';if(m.gender)return m.gender;return hsh((m.seed>>>0)+77)%2?'f':'m'}
 /* ---------- specifica del volto ---------- */
 const specs=new Map();
 function specOf(m){
  const key=(m.portrait||'')+':'+m.seed+':'+m.role+':'+(m.name||'');let s=specs.get(key);if(s)return s;
  const v=k=>hsh((m.seed>>>0)+k*7919);
  if(m.portrait==='nara'){
   s={nara:true,g:'f',skin:['#7a4a3a','#d8a283','#e2b090','#f4cdb0','#ffe8d6'],eyeL:[28,30],eyeR:[39,30],iris:'#3fbf7a',irisD:'#1d6a42',lash:'#140a0d',shadow:'#c08a9a',
    brow:'#2a1a1c',browY:26,mouth:[36,42],mw:7,lip:'#de6b84',lipD:'#a83a54',lipL:'#f59ab0',blush:'#ff6f86',base:null,seedT:m.seed};
   specs.set(key,s);return s;
  }
  const g=m.gender||genderOf(m),skin=m.skinTone||skinTones[v(4)%skinTones.length],hair=m.hairTone||hairTones[v(5)%hairTones.length];
  const irisSet=[['#3fbf7a','#1d6a42'],['#5a3a22','#2c1a0e'],['#4a8fd8','#1f4a86'],['#7a5a2a','#3e2a10'],['#6aa0a0','#2e5a5a'],['#8a6a4a','#4a3220'],['#3a2418','#1a0e08']];
  const age=m.age??(v(9)%10<6?0:v(9)%10<9?1:2);
  const grey=age===2&&v(10)%2?['#5a5a62','#9a9aa4','#d8d8e0']:hair;
  s={g,skin,hair:grey,iris:m.iris?m.iris[0]:irisSet[v(8)%irisSet.length][0],irisD:m.iris?m.iris[1]:irisSet[v(8)%irisSet.length][1],age,
   style:m.style??v(6)%6,scar:!!m.scar,jaw:g==='f'?0:(m.jaw??1+v(11)%2),glasses:m.glasses??(v(21)%100<24?1+v(22)%5:0),gFrame:['#141418','#c9a24a','#b8bcc4','#a8282e','#6a3a1e','#2a4a8a','#f2f2f2'][v(23)%7],gTint:['#2a3a4a','#4a2a1a','#1a4a3a','#5a2a5a','#3a3a3a'][v(24)%5],beard:m.beard??(g==='m'?[0,0,0,0,1,1,2,3,4,5][v(12)%10]:0),freckles:v(14)%7===0,mole:v(15)%4===0?[[24+v(16)%4,40],[45,39],[33,47]][v(16)%3]:null,
   earring:g==='f'&&v(17)%2===0,brow:g==='m'?grey[0]:grey[1],browThick:g==='m'&&v(20)%2?2:1,lash:'#140a0d',shadow:g==='f'?['#b07a9a','#9a7ab0','#c09070','#a07a7a'][v(18)%4]:null,
   lip:g==='f'?['#d4566e','#c4506a','#b8435a','#cc6a6a','#a85060'][v(19)%5]:skin[1],lipD:g==='f'?'#9a3248':skin[0],lipL:g==='f'?'#f08aa0':skin[3],
   blush:g==='f'?'#ff6f86':'#e08070',uniform:crewUniforms[m.role]||['#354452','#647685','#cedee7'],
   eyeL:[28,30],eyeR:[39,30],browY:26+(g==='m'?0:0),mouth:[36,43],mw:g==='f'?7:7,seedT:m.seed};
  specs.set(key,s);return s;
 }
 /* ---------- base statica (senza occhi, sopracciglia e bocca) ---------- */
 function drawBase(s){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const hd=document.createElement('canvas');hd.width=W;hd.height=H;let c=cv.getContext('2d');
  const R=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const P=(col,pts)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  const [sk0,sk1,sk2,sk3,sk4]=s.skin,[h0,h1,h2]=s.hair,[u0,u1,u2]=s.uniform,v=k=>hsh((s.seedT>>>0)+k*104729);
  // sfondo: oblò con stelle
  R('#102235',0,0,W,H);const gr=c.createRadialGradient(56,14,2,56,14,44);gr.addColorStop(0,['#2c3a5c','#3a2c5c','#2c4a4a'][v(1)%3]);gr.addColorStop(1,'#102235');c.fillStyle=gr;c.fillRect(0,0,W,H);
  for(let i=0;i<18;i++)R(i%5?'#5f7898':'#e8f0ff',v(i+20)%W,v(i+40)%46,1,1);
  // capelli dietro
  const f=s.g==='f';
  if(f&&[0,1,3].includes(s.style))P(h0,[[18,30],[19.8,14],[28,8],[44,8],[52.2,14],[54,30],[54,s.style===3?44:56],[52.2,s.style===3?48:70],[46,74],[26,74],[19.8,70],[18,56]]);
  else if(f&&s.style===2)P(h0,[[18,30],[19.8,14],[28,8],[44,8],[52.2,14],[54,30],[54,50],[50.4,54],[21.6,54],[18,50]]);
  else if(!f&&s.style===4)P(h0,[[19,28],[20,13],[30,8],[42,8],[52,13],[53,28],[52,33],[20,33]]);
  // collo e spalle in divisa
  P(u0,[[4,80],[9,67],[22,60],[30,59],[42,59],[50,60],[63,67],[68,80]]);
  P(u1,[[9,80],[12,69],[24,63],[30,66],[25,80]]);P(u1,[[63,80],[60,69],[48,63],[42,66],[47,80]]);
  R(u2,30,61,12,2);R(u2,35,63,2,7);if(s.g==='m'){R(u0,32,59,8,3)}
  c=hd.getContext('2d');
  if(s.g==='m'){P(sk1,[[28,47],[44,47],[45,60],[27,60]]);R(sk0,28,57,16,2)}else{P(sk1,[[30,48],[42,48],[43,60],[29,60]]);R(sk0,30,57,12,2)}
  // viso: ovale (più largo e squadrato per gli uomini)
  const jw=s.jaw,face=jw===0?[[24,28],[28,18],[36,15],[44,18],[48,28],[47,39],[43,47],[36,51],[29,47],[25,39]]
   :jw===1?[[23,28],[26,17],[36,14],[46,17],[49,28],[48,41],[45,48],[42,52],[30,52],[27,48],[24,41]]
   :[[23,28],[26,17],[36,14],[46,17],[49,28],[48,42],[46,49],[43,53],[29,53],[26,49],[24,42]];
  P(sk2,face);
  P(sk3,jw===0?[[27,26],[31,19],[36,17],[41,19],[45,26],[45,36],[41,42],[36,44],[31,42],[27,36]]:[[26,26],[30,19],[36,17],[42,19],[46,26],[46,37],[42,43],[36,45],[30,43],[26,37]]);
  if(jw===0)P(sk1,[[25,38],[29,46],[36,50],[31,44]]);else{P(sk1,[[24,41],[27,48],[30,52],[28,46]]);P(sk1,[[48,41],[45,48],[42,52],[44,46]]);R(sk1,31,jw===2?52:51,10,1);R(sk1,25,38,1,3);R(sk1,47,38,1,3)}
  R(sk3,27,25,19,10);R(sk2,27,34,19,1);if(s.beard!==2){R(sk3,31,40,11,3);R(sk2,32,43,9,2);R(sk1,33,45,7,1)}
  // orecchie
  R(sk2,22,30,2,7);R(sk1,22,32,1,3);R(sk2,48+(jw?1:0),30,2,7);R(sk1,49+(jw?1:0),32,1,3);
  if(s.earring){R('#ffd36a',22,37,2,2);R('#ffe9a0',22,39,1,2)}
  // naso e zigomi
  R(sk1,36,33,1,4);R(sk0,35,37,3,1);R(sk4,37,33,1,2);
  if(s.freckles){c.globalAlpha=.45;for(let i=0;i<6;i++)R(sk1,28+v(60+i)%17,35+v(70+i)%3,1,1);c.globalAlpha=1}
  if(s.mole)R('#5a3028',s.mole[0],s.mole[1],1,1);
  if(s.age>=1){R(sk1,26,33,1,1);R(sk1,46,33,1,1)}
  if(s.age===2){R(sk1,25,32,2,1);R(sk1,46,32,2,1);R(sk1,31,47,1,1);R(sk1,41,47,1,1);R(sk1,30,22,12,1)}
  // barba
  if(s.beard===1){c.globalAlpha=.28;P(h0,[[25,39],[27,47],[30,52],[42,52],[45,47],[47,39],[44,44],[36,46],[28,44]]);R(h0,31,41,11,1);c.globalAlpha=1}
  if(s.beard===2){P(h1,[[25,38],[27,48],[30,53],[42,53],[45,48],[47,38],[45,46],[40,49],[33,49],[27,46]]);P(h0,[[30,47],[30,52],[42,52],[42,47],[40,49],[33,49]]);R(h1,31,41,11,2)}
  // capelli davanti
  if(f){
   if(s.style===4){P(h0,[[22,28],[25,16],[34,10],[44,11],[51,18],[51,28],[45,18],[34,18],[27,22]]);c.beginPath();c.fillStyle=h0;c.arc(36,8,7,0,7);c.fill();R(h2,33,4,4,2)}
   else if(s.style===5){P(h0,[[22,30],[24,15],[34,9],[46,11],[52,20],[51,30],[46,20],[38,17],[30,20],[26,28]])}
   else{P(h0,[[23,30],[25,19],[33,12],[42,12],[50,18],[50,25],[43,19],[35,21],[28,27]]);P(h1,[[29,15],[37,13],[33,18]]);P(h2,[[44,14],[49,18],[46,19]])}
   if(s.style===3)P(h0,[[52,22],[60,30],[62,46],[58,58],[55,46],[54,32]]);
   if(s.style<=1){P(h0,[[48,40],[50.4,48],[51.6,62],[49.2,70],[48,58],[46,46]]);for(const [x,y,hh] of [[18.6,36,14],[53.4,34,16]])R(h1,x,y,1,hh)}
  }else{
   const st=s.style;
   if(st===1){P(h0,[[23,26],[25,17],[34,12],[44,13],[50,19],[50,26],[44,20],[30,20]]);for(let i=0;i<14;i++)R(h1,25+i*2,18+(i%2),1,1)}
   else if(st===5){P(h0,[[22,30],[23,22],[27,19],[25,28]]);P(h0,[[50,30],[49,22],[45,19],[47,28]]);R(sk4,30,17,10,1)}
   else if(st===3){for(let i=0;i<9;i++){c.beginPath();c.fillStyle=i%2?h0:h1;c.arc(25+i*3,17+(i%3),4,0,7);c.fill()}P(h0,[[22,28],[24,18],[48,18],[50,28],[46,21],[28,21]])}
   else{P(h0,[[23,25],[24,16],[33,10],[44,11],[50,16],[50,24],[47,19],[38,17],[30,19],[26,22]]);P(h1,st===2?[[30,13],[44,12],[48,17],[40,15]]:[[32,12],[40,11],[36,15]]);R(h0,23,24,1,4);R(h0,49,24,1,4)}
  }
  // luce di scena
  return {bg:cv,head:hd};
 }
 /* ---------- tratti animati ---------- */
 function drawFeatures(c,s,st,ox,oy){
  const R=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x+ox,y+oy,w,h)};
  const sk=s.skin,e=st.expr;
  // pulizia delle zone dei tratti con il colore della pelle
  R(sk[3],27,25,19,10);R(sk[2],27,34,19,1);
  if(s.beard===2){R(s.hair[1],31,40,11,3);R(s.hair[0],31,43,11,3)}else{R(sk[3],31,40,11,3);R(sk[2],32,43,9,2);R(sk[1],33,45,7,1)}
  // sopracciglia
  const by=s.browY+(e==='surprise'?-1:0)+(e==='fear'?-1:0),t=s.browThick||1;
  const arch=[0,-1,-1,-1,0,1];
  const brow=(x0,dir)=>{for(let i=0;i<6;i++){const k=dir>0?i:5-i,toInner=dir>0?i/5:1-i/5;let y=by+arch[k];
    if(e==='angry')y+=Math.round(toInner*2)-1;if(e==='sad'||e==='fear')y-=Math.round(toInner*1.5);if(e==='tender')y-=Math.round(toInner*.8);
    if(k===5&&s.g==='f')continue;R(s.brow||'#2a1a1c',x0+i,y,1,t)}};
  brow(s.eyeL[0],1);brow(s.eyeR[0],-1);
  // occhi
  const open=st.blink?0:e==='happy'?2:e==='surprise'||e==='fear'?4:e==='angry'?2:3;
  for(const [ex,ey] of [s.eyeL,s.eyeR]){
   if(s.shadow&&open)R(s.shadow,ex,ey-1,6,1);
   if(open===0){R(s.lash,ex,ey+1,6,1);R(s.lash,ex-1,ey,1,1);continue}
   const oh=Math.min(3,open)+(open>3?1:0),top=ey+3-Math.min(3,open);R(s.sclera||'#f2eee8',ex+1,top,4,oh);R(s.sclera||'#d8d0c8',ex,top+1,1,Math.max(1,oh-1));R(s.sclera||'#d8d0c8',ex+5,top+1,1,Math.max(1,oh-1));
   const gx=ex+1+st.gaze+1,iy=top;R(s.iris,gx,iy,3,oh);R(s.irisD,gx,iy+oh-1,3,1);R('#06140c',gx+1,iy+(oh>1?1:0),1,1);R('#ffffff',gx+2,iy,1,1);
   R(s.g==='f'?s.lash:s.skin[0],ex,top-1,6,1);if(s.g==='f'){R(s.lash,ex-1,top,1,1);R(s.lash,ex+6,top-1,1,1)}
   if(e==='happy')R(sk[2],ex,ey+2,6,1);else R(sk[1],ex,ey+3,6,1);
  }
  if(s.scar){for(let i=0;i<11;i++)R(i%2?'#8a4a4a':'#a85a58',38+i,23+i,1,1)}
  // v6.8 · occhiali: 1 tondi, 2 rettangolari, 3 da sole a goccia, 4 visore, 5 mezza montatura
  if(s.glasses){const g=s.glasses,F=s.gFrame,[lx,ly]=s.eyeL,[rx]=s.eyeR,y0=ly-2;
   if(g===4){c.globalAlpha=.72;R(s.gTint,lx-3,y0,rx-lx+12,6);c.globalAlpha=1;R(F,lx-4,y0-1,rx-lx+14,1);R(F,lx-4,y0+6,rx-lx+14,1);R(F,lx-4,y0,1,6);R(F,rx+9,y0,1,6);R('rgba(255,255,255,.55)',lx-1,y0+1,rx-lx+6,1)}
   else{for(const ex of [lx,rx]){
     if(g===3){c.globalAlpha=.78;R(s.gTint,ex-1,y0,8,4);R(s.gTint,ex,y0+4,6,2);c.globalAlpha=1;R(F,ex-1,y0-1,8,1);R(F,ex-2,y0,1,3);R(F,ex+7,y0,1,3);R('rgba(255,255,255,.5)',ex,y0,2,1)}
     else if(g===1){R(F,ex,y0-1,6,1);R(F,ex,y0+6,6,1);R(F,ex-1,y0,1,6);R(F,ex+6,y0,1,6);c.globalAlpha=.18;R('#bfe4ff',ex,y0,6,6);c.globalAlpha=1}
     else if(g===2){R(F,ex-1,y0,8,1);R(F,ex-1,y0+5,8,1);R(F,ex-1,y0,1,6);R(F,ex+6,y0,1,6);c.globalAlpha=.16;R('#bfe4ff',ex,y0+1,6,4);c.globalAlpha=1}
     else{R(F,ex-1,y0,8,1);R(F,ex-1,y0,1,3);R(F,ex+6,y0,1,3)}}
    R(F,lx+6,y0+1,rx-lx-6,1);R(F,lx-3,y0+1,2,1);R(F,rx+7,y0+1,2,1)}}
  // guance
  if(e==='tender'||e==='happy'||s.g==='f'){c.globalAlpha=e==='tender'?.4:.2;R(s.blush,27,36,4,2);R(s.blush,42,36,4,2);c.globalAlpha=1}
  // bocca
  const [mx,my]=s.mouth,hw=Math.floor(s.mw/2);const sh=st.mouth;
  const lip=s.lip,lipD=s.lipD,ink='#3a1216';
  const stache=s.beard===3||s.beard===4||s.beard===5;
  if(sh==='open'||sh==='round'||sh==='small'||e==='surprise'||e==='fear'){
   const w=sh==='round'||e==='surprise'?4:sh==='small'?5:s.mw,hh=sh==='open'?3:sh==='round'?3:2,x0=mx-Math.floor(w/2)+ (w%2?0:0);
   R(lip,x0-1,my-1,w+2,1);R(ink,x0,my,w,hh);if(sh==='open')R('#f4efe6',x0+1,my,w-2,1);R(lip,x0-1,my+hh,w+2,1);if(s.g==='f')R(s.lipL||lip,x0+1,my+hh,2,1);
  }else if(e==='happy'||e==='tender'){
   R(lipD,mx-hw-1,my-1,1,1);R(lipD,mx+hw+1,my-1,1,1);R(lip,mx-hw,my,s.mw+1,1);R(lipD,mx-hw+1,my+1,s.mw-1,1);if(s.g==='f')R(s.lipL||lip,mx-1,my,2,1);
   if(e==='happy'){R('#f4efe6',mx-hw+1,my,s.mw-2,1)}
  }else if(e==='sad'||e==='angry'){
   R(lipD,mx-hw-1,my+1,1,1);R(lipD,mx+hw+1,my+1,1,1);R(lip,mx-hw,my,s.mw+1,1);if(s.g==='f')R(lip,mx-hw+1,my+1,s.mw-1,1);
  }else{
   R(lipD,mx-hw,my,s.mw+1,1);if(s.g==='f'){R(lip,mx-hw,my+1,s.mw+1,1);R(s.lipL||lip,mx-1,my+1,2,1)}else R(s.skin[1],mx-hw+1,my+1,s.mw-1,1);
  }
  // v6.8 · baffi (3), pizzetto con baffi (4), baffi folti a manubrio (5)
  if(stache){const [h0,h1]=s.hair;R(h0,mx-hw-1,my-3,s.mw+3,2);R(h1,mx-hw,my-3,s.mw+1,1);
   if(s.beard===5){R(h0,mx-hw-2,my-2,1,3);R(h0,mx+hw+2,my-2,1,3);R(h0,mx-hw-3,my,1,1);R(h0,mx+hw+3,my,1,1)}
   if(s.beard===4){R(h0,mx-3,my+2,7,4);R(h1,mx-2,my+2,5,2)}}
 }
 /* ---------- ritratto (immagine statica per i menu) ---------- */
 const urlMap=new Map(),baseOf=new Map();
 function baseCanvas(s,m){
  let b=baseOf.get(s);if(b)return b;
  if(s.nara)b=window.__naraLayers();
  else b=drawBase(s);
  baseOf.set(s,b);return b;
 }
 function render(c,s,st){
  const b=baseOf.get(s)||baseCanvas(s);c.clearRect(0,0,W,H);
  c.drawImage(b.bg,0,0);c.drawImage(b.head,st.ox,st.oy);
  drawFeatures(c,s,st,st.ox,st.oy);
 }
 const usesExileFace=m=>m.speciesKey==='esuli'&&m.gender==='f';
 const _cp=crewPortrait;
 crewPortrait=function(member){
  const race=species[member?.species];
  if(!member||(race&&race.id!==3&&member.portrait!=='nara'&&!usesExileFace(member)))return _cp.apply(this,arguments);
  const s=specOf(member);const key='face:'+(member.portrait||'')+member.seed+':'+member.role+':'+(member.name||'');
  let url=urlMap.get(key);if(url)return url;
  baseCanvas(s,member);const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  render(cv.getContext('2d'),s,{expr:'neutral',mouth:null,blink:false,gaze:0,ox:0,oy:0});
  url=cv.toDataURL('image/png');urlMap.set(key,url);urlMap.set(url,s);return url;
 };
 /* ---------- espressioni dal tono della battuta ---------- */
 function exprOf(text){
  const t=String(text||'').toLowerCase();
  if(/paura|tremano|aiuto|scappa|oddio|terrore|non venite/.test(t))return 'fear';
  if(/maledett|basta|odio|bastard|sparano|attacc|come osi|rabbia|non urlo/.test(t))return 'angry';
  if(/morto|morti|perso|persa|piange|triste|dispiace|addio|febbre|non dormo|lutto|ammala/.test(t))return 'sad';
  if(/insieme|mano|bacio|baciarmi|resta|non andare|ti voglio|con te|grazie|amore|cuore/.test(t))return 'tender';
  if(/wow|davvero\?|cosa\?|incredibile|ma come|quella… cos|\?!/.test(t))return 'surprise';
  if(/ahah|haha|ride|sorrid|bene|era ora|ovvio|carino|vinto|ce l.abbiamo|non male|evviva|festa|balliamo/.test(t))return 'happy';
  return 'neutral';
 }
 /* ---------- animazione dei ritratti visibili ---------- */
 const live=new Map();
 function attach(img){
  const s=urlMap.get(img.getAttribute('src'));if(!s||img.dataset.faceLive)return;
  const wrap=img.parentElement;if(!wrap)return;img.dataset.faceLive='1';
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.className='face-live';
  cv.style.cssText='position:absolute;left:'+img.offsetLeft+'px;top:'+img.offsetTop+'px;width:'+img.offsetWidth+'px;height:'+img.offsetHeight+'px;image-rendering:pixelated;pointer-events:none';
  if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';
  wrap.appendChild(cv);wrap.classList.add('face-anim');
  live.set(cv,{img,s,wrap,nextBlink:performance.now()+800+Math.random()*3000,blinkUntil:0,gaze:0,nextGaze:performance.now()+2000,phase:Math.random()*10,nod:0});
 }
 let last=0;
 function tick(now){
  requestAnimationFrame(tick);
  if(now-last<66)return;last=now;
  for(const img of document.querySelectorAll('.voice-avatar img.fleet-portrait:not([data-face-live])'))attach(img);
  for(const [cv,a] of live){
   if(!cv.isConnected){live.delete(cv);continue}
   if(!a.img.offsetParent)continue;
   // ridimensionamento con l'immagine
   if(cv.style.width!==a.img.offsetWidth+'px'){cv.style.width=a.img.offsetWidth+'px';cv.style.height=a.img.offsetHeight+'px';cv.style.left=a.img.offsetLeft+'px';cv.style.top=a.img.offsetTop+'px'}
   if(now>a.nextBlink){a.blinkUntil=now+120;a.nextBlink=now+(Math.random()<.15?260:2400+Math.random()*3800)}
   if(now>a.nextGaze){a.gaze=[0,0,-1,1][Math.floor(Math.random()*4)];a.nextGaze=now+1500+Math.random()*3500}
   let mouth=a.wrap.dataset.mouth||null;if(mouth!==a.lastMouth){a.lastMouth=mouth;if(mouth&&mouth!=='closed')a.realAt=now}
   // v6.13: chi parla muove le labbra anche senza voce registrata (dialoghi delle storie, finché la battuta «dura»)
   {const box=a.wrap.closest('.rg-box,.novel-line,#voiceBroadcast'),bt=box?box.textContent:'';
    if(box&&bt!==a.simKey){a.simKey=bt;a.simUntil=now+Math.min(9000,900+bt.length*55)}
    if(box&&now<(a.simUntil||0)&&now-(a.realAt||-1e9)>600){const k=Math.floor((now+a.phase*1000)/105),ph=(k*7+(k>>2)*3)%6;mouth=['open','small','closed','round','open','small'][ph]}}
   const talking=!!mouth&&mouth!=='closed';
   const line=a.wrap.closest('.novel-line,#voiceBroadcast,.crew-card,.line')||a.wrap.parentElement;
   const txt=line?line.textContent:'';const expr=a.txtCache===txt?a.expr:(a.txtCache=txt,a.expr=exprOf(txt));
   const t=now/1000+a.phase;
   const oy=Math.round(Math.sin(t*1.7)*.55)+(talking&&mouth==='open'?1:0)*(Math.sin(t*6)>.6?1:0);
   const ox=Math.round(Math.sin(t*.53)*.6);
   render(cv.getContext('2d'),a.s,{expr,mouth:talking?mouth:null,blink:now<a.blinkUntil,gaze:talking?0:a.gaze,ox,oy});
  }
 }
 const css=document.createElement('style');css.textContent='.voice-avatar.face-anim .voice-mouth{display:none!important}.voice-avatar.face-anim img.fleet-portrait{visibility:hidden}';
 document.head.appendChild(css);
 requestAnimationFrame(tick);
 window.__faces={specOf,exprOf,live,forget:()=>{specs.clear();urlMap.clear();baseOf.clear()}}; // v6.58: forget dopo aver cambiato il protagonista
 // v6.5 · il protagonista è sempre lo stesso: uomo, capelli e occhi castani (in tutte le storie)
 try{if(typeof novelCast!=='undefined'&&novelCast.diario)Object.assign(novelCast.diario,{gender:'m',age:0,beard:0,style:0,glasses:0,skinTone:['#8a5a50','#c98f7e','#ebb9a0','#fad3bc','#fff0e0'],hairTone:['#2a1a10','#5a3a22','#8a5a36'],iris:['#7a4a26','#3a220e']})}catch(e){}
 window.__faceSpec=m=>{try{return specOf(m)}catch(e){return null}};
 // v6.8 · la testa del ritratto (senza sfondo) per vestire le figure 3D, in pixel e a bordo: stessa faccia dei menu
 const hsl=(h,s,l)=>{h=((h%360)+360)%360;s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));const x=v=>Math.round(v*255).toString(16).padStart(2,'0');return '#'+x(f(0))+x(f(8))+x(f(4))};
 function alienSpec(m){
  const race=species[m.species]||{hue:(m.seed*37)%360,id:m.species},hu=race.hue,v=k=>hsh(((m.seed>>>0)^race.id*977)+k*7919),sat=30+v(1)%35;
  const skin=[hsl(hu,sat,16),hsl(hu,sat,30),hsl(hu,sat,44),hsl(hu,sat-5,57),hsl(hu,sat-10,72)];
  const crest=v(2)%3===0?skin.map((c,i)=>hsl(hu+25,sat+10,12+i*10)).slice(0,3):[hsl(hu+180+v(3)%60,45,16),hsl(hu+180+v(3)%60,45,28),hsl(hu+180+v(3)%60,45,42)];
  const eye=hsl(hu+150+v(4)%90,90,58);
  const b=specOf({...m,species:3,name:'Al'+m.seed,gender:v(5)%2?'m':'f',skinTone:skin,hairTone:crest,iris:[eye,hsl(hu+150,80,28)],beard:0,style:v(6)%6});
  if(v(11)%4===0)b.glasses=4;
  const s={...b,alien:true,sclera:hsl(hu+150,60,18),horns:v(7)%4===0,antennae:v(7)%4===1,pointy:v(8)%2===0,ridges:v(9)%3!==0,spots:v(10)%3===0,crestCol:crest,eyeGlow:eye,shadow:null,blush:skin[1],lip:skin[1],lipD:skin[0],lipL:skin[3],earring:false,seedT:(m.seed^race.id*131)>>>0};
  return s;
 }
 function alienExtras(hd,s){const c=hd.getContext('2d'),R=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};const sk=s.skin;
  if(s.pointy){for(let i=0;i<6;i++){R(sk[2],20-i,29-i,2,4);R(sk[2],51+i,29-i,2,4)}R(sk[1],15,23,1,2);R(sk[1],56,23,1,2)}
  if(s.horns){for(let i=0;i<7;i++){R(s.crestCol[0],25-Math.floor(i/2),11-i,3,2);R(s.crestCol[0],44+Math.floor(i/2),11-i,3,2)}R(s.crestCol[2],22,4,2,1);R(s.crestCol[2],48,4,2,1)}
  if(s.antennae){for(let i=0;i<9;i++){R(sk[1],29-Math.floor(i/3),8-i,1,1);R(sk[1],42+Math.floor(i/3),8-i,1,1)}R(s.eyeGlow,25,-1+1,3,3);R(s.eyeGlow,43,-1+1,3,3)}
  if(s.ridges)for(let k=0;k<3;k++){R(sk[1],29+k*0,18+k*2,14,1)}
  if(s.spots)for(const [x,y] of [[24,36],[26,38],[47,36],[45,38],[25,34],[46,34]])R(sk[1],x,y,1,1);
 }
 window.__alienSpec=alienSpec;
 window.__alienPortrait=(m,size)=>{const s=alienSpec(m);let b=baseOf.get(s);if(!b){b=drawBase(s);alienExtras(b.head,s);baseOf.set(s,b)}const cv=document.createElement('canvas');cv.width=W;cv.height=H;render(cv.getContext('2d'),s,{expr:'neutral',mouth:null,blink:false,gaze:0,ox:0,oy:0});return cv};
 const headCache=new Map();
 window.__faceHead=(m,mouth,blink)=>{
  try{if(!m)return null;const race=species[m.species];if(race&&race.id!==3&&m.portrait!=='nara'&&!usesExileFace(m))return null;
   const s=specOf(m),k=(m.portrait||'')+m.seed+':'+(m.name||'')+'|'+(mouth||'')+(blink?'b':'');let cv=headCache.get(k);if(cv)return cv;
   const b=baseCanvas(s,m),tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const t=tmp.getContext('2d');t.drawImage(b.head,0,0);
   if(s.nara){ // v6.13: il volto disegnato a mano dei menu, senza tratti generati sopra; bocca e palpebre ritoccate sul disegno
    const R=(col,x,y,w,h)=>{t.fillStyle=col;t.fillRect(x,y,w,h)};
    if(mouth==='open'||mouth==='round'){R('#c4506a',33,41,7,1);R('#3a1216',34,42,5,mouth==='round'?3:2);R('#f4efe6',35,42,3,1);R('#de6b84',33,44,7,1)}
    else if(mouth==='small'){R('#3a1216',35,42,3,1)}
    if(blink){R('#f4cdb0',28,30,6,3);R('#f4cdb0',39,30,6,3);R('#140a0d',28,32,6,1);R('#140a0d',39,32,6,1)}
    // capelli tagliati a punta morbida, niente giacca: la testa si stacca pulita dal ritratto
    const id=t.getImageData(0,0,W,H),d=id.data;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ex=(x+.5-36)/21.5,ey=(y+.5-33)/27,neck=x>=30&&x<42&&y>=46&&y<57;if(ex*ex+ey*ey>1&&!neck)d[(y*W+x)*4+3]=0;if(y>=57&&!(ex*ex+ey*ey<=1&&(x<30||x>=42)))d[(y*W+x)*4+3]=0}
    t.putImageData(id,0,0);
   }else drawFeatures(t,s,{expr:'neutral',mouth:mouth||null,blink:!!blink,gaze:0,ox:0,oy:0},0,0);
   cv=document.createElement('canvas');cv.width=HC.w;cv.height=HC.h;const cc=cv.getContext('2d');cc.drawImage(tmp,HC.x,HC.y,HC.w,HC.h,0,0,HC.w,HC.h);cleanEdges(cc,HC.w,HC.h,s);headCache.set(k,cv);return cv}catch(e){return null}};
 function cleanEdges(cc,w,h,s){const im=cc.getImageData(0,0,w,h),d=im.data,on=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){if(d[i*4+3]>=110){d[i*4+3]=255;on[i]=1}else d[i*4+3]=0}
  const ol=s&&s.hair?s.hair[0]:'#140a0d',r=parseInt(ol.slice(1,3),16)*.55,g=parseInt(ol.slice(3,5),16)*.55,b=parseInt(ol.slice(5,7),16)*.55;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(on[i])continue;if((x>0&&on[i-1])||(x<w-1&&on[i+1])||(y>0&&on[i-w])||(y<h-1&&on[i+w])){d[i*4]=r;d[i*4+1]=g;d[i*4+2]=b;d[i*4+3]=235}}
  cc.putImageData(im,0,0)}
 const HC={x:8,y:2,w:56,h:58};
 // v6.9 · profilo e nuca della stessa persona (stesse tinte, capelli, barba, occhiali), allineati alla faccia (occhi a y 28)
 const sideCache=new Map();
 function drawSide(s,back){
  const cv=document.createElement('canvas');cv.width=56;cv.height=58;const c=cv.getContext('2d');
  const R=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},E=(col,x,y,rx,ry)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
  const sk=s.skin,[h0,h1,h2]=s.nara?['#140a0d','#28161a','#3e2430']:s.hair,f=s.g==='f'||s.nara,long=f&&(s.nara||[0,1,2,3].includes(s.style)),bald=!f&&s.style===5,brow0=s.brow||h0,un=s.uniform||['#354452','#647685','#cedee7'];
  // collo e colletto
  R(sk[1],back?20:19,44,back?16:13,10);R(un[0],back?14:12,52,back?28:30,6);
  if(back){
   E(sk[2],28,27,15,19);R(sk[2],12,26,4,8);R(sk[2],40,26,4,8);R(sk[1],13,28,2,4);R(sk[1],41,28,2,4); // orecchie
   if(!bald){E(h0,28,24,16,18);R(h0,13,24,30,14);if(!f)R(h0,16,38,24,4);E(h1,24,13,6,4);R(h2,30,10,4,2)}
   else{E(h0,28,30,15,12);R(sk[3],22,10,10,3)}
   if(long){R(h0,11,26,34,30);R(h1,15,30,4,24);R(h1,36,30,3,22)}
   if(s.glasses)R(s.gFrame,12,28,32,1);
   if(s.alien&&s.antennae){R(sk[1],22,2,1,8);R(sk[1],34,2,1,8);R(s.eyeGlow,21,0,3,3);R(s.eyeGlow,33,0,3,3)}
   if(s.alien&&s.horns){R(s.crestCol[0],15,6,3,6);R(s.crestCol[0],38,6,3,6)}
   return cv}
  // profilo (la faccia guarda a destra)
  E(sk[2],27,27,17,20);
  R(sk[2],30,38,13,11);R(sk[1],30,48,12,1);                               // mascella e mento
  if(!f)R(sk[2],38,44,5,5);
  R(sk[2],42,22,3,16);R(sk[3],43,24,1,8);                                   // fronte e viso
  R(sk[2],45,30,2,5);R(sk[1],46,34,1,1);                                    // naso
  R(sk[1],22,28,5,8);R(sk[0],23,30,3,4);                                    // orecchio
  if(s.alien&&s.pointy){for(let i=0;i<6;i++)R(sk[2],22-i,27-i,2,4)}
  // occhio, sopracciglio, bocca
  R(s.sclera||'#f2eee8',39,28,3,2);R(s.iris,40,28,2,2);R('#140a0d',41,28,1,1);R(brow0,37,25,6,1);
  R(s.lipD||sk[0],41,41,4,1);if(f)R(s.lip,42,42,3,1);
  // capelli
  if(!bald){E(h0,25,17,18,11);R(h0,9,17,16,15);R(h0,25,8,16,5);if(f){R(h0,40,10,5,10)}E(h1,21,11,6,3);R(h2,30,8,5,1)}
  else{E(h0,21,30,9,7);R(sk[3],30,9,8,2)}
  if(long){R(h0,7,20,18,36);R(h1,10,26,3,26);R(h0,40,10,4,22)}
  if(s.style===4&&!f){R(h0,8,18,10,16)}
  // barba e baffi
  if(s.beard===1){c.globalAlpha=.28;R(h0,30,36,15,13);c.globalAlpha=1}
  if(s.beard===2){R(h1,29,35,16,15);R(h0,31,44,12,5)}
  if(s.beard>=3&&s.beard<=5){R(h0,41,39,5,1);if(s.beard===4)R(h0,40,43,5,4);if(s.beard===5)R(h0,45,40,1,3)}
  // occhiali: lente laterale e asta fino all'orecchio
  if(s.glasses){const F=s.gFrame;if(s.glasses===4){c.globalAlpha=.75;R(s.gTint,38,26,8,5);c.globalAlpha=1;R(F,38,25,8,1)}else{R(F,38,27,6,1);R(F,43,27,1,4);if(s.glasses===3){c.globalAlpha=.75;R(s.gTint,39,28,4,3);c.globalAlpha=1}}R(F,24,27,15,1)}
  if(s.alien&&s.antennae){for(let i=0;i<8;i++)R(sk[1],30+Math.floor(i/3),8-i,1,1);R(s.eyeGlow,31,-1,3,3)}
  if(s.alien&&s.horns){for(let i=0;i<6;i++)R(s.crestCol[0],27-Math.floor(i/2),11-i,3,2)}
  if(s.scar)for(let i=0;i<6;i++)R('#8a4a4a',38+i,24+i,1,1);
  return cv;
 }
 window.__faceSide=(m,kind)=>{try{if(!m)return null;const race=species[m.species];if(race&&race.id!==3&&m.portrait!=='nara'&&!usesExileFace(m))return null;
   const s=specOf(m),k=(m.portrait||'')+m.seed+':'+(m.name||'')+'|'+kind;let cv=sideCache.get(k);if(cv)return cv;
   const base=drawSide(s,kind==='back');
   if(kind==='left'){cv=document.createElement('canvas');cv.width=56;cv.height=58;const c=cv.getContext('2d');c.translate(56,0);c.scale(-1,1);c.drawImage(base,0,0)}else cv=base;
   cleanEdges(cv.getContext('2d'),56,58,s);sideCache.set(k,cv);return cv}catch(e){return null}};
 window.__faceTest=(ctx,s,expr,mouth)=>{baseCanvas(s);render(ctx,s,{expr,mouth,blink:false,gaze:0,ox:0,oy:0})};
})();
