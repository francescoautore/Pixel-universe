/* ───────── v6.27 · La Fossa di Vetro, l'Abisso che sogna, i Vhel'Nur, la Linea Zero ─────────
   1) LA FOSSA DI VETRO — arena clandestina di scontri tra leviatani, dentro il cranio di un leviatano morto, in un sistema con un branco.
      Gestita da Madama Sale. Gli scontri non sono mortali: chi prende 8 morsi si ritira. Scommesse (con trucco) e cinque missioni:
      0 il biglietto è un dente (lo trovi nel baule di una carcassa) · 1 perdi tre scommesse di fila (e capisci il trucco) ·
      2 il campione non combatte più: portagli un cristallo vivo (colonia del geode) · 3 fai combattere il tuo leviatano allevato contro di lui ·
      4 scelta finale: liberare tutti i leviatani della Fossa oppure comprarla.
   2) L'ABISSO CHE SOGNA — una delle galassie vicine è un leviatano grande come una galassia: corpo a spirale, occhio nel nucleo.
      Si tocca sulla mappa della galassia: ascoltare il respiro, offrire ambra, chiedere un sogno.
   3) I VHEL'NUR — razza discesa da antichi leviatani, con navi biologiche nuove (nautilo, seme ciliato, lanterna).
      Venerano i leviatani: odiano chi li caccia, comprano ambra per seppellirla, benedicono il tuo piccolo, insegnano la lingua dei leviatani.
   4) LINEA ZERO — un treno delle comete che vaga di sistema in sistema; si sale con il biglietto anche senza motore a salto, a bordo succedono cose. */
(function(){
 'use strict';
 const TAU=Math.PI*2,hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const day=()=>state.day||0,LD=()=>window.__levDraw,pods=si=>window.__levPods?window.__levPods(si):[];
 const W2S=(x,y)=>{const cam=systemCameraCenter(),z=state.zoom;return {x:(x-cam.x)*z+W/2,y:(y-cam.y)*z+H/2}};
 const fmt=n=>Math.round(n).toLocaleString('it-IT'),pick=a=>a[Math.floor(Math.random()*a.length)];
 const ok=f=>{try{return f()}catch(e){return undefined}};
 const outer=si=>{let R=1400;try{for(const p of activePlanets(systems[si])){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y)+p.size*systemPlanetScale)}}catch(e){}return R};
 const menu=(key,show,html,binds)=>{openMenu(key,show,html);for(const [id,fn] of Object.entries(binds||{})){const el=document.getElementById(id);if(el)el.onclick=fn}};
 const B=(id,label,dis)=>'<button id="'+id+'"'+(dis?' disabled':'')+'>'+label+'</button>';
 const marks=[];

 /* ═════════════ 1 · LA FOSSA DI VETRO ═════════════ */
 const A=()=>state.arena??={step:0,streak:0,bets:0,won:0,lost:0};
 let arenaSi=null;
 function arenaSystem(){if(arenaSi!=null&&systems[arenaSi])return arenaSi;
  const cand=systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&systems[i].planets.length>2&&i!==state.home&&pods(i).some(P=>!P.attach&&!P.visitor));
  arenaSi=cand.length?cand[hs(7331)%cand.length]:hs(7331)%systems.length;return arenaSi}
 const arenaPos=()=>{const si=arenaSystem(),R=outer(si)+900,a=(hs(si*17)%628)/100;return {x:Math.cos(a)*R,y:Math.sin(a)*R}};
 const ROSTER=[['Pietra Viva','geode',9000*.8],['Vedova d’Ambra','serpe',1900],['Fumo','manta',3600],['Ruggine','spazzino',2100],['Coro','cantore',1100],['Ninnananna','balena',2600],['Tuono Sordo','balena',3800],['Zanna di Brina','serpe',2400],['Velo','medusa',700],['Ferro Dolce','spazzino',2700]];
 const fighters=()=>ROSTER.map(([name,k,age])=>({name,k,age,sp:LD().SP[k],size:LD().sizeAt(LD().SP[k],age)}));
 const power=f=>f.size*({serpe:1.25,spazzino:1.15,geode:1.1,balena:.95,manta:.9,cantore:.8,medusa:.7}[f.k]||1);
 const freed=()=>A().end==='free',owned=()=>A().end==='own';
 // il dente: lo trovi aprendo il baule di una carcassa
 addEventListener('pu-derelict-open',e=>{try{if(String(e.detail&&e.detail.id).startsWith('carc_')&&!A().tooth){A().tooth=1;setTimeout(()=>toast('🦷 Nel baule c’è anche un dente di leviatano, lungo come un braccio'),2600)}}catch(err){}});
 const STEPS=['Il buttafuori vuole un dente di leviatano. Lo trovi solo dentro una carcassa.','Madama Sale ti sorride troppo. Perdi tre scommesse di fila e guarda chi vince.','Il campione, Pietra Viva, non combatte più. Dicono che voglia solo un cristallo vivo.','Pietra Viva accetta un ultimo incontro: contro il leviatano che hai cresciuto tu.','Adesso sai cos’è la Fossa. Decidi.'];
 function arenaMenu(){const a=A(),si=arenaSystem();
  if(freed()){menu('arena',arenaMenu,'<h2>🕳️ La Fossa di Vetro</h2><p>Il cranio è vuoto. Le gabbie sono aperte, e fuori, ai margini di '+systems[si].name+', nuotano leviatani che non devono più combattere per nessuno.</p>');return}
  if(a.step===0&&!a.tooth){menu('arena',arenaMenu,'<h2>🕳️ La Fossa di Vetro</h2><p>Un portello nel cranio di un leviatano morto. Il buttafuori, un Vhel’Nur con gli occhi coperti, ti sbarra la strada: «Qui si entra con un dente. Di quelli veri.»</p><p><b>Obiettivo:</b> '+STEPS[0]+'</p>');return}
  if(a.step===0&&a.tooth){a.step=1;a.streak=0;state.credits+=300;log('🕳️ Sei entrato nella Fossa di Vetro')}
  const lines=['<h2>🕳️ La Fossa di Vetro'+(owned()?' · tua':'')+'</h2>'];
  lines.push('<p>'+(owned()?'La Fossa è tua. Madama Sale se n’è andata senza salutare; gli incontri continuano, e ogni giorno ti portano la tua parte.':'Gradinate scavate nell’osso, luci di ambra, e sotto, nell’acqua nera della cavità cranica, due leviatani che girano in tondo. Madama Sale scommette con chiunque, ma il banco vince sempre.')+'</p>');
  if(a.step<4)lines.push('<p><b>Obiettivo:</b> '+STEPS[a.step]+(a.step===1?' ('+a.streak+'/3)':'')+'</p>');
  const binds={arBet:()=>betMenu()};let html=lines.join('')+'<div class="actions">'+B('arBet','🎲 Guarda un incontro e scommetti');
  if(a.step===2){const has=Object.keys(state.geodeShop||{}).length>(a.crystUsed||0);html+=B('arCry','💎 Porta un cristallo vivo a Pietra Viva',!has);binds.arCry=()=>{a.crystUsed=(a.crystUsed||0)+1;a.step=3;state.credits+=1200;
    menu('arena',arenaMenu,'<h2>🪨 Pietra Viva</h2><p>Il geode prende il cristallo con la bocca, piano. Un cantore in una gabbia accanto traduce, a modo suo: «Questa Fossa era la testa di mia madre. Mi hanno fatto combattere dentro di lei per seicento anni.»</p><p>«Combatterò un’ultima volta. Contro uno che non è nato qui.»</p>')}}
  if(a.step===3){html+=B('arPet','🐋 Fai combattere '+(state.levPet?state.levPet.name:'il tuo leviatano')+' contro Pietra Viva',!state.levPet);
   binds.arPet=()=>{const p=state.levPet,sp=LD().SP[p.k],me={name:p.name,k:p.k,sp,size:LD().sizeAt(sp,Math.max(1,day()-p.born))*1.4},champ=fighters()[0];
    fight(me,champ,null,0,(win)=>{if(win)try{window.__levTrophy&&window.__levTrophy({k:champ.k||'geode',name:champ.name||'Pietra Viva',owner:'la Fossa di Vetro',how:'Fossa di Vetro'})}catch(x){}a.step=4;a.petFight=win?'win':'lose';state.credits+=win?3000:800;toast(win?'🏆 '+p.name+' ha vinto contro Pietra Viva':'🐋 '+p.name+' si è ritirato dopo 8 morsi: Pietra Viva lo ha lasciato andare');arenaMenu()})}}
  if(a.step===4&&!a.end){html+=B('arFree','🔓 Apri le gabbie e libera tutti i leviatani della Fossa')+B('arBuy','💰 Compra la Fossa da Madama Sale · 60.000 cr',state.credits<60000);
   binds.arFree=()=>{a.end='free';a.endDay=day();state.levFriends??={};for(const P of pods(si))state.levFriends[P.id]=day()+30;try{vhelRep(+25)}catch(e){}
    log('🔓 Hai liberato i leviatani della Fossa di Vetro');toast('🔓 Le gabbie si aprono: i leviatani tornano liberi');close();
    setTimeout(()=>{try{deployBattle({kind:'pirate',count:3,hull:110,shield:30,power:Math.max(18,Math.round(fleetPower()*.18)),reward:2500,enemy:-1,name:'Sicari di Madama Sale',color:'#d8a050'})}catch(e){}},1200)};
   binds.arBuy=()=>{state.credits-=60000;a.end='own';a.endDay=day();a.paidDay=day();try{vhelRep(-30)}catch(e){}log('💰 La Fossa di Vetro è tua');toast('💰 La Fossa è tua: ogni giorno ti porta la tua parte');arenaMenu()}}
  html+='</div>';menu('arena',arenaMenu,html,binds)}
 // rendita quotidiana se la Fossa è tua
 setInterval(()=>{try{const a=state&&state.arena;if(!a||a.end!=='own')return;if(day()>a.paidDay){const n=day()-a.paidDay;a.paidDay=day();state.credits+=1200*n;log('🕳️ La Fossa di Vetro rende '+fmt(1200*n)+' cr')}}catch(e){}},5000);
 function betMenu(){const F=fighters(),a=A(),i=(hs(day()*7+(a.bets||0))%(F.length-1))+1,j=(i+1+hs(a.bets+3)%(F.length-2))%F.length||1;const f1=F[i],f2=F[j===i?(i%F.length)+1:j];
  const p1=power(f1),p2=power(f2),fav=p1>=p2?f1:f2,odd=f=>Math.max(1.15,((p1+p2)/power(f))*.92);
  const rig=a.step>=2&&!owned()?'<p>🎭 Ora lo sai: quando sul favorito si scommette grosso, il favorito perde.</p>':'';
  let html='<h2>🎲 Incontro</h2><p><b>'+f1.name+'</b> · '+f1.sp.n+' ('+fmt(f1.age)+' anni) · quota '+odd(f1).toFixed(2)+'<br><b>'+f2.name+'</b> · '+f2.sp.n+' ('+fmt(f2.age)+' anni) · quota '+odd(f2).toFixed(2)+'</p>'+rig+'<div class="actions">';
  const binds={};for(const [k,f] of [['a',f1],['b',f2]])for(const st of [100,1000,5000]){const id='bt'+k+st;html+=B(id,'Su '+f.name+' · '+fmt(st)+' cr',state.credits<st);binds[id]=()=>{state.credits-=st;a.bets=(a.bets||0)+1;
    // il trucco: le scommesse grosse sul favorito perdono quasi sempre (se la Fossa è tua, niente trucchi)
    const rigged=!owned()&&st>=1000&&f===fav&&Math.random()<.8;
    fight(f1,f2,f,st,(winA)=>{const winner=winA?f1:f2,won=winner===f;if(won){const pay=Math.round(st*odd(f));state.credits+=pay;a.won++;a.streak=0;toast('🎲 '+winner.name+' vince · +'+fmt(pay)+' cr')}else{a.lost++;a.streak++;toast('🎲 '+winner.name+' vince · hai perso '+fmt(st)+' cr')}
     if(a.step===1&&a.streak>=3){a.step=2;state.credits+=500;setTimeout(()=>toast('🎭 Tre volte su tre ha vinto chi pagava Madama Sale. La Fossa è truccata.'),1600)}
     try{save(0,false)}catch(e){}betMenu()},rigged?(f===f1?'b':'a'):null)}}
  html+='</div>';menu('arena-bet',betMenu,html,binds)}
 // lo scontro: due leviatani girano nell'acqua nera della Fossa e si mordono; chi prende 8 morsi si ritira
 function fight(f1,f2,betOn,stake,done,forced){
  const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:99999;background:#03050a;display:flex;flex-direction:column;align-items:center;justify-content:center';
  el.innerHTML='<div style="color:#e8d3a6;font:bold 15px monospace;margin:8px">🕳️ La Fossa di Vetro</div><canvas width="360" height="420" style="width:min(96vw,420px);image-rendering:auto;border-radius:10px"></canvas><div style="color:#cdb;font:13px monospace;margin:8px;min-height:2.6em;text-align:center" class="fx"></div>';
  document.body.appendChild(el);const cv=el.querySelector('canvas'),c=cv.getContext('2d'),fx=el.querySelector('.fx');
  const S=[{f:f1,hits:0,a:0,x:120,y:210,lunge:0},{f:f2,hits:0,a:Math.PI,x:240,y:210,lunge:0}];
  const p1=power(f1),p2=power(f2);let t0=performance.now(),last=t0,next=t0+900,over=null;
  const scale=f=>Math.max(16,Math.min(46,22+f.size/14));
  function bite(){const forcedA=forced==='a'?1:forced==='b'?0:null;let aWins=Math.random()<p1/(p1+p2);if(forcedA!=null&&Math.random()<.72)aWins=!!forcedA;
   const att=aWins?S[0]:S[1],def=aWins?S[1]:S[0];att.lunge=1;def.hits++;fx.textContent=att.f.name+' morde '+def.f.name+' · '+def.hits+'/8';try{playSfx&&playSfx('hit')}catch(e){}
   if(def.hits>=8){over={win:att,lose:def,t:performance.now()};fx.textContent=def.f.name+' si ritira. Vince '+att.f.name+'.'}}
  function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
   c.fillStyle='#04070d';c.fillRect(0,0,360,420);
   const g=c.createRadialGradient(180,210,20,180,210,200);g.addColorStop(0,'#0b1a26');g.addColorStop(1,'#020407');c.fillStyle=g;c.beginPath();c.ellipse(180,210,170,190,0,0,TAU);c.fill();
   c.strokeStyle='rgba(230,210,170,.35)';c.lineWidth=3;c.beginPath();c.ellipse(180,210,170,190,0,0,TAU);c.stroke();
   for(let k=0;k<14;k++){const a=k/14*TAU;c.fillStyle='rgba(255,190,110,'+(.35+.2*Math.sin(t*2+k)).toFixed(2)+')';c.beginPath();c.arc(180+Math.cos(a)*176,210+Math.sin(a)*196,2.5,0,TAU);c.fill()}
   S.forEach((s,i)=>{const o=S[1-i];if(over&&over.lose===s){s.a+=dt*.2;s.x+=Math.cos(s.a)*60*dt;s.y+=Math.sin(s.a)*60*dt}
    else{const ang=t*.8+i*Math.PI,r=70-(s.lunge*45);const tx=180+Math.cos(ang)*r,ty=210+Math.sin(ang)*r*1.1;const dir=Math.atan2(ty-s.y,tx-s.x);s.a+=Math.atan2(Math.sin(dir-s.a),Math.cos(dir-s.a))*Math.min(1,dt*4);s.x+=(tx-s.x)*Math.min(1,dt*2);s.y+=(ty-s.y)*Math.min(1,dt*2)}
    s.lunge=Math.max(0,s.lunge-dt*2.5);if(s.lunge>.6){s.a=Math.atan2(o.y-s.y,o.x-s.x)}
    LD().drawBeast(c,s.x,s.y,s.a,scale(s.f),s.f.sp,t,false,over&&over.lose===s?.5:1,s.lunge>.3?1.8:1)});
   c.font='bold 12px monospace';S.forEach((s,i)=>{const x=i?250:10;c.fillStyle=s.f.sp.glow;c.fillText(s.f.name,x,20);c.fillStyle='#222';c.fillRect(x,26,100,6);c.fillStyle=s.f.sp.glow;c.fillRect(x,26,100*(1-s.hits/8),6)});
   if(betOn){c.fillStyle='#e8d3a6';c.font='11px monospace';c.fillText('Hai puntato '+fmt(stake)+' cr su '+betOn.name,10,410)}
   if(!over&&now>next){next=now+700+Math.random()*500;bite()}
   if(over&&now-over.t>2200){el.remove();done(over.win===S[0]);return}
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)}

 /* ═════════════ 2 · L'ABISSO CHE SOGNA (galassia-leviatano) ═════════════ */
 const ABY_SP={k:'abisso',n:'Abisso che sogna',body:'#1a1430',glow:'#b48cff',shape:'pilgrim',seg:18,fat:.9};
 const abyss=()=>{try{return neighbourGalaxies[hs(4242)%neighbourGalaxies.length]}catch(e){return null}};
 if(typeof drawGalaxy==='function'){const _g=drawGalaxy;drawGalaxy=function(){const r=_g.apply(this,arguments);
  try{const g=abyss();if(!g)return r;const z=state.galaxyZoom,ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z,t=performance.now()/1000;
   const cx=ox+g.x*z,cy=oy+g.y*z,R=g.size*z*1.05;if(cx+R<0||cy+R<0||cx-R>W||cy-R>H)return r;
   ctx.save();
   // il corpo: due bracci a spirale che respirano, con le luci di migliaia di stelle che sono le sue macchie
   for(const arm of [0,Math.PI]){ctx.lineCap='round';for(let pass=0;pass<2;pass++){ctx.beginPath();for(let k=0;k<=80;k++){const u=k/80,th=arm+u*3.6+t*.02,rr=R*(.12+u*.88)*(1+.03*Math.sin(t*.7+u*6)),x=cx+Math.cos(th)*rr,y=cy+Math.sin(th)*rr*.62;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}
     ctx.strokeStyle=pass?'rgba(180,140,255,.18)':'rgba(26,20,48,.75)';ctx.lineWidth=pass?Math.max(1,R*.02):Math.max(3,R*.11*(1));ctx.stroke()}
    for(let k=4;k<80;k+=5){const u=k/80,th=arm+u*3.6+t*.02,rr=R*(.12+u*.88),x=cx+Math.cos(th)*rr,y=cy+Math.sin(th)*rr*.62;ctx.fillStyle='rgba(200,170,255,'+(.25+.25*Math.sin(t*1.3+k)).toFixed(2)+')';ctx.beginPath();ctx.arc(x,y,Math.max(1,R*.012),0,TAU);ctx.fill()}}
   // l'occhio nel nucleo: si apre quando lo guardi da vicino
   const near=z>.05,open=near?Math.min(1,.25+.75*(.5+.5*Math.sin(t*.3))):.15,er=Math.max(4,R*.09);
   ctx.fillStyle='#07050f';ctx.beginPath();ctx.ellipse(cx,cy,er*1.6,er*open,0,0,TAU);ctx.fill();
   const look=Math.atan2(H/2-cy,W/2-cx);ctx.fillStyle='#c9a2ff';ctx.beginPath();ctx.ellipse(cx+Math.cos(look)*er*.5,cy+Math.sin(look)*er*.25*open,er*.55,er*.55*open,0,0,TAU);ctx.fill();
   ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(cx+Math.cos(look)*er*.55,cy+Math.sin(look)*er*.27*open,er*.14,er*.4*open,0,0,TAU);ctx.fill();
   ctx.font='12px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(200,175,255,.9)';ctx.fillText('👁️ '+(state.abyssMet?'L’Abisso che sogna':g.name+'?'),cx,cy+R*.7+16);
   ctx.restore();marks.push({kind:'abyss',x:cx,y:cy,r:Math.max(40,R*.5),galaxy:true})}catch(e){}
  return r}}
 function abyssMenu(){const met=state.abyssMet;state.abyssMet=1;const A2=state.abyss??={};
  let html='<h2>👁️ L’Abisso che sogna</h2><p>'+(met?'L’occhio nel nucleo si apre appena ti avvicini. Ti riconosce.':'Quella che credevi una galassia è un leviatano. Le stelle sono le sue macchie, i bracci il suo corpo, e nel nucleo c’è un occhio che dorme da prima che esistessero i pianeti.')+'</p><div class="actions">';
  const today=A2.day===day();html+=B('abL','🌬️ Ascolta il suo respiro',today)+B('abA','🟠 Offrigli ambra',!(state.levAmber>0))+B('abD','💤 Chiedigli un sogno',A2.dream===day())+'</div>';
  menu('abyss',abyssMenu,html,{
   abL:()=>{A2.day=day();const ids=systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&!state.discovered.includes(i));const i=ids.length?pick(ids):null;if(i!=null)discoverSystem(i);
    toast('🌬️ Respira una volta ogni mille anni. Nel suo respiro senti il nome di '+(i!=null?systems[i].name:'una stella che conosci già'));abyssMenu()},
   abA:()=>{state.levAmber--;for(const s of state.ships)try{s.crew.condition=100}catch(e){}try{vhelRep(+8)}catch(e){}if(state.levPet)state.levPet.born-=20;toast('🟠 L’ambra sparisce nel buio. Le tue navi ronzano come nuove'+(state.levPet?' e '+state.levPet.name+' cresce di colpo':''));save(0,false);abyssMenu()},
   abD:()=>{A2.dream=day();const dreams=[
     ()=>{const si=arenaSystem();return 'Sogni un cranio pieno d’acqua nera, a '+systems[si].name+', e leviatani che girano in tondo per qualcuno che scommette.'},
     ()=>{const si=pick(systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets));(state.bookCaches??={})[si]={from:'il sogno dell’Abisso',day:day()};if(!systemKnown(si))discoverSystem(si);return 'Sogni una cassa sepolta a '+systems[si].name+'. Al risveglio la rotta è segnata sulla mappa.'},
     ()=>'Sogni un treno che corre tra le stelle senza binari. Il capotreno non ha volto e ti chiede il biglietto due volte.',
     ()=>'Sogni i Vhel’Nur quando erano ancora leviatani, e si fermarono su un pianeta per diventare piccoli. Ti chiedono scusa, ma non sai per cosa.'];
    toast('💤 '+pick(dreams)());abyssMenu()}})}

 /* ═════════════ 3 · I VHEL'NUR ═════════════ */
 function vhelRep(d){const V=state.vhel??={rep:0};V.rep=Math.max(-100,Math.min(100,V.rep+d));return V.rep}
 const hated=()=>{let w=false;try{w=formation().some(s=>shipTypes[s.type]&&shipTypes[s.type].whaler)}catch(e){}const kills=Object.values(state.levDead||{}).some(d=>d.by==='player');return w||kills||((state.vhel||{}).rep||0)<-40};
 const vhelHere=si=>systems[si]&&systems[si].planets&&systems[si].planets.length>1&&hs(si*977+5)%11===3;
 const VSHAPES=['nautilo','seme','lanterna'],VCOL={body:'#2a1f17',glow:'#7dffb0',shell:'#6b5236'};
 function drawVhel(c,x,y,ang,s,kind,t,hostile){c.save();c.translate(x,y);c.rotate(ang);c.lineJoin='round';const gl=hostile?'#ff6a4a':VCOL.glow;
  const halo=c.createRadialGradient(0,0,0,0,0,s*2.2);halo.addColorStop(0,'rgba(125,255,176,.12)');halo.addColorStop(1,'rgba(125,255,176,0)');c.fillStyle=halo;c.beginPath();c.arc(0,0,s*2.2,0,TAU);c.fill();
  if(kind==='nautilo'){ // conchiglia a spirale con tentacoli che spingono
   c.strokeStyle='rgba(180,150,110,.6)';c.lineWidth=Math.max(.6,s*.05);for(let k=0;k<6;k++){c.beginPath();c.moveTo(s*.3,(k-2.5)*s*.12);for(let i=1;i<=6;i++)c.lineTo(s*.3+i*s*.22,(k-2.5)*s*.12+Math.sin(t*4+i+k)*s*.08);c.stroke()}
   const g=c.createRadialGradient(-s*.2,-s*.2,s*.1,0,0,s);g.addColorStop(0,'#a8875c');g.addColorStop(1,VCOL.shell);c.fillStyle=g;c.beginPath();
   for(let i=0;i<=60;i++){const th=i/60*TAU*1.6,rr=s*(.15+.85*i/60);i?c.lineTo(-Math.cos(th)*rr*.9,Math.sin(th)*rr*.8):c.moveTo(0,0)}c.closePath();c.fill();
   c.strokeStyle='rgba(40,28,18,.7)';c.lineWidth=Math.max(.6,s*.04);for(let i=1;i<6;i++){const th=i/6*TAU*1.6,rr=s*(.15+.85*i/6);c.beginPath();c.moveTo(0,0);c.lineTo(-Math.cos(th)*rr*.9,Math.sin(th)*rr*.8);c.stroke()}
   c.fillStyle=gl;c.beginPath();c.arc(s*.35,0,Math.max(1,s*.1),0,TAU);c.fill()}
  else if(kind==='seme'){ // fuso con file di ciglia che battono a onde
   c.strokeStyle='rgba(125,255,176,.45)';c.lineWidth=Math.max(.5,s*.03);for(let i=-8;i<=8;i++){const x0=i*s*.11,w=s*.34*Math.sqrt(1-(i/9)**2);for(const sd of [1,-1]){c.beginPath();c.moveTo(x0,sd*w);c.lineTo(x0-s*.08+Math.sin(t*9+i)*s*.06,sd*(w+s*.22));c.stroke()}}
   const g=c.createLinearGradient(0,-s*.4,0,s*.4);g.addColorStop(0,'#55704a');g.addColorStop(.5,'#2c3a24');g.addColorStop(1,'#141c10');c.fillStyle=g;c.beginPath();c.ellipse(0,0,s,s*.34,0,0,TAU);c.fill();
   c.strokeStyle='rgba(10,14,8,.6)';for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(i*s*.25,0,s*.05,s*.3,0,0,TAU);c.stroke()}
   for(let i=-3;i<=3;i++){c.fillStyle=gl;c.globalAlpha=.4+.4*Math.sin(t*3+i);c.beginPath();c.arc(i*s*.25,0,Math.max(.8,s*.05),0,TAU);c.fill()}c.globalAlpha=1}
  else{ // lanterna: testa enorme, esca luminosa sospesa davanti, corpo che si assottiglia
   c.fillStyle=VCOL.body;c.beginPath();c.moveTo(s*.6,0);c.quadraticCurveTo(s*.4,-s*.7,-s*.3,-s*.35);c.quadraticCurveTo(-s*1.1,-s*.1,-s*1.5,0);c.quadraticCurveTo(-s*1.1,s*.1,-s*.3,s*.35);c.quadraticCurveTo(s*.4,s*.7,s*.6,0);c.fill();
   c.strokeStyle='rgba(220,200,170,.7)';c.lineWidth=Math.max(.5,s*.03);c.beginPath();for(let i=0;i<7;i++){c.moveTo(s*.45,-s*.25+i*s*.08);c.lineTo(s*.62,-s*.2+i*s*.08)}c.stroke();
   c.strokeStyle='rgba(125,255,176,.7)';c.beginPath();c.moveTo(s*.1,-s*.4);c.quadraticCurveTo(s*.8,-s*1.1,s*1.1+Math.sin(t*2)*s*.1,-s*.5);c.stroke();
   const lx=s*1.1+Math.sin(t*2)*s*.1,ly=-s*.5,lg=c.createRadialGradient(lx,ly,0,lx,ly,s*.5);lg.addColorStop(0,gl);lg.addColorStop(1,'rgba(125,255,176,0)');c.fillStyle=lg;c.beginPath();c.arc(lx,ly,s*.5,0,TAU);c.fill();
   c.fillStyle=gl;c.beginPath();c.arc(s*.15,-s*.12,Math.max(1,s*.07),0,TAU);c.fill()}
  c.restore()}
 window.__vhelDraw=drawVhel;
 const vhelShips=si=>{const n=2+hs(si*31)%3;return Array.from({length:n},(_,i)=>({i,kind:VSHAPES[hs(si*13+i)%3],s:22+hs(si+i*7)%18,ph:(hs(si*5+i)%628)/100,r:.25+(hs(si*3+i)%30)/100}))};
 function vhelMenu(){const h=hated(),rep=(state.vhel||{}).rep||0;
  if(h){menu('vhel',vhelMenu,'<h2>🌿 Vhel’Nur</h2><p>Le navi-seme si chiudono come fiori al buio. Una voce sulla tua frequenza, lenta: «Hai l’odore dell’ambra di chi è stato ucciso. I nostri antenati erano come loro.»</p><div class="actions">'+B('vhF','⚔️ Difenditi')+B('vhG','🏳️ Vattene in silenzio')+'</div>',{
    vhF:()=>{close();vhelRep(-15);try{deployBattle({kind:'pirate',count:3,hull:140,shield:40,power:Math.max(18,Math.round(fleetPower()*.2)),reward:1800,enemy:-1,name:'Vhel’Nur',color:'#7dffb0'})}catch(e){}},vhG:()=>{close();toast('🌿 I Vhel’Nur ti lasciano andare. Per questa volta.')}});return}
  const binds={};let html='<h2>🌿 Vhel’Nur · i Figli della Spina</h2><p>Discendono da leviatani antichi che, milioni di anni fa, scesero su un pianeta e si fecero piccoli per abitarlo. Non costruiscono navi: le coltivano, e ogni nave è un leviatano che non è mai nato. Considerano sacri quelli che nuotano ancora.</p><p>Fiducia: '+rep+'</p><div class="actions">';
  if(state.levAmber>0){html+=B('vhA','🟠 Restituisci ambra perché la seppelliscano · 2.500 cr l’una');binds.vhA=()=>{const n=state.levAmber;state.levAmber=0;state.credits+=2500*n;vhelRep(5*n);toast('🌿 Seppelliranno '+n+' ambra sotto un albero di corallo · +'+fmt(2500*n)+' cr');save(0,false);vhelMenu()}}
  if(state.levPet){html+=B('vhP','✋ Fai benedire '+state.levPet.name,(state.vhel||{}).blessDay===day());binds.vhP=()=>{state.vhel.blessDay=day();state.levPet.born-=15;vhelRep(3);toast('✋ Toccano '+state.levPet.name+' con la fronte: cresce come in quindici giorni');vhelMenu()}}
  html+=B('vhL','📜 Impara la lingua dei leviatani',!!(state.vhel||{}).tongue||rep<10);binds.vhL=()=>{state.vhel.tongue=1;toast('📜 Ora, quando tocchi un leviatano, capisci cosa pensa');vhelMenu()};
  html+=B('vhT','🎁 Porta in dono 2.000 cr',state.credits<2000);binds.vhT=()=>{state.credits-=2000;vhelRep(6);toast('🌿 Accettano il dono senza ringraziare: per loro è normale');vhelMenu()};
  html+='</div>';if(rep<10)html+='<p>Per imparare la lingua serve più fiducia (10).</p>';menu('vhel',vhelMenu,html,binds)}
 // la lingua dei leviatani: al tocco, un pensiero
 const THOUGHTS={balena:['Il freddo è buono. Il freddo è pieno.','Canto per chi è lontano. Tu sei vicino.','Mia figlia nuota sotto di me. Non guardarla troppo.'],serpe:['Questa corrente è mia.','La stella oggi è dolce.','Vattene piano, piccolo ferro.'],manta:['Non vedermi.','L’ombra è casa.','Troppa luce, troppa luce.'],medusa:['…','Andiamo dove andiamo.','Luce. Luce. Luce.'],spazzino:['Hai finito di mangiare? Allora mangio io.','Il ferro dei morti è caldo.','Seguo, seguo, seguo.'],cantore:['Ti ho sentito parlare con la tua stazione. Hai una bella voce.','Dimmi ancora quella frase con i numeri.','Ci sono pirati a nord. Te l’ho già detto?'],geode:['Ho fame di montagne.','Sul mio dorso c’è gente che ride.','Lento è giusto.'],pellegrino:['Ancora lontano.','Dove andiamo c’è un buio più vecchio.','Ricordiamo la tua galassia quando era giovane.'],cingimondo:['Dormo.','Il pianeta respira, io respiro.','Mille anni, e poi un altro.'],corona:['La stella e io siamo uno.','Non toccare la stella.','Sei piccolo come una scintilla.']};
 const _tap=window.__levTapHook;window.__levTapHook=q=>{const r=_tap?_tap(q):false;if(r)return r;
  if(state.vhel&&state.vhel.tongue&&!q.calf){const k=q.P.sp.k,T=THOUGHTS[k];if(T){toast('💭 '+(q.m.name||q.P.sp.n)+': «'+pick(T)+'»');return true}}return false};

 /* ═════════════ 4 · LINEA ZERO, il treno delle comete ═════════════ */
 const STOP_MS=90000;
 let routeC=null;function route(){if(routeC&&routeC.n===systems.length)return routeC.r;const r=systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&systems[i].planets.length>1).sort((a,b)=>hs(a*91+7)-hs(b*91+7)).slice(0,24);routeC={n:systems.length,r};return r}
 const trainNow=()=>{const r=route(),T=Date.now(),k=Math.floor(T/STOP_MS),f=(T%STOP_MS)/STOP_MS;return {si:r[k%r.length],next:r[(k+1)%r.length],f,k}};
 function trainPath(si,f){try{const ps=activePlanets(systems[si]);if(ps.length<2)return null;const pts=ps.map(p=>planetPos(p));const n=pts.length,u=f*n,i=Math.floor(u)%n,j=(i+1)%n,k=u-Math.floor(u);
  const a=pts[i],b=pts[j],mx=(a.x+b.x)/2-(b.y-a.y)*.18,my=(a.y+b.y)/2+(b.x-a.x)*.18,q=(1-k)*(1-k),w=2*(1-k)*k,e=k*k;return {x:q*a.x+w*mx+e*b.x,y:q*a.y+w*my+e*b.y,pts}}catch(e){return null}}
 function drawTrain(c,sx,sy,ang,s,t){c.save();c.translate(sx,sy);c.rotate(ang);
  // coda di cometa
  const tg=c.createLinearGradient(0,0,-s*14,0);tg.addColorStop(0,'rgba(180,220,255,.35)');tg.addColorStop(1,'rgba(180,220,255,0)');c.fillStyle=tg;c.beginPath();c.moveTo(0,-s*.6);c.lineTo(-s*14,0);c.lineTo(0,s*.6);c.fill();
  for(let k=5;k>=1;k--){const x=-k*s*1.9;c.fillStyle='#1c2a3a';c.fillRect(x-s*.8,-s*.45,s*1.6,s*.9);c.fillStyle='#d9b45a';c.fillRect(x-s*.8,-s*.45,s*1.6,s*.08);
   for(let w=0;w<3;w++){c.fillStyle='rgba(255,214,140,'+(.6+.3*Math.sin(t*3+k+w)).toFixed(2)+')';c.fillRect(x-s*.6+w*s*.45,-s*.22,s*.28,s*.22)}}
  c.fillStyle='#2b1d1d';c.fillRect(-s*.9,-s*.55,s*2,s*1.1);c.fillStyle='#8c1f1f';c.fillRect(-s*.9,-s*.55,s*2,s*.12);c.fillStyle='#c9a24a';c.beginPath();c.arc(s*1.1,0,s*.5,0,TAU);c.fill();c.fillStyle='#fff6c8';c.beginPath();c.arc(s*1.25,0,s*.22,0,TAU);c.fill();
  c.fillStyle='#3a2a2a';c.fillRect(s*.2,-s*.95,s*.3,s*.45);for(let k=0;k<5;k++){const a=((t*1.5+k*.2)%1);c.fillStyle='rgba(230,230,240,'+(.35*(1-a)).toFixed(2)+')';c.beginPath();c.arc(s*.35-a*s*3,-s*.95-a*s*1.2,s*(.2+a*.5),0,TAU);c.fill()}
  c.restore()}
 const VIGN=[
  ()=>{let r='';try{r=window.relicLootRaw('ignota',[30,45,25],'art')}catch(e){}return 'Una passeggera ti dice che viaggia da trecento anni e non è mai scesa. Ti regala un orologio fermo: «Per me non serve più». '+r},
  ()=>'Il capotreno senza volto ti chiede il biglietto due volte. La seconda volta, sul biglietto c’è scritto il tuo nome di quando eri bambino.',
  ()=>{if(!A().tooth){A().tooth=1;return 'Un bambino Vhel’Nur ti mostra un dente di leviatano e poi te lo lascia sul sedile. «Per la Fossa», sussurra.'}return 'Un bambino Vhel’Nur ti chiede se hai mai visto la Fossa di Vetro. Non aspetta la risposta.'},
  ()=>{try{for(const s of state.ships)s.crew.condition=Math.min(100,(s.crew.condition??100)+15)}catch(e){}return 'Il vagone ristorante serve zuppa di cometa. È fredda e dolce, e i tuoi meccanici giurano che i motori ora girano meglio.'},
  ()=>{const g=abyss();state.abyssMet=1;return 'Fermata fuori orario. Dal finestrino, lontanissimo, '+(g?g.name:'una galassia')+' apre un occhio e ti guarda. Nessun altro passeggero se ne accorge.'},
  ()=>{state.levAmber=(state.levAmber||0)+1;return 'Gioca a carte con te un baleniere pentito. Perde apposta, e ti lascia un pezzo d’ambra: «Non la voglio più sulla coscienza».'},
  ()=>{const b=window.__bottleLetter&&window.__bottleLetter();return b?'Nel vagone dei bagagli smarriti c’è una bottiglia con il tuo nome. Dentro: «'+b.pages[1]+'»':'Nel vagone dei bagagli smarriti c’è una valigia uguale alla tua. È vuota.'},
  ()=>'Uno sconosciuto vende modellini di navi. Uno è identico alla tua ammiraglia, con una crepa che la tua non ha ancora.'];
 function trainMenu(){const tn=trainNow(),r=route(),here=state.system,idx=r.indexOf(here);
  const dests=[];for(let k=1;k<=8;k++){const si=r[(idx+k+r.length)%r.length];if(si!==here)dests.push({si,k,price:200+k*180})}
  let html='<h2>🚂 Linea Zero</h2><p>Un treno di vagoni d’ottone che corre tra le stelle con una coda di cometa. Non ha binari, non ha orari, e il capotreno non ha volto. Si sale con il biglietto, anche senza motore a salto.</p><div class="actions">';const binds={};
  for(const d of dests){const id='lz'+d.si;html+=B(id,'🎫 '+systems[d.si].name+' · '+fmt(d.price)+' cr',state.credits<d.price);binds[id]=()=>ride(d.si,d.price)}
  html+='</div>';menu('train',trainMenu,html,binds)}
 const _scj=typeof shipCanJump==='function'?shipCanJump:null;if(_scj)shipCanJump=function(s){return window.__trainRide?true:_scj.apply(this,arguments)};
 // v6.44: il viaggio si vede. Cinematica a tutto schermo: il convoglio che lascia la stazione, il leviatano allevato che nuota nella scia
 // e accanto ai finestrini, l'arrivo. Tocca per andare avanti, «Salta» per chiudere.
 function trip(from,to,done){
  const pet=state.levPet,sp=pet&&LD()&&LD().SP[pet.k],petName=pet?pet.name:null,A0=systems[from],B0=systems[to];
  const cv=document.createElement('canvas'),dp=Math.min(2,window.devicePixelRatio||1);cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:9998;background:#02040a;touch-action:none';
  const sk=document.createElement('button');sk.textContent='⏩ Salta';sk.style.cssText='position:fixed;right:12px;top:calc(12px + env(safe-area-inset-top));z-index:9999;padding:8px 14px;border-radius:10px;border:1px solid rgba(255,225,160,.5);background:rgba(20,14,8,.7);color:#ffe1a0;font:13px system-ui,sans-serif';
  document.body.appendChild(cv);document.body.appendChild(sk);const c=cv.getContext('2d');
  let w=0,h=0;const fit=()=>{w=innerWidth;h=innerHeight;cv.width=w*dp;cv.height=h*dp;c.setTransform(dp,0,0,dp,0,0)};fit();addEventListener('resize',fit);
  const starCol=s=>{try{return stellarColors[s.star]||'#ffe6a8'}catch(e){return '#ffe6a8'}};
  const stars=[];for(let i=0;i<240;i++)stars.push({x:Math.random(),y:Math.random(),z:.15+Math.random()*.85,tw:Math.random()*9});
  const planets=[0,1,2].map(k=>({x:1.3+k*1.1,y:.18+((hs(from*7+to*13+k)%60)/100),r:.05+((hs(k*31+to)%40)/400),col:['#6a8cc8','#c88a5a','#7ac0a0','#b06ab8'][hs(k+from)%4]}));
  // scene: [inizio, fine, didascalia]
  const SC=[[0,4.5,'La Linea Zero lascia '+(A0?A0.name:'la stazione')+'. Non salta: scivola tra le stelle sulla sua coda di cometa.'],
   [4.5,10.5,petName?petName+' nuota nella scia del convoglio. Qui il suo guscio non si incrina.':'Il treno corre senza binari, e senza orari.'],
   [10.5,16,petName?'Per tutta la notte resta all’altezza del tuo finestrino.':'Dai finestrini, le stelle passano lente come lampioni.'],
   [16,20,'Prossima fermata: '+(B0?B0.name:'')+'.']],END=20;
  let T=0,last=performance.now(),alive=true,skip=0;
  const finish=()=>{if(!alive)return;alive=false;removeEventListener('resize',fit);cv.remove();sk.remove();try{done&&done()}catch(e){}};
  sk.onclick=e=>{e.stopPropagation();finish()};
  cv.addEventListener('pointerup',()=>{const s=SC.find(q=>T>=q[0]&&T<q[1]);if(s)T=Math.max(T,s[1]-.6)});
  try{window.__levCall&&pet&&setTimeout(()=>alive&&window.__levCall(pet.k,.35,60),5200)}catch(e){}
  try{window.playSfx&&window.playSfx('chime')}catch(e){}
  const beast=(x,y,ang,s,tt,al,g)=>{if(sp)try{LD().drawBeast(c,x,y,ang,s,sp,tt,false,al==null?1:al,g||1.2)}catch(e){}};
  function starfield(speed,tint){for(const s of stars){s.x-=speed*s.z*.0009;if(s.x<0){s.x+=1;s.y=Math.random()}const a=.25+.6*s.z*(.7+.3*Math.sin(T*2+s.tw));c.fillStyle='rgba('+tint+','+a.toFixed(2)+')';const L=Math.max(1,speed*s.z*.25);c.fillRect(s.x*w,s.y*h,L,s.z>.7?2:1)}}
  function caption(){const s=SC.find(q=>T>=q[0]&&T<q[1]);if(!s)return;const k=Math.min(1,(T-s[0])/.6,(s[1]-T)/.6);c.save();c.globalAlpha=Math.max(0,k);c.fillStyle='rgba(0,0,0,.55)';const bh=58;c.fillRect(0,h-bh-26,w,bh);c.fillStyle='#ffe6b8';c.font='15px Georgia,serif';c.textAlign='center';
   const words=s[2].split(' ');let line='',ys=[];for(const wd of words){const t2=line?line+' '+wd:wd;if(c.measureText(t2).width>w-40){ys.push(line);line=wd}else line=t2}ys.push(line);ys.forEach((l,i)=>c.fillText(l,w/2,h-bh-26+22+i*19-(ys.length-1)*6));c.restore()}
  function frame(now){if(!alive)return;const dt=Math.min(.05,(now-last)/1000)*(window.__tripSpeed||1);last=now;T+=dt;if(T>=END){finish();return}
   c.fillStyle='#02040a';c.fillRect(0,0,w,h);
   if(T<10.5){// ── fuori: il convoglio visto da lontano ──
    const acc=T<4.5?T/4.5:1,spd=2+acc*10;starfield(spd,'220,230,255');
    // stella di partenza che si allontana
    if(T<6){const sx=w*(.22-T*.06),sy=h*.3,r=Math.max(8,h*.12*(1-T/7));const g=c.createRadialGradient(sx,sy,0,sx,sy,r*4);g.addColorStop(0,starCol(A0||{}));g.addColorStop(.25,'rgba(255,220,160,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(sx,sy,r*4,0,TAU);c.fill()}
    for(const p of planets){p.x-=dt*.03*acc;const px=p.x*w,py=p.y*h,pr=p.r*h;if(px<-pr*2||px>w+pr*2)continue;const g=c.createRadialGradient(px-pr*.4,py-pr*.4,pr*.1,px,py,pr);g.addColorStop(0,p.col);g.addColorStop(1,'#05070c');c.fillStyle=g;c.beginPath();c.arc(px,py,pr,0,TAU);c.fill()}
    const s=Math.max(8,Math.min(w,h)*.055),tx=w*(T<4.5?.2+.42*(1-Math.pow(1-acc,2)):.62)+Math.sin(T*.8)*s*.3,ty=h*.48+Math.sin(T*1.3)*s*.25;
    // il leviatano nella scia: arriva da dietro, poi si affianca sotto i vagoni
    if(sp){const k=Math.min(1,T/7),bx=tx-s*15+k*s*9+Math.sin(T*.9)*s*.8,by=ty+s*5-k*s*1.2+Math.sin(T*1.7)*s*.5,bs=s*(1.7+.12*Math.sin(T*.5));
     c.save();c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const q=i/14;c.fillStyle='rgba(255,190,220,'+(.05*(1-q)).toFixed(3)+')';c.beginPath();c.arc(bx-bs*(3.2+i*.7),by+Math.sin(T*2-i*.6)*s*.4,bs*(.7-q*.5),0,TAU);c.fill()}c.restore();
     beast(bx,by,Math.sin(T*1.7+1.2)*.12,bs,T*1.6,1,2.2)}
    drawTrain(c,tx,ty,Math.sin(T*.8)*.03,s,T);
   }else{// ── dentro: il vagone, i finestrini, lei che nuota accanto ──
    const k=(T-10.5)/(END-10.5),slow=T>16?Math.max(.15,1-(T-16)/3.5):1;
    c.save();starfield(9*slow,'230,236,255');
    if(sp){const bx=w*(1.15-(T-10.5)*.075),by=h*.47+Math.sin(T*1.3)*h*.035,bs=Math.min(w,h)*.14;beast(bx,by,Math.PI+Math.sin(T*1.1)*.08,bs,T*1.4,1,2.4);
     // l'occhio che guarda dentro
     c.save();c.globalCompositeOperation='lighter';const eg=c.createRadialGradient(bx-bs*.2,by,0,bx-bs*.2,by,bs*.6);eg.addColorStop(0,'rgba(255,170,215,.35)');eg.addColorStop(1,'rgba(255,170,215,0)');c.fillStyle=eg;c.beginPath();c.arc(bx-bs*.2,by,bs*.6,0,TAU);c.fill();c.restore()}
    // destinazione che si avvicina
    if(T>15){const r=Math.min(w,h)*.06*Math.min(2.2,(T-15)/2),g=c.createRadialGradient(w*.82,h*.32,0,w*.82,h*.32,r*3);g.addColorStop(0,starCol(B0||{}));g.addColorStop(.3,'rgba(255,220,160,.3)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}
    c.restore();
    // la parete del vagone con tre finestrini (ritagliati), luce calda
    c.save();c.beginPath();c.rect(0,0,w,h);const ww=w*.25,wh=h*.34,wy=h*.3,gap=w*.0625;for(let i=0;i<3;i++){const x0=gap+i*(ww+gap);c.roundRect?c.roundRect(x0,wy,ww,wh,14):c.rect(x0,wy,ww,wh)}
    const wall=c.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#2a1a12');wall.addColorStop(.5,'#3a2418');wall.addColorStop(1,'#1a100a');c.fillStyle=wall;c.fill('evenodd');
    c.strokeStyle='#c9a24a';c.lineWidth=3;for(let i=0;i<3;i++){const x0=gap+i*(ww+gap);c.beginPath();c.roundRect?c.roundRect(x0,wy,ww,wh,14):c.rect(x0,wy,ww,wh);c.stroke()}
    c.fillStyle='rgba(255,200,120,.08)';c.fillRect(0,0,w,h*.12);for(let i=0;i<4;i++){const lx=gap*.5+i*(ww+gap);const g=c.createRadialGradient(lx,h*.2,0,lx,h*.2,h*.25);g.addColorStop(0,'rgba(255,200,120,'+(.22+.04*Math.sin(T*3+i)).toFixed(3)+')');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(lx-h*.25,0,h*.5,h*.5)}
    // sedili e una bambina col naso contro il vetro (sagome)
    c.fillStyle='#120a06';c.fillRect(0,h*.78,w,h*.22);for(let i=0;i<3;i++){const x0=gap+i*(ww+gap);c.fillStyle='#4a1c18';c.fillRect(x0+ww*.1,h*.7,ww*.8,h*.12)}
    if(petName){const x0=gap+(ww+gap)+ww*.55,y0=wy+wh*.62;const r0=h*.02;c.fillStyle='#0c0705';c.beginPath();c.arc(x0,y0+wh*.12,r0,0,TAU);c.fill();c.beginPath();c.ellipse(x0,y0+wh*.12+r0*3.2,r0*1.4,r0*2.4,0,0,TAU);c.fill();c.beginPath();c.arc(x0+r0*.9,y0+wh*.12-r0*.6,r0*.45,0,TAU);c.fill()}
    // il vagone dondola
    c.restore();c.fillStyle='rgba(0,0,0,'+(.04+.03*Math.sin(T*9)).toFixed(3)+')';c.fillRect(0,0,w,h);
   }
   caption();
   // dissolvenze tra le scene
   const fade=Math.max(T<.6?1-T/.6:0,Math.abs(T-10.5)<.5?1-Math.abs(T-10.5)/.5:0,T>END-.8?(T-(END-.8))/.8:0);if(fade>0){c.fillStyle='rgba(0,0,0,'+Math.min(1,fade).toFixed(3)+')';c.fillRect(0,0,w,h)}
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)}
 function ride(si,price){state.credits-=price;close();try{if(window.fortressScene&&window.fortressScene())window.closeFortress()}catch(e){}
  trip(state.system,si,()=>rideEnd(si))}
 function rideEnd(si){const v=pick(VIGN)();
  menu('train-ride',()=>{},'<h2>🚂 A bordo della Linea Zero</h2><p>'+v+'</p><div class="actions">'+B('lzGo','Scendi a '+systems[si].name)+'</div>',{lzGo:()=>{window.__trainRide=true;try{jump(si,0)}finally{window.__trainRide=false}try{toast('🚂 La Linea Zero ti lascia a '+systems[si].name)}catch(e){}save(0,false)}});
  try{log('🚂 Linea Zero verso '+systems[si].name)}catch(e){}}

 /* ═════════════ disegno sulla mappa del sistema e tocchi ═════════════ */
 if(typeof draw==='function'){const _draw=draw;draw=function(){marks.length=0;_draw.apply(this,arguments);
  try{const t=performance.now()/1000,z=state.zoom,si=state.system;
   if(state.mode==='system'){ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    // la Fossa: un cranio d'osso con la luce d'ambra dentro
    if(si===arenaSystem()&&!(freed()&&day()-A().endDay>30)){const P=arenaPos(),p=W2S(P.x,P.y),s=Math.max(10,180*z);if(p.x>-s*3&&p.y>-s*3&&p.x<W+s*3&&p.y<H+s*3){
     const g=ctx.createRadialGradient(p.x,p.y,s*.2,p.x,p.y,s*1.2);g.addColorStop(0,'#ffb347');g.addColorStop(.4,'#5a3a1a');g.addColorStop(1,'rgba(20,12,6,0)');
     ctx.fillStyle='#cfc6b0';ctx.beginPath();ctx.ellipse(p.x,p.y,s,s*.78,0,0,TAU);ctx.fill();ctx.fillStyle='#8a8170';ctx.beginPath();ctx.ellipse(p.x-s*.15,p.y+s*.1,s*.85,s*.6,0,0,TAU);ctx.fill();
     ctx.fillStyle=freed()?'#1b1510':g;ctx.beginPath();ctx.ellipse(p.x+s*.1,p.y,s*.45,s*.3,0,0,TAU);ctx.fill();
     ctx.fillStyle='#0b0906';for(const sd of [-1,1]){ctx.beginPath();ctx.ellipse(p.x+s*.55,p.y+sd*s*.38,s*.14,s*.1,0,0,TAU);ctx.fill()}
     ctx.fillStyle='#e8e0cc';for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(p.x+s*.85,p.y-s*.3+k*s*.12);ctx.lineTo(p.x+s*1.05,p.y-s*.25+k*s*.12);ctx.lineTo(p.x+s*.85,p.y-s*.2+k*s*.12);ctx.fill()}
     ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(240,205,150,.9)';ctx.fillText('🕳️ La Fossa di Vetro'+(owned()?' · tua':freed()?' · vuota':''),p.x,p.y+s*.9+14);
     marks.push({kind:'arena',x:p.x,y:p.y,r:Math.max(30,s),wx:P.x,wy:P.y})}}
    // le navi dei Vhel'Nur
    if(vhelHere(si)){const h=hated();for(const v of vhelShips(si)){const R=outer(si)*v.r,a=v.ph+t*.015*(v.i%2?1:-1),wx=Math.cos(a)*R,wy=Math.sin(a)*R*.85,p=W2S(wx,wy),s=Math.max(5,v.s*z*2);
     if(p.x<-60||p.y<-60||p.x>W+60||p.y>H+60)continue;drawVhel(ctx,p.x,p.y,a+(v.i%2?1:-1)*Math.PI/2,s,v.kind,t,h);marks.push({kind:'vhel',x:p.x,y:p.y,r:Math.max(24,s*1.4),wx,wy})}
     const p0=W2S(Math.cos(vhelShips(si)[0].ph+t*.015)*outer(si)*vhelShips(si)[0].r,Math.sin(vhelShips(si)[0].ph+t*.015)*outer(si)*vhelShips(si)[0].r*.85);ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle=h?'rgba(255,140,110,.9)':'rgba(140,255,190,.85)';ctx.fillText('🌿 Vhel’Nur',p0.x,p0.y-24)}
    // la Linea Zero
    const tn=trainNow();if(tn.si===si){const P=trainPath(si,tn.f),P2=trainPath(si,Math.min(.999,tn.f+.002));if(P){
     ctx.strokeStyle='rgba(180,220,255,.12)';ctx.setLineDash([4,6]);ctx.beginPath();P.pts.forEach((q,i)=>{const s=W2S(q.x,q.y);i?ctx.lineTo(s.x,s.y):ctx.moveTo(s.x,s.y)});ctx.closePath();ctx.stroke();ctx.setLineDash([]);
     const p=W2S(P.x,P.y),q=W2S(P2.x,P2.y),s=Math.max(4,26*z);drawTrain(ctx,p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x),s,t);
     ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(255,225,160,.9)';ctx.fillText('🚂 Linea Zero',p.x,p.y-s*1.6-6);marks.push({kind:'train',x:p.x,y:p.y,r:Math.max(30,s*4),wx:P.x,wy:P.y})}}
    ctx.restore()}
   else if(state.mode==='galaxy'){const tn=trainNow(),a=systems[tn.si],b=systems[tn.next];if(a&&b){const zz=state.galaxyZoom,ox=W/2-state.galaxyX*zz,oy=H/2-state.galaxyY*zz,f=Math.max(0,(tn.f-.66)/.34),x=ox+(a.x+(b.x-a.x)*f)*zz,y=oy+(a.y+(b.y-a.y)*f)*zz;
     ctx.save();drawTrain(ctx,x,y,Math.atan2(b.y-a.y,b.x-a.x),2.5,performance.now()/1000);ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(255,225,160,.85)';ctx.fillText('🚂 Linea Zero',x,y-14);ctx.restore()}}
  }catch(e){}}}
 try{let down=null;C.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}},true);
  C.addEventListener('pointerup',e=>{const d0=down;down=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10)return;if(battle&&!battle.result)return;
   const r=C.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
   for(const mk of marks){if(Math.hypot(mk.x-sx,mk.y-sy)>mk.r)continue;
    if(mk.galaxy){if(state.mode!=='galaxy')continue;e.stopImmediatePropagation();abyssMenu();return}
    if(state.mode!=='system')continue;e.stopImmediatePropagation();
    const far=Math.hypot(mk.wx-state.x,mk.wy-state.y)>(mk.kind==='train'?900:700);
    if(mk.kind==='arena'){if(far){toast('🕳️ La Fossa di Vetro · avvicinati per attraccare');return}arenaMenu();return}
    if(mk.kind==='vhel'){if(far){toast('🌿 Navi Vhel’Nur · avvicinati per parlare');return}vhelMenu();return}
    if(mk.kind==='train'){if(far){toast('🚂 Linea Zero · avvicinati per salire');return}trainMenu();return}}},true)}catch(e){}
 window.__fossa={vhelHere,marks,arenaSystem,arenaMenu,abyssMenu,vhelMenu,trainMenu,trainNow,ride,trip,route,fight,fighters,A};
})();
