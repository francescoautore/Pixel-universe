/* ───────── v6.35 · Il Campionato dei Leviatani ─────────
   Un'arena nello spazio vero di un sistema che non c'entra con storie e missioni (LG().si): un quadrato grande come nove
   pianeti, recintato da un filo trasparente con segnalatori luminosi, e attorno decine di navi parcheggiate a pettine
   (metà pirati e baleniere) che fanno da tribuna. Dentro si sfidano i leviatani degli NPC veri (i rivali della galassia viva e
   le dinastie) e, se lo iscrivi, il tuo leviatano allevato (state.levPet).
   Motore: ogni specie ha statistiche, un attacco speciale e una difesa propri con animazioni e suoni (KIT/ABIL); stati
   (stordito, congelato nel tempo, radicato, rallentato, confuso, invisibile, corazza, immunità, riflesso, esche, rigenerazione,
   veleno/fuoco, marchio, guscio, riavvolgimento, previsione, risonanza); il filo dà la scossa; KO = si ritira (non muore).
   Stagioni a eliminazione diretta di 8 leviatani (quarti, semifinali, finale). Fuori dal sistema gli incontri si disputano da soli
   (uno al giorno); nel sistema li guardi dal vivo. Se combatte il tuo: ⚡ speciale, 🛡️ difesa, 🔥 furia. API window.__champ. */
(function(){
 'use strict';
 const TAU=Math.PI*2,hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const clamp=(v,a,b)=>v<a?a:v>b?b:v,day=()=>state.day||0,pick=a=>a[Math.floor(Math.random()*a.length)],R=Math.random;
 const esc2=s=>String(s).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
 const LD=()=>window.__levDraw,fmt=n=>Math.round(n).toLocaleString('it-IT');
 const sysName=si=>(systems[si]&&systems[si].name)||'?';

 /* ═════ cinque leghe di livello crescente (v6.36) ═════ */
 const TIERS=[
  {name:'Coppa delle Lune',fee:1500,cr:15000,age:1,bonus:0},
  {name:'Trofeo del Filo',fee:3000,cr:40000,ship:'Sloop pirata',age:1.6,bonus:.15},
  {name:'Corona delle Maree',fee:6000,cr:90000,ship:'Galeone pirata',age:2.4,bonus:.3},
  {name:'Gran Premio dell’Abisso',fee:12000,cr:200000,ship:'Nave-fattoria baleniera',planet:1,age:3.4,bonus:.5},
  {name:'Campionato Supremo dei Leviatani',fee:25000,cr:500000,ship:'Corazzata Fortilizio',planet:2,age:5,bonus:.75}];
 const NL=TIERS.length;let LI=0;
 const LGS=()=>{const A=state.champs??=[];if(state.champ&&!A[0]){A[0]=state.champ;delete state.champ}for(let i=0;i<NL;i++)A[i]??={};return A};
 const LG=(i=LI)=>LGS()[i];
 const unlocked=i=>i===0||(LG(i-1).playerWins||0)>0;
 /* ═════ dove: sistemi fuori dalle storie, sparsi per la galassia ═════ */
 function champSystem(i=LI){const C=LG(i);if(C.si!=null&&systems[C.si])return C.si;
  const ban=new Set([state.home,0,typeof solarSystemId!=='undefined'?solarSystemId:-1,typeof charterSystemId!=='undefined'?charterSystemId:-1]);
  try{ban.add(window.__fossa.arenaSystem())}catch(e){}try{for(const k of Object.keys(state.mystery||{}))ban.add(+k)}catch(e){}
  try{for(const r of window.__fossa.route())ban.add(r)}catch(e){}
  const used=new Set(LGS().map(l=>l.si).filter(x=>x!=null));const home=systems[0],cand=systems.map((s,i)=>i).filter(i=>{const s=systems[i];if(!s||!s.planets||s.planets.length<4||ban.has(i))return false;try{if(galaxyOfSystem(i)>=0)return false}catch(e){}const d=Math.hypot(s.x-home.x,s.y-home.y);return d>2500&&!used.has(i)});
  // settori angolari attorno al centro della galassia: ogni lega in un settore diverso
  const cx=cand.reduce((a,j)=>a+systems[j].x,0)/(cand.length||1),cy=cand.reduce((a,j)=>a+systems[j].y,0)/(cand.length||1),sec=j=>Math.floor(((Math.atan2(systems[j].y-cy,systems[j].x-cx)+Math.PI)/(Math.PI*2))*NL)%NL;
  const mine=cand.filter(j=>sec(j)===i),pool=mine.length?mine:cand;
  C.si=pool.length?pool[hs(5150+i*977)%pool.length]:hs(5150+i)%systems.length;return C.si}
 const geoM={};function geo(i=LI){const si=champSystem(i);if(geoM[si])return geoM[si];let R0=1400,dsum=0,n=0;
  try{for(const p of activePlanets(systems[si])){const q=planetPos(p);R0=Math.max(R0,Math.hypot(q.x,q.y)+p.size*systemPlanetScale);dsum+=p.size*systemPlanetScale*2;n++}}catch(e){}
  const S=clamp(9*(n?dsum/n:240),1800,4600),a=(hs(si*41)%628)/100,D=R0+S*.95;geoM[si]={si,S,cx:Math.cos(a)*D,cy:Math.sin(a)*D};return geoM[si]}
 // tribuna: navi a pettine attorno al quadrato
 const standM={};function standList(){const key=geo().si;if(standM[key])return standM[key];const {S}=geo(),list=[],per=18;
  for(let side=0;side<4;side++)for(let k=0;k<per;k++){const h=hs(side*97+k*13+geo().si),ci=h%civs.length,col=(civs[ci]&&civs[ci].color)||'#aaa',kind=(k+side)%2===0?(h%3?'pir':'wha'):'civ';
   const u=-1+(k+.5)*2/per,cls=['sloop','brig','galleon'][h%3],wcl=['hunter','whaler','factory'][h%3];let st='mixed';try{st=window.civStyle(ci)}catch(e){}
   list.push({side,u,kind,ci,col,cls,wcl,st,v:h%8,blink:(h%100)/100})}
  standM[key]=list;return list}
 function spriteOf(s){try{if(s.kind==='pir'&&window.__pirateSprite)return window.__pirateSprite(s.col,s.st,s.cls,s.ci+1);if(s.kind==='wha'&&window.__whalerSprite)return window.__whalerSprite(s.col,s.st,s.wcl,s.ci+1);window.__noPirateGalleon=true;const r=npcSprite(s.ci,s.col,'standard',s.v);window.__noPirateGalleon=false;return r}catch(e){window.__noPirateGalleon=false;return null}}

 /* ═════ chi combatte ═════ */
 const SPECIES=['balena','serpe','manta','cingimondo','corona','medusa','spazzino','cantore','geode','pellegrino','tessitrice','eco','cartografo','orologiaio','matrioska'];
 const NAMES=['Fauce di Velluto','Marea Nera','Ultimo Inverno','Mastica-Lune','Nonna Grandine','Re dei Relitti','Cicatrice','Sette Silenzi','Bocca d’Ambra','Lenta Rovina','Figlia del Vuoto','Duecuori','Campana Sorda','Spina Lunga','Ruggine Dolce','Ombra Gentile'];
 function stable(owner,h){const C=LG(),St=C.stable??={};h=hs(h+LI*7919);if(!St[owner])St[owner]={k:SPECIES[h%SPECIES.length],name:NAMES[(h>>>4)%NAMES.length],age:300+h%2600};return St[owner]}
 function owners(){const out=[];try{for(const r of (window.__live&&window.__live.rivals())||[])out.push({name:r.name,org:r.org,kind:'rival'})}catch(e){}
  try{const P=window.dynastyPeople()||[];for(let i=0;out.length<14&&i<P.length;i++)out.push({name:P[i].name,org:P[i].org||P[i].house,kind:'dyn'})}catch(e){}
  out.push({name:'Madama Sale',org:'La Fossa di Vetro',kind:'npc'},{name:'Anziano Tharr',org:'Vhel’Nur',kind:'npc'},{name:'Capitan Ghigno',org:GANGS0[0],kind:'npc'});return out}
 const GANGS0=['La Banda del Sogghigno'];
 function newSeason(){const C=LG(),O=owners(),seed=(C.season||0)*131+day();const pool=O.slice().sort((a,b)=>hs(seed+a.name.length*7+a.name.charCodeAt(0))-hs(seed+b.name.length*7+b.name.charCodeAt(0)));
  const E=[];if(C.pending&&state.levPet){const p=state.levPet;E.push({owner:'Tu',org:'la tua flotta',player:1,k:p.k,name:p.name,age:Math.max(1,day()-p.born)});C.pending=false}
  for(const o of pool){if(E.length>=8)break;const st=stable(o.name,hs(o.name.length*991+o.name.charCodeAt(1)));E.push({owner:o.name,org:o.org,k:st.k,name:st.name,age:Math.round(st.age*TIERS[LI].age)+day()})}
  while(E.length<8){const h=hs(E.length*77+seed);E.push({owner:'Allevatore '+(E.length+1),org:'indipendente',k:SPECIES[h%SPECIES.length],name:NAMES[h%NAMES.length],age:400+h%1500})}
  E.forEach((e,i)=>{e.id=i;e.w=0;e.l=0});const order=E.map((e,i)=>i).sort((a,b)=>hs(seed+a*17)-hs(seed+b*17));
  C.season=(C.season||0)+1;C.entrants=E;C.rounds=[[[order[0],order[1]],[order[2],order[3]],[order[4],order[5]],[order[6],order[7]]]];C.res=[[]];C.done=false;C.lastSim=day();
  try{log('🏟️ Inizia la stagione '+C.season+' del Campionato dei Leviatani a '+sysName(champSystem()))}catch(e){}}
 function current(){const C=LG();if(!C.rounds||C.done)return null;const r=C.rounds.length-1,res=C.res[r],m=C.rounds[r][res.length];return m?{r,i:res.length,a:C.entrants[m[0]],b:C.entrants[m[1]]}:null}
 function record(winId){const C=LG(),r=C.rounds.length-1,m=C.rounds[r][C.res[r].length];if(!m)return;C.res[r].push(winId);const lose=m[0]===winId?m[1]:m[0];C.entrants[winId].w++;C.entrants[lose].l++;if(C.entrants[winId].player)C.careerWins=(C.careerWins||0)+1;try{const W0=C.entrants[winId],L0=C.entrants[lose];if(W0.player&&window.__levTrophy)window.__levTrophy({k:L0.k,name:L0.name,owner:L0.owner,how:TIERS[LI].name})}catch(x){}
  if(C.res[r].length===C.rounds[r].length){if(C.res[r].length===1){C.done=true;C.champion=winId;C.next=day()+3;const e=C.entrants[winId];(C.roll??=[]).unshift({s:C.season,name:e.name,owner:e.owner,k:e.k});C.roll.length=Math.min(12,C.roll.length);
    try{toast('🏆 '+e.name+' di '+e.owner+' vince il Campionato dei Leviatani')}catch(x){}try{log('🏆 Stagione '+C.season+': vince '+e.name+' ('+e.owner+')')}catch(x){}
    if(e.player){C.playerWins=(C.playerWins||0)+1;givePrize(LI);try{window.__live&&window.__live.deed('win','ha vinto '+TIERS[LI].name+' con '+e.name,champSystem())}catch(x){}}}
   else{const W=C.res[r],nr=[];for(let k=0;k<W.length;k+=2)nr.push([W[k],W[k+1]]);C.rounds.push(nr);C.res.push([])}}
  try{save(0,false)}catch(e){}}
 const ROUND=['Quarti di finale','Semifinale','Finale'];
 function givePrize(i){const T=TIERS[i],got=[];state.credits+=T.cr;got.push(fmt(T.cr)+' cr');
  if(T.ship){const ti=shipTypes.findIndex(s=>s.name===T.ship);if(ti>=0){try{const s=addFleetShip(ti);s.role='Scorta';got.push('la nave «'+s.name+'» ('+T.ship+')');syncCargoCapacity()}catch(e){}}}
  for(let n=0;n<(T.planet||0);n++){const si=champSystem(i);let best=null;try{for(const p of systems[si].planets){if(p.gone)continue;const key=si+':'+p.id;if(state.owned.includes(key))continue;if(!best||(p.population||0)>(best.population||0))best=p}}catch(e){}
   if(best){const key=si+':'+best.id;best.owner=-1;state.owned.push(key);state.occupations=state.occupations||{};state.occupations[key]={loyalty:75,unrest:10};got.push('il pianeta '+best.name)}}
  try{toast('🏆 '+T.name+' vinto! Premio: '+got.join(', '))}catch(e){}try{log('🏆 Premio di '+T.name+': '+got.join(', '))}catch(e){}
  if(i+1<NL&&(LG(i).playerWins||0)===1)setTimeout(()=>{try{toast('🔓 Si apre '+TIERS[i+1].name+' a '+sysName(champSystem(i+1)))}catch(e){}},2500)}

 /* ═════ kit delle specie ═════
    hp, vel (u/s), morso, gittata preferita, attacco speciale, difesa, ricariche */
 const KIT={
  balena:{hp:1.25,spd:.32,bite:1.0,pref:.3,atk:'song',def:'dive',ac:7,dc:10},
  serpe:{hp:.95,spd:.46,bite:1.1,pref:.15,atk:'coil',def:'shed',ac:8,dc:11},
  manta:{hp:.8,spd:.58,bite:.9,pref:.45,atk:'glide',def:'cloak',ac:5.5,dc:9},
  cingimondo:{hp:1.4,spd:.26,bite:1.0,pref:.3,atk:'quake',def:'curl',ac:8,dc:10,as:'serpent'},
  corona:{hp:1.0,spd:.36,bite:.9,pref:.4,atk:'flare',def:'aura',ac:7,dc:10,as:'jelly'},
  medusa:{hp:.75,spd:.4,bite:.7,pref:.35,atk:'sting',def:'split',ac:4.5,dc:9},
  spazzino:{hp:1.1,spd:.4,bite:1.2,pref:.2,atk:'scrap',def:'devour',ac:6,dc:8},
  cantore:{hp:.85,spd:.42,bite:.8,pref:.5,atk:'chorus',def:'resonance',ac:7,dc:9},
  geode:{hp:1.35,spd:.24,bite:1.15,pref:.3,atk:'shards',def:'harden',ac:6.5,dc:10},
  pellegrino:{hp:1.1,spd:.44,bite:1.0,pref:.25,atk:'stampede',def:'endure',ac:8,dc:12},
  tessitrice:{hp:.85,spd:.44,bite:.9,pref:.5,atk:'web',def:'thread',ac:6,dc:7},
  eco:{hp:.9,spd:.42,bite:.95,pref:.35,atk:'future',def:'rewind',ac:6.5,dc:12},
  cartografo:{hp:.95,spd:.4,bite:.9,pref:.45,atk:'ping',def:'predict',ac:5,dc:8},
  orologiaio:{hp:1.05,spd:.3,bite:.85,pref:.4,atk:'stop',def:'slowfield',ac:9,dc:10},
  matrioska:{hp:1.0,spd:.36,bite:1.0,pref:.3,atk:'ancestor',def:'shell',ac:9,dc:14}};
 const NICE={song:'Canto d’urto',dive:'Immersione',coil:'Stretta',shed:'Muta',glide:'Planata tagliente',cloak:'Manto d’ombra',quake:'Sisma gravitazionale',curl:'Anello chiuso',flare:'Brillamento',aura:'Corona ardente',
  sting:'Pungiglione',split:'Sciame di esche',scrap:'Raffica di rottami',devour:'Divora i rottami',chorus:'Coro che confonde',resonance:'Controcanto',shards:'Lance di cristallo',harden:'Pietrificazione',stampede:'Mandria fantasma',endure:'Passo lungo',
  web:'Rete d’orbita',thread:'Salto sul filo',future:'Colpo dal futuro',rewind:'Riavvolgimento',ping:'Sonar che marchia',predict:'Previsione',stop:'Fermo del tempo',slowfield:'Ora lenta',ancestor:'Risveglio dell’antenato',shell:'Guscio esterno'};

 /* ═════ audio ═════ */
 let AC=null;const bufs=new Map();
 function actx(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
 const vol=()=>{try{return (typeof sfxEnabled!=='function'||sfxEnabled())&&!document.hidden?(typeof audioMix==='function'?audioMix().sfx:1):0}catch(e){return 1}};
 function getBuf(k){if(bufs.has(k))return bufs.get(k);const D=window.__levCallsData||{},b64=D[k],c=actx();if(!b64||!c)return Promise.resolve(null);const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const p=new Promise(res=>{try{c.decodeAudioData(u.buffer,b=>res(b),()=>res(null))}catch(e){res(null)}});bufs.set(k,p);return p}
 async function voice(k,rate,off,dur,v){const c=actx(),g0=vol()*(v||.8);if(!c||g0<.01)return;const b=await getBuf(k);if(!b)return;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const g=c.createGain();const t=c.currentTime;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(g0,t+.05);g.gain.setValueAtTime(g0,t+Math.max(.06,dur/rate-.25));g.gain.linearRampToValueAtTime(0,t+dur/rate);s.connect(g);g.connect(c.destination);s.start(t,Math.min(off,b.duration-.1),dur)}
 function crowd(v){const c=actx(),g0=vol()*(v||.4);if(!c||g0<.01)return;const n=c.sampleRate*1.6,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(R()*2-1)*(.6+.4*Math.sin(i/1800));
  const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.6;const g=c.createGain(),t=c.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(g0,t+.35);g.gain.exponentialRampToValueAtTime(.001,t+1.6);s.connect(f);f.connect(g);g.connect(c.destination);s.start()}
 const sfx=(n,o)=>{try{window.playSfx&&window.playSfx(n,o)}catch(e){}};

 /* ═════ motore dell'incontro ═════ */
 let F=null;const SPAN=1;// coordinate locali: il quadrato va da -1 a 1
 function makeFighter(e,side){const sp0=LD().SP[e.k],K=KIT[e.k]||KIT.balena,sp=K.as?{...sp0,shape:K.as}:sp0,size=LD().sizeAt(sp0,Math.max(1,e.age)),sz=clamp((size-30)/600,0,1);
  const tb=e.player?(e.pb||0)+(e.story?0:vetBonus()):(e.tb!=null?e.tb:TIERS[LI].bonus),hp=Math.round(K.hp*(90+70*sz)*(1+tb));return {e,sp,K,k:e.k,x:side*.55,y:(R()-.5)*.3,ang:side>0?Math.PI:0,vx:0,vy:0,hp,max:hp,bite:K.bite*(7+5*sz)*(1+tb*.8),r:.075+.045*sz,cd:{atk:2+R()*2,def:3,bite:0},st:{},dots:[],hist:[],fury:0,furyUsed:0,anim:0,lunge:0,alpha:1,hitT:-9}}
 function startMatch(m,live){const G=geo();F={lg:LI,m,a:makeFighter(m.a,-1),b:makeFighter(m.b,1),t:0,phase:'intro',fx:[],proj:[],deb:[],live,slow:0,shake:0,lastT:performance.now(),said:{},player:m.a.player?'a':m.b.player?'b':null,result:null};
  F.a.foe=F.b;F.b.foe=F.a;if(live){try{setSystemCamera(G.cx,G.cy);state.zoom=clamp((Math.min(W,H)*.92)/G.S,.03,2)}catch(e){}voice(F.a.k,1,.2,2.2,.6);setTimeout(()=>F&&voice(F.b.k,1,.2,2.2,.6),900);crowd(.35);showBar();commentary('Si apre il '+ROUND[Math.min(2,m.r)].toLowerCase()+': '+m.a.name+' contro '+m.b.name+'!')}}
 // stati
 const has=(f,k)=>f.st[k]&&f.st[k].until>F.t,setSt=(f,k,dur,val)=>{f.st[k]={until:F.t+dur,val:val==null?1:val}},stV=(f,k,d)=>has(f,k)?f.st[k].val:d;
 const fx=o=>{o.t0=F.t;F.fx.push(o)};
 function say(txt){commentary(txt)}
 function dmgText(f,v,col){fx({type:'text',x:f.x,y:f.y-f.r*1.2,txt:String(Math.round(v)),col:col||'#fff',dur:1})}
 function hurt(src,dst,amount,o){o=o||{};if(F.phase!=='fight'||dst.hp<=0)return 0;
  // previsione e manto: possono evitare il colpo
  if(has(dst,'predict')&&!o.dot){delete dst.st.predict;fx({type:'ring',x:dst.x,y:dst.y,r0:dst.r,r1:dst.r*2.2,col:'#9fffe0',dur:.5});dmgText(dst,0,'#9fffe0');say(dst.e.name+' aveva previsto il colpo!');return 0}
  if(has(dst,'invis')&&!o.dot&&R()<.65){fx({type:'text',x:dst.x,y:dst.y,txt:'mancato',col:'#c49bff',dur:.8});return 0}
  if(has(dst,'decoy')&&!o.dot&&R()<.5){const d=dst.st.decoy;d.val--;fx({type:'pop',x:dst.x+(R()-.5)*.2,y:dst.y+(R()-.5)*.2,col:dst.sp.glow,dur:.6});if(d.val<=0)delete dst.st.decoy;return 0}
  if(o.bite&&has(dst,'curl')){fx({type:'spark',x:dst.x,y:dst.y,col:'#9cff9a',dur:.4});hurt(dst,src,amount*.3,{reflect:1});return 0}
  let v=amount*(src&&src.fury>F.t?1.4:1)*(src&&has(src,'mark')&&dst===src.foe?1:1);
  if(has(dst,'mark')&&!o.dot){v*=1.5;dst.st.mark.val--;if(dst.st.mark.val<=0)delete dst.st.mark}
  v*=1-stV(dst,'armor',0);if(has(dst,'dive'))v*=.3;
  if(dst.shell>0&&!o.dot){const a=Math.min(dst.shell,v);dst.shell-=a;v-=a;if(dst.shell<=0){fx({type:'shatter',x:dst.x,y:dst.y,col:dst.sp.glow,dur:.9});say('Il guscio esterno di '+dst.e.name+' si spacca!')}}
  if(has(dst,'aura')&&o.bite&&src){hurt(dst,src,6,{dot:1});fx({type:'flame',x:src.x,y:src.y,dur:.5})}
  if(has(dst,'reflect')&&src&&!o.reflect&&!o.dot)hurt(dst,src,v*dst.st.reflect.val,{reflect:1});
  if(has(dst,'sleep')&&!o.dot)delete dst.st.sleep;
  dst.hp=Math.max(0,dst.hp-v);dst.hitT=F.t;if(!o.dot){dmgText(dst,v,o.col||(o.bite?'#ffffff':'#ffd36b'));F.shake=Math.max(F.shake,Math.min(1,v/25));if(src)src.dealt=(src.dealt||0)+v}
  if(dst.hp<=0)ko(dst);return v}
 function ko(f){if(F.phase!=='fight')return;F.phase='ko';F.koT=F.t;F.slow=1.6;const w=f.foe;F.result=w;crowd(.9);sfx('boomBig');voice(w.k,.85,.4,3,.9);voice(f.k,.6,1,1.6,.5);
  say(pick([f.e.name+' cede e si ritira! Vince '+w.e.name+'!','Fine! '+w.e.name+' resta padrone dell’arena!','KO! '+f.e.name+' alza la coda in segno di resa.']))}
 // le abilità
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const ABIL={
  song(f,o){fx({type:'cone',x:f.x,y:f.y,a:angTo(f,o),w:.55,len:.9,col:f.sp.glow,dur:.8});voice(f.k,1.25,.6,1.3,.9);if(near(f,o)<.95&&Math.abs(Math.atan2(Math.sin(angTo(f,o)-f.ang),Math.cos(angTo(f,o)-f.ang)))<1.2){hurt(f,o,f.bite*1.3);setSt(o,'stun',1.4)}say(f.e.name+' apre la bocca: il canto d’urto scuote l’arena!')},
  dive(f){setSt(f,'dive',2.2);fx({type:'ripple',x:f.x,y:f.y,col:f.sp.glow,dur:2.2,follow:f});voice(f.k,.7,2,1.6,.5)},
  coil(f,o){if(near(f,o)>f.r+o.r+.18){f.dash=.45;return false}setSt(o,'root',3);setSt(f,'root',3);o.dots.push({dps:f.bite*.9,until:F.t+3,col:'#ffb36b'});fx({type:'coil',follow:o,col:f.sp.glow,dur:3});voice(f.k,1.1,.4,1.2,.8);say(f.e.name+' si avvolge attorno a '+o.e.name+' e stringe!')},
  shed(f){f.hp=Math.min(f.max,f.hp+f.max*.18);for(const k of ['root','slow','stun','sleep','confuse'])delete f.st[k];f.dots=[];fx({type:'skin',x:f.x,y:f.y,a:f.ang,sp:f.sp,size:f.r,dur:2.5});say(f.e.name+' cambia pelle e si libera.')},
  glide(f,o){f.dash=.6;f.glide=F.t+.6;f.glideHit=0;fx({type:'trail',follow:f,col:f.sp.glow,dur:.8});voice(f.k,1.4,.3,.8,.7)},
  cloak(f){setSt(f,'invis',3);fx({type:'smoke',x:f.x,y:f.y,col:'#2c2846',dur:1.2});say('Dov’è finita '+f.e.name+'? Il manto d’ombra la nasconde!')},
  quake(f,o){for(let k=0;k<3;k++)setTimeout(()=>{if(!F||F.phase!=='fight')return;fx({type:'ring',x:f.x,y:f.y,r0:f.r,r1:1.1,col:f.sp.glow,dur:.9,thick:1});if(near(f,o)<1.0){hurt(f,o,f.bite*.55);setSt(o,'slow',1.5,.5)}F.shake=1},k*420);voice(f.k,.7,.2,1.8,1)},
  curl(f){setSt(f,'curl',2.4);fx({type:'shield',follow:f,col:'#9cff9a',dur:2.4})},
  flare(f,o){fx({type:'burst',x:f.x,y:f.y,r1:.7,col:'#ffd36b',dur:.7});if(near(f,o)<.75){hurt(f,o,f.bite*1.1);o.dots.push({dps:4,until:F.t+4,col:'#ff8a3a'})}voice(f.k,1.3,.5,1,.9);sfx('boomSmall')},
  aura(f){setSt(f,'aura',4);fx({type:'auraFx',follow:f,col:'#ff9a3a',dur:4})},
  sting(f,o){if(near(f,o)>.55){f.dash=.3;return false}fx({type:'lash',from:f,to:o,col:f.sp.glow,dur:.35});hurt(f,o,f.bite*.6);o.dots.push({dps:2.5,until:F.t+6,col:'#6bf0ff'});voice(f.k,1.5,.2,.6,.6)},
  split(f){setSt(f,'decoy',4,3);fx({type:'decoys',follow:f,sp:f.sp,dur:4});say(f.e.name+' si moltiplica: quale sarà quella vera?')},
  scrap(f,o){for(let k=-2;k<=2;k++){const a=angTo(f,o)+k*.13;F.proj.push({x:f.x,y:f.y,vx:Math.cos(a)*1.3,vy:Math.sin(a)*1.3,r:.025,dmg:f.bite*.35,from:f,col:'#c9a36a',shape:'scrap',life:1.2})}sfx('gun')},
  devour(f){const n=F.deb.length;F.deb.length=0;f.hp=Math.min(f.max,f.hp+6+n*4);fx({type:'suck',follow:f,col:'#ff8a5a',dur:1});if(n)say(f.e.name+' divora '+n+' rottami e si rimette in forze.')},
  chorus(f,o){setSt(o,'confuse',2.6);fx({type:'notes',from:f,to:o,col:f.sp.glow,dur:1.2});voice(f.k,1.15,.8,1.6,.9);say('Il coro di '+f.e.name+' manda in confusione '+o.e.name+'.')},
  resonance(f,o){setSt(o,'fizzle',6);fx({type:'ring',x:f.x,y:f.y,r0:f.r,r1:f.r*3,col:'#ff7ad9',dur:.6})},
  shards(f,o){const a=angTo(f,o);for(let k=1;k<=7;k++)setTimeout(()=>{if(!F||F.phase!=='fight')return;const x=f.x+Math.cos(a)*k*.13,y=f.y+Math.sin(a)*k*.13;fx({type:'spike',x,y,a,col:f.sp.glow,dur:.9});if(Math.hypot(o.x-x,o.y-y)<o.r+.06&&!o.__sh){o.__sh=1;hurt(f,o,f.bite*1.4);setTimeout(()=>{o.__sh=0},500)}},k*70);sfx('cannon')},
  harden(f){setSt(f,'armor',3.5,.6);setSt(f,'slow',3.5,.5);fx({type:'stone',follow:f,dur:3.5})},
  stampede(f,o){f.dash=.8;f.stamp=F.t+.8;f.stampHit=0;fx({type:'herd',follow:f,sp:f.sp,dur:.9});voice(f.k,.9,.1,1.4,.9);say('Una mandria fantasma galoppa dietro a '+f.e.name+'!')},
  endure(f){setSt(f,'regen',6,4);fx({type:'glow',follow:f,col:'#a8c4ff',dur:6})},
  web(f,o){fx({type:'web',from:f,to:o,col:f.sp.glow,dur:3});setSt(o,'slow',3,.25);setSt(o,'root',1.2);hurt(f,o,f.bite*.4);say(f.e.name+' lancia una rete d’orbita su '+o.e.name+'.')},
  thread(f,o){const a=angTo(o,f),nx=clamp(f.x+Math.cos(a)*.6,-.85,.85),ny=clamp(f.y+Math.sin(a)*.6,-.85,.85);fx({type:'line',x:f.x,y:f.y,x2:nx,y2:ny,col:f.sp.glow,dur:.5});f.x=nx;f.y=ny},
  future(f,o){const px=o.x+o.vx*.9,py=o.y+o.vy*.9;fx({type:'ghostAt',x:px,y:py,a:o.ang,sp:f.sp,size:f.r,dur:.9});setTimeout(()=>{if(!F||F.phase!=='fight')return;fx({type:'burst',x:px,y:py,r1:.18,col:f.sp.glow,dur:.4});if(Math.hypot(o.x-px,o.y-py)<o.r+.14)hurt(f,o,f.bite*1.6)},900);say('Dal punto dove '+o.e.name+' sarà, arriva un colpo che non è ancora partito…')},
  rewind(f){const h=f.hist.find(q=>q.t<=F.t-2.5);if(h&&h.hp>f.hp){fx({type:'rewind',follow:f,dur:1});f.hp=h.hp;say(f.e.name+' riavvolge il tempo: le ferite spariscono!')}else return false},
  ping(f,o){fx({type:'ring',x:f.x,y:f.y,r0:f.r,r1:1.4,col:'#9fffe0',dur:1.1,thin:1});setSt(o,'mark',8,3);voice(f.k,1.2,.3,.8,.7)},
  predict(f){setSt(f,'predict',6)},
  stop(f,o){setSt(o,'freeze',1.9);fx({type:'clock',follow:o,col:'#ffe2a0',dur:1.9});voice(f.k,.8,1,1.4,.9);say('Il tempo si ferma attorno a '+o.e.name+'. Si sente solo un ticchettio.')},
  slowfield(f,o){F.field={x:f.x,y:f.y,r:.45,until:F.t+5,col:'#ffe2a0',owner:f};fx({type:'field',x:f.x,y:f.y,r:.45,col:'#ffe2a0',dur:5})},
  ancestor(f,o){F.summon={from:f,x:f.x,y:f.y,ang:f.ang,until:F.t+5,sp:f.sp,r:f.r*.6,cd:0};voice(f.k,1.3,1.5,1,.7);say('Dalla pancia di '+f.e.name+' esce un antenato, e morde!')},
  shell(f){if(f.shellUsed)return false;f.shellUsed=1;f.shell=f.max*.3;fx({type:'shield',follow:f,col:'#ff9ec7',dur:1.2})}};
 function useAtk(f,o){if(f.cd.atk>0)return;if(has(f,'fizzle')){delete f.st.fizzle;f.cd.atk=f.K.ac*.6;fx({type:'text',x:f.x,y:f.y-f.r,txt:'fallito',col:'#ff7ad9',dur:1});return}
  if(ABIL[f.K.atk](f,o)!==false){f.cd.atk=f.K.ac*(.85+R()*.3);f.anim=1;banner(f,NICE[f.K.atk])}}
 function useDef(f,o){if(f.cd.def>0)return;if(ABIL[f.K.def](f,o)!==false){f.cd.def=f.K.dc*(.85+R()*.3);banner(f,NICE[f.K.def])}}
 function banner(f,txt){fx({type:'label',follow:f,txt,col:f.sp.glow,dur:1.4})}
 // un passo di simulazione
 function step(dt){if(!F)return;F.t+=dt;const A=F.a,B=F.b;
  if(F.phase==='intro'){for(const f of [A,B]){f.x+=(Math.sign(f.x)*.55-f.x)*dt;f.ang=angTo(f,f.foe);f.swimT=(f.swimT||0)+dt*.8}if(F.t>2.2)F.phase='fight';return}
  if(F.phase==='ko'){for(const f of [A,B])f.swimT=(f.swimT||0)+dt*(f===F.result?.6:1.6);const L=F.result.foe;L.alpha=Math.max(0,L.alpha-dt*.5);const a=Math.atan2(L.y,L.x)||0;L.x+=Math.cos(a)*dt*.35;L.y+=Math.sin(a)*dt*.35;L.ang=a;F.result.ang+=dt*1.5;if(F.t-F.koT>4)endMatch();return}
  if(F.t>80&&F.phase==='fight'){const w=A.hp/A.max>=B.hp/B.max?A:B;F.phase='ko';F.koT=F.t;F.result=w;crowd(.7);say('Tempo scaduto! I giudici danno la vittoria a '+w.e.name+'.');return}
  for(const f of [A,B]){const o=f.foe;f.hist.push({t:F.t,hp:f.hp});while(f.hist.length&&f.hist[0].t<F.t-4)f.hist.shift();
   for(const k of ['atk','def','bite'])f.cd[k]-=dt*(has(f,'freeze')?0:1);
   for(const d of f.dots){if(d.until>F.t)hurt(o,f,d.dps*dt,{dot:1})}f.dots=f.dots.filter(d=>d.until>F.t);
   if(has(f,'regen'))f.hp=Math.min(f.max,f.hp+f.st.regen.val*dt);
   if(F.phase!=='fight')return;
   const frozen=has(f,'freeze')||has(f,'stun')||has(f,'sleep');
   let spd=f.K.spd*stV(f,'slow',1)*(f.fury>F.t?1.2:1);if(F.field&&F.field.until>F.t&&f!==F.field.owner&&Math.hypot(f.x-F.field.x,f.y-F.field.y)<F.field.r)spd*=.35;
   if(!frozen){
    const d=near(f,o),pref=f.K.pref+f.r+o.r;let want=angTo(f,o);
    // v6.44: verso di rotazione scelto in modo da girare verso il centro (non verso il filo), rivalutato ogni 1-2,5 s
    if(!f.orbT||F.t>f.orbT){const a0=angTo(f,o),g=s1=>Math.cos(a0+s1*Math.PI/2)*-f.x+Math.sin(a0+s1*Math.PI/2)*-f.y;f.orb=g(1)>=g(-1)?1:-1;f.orbT=F.t+1+R()*1.5}
    if(has(o,'invis')&&R()<.4)want+=(R()-.5)*2;
    const conf=has(f,'confuse');
    if(conf)want+=Math.sin(F.t*7+f.r*99)*2.2;
    // si studiano girandosi attorno, poi uno scatta: carica dritta sull'avversario (al centro dell'arena, non contro il filo)
    if(f.chT==null)f.chT=F.t+1.5+R()*2.5;
    const charging=f.charge>F.t;
    if(!charging&&F.t>f.chT&&d<1.1&&!conf){f.chT=F.t+(f.K.pref>.3?4.5:2.6)+R()*2.5;if(Math.max(Math.abs(o.x),Math.abs(o.y))<.85||R()<.3){f.charge=F.t+.7;f.dash=Math.max(f.dash||0,.32);f.anim=Math.max(f.anim,.6)}}
    if(f.charge>F.t){}
    else if(d<pref*.8&&f.K.pref>.3)want+=Math.PI*.6*f.orb;
    else if(d<pref*1.4)want+=f.orb*.9;// gira attorno
    // il filo fa paura: avvicinandosi al bordo la rotta piega verso il centro; in mezzo all'arena un richiamo leggero
    const rr=Math.max(Math.abs(f.x),Math.abs(f.y)),edge=clamp((rr-.58)/.3,0,1),c0=Math.atan2(-f.y,-f.x),dc=Math.atan2(Math.sin(c0-want),Math.cos(c0-want));
    if(!conf){if(edge>0)want+=dc*Math.min(1,edge*(f.wireT&&F.t-f.wireT<4?1.3:1));else{const cd=Math.hypot(f.x,f.y);if(cd>.25)want+=dc*.2*cd}}
    const da=Math.atan2(Math.sin(want-f.ang),Math.cos(want-f.ang));f.ang+=clamp(da,-3*dt,3*dt);
    f.bank=(f.bank||0)+(clamp(da,-1.2,1.2)-(f.bank||0))*Math.min(1,dt*5);
    // velocità con inerzia: frena in curva e se punta verso il filo, accelera in rettilineo
    const out=Math.max(0,(Math.cos(f.ang)*f.x+Math.sin(f.ang)*f.y)/(Math.hypot(f.x,f.y)||1));
    let v=spd*(1-.45*Math.min(1,Math.abs(da)/Math.PI))*(1-.7*edge*out);if(f.dash>0){v=spd*3.2;f.dash-=dt}
    f.cur=f.cur==null?v:f.cur+(v-f.cur)*Math.min(1,dt*(f.dash>0?12:2.6));
    if(!has(f,'root')){f.vx=Math.cos(f.ang)*f.cur;f.vy=Math.sin(f.ang)*f.cur;f.x+=f.vx*dt;f.y+=f.vy*dt}else{f.vx=f.vy=0;f.cur*=.9}
    // il filo dà la scossa: rimbalzo verso il centro, sussulto e un attimo di stordimento
    if(Math.abs(f.x)>.95||Math.abs(f.y)>.95){f.x=clamp(f.x,-.95,.95);f.y=clamp(f.y,-.95,.95);f.ang=Math.atan2(-f.y,-f.x)+(R()-.5)*.8;f.cur*=.35;f.dash=0;f.shockT=F.t;if(!f.wireT||F.t-f.wireT>1){f.wireT=F.t;hurt(null,f,f.max*.03,{col:'#8cf'});fx({type:'zap',x:f.x,y:f.y,dur:.5});sfx('ion');if(R()<.4)say(f.e.name+' tocca il filo e si prende la scossa!')}}
    // morso
    if(d<f.r+o.r+.05&&f.cd.bite<=0){f.cd.bite=1.1+R()*.5;f.lunge=1;const v2=hurt(f,o,f.bite*(.85+R()*.3),{bite:1});if(v2>0){sfx('hit');const ka=angTo(f,o);o.x+=Math.cos(ka)*.06;o.y+=Math.sin(ka)*.06;for(let k=0;k<3;k++)F.deb.push({x:o.x,y:o.y,vx:(R()-.5)*.4,vy:(R()-.5)*.4,t:F.t});if(F.deb.length>30)F.deb.splice(0,F.deb.length-30);if(v2>14&&R()<.5)say(pick(['Che morso!','Morso al fianco!','Questo si sentirà fino in tribuna!',f.e.name+' affonda i denti!']))}}
    // planata e mandria: colpiscono passando
    if(f.glide>F.t&&!f.glideHit&&d<f.r+o.r+.08){f.glideHit=1;hurt(f,o,f.bite*1.5);o.dots.push({dps:2,until:F.t+3,col:'#c49bff'})}
    if(f.stamp>F.t&&!f.stampHit&&d<f.r+o.r+.1){f.stampHit=1;hurt(f,o,f.bite*2);setSt(o,'stun',.9);F.shake=1}
    // decisioni (se è il tuo, le scelte speciali le puoi forzare tu)
    const ai=F.player!==(f===A?'a':'b');
    if(ai||R()<.002){if(d<f.K.pref+1&&R()<dt*1.8)useAtk(f,o);
     const recent=f.hist.length?(f.hist[0].hp-f.hp)/f.max:0;if((f.hp<f.max*.7&&recent>.1)||(o.anim>.5&&R()<.3))useDef(f,o)}
   }
   f.lunge=Math.max(0,f.lunge-dt*3);f.anim=Math.max(0,f.anim-dt*1.5);
   f.swimT=(f.swimT||0)+dt*(.55+1.6*Math.min(2.5,Math.hypot(f.vx||0,f.vy||0)/Math.max(.1,f.K.spd)));
   const tr=f.trail??=[];if(!tr.length||F.t-tr[tr.length-1].t>.04)tr.push({x:f.x,y:f.y,t:F.t,v:Math.hypot(f.vx||0,f.vy||0)});while(tr.length&&tr[0].t<F.t-1.6)tr.shift();}
  // antenato evocato
  const S2=F.summon;if(S2&&S2.until>F.t){const o=S2.from.foe;const a=angTo(S2,o);S2.ang=a;S2.x+=Math.cos(a)*.7*dt;S2.y+=Math.sin(a)*.7*dt;S2.cd-=dt;if(near(S2,o)<S2.r+o.r&&S2.cd<=0){S2.cd=.8;hurt(S2.from,o,S2.from.bite*.6,{bite:1});sfx('hit')}}
  // proiettili e rottami
  for(const p of F.proj){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;const o=p.from.foe;if(Math.hypot(p.x-o.x,p.y-o.y)<o.r+p.r){p.life=0;hurt(p.from,o,p.dmg);F.deb.push({x:p.x,y:p.y,vx:p.vx*.1,vy:p.vy*.1,t:F.t})}}F.proj=F.proj.filter(p=>p.life>0&&Math.abs(p.x)<1&&Math.abs(p.y)<1);
  for(const d of F.deb){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=.98;d.vy*=.98}
  F.fx=F.fx.filter(e=>F.t-e.t0<e.dur);F.shake=Math.max(0,F.shake-dt*2)}
 function endMatch(){const w=F.result;const id=w.e.id;if(F.story){const cb=F.story;LI=F.lg;F=null;hideBar();try{cb(!!w.e.player)}catch(x){}return}const live=F.live,pl=F.player;LI=F.lg;F=null;hideBar();record(id);
  if(live){const e=LG().entrants[id];if(e.player)toast('🏆 '+e.name+' vince l’incontro!');else if(pl)toast('🐋 Il tuo leviatano si è ritirato. Tornerà più forte.');
   setTimeout(()=>{try{champMenu()}catch(x){}},1500)}}
 function quickSim(m){const a=makeFighter(m.a,-1),b=makeFighter(m.b,1),sa=a.max*a.bite*(.8+R()*.5),sb=b.max*b.bite*(.8+R()*.5);return sa>=sb?m.a:m.b}

 /* ═════ disegno ═════ */
 let commentT=0,commentTxt='';function commentary(t){commentTxt=t;commentT=performance.now()}
 function W2S(x,y){const cam=systemCameraCenter(),z=state.zoom;return {x:(x-cam.x)*z+W/2,y:(y-cam.y)*z+H/2}}
 function L2S(u,v){const G=geo();return W2S(G.cx+u*G.S/2,G.cy+v*G.S/2)}
 const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'};
 function drawArena(c,t){const G=geo(),z=state.zoom,c0=L2S(-1,-1),c1=L2S(1,1),side=c1.x-c0.x;if(c1.x<-side*.3||c0.x>W+side*.3||c1.y<-side*.3||c0.y>H+side*.3)return false;
  // il campo: velo scuro e griglia leggera
  c.fillStyle='rgba(8,14,28,.35)';c.fillRect(c0.x,c0.y,side,side);c.strokeStyle='rgba(120,170,255,.05)';c.lineWidth=1;for(let k=1;k<8;k++){const x=c0.x+side*k/8,y=c0.y+side*k/8;c.beginPath();c.moveTo(x,c0.y);c.lineTo(x,c1.y);c.moveTo(c0.x,y);c.lineTo(c1.x,y);c.stroke()}
  // tribuna di navi a pettine
  const L=standList(),gap=side*.07,len=side/18*.85;
  for(const s of L){const spr=spriteOf(s);let x,y,a;if(s.side===0){x=c0.x+(s.u+1)/2*side;y=c0.y-gap;a=Math.PI/2}else if(s.side===1){x=c1.x+gap;y=c0.y+(s.u+1)/2*side;a=Math.PI}else if(s.side===2){x=c0.x+(s.u+1)/2*side;y=c1.y+gap;a=-Math.PI/2}else{x=c0.x-gap;y=c0.y+(s.u+1)/2*side;a=0}
   if(x<-60||y<-60||x>W+60||y>H+60)continue;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);if(spr&&len>4)c.drawImage(spr,-len*.43,-len*.5,len*.86,len);else{c.fillStyle=s.col;c.fillRect(-len*.2,-len*.4,len*.4,len*.8)}
   if(len>10){const fl=(F&&F.shake>.4)||((t*1.3+s.blink)%3<.12);if(fl){c.fillStyle='rgba(255,240,180,.8)';c.beginPath();c.arc(0,-len*.5,Math.max(1.5,len*.05),0,TAU);c.fill()}}c.restore()}
  // filo trasparente con segnalatori
  c.strokeStyle='rgba(170,220,255,.22)';c.lineWidth=Math.max(1,side*.002);c.strokeRect(c0.x,c0.y,side,side);c.strokeStyle='rgba(170,220,255,.07)';c.lineWidth=Math.max(3,side*.01);c.strokeRect(c0.x,c0.y,side,side);
  const N=48,flash=F&&F.shake>.5;for(let k=0;k<N;k++){const u=k/N*4,sd=Math.floor(u),f=u-sd;let x,y;if(sd===0){x=c0.x+f*side;y=c0.y}else if(sd===1){x=c1.x;y=c0.y+f*side}else if(sd===2){x=c1.x-f*side;y=c1.y}else{x=c0.x;y=c1.y-f*side}
   const on=((k-t*10)%N+N)%N<6||flash;c.fillStyle=on?(F?'rgba(255,90,70,.95)':'rgba(120,255,200,.95)'):'rgba(120,200,255,.35)';c.beginPath();c.arc(x,y,Math.max(1.5,side*.004)*(on?1.6:1),0,TAU);c.fill();if(on){c.fillStyle='rgba(255,140,110,.18)';c.beginPath();c.arc(x,y,Math.max(4,side*.012),0,TAU);c.fill()}}
  c.font='bold '+Math.round(clamp(side*.03,10,18))+'px system-ui,sans-serif';c.textAlign='center';c.fillStyle='rgba(255,226,168,.95)';c.fillText('🏟️ '+TIERS[LI].name,(c0.x+c1.x)/2,c0.y-gap-len*.7-6);
  marks.push({x0:c0.x,y0:c0.y,x1:c1.x,y1:c1.y,lg:LI});return true}
 function drawFight(c,t){const G=geo(),z=state.zoom,ppu=G.S/2*z,sh=F.shake*ppu*.02;c.save();c.translate((R()-.5)*sh,(R()-.5)*sh);
  const P=(u,v)=>L2S(u,v);
  if(F.field&&F.field.until>F.t){const p=P(F.field.x,F.field.y);c.strokeStyle=rgba('#ffe2a0',.35);c.setLineDash([4,6]);c.beginPath();c.arc(p.x,p.y,F.field.r*ppu,0,TAU);c.stroke();c.setLineDash([])}
  for(const d of F.deb){const p=P(d.x,d.y);c.fillStyle='rgba(180,160,130,.7)';c.fillRect(p.x,p.y,Math.max(1,ppu*.01),Math.max(1,ppu*.006))}
  // v6.44: scia luminosa dietro chi nuota (più lunga e viva quando va veloce)
  c.save();c.globalCompositeOperation='lighter';for(const f of [F.a,F.b]){const tr=f.trail||[];for(let i=0;i<tr.length;i++){const q=tr[i],k=1-(F.t-q.t)/1.6;if(k<=0||Math.hypot(q.x-f.x,q.y-f.y)<f.r*3.6)continue;const p=P(q.x,q.y),rr=Math.max(1,f.r*ppu*(.18+.35*k)*Math.min(1.6,.4+q.v/Math.max(.1,f.K.spd)));
   c.fillStyle=rgba(f.sp.glow,.10*k*f.alpha);c.beginPath();c.arc(p.x+Math.sin(q.t*13+i)*rr*.3,p.y+Math.cos(q.t*11+i)*rr*.3,rr,0,TAU);c.fill()}}c.restore();
  for(const f of [F.a,F.b]){const p=P(f.x,f.y),s=f.r*ppu*1.35,tt=has(f,'freeze')?f.frozenT||(f.frozenT=t):(f.frozenT=0,f.swimT||t);let al=f.alpha*(has(f,'invis')?(F.player&&F[F.player]===f?.45:.15):1)*(has(f,'dive')?.55:1);
   if(has(f,'decoy'))for(let k=0;k<f.st.decoy.val;k++){const a=t*1.3+k*TAU/3,q=P(f.x+Math.cos(a)*.16,f.y+Math.sin(a)*.16);LD().drawBeast(c,q.x,q.y,f.ang,s,f.sp,t+k,false,al*.55,1)}
   const flash=F.t-f.hitT<.12,shk=f.shockT!=null&&F.t-f.shockT<.6?1-(F.t-f.shockT)/.6:0,jx=shk?(R()-.5)*s*.25*shk:0,jy=shk?(R()-.5)*s*.25*shk:0;
   const bx=p.x+Math.cos(f.ang)*f.lunge*s*.4+jx,by=p.y+Math.sin(f.ang)*f.lunge*s*.4+jy,bank=clamp(f.bank||0,-1.2,1.2);
   // inclinazione in curva: il corpo si schiaccia sul lato interno, come un animale che vira
   c.save();c.translate(bx,by);c.rotate(f.ang);c.scale(1+.04*Math.sin((f.swimT||t)*2.2),1-.22*Math.abs(bank));c.translate(0,bank*s*.08);c.rotate(-f.ang);c.translate(-bx,-by);
   LD().drawBeast(c,bx,by,f.ang+bank*.18,s,f.sp,tt,f.fury>F.t||flash||shk>.5,al,1+f.anim*.8+(flash?1:0)+shk*1.5+.12*Math.sin(t*2+f.r*50));c.restore();
   // morso: fauci che si chiudono davanti al muso
   if(f.lunge>.15){const mx=bx+Math.cos(f.ang)*s*.35,my=by+Math.sin(f.ang)*s*.35,op=f.lunge*.9;c.strokeStyle=rgba('#ffffff',.75*f.lunge);c.lineWidth=Math.max(1,s*.06);for(const sd of [1,-1]){c.beginPath();c.arc(mx,my,s*.32,f.ang+sd*(op+.15)-.5,f.ang+sd*(op+.15)+.5);c.stroke()}}
   // scossa del filo: archi elettrici sul corpo
   if(shk){c.strokeStyle=rgba('#bfe8ff',.9*shk);c.lineWidth=Math.max(1,s*.04);for(let k=0;k<4;k++){let x0=bx+(R()-.5)*s*1.2,y0=by+(R()-.5)*s*1.2;c.beginPath();c.moveTo(x0,y0);for(let j=0;j<4;j++){x0+=(R()-.5)*s*.6;y0+=(R()-.5)*s*.6;c.lineTo(x0,y0)}c.stroke()}}
   if(has(f,'stun')||has(f,'sleep')){for(let k=0;k<3;k++){const a=t*4+k*2.1;c.fillStyle='#ffe066';c.font=Math.max(8,s*.35)+'px sans-serif';c.fillText(has(f,'sleep')?'z':'✦',p.x+Math.cos(a)*s*.7,p.y-s*.9+Math.sin(a)*s*.2)}}
   if(has(f,'confuse')){c.fillStyle='#ff7ad9';c.font=Math.max(8,s*.4)+'px sans-serif';c.fillText('?',p.x+Math.sin(t*5)*s*.4,p.y-s*1.1)}
   if(f.dots.length){c.fillStyle=rgba(f.dots[0].col,.6);for(let k=0;k<3;k++)c.fillRect(p.x+(R()-.5)*s,p.y+(R()-.5)*s,2,2)}
   if(f.shell>0){c.strokeStyle=rgba('#ff9ec7',.6);c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,s*1.3,0,TAU);c.stroke()}}
  if(F.summon&&F.summon.until>F.t){const S2=F.summon,p=P(S2.x,S2.y);LD().drawBeast(c,p.x,p.y,S2.ang,S2.r*ppu*1.35,S2.sp,t,true,.75,1.6)}
  for(const p0 of F.proj){const p=P(p0.x,p0.y);c.fillStyle=p0.col;c.save();c.translate(p.x,p.y);c.rotate(t*9);c.fillRect(-ppu*.012,-ppu*.008,ppu*.024,ppu*.016);c.restore()}
  for(const e of F.fx)drawFx(c,e,P,ppu,t);
  c.restore()}
 function drawFx(c,e,P,ppu,t){const k=(F.t-e.t0)/e.dur,a=1-k,fo=e.follow,pos=fo?P(fo.x,fo.y):P(e.x||0,e.y||0);c.save();
  switch(e.type){
   case 'ring':c.strokeStyle=rgba(e.col,a*.8);c.lineWidth=(e.thick?6:e.thin?1:3)*(1-k*.5);c.beginPath();c.arc(pos.x,pos.y,(e.r0+(e.r1-e.r0)*k)*ppu,0,TAU);c.stroke();break;
   case 'cone':{c.fillStyle=rgba(e.col,a*.35);c.beginPath();c.moveTo(pos.x,pos.y);c.arc(pos.x,pos.y,e.len*ppu*Math.min(1,k*2),e.a-e.w,e.a+e.w);c.closePath();c.fill();for(let r=1;r<=3;r++){c.strokeStyle=rgba(e.col,a*.6);c.lineWidth=2;c.beginPath();c.arc(pos.x,pos.y,e.len*ppu*((k*2+r/3)%1),e.a-e.w,e.a+e.w);c.stroke()}break}
   case 'burst':{const g=c.createRadialGradient(pos.x,pos.y,0,pos.x,pos.y,e.r1*ppu*k+1);g.addColorStop(0,rgba('#ffffff',a));g.addColorStop(.4,rgba(e.col,a*.8));g.addColorStop(1,rgba(e.col,0));c.fillStyle=g;c.beginPath();c.arc(pos.x,pos.y,e.r1*ppu*k+1,0,TAU);c.fill();break}
   case 'coil':{const r=fo.r*ppu;c.strokeStyle=rgba(e.col,.8*a+.2);c.lineWidth=Math.max(2,r*.18);c.beginPath();for(let i=0;i<=60;i++){const th=i/60*TAU*3+t*2,rr=r*(1.05+.15*Math.sin(i/6));const x=pos.x+Math.cos(th)*rr,y=pos.y+Math.sin(th)*rr*.8+(i/60-.5)*r*.6;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();break}
   case 'trail':case 'herd':{const f=fo;for(let i=1;i<=5;i++){const q=P(f.x-Math.cos(f.ang)*i*.07,f.y-Math.sin(f.ang)*i*.07);if(e.type==='herd')LD().drawBeast(c,q.x,q.y,f.ang,f.r*ppu*.85,e.sp,t+i,false,.25*a,1);else{c.fillStyle=rgba(e.col,.35*a*(1-i/6));c.beginPath();c.arc(q.x,q.y,f.r*ppu*(1-i/7),0,TAU);c.fill()}}break}
   case 'smoke':for(let i=0;i<14;i++){const an=i*2.4,r=(.05+k*.25)*ppu;c.fillStyle=rgba(e.col,.5*a);c.beginPath();c.arc(pos.x+Math.cos(an)*r,pos.y+Math.sin(an)*r,ppu*.05,0,TAU);c.fill()}break;
   case 'shield':case 'auraFx':case 'glow':case 'stone':case 'ripple':{const r=fo.r*ppu*1.3;c.strokeStyle=rgba(e.type==='stone'?'#9aa6b4':e.col,(e.type==='auraFx'?.5+.3*Math.sin(t*12):.45)*Math.min(1,a*3));c.lineWidth=e.type==='stone'?5:e.type==='auraFx'?4:2;c.beginPath();c.arc(pos.x,pos.y,r*(e.type==='ripple'?1+.2*Math.sin(t*6):1),0,TAU);c.stroke();
    if(e.type==='auraFx')for(let i=0;i<8;i++){const an=t*3+i*.785;c.fillStyle=rgba('#ffcf6b',.6);c.beginPath();c.arc(pos.x+Math.cos(an)*r,pos.y+Math.sin(an)*r,3,0,TAU);c.fill()}break}
   case 'flame':for(let i=0;i<8;i++){c.fillStyle=rgba(i%2?'#ffcf6b':'#ff5a2a',.7*a);c.beginPath();c.arc(pos.x+(R()-.5)*ppu*.08,pos.y-k*ppu*.1+(R()-.5)*ppu*.05,ppu*.015,0,TAU);c.fill()}break;
   case 'lash':case 'notes':case 'web':case 'line':{const p1=e.from?P(e.from.x,e.from.y):P(e.x,e.y),p2=e.to?P(e.to.x,e.to.y):P(e.x2,e.y2);c.strokeStyle=rgba(e.col,.8*a);c.lineWidth=e.type==='web'?1:2;
    if(e.type==='web'){for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(p1.x,p1.y);c.quadraticCurveTo((p1.x+p2.x)/2+i*8,(p1.y+p2.y)/2-i*8,p2.x+i*5,p2.y+(i%2)*5);c.stroke()}for(let r=1;r<=3;r++){c.beginPath();c.arc(p2.x,p2.y,r*ppu*.04,0,TAU);c.stroke()}}
    else if(e.type==='notes'){for(let i=0;i<5;i++){const u=(k*1.5+i/5)%1,x=p1.x+(p2.x-p1.x)*u,y=p1.y+(p2.y-p1.y)*u+Math.sin(u*12)*8;c.fillStyle=rgba(e.col,a);c.font='14px serif';c.fillText(i%2?'♪':'♫',x,y)}}
    else{c.beginPath();c.moveTo(p1.x,p1.y);c.quadraticCurveTo((p1.x+p2.x)/2+Math.sin(t*20)*10,(p1.y+p2.y)/2,p2.x,p2.y);c.stroke()}break}
   case 'decoys':break;
   case 'suck':for(let i=0;i<10;i++){const an=i*.63,r=(1-k)*ppu*.3;c.fillStyle=rgba(e.col,.8);c.fillRect(pos.x+Math.cos(an)*r,pos.y+Math.sin(an)*r,3,3)}break;
   case 'spike':{const L=ppu*.1*Math.min(1,k*4);c.fillStyle=rgba(e.col,.9*a);c.beginPath();c.moveTo(pos.x+Math.cos(e.a+1.57)*ppu*.03,pos.y+Math.sin(e.a+1.57)*ppu*.03);c.lineTo(pos.x+Math.cos(e.a)*L*.3-Math.cos(e.a+1.57)*-L*.0,pos.y-L);c.lineTo(pos.x-Math.cos(e.a+1.57)*ppu*.03,pos.y-Math.sin(e.a+1.57)*ppu*.03);c.fill();break}
   case 'ghostAt':{LD().drawBeast(c,pos.x,pos.y,e.a,e.size*ppu*.85,e.sp,t,false,.35*(.5+.5*Math.sin(t*20)),1.4);break}
   case 'rewind':{c.strokeStyle=rgba('#d6f0ff',a);c.lineWidth=2;c.beginPath();c.arc(pos.x,pos.y,fo.r*ppu*1.4,-t*8,-t*8+4.5);c.stroke();break}
   case 'clock':{const r=fo.r*ppu*1.4;for(let i=0;i<3;i++){c.strokeStyle=rgba(e.col,.7);c.lineWidth=2;c.beginPath();c.arc(pos.x,pos.y,r*(1+i*.25),0,TAU);c.stroke()}c.strokeStyle=rgba(e.col,.9);c.beginPath();c.moveTo(pos.x,pos.y);c.lineTo(pos.x,pos.y-r);c.moveTo(pos.x,pos.y);c.lineTo(pos.x+r*.6,pos.y);c.stroke();break}
   case 'field':break;
   case 'zap':{c.strokeStyle=rgba('#bfe8ff',a);c.lineWidth=2;c.beginPath();let x=pos.x,y=pos.y;c.moveTo(x,y);for(let i=0;i<6;i++){x+=(R()-.5)*ppu*.08;y+=(R()-.5)*ppu*.08;c.lineTo(x,y)}c.stroke();break}
   case 'spark':case 'pop':for(let i=0;i<8;i++){const an=i*.785,r=k*ppu*.08;c.fillStyle=rgba(e.col||'#fff',a);c.fillRect(pos.x+Math.cos(an)*r,pos.y+Math.sin(an)*r,2,2)}break;
   case 'shatter':for(let i=0;i<14;i++){const an=i*.45,r=k*ppu*.25;c.fillStyle=rgba(e.col,a);c.beginPath();c.moveTo(pos.x+Math.cos(an)*r,pos.y+Math.sin(an)*r);c.lineTo(pos.x+Math.cos(an+.1)*(r+6),pos.y+Math.sin(an+.1)*(r+6));c.lineTo(pos.x+Math.cos(an-.1)*(r+4),pos.y+Math.sin(an-.1)*(r+4));c.fill()}break;
   case 'skin':LD().drawBeast(c,pos.x,pos.y,e.a,e.size*ppu*.85,e.sp,0,false,.3*a,.2);break;
   case 'text':c.font='bold 13px system-ui';c.textAlign='center';c.fillStyle=rgba(e.col,a);c.fillText(e.txt,pos.x,pos.y-k*24);break;
   case 'label':c.font='bold 12px system-ui';c.textAlign='center';c.fillStyle=rgba(e.col,Math.min(1,a*2));c.fillText('« '+e.txt+' »',pos.x,pos.y-fo.r*ppu*1.6-8);break}
  c.restore()}
 function drawHud(c){const f1=F.a,f2=F.b,w=Math.min(170,W*.42),HY=(()=>{const tb=document.getElementById('tutBox');if(tb&&tb.getClientRects().length){const r=tb.getBoundingClientRect(),cr=C.getBoundingClientRect();return Math.max(H*.17,r.bottom-cr.top+16)}return H*.17})();c.save();c.font='bold 11px system-ui';
  [[f1,8,'left'],[f2,W-8,'right']].forEach(([f,x,al])=>{const y=HY;c.textAlign=al;c.fillStyle=f.sp.glow;c.fillText((f.e.player?'⭐ ':'')+f.e.name,x,y);c.font='10px system-ui';c.fillStyle='#bbb';c.fillText(f.e.owner+' · '+(f.sp.n||f.k),x,y+13);c.font='bold 11px system-ui';
   const x0=al==='left'?x:x-w;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x0,y+18,w,7);c.fillStyle=f.hp/f.max>.3?f.sp.glow:'#ff5a4a';c.fillRect(al==='left'?x0:x0+w*(1-f.hp/f.max),y+18,w*f.hp/f.max,7);
   const cd=k=>Math.max(0,f.cd[k]);c.fillStyle='#999';c.font='10px system-ui';c.fillText('⚡'+(cd('atk')>0?cd('atk').toFixed(0)+'s':'pronto')+'  🛡️'+(cd('def')>0?cd('def').toFixed(0)+'s':'pronto'),x,y+37)});
  c.textAlign='center';c.font='bold 12px system-ui';c.fillStyle='#ffe2a8';c.fillText(F.phase==='intro'?'Pronti…':F.phase==='ko'?'Fine':('⏱ '+Math.max(0,80-F.t).toFixed(0)),W/2,HY);
  if(performance.now()-commentT<5000){c.font='12px system-ui';c.fillStyle='rgba(0,0,0,.55)';const tw=Math.min(W-20,c.measureText(commentTxt).width+20);c.fillRect(W/2-tw/2,HY+44,tw,22);c.fillStyle='#fff';c.fillText('🎙️ '+commentTxt,W/2,HY+59)}
  c.restore()}
 // comandi per il tuo leviatano
 let bar=null;function showBar(){if(bar)bar.remove();bar=document.createElement('div');bar.style.cssText='position:fixed;left:0;right:0;bottom:178px;display:flex;gap:6px;justify-content:center;z-index:9600;pointer-events:none';
  const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='pointer-events:auto;padding:9px 12px;border-radius:16px;border:1px solid rgba(255,220,150,.5);background:rgba(20,14,8,.85);color:#ffe2a8;font:bold 13px system-ui';b.onclick=e=>{e.stopPropagation();fn()};bar.appendChild(b)};
  if(F&&F.player){const me=()=>F&&F[F.player];mk('⚡ '+NICE[me().K.atk],()=>{const f=me();if(f&&F.phase==='fight'){if(f.cd.atk>0)toast('⚡ Ricarica: '+f.cd.atk.toFixed(0)+' s');else useAtk(f,f.foe)}});
   mk('🛡️ '+NICE[me().K.def],()=>{const f=me();if(f&&F.phase==='fight'){if(f.cd.def>0)toast('🛡️ Ricarica: '+f.cd.def.toFixed(0)+' s');else useDef(f,f.foe)}});
   mk('🔥 Furia',()=>{const f=me();if(f&&!f.furyUsed&&F.phase==='fight'){f.furyUsed=1;f.fury=F.t+6;voice(f.k,1.1,.3,1.5,1);say(f.e.name+' entra in furia!')}})}
  mk('⏩ Salta',()=>{if(!F)return;const w=F.phase==='ko'?F.result:quickSimLive();F.result=w;endMatch()});document.body.appendChild(bar)}
 function quickSimLive(){const a=F.a,b=F.b,sa=a.hp*a.bite*(.8+R()*.5),sb=b.hp*b.bite*(.8+R()*.5);return sa>=sb?a:b}
 function hideBar(){if(bar){bar.remove();bar=null}}

 /* ═════ menu dell'arena ═════ */
 function champMenu(){const C=LG();if(!C.entrants)newSeason();const E=C.entrants,cur=current();
  const T=TIERS[LI],pz=[fmt(T.cr)+' cr'];if(T.ship)pz.push('una nave: '+T.ship);if(T.planet)pz.push(T.planet+(T.planet>1?' pianeti':' pianeta')+' del sistema');
  let html='<h2>🏟️ '+T.name+' · lega '+(LI+1)+'/'+NL+' · stagione '+C.season+'</h2><p><b>Montepremi:</b> '+pz.join(' + ')+'. Iscrizione '+fmt(T.fee)+' cr.</p>'+(unlocked(LI)?'':'<p>🔒 Puoi iscriverti solo dopo aver vinto '+TIERS[LI-1].name+' (a '+esc2(sysName(champSystem(LI-1)))+').</p>')+'<p>A '+esc2(sysName(champSystem()))+', dentro un quadrato grande come nove pianeti, i leviatani degli allevatori della galassia si sfidano davanti a una tribuna di navi. Nessuno muore: chi cede si ritira.</p>';
  C.rounds.forEach((rd,ri)=>{html+='<h3>'+ROUND[ri]+'</h3>';rd.forEach((m,mi)=>{const w=C.res[ri][mi];const nm=i=>{const e=E[i];return (w===i?'<b>':'')+(e.player?'⭐ ':'')+esc2(e.name)+' <small>('+esc2(e.owner)+' · '+esc2((LD().SP[e.k]||{}).n||e.k)+')</small>'+(w===i?'</b>':'')};html+='<p>'+nm(m[0])+' — '+nm(m[1])+(w==null?'':' ✔')+'</p>'})});
  if(C.done){const e=E[C.champion];html+='<p>🏆 Campione: <b>'+esc2(e.name)+'</b> di '+esc2(e.owner)+'. La prossima stagione inizia il giorno '+C.next+'.</p>'}
  html+='<div class="actions">';const b={};
  if(cur){html+='<button id="chW">👁️ Guarda: '+esc2(cur.a.name)+' contro '+esc2(cur.b.name)+'</button>';b.chW=()=>{close();startMatch(cur,true)}}
  const pet=state.levPet,inNow=E.some(e=>e.player);
  if(pet&&!inNow&&!C.pending&&unlocked(LI)){html+='<button id="chJ"'+(state.credits<T.fee?' disabled':'')+'>📝 Iscrivi '+esc2(pet.name)+' · '+fmt(T.fee)+' cr</button>';b.chJ=()=>{state.credits-=T.fee;
    if(!C.res[0].length&&C.rounds.length===1){const i=E.findIndex(e=>!e.player);E[i]={...E[i],owner:'Tu',org:'la tua flotta',player:1,k:pet.k,name:pet.name,age:Math.max(1,day()-pet.born)};toast('📝 '+pet.name+' è iscritto: combatte già in questa stagione')}
    else{C.pending=true;toast('📝 '+pet.name+' è iscritto alla prossima stagione')}save(0,false);champMenu()}}
  else if(!pet)html+='<p class="muted">Per iscriverti ti serve un leviatano allevato.</p>';else if(C.pending)html+='<p>📝 '+esc2(pet.name)+' è iscritto alla prossima stagione.</p>';
  if(C.roll&&C.roll.length){html+='<button id="chR">🏆 Albo d’oro</button>';b.chR=()=>{openMenu('chRoll',champMenu,'<h2>🏆 Albo d’oro</h2>'+C.roll.map(r=>'<p>Stagione '+r.s+' · <b>'+esc2(r.name)+'</b> di '+esc2(r.owner)+' <small>('+esc2((LD().SP[r.k]||{}).n||r.k)+')</small></p>').join(''))}}
  html+='<button id="chL">🗺️ Le cinque leghe</button>';b.chL=leagues;html+='</div>';openMenu('champ',champMenu,html);for(const [id,fn] of Object.entries(b)){const el=document.getElementById(id);if(el)el.onclick=fn}}

 function leagues(){let h='<h2>🗺️ Le leghe dei leviatani</h2>';const b={};TIERS.forEach((T,i)=>{const C=LG(i),si=champSystem(i);h+='<p>'+(unlocked(i)?'🔓':'🔒')+' <b>'+(i+1)+'. '+T.name+'</b> · '+esc2(sysName(si))+' · premio '+fmt(T.cr)+' cr'+(T.ship?' + '+T.ship:'')+(T.planet?' + '+T.planet+' pianeta/i':'')+(C.playerWins?' · vinta '+C.playerWins+' volte':'')+'</p>';
   const id='lgG'+i;h+='<button id="'+id+'">📍 Segna la rotta</button>';b[id]=()=>{try{if(!state.discovered.includes(si))discoverSystem(si)}catch(e){}try{state.route=[si]}catch(e){}toast('📍 '+T.name+': '+sysName(si))}});
  openMenu('chLeagues',leagues,h);for(const [id,fn] of Object.entries(b)){const el=document.getElementById(id);if(el)el.onclick=fn}}
 /* ═════ ganci nel gioco ═════ */
 const marks=[];let lastT=performance.now();
 if(typeof draw==='function'){const _d=draw;draw=function(){_d.apply(this,arguments);marks.length=0;
  try{const now=performance.now();let dt=Math.min(.05,(now-lastT)/1000);lastT=now;
   const here=F?F.lg:LGS().findIndex((l,i)=>champSystem(i)===state.system);if(state.mode==='system'&&here>=0){LI=here;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);const t=now/1000,vis=drawArena(ctx,t);
    if(F){if(F.slow>0){F.slow-=dt;dt*=.35}step(dt);if(F){drawFight(ctx,t);drawHud(ctx)}}ctx.restore()}
   else if(F){LI=F.lg;if(F.live){F.live=false;hideBar()}while(F){step(.1);if(F&&F.t>200){F.result=quickSimLive();endMatch()}}}
   if(state.mode==='galaxy'){const zz=state.galaxyZoom,ox=W/2-state.galaxyX*zz,oy=H/2-state.galaxyY*zz;ctx.save();ctx.textAlign='center';for(let i=0;i<NL;i++){const s=systems[champSystem(i)];if(!s)continue;ctx.font='13px sans-serif';ctx.fillText('🏟️',ox+s.x*zz,oy+s.y*zz-14);ctx.font='bold 9px sans-serif';ctx.fillStyle=unlocked(i)?'#ffe2a8':'#888';ctx.fillText(String(i+1),ox+s.x*zz+9,oy+s.y*zz-20)}ctx.restore()}
  }catch(e){}}}
 try{let dn=null;C.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY}},true);C.addEventListener('pointerup',e=>{const d0=dn;dn=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system'||F)return;if(battle&&!battle.result)return;
  const b=C.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;for(const m of marks){const pad=(m.x1-m.x0)*.12;if(x>m.x0-pad&&x<m.x1+pad&&y>m.y0-pad&&y<m.y1+pad){e.stopImmediatePropagation();LI=m.lg;champMenu();return}}},true)}catch(e){}
 // stagioni e incontri fuori dal sistema
 let lastDay=-1;setInterval(()=>{try{if(!state||!systems)return;for(let i=0;i<NL;i++)champSystem(i);if(day()===lastDay||F)return;lastDay=day();const keep=LI;
  for(let i=0;i<NL;i++){LI=i;const C=LG();if(!C.entrants||(C.done&&day()>=C.next))newSeason();
   if(!C.done&&state.system!==champSystem()){const m=current();if(m){const w=quickSim(m);record(w.id);if(m.a.player||m.b.player)toast(w.player?'🏟️ '+w.name+' ha vinto il suo incontro ('+TIERS[i].name+')':'🏟️ Il tuo leviatano ha perso ('+TIERS[i].name+')')}}}LI=keep}catch(e){}},3000);
 // v6.41 · incontro della Storia 5: il leviatano allevato contro un avversario scelto, senza toccare la stagione
 function storyMatch(i,opp,cb){const pet=state.levPet;if(!pet||F)return false;LI=i;const me={id:-1,player:1,story:1,name:pet.name,owner:'Tu',k:pet.k,age:Math.max(1,day()-pet.born)},op={id:-2,name:opp.name,owner:opp.owner||'',k:opp.k,age:opp.age||300,tb:opp.tb};me.pb=opp.pb||0;
  startMatch({r:Math.min(2,opp.r??2),i:0,a:me,b:op},state.system===champSystem(i));F.story=cb;return true}
 // v6.43 · esperienza del leviatano allevato nelle leghe normali: lo stesso vantaggio di lega degli avversari +20%, più 1% per vittoria di carriera (max 15%)
 function vetBonus(){let w=0;try{for(const c of (state.champs||[]))w+=(c&&c.careerWins)||0}catch(e){}return TIERS[LI].bonus+.2+Math.min(.15,w*.01)}
 function odds(i,opp,petAge,n){const keep=LI;LI=i;let w=0;const me={id:-1,player:1,story:opp.story?1:0,name:'p',k:'matrioska',age:petAge},op={id:-2,name:'o',k:opp.k,age:opp.age,tb:opp.tb};me.pb=opp.pb||0;for(let j=0;j<(n||400);j++)if(quickSim({a:me,b:op})===me)w++;LI=keep;return w/(n||400)}
 function runLive(maxT){let n=0;while(F&&n++<(maxT||200)*30)step(1/30);return !F}
 window.__champ={runLive,odds,storyMatch,TIERS,LG,leagues,unlocked,givePrize,setLeague:i=>{LI=i},menu:champMenu,start:m=>startMatch(m||current(),true),current,system:champSystem,geo,newSeason,F:()=>F,KIT,ABIL};
})();
